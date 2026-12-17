import { createHash } from 'node:crypto';
import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { RequestContext } from '@stynx-nyx/core';
import { Database } from '@stynx-nyx/data';
import { OutboxService } from '@stynx-nyx/outbox';
import { withTenantContext } from '@detran/shared';
import { RenachTransmissionDispatcher } from './renach-transmission.dispatcher.js';
import {
  boundedLimit,
  RENACH_DESTINATION,
  type SqlTransaction,
} from './transmission-outbox.js';

export { PEC_RENACH_PORT } from './renach-transmission.dispatcher.js';

export interface DispatchResult {
  outboxId: string;
  status: 'acked' | 'error';
  providerProtocol?: string;
  error?: string;
}

export interface RenachAcknowledgementInput {
  idempotencyKey: string;
  status: 'ACKED' | 'ERROR';
  providerProtocol?: string;
  providerCode?: string;
  message?: string;
}

export interface AcknowledgementResult {
  eventId: string;
  outboxId: string;
  status: 'acked' | 'error';
  duplicate: boolean;
}

@Injectable()
export class PecRenachTransmissionService {
  constructor(
    private readonly database: Database,
    private readonly requestContext: RequestContext,
    private readonly outbox: OutboxService,
    private readonly dispatcher: RenachTransmissionDispatcher,
  ) {}

  async dispatchDue(limit = 25): Promise<DispatchResult[]> {
    const outcomes = await this.outbox.dispatchTenantEventsDue(
      boundedLimit(limit),
      { destination: RENACH_DESTINATION },
    );
    return outcomes.map(({ row, dispatched, error }) => {
      if (!dispatched)
        return {
          outboxId: row.id,
          status: 'error' as const,
          ...(error ? { error } : {}),
        };
      const providerProtocol = this.dispatcher.protocolOf(row);
      return {
        outboxId: row.id,
        status: 'acked' as const,
        ...(providerProtocol ? { providerProtocol } : {}),
      };
    });
  }

  /**
   * Callback of the provider. The caller is `RenachWebhookGuard`'s route, which
   * has already verified the HMAC of these exact bytes.
   */
  recordAcknowledgement(
    eventId: string,
    rawBody: Buffer,
    input: RenachAcknowledgementInput,
  ): Promise<AcknowledgementResult> {
    if (!eventId.trim() || !input.idempotencyKey?.trim()) {
      throw new BadRequestException(
        'RENACH acknowledgement identity is required',
      );
    }
    if (input.status !== 'ACKED' && input.status !== 'ERROR') {
      throw new BadRequestException(
        'Unsupported RENACH acknowledgement status',
      );
    }
    if (input.status === 'ERROR' && !input.message?.trim()) {
      throw new BadRequestException(
        'RENACH error acknowledgement requires a message',
      );
    }
    const payloadHash = createHash('sha256').update(rawBody).digest('hex');
    return this.transaction(async (tx) => {
      const inserted = await tx.query<{ id: string }>(
        `insert into integration.inbox_receipt
          (provider, event_id, payload_sha256, status)
         values ('RENACH', $1, $2, 'received')
         on conflict (tenant_id, provider, event_id) do nothing
         returning id`,
        [eventId, payloadHash],
      );
      const receipt = await tx.query<{
        id: string;
        payload_sha256: string;
        status: 'received' | 'processed' | 'error';
      }>(
        `select id, payload_sha256, status
           from integration.inbox_receipt
          where provider = 'RENACH' and event_id = $1
          for update`,
        [eventId],
      );
      const currentReceipt = receipt.rows[0];
      if (!currentReceipt || currentReceipt.payload_sha256 !== payloadHash) {
        throw new ConflictException(
          'RENACH event identity was reused with a different payload',
        );
      }
      const outbox = await tx.query<{
        id: string;
        status: string;
      }>(
        `select event.id, delivery.status
           from outbox.events event
           join outbox.event_delivery delivery
             on delivery.tenant_id = event.tenant_id
            and delivery.event_id = event.id
          where event.idempotency_key = $1
            and event.entity = 'ch.renach.exam-result'
          for update of delivery`,
        [input.idempotencyKey],
      );
      const item = outbox.rows[0];
      if (!item) {
        throw new BadRequestException(
          'RENACH acknowledgement target was not found',
        );
      }
      if (!inserted.rows[0] && currentReceipt.status === 'processed') {
        return {
          eventId,
          outboxId: item.id,
          status: item.status === 'ACKED' ? 'acked' : 'error',
          duplicate: true,
        };
      }
      // A confirmed or retired item keeps its state; the package records the
      // callback bytes as evidence either way.
      const settled = item.status === 'ACKED' || item.status === 'RETIRED';
      const effectiveStatus =
        item.status === 'ACKED' || (!settled && input.status === 'ACKED')
          ? 'acked'
          : 'error';
      await this.outbox.ackTenantEvent({
        eventId: item.id,
        status: input.status,
        rawBody,
        hmacVerified: true,
      });
      if (!settled) {
        await tx.query(
          `update outbox.event_delivery
              set last_error = $2, updated_at = clock_timestamp()
            where event_id = $1::uuid`,
          [
            item.id,
            input.status === 'ERROR' ? (input.message?.trim() ?? null) : null,
          ],
        );
      }
      await tx.query(
        `update integration.inbox_receipt
            set status = 'processed', processed_at = now(),
                error_details = null, updated_at = now()
          where id = $1`,
        [currentReceipt.id],
      );
      return {
        eventId,
        outboxId: item.id,
        status: effectiveStatus,
        duplicate: false,
      };
    });
  }

  private transaction<T>(
    work: (transaction: SqlTransaction) => Promise<T>,
  ): Promise<T> {
    return withTenantContext(this.database, this.requestContext, (tx) =>
      work(tx as SqlTransaction),
    );
  }
}
