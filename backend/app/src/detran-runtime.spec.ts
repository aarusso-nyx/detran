import type { AuditEventEnvelope } from '@stynx-nyx/contracts';
import type { Transaction } from '@stynx-nyx/data';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  DetranLocalTokenVerifier,
  DetranTenantMembershipVerifier,
  DetranDurableIdempotencyBackend,
  DetranPersistedAuditSink,
  DetranPipelineSqlExecutor,
  DetranPersistentPipelineStore,
  DetranPolicyEvaluator,
  detranDataOptions,
  detranHealthOptions,
  detranPipelineOptions,
  detranRequestIdOptions,
  detranRuntimeProfile,
  detranSessionsOptions,
  detranFullAuthOptions,
  detranStorageOptions,
  detranTokenVerifier,
} from './detran-runtime.js';

const keys = [
  'DATABASE_URL',
  'DETRAN_AUTH_MODE',
  'DETRAN_LOCAL_ACTOR_ID',
  'DETRAN_LOCAL_ROLES',
  'DETRAN_LOCAL_TENANT_ID',
  'DETRAN_RUNTIME_PROFILE',
  'NODE_ENV',
  'STYNX_APP_DATABASE_URL',
  'STYNX_APP_ROLE_NAME',
  'STYNX_COGNITO_ISSUER',
  'STYNX_COGNITO_JWKS_URI',
  'STYNX_OWNER_DATABASE_URL',
  'STYNX_READER_DATABASE_URL',
  'STYNX_REDIS_URL',
  'STYNX_SESSION_ISSUER',
  'STYNX_SESSION_JWKS_URI',
  'STYNX_SESSION_SIGNING_KEY_SET',
  'STYNX_SESSION_SIGNING_SECRET_ID',
] as const;
const original = Object.fromEntries(keys.map((key) => [key, process.env[key]]));

