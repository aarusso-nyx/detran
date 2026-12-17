import { Injectable } from '@nestjs/common';
import type {
  EventStreamCursor,
  EventStreamRow,
  EventStreamSource,
  StynxSseScope,
} from '@stynx-nyx/backend';
import { RequestContext } from '@stynx-nyx/core';
import type { Principal } from '@stynx-nyx/contracts';
import { Database, type Transaction } from '@stynx-nyx/data';
import { RaitCaseScopeService } from '@detran/inf-rait-case';
import {
  canonicalRoles,
  isDetranActionAllowed,
  withTenantContext,
} from '@detran/shared';

import {
  CursorTexts,
  isUuid,
  type StreamReads,
} from '../../teat-stream.service.js';

type Tx = Pick<Transaction, 'query'>;
export const RAIT_STREAM_POLLER = Symbol('RAIT_STREAM_POLLER');
export const RAIT_STREAM_TOPICS = [
  'case',
  'assignment',
  'clock',
  'session',
  'agenda-item',
  'batch',
  'outbox',
] as const;
export type RaitStreamTopic = (typeof RAIT_STREAM_TOPICS)[number];
export interface RaitStreamRow {
  id: string;
  created_at: string;
  topic: string;
  payload: Record<string, unknown>;
}

/** Linhas por leitura (CTG-0004 §3: limite atual do SQL). */
export const RAIT_STREAM_BATCH_SIZE = 500;

export function sanitizeRaitEvent(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sanitizeRaitEvent);
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>)
      .filter(
        ([key]) =>
          !['tenantId', 'tenant_id', 'cpf', 'cpf_hash', 'bankData'].includes(
            key,
          ),
      )
      .map(([key, item]) => [key, sanitizeRaitEvent(item)]),
  );
}

/**
 * CTG-0004 §4 (OD-R22-04, OD-R22-52) — chave de leitura por `aggregate.kind`
 * (`rait-events-sse-contract.md` §1 e §3). `clock` → `inf:rait-case` e
 * `outbox` → `inf:rait-integration` (OD-R22-52). Kind fora do mapa não é
 * entregue (fail-closed, mesma regra do TEAT para tipo fora do mapa).
 */
export const RAIT_READ_RESOURCE_BY_KIND: Readonly<Record<string, string>> = {
  case: 'inf:rait-case',
  assignment: 'inf:rait-assignment',
  batch: 'inf:rait-batch',
  session: 'inf:rait-session',
  'agenda-item': 'inf:rait-agenda-item',
  clock: 'inf:rait-case',
  outbox: 'inf:rait-integration',
};

/** O servidor só entrega eventos de agregados que o papel lê (§3). */
export function isRaitKindReadableBy(
  principal: Pick<Principal, 'roles' | 'permissions'> | undefined,
  kind: unknown,
): boolean {
  if (typeof kind !== 'string') return false;
  const resource = RAIT_READ_RESOURCE_BY_KIND[kind];
  if (!resource) return false;
  return isDetranActionAllowed(principal, resource, 'read');
}

/**
 * Papéis que só recebem eventos de casos que podem abrir (§3; OD-R22-53,
 * Owner, 2026-12-17: a mesma regra das telas).
 */
const CASE_BOUND_ROLES: readonly string[] = ['rait-analyst', 'rait-rapporteur'];

/** Kinds que identificam um caso; `session` é do colegiado inteiro (§2.3). */
const CASE_BOUND_KINDS: readonly string[] = [
  'case',
  'assignment',
  'clock',
  'agenda-item',
];

type RolePrincipal = Pick<Principal, 'roles' | 'permissions'>;

/**
 * Separa o principal nos papéis limitados ao caso e nos demais. Com um papel
 * limitado, as permissões do token são descartadas: elas são a união de todos
 * os papéis e devolveriam o acesso amplo.
 */
export function splitRaitPrincipal(principal: Principal | undefined): {
  wide: RolePrincipal | undefined;
  caseBoundRoles: string[];
} {
  if (!principal) return { wide: undefined, caseBoundRoles: [] };
  const isCaseBound = (role: string): boolean =>
    canonicalRoles([role]).some((name) => CASE_BOUND_ROLES.includes(name));
  const caseBoundRoles = principal.roles.filter(isCaseBound);
  return caseBoundRoles.length === 0
    ? { wide: principal, caseBoundRoles }
    : {
        wide: {
          roles: principal.roles.filter((role) => !isCaseBound(role)),
          permissions: [],
        },
        caseBoundRoles,
      };
}

