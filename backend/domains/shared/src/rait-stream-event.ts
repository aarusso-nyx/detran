// Payload que os comandos do RAIT gravam em `integration.outbox` para o fluxo
// `GET /v1/inf/rait/stream` (rait-events-sse-contract.md §1 e §2).
//
// Envelope reduzido, como o dos eventos de relógio (`inf/deadlines`): leva
// `type`, `aggregate` e `data`, que o filtro por permissão e o cliente exigem.
// `id`, `version`, `occurredAt` e `tenantId` ficam fora de propósito: com eles
// as projeções do Portal e do Dashboard passariam a consumir estes eventos.

/** `aggregate.kind` que os comandos do RAIT publicam (contrato §1). */
export type RaitAggregateKind =
  'case' | 'assignment' | 'session' | 'agenda-item' | 'batch';

export interface RaitStreamPayload {
  type: string;
  aggregate: { kind: RaitAggregateKind; id: string; version: number };
  data: Record<string, unknown>;
}

/** Só ids, tokens e datas em `data`; chaves sem valor são omitidas. */
export function raitStreamPayload(
  type: string,
  kind: RaitAggregateKind,
  id: unknown,
  version: unknown,
  data: Record<string, unknown>,
): RaitStreamPayload {
  return {
    type,
    aggregate: { kind, id: String(id), version: Number(version) },
    data: Object.fromEntries(
      Object.entries(data).filter(
        ([, value]) => value !== undefined && value !== null,
      ),
    ),
  };
}
