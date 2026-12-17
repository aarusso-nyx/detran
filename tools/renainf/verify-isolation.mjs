#!/usr/bin/env node
// ADR-0065 decision 2. The RENAINF simulator is built from the SERPRO manual only (the package's
// "regra de isenção"): nothing under `renainf-mock/` may depend on the products that will be
// tested against it. Inside one repository that isolation is a process rule; this gate makes the
// mechanical part of it verifiable. Plain Node ESM, no dependencies.
//
// Fails when a source file under `renainf-mock/` (outside the frozen `pacote/`):
//   - imports a relative path that resolves outside `renainf-mock/`;
//   - imports a `@detran/*` or `@stynx-nyx/*` package;
// or when a `package.json` under `renainf-mock/` declares such a dependency or a `workspace:`
// protocol dependency.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../..',
);
const moduleRoot = path.join(repoRoot, 'renainf-mock');
const frozenRoot = path.join(moduleRoot, 'pacote');
const SOURCE = /\.(?:[cm]?[jt]sx?)$/u;
const SKIP_DIRS = new Set(['node_modules', 'dist', 'coverage', '.next']);
const FORBIDDEN_PACKAGE = /^@(?:detran|stynx-nyx)\//u;
const SPECIFIER =
  /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+|\brequire\s*\(\s*)(['"])([^'"\n]+)\1/gu;

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name) || full === frozenRoot) return [];
      return walk(full);
    }
    return [full];
  });
}

const violations = [];
const files = walk(moduleRoot);
let scanned = 0;

for (const file of files) {
  const relative = path.relative(repoRoot, file);
  if (path.basename(file) === 'package.json') {
    scanned += 1;
    const manifest = JSON.parse(fs.readFileSync(file, 'utf8'));
    for (const section of [
      'dependencies',
      'devDependencies',
      'peerDependencies',
      'optionalDependencies',
    ]) {
      for (const [name, range] of Object.entries(manifest[section] ?? {})) {
        if (FORBIDDEN_PACKAGE.test(name))
          violations.push(`${relative}: ${section} declares ${name}`);
        if (String(range).startsWith('workspace:'))
          violations.push(
            `${relative}: ${section} declares ${name} through workspace:`,
          );
      }
    }
    continue;
  }
  if (!SOURCE.test(file)) continue;
  scanned += 1;
  const source = fs.readFileSync(file, 'utf8');
  for (const match of source.matchAll(SPECIFIER)) {
    const specifier = match[2];
    const line = source.slice(0, match.index).split('\n').length;
    if (FORBIDDEN_PACKAGE.test(specifier)) {
      violations.push(`${relative}:${line} imports ${specifier}`);
    } else if (specifier.startsWith('.') || path.isAbsolute(specifier)) {
      const target = path.resolve(path.dirname(file), specifier);
      const inside = path.relative(moduleRoot, target);
      if (inside.startsWith('..') || path.isAbsolute(inside))
        violations.push(
          `${relative}:${line} imports ${specifier}, outside renainf-mock/`,
        );
    }
  }
}

if (violations.length > 0) {
  console.error(
    `RENAINF simulator isolation violations (ADR-0065 decision 2):\n${violations.join('\n')}`,
  );
  process.exit(1);
}
console.log(
  `RENAINF simulator isolation verified: ${scanned} source and manifest files under renainf-mock/ scanned; none depends on code outside it.`,
);
