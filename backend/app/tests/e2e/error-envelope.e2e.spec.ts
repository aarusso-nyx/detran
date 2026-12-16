import { randomUUID } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

/**
 * Envelope de erro de rait-error-catalog.md §1, o mesmo dos contratos
 * `*.commands.openapi.json` (`status` obrigatório, sem campos extras), lido pela
 * rota HTTP real em cada família de domínio. As requisições são recusadas antes
 * de gravar.
 */
const TENANT_ID = '00000000-0000-7000-8000-00000000a001';
const ACTOR_ID = '00000000-0000-4000-8000-0000b0000001';
const FOREIGN_TENANT_ID = '00000000-0000-7000-8000-00000000a002';
const MISSING_ID = '00000000-0000-7000-8000-0000dead0001';

interface RefusedRequest {
  family: string;
  roles: string;
  method: 'get' | 'post' | 'put';
  path: string;
  body?: object;
  ifMatch?: string;
  status: number;
  code: string;
  messageKey: string;
}

const REFUSED: RefusedRequest[] = [
  {
    family: 'TEAT',
    roles: 'field-agent',
    method: 'get',
    path: `/v1/ops/offline-sync/receipts/${TENANT_ID}/by-idempotency/${MISSING_ID}`,
    status: 404,
    code: 'TEAT.SYNC_RECEIPT_NOT_FOUND',
    messageKey: 'teat.errors.sync_receipt_not_found',
  },
  {
    family: 'BOAT',
    roles: 'field-agent',
    method: 'post',
    path: `/v1/est/crash/records/${MISSING_ID}/start`,
    status: 404,
    code: 'BOAT.CRASH_NOT_FOUND',
    messageKey: 'boat.errors.crash_not_found',
  },
  {
    family: 'DASH',
    roles: 'dash-operator',
    method: 'get',
    path: '/v1/dashboard/alerts?layer=N2',
    status: 403,
    code: 'DASH.LAYER_FORBIDDEN',
    messageKey: 'dash.errors.layer_forbidden',
  },
  {
    family: 'PORTAL',
    roles: 'CIDADAO',
    method: 'get',
    path: '/v1/portal/identity/me',
    status: 403,
    code: 'PORTAL.ASSURANCE_NOT_VERIFIED',
    messageKey: 'portal.errors.assurance_not_verified',
  },
  {
    family: 'RAIT (comando)',
    roles: 'rait-analyst',
    method: 'post',
    path: `/v1/inf/rait/cases/${MISSING_ID}/commands/triage`,
    body: {},
    ifMatch: '1',
    status: 404,
    code: 'RAIT.TENANT_MISMATCH',
    messageKey: 'rait.errors.tenant_mismatch',
  },
  {
    family: 'RAIT (parâmetros)',
    roles: 'technical-admin',
    method: 'put',
    path: '/v1/ops/parameters/rait.envelope-e2e',
    body: { value: 1 },
    status: 428,
    code: 'RAIT.IF_MATCH_REQUIRED',
    messageKey: 'rait.errors.if_match_required',
  },
];

describe('Envelope de erro dos contratos em rotas reais', () => {
  const previous = { ...process.env };
  let app: INestApplication;

  beforeAll(async () => {
    process.env.DETRAN_RUNTIME_PROFILE = 'test';
    process.env.DETRAN_LOCAL_TENANT_ID = TENANT_ID;
    process.env.DETRAN_LOCAL_ACTOR_ID = ACTOR_ID;
    delete process.env.DETRAN_LOCAL_ASSURANCE_LEVEL;
    const { AppModule } = await import('../../src/app.module.js');
    app = await NestFactory.create(AppModule.forRoot(), { logger: false });
    await app.init();
  }, 60_000);

  afterAll(async () => {
    await app?.close();
    process.env = previous;
  });

  function send(
    target: Pick<RefusedRequest, 'method' | 'path' | 'body' | 'ifMatch'>,
    tenantId = TENANT_ID,
  ) {
    const call = request(app.getHttpServer())
      [target.method](target.path)
      .set({
        authorization: 'Bearer local',
        'x-tenant-id': tenantId,
        'idempotency-key': randomUUID(),
        ...(target.ifMatch ? { 'if-match': target.ifMatch } : {}),
      });
    return target.method === 'get' ? call : call.send(target.body ?? {});
  }

  it.each(REFUSED)(
    'dado erro de $family quando a rota recusa então o corpo é o envelope completo de $code',
    async (refused) => {
      process.env.DETRAN_LOCAL_ROLES = refused.roles;
      const response = await send(refused);
      expect(response.status, JSON.stringify(response.body)).toBe(
        refused.status,
      );
      expect(response.body).toEqual({
        code: refused.code,
        status: refused.status,
        message: expect.any(String),
        messageKey: refused.messageKey,
        context: expect.any(Object),
      });
    },
  );

  it('dado erro do STYNX sem código de catálogo quando a rota recusa então o corpo do kernel não muda', async () => {
    process.env.DETRAN_LOCAL_ROLES = 'field-agent';
    const response = await send(
      { method: 'post', path: `/v1/est/crash/records/${MISSING_ID}/start` },
      FOREIGN_TENANT_ID,
    );
    expect(response.status).toBe(403);
    expect(response.body).toEqual({
      message: 'Principal is not entitled for tenant context',
      error: 'Forbidden',
      statusCode: 403,
    });
  });
});
