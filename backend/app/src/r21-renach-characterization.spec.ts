import { createHash } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';

import { PecRenachTransmissionService } from './pec-renach-transmission.service.js';

function subject(query: ReturnType<typeof vi.fn>) {
  const database = {
    tx: async <T>(work: (transaction: { query: typeof query }) => Promise<T>) =>
      work({ query }),
  };
  const context = {
    hasActiveContext: () => true,
    snapshot: () => ({
      tenantId: 'fixture-tenant-a',
      actorId: 'fixture-actor',
      requestId: 'fixture-request',
    }),
  };
  const outbox = {
    dispatchTenantEventsDue: vi.fn(async () => []),
    ackTenantEvent: vi.fn(async () => undefined),
  };
  return {
    service: new PecRenachTransmissionService(
      database as never,
      context as never,
      outbox as never,
      { protocolOf: () => undefined } as never,
    ),
    outbox,
  };
}

describe('R-0021 RENACH caracterizado', () => {
  // A retomada após quinze minutos e o skip locked são do pacote e estão
  // provados no PostgreSQL em transmission-outbox.integration.spec.ts.
  it('dado limite acima do teto quando o despacho ocorre então reclama no máximo 25 itens do destino RENACH', async () => {
    const query = vi.fn();
    const { service, outbox } = subject(query);

    await expect(service.dispatchDue(99)).resolves.toEqual([]);
    expect(outbox.dispatchTenantEventsDue).toHaveBeenCalledWith(25, {
      destination: 'renach',
    });
  });

  it('dado ACK de erro sem mensagem ou status inválido quando recebido então rejeita antes de persistir', async () => {
    const query = vi.fn();
    const { service } = subject(query);

    expect(() =>
      service.recordAcknowledgement('fixture-event', Buffer.from('{}'), {
        idempotencyKey: 'ch.report:fixture-report',
        status: 'ERROR',
      }),
    ).toThrow('requires a message');
    expect(() =>
      service.recordAcknowledgement('fixture-event', Buffer.from('{}'), {
        idempotencyKey: 'ch.report:fixture-report',
        status: 'UNKNOWN' as 'ACKED',
      }),
    ).toThrow('Unsupported RENACH acknowledgement status');
    expect(query).not.toHaveBeenCalled();
  });

  it('dado ACK ERROR com mensagem quando recebido então entrega o ERROR ao outbox e guarda a mensagem do provedor', async () => {
    const body = Buffer.from('{"status":"ERROR"}');
    const payloadHash = createHash('sha256').update(body).digest('hex');
    const query = vi
      .fn()
      .mockResolvedValueOnce({ rows: [{ id: 'receipt-1' }] })
      .mockResolvedValueOnce({
        rows: [
          { id: 'receipt-1', payload_sha256: payloadHash, status: 'received' },
        ],
      })
      .mockResolvedValueOnce({
        rows: [{ id: 'outbox-1', status: 'SENT' }],
      })
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [] });

    const { service, outbox } = subject(query);
    await expect(
      service.recordAcknowledgement('fixture-error-event', body, {
        idempotencyKey: 'ch.report:fixture-report',
        status: 'ERROR',
        message: 'provider refused fixture',
        providerCode: 'REFUSED',
      }),
    ).resolves.toMatchObject({ status: 'error', duplicate: false });
    expect(outbox.ackTenantEvent).toHaveBeenCalledExactlyOnceWith({
      eventId: 'outbox-1',
      status: 'ERROR',
      rawBody: body,
      hmacVerified: true,
    });
    expect(query.mock.calls[3]?.[1]).toEqual([
      'outbox-1',
      'provider refused fixture',
    ]);
  });

  it('dado ACK ERROR após outbox acked quando recebido então não regride o estado confirmado', async () => {
    const body = Buffer.from('{"status":"ERROR","message":"late"}');
    const payloadHash = createHash('sha256').update(body).digest('hex');
    const query = vi
      .fn()
      .mockResolvedValueOnce({ rows: [{ id: 'receipt-1' }] })
      .mockResolvedValueOnce({
        rows: [
          { id: 'receipt-1', payload_sha256: payloadHash, status: 'received' },
        ],
      })
      .mockResolvedValueOnce({
        rows: [{ id: 'outbox-1', status: 'ACKED' }],
      })
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [] });

    const { service } = subject(query);
    await expect(
      service.recordAcknowledgement('fixture-late-event', body, {
        idempotencyKey: 'ch.report:fixture-report',
        status: 'ERROR',
        message: 'late provider error',
      }),
    ).resolves.toMatchObject({ status: 'acked' });
    expect(
      query.mock.calls.some(([statement]) =>
        String(statement).includes('outbox.event_delivery\n              set'),
      ),
    ).toBe(false);
  });

  it('dado event_id reutilizado com payload divergente quando ACK chega então conflita sem atualizar efeitos', async () => {
    const query = vi
      .fn()
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({
        rows: [
          {
            id: 'receipt-1',
            payload_sha256: '0'.repeat(64),
            status: 'received',
          },
        ],
      });

    await expect(
      subject(query).service.recordAcknowledgement(
        'fixture-reused-event',
        Buffer.from('{"status":"ACKED"}'),
        { idempotencyKey: 'ch.report:fixture-report', status: 'ACKED' },
      ),
    ).rejects.toThrow('identity was reused with a different payload');
    expect(query).toHaveBeenCalledTimes(2);
  });
});
