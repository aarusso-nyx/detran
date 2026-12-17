import { Injectable } from '@nestjs/common';
import { RequestContext } from '@stynx-nyx/core';
import { Database, type Transaction } from '@stynx-nyx/data';
import { withTenantContext } from '@detran/shared';

type Tx = Pick<Transaction, 'query'>;

@Injectable()
export class InfractionDeadlineSweep {
  constructor(
    private readonly database: Database,
    private readonly requestContext: RequestContext,
  ) {}

  run(
    limit = 500,
  ): Promise<{ claimed: number; expired: number; alerts: number }> {
    const bounded = Math.max(1, Math.min(500, Math.trunc(limit)));
    return withTenantContext(
      this.database,
      this.requestContext,
      async (rawTx) => {
        const tx = rawTx as Tx;
        const timers = (
          await tx.query<{ id: string; timer_code: string }>(
            // rait-deadline-engine.md §5: "hoje" é a data civil no fuso do tenant.
            `select timer.id, timer.timer_code
               from inf.infraction_timer timer
               join auth.tenants tenant on tenant.id = timer.tenant_id
              where timer.status = 'armado' and timer.satisfied_at is null
                and timer.due_on < (clock_timestamp() at time zone tenant.timezone)::date
              order by timer.due_on, timer.id
              limit $1 for update of timer skip locked`,
            [bounded],
          )
        ).rows;
        let expired = 0;
        let alerts = 0;
        for (const timer of timers) {
          const alertOnly = ['T-PAR-3A', 'T-PRESC-5A', 'T-NA-IND'].includes(
            timer.timer_code,
          );
          const updated = await tx.query(
            `update inf.infraction_timer set status = 'vencido', expired_at = clock_timestamp(),
             updated_at = clock_timestamp()
           where id = $1 and status = 'armado' and satisfied_at is null returning id`,
            [timer.id],
          );
          if (!updated.rows[0]) continue;
          expired += 1;
          if (alertOnly) alerts += 1;
        }
        return { claimed: timers.length, expired, alerts };
      },
    );
  }
}
