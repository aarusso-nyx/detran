// ADR-0073 — entrega das transmissões nacionais pelo `@stynx-nyx/outbox`:
// conexão fixada antes do primeiro envio (ADR-0064 §5), confirmação síncrona do
// provedor e evidência da tentativa.
import { createHash } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { Database, type Transaction } from '@stynx-nyx/data';
import type { OutboxRow, OutboxTransportEvidence } from '@stynx-nyx/outbox';

/** Identity of the SENATRAN connection this instance resolved at bootstrap. */
export const SENATRAN_CONNECTION_ID = Symbol('SENATRAN_CONNECTION_ID');

export const RENACH_DESTINATION = 'renach';
export const RENAEST_DESTINATION = 'renaest';

export type SqlTransaction = Transaction & {
  query<T extends Record<string, unknown> = Record<string, unknown>>(
    sql: string,
    values?: readonly unknown[],
  ): Promise<{ rows: T[] }>;
};

/** The item was first sent through another connection; nothing was sent now. */
export class TransmissionHeldError extends Error {
  constructor(
    readonly pinnedConnection: string,
    readonly currentConnection: string,
  ) {
    super(
      `Transmission is pinned to connection ${pinnedConnection}; ${currentConnection} requires explicit reconciliation`,
    );
    this.name = 'TransmissionHeldError';
  }
}

/** Failed delivery carrying the evidence the outbox records with the attempt. */
export class TransmissionDeliveryError extends Error {
  constructor(
    message: string,
    readonly evidence: OutboxTransportEvidence,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = 'TransmissionDeliveryError';
  }
}

@Injectable()
export class TransmissionDelivery {
  constructor(
    private readonly database: Database,
    @Inject(SENATRAN_CONNECTION_ID) private readonly connectionId: string,
  ) {}

  /**
   * Commits the connection of the first delivery before anything is sent and
   * refuses a retry that would reach another one. `txIndependent` rejects an
   * ambient transaction: a pin that could still roll back protects nothing.
   */
  async pinConnection(row: OutboxRow): Promise<void> {
    const pinned = await this.database.txIndependent(
      async (transaction) => {
        const tx = transaction as SqlTransaction;
        await tx.query(
          `insert into integration.delivery_connection
             (tenant_id, event_id, connection_id, source, actor_id)
           select auth.current_tenant(), $1::uuid, $2, 'first-delivery',
                  nullif(current_setting('app.actor_id', true), '')::uuid
            where not exists (
              select 1 from integration.delivery_connection
               where event_id = $1::uuid)
           on conflict (tenant_id, event_id) where source <> 'reconciliation'
           do nothing`,
          [row.id, this.connectionId],
        );
        const current = await tx.query<{ connection_id: string }>(
          `select connection_id from integration.delivery_connection
            where event_id = $1::uuid order by seq desc limit 1`,
          [row.id],
        );
        return current.rows[0]?.connection_id;
      },
      { role: 'app', requireActor: true, retry: false },
    );
    if (pinned !== this.connectionId)
      throw new TransmissionHeldError(
        pinned ?? 'legacy:unrecorded',
        this.connectionId,
      );
  }

  /**
   * The provider answers the submission itself, so the response is the
   * acknowledgement. `ackTenantEvent` only accepts an HMAC-verified callback;
   * recording one here would be false evidence, so this writes the same
   * projection with the true source, in the caller's transaction.
   */
  async settle(
    tx: SqlTransaction,
    row: OutboxRow,
    response: unknown,
  ): Promise<void> {
    const settled = await tx.query(
      `update outbox.event_delivery
          set status = 'ACKED', lease_until = null, next_attempt_at = null,
              last_error = null, updated_at = clock_timestamp()
        where event_id = $1::uuid and status = 'SENT'
        returning event_id`,
      [row.id],
    );
    if (!settled.rows[0]) return;
    await tx.query(
      `insert into outbox.event_acks
         (tenant_id, event_id, status, raw_sha256, identity_verified,
          hmac_verified, verification_source)
       values (auth.current_tenant(), $1::uuid, 'ACKED', $2, false, false,
               'synchronous-response')`,
      [row.id, sha256(response)],
    );
  }

  /**
   * Attempt evidence without the payload: the request carries CPF and clinical
   * results, so only its digest is kept, as before the migration.
   */
  evidence(input: {
    request: unknown;
    protocol?: string | undefined;
    providerCode?: string | undefined;
  }): OutboxTransportEvidence {
    return {
      provider: 'SENATRAN',
      ...(input.protocol ? { protocol: input.protocol } : {}),
      requestHeaders: {
        'x-detran-connection': this.connectionId,
        'x-detran-request-sha256': sha256(input.request),
        ...(input.providerCode
          ? { 'x-detran-provider-code': input.providerCode }
          : {}),
      },
    };
  }
}

export function sha256(value: unknown): string {
  return createHash('sha256').update(JSON.stringify(value)).digest('hex');
}

export function boundedLimit(limit: number): number {
  return Number.isFinite(limit)
    ? Math.max(1, Math.min(25, Math.floor(limit)))
    : 25;
}