function recordOf(value: unknown): Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

interface RaitAggregate {
  kind: string;
  /** Caso (ou lote, para `batch`) a que o evento se refere. */
  subjectId: string | null;
}

function raitAggregateOf(payload: Record<string, unknown>): RaitAggregate {
  const aggregate = recordOf(payload.aggregate);
  const data = recordOf(payload.data);
  const kind = typeof aggregate.kind === 'string' ? aggregate.kind : '';
  const subject =
    kind === 'batch'
      ? aggregate.id
      : (data.caseId ??
        (kind === 'case'
          ? aggregate.id
          : // O relógio leva só o dono, que pode ser um caso ou uma infração.
            kind === 'clock'
            ? data.ownerId
            : undefined));
  return {
    kind,
    subjectId: typeof subject === 'string' && isUuid(subject) ? subject : null,
  };
}

/** Filtro `?topics=` do F4: 2º segmento do `topic` (`rait.case.changed` → `case`). */
export function raitTopicOf(topic: string): string {
  return topic.split('.')[1] ?? 'outbox';
}

@Injectable()
export class RaitStreamService {
  constructor(
    private readonly database: Database,
    private readonly requestContext: RequestContext,
  ) {}

  /**
   * Linhas que o principal pode receber. Para analista e relator, o caso passa
   * pelo mesmo predicado das leituras HTTP (`RaitCaseScopeService.purposeSql`)
   * e o lote pelo mesmo de `GET /v1/inf/rait/batches`. Avaliado na leitura: uma
   * falha de banco interrompe o tick e ele é refeito, sem perder o evento.
   */
  async readableIds(
    rows: readonly RaitStreamRow[],
    scope: RaitStreamScope,
  ): Promise<ReadonlySet<string>> {
    const { wide, caseBoundRoles } = splitRaitPrincipal(scope.principal);
    const bound = { roles: caseBoundRoles, permissions: [] };
    const readable = new Set<string>();
    const pending: Array<{ id: string; kind: string; subjectId: string }> = [];
    for (const row of rows) {
      const { kind, subjectId } = raitAggregateOf(row.payload);
      if (isRaitKindReadableBy(wide, kind)) readable.add(row.id);
      else if (!isRaitKindReadableBy(bound, kind)) continue;
      else if (kind === 'session') readable.add(row.id);
      else if (subjectId) pending.push({ id: row.id, kind, subjectId });
    }
    if (pending.length === 0) return readable;
    const idsOf = (match: (kind: string) => boolean): string[] => [
      ...new Set(
        pending
          .filter((item) => match(item.kind))
          .map((item) => item.subjectId),
      ),
    ];
    const visible = await this.visibleSubjects(
      idsOf((kind) => CASE_BOUND_KINDS.includes(kind)),
      idsOf((kind) => kind === 'batch'),
      scope,
      caseBoundRoles,
    );
    for (const item of pending)
      if (
        (item.kind === 'batch' ? visible.batches : visible.cases).has(
          item.subjectId,
        )
      )
        readable.add(item.id);
    return readable;
  }

  private visibleSubjects(
    caseIds: string[],
    batchIds: string[],
    { tenantId, actorId }: RaitStreamScope,
    roles: string[],
  ): Promise<{ cases: Set<string>; batches: Set<string> }> {
    const scopes = new RaitCaseScopeService(this.database, this.requestContext);
    const principal = { id: actorId, roles, tenants: [tenantId] };
    return withTenantContext(
      this.database,
      this.requestContext,
      async (rawTx) => {
        const tx = rawTx as Tx;
        const ids = async (sql: string, subjects: string[]) =>
          new Set(
            subjects.length === 0
              ? []
              : (
                  await tx.query<{ id: string }>(sql, [
                    tenantId,
                    actorId,
                    subjects,
                  ])
                ).rows.map((row) => row.id),
          );
        return {
          cases: await ids(
            `select c.id from inf.rait_case c
              where c.tenant_id = $1 and c.id = any($3::uuid[])
                and (${scopes.purposeSql('c', principal, 'rait-case')}) is not null`,
            caseIds,
          ),
          batches: await ids(
            `select r.id from inf.rait_batch r
              where r.tenant_id = $1 and r.id = any($3::uuid[])
                and exists (
                  select 1 from inf.rait_batch_item bi
                    join inf.rait_case c on c.tenant_id = bi.tenant_id and c.id = bi.case_id
                   where bi.tenant_id = r.tenant_id and bi.batch_id = r.id
                     and (${scopes.purposeSql('c', principal, 'rait-batch')}) is not null
                     and ${scopes.poolCaseSql('c', 'r.pool_id')})`,
            batchIds,
          ),
        };
      },
    );
  }

