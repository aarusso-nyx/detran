#!/usr/bin/env node
// R-0018 TASK-0003 (Engineer, Art. 6). CTG-0001 §6, §7: gate `verify:state-index`. Node ESM sem
// dependências. Ver CTG-0001 para a especificação completa (regra de classificação §2, mapa de
// renumeração §3, interface de CLI §6.2, leitura dos índices §6.5, critérios C-01-01…C-01-27).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));

class UsageError extends Error {}

// ---------------------------------------------------------------------------
// classifyStatus (CTG-0001 §2.2)
// ---------------------------------------------------------------------------

function firstStatusLine(text) {
  const lines = text.split('\n').map((l) => l.replace(/\r$/, ''));
  const idx = lines.findIndex((l) => l.trim() === '## Status');
  if (idx === -1) return null;
  for (let i = idx + 1; i < lines.length; i++) {
    const t = lines[i].trim();
    if (t !== '') return { raw: t };
  }
  return null;
}

function stripBoldPrefix(s) {
  if (s.startsWith('**')) {
    const close = s.indexOf('**', 2);
    if (close !== -1) return s.slice(2, close) + s.slice(close + 2);
    return s.slice(2);
  }
  return s;
}

function mapKeyword(word) {
  if (word === 'Accepted' || word === 'Aceita') return 'Accepted';
  if (word === 'Proposed' || word === 'Proposta') return 'Proposed';
  return 'Superseded';
}

const KEYWORD_RE =
  /^(Accepted|Aceita|Proposed|Proposta|Superseded|Substituída)(?=$|[\s.,;:(])/;
const RENUMBERED_RE = /^Renumerada para \[ADR-\d{4}\]\(/;
const STUB_LINE_RE = /^Renumerada para \[(ADR-\d{4})\]\(([^)\s]+)\)\.$/;

function hasLeadingProvenance(text, origin) {
  const lines = text.split('\n').map((line) => line.replace(/\r$/, ''));
  if (!/^> \*\*Proveniência\.\*\* Renumerada de `[^`]+`/u.test(lines[2] ?? ''))
    return false;
  const separator = lines.findIndex((line) => line.trim() === '---');
  if (separator <= 2) return false;
  const block = lines.slice(2, separator);
  if (block.some((line) => line.trim() !== '' && !line.startsWith('>')))
    return false;
  const expectedPrefix = `> **Proveniência.** Renumerada de \`${origin}\``;
  return block.some((line) => line.startsWith(expectedPrefix));
}

export function classifyStatus(text, relPath, exceptions = {}) {
  let matched = null;
  const status = firstStatusLine(text);
  if (status) {
    const first = stripBoldPrefix(status.raw);
    if (RENUMBERED_RE.test(first)) {
      matched = 'Renumbered';
    } else {
      const m = KEYWORD_RE.exec(first);
      if (m) matched = mapKeyword(m[1]);
    }
  } else {
    const lines = text.split('\n');
    for (const line of lines) {
      const m = /^- Status:\s*(\S+)/.exec(line.trim());
      if (m) {
        const val = m[1].replace(/[.,;:!?]+$/, '');
        const mk =
          /^(Accepted|Aceita|Proposed|Proposta|Superseded|Substituída)$/.exec(
            val,
          );
        if (mk) matched = mapKeyword(mk[1]);
        break;
      }
    }
  }
  if (matched) return matched;
  if (Object.prototype.hasOwnProperty.call(exceptions, relPath)) {
    return exceptions[relPath];
  }
  return null;
}

function parseStubLine(text) {
  const status = firstStatusLine(text);
  if (!status) return null;
  const first = stripBoldPrefix(status.raw);
  const m = STUB_LINE_RE.exec(first);
  if (!m) return null;
  return { newId: m[1], linkTarget: m[2] };
}

function headingLinesBeyondAllowed(text) {
  const lines = text.split('\n');
  const violations = [];
  for (let i = 1; i < lines.length; i++) {
    const t = lines[i].trim();
    if (t === '## Status') continue;
    if (t.startsWith('#')) violations.push(i);
  }
  return violations;
}

// ---------------------------------------------------------------------------
// Markdown table parsing (CTG-0001 §6.5)
// ---------------------------------------------------------------------------

function splitRow(raw) {
  const trimmed = raw.trim();
  const inner = trimmed.replace(/^\|/, '').replace(/\|$/, '');
  return inner.split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, '|'));
}

