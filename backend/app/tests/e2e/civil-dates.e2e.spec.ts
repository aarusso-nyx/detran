import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { NestFactory } from '@nestjs/core';
import pg from 'pg';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { InfractionCommandService } from '@detran/inf-infraction';

// ADR-0070: coluna `date` sai como `AAAA-MM-DD`, qualquer que seja o fuso do
// processo. O processo roda em -04:00 de propósito: com o padrão do `pg`, a
// meia-noite local viraria um instante e o dia dependeria de quem lê.
const TENANT = '00000000-0000-7000-8000-00000000a001';
const ACTOR = '00000000-0000-4000-8000-0000b0000001';
const CIVIL_DATE = /^\d{4}-\d{2}-\d{2}$/;
const contractsDir = fileURLToPath(
  new URL('../../../../docs/framework/contracts/', import.meta.url),
);

type Json = Record<string, unknown>;
const client = new pg.Client({
  connectionString:
    process.env.DETRAN_TEST_DATABASE_URL ?? process.env.DATABASE_URL,
});
const previous = {
  TZ: process.env.TZ,
  DETRAN_RUNTIME_PROFILE: process.env.DETRAN_RUNTIME_PROFILE,
  DETRAN_LOCAL_TENANT_ID: process.env.DETRAN_LOCAL_TENANT_ID,
  DETRAN_LOCAL_ACTOR_ID: process.env.DETRAN_LOCAL_ACTOR_ID,
  DETRAN_LOCAL_ROLES: process.env.DETRAN_LOCAL_ROLES,
};
let app: Awaited<ReturnType<typeof NestFactory.create>>;

const get = (path: string) =>
  request(app.getHttpServer())
    .get(path)
    .set({ authorization: 'Bearer local', 'x-tenant-id': TENANT });

/** Campos `format: date` de primeiro nível das listas (`GET` que devolve array). */
function contractedListDates(): Map<string, string[]> {
  const result = new Map<string, string[]>();
  for (const file of readdirSync(contractsDir)) {
    if (!file.endsWith('.json')) continue;
    const document = JSON.parse(
      readFileSync(`${contractsDir}${file}`, 'utf8'),
    ) as Json;
    const resolve = (node: unknown): Json => {
      const schema = (node ?? {}) as Json;
      if (typeof schema.$ref !== 'string') return schema;
      return schema.$ref
        .slice(2)
        .split('/')
        .reduce<Json>((at, key) => (at[key] ?? {}) as Json, document);
    };
    for (const [path, methods] of Object.entries(
      (document.paths ?? {}) as Record<string, Json>,
    )) {
      if (path.includes('{')) continue;
      const operation = (methods.get ?? {}) as {
        responses?: Record<string, { content?: Record<string, Json> }>;
      };
      const body = resolve(
        operation.responses?.['200']?.content?.['application/json']?.schema,
      );
      const item = resolve(body.items);
      const fields = Object.entries((item.properties ?? {}) as Json)
        .filter(([, property]) => resolve(property).format === 'date')
        .map(([name]) => name);
      if (fields.length > 0) result.set(path, fields);
    }
  }
  return result;
}

beforeAll(async () => {
  await client.connect();
  const roles = await client.query<{ key: string }>(
    'select key from auth.role_catalog',
  );
  Object.assign(process.env, {
    TZ: 'America/Manaus',
    DETRAN_RUNTIME_PROFILE: 'test',
    DETRAN_LOCAL_TENANT_ID: TENANT,
    DETRAN_LOCAL_ACTOR_ID: ACTOR,
    DETRAN_LOCAL_ROLES: roles.rows.map((row) => row.key).join(','),
  });
  // Importado só aqui: o perfil local lê tenant e ator do ambiente ao carregar.
  const { AppModule } = await import('../../src/app.module.js');
  app = await NestFactory.create(AppModule.forRoot(), { logger: false });
  await app.init();
});

afterAll(async () => {
  await app?.close();
  await client.end();
  for (const [key, value] of Object.entries(previous))
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
});

