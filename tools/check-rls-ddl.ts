import fs from 'node:fs';
import path from 'node:path';
import { analyzeRlsCoverage } from './rls-ddl-lexical.mjs';
import {
  OUTBOX_STORAGE_FILE,
  packageTenantTables,
  renderInstalledOutboxStorage,
} from './stynx-outbox-storage.mjs';

/**
 * Tabelas com `tenant_id` isentas de `auth.create_rls_policy` POR DESENHO
 * (docs/framework/arch/portal-route-contract.md §11: `platform.public_hostname`
 * e `platform.tenant_brand_profile` → `portal.public_hostname` e
 * `portal.brand_profile`, "sem RLS, por desenho"; plan R-0009 M11): o Host é
 * resolvido antes de existir contexto de tenant e a marca é pública, lida sem
 * sessão. DDL manuscrito `backend/database/ddl/19-portal-platform.sql`. Nada
 * mais é isento — toda outra tabela com `tenant_id` continua exigindo a política.
 */
const RLS_EXEMPT_BY_DESIGN: ReadonlySet<string> = new Set([
  'portal.public_hostname',
  'portal.brand_profile',
]);

const ddlDirectory = path.join(process.cwd(), 'backend', 'database', 'ddl');
const files = fs
  .readdirSync(ddlDirectory)
  .filter((name) => name.endsWith('.sql'))
  .sort()
  .map((name) => ({
    name,
    sql: fs.readFileSync(path.join(ddlDirectory, name), 'utf8'),
  }));
// O DDL do outbox publicado traz as próprias políticas e um literal Unicode que
// o léxico recusa de propósito. Ele não é isento: só passa byte a byte igual ao
// renderizador instalado, com RLS forçada e política de tenant provadas no
// catálogo do pacote (ADR-0073). Todo outro arquivo segue pelo léxico.
const packageFile = files.find(({ name }) => name === OUTBOX_STORAGE_FILE);
const packageTables = packageFile
  ? packageTenantTables(
      packageFile.sql,
      renderInstalledOutboxStorage(process.cwd()),
    )
  : [];
const {
  tenantTables,
  exemptTables: exempt,
  missingTables: missing,
} = analyzeRlsCoverage(
  files.filter((file) => file !== packageFile),
  [...RLS_EXEMPT_BY_DESIGN],
);
if (missing.length > 0) {
  console.error('RLS DDL coverage violations:');
  missing.forEach((table) =>
    console.error(`- ${table}: no auth.create_rls_policy signal`),
  );
  process.exitCode = 1;
} else {
  console.log(
    `check-rls-ddl: OK (${tenantTables.length - exempt.length} tenant tables covered, ${exempt.length} exempt by design: ${exempt.sort().join(', ')}${packageTables.length > 0 ? `; ${packageTables.length} proven by the installed outbox package` : ''})`,
  );
}
