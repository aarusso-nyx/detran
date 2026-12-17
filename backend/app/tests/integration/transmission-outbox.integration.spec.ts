// ADR-0073 — transmissões nacionais no `@stynx-nyx/outbox`, com o serviço real
// do pacote, o `Database` real e PostgreSQL real. Só o provedor é dublê. O
// banco é um clone descartável: os eventos do outbox são imutáveis e não podem
// ser limpos no banco compartilhado.
import 'reflect-metadata';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { Test, type TestingModule } from '@nestjs/testing';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { StynxCoreModule } from '@stynx-nyx/core';
import { Database, StynxDataModule } from '@stynx-nyx/data';
import { BoatCrashCommandsService } from '@detran/est-crash';
import {
  TRANSMISSION_OUTBOX,
  type TransmissionItem,
  type TransmissionOutbox,
} from '@detran/shared';

import {
  BOAT_RENAEST_PORT,
  BoatRenaestTransmissionService,
} from '../../src/boat-renaest-transmission.service.js';
import { detranDataOptions } from '../../src/detran-runtime.js';
import {
  PEC_RENACH_PORT,
  PecRenachTransmissionService,
} from '../../src/pec-renach-transmission.service.js';
import { TransmissionOutboxModule } from '../../src/transmission-outbox.module.js';
import { SENATRAN_CONNECTION_ID } from '../../src/transmission-outbox.js';
import { cloneDatabase, type RaceDatabase } from './race-harness.js';

const tenantId = randomUUID();
const actorId = randomUUID();
const clinicId = randomUUID();
const professionalId = randomUUID();
const HOME = 'senatran-rest@1/real/https://national.example';
// Mesmo host, outro esquema: outra conexão (revisão do #267).
const OTHER = 'senatran-rest@1/real/http://national.example';
const PATIENT_CPF = '11144477735';

let clone: RaceDatabase;
let owner: pg.Client;
const previousEnv: Record<string, string | undefined> = {};
const instances: TestingModule[] = [];

interface Instance {
  module: TestingModule;
  port: TransmissionOutbox;
  submit: ReturnType<typeof vi.fn>;
  dispatch(): Promise<unknown[]>;
  acknowledge: PecRenachTransmissionService['recordAcknowledgement'];
  retry(id: string): Promise<unknown>;
  tx<T>(work: (tx: never) => Promise<T>): Promise<T>;
}

/** One application instance: its own pool, its own resolved connection. */
async function boot(
  connectionId: string,
  submit = vi.fn(async () => ({ protocol: 'RENACH-1' })),
  renaest: object = {},
): Promise<Instance> {
  const module = await Test.createTestingModule({
    imports: [
      StynxCoreModule.forRoot({
        appName: 'transmission-outbox-test',
        schema: z.object({}),
      }),
      StynxDataModule.forRoot(detranDataOptions()),
      TransmissionOutboxModule,
    ],
    providers: [
      PecRenachTransmissionService,
      BoatRenaestTransmissionService,
      BoatCrashCommandsService,
    ],
  })
    .overrideProvider(SENATRAN_CONNECTION_ID)
    .useValue(connectionId)
    .overrideProvider(PEC_RENACH_PORT)
    .useValue({ submitMedicalExam: submit })
    .overrideProvider(BOAT_RENAEST_PORT)
    .useValue(renaest)
    .compile();
  // Runs the package's own check of the installed storage and role ownership.
  await module.init();
  instances.push(module);
  const database = module.get(Database, { strict: false });
  const service = module.get(PecRenachTransmissionService);
  const port = module.get<TransmissionOutbox>(TRANSMISSION_OUTBOX);
  const run = <T>(work: () => Promise<T>) =>
    database.withRequestContext({ tenantId, actorId }, work);
  return {
    module,
    port,
    submit,
    dispatch: () => run(() => service.dispatchDue()),
    acknowledge: (...input) =>
      run(() => service.recordAcknowledgement(...input)),
    retry: (id) => run(() => port.retry(id)),
    tx: (work) =>
      run(() =>
        database.tx(work as never, { role: 'app', requireActor: true }),
      ) as never,
  };
}

