import { createHash } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';

import { PecRenachTransmissionService } from './pec-renach-transmission.service.js';
import { RenachTransmissionDispatcher } from './renach-transmission.dispatcher.js';
import { TransmissionDelivery } from './transmission-outbox.js';

const CONNECTION = 'senatran-rest@1/test/http://mock:4010';
const claimed = {
  id: 'outbox-1',
  entity: 'ch.renach.exam-result',
  entityId: 'report-1',
  payload: { reportId: 'report-1', kind: 'MEDICAL' },
  idempotencyKey: 'ch.report:report-1',
};

const medicalSource = {
  report_id: 'report-1',
  kind: 'MEDICAL',
  artifact_sha256: 'a'.repeat(64),
  signed_at: '2026-08-31T12:01:00.000Z',
  renach_process_key: 'RN123',
  renach_process_type: 'RENEWAL',
  current_category: 'B',
  requested_category: null,
  appointment_id: 'appointment-1',
  clinic_code: 'clinic-1',
  clinic_cnpj: '12345678000199',
  patient_cpf: '11144477735',
  patient_name: 'Candidate',
  patient_birth_date: '1980-01-01',
  examiner_cpf: '52998224725',
  council_type: 'CRM',
  council_number: '1234',
  council_state: 'AM',
  performed_at: '2026-08-31T12:00:00.000Z',
  result: 'APTO',
  valid_until: '2031-08-31',
  restrictions: [],
};

type Query = ReturnType<typeof vi.fn>;

/** Answers by statement, so a test only states the data that matters to it. */
function sql(
  source: object = medicalSource,
  pinned = CONNECTION,
  calls: string[] = [],
): Query {
  return vi.fn(async (statement: string) => {
    if (statement.includes('ch.report report')) return { rows: [source] };
    if (statement.includes('insert into integration.delivery_connection')) {
      calls.push('pin');
      return { rows: [] };
    }
    if (statement.includes('from integration.delivery_connection'))
      return { rows: [{ connection_id: pinned }] };
    if (statement.includes('update outbox.event_delivery')) {
      calls.push('settle');
      return { rows: [{ event_id: 'outbox-1' }] };
    }
    if (statement.includes('insert into outbox.event_acks'))
      return { rows: [] };
    throw new Error(`Unexpected statement: ${statement}`);
  });
}

function subject(query: Query, renach: object, rows: object[] = [claimed]) {
  const run = async <T>(
    work: (transaction: { query: Query }) => Promise<T>,
    options: unknown,
  ) => {
    expect(options).toMatchObject({ role: 'app' });
    return work({ query });
  };
  const database = { tx: run, txIndependent: run };
  const context = {
    hasActiveContext: () => true,
    snapshot: () => ({
      tenantId: 'tenant-1',
      actorId: 'actor-1',
      requestId: 'request-1',
    }),
  };
  const dispatcher = new RenachTransmissionDispatcher(
    database as never,
    context as never,
    new TransmissionDelivery(database as never, CONNECTION),
    renach as never,
  );
  // The claim itself belongs to the package and is proven on PostgreSQL in
  // transmission-outbox.integration.spec.ts.
  const outbox = {
    dispatchTenantEventsDue: vi.fn(async () =>
      Promise.all(
        rows.map(async (row) => {
          try {
            evidence.push(await dispatcher.sendEvent(row as never));
            return { row, dispatched: true };
          } catch (error) {
            evidence.push((error as { evidence: object }).evidence);
            return { row, dispatched: false, error: (error as Error).message };
          }
        }),
      ),
    ),
    ackTenantEvent: vi.fn(async () => undefined),
  };
  const evidence: object[] = [];
  return {
    service: new PecRenachTransmissionService(
      database as never,
      context as never,
      outbox as never,
      dispatcher,
    ),
    outbox,
    evidence,
  };
}

function sha256(value: unknown): string {
  return createHash('sha256').update(JSON.stringify(value)).digest('hex');
}

