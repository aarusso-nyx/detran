import { generateKeyPairSync, randomBytes, randomUUID } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import {
  DatabaseTenantDirectory,
  InMemoryPermissionCacheBackend,
  RedisPermissionCacheBackend,
  STYNX_TENANT_DIRECTORY,
  type TenantDirectory,
} from '@stynx-nyx/auth';
import { generateRequestId } from '@stynx-nyx/core';
import {
  InMemorySessionStore,
  RedisSessionStore,
  resolveSessionsOptions,
  SessionJwtSigningService,
  STYNX_SESSIONS_OPTIONS,
} from '@stynx-nyx/sessions';
import pg from 'pg';
import request from 'supertest';
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { PadesSigningHttpAdapter } from '@detran/ch-clinical-reports';

import { AppModule } from '../../src/app.module.js';
import {
  detranSessionsOptions,
  detranTenantMembershipVerifier,
} from '../../src/detran-runtime.js';

/**
 * WP-S3 (orchestra stynx-3x): STYNX 3.1.0 tenant directory (stynx#428) and
 * public probes (stynx#429) on the real non-local composition.
 *
 * `StynxAuthGuard` is only composed outside the local profiles, so the suite
 * boots `staging-like`. Only external edges are replaced: Redis (the published
 * in-memory stores), the Secrets Manager signing key (a key pair generated
 * here) and the clinical signing service. Guards, JWT validation, the tenant
 * directory, the database roles and the interceptors are the real ones.
 */
const PROTECTED_ROUTE = '/v1/ch/admin/process-parameters';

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
const knownTenantId = generateRequestId();
const actorId = randomUUID();

let app: INestApplication;
let baseUrl: string;

function loginUrl(login: string): string {
  const url = new URL(ownerUrl);
  url.username = login;
  url.password = loginPassword;
  url.search = '?options=-c%20role%3Drole_app_backend';
  return url.toString();
}

async function tokenFor(tenantId: string): Promise<string> {
  // Signed by the app's own signing service. `SessionService.create` is not
  // used: it also appends to the STYNX session mirror, which is not under test.
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 60_000).toISOString();
  const { token } = await app
    .get(SessionJwtSigningService, { strict: false })
    .signAccessToken(
      {
        sid: randomUUID(),
        userId: actorId,
        tenantId,
        cognitoSub: 'e2e-cognito-sub',
        permissions: [],
        roles: ['technical-admin'],
        refreshFamilyId: randomUUID(),
        refreshTokenHash: 'unused',
        status: 'active',
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
        lastTouchedAt: now.toISOString(),
        expiresAt,
        idleExpiresAt: expiresAt,
      },
      now,
    );
  return token;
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
    [knownTenantId, `e2e-directory-${suffix}`, `E2E Directory ${suffix}`],
  );
  await owner.query(
    `insert into auth.users (id, tenant_id, email, display_name)
     values ($1, $2, $3, 'E2E Directory')`,
    [actorId, knownTenantId, `e2e-directory-${suffix}@detran.invalid`],
  );
  await owner.query(
    'insert into auth.memberships (tenant_id, user_id) values ($1, $2)',
    [knownTenantId, actorId],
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
    .overrideProvider(PadesSigningHttpAdapter)
    .useValue({ checkCapabilities: async () => undefined })
    .compile();
  app = module.createNestApplication({ logger: false });
  await app.listen(0, '127.0.0.1');
  baseUrl = await app.getUrl();
});

afterEach(() => {
  vi.restoreAllMocks();
});

afterAll(async () => {
  await app?.close();
  await owner.query('delete from auth.memberships where user_id = $1', [
    actorId,
  ]);
  await owner.query('delete from auth.users where id = $1', [actorId]);
  await owner.query('delete from auth.tenants where id = $1', [knownTenantId]);
  for (const login of logins) await owner.query(`drop role if exists ${login}`);
  await owner.end();
  for (const key of keys) {
    const value = original[key];
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

describe('STYNX tenant directory on the non-local composition (stynx#428)', () => {
  it('uses the database tenant directory by default', () => {
    expect(app.get(STYNX_TENANT_DIRECTORY, { strict: false })).toBeInstanceOf(
      DatabaseTenantDirectory,
    );
  });

  it('accepts a valid token whose tenant exists and has the actor as member', async () => {
    const response = await request(app.getHttpServer())
      .get(PROTECTED_ROUTE)
      .set('authorization', `Bearer ${await tokenFor(knownTenantId)}`);
    expect(response.status).toBe(200);
  });

  it('refuses a valid token whose tenant_id has no row in tenancy.tenants with 403 TENANT_ACCESS_DENIED', async () => {
    const unknownTenantId = generateRequestId();
    const { rows } = await owner.query(
      'select 1 from tenancy.tenants where id = $1',
      [unknownTenantId],
    );
    expect(rows).toHaveLength(0);
    const directory = app.get<TenantDirectory>(STYNX_TENANT_DIRECTORY, {
      strict: false,
    });
    const lookup = vi.spyOn(directory, 'exists');
    // The membership check answers with the same message; it must not be what
    // refused this request.
    const membership = vi.spyOn(
      detranTenantMembershipVerifier,
      'assertActiveMember',
    );

    const response = await request(app.getHttpServer())
      .get(PROTECTED_ROUTE)
      .set('authorization', `Bearer ${await tokenFor(unknownTenantId)}`);

    expect(response.status).toBe(403);
    expect(response.body).toMatchObject({ message: 'TENANT_ACCESS_DENIED' });
    expect(lookup).toHaveBeenCalledWith({ tenantId: unknownTenantId, actorId });
    await expect(lookup.mock.results[0]!.value).resolves.toBe(false);
    expect(membership).not.toHaveBeenCalled();
  });
});

describe('public probes under the global auth guard (stynx#429)', () => {
  // Native `fetch`: the shared setup adds `X-Request-Id` to supertest and
  // `node:http`, while an orchestrator sends neither that header nor a token.
  it.each(['/healthz', '/readyz'])(
    'serves GET %s without authentication or X-Request-Id',
    async (path) => {
      const response = await fetch(`${baseUrl}${path}`);
      expect(response.status).toBe(200);
      expect(await response.json()).toMatchObject({ status: 'ok' });
    },
  );

  it('still requires a bearer token on a protected route', async () => {
    const response = await request(app.getHttpServer()).get(PROTECTED_ROUTE);
    expect(response.status).toBe(401);
  });
});