/** A signed medical report ready to transmit. */
async function report(): Promise<string> {
  const [patient, encounter, appointment, exam, reportId] = Array.from(
    { length: 5 },
    () => randomUUID(),
  );
  await owner.query(
    `insert into ch.patient (id, tenant_id, clinic_id, national_id, name, birth_date)
     values ($1, $2, $3, $4, 'Paciente transmissão', '1980-01-01')
     on conflict do nothing`,
    [patient, tenantId, clinicId, PATIENT_CPF],
  );
  const { rows } = await owner.query<{ id: string }>(
    'select id from ch.patient where tenant_id = $1 and national_id = $2',
    [tenantId, PATIENT_CPF],
  );
  const patientId = rows[0]!.id;
  await owner.query(
    `insert into ch.appointment (id, tenant_id, clinic_id, patient_id, scheduled_at)
     values ($1, $2, $3, $4, now())`,
    [appointment, tenantId, clinicId, patientId],
  );
  await owner.query(
    `insert into ch.encounter
       (id, tenant_id, clinic_id, patient_id, appointment_id,
        renach_process_key, renach_process_type, exam_eligible,
        eligibility_checked_at, status)
     values ($1, $2, $3, $4, $5, $6, 'RENEWAL', true, now(), 'IN_PROGRESS')`,
    [
      encounter,
      tenantId,
      clinicId,
      patientId,
      appointment,
      `RN-${encounter!.slice(0, 8)}`,
    ],
  );
  await owner.query(
    `insert into ch.medical_exam
       (id, tenant_id, encounter_id, professional_id, statutory_valid_until,
        valid_until, data, result)
     values ($1, $2, $3, $4, current_date + 365, current_date + 365, '{}', 'APTO')`,
    [exam, tenantId, encounter, professionalId],
  );
  await owner.query(
    `insert into ch.report
       (id, tenant_id, encounter_id, kind, source_exam_id, content_sha256,
        storage_document_id, artifact_sha256, signer_professional_id,
        signer_name, signer_council, signature_level, signature_format,
        signed_at, tsa_time, certificate_validation_source,
        certificate_validation_status, certificate_validated_at)
     values ($1, $2, $3, 'MEDICAL', $4, $5, $6, $5, $7, 'Médica', 'CRM/AM 1',
             'QUALIFIED', 'PAdES-TSA', now(), now(), 'OCSP', 'GOOD', now())`,
    [
      reportId,
      tenantId,
      encounter,
      exam,
      'a'.repeat(64),
      randomUUID(),
      professionalId,
    ],
  );
  return reportId!;
}

function itemOf(reportId: string, extra: object = {}): TransmissionItem {
  return {
    topic: 'ch.renach.exam-result',
    aggregateType: 'ch.report',
    aggregateId: reportId,
    payload: { reportId, kind: 'MEDICAL', ...extra },
    idempotencyKey: `ch.report:${reportId}`,
  };
}

async function enqueue(instance: Instance): Promise<string> {
  const item = itemOf(await report());
  return (await instance.tx((tx) => instance.port.append(tx, item))).id;
}

async function delivery(id: string) {
  const { rows } = await owner.query<{
    status: string;
    attempts: number;
    last_error: string | null;
    wait_minutes: number | null;
  }>(
    `select status, attempts, last_error,
            round(extract(epoch from next_attempt_at - clock_timestamp()) / 60)::int
              as wait_minutes
       from outbox.event_delivery where event_id = $1`,
    [id],
  );
  return rows[0];
}

async function connections(id: string): Promise<string[]> {
  const { rows } = await owner.query<{ entry: string }>(
    `select source || ' ' || connection_id as entry
       from integration.delivery_connection where event_id = $1 order by seq`,
    [id],
  );
  return rows.map(({ entry }) => entry);
}