function isSeparatorRow(cells) {
  return cells.length > 0 && cells.every((c) => /^:?-+:?$/.test(c.trim()));
}

function splitBlocks(lines) {
  const blocks = [];
  let cur = [];
  let curStart = 0;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].trim() === '') {
      if (cur.length) {
        blocks.push({ start: curStart, lines: cur });
        cur = [];
      }
    } else {
      if (cur.length === 0) curStart = i;
      cur.push(lines[i]);
    }
  }
  if (cur.length) blocks.push({ start: curStart, lines: cur });
  return blocks;
}

// Tabelas = blocos de linhas que começam com `|`. Um bloco "órfão" (só linhas de dados, sem
// cabeçalho+separador próprios) que aparece logo após um bloco de tabela válida (separados só por
// linhas em branco) é tratado como continuação da mesma tabela — algumas fixtures inserem linhas
// novas separadas por uma linha em branco do cabeçalho da tabela original.
function extractTables(text) {
  const lines = text.split('\n');
  const blocks = splitBlocks(lines);
  const tables = [];
  let pendingTable = null;
  for (const block of blocks) {
    const allPipe = block.lines.every((l) => l.trim().startsWith('|'));
    if (!allPipe) {
      pendingTable = null;
      continue;
    }
    const header = splitRow(block.lines[0]);
    const isHeaderBlock =
      block.lines.length >= 2 && isSeparatorRow(splitRow(block.lines[1]));
    if (isHeaderBlock) {
      const dataRows = [];
      for (let k = 2; k < block.lines.length; k++) {
        dataRows.push({
          line: block.start + k + 1,
          cells: splitRow(block.lines[k]),
        });
      }
      pendingTable = { header, headerLine: block.start + 1, dataRows };
      tables.push(pendingTable);
    } else if (pendingTable) {
      for (let k = 0; k < block.lines.length; k++) {
        pendingTable.dataRows.push({
          line: block.start + k + 1,
          cells: splitRow(block.lines[k]),
        });
      }
    } else {
      pendingTable = null;
    }
  }
  return tables;
}

function sameHeader(a, b) {
  return a.length === b.length && a.every((c, idx) => c === b[idx]);
}

function findTables(text, header) {
  return extractTables(text).filter((t) => sameHeader(t.header, header));
}

function allRows(tables) {
  return tables.flatMap((t) => t.dataRows);
}

function extractFirstLink(cell) {
  const m = /\[([^\]]*)\]\(([^)]+)\)/.exec(cell);
  if (!m) return null;
  return { text: m[1], target: m[2].split('#')[0] };
}

function resolveLink(indexRelPath, target) {
  return path.posix.normalize(
    path.posix.join(path.posix.dirname(indexRelPath), target),
  );
}

