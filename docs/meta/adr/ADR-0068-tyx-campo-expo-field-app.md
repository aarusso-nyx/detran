---
id: ADR-0068
title: TYX Talão (formerly TYX Campo) stays on the Expo field app; detran serves its contract
type: adr
status: active
date: '2026-12-16'
authority: Owner
supersedes: []
superseded_by: null
---

# ADR-0068: TYX Talão (formerly TYX Campo) stays on the Expo field app; detran serves its contract

## Status

Accepted by the Owner on 2026-12-16 (decision O2 of the convergence plan, ledger entry DT-135 in
[`docs/meta/decisions/teat.md`](../decisions/teat.md)). Architect authored.

Amended 2026-12-16 (Owner): TYX Campo was renamed **TYX Talão**, and the TEAT field app is split
into **TYX Talão** (citation and field enforcement) and **TYX Informe** (crash registration; Talão
offers no crash registration), per the TYX glossary of ADR-0066. The decision below now names TYX
Talão. How the crash flow leaves the Expo app is open question O6 of the convergence plan; until it
is decided, the contract in decision 2 covers the whole app as it is today. The file name keeps
`tyx-campo` so existing links stay valid.

## Context

Two field-app implementations exist for TEAT, now TYX Talão:

- `aarusso-nyx/teat-mobile-expo` — Expo 57 / React Native 0.86, app `0.7.3`, in field use on the
  `detran-teat` staging environment, with OTA served by the backend (`detran-teat` ADR-0010), an
  APK per agency and environment, offline provisioning signed through KMS (`detran-teat`
  D-084…D-087) and an encrypted local store. It calls the `detran-teat` API paths
  (`/v1/offline-sync/*`, `/v1/mobile-bootstrap`, `/v1/mobile-devices/*`,
  `/v1/mobile-device-activations`, `/v1/mobile-device-attestation`, `/v1/normative-catalog/*`,
  `/v1/evidence-custody/*`, `/v1/ait-lifecycle/*`, `/v1/geo/*`, `/v1/external-queries/*`).
- `apps/teat/mobile` in this repository — Angular/Capacitor on `@stynx-nyx/mobile-runtime`,
  delivered by R-0013 as a UI and workflow homologation build with synthetic data and a
  fail-closed production path ([ADR-0033](ADR-0033-teat-ui-workflow-homologation-scope.md)).

The convergence of `detran-teat`, `teat-mobile-expo` and `pecam` into detran
([plan](../convergence-teat-mobile-pecam-plan.md)) has to pick the production field app before
the field wave (W5) can define its backend contract.

## Decision

1. **The Expo app is the TYX Talão production app.** It keeps its repository, build and release
   process (`teat-mobile-expo` `docs/development/RELEASE-PROCESS.md`).
2. **detran's backend serves the app's contract.** W5 delivers the capabilities the app uses
   (mobile bootstrap, device lifecycle and attestation, offline sync, offline provisioning, OTA,
   normative catalog, evidence custody, AIT lifecycle, geo and external queries) under the paths
   the app calls, either as routes with those paths or as a compatibility layer over the
   `/v1/ops/*` and `/v1/inf/*` modules. The contract is proved by a contract test generated from
   the app's client (`src/api/teat-backend-client.ts`), not by hand-written expectations.
3. **detran's rules still apply behind that contract**: RLS on the request path, national bases
   only through `packages/senatran-adapter` (ADR-0002, ADR-0003).
4. **`apps/teat/mobile` does not go to production.** It stays the homologation build of
   ADR-0033; the production-path issues it carried (#108–#112) are re-scoped to the backend
   contract above. Whether to retire it is revisited after the backend convergence.

## Consequences

- The field wave changes server code only; the app needs no rewrite, which removes the largest
  risk of the convergence.
- The backend carries two URL vocabularies for the field capabilities until the app moves to
  detran's paths, if it ever does; the contract test is what keeps them from drifting.
- The app's repository has no CI (its gate is the versioned local test report); changes to the
  contract are coordinated through the contract test in this repository.
- ADR-0033 is partially superseded: its homologation scope stands, its production path does not.