beforeAll(async () => {
  clone = await cloneDatabase();
  // Same non-owner principal as the caller's app pool (ADR-0067 item 1).
  if (!process.env.STYNX_APP_DATABASE_URL)
    throw new Error('STYNX_APP_DATABASE_URL is required');
  const app = new URL(process.env.STYNX_APP_DATABASE_URL);
  app.pathname = new URL(clone.url).pathname;
  for (const [name, value] of Object.entries({
    DATABASE_URL: clone.url,
    STYNX_OWNER_DATABASE_URL: clone.url,
    STYNX_APP_DATABASE_URL: app.toString(),
    STYNX_READER_DATABASE_URL: app.toString(),
  })) {
    previousEnv[name] = process.env[name];
    process.env[name] = value;
  }
  owner = new pg.Client({ connectionString: clone.url });
  await owner.connect();
  await owner.query("select set_config('app.role', 'owner', false)");
  await owner.query(
    "insert into auth.tenants (id, slug, name) values ($1, $2, 'Transmissão')",
    [tenantId, `transmission-${tenantId}`],
  );
  await owner.query(
    `insert into auth.users (id, tenant_id, email, display_name)
     values ($1, $2, $3, 'Operador')`,
    [actorId, tenantId, `${actorId}@detran.invalid`],
  );
  await owner.query(
    `insert into ch.clinic (id, tenant_id, code, cnpj, name, region_code)
     values ($1, $2, 'TRANSMISSION', '00000000000191', 'Clínica', 'R1')`,
    [clinicId, tenantId],
  );
  await owner.query(
    `insert into ch.professional
       (id, tenant_id, clinic_id, person_name, document_cpf, professional_kind,
        council_type, council_number, council_state)
     values ($1, $2, $3, 'Médica', '52998224725', 'MEDICO', 'CRM', '1', 'AM')`,
    [professionalId, tenantId, clinicId],
  );
}, 120_000);

afterAll(async () => {
  await Promise.all(instances.map((instance) => instance.close()));
  await owner?.end();
  await clone?.drop();
  for (const [name, value] of Object.entries(previousEnv)) {
    if (value === undefined) delete process.env[name];
    else process.env[name] = value;
  }
});

