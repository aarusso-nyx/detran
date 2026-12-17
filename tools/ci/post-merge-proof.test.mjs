import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

const root = join(import.meta.dirname, '../..');
const COMMIT = 'a'.repeat(40);
const HEAD = 'b'.repeat(40);
const TREE = 'c'.repeat(40);

/** Runs the proof with a `gh` stub that answers each endpoint already filtered by `--jq`. */
function prove({ pull = HEAD, main = TREE, tested = TREE, run = '42' } = {}) {
  const bin = mkdtempSync(join(tmpdir(), 'post-merge-proof-'));
  const answer = (value) =>
    value === null ? 'exit 1' : `printf '%s\\n' '${value}'`;
  writeFileSync(
    join(bin, 'gh'),
    `#!/usr/bin/env bash
case "$2" in
  */commits/${COMMIT}/pulls) ${answer(pull)} ;;
  */git/commits/${COMMIT}) ${answer(main)} ;;
  */git/commits/${HEAD}) ${answer(tested)} ;;
  */actions/runs*) ${answer(run)} ;;
  *) exit 1 ;;
esac
`,
    { mode: 0o755 },
  );
  const result = spawnSync(
    'bash',
    [join(root, 'tools/ci/post-merge-proof.sh'), 'owner/repo', COMMIT, '1'],
    {
      encoding: 'utf8',
      env: { ...process.env, PATH: `${bin}:${process.env.PATH}` },
    },
  );
  assert.equal(result.status, 0, result.stderr);
  return result.stdout.trim();
}

test('dado merge com a mesma árvore e CI do PR verde então dispensa a suíte', () => {
  assert.equal(prove(), 'tested=true');
});

for (const [name, answers] of [
  ['push sem PR mesclado', { pull: '' }],
  ['árvore diferente da testada', { tested: 'd'.repeat(40) }],
  ['CI do PR sem sucesso', { run: '' }],
  ['falha da API ao ler o PR', { pull: null }],
  ['falha da API ao ler a árvore da main', { main: null }],
  ['falha da API ao ler a árvore do PR', { tested: null }],
  ['falha da API ao ler o CI', { run: null }],
]) {
  test(`dado ${name} então roda a suíte completa`, () => {
    assert.equal(prove(answers), 'tested=false');
  });
}

test('dado o workflow quando não é push então nenhum job de suíte pode ser dispensado', () => {
  const source = readFileSync(join(root, '.github/workflows/ci.yml'), 'utf8');
  const gate =
    "    if: ${{ !cancelled() && (github.event_name != 'push' || needs.post-merge.outputs.tested != 'true') }}\n";
  for (const job of [
    'invariant-suites',
    'foundation',
    'backend-kernel-full',
    'boat-documents-real',
    'senatran-mock',
    'senatran-mock-tests',
  ]) {
    const body = source
      .split(`\n  ${job}:\n`)[1]
      ?.split(/\n {2}[a-z][a-z-]*:\n/u)[0];
    assert.ok(body, `job ${job} não encontrado`);
    assert.ok(body.includes(gate), `job ${job} sem a condição da ADR-0074`);
    assert.match(body, /needs: \[post-merge[,\]]/u);
  }
});
