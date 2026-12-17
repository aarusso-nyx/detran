import { Injectable } from '@nestjs/common';
import { RequestContext } from '@stynx-nyx/core';
import { Database } from '@stynx-nyx/data';
import { OutboxService } from '@stynx-nyx/outbox';
import { withTenantContext } from '@detran/shared';
import { RenaestTransmissionDispatcher } from './renaest-transmission.dispatcher.js';
import {
  boundedLimit,
  RENAEST_DESTINATION,
  type SqlTransaction,
} from './transmission-outbox.js';

export { BOAT_RENAEST_PORT } from './renaest-transmission.dispatcher.js';

export interface BoatRenaestDispatchResult {
  outboxId: string;
  status: 'acked' | 'error';
  protocol?: string;
  error?: string;
}

/**
 * Tenant-scoped executor for the durable BOAT RENAEST outbox.
 *
 * The scheduler and the tenant discovery mechanism are deliberately outside
 * this component. `runOnce` must be called only while the caller has bound a
 * tenant and actor to RequestContext; that preserves the RLS request path and
 * avoids an owner-role scan across tenants.
 */
@Injectable()
export class BoatRenaestTransmissionService {
  constructor(
    private readonly database: Database,
    private readonly requestContext: RequestContext,
    private readonly outbox: OutboxService,
    private readonly dispatcher: RenaestTransmissionDispatcher,
  ) {}

  async runOnce(limit = 25): Promise<BoatRenaestDispatchResult[]> {
    await withTenantContext(this.database, this.requestContext, (tx) =>
      this.assertMonthlyTimer(tx as SqlTransaction),
    );
    const outcomes = await this.outbox.dispatchTenantEventsDue(
      boundedLimit(limit),
      { destination: RENAEST_DESTINATION },
    );
    return outcomes.map(({ row, dispatched, error }) => {
      if (!dispatched)
        return {
          outboxId: row.id,
          status: 'error' as const,
          error: failureCode(error),
        };
      const protocol = this.dispatcher.protocolOf(row);
      return {
        outboxId: row.id,
        status: 'acked' as const,
        ...(protocol ? { protocol } : {}),
      };
    });
  }

  private async assertMonthlyTimer(tx: SqlTransaction): Promise<void> {
    const result = await tx.query<{ value_json: unknown }>(
      `select parameter.value_json
         from est.crash_timer_ref timer
         join ops.parameter parameter on parameter.key = timer.parameter_key
          and parameter.surface = 'est' and parameter.scope = 'tenant'
          and parameter.status = 'vigente' and parameter.effective_from <= current_date
          and (parameter.effective_to is null or parameter.effective_to >= current_date)
        where timer.code = 'T-BOAT-TRANSM' and timer.trigger_state = 'FECHADO'
          and timer.default_period = 'monthly' and timer.owner = 'sinistro'
          and timer.status = 'vigente'
        order by parameter.effective_from desc, parameter.version desc limit 1`,
    );
    if (jsonString(result.rows[0]?.value_json) !== 'monthly') {
      throw new Error('T-BOAT-TRANSM monthly parameter is not active');
    }
  }
}

/** The job contract exposes the catalogue code; the message stays in the item. */
function failureCode(error: string | undefined): string {
  return /BOAT\.[A-Z_]+/u.exec(error ?? '')?.[0] ?? 'BOAT.RENAEST_UNAVAILABLE';
}

function jsonString(value: unknown): string | undefined {
  if (typeof value === 'string') return value.replace(/^"|"$/gu, '');
  return undefined;
}