describe('ADR-0073 — transmissões nacionais no outbox do STYNX', () => {
  it('AC-PEC-009-5 dado um item e duas instâncias despachando juntas então o provedor recebe um único envio', async () => {
    const submit = vi.fn(async () => {
      await new Promise((done) => setTimeout(done, 100));
      return { protocol: 'RENACH-1' };
    });
    const [first, second] = [
      await boot(HOME, submit),
      await boot(HOME, submit),
    ];
    const id = await enqueue(first);

    const results = (
      await Promise.all([first.dispatch(), second.dispatch()])
    ).flat();

    expect(results).toEqual([
      { outboxId: id, status: 'acked', providerProtocol: 'RENACH-1' },
    ]);
    expect(submit).toHaveBeenCalledTimes(1);
    expect(await delivery(id)).toMatchObject({ status: 'ACKED', attempts: 1 });
    expect(await connections(id)).toEqual([`first-delivery ${HOME}`]);
    const acks = await owner.query(
      `select status, identity_verified, hmac_verified, verification_source
         from outbox.event_acks where event_id = $1`,
      [id],
    );
    expect(acks.rows).toEqual([
      {
        status: 'ACKED',
        identity_verified: false,
        hmac_verified: false,
        verification_source: 'synchronous-response',
      },
    ]);
    // Nem a tentativa nem o item guardam dado pessoal do condutor.
    const stored = await owner.query<{ body: string }>(
      `select jsonb_agg(to_jsonb(attempt))::text as body
         from outbox.event_attempts attempt where event_id = $1`,
      [id],
    );
    expect(stored.rows[0]?.body).toContain('RENACH-1');
    expect(stored.rows[0]?.body).not.toContain(PATIENT_CPF);
    expect(await first.dispatch()).toEqual([]);
  });

  it('AC-PEC-009-2 dada falha do provedor então o item espera quinze minutos e o reenvio usa a mesma chave', async () => {
    const submit = vi
      .fn()
      .mockRejectedValueOnce(new Error('provider unavailable'))
      .mockResolvedValue({ protocol: 'RENACH-2' });
    const instance = await boot(HOME, submit);
    const id = await enqueue(instance);

    expect(await instance.dispatch()).toEqual([
      { outboxId: id, status: 'error', error: 'provider unavailable' },
    ]);
    expect(await delivery(id)).toEqual({
      status: 'ERROR',
      attempts: 1,
      last_error: 'provider unavailable',
      wait_minutes: 15,
    });
    expect(await instance.dispatch()).toEqual([]);

    expect(await instance.retry(id)).toEqual({
      id,
      topic: 'ch.renach.exam-result',
      status: 'pending',
      attempts: 1,
    });
    expect(await instance.dispatch()).toMatchObject([{ status: 'acked' }]);
    const keys = submit.mock.calls.map(([, context]) => context.metadata);
    expect(keys[1]).toEqual(keys[0]);
    await expect(instance.retry(id)).rejects.toMatchObject({
      name: 'TransmissionNotFailedError',
      status: 'acked',
    });
    expect(await instance.retry(randomUUID())).toBeUndefined();
  });

  it('ADR-0064 §5 dado item já tentado numa conexão quando outra instância reenvia então fica retido até reconciliação do dono', async () => {
    const failing = vi.fn().mockRejectedValue(new Error('timeout'));
    const home = await boot(HOME, failing);
    const other = await boot(OTHER);
    const id = await enqueue(home);
    await home.dispatch();

    await other.retry(id);
    expect(await other.dispatch()).toMatchObject([
      {
        outboxId: id,
        status: 'error',
        error: expect.stringContaining(`pinned to connection ${HOME}`),
      },
    ]);
    expect(other.submit).not.toHaveBeenCalled();
    expect(await connections(id)).toEqual([`first-delivery ${HOME}`]);

    await owner.query(
      "select integration.reconcile_delivery_connection($1, $2, $3, $4, 'apurado')",
      [tenantId, id, OTHER, actorId],
    );
    await other.retry(id);
    expect(await other.dispatch()).toMatchObject([{ status: 'acked' }]);
    expect(other.submit).toHaveBeenCalledTimes(1);
    expect(await connections(id)).toEqual([
      `first-delivery ${HOME}`,
      `reconciliation ${OTHER}`,
    ]);
  });

  it('dado despachante que morreu após reclamar o item então ele volta a ser elegível quando o prazo de quinze minutos vence', async () => {
    const instance = await boot(HOME);
    const id = await enqueue(instance);
    const expireIn = (minutes: number) =>
      owner.query(
        `update outbox.event_delivery
            set status = 'SENT', attempts = 1, next_attempt_at = null,
                lease_until = clock_timestamp() + make_interval(mins => $2)
          where event_id = $1`,
        [id, minutes],
      );
    await owner.query(
      `insert into outbox.event_attempts
         (tenant_id, event_id, attempt_ordinal, result, leased_at)
       values ($1, $2, 1, 'CLAIMED', clock_timestamp())`,
      [tenantId, id],
    );
    await expireIn(1);
    expect(await instance.dispatch()).toEqual([]);

    await expireIn(-1);
    expect(await instance.dispatch()).toMatchObject([
      { outboxId: id, status: 'acked' },
    ]);
    expect(await delivery(id)).toMatchObject({ attempts: 2 });
  });

  it('AC-PEC-009-3 dado callback do RENACH então confirma uma vez, guarda o erro e não regride item confirmado', async () => {
    const instance = await boot(
      HOME,
      vi.fn().mockRejectedValue(new Error('timeout')),
    );
    const id = await enqueue(instance);
    await instance.dispatch();
    const { rows } = await owner.query<{ key: string }>(
      'select idempotency_key as key from outbox.events where id = $1',
      [id],
    );
    const idempotencyKey = rows[0]!.key;
    const callback = (eventId: string, status: 'ACKED' | 'ERROR') => {
      const input = { idempotencyKey, status, message: 'recusado' };
      return instance.acknowledge(
        eventId,
        Buffer.from(JSON.stringify(input)),
        input,
      );
    };

    expect(await callback(`${id}-1`, 'ERROR')).toMatchObject({
      status: 'error',
      duplicate: false,
    });
    expect(await delivery(id)).toMatchObject({
      status: 'ERROR',
      last_error: 'recusado',
      wait_minutes: 15,
    });
    expect(await callback(`${id}-2`, 'ACKED')).toMatchObject({
      status: 'acked',
    });
    expect(await callback(`${id}-2`, 'ACKED')).toMatchObject({
      duplicate: true,
    });
    expect(await callback(`${id}-3`, 'ERROR')).toMatchObject({
      status: 'acked',
    });
    expect(await delivery(id)).toMatchObject({
      status: 'ACKED',
      last_error: null,
    });
  });

  it('dado comando desfeito ou repetido então o item some com a transação e nunca se duplica', async () => {
    const instance = await boot(HOME);
    const item = itemOf(await report());
    const countOf = async () =>
      (
        await owner.query(
          'select id from integration.outbox_item where idempotency_key = $1',
          [item.idempotencyKey],
        )
      ).rows.length;
    await expect(
      instance.tx(async (tx) => {
        await instance.port.append(tx, item);
        throw new Error('undo');
      }),
    ).rejects.toThrow('undo');
    expect(await countOf()).toBe(0);

    const append = (extra: object) =>
      instance.tx((tx) =>
        instance.port.append(tx, {
          ...item,
          payload: { ...item.payload, ...extra },
        }),
      );
    const first = await append({});
    expect(await append({ occurredAt: 'later' })).toEqual(first);
    expect(await countOf()).toBe(1);
    await instance.dispatch();
  });
});

