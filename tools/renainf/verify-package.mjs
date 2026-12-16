#!/usr/bin/env node
// ADR-0064. Integrity gate for the imported RENAINF simulator specification package
// (`renainf-mock/pacote/`). Plain Node ESM, no dependencies.
//
// 1. Byte identity: every file under `pacote/` matches `renainf-mock/MANIFEST.sha256`, and no
//    file is missing or extra. The package is a frozen import (ADR-0004); a correction to it is
//    made by editing the file, regenerating the manifest and recording the correction.
// 2. Declared inventory: the counts the package's own README states.
// 3. Layout geometry: positional effective layouts are contiguous from position 1 and add up to
//    their declared total size.
// 4. Codec vectors: every vector's raw message has the declared size and each field's raw value
//    is the slice of the message at the field's positions.
// 5. Withheld sources: `fonte-anexos.sha256` is well formed (the files themselves are not in this
//    repository, ADR-0064 decision 1).

import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../..',
);
const moduleRoot = path.join(repoRoot, 'renainf-mock');
const packageRoot = path.join(moduleRoot, 'pacote');

const EXPECTED = {
  packageFiles: 375,
  literalLayouts: 132,
  effectiveLayouts: 132,
  transactionChapters: 32,
  batchChapters: 6,
  returnCodes: 402,
  dictionaryEntries: 209,
  tables: 25,
  repeatedGroups: 10,
  codecVectors: 129,
  casesByReturnCode: 659,
  casesByManualItem: 772,
  casesByPertinenceCell: 240,
  withheldSourceFiles: 402,
};

// Layouts the manual gives without positions (D-PROT-07): sequential fields, sizes only.
const NON_POSITIONAL = new Set([
  'ARQ-IMG-LEIAUTE-DE-ENVIO-DO-ARQUIVO-CSV',
  'ARQ-IMG-LEIAUTE-DE-RETORNO-DO-ARQUIVO-CSV',
  'TR425-EV01',
  'TR425-RT01',
  'TR437-EV01',
  'TR437-RT01',
  'TR437-RT02',
]);
// Layouts where one area is redefined (ERR-22): plate OR document share the same positions.
const REDEFINES = new Set(['TR433-EV01', 'TR433-RT01']);

const failures = [];
const fail = (message) => failures.push(message);

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

function readJson(relative) {
  return JSON.parse(fs.readFileSync(path.join(packageRoot, relative), 'utf8'));
}

function expectCount(label, actual, expected) {
  if (actual !== expected)
    fail(`${label}: expected ${expected}, found ${actual}`);
}

function parseManifest(file) {
  const entries = new Map();
  const text = fs.readFileSync(file, 'utf8');
  for (const [index, line] of text.split('\n').entries()) {
    if (line === '') continue;
    const match = /^([0-9a-f]{64}) {2}(.+)$/u.exec(line);
    if (!match) {
      fail(
        `${path.relative(repoRoot, file)}:${index + 1} is not a sha256sum line`,
      );
      continue;
    }
    if (entries.has(match[2]))
      fail(`${path.relative(repoRoot, file)}: duplicate entry ${match[2]}`);
    entries.set(match[2], match[1]);
  }
  return entries;
}

// 1. Byte identity -----------------------------------------------------------------------------

const manifest = parseManifest(path.join(moduleRoot, 'MANIFEST.sha256'));
const onDisk = walk(packageRoot).map((file) =>
  path.relative(packageRoot, file).split(path.sep).join('/'),
);
expectCount('files under pacote/', onDisk.length, EXPECTED.packageFiles);
expectCount('MANIFEST.sha256 entries', manifest.size, EXPECTED.packageFiles);
for (const relative of onDisk) {
  const expected = manifest.get(relative);
  if (!expected) {
    fail(`pacote/${relative} is not listed in MANIFEST.sha256`);
    continue;
  }
  const actual = createHash('sha256')
    .update(fs.readFileSync(path.join(packageRoot, relative)))
    .digest('hex');
  if (actual !== expected)
    fail(
      `pacote/${relative} differs from MANIFEST.sha256 (the import is frozen)`,
    );
}
for (const relative of manifest.keys())
  if (!onDisk.includes(relative))
    fail(`MANIFEST.sha256 lists pacote/${relative}, which is missing`);

// 2. Declared inventory ------------------------------------------------------------------------

const names = (relative, extension) =>
  fs
    .readdirSync(path.join(packageRoot, relative))
    .filter((name) => name.endsWith(extension))
    .map((name) => name.slice(0, -extension.length))
    .sort();

const literal = names('dados/layouts', '.json');
const effective = names('dados/layouts-efetivos', '.json');
expectCount('literal layouts', literal.length, EXPECTED.literalLayouts);
expectCount('effective layouts', effective.length, EXPECTED.effectiveLayouts);
if (literal.join('\n') !== effective.join('\n'))
  fail(
    'dados/layouts and dados/layouts-efetivos do not hold the same layout ids',
  );