describe('datas civis na API (ADR-0070)', () => {
  it.each([
    [
      '/v1/inf/rait/deadlines',
      'inf.rait_deadline',
      ['started_on', 'raw_due_on', 'due_on'],
    ],
    ['/v1/inf/rait/clocks', 'inf.rait_clock', ['started_on', 'ceiling_on']],
  ])(
    'dado processo em -04:00 quando GET %s então as datas são iguais às do banco',
    async (path, table, fields) => {
      expect(new Date('2026-06-01T12:00:00Z').getTimezoneOffset()).toBe(240);
      const response = await get(path);
      expect(response.status).toBe(200);
      const items = response.body as Record<string, string>[];
      expect(items.length).toBeGreaterThan(0);
      for (const item of items) {
        const stored = await client.query<Record<string, string>>(
          `select ${fields.map((field) => `${field}::text as ${field}`).join(', ')}
             from ${table} where id = $1`,
          [item.id],
        );
        for (const field of fields) {
          expect(item[field], `${path} ${field}`).toMatch(CIVIL_DATE);
          expect(item[field], `${path} ${field}`).toBe(stored.rows[0]![field]);
        }
      }
    },
  );

  it('dado cada lista com format: date no contrato quando há linhas então nenhum valor é instante', async () => {
    const wrong: string[] = [];
    let measured = 0;
    for (const [path, fields] of contractedListDates()) {
      const response = await get(path);
      if (response.status !== 200) continue;
      for (const row of response.body as Json[])
        for (const field of fields) {
          const value = row[field];
          if (value === null || value === undefined) continue;
          measured += 1;
          if (!CIVIL_DATE.test(String(value)))
            wrong.push(`${path} ${field}=${String(value)}`);
        }
    }
    expect(wrong).toEqual([]);
    // A seed tem datas em várias destas listas; zero seria um teste vazio.
    expect(measured).toBeGreaterThan(50);
  });

  it('dada coluna timestamptz quando lida então continua instante', async () => {
    const response = await get('/v1/inf/rait/clocks');
    const [clock] = response.body as { flag_changed_at: string }[];
    expect(clock!.flag_changed_at).toMatch(
      /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/,
    );
  });

  it.each([
    ['ontem', 'waive-appeal', true, 1],
    ['ontem', 'authority-appeal', false, 1],
    ['hoje', 'waive-appeal', false, 0],
    ['hoje', 'authority-appeal', true, 0],
  ])(
    'dado T-R2 que vence %s no fuso do tenant quando %s então aceito=%s',
    async (_label, command, accepted, daysAgo) => {
      const service = app.get(InfractionCommandService, {
        strict: false,
      }) as unknown as {
        assertTimer(
          tx: unknown,
          tenantId: string,
          current: { id: string },
          input: { command: string },
          trigger: { code: string },
        ): Promise<void>;
      };
      await client.query('begin');
      try {
        await client.query("select set_config('app.tenant_id', $1, true)", [
          TENANT,
        ]);
        const infraction = await client.query<{ id: string }>(
          'select id from inf.infraction where tenant_id = $1 order by id limit 1',
          [TENANT],
        );
        const id = infraction.rows[0]!.id;
        await client.query(
          `delete from inf.infraction_timer
            where infraction_id = $1 and timer_code = 'T-R2'`,
          [id],
        );
        await client.query(
          `insert into inf.infraction_timer
             (tenant_id, infraction_id, timer_code, start_basis, started_on,
              raw_due_on, due_on, status, legal_basis)
           select tenant.id, $2, 'T-R2', 'ciencia', due.day - 30, due.day,
                  due.day, 'armado', 'CTB art. 288'
             from auth.tenants tenant,
                  lateral (select (clock_timestamp() at time zone tenant.timezone)::date - $3::int as day) due
            where tenant.id = $1`,
          [TENANT, id, daysAgo],
        );
        const outcome = await service
          .assertTimer(client, TENANT, { id }, { command }, { code: 'spec' })
          .then(
            () => undefined,
            (error: { code?: string }) => error.code,
          );
        expect(outcome).toBe(
          accepted ? undefined : 'RAIT.INFRACTION_TIMER_EXPIRED',
        );
      } finally {
        await client.query('rollback');
      }
    },
  );
});
