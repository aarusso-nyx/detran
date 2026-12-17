// Porta de transmissão real (`@stynx-nyx/outbox`, ADR-0073) para as provas que
// montam a transação `role_app_backend` à mão: o SQL de escrita é o do pacote.
import {
  StynxTransmissionOutbox,
  type TransmissionOutbox,
} from '@detran/shared';
import { OutboxService } from '@stynx-nyx/outbox';

export function transmissionPort(tenantId: string): TransmissionOutbox {
  return new StynxTransmissionOutbox(
    new OutboxService(
      {
        appRoleName: 'role_app_backend',
        currentTenantId: () => tenantId,
      } as never,
      {
        storageMode: 'consumer-owned',
        dispatchableEntities: { entities: ['ch.renach.exam-result'] },
      },
    ),
  );
}

/** What `Database.tx` adds to a `pg` client for the app role. */
export function appTransaction<T extends object>(
  query: T,
): { role: 'app'; query: T } {
  return { role: 'app', query };
}
