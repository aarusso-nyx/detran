import { Global, Module } from '@nestjs/common';
import { Database } from '@stynx-nyx/data';
import { FixedIntervalBackoffPolicy, OutboxService } from '@stynx-nyx/outbox';
import {
  createSenatranAdapter,
  loadSenatranConfig,
  senatranConnectionId,
} from '@detran/senatran-adapter';
import {
  StynxTransmissionOutbox,
  TRANSMISSION_OUTBOX,
  TRANSMISSION_TOPICS,
} from '@detran/shared';
import {
  PEC_RENACH_PORT,
  RenachTransmissionDispatcher,
} from './renach-transmission.dispatcher.js';
import {
  BOAT_RENAEST_PORT,
  RenaestTransmissionDispatcher,
} from './renaest-transmission.dispatcher.js';
import {
  RENACH_DESTINATION,
  RENAEST_DESTINATION,
  SENATRAN_CONNECTION_ID,
  TransmissionDelivery,
} from './transmission-outbox.js';

/** Retry interval and delivery lease of the previous queue, kept as they were. */
const FIFTEEN_MINUTES_MS = 15 * 60_000;

/**
 * Outbox das transmissões nacionais (ADR-0073). Global porque os domínios CH,
 * EST e INF recebem só a porta `TRANSMISSION_OUTBOX`. O armazenamento é do
 * consumidor (DDL 19); sem ele, o bootstrap do serviço falha fechado.
 */
@Global()
@Module({
  providers: [
    {
      provide: PEC_RENACH_PORT,
      useFactory: () => createSenatranAdapter().ports.renach,
    },
    {
      provide: BOAT_RENAEST_PORT,
      useFactory: () => createSenatranAdapter().ports.renaest,
    },
    {
      provide: SENATRAN_CONNECTION_ID,
      useFactory: () => senatranConnectionId(loadSenatranConfig()),
    },
    TransmissionDelivery,
    RenachTransmissionDispatcher,
    RenaestTransmissionDispatcher,
    {
      provide: OutboxService,
      useFactory: (
        database: Database,
        renach: RenachTransmissionDispatcher,
        renaest: RenaestTransmissionDispatcher,
      ) =>
        new OutboxService(database, {
          storageMode: 'consumer-owned',
          eventLeaseMs: FIFTEEN_MINUTES_MS,
          backoffPolicy: new FixedIntervalBackoffPolicy(FIFTEEN_MINUTES_MS),
          dispatchableEntities: { entities: [...TRANSMISSION_TOPICS] },
          destinations: [
            {
              name: RENACH_DESTINATION,
              selector: { entities: ['ch.renach.exam-result'] },
              dispatcher: renach,
            },
            {
              name: RENAEST_DESTINATION,
              selector: {
                entities: [
                  'SINISTRO_TRANSMISSAO_PENDENTE',
                  'SINISTRO_RETIFICACAO_PENDENTE',
                ],
              },
              dispatcher: renaest,
            },
          ],
        }),
      inject: [
        Database,
        RenachTransmissionDispatcher,
        RenaestTransmissionDispatcher,
      ],
    },
    {
      provide: TRANSMISSION_OUTBOX,
      useFactory: (outbox: OutboxService) =>
        new StynxTransmissionOutbox(outbox),
      inject: [OutboxService],
    },
  ],
  exports: [
    PEC_RENACH_PORT,
    BOAT_RENAEST_PORT,
    RenachTransmissionDispatcher,
    RenaestTransmissionDispatcher,
    OutboxService,
    TRANSMISSION_OUTBOX,
  ],
})
export class TransmissionOutboxModule {}
