import { generateKeyPairSync, randomBytes, randomUUID } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import {
  CognitoJwtValidator,
  InMemoryPermissionCacheBackend,
  RedisPermissionCacheBackend,
} from '@stynx-nyx/auth';
import { generateRequestId } from '@stynx-nyx/core';
import {
  InMemorySessionStore,
  RedisSessionStore,
  resolveSessionsOptions,
  STYNX_SESSIONS_OPTIONS,
} from '@stynx-nyx/sessions';
import pg from 'pg';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { PadesSigningHttpAdapter } from '@detran/ch-clinical-reports';

import { AppModule } from '../../src/app.module.js';
import { detranSessionsOptions } from '../../src/detran-runtime.js';

/**
 * `POST /sessions` mirrors every session into `auth.sessions`, and STYNX first
 * calls `auth.ensure_sessions_partition`. Without that function in the detran DDL
 * the login fails outside the local profiles, where STYNX sessions are composed.
 *
 * Only external edges are replaced: Redis (the published in-memory stores), the
 * Secrets Manager signing key, the Cognito JWKS lookup and the clinical signing
 * service. The route, its guards, the session service, the mirror writer and the
 * database roles are the real ones.
 */
const keys = [
  'DETRAN_AUTH_MODE',
  'DETRAN_CLINICAL_SIGNING_HEALTH_URL',
  'DETRAN_CLINICAL_SIGNING_TOKEN',
  'DETRAN_CLINICAL_SIGNING_URL',
  'DETRAN_RUNTIME_PROFILE',
  'DETRAN_SEFAZ_REAL_BASE_URL',
  'STYNX_APP_DATABASE_URL',
  'STYNX_COGNITO_ISSUER',
  'STYNX_OWNER_DATABASE_URL',
  'STYNX_READER_DATABASE_URL',
  'STYNX_REDIS_URL',
  'STYNX_SESSION_ISSUER',
  'STYNX_SESSION_SIGNING_KEY_SET',
  'STYNX_SESSION_SIGNING_SECRET_ID',
] as const;
const original = Object.fromEntries(keys.map((key) => [key, process.env[key]]));

const ownerUrl =
  process.env.DETRAN_TEST_DATABASE_URL ??
  process.env.DATABASE_URL ??
  'postgresql://postgres:postgres@localhost:5432/detran';
const owner = new pg.Client({ connectionString: ownerUrl });

const suffix = randomBytes(4).toString('hex');
const logins = [`detran_e2e_app_${suffix}`, `detran_e2e_reader_${suffix}`];
const loginPassword = randomBytes(12).toString('hex');
// STYNX tenant ids are UUIDv7; `generateRequestId` is its published minter.
const tenantId = generateRequestId();
const actorId = randomUUID();
const cognitoSub = randomUUID();
const email = `e2e-sessions-${suffix}@detran.invalid`;

let app: INestApplication;

function loginUrl(login: string): string {
  const url = new URL(ownerUrl);
  url.username = login;
  url.password = loginPassword;
  url.search = '?options=-c%20role%3Drole_app_backend';
  return url.toString();
}

beforeAll(async () => {
  await owner.connect();
  await owner.query(`select set_config('app.role', 'owner', false)`);
  for (const login of logins) {
    await owner.query(
      `create role ${login} login nosuperuser nobypassrls noinherit password '${loginPassword}'`,
    );
    await owner.query(`grant role_app_backend to ${login}`);
  }
  await owner.query(
    'insert into auth.tenants (id, slug, name) values ($1, $2, $3)',
    [tenantId, `e2e-sessions-${suffix}`, `E2E Sessions ${suffix}`],
  );
  await owner.query(
    `insert into auth.users (id, tenant_id, email, display_name)
     values ($1, $2, $3, 'E2E Sessions')`,
    [actorId, tenantId, email],
  );
  await owner.query(
    'insert into auth.memberships (tenant_id, user_id) values ($1, $2)',
    [tenantId, actorId],
  );

  process.env.DETRAN_RUNTIME_PROFILE = 'staging-like';
  process.env.DETRAN_AUTH_MODE = 'cognito';
  process.env.STYNX_COGNITO_ISSUER = 'https://cognito.example.test/pool';
  process.env.STYNX_SESSION_ISSUER = 'https://sessions.example.test';
  process.env.STYNX_REDIS_URL = 'rediss://redis.example.test:6380';
  process.env.STYNX_SESSION_SIGNING_SECRET_ID = 'detran/session-signing';
  delete process.env.STYNX_SESSION_SIGNING_KEY_SET;
  process.env.DETRAN_CLINICAL_SIGNING_URL = 'https://trust.example.test/sign';
  process.env.DETRAN_CLINICAL_SIGNING_HEALTH_URL =
    'https://trust.example.test/capabilities';
  process.env.DETRAN_CLINICAL_SIGNING_TOKEN = 'injected-test-credential';
  process.env.DETRAN_SEFAZ_REAL_BASE_URL = 'https://sefaz.example.test';
  process.env.STYNX_OWNER_DATABASE_URL = ownerUrl;
  process.env.STYNX_APP_DATABASE_URL = loginUrl(logins[0]!);
  process.env.STYNX_READER_DATABASE_URL = loginUrl(logins[1]!);

  const { publicKey, privateKey } = generateKeyPairSync('rsa', {
    modulusLength: 2048,
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  });
  const module = await Test.createTestingModule({
    imports: [AppModule.forRoot()],
  })
    .overrideProvider(RedisSessionStore)
    .useValue(new InMemorySessionStore())
    .overrideProvider(RedisPermissionCacheBackend)
    .useValue(new InMemoryPermissionCacheBackend())
    .overrideProvider(STYNX_SESSIONS_OPTIONS)
    .useValue(
      resolveSessionsOptions({
        ...detranSessionsOptions(),
        jwt: {
          keySet: {
            currentKid: 'e2e',
            keys: [
              {
                kid: 'e2e',
                publicKeyPem: publicKey,
                privateKeyPem: privateKey,
              },
            ],
          },
        },
      }),
    )
    .overrideProvider(CognitoJwtValidator)
    .useValue({
      validateAccessToken: async () => ({
        sub: cognitoSub,
        email,
        claims: { sub: cognitoSub, amr: ['mfa'] },
      }),
    })
    .overrideProvider(PadesSigningHttpAdapter)
    .useValue({ checkCapabilities: async () => undefined })
    .compile();
  app = module.createNestApplication({ logger: false });
  await app.init();
});

