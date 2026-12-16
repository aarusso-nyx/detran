# ADR-0065: Absorb the RENAINF-MOCK specification package as the canonical RENAINF transactional corpus

## Status

Accepted (Architect, 2026-12-16). Decisions 1–5 are delivered by the absorption PR. The
implementation home was decided by the Owner on 2026-12-16: option C (§Implementation home).

## Context

RENAINF-MOCK is a self-contained specification package for a simulator of RENAINF, the SERPRO
infraction module of RENAVAM, derived from the _Manual RENAINF (Transacional), Usuário DETRAN,
v11.5.0 (June 2026)_. It lived only as a local folder on the operator workstation; the Owner decided
it gets no repository of its own and must be absorbed into detran (2026-12-15/16).

The package holds 788 files (81.8 MB): the normative PDF, a page-by-page and chapter transcription,
32 transaction and 6 batch-file chapters, 132 literal and 132 errata-corrected fixed-width layouts,
402 return codes, 209 dictionary entries, 25 tables, the 16×15 pertinence matrix, 12 prescriptive
specification documents, a conformance catalogue (129 codec vectors, 659 + 772 + 240 cases), a
minimal synthetic seed and complementary legal annexes. It contains **no executable code**: none of
its work packages (WP-01…WP-12) had started.

Three facts shape the absorption:

- ADR-0010 makes `detran/docs` the single writable authority for business, legal and research
  material, imported without history and accounted for file by file with SHA-256.
- The package's literal and effective layers are consumed by content (conformance vectors, layout
  codecs). Reformatting them would silently change the test oracle.
- The package's own independence rule (`especificacao/01-brief-e-isencao.md`) forbids the
  simulator's implementers from using the products under test, or existing simulators, as a
  reference. detran hosts exactly those products and an older RENAINF surface in `senatran-mock`.

The existing RENAINF surface in detran is a REST/JSON contract ported from the canonical reference
(`senatran-mock/docs/framework/contracts/canonical-mapping.md`) and consumed through
`packages/senatran-adapter` `RenainfPort`. It is not the SERPRO protocol: SERPRO exchanges
fixed-width EV/RT messages with a 37-position fixed part, asynchronous propagation between UFs and
batch files (PA, CO/CD/CE, MC, CS, BT, images).

## Decision

1. **Location.** The package is imported intact, with its internal layout, under
   `docs/reference/renainf/`. Keeping it whole preserves its relative references and its property of
   being sufficient on its own. `docs/reference/renainf/index.md` is the detran entry point.
2. **Provenance.** `docs/meta/knowledge-base/renainf-import-manifest.json` accounts for all 788
   source files: 760 `imported`, 17 `deduplicated` (byte-identical to files already tracked:
   CTB, CONTRAN resolutions, SENATRAN ordinances, MBFT, DETRAN-PR agreement, WS Denatran PDF) and
   11 `excluded` (a local agent-tool cache). The source has no VCS; the manifest pins a content
   digest instead of a commit.
3. **Immutability.** Imported files are byte-for-byte the source. `pnpm docs:kb:check` fails on any
   hash drift and on any file under `docs/reference/renainf/` that the manifest does not declare
   (two detran-authored files are allow-listed). Prettier ignores the imported files. Corrections to
   the package follow its own rite (`especificacao/11-plano-de-trabalho.md` §6): new decision or
   correction records, never in-place edits.
4. **Independence rule kept.** The simulator, when built, must not import or be derived from
   `senatran-mock/domain/renainf`, `packages/senatran-adapter` or `backend/domains/inf/*`. A future
   boundary check enforces it for the implementation module.
5. **Not published.** `docs/reference/renainf/**` is excluded from the documentation site, like
   institutional material, in `docs/_ia/publication.json`, `docs/site/scripts/sync-docs.mjs` and the
   publication dry run.

## Implementation home (Owner decision, 2026-12-16: option C)

Where and on what stack the simulator is implemented. The package prescribes TypeScript + Next.js
(App Router) + PostgreSQL in **one container**, with no external services
(`especificacao/06-arquitetura-e-stack.md`). detran's runtime stack is NestJS + STYNX. Options:

- **A — `renainf-mock/` workspace member with a standalone exception** (precedent: `senatran-mock`
  D-0001): follows the package's stack literally, lives in the monorepo, gets its own CI job and a
  boundary check for rule 4. _Architect's recommendation._
- **B — same location, rebased on detran's stack (NestJS, no STYNX)**: one fewer framework in the
  monorepo, at the cost of amending the package's prescriptive document 06 by a recorded decision.
- **C — RENAINF protocol inside `senatran-mock`**: smallest footprint, but mixes the independent
  oracle with the REST approximation that the oracle is meant to test. **Chosen by the Owner.**

Consequences of C, binding on the implementation:

- The simulator is a separate module of `senatran-mock` (working name `domain/renainf-serpro`),
  on `senatran-mock`'s stack (NestJS 11, plain `pg`, D-0001 standalone exception). Document 06 of
  the package (Next.js, single container, panel) is amended by this decision; the protocol, the
  control API, the data model invariants and the conformance criteria of documents 03–10 are not.
- Decision 4 still holds inside `senatran-mock`: the module must not import from, or share tables
  with, `domain/renainf` (the REST approximation). A boundary check enforces it before WP-03 merges.
- The fixed-width transport (`/m/{mundo}/transacao`, `text/plain; charset=ISO-8859-1`) is served
  on its own route prefix, distinct from the `/v1` WSDenatran convention.

## Consequences

- detran has one authoritative, hash-pinned RENAINF transactional corpus; the local folder can be
  retired once this lands (origin freeze, ADR-0004).
- The repository grows by about 54 MB, all in a directory excluded from formatting and publication.
- `RenainfPort` real mode currently assumes a REST transport. Reaching SERPRO requires a
  fixed-width message codec and an asynchronous transport adapter. This input goes to the
  integration driver/adapter model under design in parallel (ADR-0064).
- The package's open questions to SERPRO (`especificacao/12-lacunas-e-pendencias.md`) remain open;
  absorbing the package does not settle any of them.
