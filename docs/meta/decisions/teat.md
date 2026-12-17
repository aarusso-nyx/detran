# TEAT — owner decisions (2026-08-28)

**Source of truth:** canonical in-repository rules
[RN-TEAT-141](../../framework/product/domains/inf/teat/rules/RN-TEAT-141.md) and
[RN-TEAT-127](../../framework/product/domains/inf/teat/rules/RN-TEAT-127.md), workflow
[WF-TEAT-004](../../framework/product/domains/inf/teat/workflows/WF-TEAT-004.md), use case
[UC-TEAT-009](../../framework/product/domains/inf/teat/use-cases/UC-TEAT-009.md), and screen
[IU-TEAT-001](../../framework/product/domains/inf/teat/screens/IU-TEAT-001.md). Directly relevant — TEAT's core was ported into
`backend/domains/inf/{ait,alcohol,measures,normative}`.

## DT-014 — bodycam (`RN-TEAT-141`)

The Portaria Normativa 003/2026-DP/DETRAN/AM requires continuous, uninterruptible body-camera
recording for essentially every agent↔citizen interaction. The Owner deferred this to a **future
wave, out of MVP scope** — full requirement, correlation model (time-window + agent + geolocation
rather than per-act file upload), and the access-regime rule (`RN-TEAT-142`) all wait.

**Kept in scope, cheap and worth doing now:** a persistent recording-status indicator in the field
UI chrome (`IU-TEAT-001` §C) — it doesn't depend on the rest of the bodycam requirement and is
inexpensive to keep.

## DT-015 — guarda monitorada (monitored custody as an alternative to vehicle removal) (`RN-TEAT-127`)

Deferred **out of MVP** — and this goes further than just deferring activation. The Owner
explicitly rejected this corpus's own earlier recommendation of "model the nine-requirement
checklist now, activate later once the national tech solution is homologated." The full modeling
work is deferred too:

- The nine-requirement eligibility checklist (vehicle condition, no tampering indicators, no
  active criminal record, no judicial restriction, licensing history, etc. — several requirements
  depend on national-database connectivity, making this structurally incompatible with
  offline-first decisions).
- The states `GUARDA_MONITORADA` / `VIOLACAO_MONITORAMENTO` in `WF-TEAT-004` — kept in the state
  diagram (not deleted, per the corpus's state-vocabulary convention) but marked out-of-MVP with
  an explicit banner.
- Screens D-02/D-03 in `IU-TEAT-001` — struck through, marked out of scope.
- `UC-TEAT-009` — this use case had fully modeled guarda monitorada as active/reviewed, which
  contradicted the deferral once it landed. Corrected: step 4, step 5a (renamed to "No MVP, único
  caminho"), the alternative flow, and three acceptance criteria are now prefixed
  `[FORA DO MVP — DT-015]`, content preserved rather than deleted.

**Do not build any of the guarda monitorada machinery for MVP** — if you see partially-implemented
scaffolding for it, treat it as pre-decision debt to flag, not something to complete.

## DT-134 — convergence freeze is per module (2026-12-16)

Owner decision for the convergence of `detran-teat`, `teat-mobile-expo` and `pecam` into detran
(plan: [convergence-teat-mobile-pecam-plan.md](../convergence-teat-mobile-pecam-plan.md), O1). Each
origin module freezes on the day its detran port merges; from then on new work on that module
lands in detran only (ADR-0004). Modules not yet ported keep evolving at origin. No origin repo is
archived without the Owner's explicit OK.

## DT-135 — TYX Talão (formerly TYX Campo) stays on the Expo field app (2026-12-16)

Owner decision (plan O2). The field app `teat-mobile-expo` (Expo/React Native, OTA served by the
backend) remains the TYX Talão app (named TYX Campo when decided; renamed by the Owner the same
day, when the field app was also split into TYX Talão and TYX Informe, ADR-0066). The convergence makes detran's backend serve its contract
(`/v1/mobile-*`, offline sync, offline provisioning, OTA) instead of taking `apps/teat/mobile`
(Angular/Capacitor homologation build, ADR-0033) to production. Revisit only after the backend
convergence. Architecture record:
[ADR-0068](../adr/ADR-0068-tyx-campo-expo-field-app.md).

## DT-136 — o dia do TEAT segue o fuso do órgão (2026-12-16)

Owner decision (OD-T74): "o dia do etilômetro, da medição de velocidade e da reimpressão do AIT também
deve seguir o fuso do órgão". A validade do etilômetro e do certificado do medidor e a janela de
reimpressão do AIT comparam o dia civil em `auth.tenants.timezone`, como o RAIT. Registro de
arquitetura: [ADR-0070](../adr/ADR-0070-postgres-date-as-civil-date-text.md).