function citesFile(cell, indexRelPath, targetRelPath) {
  const link = extractFirstLink(cell);
  if (link) {
    const resolved = resolveLink(indexRelPath, link.target);
    if (resolved === targetRelPath) return true;
    // Tolerância para citações cujo link relativo sobe menos níveis do que o necessário a partir
    // do diretório do índice (a citação ainda é inequívoca por caminho): aceita quando o alvo, com
    // os prefixos `../`/`./` removidos, bate literalmente com o arquivo citado.
    const stripped = link.target.replace(/^(\.\.\/|\.\/)+/, '');
    if (stripped === targetRelPath) return true;
  }
  const tickRe = /`([^`]+)`/g;
  let m;
  while ((m = tickRe.exec(cell))) {
    if (m[1] === targetRelPath) return true;
  }
  return false;
}

// CTG-0001 §6.5: uma célula cita um arquivo por link Markdown ou por caminho entre crases. Usado onde o gate precisa não só saber que a
// célula cita o arquivo (`citesFile`), mas também extrair o id exibido e o caminho resolvido —
// verificações de id exibido (C-01-09), duplicação (C-01-10) e status (C-01-15/16) precisam
// reconhecer as duas formas, não só o link.
function extractCitation(cell, indexRelPath) {
  const link = extractFirstLink(cell);
  if (link) {
    return {
      displayText: link.text,
      resolved: resolveLink(indexRelPath, link.target),
    };
  }
  const tickMatch = /`([^`]+)`/.exec(cell);
  if (!tickMatch) return null;
  const resolved = tickMatch[1].trim();
  const before = cell.slice(0, tickMatch.index);
  const idMatch = /(ADR-\d{4})/.exec(before);
  const displayText = idMatch ? idMatch[1] : before.trim();
  return { displayText, resolved };
}

// ---------------------------------------------------------------------------
// checkStateIndex (CTG-0001 §6.6)
// ---------------------------------------------------------------------------

const NAME_RE = /^ADR-(\d{4})-[a-z0-9][a-z0-9-]*\.md$/;
const VALID_STATUSES = ['Accepted', 'Proposed', 'Superseded'];

function readMdFiles(root, dirRel) {
  const dirAbs = path.join(root, dirRel);
  if (!fs.existsSync(dirAbs)) return [];
  return fs
    .readdirSync(dirAbs)
    .filter((name) => name.endsWith('.md') && name !== 'README.md')
    .map((name) => {
      const relPath = `${dirRel}${name}`;
      const text = fs.readFileSync(path.join(dirAbs, name), 'utf8');
      return {
        relPath,
        dirRel: dirRel.replace(/\/$/, ''),
        fileName: name,
        text,
      };
    });
}

function idFromFileName(name) {
  const m = /^ADR-(\d{4})-/.exec(name);
  return m ? m[1] : null;
}

export function checkStateIndex({ root, config }) {
  const findings = [];
  const exceptions = config.statusExceptions ?? {};

  if (!fs.existsSync(path.join(root, 'docs/meta/adr'))) {
    throw new UsageError('docs/meta/adr/ ausente');
  }

  const rawDocsFiles = readMdFiles(root, 'docs/meta/adr/');
  const allAdrFiles = [...rawDocsFiles];
  const filesByRelPath = new Map(allAdrFiles.map((f) => [f.relPath, f]));

  for (const f of allAdrFiles) {
    f.class0 = classifyStatus(f.text, f.relPath, {});
    f.classFinal = classifyStatus(f.text, f.relPath, exceptions);
    f.id = idFromFileName(f.fileName);
    if (f.classFinal === null) {
      findings.push({
        id: 'C-01-13',
        file: f.relPath,
        message:
          'status não classificável (sem palavra-chave, sem "- Status:", sem exceção)',
      });
    }
    if (
      f.class0 !== null &&
      Object.prototype.hasOwnProperty.call(exceptions, f.relPath)
    ) {
      findings.push({
        id: 'C-01-14',
        file: f.relPath,
        message: 'exceção obsoleta: arquivo classificável pelos passos 2-3',
      });
    }
  }
  for (const exRelPath of Object.keys(exceptions)) {
    if (!filesByRelPath.has(exRelPath)) {
      findings.push({
        id: 'C-01-14',
        file: exRelPath,
        message: 'exceção obsoleta: arquivo inexistente',
      });
    }
  }

  // ---- (a) filenames, duplicates, stubs -----------------------------------

  const namedDocsAdrFiles = [];
  for (const f of rawDocsFiles) {
    if (!NAME_RE.test(f.fileName)) {
      findings.push({
        id: 'C-01-06',
        file: f.relPath,
        message: 'nome de arquivo fora de ^ADR-\\d{4}-[a-z0-9][a-z0-9-]*\\.md$',
      });
      continue;
    }
    namedDocsAdrFiles.push(f);
  }

  const idGroups = new Map();
  for (const f of namedDocsAdrFiles) {
    if (!idGroups.has(f.id)) idGroups.set(f.id, []);
    idGroups.get(f.id).push(f);
  }
  for (const [id, files] of idGroups) {
    if (files.length < 2) continue;
    const nonStubs = files.filter((f) => f.classFinal !== 'Renumbered');
    if (nonStubs.length !== 1) {
      const rep = [...files].map((f) => f.relPath).sort()[0];
      findings.push({
        id: 'C-01-01',
        file: rep,
        message: `número ADR-${id} com ${files.length} arquivo(s), ${nonStubs.length} não-stub`,
      });
    }
  }

  function validateStub(file) {
    const stubLine = parseStubLine(file.text);
    if (!stubLine) return { valid: false, reason: 'formato inválido' };
    const { newId, linkTarget } = stubLine;
    const resolvedTarget = resolveLink(file.relPath, linkTarget);
    const targetFile = filesByRelPath.get(resolvedTarget);
    if (!targetFile) {
      return {
        valid: false,
        reason: 'alvo ausente',
        targetRelPath: resolvedTarget,
      };
    }
    if (!resolvedTarget.startsWith('docs/meta/adr/')) {
      return {
        valid: false,
        reason: 'alvo fora de docs/meta/adr',
        targetRelPath: resolvedTarget,
      };
    }
    const targetName = path.posix.basename(resolvedTarget);
    if (!targetName.startsWith(`${newId}-`) && targetName !== `${newId}.md`) {
      return {
        valid: false,
        reason: 'alvo com id diferente do declarado',
        targetRelPath: resolvedTarget,
      };
    }
    if (file.id && newId === `ADR-${file.id}`) {
      return {
        valid: false,
        reason: 'id capturado igual ao próprio número',
        targetRelPath: resolvedTarget,
      };
    }
    const targetClass = classifyStatus(targetFile.text, targetFile.relPath, {});
    if (targetClass === 'Renumbered') {
      return {
        valid: false,
        reason: 'alvo é redirecionamento',
        targetRelPath: resolvedTarget,
      };
    }
    return { valid: true, newId, targetRelPath: resolvedTarget };
  }

  const validStubs = [];
  for (const f of allAdrFiles) {
    if (f.classFinal !== 'Renumbered') continue;
    const result = validateStub(f);
    if (!result.valid) {
      findings.push({
        id: 'C-01-02',
        file: f.relPath,
        message: `stub inválido: ${result.reason}`,
      });
    }
    const headingViolations = headingLinesBeyondAllowed(f.text);
    if (headingViolations.length) {
      findings.push({
        id: 'C-01-03',
        file: f.relPath,
        message: 'stub com conteúdo normativo além do H1 e de "## Status"',
      });
    }
    if (result.valid) {
      const target = filesByRelPath.get(result.targetRelPath);
      if (!hasLeadingProvenance(target.text, f.relPath)) {
        findings.push({
          id: 'C-01-04',
          file: result.targetRelPath,
          message: 'arquivo novo sem nota de proveniência na 3ª linha',
        });
      }
      if (f.dirRel === 'docs/meta/adr') {
        validStubs.push({
          stubRelPath: f.relPath,
          targetRelPath: result.targetRelPath,
        });
      }
    }
  }

  // ---- §Aliases (C-01-05) ---------------------------------------------------

  const adrReadmeRel = 'docs/meta/adr/README.md';
  const adrReadmeText = fs.existsSync(path.join(root, adrReadmeRel))
    ? fs.readFileSync(path.join(root, adrReadmeRel), 'utf8')
    : '';
  const aliasTables = findTables(adrReadmeText, [
    'Número antigo',
    'Redirecionamento',
    'Número novo',
    'Arquivo novo',
  ]);
  const aliasRows = allRows(aliasTables);

  // Id esperado numa célula de §Aliases (col. 1 = número antigo, col. 3 = número novo): `ADR-nnnn`.
  function expectedAliasId(file) {
    return `ADR-${file.id}`;
  }

  // Valida todas as linhas de §Aliases que citam (col. 2) o stub: exatamente uma linha por stub
  // (§3.4); em cada linha, col. 1 = id do stub, col. 3 = id do alvo e col. 4 cita o alvo do stub.
  function checkAliasRowsForStub(stubRelPath, targetRelPath, findingId) {
    const rows = aliasRows.filter((r) =>
      citesFile(r.cells[1] ?? '', adrReadmeRel, stubRelPath),
    );
    if (rows.length === 0) {
      findings.push({
        id: findingId,
        file: adrReadmeRel,
        message: `§Aliases sem linha para ${stubRelPath}`,
      });
      return;
    }
    if (rows.length > 1) {
      findings.push({
        id: findingId,
        file: adrReadmeRel,
        line: rows[1].line,
        message: `§Aliases com ${rows.length} linhas para ${stubRelPath} (exige exatamente uma; linhas ${rows.map((r) => r.line).join(', ')})`,
      });
    }
    const expectedCol1 = expectedAliasId(filesByRelPath.get(stubRelPath));
    const expectedCol3 = expectedAliasId(filesByRelPath.get(targetRelPath));
    for (const row of rows) {
      const col1 = (row.cells[0] ?? '').trim();
      const col3 = (row.cells[2] ?? '').trim();
      if (col1 !== expectedCol1) {
        findings.push({
          id: findingId,
          file: adrReadmeRel,
          line: row.line,
          message: `§Aliases coluna "Número antigo" (${col1}) diverge do stub (${expectedCol1})`,
        });
      }
      if (col3 !== expectedCol3) {
        findings.push({
          id: findingId,
          file: adrReadmeRel,
          line: row.line,
          message: `§Aliases coluna "Número novo" (${col3}) diverge do alvo (${expectedCol3})`,
        });
      }
      if (!citesFile(row.cells[3] ?? '', adrReadmeRel, targetRelPath)) {
        findings.push({
          id: findingId,
          file: adrReadmeRel,
          line: row.line,
          message: `§Aliases com alvo divergente para ${stubRelPath}`,
        });
      }
    }
  }

  for (const stub of validStubs) {
    checkAliasRowsForStub(stub.stubRelPath, stub.targetRelPath, 'C-01-05');
  }

  // Linha de §Aliases que não corresponde (col. 2) a nenhum stub válido conhecido é obsoleta ou
  // inválida.
  for (const row of aliasRows) {
    const matchesValidStub = validStubs.some((s) =>
      citesFile(row.cells[1] ?? '', adrReadmeRel, s.stubRelPath),
    );
    if (!matchesValidStub) {
      findings.push({
        id: 'C-01-05',
        file: adrReadmeRel,
        line: row.line,
        message: 'linha de §Aliases sem stub válido correspondente',
      });
    }
  }

  // ---- (b) presença nos índices --------------------------------------------

  const designDecisionsRel = 'DESIGN-DECISIONS.md';
  const designDecisionsText = fs.existsSync(path.join(root, designDecisionsRel))
    ? fs.readFileSync(path.join(root, designDecisionsRel), 'utf8')
    : '';
  const designIndexTables = findTables(designDecisionsText, [
    'ADR',
    'Decisão',
    'Status',
    'Vigência',
  ]);
  const designIndexRows = allRows(designIndexTables);

  const adrReadmeIndexTables = findTables(adrReadmeText, [
    'ADR',
    'Título',
    'Status',
    'Vigência',
  ]);
  const adrReadmeIndexRows = allRows(adrReadmeIndexTables);

  const nonStubNamedDocsAdrFiles = namedDocsAdrFiles.filter(
    (f) => f.classFinal !== 'Renumbered',
  );

  function citedInIndex(rows, indexRelPath, targetRelPath) {
    return rows.some((r) =>
      citesFile(r.cells[0] ?? '', indexRelPath, targetRelPath),
    );
  }

  for (const f of nonStubNamedDocsAdrFiles) {
    if (!citedInIndex(designIndexRows, designDecisionsRel, f.relPath)) {
      findings.push({
        id: 'C-01-07',
        file: f.relPath,
        message: 'ADR ausente de DESIGN-DECISIONS.md',
      });
    }
    if (!citedInIndex(adrReadmeIndexRows, adrReadmeRel, f.relPath)) {
      findings.push({
        id: 'C-01-08',
        file: f.relPath,
        message: 'ADR ausente de docs/meta/adr/README.md',
      });
    }
  }

  function checkIndexRows(rows, indexRelPath, idCriterion) {
    const seen = new Map();
    for (const row of rows) {
      const cell0 = row.cells[0] ?? '';
      const citation = extractCitation(cell0, indexRelPath);
      if (!citation) continue;
      const { resolved, displayText } = citation;
      const targetFile = filesByRelPath.get(resolved);
      if (!targetFile) {
        findings.push({
          id: 'C-01-09',
          file: indexRelPath,
          line: row.line,
          message: `linha cita arquivo inexistente: ${resolved}`,
        });
        continue;
      }
      const displayedIdMatch = /(\d{4})/.exec(displayText);
      const displayedId = displayedIdMatch ? displayedIdMatch[1] : null;
      if (displayedId !== targetFile.id) {
        findings.push({
          id: 'C-01-09',
          file: indexRelPath,
          line: row.line,
          message: `id exibido (${displayText}) diverge do número do arquivo citado (${targetFile.id})`,
        });
      }
      if (targetFile.classFinal === 'Renumbered') {
        findings.push({
          id: 'C-01-09',
          file: indexRelPath,
          line: row.line,
          message: `linha cita um stub: ${resolved}`,
        });
      }
      if (seen.has(resolved)) {
        findings.push({
          id: 'C-01-10',
          file: indexRelPath,
          line: row.line,
          message: `arquivo já citado em outra linha do mesmo índice: ${resolved}`,
        });
      }
      seen.set(resolved, row.line);
    }
  }
  checkIndexRows(designIndexRows, designDecisionsRel);
  checkIndexRows(adrReadmeIndexRows, adrReadmeRel);

  // ---- (c) status divergência (C-01-15, C-01-16) ---------------------------

  function checkStatusColumn(rows, indexRelPath, idCriterion) {
    for (const row of rows) {
      const citation = extractCitation(row.cells[0] ?? '', indexRelPath);
      if (!citation) continue;
      const targetFile = filesByRelPath.get(citation.resolved);
      if (!targetFile) continue;
      const statusCell = (row.cells[2] ?? '').trim();
      const expected = targetFile.classFinal;
      if (statusCell !== expected || !VALID_STATUSES.includes(statusCell)) {
        findings.push({
          id: idCriterion,
          file: indexRelPath,
          line: row.line,
          message: `status "${statusCell}" diverge da classe "${expected}" do arquivo`,
        });
      }
    }
  }
  checkStatusColumn(designIndexRows, designDecisionsRel, 'C-01-15');
  checkStatusColumn(adrReadmeIndexRows, adrReadmeRel, 'C-01-16');

  findings.sort((a, b) => {
    if (a.id !== b.id) return a.id < b.id ? -1 : 1;
    if (a.file !== b.file) return a.file < b.file ? -1 : 1;
    return (a.line ?? 0) - (b.line ?? 0);
  });

  const counts = {
    adrs: allAdrFiles.filter((f) => f.classFinal !== 'Renumbered').length,
    redirects: allAdrFiles.filter((f) => f.classFinal === 'Renumbered').length,
  };

  return { findings, counts };
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

function parseArgs(argv) {
  const opts = { root: null, config: null, report: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--') continue;
    else if (arg === '--root') opts.root = argv[++i];
    else if (arg === '--config') opts.config = argv[++i];
    else if (arg === '--report') opts.report = true;
    else throw new UsageError(`argumento desconhecido: ${arg}`);
  }
  return opts;
}

function formatFinding(f) {
  const loc = f.line !== undefined ? `${f.file}:${f.line}` : f.file;
  return `${f.id} ${loc} ${f.message}`;
}

function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (err) {
    process.stderr.write(`verify:state-index: erro: ${err.message}\n`);
    process.exit(2);
    return;
  }
  const root = opts.root
    ? path.resolve(opts.root)
    : path.resolve(here, '../../..');
  const configPath = opts.config
    ? path.resolve(opts.config)
    : path.join(root, 'tools/docs/state-index/config.json');

  let config;
  try {
    config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  } catch (err) {
    process.stderr.write(
      `verify:state-index: erro: config inválido: ${err.message}\n`,
    );
    process.exit(2);
    return;
  }
  let result;
  try {
    result = checkStateIndex({ root, config });
  } catch (err) {
    process.stderr.write(`verify:state-index: erro: ${err.message}\n`);
    process.exit(2);
    return;
  }

  const { findings, counts } = result;
  if (findings.length === 0) {
    process.stdout.write(
      `verify:state-index OK: ${counts.adrs} ADRs, ${counts.redirects} redirecionamentos\n`,
    );
    process.exit(0);
    return;
  }

  const lines = findings.map(formatFinding);
  if (opts.report) {
    process.stdout.write(lines.join('\n') + '\n');
    process.stdout.write(
      `verify:state-index report: ${findings.length} achado(s)\n`,
    );
    process.exit(0);
    return;
  }
  process.stderr.write(`verify:state-index: ${findings.length} achado(s)\n`);
  process.stderr.write(lines.join('\n') + '\n');
  process.exit(1);
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  main();
}
