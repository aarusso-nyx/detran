import { describe, expect, it } from 'vitest';

import { buildManifest, manifestHashOf } from './manifest.js';
import type { NormativeDeps, NormativeRow } from './normative-runtime.js';

const CATALOG = 'catalog-1';
const AGENCY = 'agency-1';

async function hashWith(
  date: (day: string) => unknown,
): Promise<{ hash: string; validFrom: unknown }> {
  const table = (rows: NormativeRow[]) => ({
    listWhere: async (keep: (row: NormativeRow) => boolean) =>
      rows.filter(keep),
  });
  const deps = {
    database: {
      tx: async (work: (tx: unknown) => Promise<unknown>) => work({}),
    },
    requestContext: {
      hasActiveContext: () => true,
      snapshot: () => ({ tenantId: 'tenant-1', actorId: 'actor-1' }),
    },
    repositories: {
      framings: table([]),
      validationRules: table([]),
      metrologicalTables: table([
        {
          id: 'm-1',
          catalog_id: CATALOG,
          status: 'active',
          valid_from: date('2026-01-01'),
          valid_to: null,
        },
      ]),
      documentTemplates: table([]),
      agencyParameters: table([
        {
          id: 'p-1',
          traffic_agency_id: AGENCY,
          status: 'active',
          valid_from: date('2026-02-01'),
        },
      ]),
    },
  } as unknown as NormativeDeps;
  const manifest = await buildManifest(
    deps,
    {
      id: CATALOG,
      status: 'active',
      published_at: date('2026-01-02'),
      valid_from: date('2026-01-01'),
      valid_to: date('2026-12-31'),
    },
    AGENCY,
  );
  return {
    hash: manifestHashOf(manifest),
    validFrom: manifest.metrological_tables[0]!.valid_from,
  };
}

describe('manifestHashOf com datas civis (ADR-0070)', () => {
  it('dado pacote publicado antes da mudança quando a data chega como texto então o hash é o mesmo', async () => {
    // Antes: o `pg`, com o processo em UTC, entregava `Date` à meia-noite UTC.
    const before = await hashWith((day) => new Date(`${day}T00:00:00.000Z`));
    const after = await hashWith((day) => day);
    expect(after.hash).toBe(before.hash);
    expect(after.validFrom).toBe('2026-01-01T00:00:00.000Z');
  });
});
