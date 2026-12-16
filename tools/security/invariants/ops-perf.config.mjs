import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';
import { aliases } from './workspace.config.mjs';
import { createNestMetadataPlugin } from './nest-metadata-transform.mjs';

// Complete existing semantic suite; no CLI filters, skips or weakened assertions.
export default defineConfig({
  plugins: [createNestMetadataPlugin()],
  root: fileURLToPath(new URL('../../../backend/app', import.meta.url)),
  resolve: { alias: aliases },
  test: {
    name: 'detran-invariant-ops-perf',
    environment: 'node',
    globals: true,
    include: ['tests/performance/backend-baseline.perf.spec.ts'],
    // Same HTTP client setup as the @detran/app HTTP tiers: STYNX 3.x requires
    // a client-minted UUIDv7 X-Request-Id on every request (ADR-0063).
    setupFiles: ['./tests/shared/request-id.setup.ts'],
    passWithNoTests: false,
    fileParallelism: false,
    testTimeout: 120000,
  },
});
