// Convergence parity inventory (wave W1 of docs/meta/convergence-teat-mobile-pecam-plan.md).
//
// Reads the origin repositories read-only and this repository, and writes
// docs/meta/convergence/inventory.json plus the generated summary
// docs/meta/convergence/README.md. The inventory is mechanical evidence:
// routes, tables, corpus ids and decision ids per module, the field app's
// calls, and route candidates matched by path tail. It does not decide parity;
// the per-module parity reports do, by capability.
//
// usage:
//   node tools/convergence/inventory.mjs --teat ../detran-teat \
//     --pecam ../pecam --mobile ../teat-mobile-expo
//   pnpm exec prettier --write docs/meta/convergence
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

function argument(name) {
  const index = process.argv.indexOf(`--${name}`);
  const value = index < 0 ? undefined : process.argv[index + 1];
  if (!value) {
    throw new Error(
      'usage: node tools/convergence/inventory.mjs --teat <path> --pecam <path> --mobile <path>',
    );
  }
  return path.resolve(value);
}

const repoRoot = path.resolve(new URL('../..', import.meta.url).pathname);
const origins = {
  teat: argument('teat'),
  pecam: argument('pecam'),
  mobile: argument('mobile'),
};
const outputDir = path.join(repoRoot, 'docs/meta/convergence');

// Origin module -> detran destination, as planned in section 2 of the plan.
const TEAT_MODULES = {
  'agency-traffic-agency-context': {
    wave: 'W2',
    target: ['backend/domains/ops/agency', 'backend/domains/ops/parameter'],
    schemas: ['agency', 'platform', 'core'],
  },
  shared: {
    wave: 'W2',
    target: ['backend/domains/shared', 'packages/ui'],
    schemas: [],
  },
  'auditgov-audit-governance': {
    wave: 'W2',
    target: [],
    schemas: ['auditgov'],
  },
  'snapshots-external-snapshots': {
    wave: 'W2',
    target: ['backend/domains/ops/snapshots'],
    schemas: ['snapshots'],
  },
  'integration-traffic-integrations': {
    wave: 'W3',
    target: [
      'packages/senatran-adapter',
      'backend/domains/inf/rait-integration',
      'backend/domains/integration/renaest-mirror',
    ],
    schemas: ['integration'],
  },
  'normative-normative-catalog': {
    wave: 'W4',
    target: ['backend/domains/inf/normative'],
    schemas: ['normative'],
  },
  'ait-ait-lifecycle': {
    wave: 'W4',
    target: ['backend/domains/inf/ait', 'backend/domains/inf/infraction'],
    schemas: ['ait'],
  },
  'alcohol-alcohol-procedure': {
    wave: 'W4',
    target: ['backend/domains/inf/alcohol'],
    schemas: ['alcohol'],
  },
  'measures-administrative-measures': {
    wave: 'W4',
    target: ['backend/domains/inf/measures', 'backend/domains/inf/speed'],
    schemas: ['measures'],
  },
  'evidence-evidence-custody': {
    wave: 'W4',
    target: ['backend/domains/ops/evidence'],
    schemas: ['evidence'],
  },
  'ops-mobile-operations': {
    wave: 'W5',
    target: ['backend/domains/ops/field', 'backend/domains/ops/provisioning'],
    schemas: ['ops'],
  },
  'offline-offline-sync': {
    wave: 'W5',
    target: [
      'backend/domains/ops/offline-sync',
      'backend/domains/ops/provisioning',
    ],
    schemas: ['offline'],
  },
  'appeals-administrative-appeals': {
    wave: 'W6',
    target: [
      'backend/domains/inf/rait-case',
      'backend/domains/inf/rait-org',
      'backend/domains/inf/rait-session',
      'backend/domains/inf/rait-worklist',
      'backend/domains/inf/collection',
      'backend/domains/inf/notification',
      'backend/domains/inf/deadlines',
      'backend/domains/portal/citizen-service',
      'backend/domains/portal/complaints',
      'backend/domains/portal/identity',
      'backend/domains/portal/inbox',
      'backend/domains/portal/projections',
      'backend/domains/portal/requests',
    ],
    schemas: ['appeal', 'portal'],
  },
  'crash-crash-records': {
    wave: 'W7',
    target: ['backend/domains/est/crash'],
    schemas: ['crash'],
  },
  'reporting-bi-reporting': {
    wave: 'W7',
    target: ['backend/domains/dashboard/monitor'],
    schemas: ['reporting'],
  },
};