describe('ADR-0073 — sinistro no RENAEST', () => {
  // Fixtures canônicas do BOAT (seed): sinistro fechado e parâmetro mensal.
  const boatTenant = '00000000-0000-7000-8000-00000000a001';
  const boatActor = '00000000-0000-4000-8000-0000b0000001';
  const crashId = '00000000-0000-7000-8000-0000a1000006';

  it('dados transmissão e correção então cada comando chega uma vez ao RENAEST, com os efeitos no sinistro e o erro catalogado', async () => {
    const renaest = {
      submitCrash: vi
        .fn()
        .mockRejectedValueOnce(new Error('connection reset'))
        .mockResolvedValue({ protocol: 'RENAEST-1' }),
      correctCrash: vi.fn(async () => ({ protocol: 'RENAEST-2' })),
    };
    const { module, port } = await boot(HOME, undefined, renaest);
    const commands = module.get(BoatCrashCommandsService);
    const transmission = module.get(BoatRenaestTransmissionService);
    const run = <T>(work: () => Promise<T>) =>
      module
        .get(Database, { strict: false })
        .withRequestContext({ tenantId: boatTenant, actorId: boatActor }, work);
    const crash = async () => {
      const { rows } = await owner.query<{
        state: string;
        national_status: string | null;
      }>('select state, national_status from est.crash_record where id = $1', [
        crashId,
      ]);
      return rows[0]!;
    };

    await run(() => commands.transmit(crashId));
    const failed = await run(() => transmission.runOnce());
    expect(failed).toEqual([
      {
        outboxId: expect.any(String),
        status: 'error',
        error: 'BOAT.RENAEST_UNAVAILABLE',
      },
    ]);
    const id = failed[0]!.outboxId;
    expect(await delivery(id)).toMatchObject({
      status: 'ERROR',
      last_error: 'BOAT.RENAEST_UNAVAILABLE: connection reset',
      wait_minutes: 15,
    });
    expect(await crash()).toMatchObject({ state: 'FECHADO' });

    await run(() => port.retry(id));
    expect(await run(() => transmission.runOnce())).toEqual([
      { outboxId: id, status: 'acked', protocol: 'RENAEST-1' },
    ]);
    expect(renaest.submitCrash).toHaveBeenCalledTimes(2);
    expect(renaest.submitCrash.mock.calls[1]?.[1].metadata).toEqual(
      renaest.submitCrash.mock.calls[0]?.[1].metadata,
    );
    expect(await delivery(id)).toMatchObject({ status: 'ACKED', attempts: 2 });
    expect(await crash()).toMatchObject({
      state: 'INTEGRADO',
      national_status: 'RECEBIDO',
    });

    await run(() =>
      commands.rectify(crashId, 'correction', 'endereço corrigido'),
    );
    expect(await run(() => transmission.runOnce())).toMatchObject([
      { status: 'acked', protocol: 'RENAEST-2' },
    ]);
    expect(renaest.correctCrash).toHaveBeenCalledExactlyOnceWith(
      'RENAEST-1',
      expect.objectContaining({ reason: 'endereço corrigido' }),
      expect.anything(),
    );
    expect(await crash()).toMatchObject({ national_status: 'EM_ANALISE' });
    expect(await run(() => transmission.runOnce())).toEqual([]);
  });
});

