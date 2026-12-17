// ADR-0073 — porta de transmissão sobre o modo de eventos do
// `@stynx-nyx/outbox`.
import {
  OutboxEventConflictError,
  OutboxEventNotFailedError,
  OutboxNotFoundError,
  type OutboxService,
} from '@stynx-nyx/outbox';
import type { Transaction } from '@stynx-nyx/data';
import {
  TransmissionNotFailedError,
  type TransmissionItem,
  type TransmissionOutbox,
  type TransmissionRetry,
} from './transmission-outbox.js';

interface Queryable {
  query<T extends Record<string, unknown>>(
    sql: string,
    values?: readonly unknown[],
  ): Promise<{ rows: T[] }>;
}

export class StynxTransmissionOutbox implements TransmissionOutbox {
  constructor(private readonly outbox: OutboxService) {}

  async append(
    tx: Transaction,
    item: TransmissionItem,
  ): Promise<{ id: string }> {
    try {
      const event = await this.outbox.appendInTransaction(tx, {
        entity: item.topic,
        entityId: item.aggregateId,
        idempotencyKey: item.idempotencyKey,
        payload: item.payload,
        metadata: { aggregateType: item.aggregateType },
      });
      return { id: event.id };
    } catch (error) {
      if (!(error instanceof OutboxEventConflictError)) throw error;
      // The package refuses a reused key whose payload differs. A repeated
      // command only differs by its own timestamp, and the first item stands.
      const existing = await (tx as unknown as Queryable).query<{ id: string }>(
        `select id from outbox.events
          where tenant_id = auth.current_tenant() and idempotency_key = $1
            and entity = $2 and entity_id = $3`,
        [item.idempotencyKey, item.topic, item.aggregateId],
      );
      if (!existing.rows[0]) throw error;
      return { id: existing.rows[0].id };
    }
  }

  async retry(id: string): Promise<TransmissionRetry | undefined> {
    try {
      const event = await this.outbox.retryEvent(id, { immediate: true });
      return {
        id: event.id,
        topic: event.entity,
        status: 'pending',
        attempts: event.delivery.attempts,
      };
    } catch (error) {
      if (error instanceof OutboxNotFoundError) return undefined;
      if (error instanceof OutboxEventNotFailedError) {
        const status = (error.context as { status?: string } | undefined)
          ?.status;
        throw new TransmissionNotFailedError(id, legacyStatus(status));
      }
      throw error;
    }
  }
}

/** Same vocabulary as `integration.outbox_item` (DDL 76). */
function legacyStatus(status: string | undefined): string {
  switch (status) {
    case 'PENDING':
      return 'pending';
    case 'SENT':
    case 'SENT_UNRESOLVED':
      return 'processing';
    case 'ACKED':
      return 'acked';
    case 'RETIRED':
      return 'retired';
    default:
      return 'unknown';
  }
}