const PECAM_MODULES = {
  attendance: [
    'backend/domains/ch/encounters',
    'backend/domains/ch/billing',
    'backend/domains/ch/biometrics',
  ],
  medical: ['backend/domains/ch/exams', 'backend/domains/ch/clinical-reports'],
  psychological: [
    'backend/domains/ch/exams',
    'backend/domains/ch/clinical-reports',
  ],
  directory: [
    'backend/domains/ch/clinical-network',
    'backend/domains/ch/scheduling',
  ],
  supervision: [
    'backend/domains/ch/operational-controls',
    'backend/domains/ch/clinical-controls',
  ],
  documents: ['backend/domains/ch/clinical-reports'],
  auth: [],
  audit: [],
  integrity: [],
  integrations: [],
  biometrics: ['backend/domains/ch/biometrics'],
  payments: ['backend/domains/ch/billing'],
};

const CORPUS_ID =
  /\b(?:UC|RN|WF|IU|JRN)-(?:TEAT|RAIT|PORTAL|PEC|BOAT|INF|EST|CH)-\d{3}\b/gu;
const DECISION_ID = /\bD-0\d{2}\b/gu;

function head(repo) {
  return execFileSync('git', ['-C', repo, 'rev-parse', 'HEAD'], {
    encoding: 'utf8',
  }).trim();
}

function filesBelow(directory, accept) {
  if (!fs.existsSync(directory)) return [];
  return fs
    .readdirSync(directory, { withFileTypes: true })
    .flatMap((entry) => {
      if (entry.name === 'node_modules' || entry.name === 'dist') return [];
      const target = path.join(directory, entry.name);
      if (entry.isDirectory()) return filesBelow(target, accept);
      return entry.isFile() && accept(target) ? [target] : [];
    })
    .sort();
}

const isSource = (file) =>
  /\.tsx?$/u.test(file) && !/\.(spec|test)\.tsx?$/u.test(file);
const isTest = (file) => /\.(spec|test)\.tsx?$/u.test(file);

function normalizePath(raw) {
  // An escaped colon (`:id\\:rectify`) is a literal action suffix, not a
  // parameter: keep it apart while parameters are normalized.
  const LITERAL_COLON = '\u0000';
  const joined = `/${raw}`
    .replace(/\\{1,2}:/gu, LITERAL_COLON)
    .replace(/\/+/gu, '/')
    .replace(/\/$/u, '');
  const withoutVersion = joined.replace(/^\/v1(?=\/|$)/u, '') || '/';
  return withoutVersion
    .replace(/:[A-Za-z_][A-Za-z0-9_]*/gu, ':p')
    .replaceAll(LITERAL_COLON, ':');
}