describe('ADR-0073 — transferência da fila anterior', () => {
  const cutover = async (connection?: string) => {
    const ddl = await readFile(
      new URL(
        '../../../database/ddl/76-integration-transmission-outbox.sql',
        import.meta.url,
      ),
      'utf8',
    );
    await owner.query('begin');
    try {
      await owner.query(
        "select set_config('detran.legacy_senatran_connection', $1, true)",
        [connection ?? ''],
      );
      await owner.query(ddl);
      await owner.query('commit');
    } catch (error) {
      await owner.query('rollback');
      throw error;
    }
  };

  /** A row as the previous version left it. */
  const legacy = async (status: string, attempts: number, minutes: number) => {
    const reportId = await report();
    const item = itemOf(reportId);
    await owner.query(
      'alter table integration.outbox disable trigger guard_transmission_outbox',
    );
    const { rows } = await owner.query<{ id: string }>(
      `insert into integration.outbox
         (tenant_id, topic, aggregate_type, aggregate_id, payload,
          idempotency_key, status, attempts, available_at, dispatched_at)
       values ($1, $2, $3, $4, $5, $6, $7, $8,
               clock_timestamp() - interval '1 minute',
               clock_timestamp() - make_interval(mins => $9))
       returning id`,
      [
        tenantId,
        item.topic,
        item.aggregateType,
        item.aggregateId,
        JSON.stringify(item.payload),
        item.idempotencyKey,
        status,
        attempts,
        minutes,
      ],
    );
    await owner.query(
      'alter table integration.outbox enable trigger guard_transmission_outbox',
    );
    return rows[0]!.id;
  };

  it('dado envio em andamento na versão anterior então a aplicação é recusada sem mover nada', async () => {
    const id = await legacy('processing', 1, 1);
    await expect(cutover()).rejects.toThrow('still in flight');
    expect(await delivery(id)).toBeUndefined();
    await owner.query(
      "update integration.outbox set dispatched_at = clock_timestamp() - interval '16 minutes' where id = $1",
      [id],
    );
  });

  it('dados pendentes e tentados então cada um é enviado uma vez, e o tentado só pela conexão declarada', async () => {
    const pending = await legacy('pending', 0, 0);
    const attempted = await legacy('error', 2, 30);
    await cutover(HOME);
    await cutover(OTHER);
    expect(await connections(pending)).toEqual([]);
    expect(await connections(attempted)).toEqual([`legacy-cutover ${HOME}`]);

    const instance = await boot(HOME);
    const results = (await instance.dispatch()) as Array<{
      outboxId: string;
      status: string;
    }>;
    expect(results).toHaveLength(3);
    expect(results.every(({ status }) => status === 'acked')).toBe(true);
    expect(results.map(({ outboxId }) => outboxId)).toEqual(
      expect.arrayContaining([pending, attempted]),
    );
    expect(await delivery(attempted)).toMatchObject({ attempts: 3 });
    expect(await instance.dispatch()).toEqual([]);
    expect(instance.submit).toHaveBeenCalledTimes(3);
  });

  it('dado item tentado sem conexão declarada então nada é enviado até a reconciliação', async () => {
    const id = await legacy('error', 1, 30);
    await cutover();
    const instance = await boot(HOME);
    expect(await instance.dispatch()).toMatchObject([
      { outboxId: id, status: 'error' },
    ]);
    expect(instance.submit).not.toHaveBeenCalled();
  });

  it('dada a versão anterior ainda no ar então ela não enfileira nem altera a trilha transferida', async () => {
    const id = await legacy('pending', 0, 0);
    await cutover();
    await expect(
      owner.query(
        "update integration.outbox set status = 'processing' where id = $1",
        [id],
      ),
    ).rejects.toThrow('frozen history');
    await expect(
      owner.query('delete from integration.outbox where id = $1', [id]),
    ).rejects.toThrow('frozen history');
    await expect(
      owner.query(
        `insert into integration.outbox
           (tenant_id, topic, aggregate_type, aggregate_id, payload, idempotency_key)
         values ($1, 'ch.renach.exam-result', 'ch.report', 'x', '{}', 'late')`,
        [tenantId],
      ),
    ).rejects.toThrow('delivered by the STYNX outbox');
  });
});
