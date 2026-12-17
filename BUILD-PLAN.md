# BUILD-PLAN

> **2026-12-16 — PR #211 discarded (DT-137).** The Owner closed #211 without merging: S2 is not
> integrated and is not pending. The RAIT queue keeps its current order. See
> [DT-137](docs/meta/decisions/rait.md#dt-137--pr-211-discarded-queue-order-kept-for-now-2026-12-16).
> References to #211 as unmerged or pending below are dated provenance.

> **Approved completion roadmap — 2026-10-23:** [COMPLETION-PLAN.md §11](COMPLETION-PLAN.md#11-approved-consolidated-roadmap--2026-10-23)
> is the Owner-approved remaining-work schedule. Original acceptance, decisions,
> exclusions and histories remain binding. Begin milestone 1; #211 was
> discarded on 2026-12-16 (DT-137), S3 runtime held and C6 blocked. Older status/scheduling text below is dated provenance.

> **Boundary of 2026-10-23, amended 2026-12-16:** S1 integrated; S2 approved via #205,
> implemented in #211 and discarded with it (DT-137). R-0025/JW-01 remain open.
> [Approved RAIT schedule](docs/meta/knowledge-base/rait-progress-plan-2026-10-23.md) separates integration/validation blockers
> from Owner-approved parallel S3 packet preparation. S3 runtime remains paused.
> Preserve local, recovery and separate scorecard work.

## Leitura atual (reconciliação de 2026-10-18)

As fases originais abaixo são o plano de origem; o addendum de 2026-09-13 e
C-0003 §4/A-C2-16 determinam a execução atual para infrações. Port/merge de WP
não certifica jornada produtiva. R-0033 integrou prévias RAIT/Portal e fechou PC-0021; R-0025 integrou admissibilidade por #193 e proteção de escopo/replay por #203;
claim/risk/legado e a jornada integral continuam pendentes, com a S2 descartada em 2026-12-16 (DT-137);
R-0020 permanece aberta, R-0022 parada; há contratos, testes e implementações
parciais em R-0023/R-0025…0032 fora de main. Os registros de rodada (`work/rounds/`) e de
fechamento (`record/`) saíram com o DEVAI (ADR-0063) e estão no histórico do git. Consulte a
[fila reconciliada](docs/meta/knowledge-base/backlog.md#reconciliação-em-2026-10-18--fila-de-execução-atual)
antes de abrir ou recriar trabalho. R-0034/35 são planejadas, não executadas.

Phase plan for the DETRAN consolidation (authoritative copy in the orchestrator
handoff plan; Decisions Ledger owner-confirmed 2026-08-23, binding):

- **Phase 0** — monorepo genesis (this scaffold) + senatran-mock port (W0.2) +
  mock adoption-prompt refresh (W0.3). Runs parallel with Phase 1.
- **Phase 1** — stynx platform round: jobs, outbox, notifications, worklist,
  mobile-runtime/offline-sync promotion (E6), gov.br-as-Cognito-IdP runbook.
- **Phase 2** — detran foundation: `backend/app` composition root + shared DDL/RLS
  kit (W2.1), `packages/senatran-adapter` (W2.2), `domains/ops` port (W2.3),
  `packages/ui` (W2.4), blueprint generators in `tools/` (W2.5).
- **Phase 3** — `domains/inf` ports + RAIT backend and `apps/rait/web` + teat app
  re-host + DASHBOARD skeleton.
- **Phase 4** — PORTAL: gov.br federation, `domains/portal`, `apps/portal/web`.
- **Phase 5** — `domains/est` + BOAT (`apps/boat/mobile`, real native layer).
- **Phase 6** — `domains/ch` (pec's 29 domains), infra retirement, parity
  checklists and origin archives. The independently bounded W6.3 consolidated
  Docusaurus capability was advanced on 2026-08-31 under ADR-0011; this does not
  represent completion of the remaining Phase 6 domain or retirement work.

Dependency graph: `P0 → P2 → P3 → P4 → P5 → P6`, with P1 feeding P2/P3 (worklist,
outbox) and P1.5 (mobile) blocking only P5. Gates per phase are law; see
`docs/meta/adr/` and `AGENTS.md`.

## Addendum 2026-09-13 — work packages from the definition round

The phase schedule above is superseded, for the infractions scope, by the work packages of the
build packs in `docs/framework/arch/`: `rait-build-pack.md` (WP-0, WP-A…WP-F, WP-P),
`teat-build-pack.md` (WP-T0…T6), `portal-build-pack.md` (WP-P0…P6), `boat-build-pack.md`
(WP-B0…B5) and `dashboard-build-pack.md` (WP-D0…D5), plus the shared parameter store of
ADR-0021 (WP-A). Entry conditions and open decisions: `docs/meta/knowledge-base/decision-closure-plan.md`
(gate closed by the Owner on 2026-09-13, steering §H).

## Work-package state (R-0018, 2026-09-26)

State of every work package of the five build packs in `docs/framework/arch/`, read from
`docs/meta/agents/orchestra/waves.md` (wave plan and history) and the round closures that were
recorded under `record/proofs/compliance/closures/` until DEVAI was removed (ADR-0063; see git
history). "Merged" means the round's pull requests are merged into `main`; the delivered scope, and
what stayed out, is the one recorded in the build-pack section of each work package. Campaign
C-0002 (R-0017…R-0032) and the round state lived in `work/` (removed with DEVAI; see git history).

| App       | Work packages          | Round               | Merge PRs               | Closure | State                                                    |
| --------- | ---------------------- | ------------------- | ----------------------- | ------- | -------------------------------------------------------- |
| RAIT      | WP-0                   | R-0001 (pre-method) | #28                     | —       | merged                                                   |
| RAIT      | WP-A (parameter store) | R-0004              | #37                     | PC-0002 | merged                                                   |
| RAIT      | WP-A (rest)            | R-0006              | #39, #43                | PC-0004 | merged                                                   |
| RAIT      | WP-B, WP-C             | R-0007              | #69, #94                | PC-0011 | merged                                                   |
| RAIT      | WP-D, WP-E, WP-F       | R-0012              | #79, #81, #85, #90, #92 | PC-0010 | merged                                                   |
| TEAT      | WP-T0                  | R-0001 (pre-method) | #29                     | —       | merged                                                   |
| TEAT      | WP-T1                  | R-0005              | #40, #41, #42, #44      | PC-0003 | merged                                                   |
| TEAT      | WP-T2, WP-T3           | R-0008              | #47, #48, #49, #50, #51 | PC-0005 | merged                                                   |
| TEAT      | WP-T4, WP-T5, WP-T6    | R-0013              | #70, #73, #82, #113     | PC-0013 | merged; WP-T6 as UI and workflow homologation (ADR-0033) |
| PORTAL    | WP-P0…WP-P3            | R-0009              | #54, #56                | PC-0006 | merged                                                   |
| PORTAL    | WP-P4…WP-P6            | R-0014              | #60…#66                 | PC-0007 | merged                                                   |
| BOAT      | WP-B0…WP-B3            | R-0010              | #55, #71                | PC-0008 | merged                                                   |
| BOAT      | WP-B4, WP-B5           | R-0015              | #107, #116              | PC-0014 | merged                                                   |
| DASHBOARD | WP-D0                  | R-0003              | #32                     | PC-0001 | merged                                                   |
| DASHBOARD | WP-D1…WP-D3            | R-0011              | #83, #87                | PC-0009 | merged                                                   |
| DASHBOARD | WP-D4, WP-D5           | R-0016              | #80, #103               | PC-0012 | merged; console screens at level L0                      |
