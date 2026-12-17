import type http from 'node:http';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  RAIT_STREAM_TOPICS,
  sanitizeRaitEvent,
} from '../../src/handwritten/rait/rait-stream.service.js';
import {
  ACTOR_A,
  TENANT_A,
  bootStreamApp,
  deleteOutbox,
  insertOutbox,
  newOwnerClient,
  openStream,
  seedIsolationTenants,
  settle,
  type StreamApp,
} from './r22-sse-tenancy.support.js';

describe('GET /v1/inf/rait/stream — contrato SSE', () => {
  it('dado envelope com tenant e PII quando preparado então nenhum dado protegido vaza', () => {
    expect(
      sanitizeRaitEvent({
        tenantId: 'tenant-a',
        data: { cpf: 'x', caseId: 'case-1' },
      }),
    ).toEqual({ data: { caseId: 'case-1' } });
  });
  it('dado catálogo de tópicos quando publicado então coincide com o contrato', () => {
    expect(RAIT_STREAM_TOPICS).toEqual([
      'case',
      'assignment',
      'clock',
      'session',
      'agenda-item',
      'batch',
      'outbox',
    ]);
  });
});

/**
 * R-0022 CTG-0001 C-01-12 (F4, HTTP; TASK-0002): `GET /v1/inf/rait/stream` no
 * servidor real (`app.listen(0)`), tenant A de `tools/check-rls-smoke.ts`,
 * agendador manual em `RAIT_STREAM_POLLER` (CTG-0001 §4.3). Válido nas duas
 * fases: só rota, cabeçalhos, status e corpo.
 */
