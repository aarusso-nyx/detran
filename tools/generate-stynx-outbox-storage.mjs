#!/usr/bin/env node
// Writes the outbox storage DDL of the installed @stynx-nyx/outbox (ADR-0073).
// `--check` compares the committed bytes and writes nothing.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  OUTBOX_STORAGE_PATH,
  renderInstalledOutboxStorage,
} from './stynx-outbox-storage.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
if (args.some((arg) => arg !== '--check'))
  throw new Error('Only --check is supported');
const check = args.includes('--check');

const { sql, version } = renderInstalledOutboxStorage(root);
const file = path.join(root, OUTBOX_STORAGE_PATH);
if (check) {
  if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== sql)
    throw new Error(
      `${OUTBOX_STORAGE_PATH}: differs from the installed renderer`,
    );
} else fs.writeFileSync(file, sql);
console.log(
  `stynx-outbox-storage: ${check ? 'verified' : 'generated'} ${OUTBOX_STORAGE_PATH} (${version})`,
);
