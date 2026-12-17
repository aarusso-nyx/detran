// Suporte de `portal-public-tenancy.e2e.spec.ts` (STYNX 3.2, WP-S9): tenants e
// atores de isolamento de `tools/check-rls-smoke.ts`, controle de papel pelo
// `Database` do app e leitura SSE por `http.get` no servidor real. Não é arquivo
// de teste (vitest só coleta `*.e2e.spec.ts`).
import http, { type IncomingMessage } from 'node:http';
import type { INestApplication } from '@nestjs/common';
import { Database } from '@stynx-nyx/data';
import pg from 'pg';

export const TENANT_A = '00000000-0000-7000-8000-000000000101';
export const TENANT_B = '00000000-0000-7000-8000-000000000102';
export const ACTOR_A = '00000000-0000-4000-8000-000000000201';
export const ACTOR_B = '00000000-0000-4000-8000-000000000202';

export const OWNER_CONNECTION_STRING =
  process.env.DETRAN_TEST_DATABASE_URL ??
  process.env.DATABASE_URL ??
  'postgresql://postgres:postgres@localhost:5432/detran';

export function newOwnerClient(): pg.Client {
  return new pg.Client({ connectionString: OWNER_CONNECTION_STRING });
}

export async function asOwnerRole(client: pg.Client): Promise<void> {
  await client.query(`select set_config('app.role', 'owner', false)`);
}

/** Owner com `app.tenant_id` do tenant cujas linhas de fixture serão gravadas. */
export async function asOwnerIn(
  client: pg.Client,
  tenantId: string,
): Promise<void> {
  await asOwnerRole(client);
  await client.query(`select set_config('app.tenant_id', $1, false)`, [
    tenantId,
  ]);
}

/** Mesmas linhas e o mesmo `on conflict … do update` de `tools/check-rls-smoke.ts`. */
export async function seedIsolationTenants(client: pg.Client): Promise<void> {
  await asOwnerRole(client);
  await client.query(
    `insert into auth.tenants (id, slug, name) values
       ($1, 'rr', 'DETRAN RR'), ($2, 'sp', 'DETRAN SP')
     on conflict (id) do update set name = excluded.name`,
    [TENANT_A, TENANT_B],
  );
  await client.query(
    `insert into auth.users (id, tenant_id, email, display_name) values
       ($1, $3, 'rls-a@detran.invalid', 'RLS A'),
       ($2, $4, 'rls-b@detran.invalid', 'RLS B')
     on conflict (id) do update set tenant_id = excluded.tenant_id`,
    [ACTOR_A, ACTOR_B, TENANT_A, TENANT_B],
  );
  await client.query(
    `insert into auth.memberships (tenant_id, user_id) values ($1, $2), ($3, $4)
     on conflict (tenant_id, user_id) do update set is_active = true`,
    [TENANT_A, ACTOR_A, TENANT_B, ACTOR_B],
  );
}

export interface AppRoleControl {
  current_user: string;
  tenant_id: string | null;
  actor_id: string | null;
}

/**
 * Controle de papel obrigatório: a conexão que o app usa
 * para a operação sob teste é `role_app_backend`, com `app.tenant_id` e
 * `app.actor_id` do contexto.
 */
export async function appRoleControl(
  app: INestApplication,
  tenantId: string,
  actorId: string,
): Promise<AppRoleControl> {
  const database = app.get(Database);
  return database.withRequestContext({ tenantId, actorId }, () =>
    database.tx(
      async (transaction) => {
        const result = await (
          transaction as unknown as {
            query<T>(sql: string): Promise<{ rows: T[] }>;
          }
        ).query<AppRoleControl>(
          `select current_user::text as current_user,
                  current_setting('app.tenant_id', true) as tenant_id,
                  current_setting('app.actor_id', true) as actor_id`,
        );
        return result.rows[0]!;
      },
      { role: 'app', readonly: true },
    ),
  );
}

export interface OpenStream {
  status(): number;
  headers(): Record<string, string | string[] | undefined>;
  body(): string;
  readonly opened: Promise<void>;
  readonly ended: Promise<void>;
  close(): void;
}

/** `opened` resolve no primeiro `: connected` ou na resposta que não é 200. */
export function openStream(
  port: number,
  path: string,
  requestHeaders: Record<string, string>,
  registry: http.ClientRequest[],
): OpenStream {
  let status = 0;
  let raw = '';
  let responseHeaders: Record<string, string | string[] | undefined> = {};
  let resolveOpened!: () => void;
  let resolveEnded!: () => void;
  const opened = new Promise<void>((resolve) => {
    resolveOpened = resolve;
  });
  const ended = new Promise<void>((resolve) => {
    resolveEnded = resolve;
  });
  const finish = (): void => {
    resolveOpened();
    resolveEnded();
  };
  const req = http.get(
    { host: '127.0.0.1', port, path, headers: requestHeaders },
    (res: IncomingMessage) => {
      status = res.statusCode ?? 0;
      responseHeaders = res.headers;
      res.on('data', (chunk: Buffer) => {
        raw += chunk.toString('utf8');
        if (raw.includes(': connected')) resolveOpened();
      });
      if (status !== 200) resolveOpened();
      res.on('end', finish);
      res.on('error', finish);
      res.on('close', finish);
    },
  );
  req.on('error', finish);
  registry.push(req);
  return {
    status: () => status,
    headers: () => responseHeaders,
    body: () => raw,
    opened,
    ended,
    close: () => req.destroy(),
  };
}

export const settle = (ms = 150): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));