describe('C-01-12 — GET /v1/inf/rait/stream por HTTP (F4)', () => {
  const client = newOwnerClient();
  const openRequests: http.ClientRequest[] = [];
  const created: string[] = [];
  const previousEnv: Record<string, string | undefined> = {};
  const CASE_07 = '00000000-0000-7000-8000-000010000007';
  let target: StreamApp;

  function sessionHeaders(role: string): Record<string, string> {
    process.env.DETRAN_LOCAL_ROLES = role;
    process.env.DETRAN_LOCAL_ACTOR_ID = ACTOR_A;
    return {
      authorization: 'Bearer local',
      'x-tenant-id': TENANT_A,
      accept: 'text/event-stream',
    };
  }

  beforeAll(async () => {
    for (const key of [
      'DETRAN_RUNTIME_PROFILE',
      'DETRAN_LOCAL_ACTOR_ID',
      'DETRAN_LOCAL_ROLES',
    ])
      previousEnv[key] = process.env[key];
    process.env.DETRAN_RUNTIME_PROFILE = 'test';
    await client.connect();
    await seedIsolationTenants(client);
    target = await bootStreamApp(TENANT_A);
  }, 120_000);

  afterAll(async () => {
    for (const req of openRequests.splice(0)) req.destroy();
    await target?.app.close();
    await deleteOutbox(client, created.splice(0));
    await client.end();
    for (const [key, value] of Object.entries(previousEnv)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });

  // Adenda TASK-0025 (CTG-0004 §6, OD-R22-04): `event:` = `type` do envelope
  // (antes: `event: case`, 2º segmento do topic).
  // OD-R22-53 (Owner, 2026-12-17): o papel entregue passa a `rait-coordinator`;
  // o analista sem vínculo com o caso abre o fluxo e não recebe o evento.
  it('C-01-12 — dado rait-coordinator no tenant A quando abre o fluxo e chega rait.case.changed então 200 text/event-stream, no-cache, keep-alive, `: connected` primeiro e frame id/event: rait.case.changed/uma linha data JSON sem tenantId; dado CANDIDATO então 403 sem corpo SSE', async () => {
    const scheduler = target.schedulers.rait;
    scheduler.reset();
    const stream = openStream(
      target.port,
      '/v1/inf/rait/stream',
      sessionHeaders('rait-coordinator'),
      openRequests,
    );
    await stream.opened;
    expect(stream.status(), stream.body()).toBe(200);
    expect(String(stream.headers()['content-type'])).toContain(
      'text/event-stream',
    );
    expect(String(stream.headers()['cache-control'])).toBe('no-cache');
    expect(String(stream.headers().connection).toLowerCase()).toBe(
      'keep-alive',
    );
    expect(stream.sequence[0]).toBe('comment:: connected');
    const unrelated = openStream(
      target.port,
      '/v1/inf/rait/stream',
      sessionHeaders('rait-analyst'),
      openRequests,
    );
    await unrelated.opened;
    expect(unrelated.status(), unrelated.body()).toBe(200);
    await stream.waitFor(() => scheduler.reads().length === 2);
    await settle(100);

    const id = await insertOutbox(client, {
      tenantId: TENANT_A,
      topic: 'rait.case.changed',
      domainEvent: 'RAIT_CASO_ALTERADO',
      aggregate: { kind: 'case', id: CASE_07, version: 1 },
      data: { caseId: CASE_07 },
    });
    created.push(id);
    await scheduler.fireReads();
    await stream.waitFor(() => stream.events.some((event) => event.id === id));
    const event = stream.events.find((candidate) => candidate.id === id)!;
    expect(event.event).toBe('rait.case.changed');
    expect(event.dataLines).toBe(1);
    expect(JSON.parse(event.data ?? '')).toMatchObject({
      data: { caseId: CASE_07 },
    });
    expect(event.data).not.toContain('tenantId');
    expect(event.data).not.toContain(TENANT_A);
    expect(stream.body()).toMatch(
      new RegExp(
        `id: ${id}\\nevent: rait\\.case\\.changed\\ndata: \\{[^\\n]*\\}\\n\\n`,
      ),
    );
    stream.close();
    await settle(200);
    expect(unrelated.events).toEqual([]);
    unrelated.close();

    const denied = openStream(
      target.port,
      '/v1/inf/rait/stream',
      sessionHeaders('CANDIDATO'),
      openRequests,
    );
    await denied.ended;
    expect(denied.status(), denied.body()).toBe(403);
    expect(denied.body()).not.toContain(': connected');
  });
});

/**
 * OD-R22-53 (Owner, 2026-12-17, opção A): analista e relator recebem só os
 * eventos dos casos que podem abrir, pelo mesmo predicado das leituras HTTP.
 * Casos, atribuições e lotes são os da fixture canônica do RAIT.
 */
describe('recorte do fluxo por caso visível (contrato SSE §3)', () => {
  const RAIT_TENANT = '00000000-0000-7000-8000-00000000a001';
  const ANALYST = '00000000-0000-4000-8000-0000b0000001';
  const RAPPORTEUR = '00000000-0000-4000-8000-0000b0000008';
  /** Membro do tenant sem vínculo de analista nem de relator (secretaria). */
  const STRANGER = '00000000-0000-4000-8000-0000b0000005';
  const caseId = (suffix: string) =>
    `00000000-0000-7000-8000-0000100000${suffix}`;
  const OWN = caseId('07');
  const OTHER = caseId('08');
  const JARI = caseId('18');
  const BATCH = '00000000-0000-7000-8000-000028000001';
  const OTHER_BATCH = '00000000-0000-7000-8000-000028000003';
  const SOME_ID = '00000000-0000-7000-8000-0000fffffff1';
  const client = newOwnerClient();
  const openRequests: http.ClientRequest[] = [];
  const created: string[] = [];
  const previousEnv: Record<string, string | undefined> = {};
  let target: StreamApp;

  const headers = (actor: string, roles: string) => {
    process.env.DETRAN_LOCAL_ROLES = roles;
    process.env.DETRAN_LOCAL_ACTOR_ID = actor;
    return { authorization: 'Bearer local', 'x-tenant-id': RAIT_TENANT };
  };

  const FIXTURES: Record<
    string,
    { topic: string; kind: string; id: string; data: Record<string, unknown> }
  > = {
    ownCase: {
      topic: 'rait.case.changed',
      kind: 'case',
      id: OWN,
      data: { caseId: OWN },
    },
    otherCase: {
      topic: 'rait.case.changed',
      kind: 'case',
      id: OTHER,
      data: { caseId: OTHER },
    },
    jariCase: {
      topic: 'rait.case.changed',
      kind: 'case',
      id: JARI,
      data: { caseId: JARI },
    },
    ownAssignment: {
      topic: 'rait.assignment.changed',
      kind: 'assignment',
      id: SOME_ID,
      data: { caseId: OWN },
    },
    otherAssignment: {
      topic: 'rait.assignment.changed',
      kind: 'assignment',
      id: SOME_ID,
      data: { caseId: OTHER },
    },
    ownClock: {
      topic: 'inf.timer.rescheduled',
      kind: 'clock',
      id: SOME_ID,
      data: { ownerId: OWN },
    },
    infractionClock: {
      topic: 'inf.timer.rescheduled',
      kind: 'clock',
      id: SOME_ID,
      data: { ownerId: SOME_ID },
    },
    orphanAssignment: {
      topic: 'rait.assignment.changed',
      kind: 'assignment',
      id: SOME_ID,
      data: {},
    },
    malformedCase: {
      topic: 'rait.case.changed',
      kind: 'case',
      id: SOME_ID,
      data: { caseId: 'x' },
    },
    batch: {
      topic: 'rait.batch.changed',
      kind: 'batch',
      id: BATCH,
      data: { batchId: BATCH },
    },
    otherBatch: {
      topic: 'rait.batch.changed',
      kind: 'batch',
      id: OTHER_BATCH,
      data: { batchId: OTHER_BATCH },
    },
    jariItem: {
      topic: 'rait.agenda-item.changed',
      kind: 'agenda-item',
      id: SOME_ID,
      data: { caseId: JARI },
    },
    otherItem: {
      topic: 'rait.agenda-item.changed',
      kind: 'agenda-item',
      id: SOME_ID,
      data: { caseId: caseId('19') },
    },
    session: {
      topic: 'rait.session.changed',
      kind: 'session',
      id: SOME_ID,
      data: { sessionId: SOME_ID },
    },
    unknown: {
      topic: 'rait.schedule.published',
      kind: 'schedule',
      id: SOME_ID,
      data: {},
    },
  };
  const ALL_BUT_AGENDA = Object.keys(FIXTURES).filter(
    (name) => !['jariItem', 'otherItem', 'unknown'].includes(name),
  );

  beforeAll(async () => {
    for (const key of [
      'DETRAN_RUNTIME_PROFILE',
      'DETRAN_LOCAL_ACTOR_ID',
      'DETRAN_LOCAL_ROLES',
    ])
      previousEnv[key] = process.env[key];
    process.env.DETRAN_RUNTIME_PROFILE = 'test';
    await client.connect();
    target = await bootStreamApp(RAIT_TENANT);
  }, 120_000);

  afterAll(async () => {
    for (const req of openRequests.splice(0)) req.destroy();
    await target?.app.close();
    await deleteOutbox(client, created.splice(0));
    await client.end();
    for (const [key, value] of Object.entries(previousEnv)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });

  for (const scenario of [
    {
      name: 'analista com vínculo',
      actor: ANALYST,
      roles: 'rait-analyst',
      expected: ['ownCase', 'ownAssignment', 'ownClock', 'session'],
    },
    {
      name: 'relator com vínculo',
      actor: RAPPORTEUR,
      roles: 'rait-rapporteur',
      expected: ['jariCase', 'batch', 'jariItem', 'session'],
    },
    {
      name: 'analista sem vínculo',
      actor: STRANGER,
      roles: 'rait-analyst',
      expected: ['session'],
    },
    {
      name: 'coordenador',
      actor: STRANGER,
      roles: 'rait-coordinator',
      expected: ALL_BUT_AGENDA,
    },
    {
      name: 'analista que também é coordenador',
      actor: STRANGER,
      roles: 'rait-analyst,rait-coordinator',
      expected: ALL_BUT_AGENDA,
    },
  ])
    it(`dado ${scenario.name} quando chegam eventos de vários casos então recebe só os permitidos`, async () => {
      const scheduler = target.schedulers.rait;
      scheduler.reset();
      const stream = openStream(
        target.port,
        '/v1/inf/rait/stream',
        {
          ...headers(scenario.actor, scenario.roles),
          accept: 'text/event-stream',
        },
        openRequests,
      );
      await stream.opened;
      expect(stream.status(), stream.body()).toBe(200);
      await stream.waitFor(() => scheduler.reads().length === 1);
      await settle(100);
      const names = new Map<string, string>();
      for (const [name, fixture] of Object.entries(FIXTURES)) {
        const id = await insertOutbox(client, {
          tenantId: RAIT_TENANT,
          topic: fixture.topic,
          domainEvent: 'RAIT_TESTE',
          aggregate: { kind: fixture.kind, id: fixture.id, version: 1 },
          data: fixture.data,
        });
        created.push(id);
        names.set(id, name);
      }
      await scheduler.fireReads();
      await settle(300);
      await scheduler.fireReads();
      await settle(200);
      const received = stream.events
        .map((event) => names.get(event.id ?? ''))
        .filter((name) => name !== undefined);
      stream.close();
      expect(received.sort()).toEqual([...scenario.expected].sort());
    });

  it('dado o mesmo analista quando abre os casos por HTTP então a leitura concorda com o fluxo', async () => {
    const read = (id: string) =>
      request(target.app.getHttpServer())
        .get(`/v1/inf/rait/cases/${id}`)
        .set(headers(ANALYST, 'rait-analyst'));
    expect((await read(OWN)).status).toBe(200);
    expect((await read(OTHER)).status).toBe(404);
  });
});
