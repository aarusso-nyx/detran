---
id: ADR-0065
title: Absorb the RENAINF simulator specification package as renainf-mock
type: adr
status: active
date: '2026-12-16'
authority: Owner
supersedes: []
superseded_by: null
---

# ADR-0065: Absorb the RENAINF simulator specification package as `renainf-mock`

## Status

Accepted by the Owner on 2026-12-16 ("Aceito as seis recomendações como estão. Prossiga"), on the
six recommendations of the absorption plan of the same date.

## Context

A specification package for a simulator of RENAINF, the SERPRO national infraction base, was
produced on 2026-12-04/05 outside any repository, in a local folder. It is derived from the
_Manual RENAINF (Transacional), Usuário DETRAN, versão 11.5.0_ (June 2026, 250 pages) and holds no
code: 32 transaction chapters and 6 batch-file chapters transcribed with an identifier and a page
on every item, 132 message layouts in a literal and an effective (errata applied) form, 402 return
codes, a 209-entry data dictionary, the command pertinence matrix, 129 codec vectors, 1,671
catalogued conformance cases, a minimal synthetic seed and 12 prescriptive documents, among them
its own work plan (`WP-01`…`WP-12`).

DETRAN already has a national mock, `senatran-mock/`. Its RENAINF surface is 19 REST/JSON routes
ported from a non-official "canonical" corpus whose mapping to an official operation is recorded
as `TBD` (`senatran-mock/docs/framework/contracts/canonical-mapping.md`). `packages/senatran-adapter`
calls those routes. Nothing in DETRAN describes the transactional protocol the real RENAINF
speaks: fixed-width messages, asynchronous propagation between states, batch files. Open decision
`OD-306` records that the mock's `SituacaoRenainf` mapping is not validated against the real
contract.

The package and DETRAN conflict on six points: the repository is public and the package carries
the SERPRO manual; the package forbids its implementers from reading the code of the products
tested against it, and here both would share one repository; the package fixes Next.js and a
single container, and DETRAN uses NestJS, Angular and Compose; and the place of the simulator, of
its codec and of the existing REST surface had to be settled.

## Decision

DETRAN absorbs the package and builds the simulator in this repository, as `renainf-mock/`.

1. **Source material stays out of this repository.** The manual PDF, its page-by-page text and
   figures (`fonte/`) and the complementary legislation and manuals (`anexos/`) are not versioned
   here until the Owner confirms the right to publish them. They are kept privately and referenced
   by SHA-256 in `renainf-mock/fonte-anexos.sha256` (402 files). The derived material — chapter
   transcriptions, data, specification, conformance catalogue and seed — is versioned.
2. **The exemption rule is kept as a verifiable boundary.** `renainf-mock/` is a standalone
   module in the manner of `senatran-mock` (its D-0001): no `@detran/*` or `@stynx-nyx/*`
   dependency, no import that leaves the directory. `pnpm verify:renainf-isolation` enforces the
   mechanical part. Because the simulator and the systems under test share a repository, the rest
   of the rule — implementers work from the manual and the package, not from DETRAN code — is a
   process rule, stated in `renainf-mock/AGENTS.md`; it is no longer a physical separation.
3. **Stack.** The package's document 06 is amended: the pure TypeScript core is kept as specified;
   the HTTP transport is NestJS instead of Next.js Route Handlers; delivery is a Compose stack of
   three services (database, web, worker) instead of one container with three processes; the
   operator panel is Angular or deferred to the last work package. The amendment is recorded in
   `renainf-mock/DESIGN-DECISIONS.md`; the imported document is not edited.
4. **Place.** A sibling top-level module, `renainf-mock/`. It is not merged into `senatran-mock`:
   protocol, source of truth and exemption rule differ.
5. **Codec.** The simulator and `packages/senatran-adapter` share data only — effective layouts,
   return codes, tables — and keep two independent codecs, each validated by the 129 vectors. A
   single codec would hide a misreading of the manual from both sides.
6. **Existing REST surface.** The RENAINF routes of `senatran-mock` stay until the adapter speaks
   the transactional protocol. After that, the routes that duplicate a transaction are removed and
   the ones that belong to the issuing agency (ticket-book devices, numbering ranges, batches,
   administrative case opening) stay.

The import is frozen byte for byte under `renainf-mock/pacote/`, pinned by
`renainf-mock/MANIFEST.sha256` and enforced by `pnpm verify:renainf-package`, which also checks
the package's declared inventory, the geometry of every positional layout and the consistency of
the codec vectors with their layouts. Both gates are part of `pnpm check`.

## Consequences

- The origin folder is frozen (ADR-0004): corrections to the package land here, by editing the
  file, regenerating the manifest and recording the correction.
- The package's identifiers (`D-PROT-…`, `D-NEG-…`, `WP-…`, `P-…`, `ERR-…`) are valid inside
  `renainf-mock/` only. Elsewhere they are cited with the module prefix, for example
  `renainf-mock:D-PROT-05`, because `D-0001` and `WP-0` already mean other things here.
- The package's roles map to this repository's: Leitor → Architect, Implementador → Engineer,
  Verificador → Inspector, Revisor → Auditor. The rule that whoever writes a transaction's tests
  is not who implements it stands.
- Work that follows, in order: documentary reconciliation (official transaction for every
  RENAINF route of `senatran-mock`, the institutional use cases `INF-01`…`INF-15` and `OD-306`);
  construction of the simulator by the package's own work plan; a fixed-width transport in
  `packages/senatran-adapter` behind its own flag; retirement of the duplicated REST routes.
- `renainf-mock/` joins the pnpm workspace with the first work package that needs dependencies
  (`WP-01`); until then it holds no `package.json` and its gates are root scripts.
- Passing the simulator does not replace homologation at SERPRO. The package lists 27 open
  questions to SERPRO, each with a provisional, profile-configurable decision.
- While the manual is withheld from this repository, a reader here cannot check a transcription
  against the PDF; that review needs access to the private copy.