  listSince(
    createdAt: string,
    id: string | null,
    limit: number = RAIT_STREAM_BATCH_SIZE,
  ): Promise<RaitStreamRow[]> {
    return withTenantContext(
      this.database,
      this.requestContext,
      async (rawTx) =>
        (
          await (rawTx as Tx).query<RaitStreamRow>(
            `select id, created_at::text as created_at, topic, payload
           from integration.outbox
          where status in ('pending','processing','acked')
            and (created_at, id) > ($1::timestamptz, coalesce($2::uuid, '00000000-0000-0000-0000-000000000000'))
          order by created_at, id limit $3`,
            [createdAt, id, limit],
          )
        ).rows,
    );
  }
  async findById(id: string): Promise<RaitStreamRow | undefined> {
    return withTenantContext(
      this.database,
      this.requestContext,
      async (rawTx) =>
        (
          await (rawTx as Tx).query<RaitStreamRow>(
            'select id, created_at::text as created_at, topic, payload from integration.outbox where id = $1 limit 1',
            [id],
          )
        ).rows[0],
    );
  }
  async now(): Promise<string> {
    return withTenantContext(
      this.database,
      this.requestContext,
      async (rawTx) =>
        String(
          (
            await (rawTx as Tx).query<{ now: string }>(
              'select clock_timestamp()::text as now',
            )
          ).rows[0]?.now,
        ),
    );
  }
}

/** Escopo da conexão do F4 (CTG-0004 §3): tenant/ator + principal para o filtro. */
export interface RaitStreamScope extends StynxSseScope {
  principal: Principal | undefined;
}

/** Linha do F4 no formato publicado; `event` = `type` do envelope (OD-R22-04). */
export interface RaitStreamEvent extends EventStreamRow {
  /** `false` quando o envelope não tem `type` (a linha só avança o cursor). */
  named: boolean;
  /** `false` quando o principal não pode receber a linha (só avança o cursor). */
  readable: boolean;
  row: RaitStreamRow;
}

function raitEventOf(row: RaitStreamRow, readable: boolean): RaitStreamEvent {
  const type = typeof row.payload.type === 'string' ? row.payload.type : '';
  return {
    id: row.id,
    createdAt: new Date(row.created_at),
    event: type || row.topic,
    named: type.length > 0,
    readable,
    row,
  };
}

/**
 * CTG-0004 R-5 — fonte DETRAN fina do F4 sobre as leituras atuais de
 * `RaitStreamService` (status `pending`/`processing`/`acked`, OD-R22-21 (a));
 * uma instância por conexão.
 */
export class RaitStreamSource implements EventStreamSource<
  RaitStreamEvent,
  RaitStreamScope
> {
  private readonly cursors = new CursorTexts();

  constructor(
    private readonly service: RaitStreamService,
    private readonly reads?: StreamReads,
  ) {}

  async now(): Promise<Date> {
    return this.cursors.open(await this.service.now());
  }

  async findById(id: string): Promise<RaitStreamEvent | null> {
    if (!isUuid(id)) return null;
    const row = await this.service.findById(id);
    if (!row) return null;
    this.cursors.remember(row.id, row.created_at);
    // Só posiciona o cursor do replay; a linha não é entregue.
    return raitEventOf(row, false);
  }

  listSince(
    cursor: EventStreamCursor,
    scope: RaitStreamScope,
    limit: number,
  ): Promise<readonly RaitStreamEvent[]> {
    const read = this.read(cursor, scope, limit);
    return this.reads ? this.reads.track(read) : read;
  }

  private async read(
    cursor: EventStreamCursor,
    scope: RaitStreamScope,
    limit: number,
  ): Promise<readonly RaitStreamEvent[]> {
    const resolved = this.cursors.resolve(cursor);
    const rows = await this.service.listSince(
      resolved.createdAt,
      resolved.id,
      limit,
    );
    const readable = await this.service.readableIds(rows, scope);
    this.cursors.retain(cursor, rows);
    return rows.map((row) => raitEventOf(row, readable.has(row.id)));
  }
}