afterAll(async () => {
  await app?.close();
  await owner.query('delete from auth.sessions where user_id = $1', [actorId]);
  await owner.query('delete from auth.memberships where user_id = $1', [
    actorId,
  ]);
  await owner.query('delete from auth.users where id = $1', [actorId]);
  await owner.query('delete from auth.tenants where id = $1', [tenantId]);
  for (const login of logins) await owner.query(`drop role if exists ${login}`);
  await owner.end();
  for (const key of keys) {
    const value = original[key];
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

describe('STYNX session mirror on the non-local composition', () => {
  it('creates a session through POST /sessions and stores it in its monthly partition', async () => {
    const response = await request(app.getHttpServer())
      .post('/sessions')
      .set('x-tenant-id', tenantId)
      .send({ cognitoToken: 'validated-by-the-stubbed-jwks-edge' });
    expect(response.status).toBe(201);

    const { rows } = await owner.query<{
      partition: string;
      expected: string;
      tenant_id: string;
      user_id: string;
      status: string;
    }>(
      `select tableoid::regclass::text as partition,
              'auth.sessions_' || to_char(created_at at time zone 'UTC', 'YYYY_MM') as expected,
              tenant_id, user_id, status
         from auth.sessions where sid = $1`,
      [response.body.sid],
    );
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      tenant_id: tenantId,
      user_id: actorId,
      status: 'active',
    });
    expect(rows[0]!.partition).toBe(rows[0]!.expected);
  });
});

describe('auth.ensure_sessions_partition', () => {
  const ensure = (interval: string) =>
    owner.query<{ name: string }>(
      'select auth.ensure_sessions_partition(clock_timestamp() + $1::interval) as name',
      [interval],
    );

  async function rolledBack(work: () => Promise<void>): Promise<void> {
    await owner.query('begin');
    try {
      await work();
    } finally {
      await owner.query('rollback');
    }
  }

  it('creates a missing month as role_app_backend, isolated by tenant', async () => {
    await rolledBack(async () => {
      await owner.query('set local role role_app_backend');
      const name = (await ensure('-2 months')).rows[0]!.name;
      expect(name).toMatch(/^sessions_\d{4}_\d{2}$/u);
      expect((await ensure('-2 months')).rows[0]!.name).toBe(name);
      await owner.query('reset role');

      const { rows } = await owner.query(
        `select c.relrowsecurity, c.relforcerowsecurity,
                (select count(*)::int from pg_policy p
                  where p.polrelid = c.oid and p.polname = 'tenant_isolation') as policies
           from pg_class c where c.oid = to_regclass('auth.' || $1)`,
        [name],
      );
      expect(rows).toEqual([
        { relrowsecurity: true, relforcerowsecurity: true, policies: 1 },
      ]);
    });
  });

  it('keeps a month in the default partition when it already has rows there', async () => {
    await rolledBack(async () => {
      await owner.query(`select set_config('app.tenant_id', $1, true)`, [
        tenantId,
      ]);
      await owner.query(
        `insert into auth.sessions (tenant_id, user_id, sid, created_at, expires_at)
         values ($1, $2, 'legacy', clock_timestamp() - interval '3 months', clock_timestamp())`,
        [tenantId, actorId],
      );
      expect((await ensure('-3 months')).rows[0]!.name).toBe(
        'sessions_default',
      );
    });
  });

  it.each(['-14 months', '3 months'])(
    'refuses a month outside the maintained window (%s)',
    async (interval) => {
      await expect(ensure(interval)).rejects.toMatchObject({ code: '22023' });
    },
  );
});