// NestJS decorators: @Controller('x') or @Controller({ path: 'x' }) and
// @Get/@Post/@Put/@Patch/@Delete with an optional literal path.
function controllerRoutes(file, root) {
  const text = fs.readFileSync(file, 'utf8');
  if (!text.includes('@Controller(')) return [];
  const routes = [];
  const parts = text.split(/(?=@Controller\()/u).slice(1);
  for (const part of parts) {
    const prefixMatch =
      /^@Controller\(\s*(?:\{[^}]*?path:\s*)?['"`]([^'"`]*)['"`]/u.exec(part);
    const prefix = prefixMatch ? prefixMatch[1] : '';
    for (const match of part.matchAll(
      /@(Get|Post|Put|Patch|Delete)\(\s*(?:['"`]([^'"`]*)['"`])?/gu,
    )) {
      routes.push({
        method: match[1].toUpperCase(),
        path: normalizePath(`${prefix}/${match[2] ?? ''}`),
        file: path.relative(root, file),
      });
    }
  }
  return routes;
}

function tables(files, schemas) {
  const found = new Set();
  for (const file of files) {
    const text = fs.readFileSync(file, 'utf8');
    for (const match of text.matchAll(
      /create\s+table\s+(?:if\s+not\s+exists\s+)?"?([a-z_]+)"?\."?([a-z_0-9]+)"?/giu,
    )) {
      const schema = match[1].toLowerCase();
      if (!schemas || schemas.includes(schema)) {
        found.add(`${schema}.${match[2].toLowerCase()}`);
      }
    }
  }
  return [...found].sort();
}

function ids(files, pattern) {
  const found = new Set();
  for (const file of files) {
    for (const match of fs.readFileSync(file, 'utf8').matchAll(pattern)) {
      found.add(match[0]);
    }
  }
  return [...found].sort();
}

function scanCode(root, directories) {
  const source = directories.flatMap((d) =>
    filesBelow(path.join(root, d), isSource),
  );
  const tests = directories.flatMap((d) =>
    filesBelow(path.join(root, d), isTest),
  );
  const routes = source.flatMap((file) => controllerRoutes(file, root));
  return { source, tests, routes };
}

// The last two literal segments identify a resource and its action well
// enough to propose a candidate; ':p' segments are ignored.
function tail(route) {
  const literal = route.path.split('/').filter((s) => s && s !== ':p');
  return `${route.method} ${literal.slice(-2).join('/')}`;
}

function routeKey(route) {
  return `${route.method} ${route.path}`;
}

function sqlFilesBelow(directory) {
  return filesBelow(directory, (file) => file.endsWith('.sql'));
}

// ---- detran ---------------------------------------------------------------
const detranHead = head(repoRoot);
const detranDdl = sqlFilesBelow(path.join(repoRoot, 'backend/database/ddl'));
const detranAll = scanCode(repoRoot, ['backend', 'packages']);
const detranRouteKeys = new Set(detranAll.routes.map(routeKey));

function targetScan(targets) {
  const scan = scanCode(repoRoot, targets);
  return {
    ...scan,
    corpus: ids([...scan.source, ...scan.tests], CORPUS_ID),
  };
}

// ---- detran-teat ------------------------------------------------------------
const teatHead = head(origins.teat);
const teatDdl = [
  ...sqlFilesBelow(path.join(origins.teat, 'database/ddl')),
  ...sqlFilesBelow(path.join(origins.teat, 'database/migrations')),
];
const teatAll = scanCode(origins.teat, ['domain', 'apps/api']);
const teatRouteKeys = new Set(teatAll.routes.map(routeKey));

const teatModules = Object.entries(TEAT_MODULES).map(([name, plan]) => {
  const origin = scanCode(origins.teat, [`domain/${name}`]);
  const target = targetScan(plan.target);
  const originCorpus = ids([...origin.source, ...origin.tests], CORPUS_ID);
  const targetTails = new Map();
  for (const route of target.routes) {
    const key = tail(route);
    if (!targetTails.has(key)) targetTails.set(key, routeKey(route));
  }
  const routes = origin.routes.map((route) => ({
    route: routeKey(route),
    file: route.file,
    candidate: targetTails.get(tail(route)) ?? null,
  }));
  const originTables = tables(teatDdl, plan.schemas);
  return {
    module: name,
    wave: plan.wave,
    target: plan.target,
    origin: {
      sourceFiles: origin.source.length,
      testFiles: origin.tests.length,
      routes: routes.length,
      tables: originTables,
      decisions: ids(origin.source, DECISION_ID),
    },
    detran: {
      sourceFiles: target.source.length,
      testFiles: target.tests.length,
      routes: target.routes.length,
    },
    routesWithTailCandidate: routes.filter((r) => r.candidate).length,
    corpus: {
      both: originCorpus.filter((id) => target.corpus.includes(id)),
      originOnly: originCorpus.filter((id) => !target.corpus.includes(id)),
      detranOnly: target.corpus.filter((id) => !originCorpus.includes(id)),
    },
    routeList: routes,
  };
});

const hostRoutes = scanCode(origins.teat, ['apps/api']).routes.map(routeKey);

// ---- pecam -------------------------------------------------------------------
const pecamHead = head(origins.pecam);
const pecamDdl = sqlFilesBelow(path.join(origins.pecam, 'database'));
const pecamModules = Object.entries(PECAM_MODULES).map(([name, targets]) => {
  const origin = scanCode(origins.pecam, [`src/${name}`]);
  const target = targetScan(targets);
  const targetTails = new Map();
  for (const route of target.routes) {
    const key = tail(route);
    if (!targetTails.has(key)) targetTails.set(key, routeKey(route));
  }
  const routes = origin.routes.map((route) => ({
    route: routeKey(route),
    file: route.file,
    candidate: targetTails.get(tail(route)) ?? null,
  }));
  return {
    module: name,
    target: targets,
    origin: {
      sourceFiles: origin.source.length,
      testFiles: filesBelow(path.join(origins.pecam, 'test'), isTest).filter(
        (file) => file.includes(`/${name}`),
      ).length,
      routes: routes.length,
    },
    detran: {
      sourceFiles: target.source.length,
      testFiles: target.tests.length,
      routes: target.routes.length,
    },
    routesWithTailCandidate: routes.filter((r) => r.candidate).length,
    routeList: routes,
  };
});
const pecamTables = tables(pecamDdl, null);

// A client call whose path segment is a template (`:p`) is served by a route
// with a parameter there or by literal routes, one per value (for example
// `POST /external-queries/:p` by `/vehicle` and `/driver`).
function served(callKey, routeKeys) {
  if (routeKeys.has(callKey)) return true;
  const [method, callPath] = callKey.split(' ');
  const callSegments = callPath.split('/');
  return [...routeKeys].some((key) => {
    const [routeMethod, routePath] = key.split(' ');
    const routeSegments = routePath.split('/');
    return (
      routeMethod === method &&
      routeSegments.length === callSegments.length &&
      callSegments.every(
        (segment, i) => segment === routeSegments[i] || segment === ':p',
      )
    );
  });
}

// ---- teat-mobile-expo ----------------------------------------------------------
const mobileHead = head(origins.mobile);
const clientFile = path.join(origins.mobile, 'src/api/teat-backend-client.ts');
const clientLines = fs.readFileSync(clientFile, 'utf8').split('\n');
const mobileCalls = new Map();
clientLines.forEach((line, index) => {
  for (const match of line.matchAll(/['`](\/v1\/[^'`?]+)/gu)) {
    const window = clientLines.slice(index, index + 12).join('\n');
    const method =
      /method:\s*['"]([A-Z]+)['"]/u.exec(window)?.[1] ??
      (/\.(post|put|patch|delete)\(/iu.exec(window)?.[1]?.toUpperCase() ||
        'GET');
    const normalized = normalizePath(match[1].replace(/\$\{[^}]+\}/gu, ':p'));
    const key = `${method} ${normalized}`;
    if (!mobileCalls.has(key)) {
      mobileCalls.set(key, {
        call: key,
        source: `src/api/teat-backend-client.ts:${index + 1}`,
        servedByTeat: served(key, teatRouteKeys),
        servedByDetran: served(key, detranRouteKeys),
      });
    }
  }
});
// OTA (expo-updates): the manifest path is fixed by the app's build tooling;
// the asset URLs come inside the manifest the backend serves.
const otaFile = path.join(origins.mobile, 'tools/ota/update-target.js');
const manifestPath = /MANIFEST_PATH\s*=\s*['"]([^'"]+)['"]/u.exec(
  fs.readFileSync(otaFile, 'utf8'),
)?.[1];
if (!manifestPath) throw new Error(`MANIFEST_PATH not found in ${otaFile}`);
for (const [key, source] of [
  [`GET ${normalizePath(manifestPath)}`, 'tools/ota/update-target.js'],
  ['GET /mobile-updates/assets/:p', 'asset URLs inside the OTA manifest'],
]) {
  mobileCalls.set(key, {
    call: key,
    source,
    servedByTeat: served(key, teatRouteKeys),
    servedByDetran: served(key, detranRouteKeys),
  });
}
const mobile = [...mobileCalls.values()].sort((a, b) =>
  a.call.localeCompare(b.call),
);

// ---- output ------------------------------------------------------------------
const inventory = {
  generatedBy: 'tools/convergence/inventory.mjs',
  heads: {
    detran: detranHead,
    'detran-teat': teatHead,
    pecam: pecamHead,
    'teat-mobile-expo': mobileHead,
  },
  method:
    'Routes from NestJS decorators, normalized without /v1 and with every parameter as :p. A tail candidate is a detran route in the planned destination whose method and last two literal segments match; it is a hint for the parity report, not a parity claim.',
  totals: {
    teatRoutes: teatAll.routes.length,
    detranRoutes: detranAll.routes.length,
    detranTables: tables(detranDdl, null).length,
    teatTables: tables(teatDdl, null).length,
    pecamTables: pecamTables.length,
  },
  teat: { hostRoutes, modules: teatModules },
  pecam: { tables: pecamTables, modules: pecamModules },
  mobile: { calls: mobile },
};

fs.mkdirSync(outputDir, { recursive: true });
fs.writeFileSync(
  path.join(outputDir, 'inventory.json'),
  `${JSON.stringify(inventory, null, 2)}\n`,
);

const short = (sha) => sha.slice(0, 8);
const pct = (part, whole) =>
  whole === 0 ? '—' : `${Math.round((100 * part) / whole)} %`;
const lines = [
  '# Convergence inventory (generated)',
  '',
  'Generated by `tools/convergence/inventory.mjs`; do not edit by hand. Plan and method:',
  '[convergence-teat-mobile-pecam-plan.md](../convergence-teat-mobile-pecam-plan.md). Full data:',
  '[inventory.json](inventory.json).',
  '',
  `Heads: detran \`${short(detranHead)}\`, detran-teat \`${short(teatHead)}\`, pecam \`${short(pecamHead)}\`, teat-mobile-expo \`${short(mobileHead)}\`.`,
  '',
  'A **tail candidate** is a detran route in the planned destination with the same method and the',
  'same last two literal path segments. It only proposes where to look; parity is decided per',
  'capability in each module report.',
  '',
  '## detran-teat modules',
  '',
  '| Module | Wave | Origin routes | With tail candidate | Origin tables | Origin tests | detran routes | detran tests | Corpus ids only at origin | Decisions cited |',
  '| --- | --- | --: | --: | --: | --: | --: | --: | --: | --: |',
  ...teatModules.map(
    (m) =>
      `| \`${m.module}\` | ${m.wave} | ${m.origin.routes} | ${m.routesWithTailCandidate} (${pct(m.routesWithTailCandidate, m.origin.routes)}) | ${m.origin.tables.length} | ${m.origin.testFiles} | ${m.detran.routes} | ${m.detran.testFiles} | ${m.corpus.originOnly.length} | ${m.origin.decisions.length} |`,
  ),
  '',
  `The \`apps/api\` host adds ${hostRoutes.length} routes (installation, platform, branding, administration).`,
  '',
  '### Corpus ids cited only at the origin',
  '',
  ...teatModules
    .filter((m) => m.corpus.originOnly.length > 0)
    .map(
      (m) =>
        `- \`${m.module}\`: ${m.corpus.originOnly.map((id) => `\`${id}\``).join(', ')}`,
    ),
  '',
  '## pecam modules',
  '',
  '| Module | Origin routes | With tail candidate | Planned destination |',
  '| --- | --: | --: | --- |',
  ...pecamModules.map(
    (m) =>
      `| \`${m.module}\` | ${m.origin.routes} | ${m.routesWithTailCandidate} | ${m.target.length ? m.target.map((t) => `\`${t.replace('backend/domains/', '')}\``).join(', ') : 'STYNX platform / adapters'} |`,
  ),
  '',
  `pecam tables: ${pecamTables.length} (${pecamTables.map((t) => `\`${t}\``).join(', ')}).`,
  '',
  '## teat-mobile-expo contract',
  '',
  `${mobile.length} distinct calls (the API client \`src/api/teat-backend-client.ts\` and the OTA manifest and assets); ${mobile.filter((c) => c.servedByTeat).length} served by a detran-teat route, ${mobile.filter((c) => c.servedByDetran).length} by a detran route. A call matches a route with the same method and normalized path; a templated segment in the call also matches literal routes, one per value.`,
  '',
  '| Call | detran-teat | detran |',
  '| --- | :-: | :-: |',
  ...mobile.map(
    (c) =>
      `| \`${c.call}\` | ${c.servedByTeat ? 'yes' : 'no'} | ${c.servedByDetran ? 'yes' : 'no'} |`,
  ),
  '',
];
fs.writeFileSync(path.join(outputDir, 'README.md'), lines.join('\n'));
console.log(
  `inventory: ${teatModules.length} teat modules, ${pecamModules.length} pecam modules, ${mobile.length} mobile calls`,
);
