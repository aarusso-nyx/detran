// ADR-0073 — porta de escrita das transmissões nacionais (RENACH, RENAEST). Os
// domínios enfileiram na própria transação sem conhecer o pacote de outbox; a
// aplicação liga a porta ao `@stynx-nyx/outbox`. Eventos internos (SSE,
// projeções) continuam em `TeatEventOutbox`.
import type { Transaction } from '@stynx-nyx/data';

export const TRANSMISSION_TOPICS = [
  'ch.renach.exam-result',
  'SINISTRO_TRANSMISSAO_PENDENTE',
  'SINISTRO_RETIFICACAO_PENDENTE',
] as const;

export type TransmissionTopic = (typeof TRANSMISSION_TOPICS)[number];

export interface TransmissionItem {
  topic: TransmissionTopic;
  aggregateType: string;
  aggregateId: string;
  payload: Record<string, unknown>;
  idempotencyKey: string;
}

export interface TransmissionRetry {
  id: string;
  topic: string;
  status: 'pending';
  attempts: number;
}

export interface TransmissionOutbox {
  /** Enqueues inside the caller's own transaction. A repeated idempotency key
   * for the same aggregate returns the first item and changes nothing. */
  append(tx: Transaction, item: TransmissionItem): Promise<{ id: string }>;
  /** Makes a failed item due now, on the connection already pinned to it.
   * `undefined` when `id` is not a transmission of the active tenant; throws
   * `TransmissionNotFailedError` when it is, but has not failed. */
  retry(id: string): Promise<TransmissionRetry | undefined>;
}

export const TRANSMISSION_OUTBOX = Symbol('TRANSMISSION_OUTBOX');

export class TransmissionNotFailedError extends Error {
  constructor(
    readonly transmissionId: string,
    readonly status: string,
  ) {
    super(`Transmission ${transmissionId} is ${status}, not failed`);
    this.name = 'TransmissionNotFailedError';
  }
}