describe('PecRenachTransmissionService', () => {
  it('AC-PEC-009-1 dispatches a minimum result payload with the durable key', async () => {
    const query = sql(medicalSource);
    const submitMedicalExam = vi.fn().mockResolvedValue({
      protocol: 'RENACH-1',
      examId: 'exam-remote-1',
      result: 'APTO',
    });

    const { service, outbox, evidence } = subject(query, {
      submitMedicalExam,
    });
    await expect(service.dispatchDue()).resolves.toEqual([
      {
        outboxId: 'outbox-1',
        status: 'acked',
        providerProtocol: 'RENACH-1',
      },
    ]);
    expect(outbox.dispatchTenantEventsDue).toHaveBeenCalledWith(25, {
      destination: 'renach',
    });

    expect(submitMedicalExam).toHaveBeenCalledWith(
      expect.objectContaining({
        renachNumber: 'RN123',
        result: 'APTO',
        signature: { hash: 'a'.repeat(64), signedAt: medicalSource.signed_at },
      }),
      expect.objectContaining({
        tenantId: 'tenant-1',
        metadata: { idempotencyKey: 'ch.report:report-1' },
      }),
    );
    expect(JSON.stringify(submitMedicalExam.mock.calls[0]?.[0])).not.toMatch(
      /exam_data|anamnes|content|protocolos?/iu,
    );
    const request = submitMedicalExam.mock.calls[0]?.[0] as unknown;
    expect(evidence).toEqual([
      {
        provider: 'SENATRAN',
        protocol: 'RENACH-1',
        requestHeaders: {
          'x-detran-connection': CONNECTION,
          'x-detran-request-sha256': sha256(request),
        },
      },
    ]);
    const settle = query.mock.calls.find(([statement]) =>
      String(statement).includes('update outbox.event_delivery'),
    );
    expect(settle?.[0]).toContain("status = 'ACKED'");
  });

  it('AC-PEC-009-2 exposes provider failure and schedules a visible retry', async () => {
    const query = sql(medicalSource);
    const submitMedicalExam = vi
      .fn()
      .mockRejectedValue(new Error('provider unavailable'));

    const { service, evidence } = subject(query, { submitMedicalExam });
    await expect(service.dispatchDue()).resolves.toEqual([
      {
        outboxId: 'outbox-1',
        status: 'error',
        error: 'provider unavailable',
      },
    ]);
    // Nothing confirms the item, so the package keeps it as a failed attempt;
    // the fifteen-minute retry is proven on PostgreSQL.
    expect(
      query.mock.calls.some(([statement]) =>
        String(statement).includes('update outbox.event_delivery'),
      ),
    ).toBe(false);
    expect(evidence).toMatchObject([
      {
        provider: 'SENATRAN',
        requestHeaders: { 'x-detran-connection': CONNECTION },
      },
    ]);
  });

  it('commits the connection before the provider is called', async () => {
    const calls: string[] = [];
    const submitMedicalExam = vi.fn(async () => {
      calls.push('send');
      return { protocol: 'RENACH-1' };
    });

    await subject(sql(medicalSource, CONNECTION, calls), {
      submitMedicalExam,
    }).service.dispatchDue();
    expect(calls).toEqual(['pin', 'send', 'settle']);
  });

  it('holds a retry pinned to another connection without calling the provider', async () => {
    const submitMedicalExam = vi.fn();
    const { service } = subject(sql(medicalSource, 'legacy:unrecorded'), {
      submitMedicalExam,
    });

    await expect(service.dispatchDue()).resolves.toEqual([
      {
        outboxId: 'outbox-1',
        status: 'error',
        error: expect.stringContaining('requires explicit reconciliation'),
      },
    ]);
    expect(submitMedicalExam).not.toHaveBeenCalled();
  });

  it('AC-PEC-007-4 retransmits a signed amended result and artifact', async () => {
    const addendumClaim = {
      ...claimed,
      payload: {
        ...claimed.payload,
        addendumId: 'addendum-1',
      },
      idempotencyKey: 'ch.report-addendum:addendum-1',
    };
    const amendedSource = {
      ...medicalSource,
      artifact_sha256: 'c'.repeat(64),
      signed_at: '2026-08-31T13:01:00.000Z',
      result: 'INAPTO_TEMPORARIO',
    };
    const query = sql(amendedSource);
    const submitMedicalExam = vi.fn().mockResolvedValue({
      protocol: 'RENACH-2',
      examId: 'exam-remote-1',
      result: 'INAPTO_TEMPORARIO',
    });

    await expect(
      subject(query, { submitMedicalExam }, [
        addendumClaim,
      ]).service.dispatchDue(),
    ).resolves.toEqual([
      {
        outboxId: 'outbox-1',
        status: 'acked',
        providerProtocol: 'RENACH-2',
      },
    ]);

    expect(query.mock.calls[0]?.[0]).toContain('ch.report_addendum');
    expect(query.mock.calls[0]?.[1]).toEqual(['report-1', 'addendum-1']);
    expect(submitMedicalExam).toHaveBeenCalledWith(
      expect.objectContaining({
        result: 'INAPTO_TEMPORARIO',
        signature: {
          hash: 'c'.repeat(64),
          signedAt: amendedSource.signed_at,
        },
      }),
      expect.objectContaining({
        metadata: { idempotencyKey: 'ch.report-addendum:addendum-1' },
      }),
    );
  });

  it('AC-PEC-009-5 bounds the batch handed to the coordinated claim', async () => {
    const query = sql();
    const submitMedicalExam = vi.fn();
    const { service, outbox } = subject(query, { submitMedicalExam }, []);

    await expect(service.dispatchDue(500)).resolves.toEqual([]);
    expect(outbox.dispatchTenantEventsDue).toHaveBeenCalledWith(25, {
      destination: 'renach',
    });
    expect(query).not.toHaveBeenCalled();
    expect(submitMedicalExam).not.toHaveBeenCalled();
  });

  it('fails closed when queue metadata disagrees with the report kind', async () => {
    const query = sql();
    const submitMedicalExam = vi.fn();
    const submitPsychologicalEvaluation = vi.fn();

    await expect(
      subject(query, { submitMedicalExam, submitPsychologicalEvaluation }, [
        { ...claimed, payload: { ...claimed.payload, kind: 'PSYCH' } },
      ]).service.dispatchDue(),
    ).resolves.toEqual([
      expect.objectContaining({
        outboxId: 'outbox-1',
        status: 'error',
        error: expect.stringContaining('does not match MEDICAL'),
      }),
    ]);
    expect(submitMedicalExam).not.toHaveBeenCalled();
    expect(submitPsychologicalEvaluation).not.toHaveBeenCalled();
  });

  it('normalizes a non-finite dispatch limit before claiming', async () => {
    const { service, outbox } = subject(
      sql(),
      { submitMedicalExam: vi.fn() },
      [],
    );

    await expect(service.dispatchDue(Number.NaN)).resolves.toEqual([]);
    expect(outbox.dispatchTenantEventsDue).toHaveBeenCalledWith(25, {
      destination: 'renach',
    });
  });

  it('AC-PEC-009-3 records a RENACH ACK once and resolves the outbox item', async () => {
    const body = Buffer.from(
      JSON.stringify({
        idempotencyKey: 'ch.report:report-1',
        status: 'ACKED',
        providerProtocol: 'RENACH-1',
      }),
    );
    const payloadHash = createHash('sha256').update(body).digest('hex');
    const query = vi
      .fn()
      .mockResolvedValueOnce({ rows: [{ id: 'receipt-1' }] })
      .mockResolvedValueOnce({
        rows: [
          {
            id: 'receipt-1',
            payload_sha256: payloadHash,
            status: 'received',
          },
        ],
      })
      .mockResolvedValueOnce({
        rows: [{ id: 'outbox-1', status: 'SENT' }],
      })
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [] });
    const { service, outbox } = subject(query, {
      submitMedicalExam: vi.fn(),
    });

    await expect(
      service.recordAcknowledgement('event-1', body, {
        idempotencyKey: 'ch.report:report-1',
        status: 'ACKED',
        providerProtocol: 'RENACH-1',
      }),
    ).resolves.toEqual({
      eventId: 'event-1',
      outboxId: 'outbox-1',
      status: 'acked',
      duplicate: false,
    });
    expect(query.mock.calls[0]?.[0]).toContain('on conflict');
    expect(outbox.ackTenantEvent).toHaveBeenCalledExactlyOnceWith({
      eventId: 'outbox-1',
      status: 'ACKED',
      rawBody: body,
      hmacVerified: true,
    });
    expect(query.mock.calls[3]?.[0]).toContain('set last_error = $2');
    expect(query.mock.calls[3]?.[1]).toEqual(['outbox-1', null]);
    expect(query.mock.calls[4]?.[0]).toContain("status = 'processed'");
  });

  it('AC-PEC-009-3 treats the same processed event as an idempotent duplicate', async () => {
    const body = Buffer.from(
      JSON.stringify({
        idempotencyKey: 'ch.report:report-1',
        status: 'ACKED',
      }),
    );
    const payloadHash = createHash('sha256').update(body).digest('hex');
    const query = vi
      .fn()
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({
        rows: [
          { id: 'receipt-1', payload_sha256: payloadHash, status: 'processed' },
        ],
      })
      .mockResolvedValueOnce({
        rows: [{ id: 'outbox-1', status: 'ACKED' }],
      });

    const { service, outbox } = subject(query, { submitMedicalExam: vi.fn() });
    await expect(
      service.recordAcknowledgement('event-1', body, {
        idempotencyKey: 'ch.report:report-1',
        status: 'ACKED',
      }),
    ).resolves.toEqual({
      eventId: 'event-1',
      outboxId: 'outbox-1',
      status: 'acked',
      duplicate: true,
    });
    expect(query).toHaveBeenCalledTimes(3);
    expect(outbox.ackTenantEvent).not.toHaveBeenCalled();
  });
});
