---
id: ADR-0063
title: Remove the DEVAI governance framework from DETRAN
type: adr
status: active
date: '2026-12-16'
authority: Owner
supersedes: []
superseded_by: null
---

# ADR-0063: Remove the DEVAI governance framework from DETRAN

## Status

Accepted by the Owner on 2026-12-16 ("complete removal of DEVAI from detran, as was done in
STYNX").

## Context

DETRAN adopted DEVAI (`@aarusso-nyx/devai`, last pinned at 2.8.0) as its governance provider:
a vendored constitution, role and path authority, DEVAI rounds (`work/rounds/`), compliance
closures and the hash-linked evidence chain (`record/`, `.devai/state/evidence-chain.json`),
the law corpus (`law/`), sensor-driven scorecards and security inventories, and a signed,
attested local release candidate verified by a generated workflow (`verified-local-rc`).

STYNX removed DEVAI completely on 2026-12-15 (STYNX ADR-PROGRAM-0001, decision D7, PR
`stynx-nyx/stynx#432`), keeping its product checks as plain repository scripts. The Owner asked
for the same removal in DETRAN.

## Decision

DEVAI leaves DETRAN completely. Product checks keep running as plain repository scripts.

1. **Removed.** The `@aarusso-nyx/devai` dependency and its registry scopes; `.devai/`,
   `record/`, `work/`, `reports/`, `scratch/`, `law/`, `product/` (DEVAI transcriptions of
   `docs/framework/product/`), `CONSTITUTION.md`, `test-tasks.json`; `tools/devai/`,
   `tools/law/`, the signed local RC (`tools/ci/prepare-local-rc.mjs`,
   `tools/ci/publish-local-rc.mjs`, `.github/workflows/devai-local-rc-verify.yml`); the
   sensor-driven security exports, historical and governed-upgrade compatibility checks and their
   schemas; the scorecard coverage producer (`tests/`); the constitution and binding pages of the
   documentation site; the DEVAI round protocol of the agent orchestra (maestro, worker and
   reviewer templates, task template); and the `.devai/`, constitution and governance files of
   `senatran-mock`.
2. **Moved.** Product invariants from `law/invariants/` to `docs/framework/arch/invariants/`;
   the performance targets from `law/targets/` to `docs/framework/arch/targets/`; the threat
   model record from `law/security/` to `docs/meta/security/`; the Portal and RAIT preview inventories
   that the preview specs read from `work/rounds/R-0033/` to
   `docs/framework/arch/portal-preview-inventory.md` and
   `docs/framework/arch/rait-preview-inventory.md`; the P4-02 method dispositions that the RAIT
   scope e2e spec reads from `work/rounds/R-0025/reports/` to
   `docs/framework/arch/rait-p402-method-dispositions.json`. Other links into removed paths point
   to the last pre-removal commit on GitHub.
3. **Kept as plain checks.** The nine invariant suites run with plain Vitest (`pnpm
test:invariants`, CI job `invariant-suites`) instead of the DEVAI native reporter. The
   compiler-metadata, Portal blueprint and workspace lint configuration tests moved from
   `tools/devai/tests/` to `tools/workspace-config/tests/` (`pnpm test:workspace-config`, part of
   `pnpm check`). `verify:state-index` keeps the ADR index checks and drops the `law/adr` series
   and the round and closure checks. The local backend kernel runner
   (`pnpm ci:backend-kernel:local`) no longer requires the DEVAI attestation environment.
4. **CI.** The `evidence-gate` job and the `verified-local-rc` check are removed; `foundation`
   no longer runs the DEVAI doctor or the security export check; `backend-kernel` always runs the
   complete backend suite.
5. **Roles.** The Owner, Architect, Engineer, Inspector and Auditor roles stay as working
   conventions in `AGENTS.md` and the agent manuals; they no longer derive from constitution
   articles.

## Consequences

- ADR-0028, ADR-0043, ADR-0050, ADR-0051, ADR-0053, ADR-0054, ADR-0057, ADR-0059, ADR-0061 and
  ADR-0062 exist only to operate DEVAI and are revoked by this record. ADR-0011, ADR-0015,
  ADR-0022, ADR-0039, ADR-0044, ADR-0055, ADR-0056 and ADR-0058 stay in force except for their
  DEVAI parts. The former `law/adr` series (LAW-ADR-0001, DEVAI 1.4.5 adoption) is removed.
- Citations of `work/`, `record/`, `law/` or `.devai/` paths in historical ADRs, decision
  ledgers, plans and source comments point to records kept only in git history before this
  change.
- Branch protection must stop requiring `evidence-gate` and `verified-local-rc`; the repository
  ruleset for `devai-local-evidence/*` tags and the existing tags are left for the Owner to
  remove.
- The orchestra keeps its wave history, model ladder, agent profiles and the cross-family
  `tools/orchestra` bridge and worker; how a front is planned and closed is no longer prescribed
  by DEVAI rounds.