expectCount(
  'transaction chapters',
  names('transacoes', '.md').length,
  EXPECTED.transactionChapters,
);
expectCount(
  'batch-file chapters',
  names('arquivos-batch', '.md').length,
  EXPECTED.batchChapters,
);
expectCount(
  'return codes',
  readJson('dados/codigos-retorno.json').length,
  EXPECTED.returnCodes,
);
expectCount(
  'dictionary entries',
  readJson('dados/dicionario.json').length,
  EXPECTED.dictionaryEntries,
);
expectCount('tables', readJson('dados/tabelas.json').length, EXPECTED.tables);
expectCount(
  'repeated groups',
  readJson('dados/grupos-repetidos.json').length,
  EXPECTED.repeatedGroups,
);
for (const [file, expected] of [
  ['conformidade/casos-por-codigo-de-retorno.json', EXPECTED.casesByReturnCode],
  ['conformidade/casos-por-item-do-manual.json', EXPECTED.casesByManualItem],
  [
    'conformidade/casos-matriz-de-pertinencia.json',
    EXPECTED.casesByPertinenceCell,
  ],
]) {
  const catalogue = readJson(file);
  expectCount(`${file} cases`, catalogue.casos.length, expected);
  expectCount(`${file} declared total`, catalogue.total, expected);
}

// 3. Layout geometry ---------------------------------------------------------------------------

const layouts = new Map();
for (const id of effective) {
  const layout = readJson(`dados/layouts-efetivos/${id}.json`);
  layouts.set(id, layout);
  if (layout.id !== id)
    fail(`layouts-efetivos/${id}.json declares id ${layout.id}`);
  const positional = layout.campos.every((field) => field.pos_ini !== null);
  if (NON_POSITIONAL.has(id)) {
    if (positional)
      fail(`${id} is listed as non-positional but every field has a position`);
    continue;
  }
  if (!positional) {
    fail(
      `${id} has a field without position and is not a declared sequential layout`,
    );
    continue;
  }
  let next = 1;
  let end = 0;
  for (const field of layout.campos) {
    if (field.tamanho !== field.pos_fim - field.pos_ini + 1)
      fail(
        `${id} ${field.elemento}: size ${field.tamanho} ≠ positions ${field.pos_ini}–${field.pos_fim}`,
      );
    const redefinition = REDEFINES.has(id) && field.pos_ini < next;
    if (field.pos_ini !== next && !redefinition)
      fail(
        `${id} ${field.elemento}: starts at ${field.pos_ini}, expected ${next}`,
      );
    end = Math.max(end, field.pos_fim);
    next = end + 1;
  }
  if (layout.tamanho_total !== end)
    fail(
      `${id}: declared total ${layout.tamanho_total} ≠ last position ${end}`,
    );
}

// 4. Codec vectors -----------------------------------------------------------------------------

const vectors = readJson('conformidade/vetores-codec.json').vetores;
expectCount('codec vectors', vectors.length, EXPECTED.codecVectors);
for (const vector of vectors) {
  if (!layouts.has(vector.layout)) {
    fail(`vector names unknown layout ${vector.layout}`);
    continue;
  }
  const bytes = Buffer.from(vector.bruto, 'latin1');
  if (bytes.length !== vector.tamanho)
    fail(
      `vector ${vector.layout}: message has ${bytes.length} bytes, declared ${vector.tamanho}`,
    );
  for (const field of vector.campos) {
    if (!field.pos_ini) continue;
    const slice = bytes
      .subarray(field.pos_ini - 1, field.pos_fim)
      .toString('latin1');
    if (slice !== field.valor_bruto)
      fail(
        `vector ${vector.layout} ${field.elemento}: raw value is not the slice ${field.pos_ini}–${field.pos_fim}`,
      );
  }
}

// 5. Withheld sources --------------------------------------------------------------------------

const withheld = parseManifest(path.join(moduleRoot, 'fonte-anexos.sha256'));
expectCount(
  'fonte-anexos.sha256 entries',
  withheld.size,
  EXPECTED.withheldSourceFiles,
);
for (const relative of withheld.keys())
  if (!/^(?:fonte|anexos)\//u.test(relative))
    fail(`fonte-anexos.sha256 lists ${relative}, outside fonte/ and anexos/`);
for (const withheldDir of ['fonte', 'anexos'])
  if (fs.existsSync(path.join(packageRoot, withheldDir)))
    fail(
      `pacote/${withheldDir}/ must not be versioned here (ADR-0064 decision 1)`,
    );

if (failures.length > 0) {
  console.error(`RENAINF package verification failed:\n${failures.join('\n')}`);
  process.exit(1);
}
console.log(
  `RENAINF package verification passed: ${onDisk.length} files match the manifest; ${effective.length} effective layouts, ${vectors.length} codec vectors and ${EXPECTED.casesByReturnCode + EXPECTED.casesByManualItem + EXPECTED.casesByPertinenceCell} catalogued cases present.`,
);