afterEach(() => {
  for (const key of keys) {
    const value = original[key];
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

describe('DETRAN runtime hooks', () => {
  it('accepts exactly four profiles', () => {
    for (const profile of [
      'local-sandbox',
      'test',
      'staging-like',
      'production',
    ]) {
      process.env.DETRAN_RUNTIME_PROFILE = profile;
      expect(detranRuntimeProfile()).toBe(profile);
    }
    process.env.DETRAN_RUNTIME_PROFILE = 'development';
    expect(() => detranRuntimeProfile()).toThrow(
      'Unsupported DETRAN_RUNTIME_PROFILE',
    );
  });

  it('refuses local verification outside local profiles', async () => {
    process.env.DETRAN_RUNTIME_PROFILE = 'production';
    await expect(
      new DetranLocalTokenVerifier().verifyAuthorizationHeader(undefined),
    ).rejects.toThrow('not allowed in production');
  });

  it('reads the local actor for each test-profile verification', async () => {
    process.env.DETRAN_RUNTIME_PROFILE = 'test';
    process.env.DETRAN_LOCAL_ACTOR_ID = '00000000-0000-4000-8000-0000b0000001';
    const verifier = new DetranLocalTokenVerifier();
    await expect(
      verifier.verifyAuthorizationHeader('Bearer local'),
    ).resolves.toMatchObject({
      principal: { id: '00000000-0000-4000-8000-0000b0000001' },
    });

    process.env.DETRAN_LOCAL_ACTOR_ID = '00000000-0000-4000-8000-0000b0000005';
    await expect(
      verifier.verifyAuthorizationHeader('Bearer local'),
    ).resolves.toMatchObject({
      principal: { id: '00000000-0000-4000-8000-0000b0000005' },
    });
  });

  it('fails non-local verifier construction without Cognito', () => {
    process.env.DETRAN_RUNTIME_PROFILE = 'staging-like';
    delete process.env.DETRAN_AUTH_MODE;
    delete process.env.STYNX_COGNITO_ISSUER;
    expect(() => detranTokenVerifier()).toThrow(
      'requires DETRAN_AUTH_MODE=cognito',
    );
  });

  it('requires separated non-local database principals', () => {
    process.env.DETRAN_RUNTIME_PROFILE = 'production';
    process.env.STYNX_OWNER_DATABASE_URL = 'postgresql://postgres:x@db/detran';
    process.env.STYNX_APP_DATABASE_URL = 'postgresql://postgres:x@db/detran';
    process.env.STYNX_READER_DATABASE_URL = 'postgresql://postgres:x@db/detran';
    expect(() => detranDataOptions()).toThrow(
      'distinct owner/app/reader principals',
    );
  });

  it('declares role_app_backend as the STYNX application SQL role (ADR-0067)', () => {
    process.env.DETRAN_RUNTIME_PROFILE = 'test';
    delete process.env.STYNX_APP_ROLE_NAME;
    expect(detranDataOptions().appRoleName).toBe('role_app_backend');
    process.env.STYNX_APP_ROLE_NAME = ' detran_app ';
    expect(detranDataOptions().appRoleName).toBe('detran_app');
    process.env.STYNX_APP_ROLE_NAME = '';
    expect(detranDataOptions().appRoleName).toBe('role_app_backend');
  });

  it('omits readiness causes from the public /readyz outside local profiles (ADR-0067)', () => {
    const readiness = { check: vi.fn() } as never;
    process.env.DETRAN_RUNTIME_PROFILE = 'test';
    expect(detranHealthOptions(readiness).readinessDetails).toBe('expose');
    process.env.DETRAN_RUNTIME_PROFILE = 'local-sandbox';
    expect(detranHealthOptions(readiness).readinessDetails).toBe('expose');
    process.env.DETRAN_RUNTIME_PROFILE = 'staging-like';
    expect(detranHealthOptions(readiness).readinessDetails).toBe('omit');
    process.env.DETRAN_RUNTIME_PROFILE = 'production';
    expect(detranHealthOptions(readiness).readinessDetails).toBe('omit');
  });

  it('lets the server mint X-Request-Id only on the named external-caller routes (ADR-0067)', () => {
    const rules = detranRequestIdOptions().mintWhenAbsent ?? [];
    const matches = (method: string, path: string): boolean =>
      rules.some((rule) =>
        typeof rule === 'function'
          ? rule({ method, path, headers: {} })
          : (rule.method === undefined ||
              [rule.method].flat().includes(method)) &&
            (typeof rule.path === 'string'
              ? rule.path === path
              : rule.path.test(path)),
      );
    expect(rules).toHaveLength(3);
    expect(matches('POST', '/v1/ch/transmissions/callbacks/renach')).toBe(true);
    expect(matches('POST', '/v1/ch/transmissions/callbacks/toxicology')).toBe(
      true,
    );
    expect(matches('GET', '/v1/ops/stream')).toBe(true);
    // Everything else keeps the strict client-minted rule (SM-15).
    expect(matches('GET', '/v1/ch/transmissions/callbacks/renach')).toBe(false);
    expect(matches('POST', '/v1/ch/transmissions/dispatch')).toBe(false);
    expect(matches('POST', '/v1/ch/integrations/sefaz/payment/validate')).toBe(
      false,
    );
    expect(matches('GET', '/v1/portal/stream')).toBe(false);
    expect(matches('GET', '/v1/inf/rait/stream')).toBe(false);
    expect(matches('GET', '/v1/dashboard/stream')).toBe(false);
  });

  it('requires externally signed TLS-backed sessions outside local profiles', () => {
    process.env.DETRAN_RUNTIME_PROFILE = 'production';
    process.env.STYNX_SESSION_ISSUER = 'https://sessions.example.test';
    process.env.STYNX_REDIS_URL = 'rediss://redis.example.test:6380';
    process.env.STYNX_SESSION_SIGNING_SECRET_ID = 'detran/session-signing';
    expect(detranSessionsOptions()).toMatchObject({
      issuer: 'https://sessions.example.test',
      redis: { url: 'rediss://redis.example.test:6380' },
      jwt: { secretId: 'detran/session-signing' },
    });

    process.env.STYNX_SESSION_SIGNING_KEY_SET = '{"keys":[]}';
    expect(() => detranSessionsOptions()).toThrow(
      'Inline STYNX session signing',
    );
    delete process.env.STYNX_SESSION_SIGNING_KEY_SET;
    process.env.STYNX_REDIS_URL = 'redis://redis.example.test:6379';
    expect(() => detranSessionsOptions()).toThrow('must use TLS');
  });

  it('requires HTTPS external JWT trust configuration', () => {
    process.env.DETRAN_RUNTIME_PROFILE = 'staging-like';
    process.env.STYNX_COGNITO_ISSUER = 'https://cognito.example.test';
    process.env.STYNX_SESSION_ISSUER = 'https://sessions.example.test';
    process.env.STYNX_SESSION_JWKS_URI = 'https://keys.example.test/jwks';
    process.env.STYNX_REDIS_URL = 'rediss://redis.example.test:6380';
    expect(detranFullAuthOptions()).toMatchObject({
      cognito: { issuer: 'https://cognito.example.test' },
      stynx: { jwksUri: 'https://keys.example.test/jwks' },
      permissions: { dbFallbackOnRedisDown: false },
    });
    process.env.STYNX_SESSION_JWKS_URI = 'http://keys.example.test/jwks';
    expect(() => detranFullAuthOptions()).toThrow('must use HTTPS');
  });

  it('builds the storage, rate-limit, and idempotency hook configuration', () => {
    expect(detranStorageOptions().collections).toMatchObject({
      evidence: { classificationDefault: 'restricted' },
      'signed-documents': { classificationDefault: 'confidential' },
      exports: { classificationDefault: 'confidential' },
    });
    expect(detranPipelineOptions()).toMatchObject({
      rateLimit: {
        defaultLimit: 120,
        distributedStrict: true,
        store: expect.anything(),
      },
      idempotency: {
        ttlMs: 86_400_000,
        waitAttempts: 100,
        waitIntervalMs: 50,
        durableStrict: true,
        persistClientErrors: false,
        fingerprintMismatchStatus: 409,
        store: expect.anything(),
      },
    });
  });

  it('serializes concurrent idempotency owners in this process', async () => {
    const backend = new DetranDurableIdempotencyBackend();
    const context = { compositeKey: 'same-request' } as never;

    await expect(backend.acquireLock(context, 'owner-1')).resolves.toBe(true);
    await expect(backend.acquireLock(context, 'owner-2')).resolves.toBe(false);
    await expect(backend.isLocked(context)).resolves.toBe(true);

    await backend.releaseLock(context, 'owner-2');
    await expect(backend.isLocked(context)).resolves.toBe(true);

    await backend.releaseLock(context, 'owner-1');
    await expect(backend.isLocked(context)).resolves.toBe(false);
    await expect(backend.acquireLock(context, 'owner-2')).resolves.toBe(true);

    await backend.set(context, {
      requestFingerprint: 'fingerprint',
      statusCode: 200,
      body: { ok: true },
      headers: {},
      expiresAt: Date.now() + 60_000,
      status: 'completed',
    });
    await backend.releaseLock(context, 'owner-2');
    await expect(backend.get(context)).resolves.toMatchObject({
      body: { ok: true },
      status: 'completed',
    });
    await expect(backend.acquireLock(context, 'owner-3')).resolves.toBe(false);
  });

  it('executes pipeline persistence through the request-bound app role only', async () => {
    const executor = new DetranPipelineSqlExecutor();
    await expect(executor.query('select 1')).rejects.toThrow(
      'requires the Database provider',
    );
    const query = vi
      .fn()
      .mockResolvedValue({ rows: [{ value: 1 }], rowCount: 1 });
    const tx = vi.fn(
      async (work: (transaction: Transaction) => Promise<unknown>) =>
        work({ query } as unknown as Transaction),
    );
    executor.bindDatabase({ tx } as never);
    await expect(executor.query('select $1', [1])).resolves.toEqual({
      rows: [{ value: 1 }],
      rowCount: 1,
    });
    expect(tx).toHaveBeenCalledWith(expect.any(Function), { role: 'app' });
  });

  it('validates membership before persistence when middleware has initialized metadata only', async () => {
    const query = vi.fn().mockImplementation(async (sql: string) => ({
      rows: sql.includes('select exists')
        ? [{ allowed: true }]
        : [{ hitCount: 1 }],
    }));
    const store = new DetranPersistentPipelineStore({ query } as never);
    const seed = { requestId: 'request-1', startedAt: new Date() };
    const runWithRequestContext = vi.fn(async (_seed, work) => work());
    store.bindRequestContext(
      {
        hasActiveContext: () => true,
        snapshot: () => seed,
      } as never,
      { runWithRequestContext } as never,
    );
    const decision = {
      tenantId: '11111111-1111-4111-8111-111111111111',
      userId: '22222222-2222-4222-8222-222222222222',
      bucketKey: 'test',
      ttlMs: 60_000,
      scope: 'test',
      cost: 1,
      limit: 10,
    };
    await expect(store.consume(decision as never)).resolves.toMatchObject({
      allowed: true,
    });
    expect(runWithRequestContext).toHaveBeenCalledWith(
      {
        ...seed,
        tenantId: decision.tenantId,
        actorId: decision.userId,
      },
      expect.any(Function),
    );
    expect(query.mock.calls[0]?.[0]).toContain('auth.memberships');
    expect(query.mock.calls[1]?.[0]).toContain(
      'integration.rate_limit_windows',
    );
    query.mockClear();
    query.mockResolvedValue({ rows: [{ allowed: false }] });
    await expect(store.consume(decision as never)).rejects.toThrow(
      'TENANT_ACCESS_DENIED',
    );
    expect(query).toHaveBeenCalledTimes(1);
  });

  it('persists audit envelopes and has no unbound/in-memory fallback', async () => {
    const sink = new DetranPersistedAuditSink();
    const event: AuditEventEnvelope = {
      occurredAt: new Date().toISOString(),
      tenantId: '11111111-1111-4111-8111-111111111111',
      actorId: '22222222-2222-4222-8222-222222222222',
      action: 'CREATE',
      entity: 'test.entity',
      requestId: 'request-1',
    };
    await expect(sink.write(event)).rejects.toThrow(
      'requires the Database provider',
    );

    const query = vi.fn().mockResolvedValue({ rows: [], rowCount: 1 });
    const tx = vi.fn(
      async (work: (transaction: Transaction) => Promise<void>) =>
        work({ query } as unknown as Transaction),
    );
    sink.bindDatabase({ tx } as never);
    await sink.write(event);
    expect(query.mock.calls[0]?.[0]).toContain('select audit.write');
    expect(query.mock.calls[0]?.[1]?.[0]).toBe(event.tenantId);
  });

  it('adapts namespaced policy evaluation without weakening STYNX requirements', () => {
    const evaluator = new DetranPolicyEvaluator();
    expect(
      evaluator.evaluate({
        principal: {
          id: 'actor',
          roles: ['field-agent'],
          permissions: [],
          tenants: ['tenant'],
          claims: {},
        },
        requirements: {},
        resource: 'inf:ait',
        action: 'finalize',
      }),
    ).toBe(true);
    expect(
      evaluator.evaluate({
        principal: {
          id: 'actor',
          roles: ['field-agent'],
          permissions: [],
          tenants: ['tenant'],
          claims: {},
        },
        requirements: { roles: { roles: ['traffic-authority'] } },
        resource: 'inf:ait',
        action: 'finalize',
      }),
    ).toBe(false);
  });
});

// Owner-approved S1 identity boundary: raw OIDC subjects are never SQL UUIDs.
describe('S1 canonical actor UUID prevalidation', () => {
  const tenant = '00000000-0000-7000-8000-00000000a001';
  const actor = '00000000-0000-4000-8000-0000b0000001';
  for (const invalid of [
    'external-oidc-subject',
    '',
    'not-a-uuid',
    '00000000-0000-0000-0000-000000000000',
  ])
    it(`invalid actor ${JSON.stringify(invalid)} never reaches membership SQL and preserves403`, async () => {
      const query = vi.fn<DetranPipelineSqlExecutor['query']>();
      const verifier = new DetranTenantMembershipVerifier({
        query: query as DetranPipelineSqlExecutor['query'],
      });
      await expect(verifier.isActiveMember(tenant, invalid)).resolves.toBe(
        false,
      );
      await expect(
        verifier.assertActiveMember(tenant, invalid),
      ).rejects.toMatchObject({ status: 403, message: 'TENANT_ACCESS_DENIED' });
      expect(query).not.toHaveBeenCalled();
    });
  for (const allowed of [true, false])
    it(`valid canonical actor retains active membership result ${allowed}`, async () => {
      const query = vi
        .fn<DetranPipelineSqlExecutor['query']>()
        .mockResolvedValue({ rows: [{ allowed }], rowCount: 1 });
      const verifier = new DetranTenantMembershipVerifier({
        query: query as DetranPipelineSqlExecutor['query'],
      });
      await expect(verifier.isActiveMember(tenant, actor)).resolves.toBe(
        allowed,
      );
      expect(query).toHaveBeenCalledWith(
        expect.stringContaining('membership.is_active = true'),
        [actor, tenant],
      );
      if (allowed)
        await expect(
          verifier.assertActiveMember(tenant, actor),
        ).resolves.toBeUndefined();
      else
        await expect(
          verifier.assertActiveMember(tenant, actor),
        ).rejects.toMatchObject({
          status: 403,
          message: 'TENANT_ACCESS_DENIED',
        });
    });
});
