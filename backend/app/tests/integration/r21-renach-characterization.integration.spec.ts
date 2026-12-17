import { randomUUID } from 'node:crypto';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cloneDatabase, type RaceDatabase } from './race-harness.js';

const { Client } = pg;
const tenantA = randomUUID();
const tenantB = randomUUID();
const actorA = randomUUID();
const actorB = randomUUID();
const outboxA = randomUUID();
const outboxB = randomUUID();
// Clone descartável: os eventos do outbox (ADR-0073) são imutáveis.
let clone: RaceDatabase;
let owner: pg.Client;
let appA: pg.Client;
let appB: pg.Client;

async function asTenant<T>(
  client: pg.Client,
  tenantId: string,
  actorId: string,
  work: () => Promise<T>,
): Promise<T> {
  await client.query('begin');
  try {
    await client.query('set local role role_app_backend');
    await client.query("select set_config('app.tenant_id', $1, true)", [
      tenantId,
    ]);
    await client.query("select set_config('app.actor_id', $1, true)", [
      actorId,
    ]);
    const result = await work();
    await client.query('commit');
    return result;
  } catch (error) {
    await client.query('rollback');
    throw error;
  }
}

beforeAll(async () => {
  clone = await cloneDatabase();
  [owner, appA, appB] = [1, 2, 3].map(
    () => new Client({ connectionString: clone.url }),
  ) as [pg.Client, pg.Client, pg.Client];
  await Promise.all([owner.connect(), appA.connect(), appB.connect()]);
  await owner.query("select set_config('app.role', 'owner', false)");
  for (const [tenantId, actorId] of [
    [tenantA, actorA],
    [tenantB, actorB],
  ] as const) {
    await owner.query(
      'insert into auth.tenants (id, slug, name) values ($1, $2, $3)',
      [tenantId, `r21-renach-${tenantId}`, `R21 RENACH ${tenantId}`],
    );
    await owner.query(
      "insert into auth.users (id, tenant_id, email, display_name) values ($1, $2, $3, 'R21 RENACH actor')",
      [actorId, tenantId, `${actorId}@detran.invalid`],
    );
  }
  for (const [outboxId, tenantId] of [
    [outboxA, tenantA],
    [outboxB, tenantB],
  ] as const) {
    await owner.query(
      `insert into outbox.events
        (id, tenant_id, entity, entity_id, idempotency_key, payload, metadata, created_at)
       values ($1, $2, 'ch.renach.exam-result', $3, $4, '{}'::jsonb,
               '{"aggregateType":"ch.report"}'::jsonb,
               date_trunc('milliseconds', clock_timestamp()))`,
      [
        outboxId,
        tenantId,
        `fixture-report-${outboxId}`,
        `r21-renach:${outboxId}`,
      ],
    );
    await owner.query(
      'insert into outbox.event_delivery (tenant_id, event_id) values ($1, $2)',
      [tenantId, outboxId],
    );
  }
});

afterAll(async () => {
  await Promise.all([owner?.end(), appA?.end(), appB?.end()]);
  await clone?.drop();
});

describe('R-0021 isolamento persistido do RENACH', () => {
  it('dado outboxes RENACH de dois tenants quando o caminho app consulta e altera então só alcança o tenant do contexto', async () => {
    const own = await asTenant(appA, tenantA, actorA, async () =>
      appA.query<{ id: string }>(
        "select id from integration.outbox_item where topic = 'ch.renach.exam-result' order by id",
      ),
    );
    expect(own.rows.map((row) => row.id)).toEqual([outboxA]);

    const foreign = await asTenant(appA, tenantA, actorA, async () =>
      appA.query<{ id: string }>(
        'select id from integration.outbox_item where id = $1',
        [outboxB],
      ),
    );
    expect(foreign.rows).toEqual([]);

    const update = await asTenant(appA, tenantA, actorA, async () =>
      appA.query(
        "update outbox.event_delivery set status = 'ACKED' where event_id = $1",
        [outboxB],
      ),
    );
    expect(update.rowCount).toBe(0);

    const preserved = await asTenant(appB, tenantB, actorB, async () =>
      appB.query<{ status: string }>(
        'select status from integration.outbox_item where id = $1',
        [outboxB],
      ),
    );
    expect(preserved.rows).toEqual([{ status: 'pending' }]);
  });
});
