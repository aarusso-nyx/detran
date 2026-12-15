---
id: ADR-0063
title: STYNX 3.1.0 adoption (1.5.3 to 3.x)
type: adr
status: active
date: '2026-12-15'
authority: Architect
supersedes: []
superseded_by: null
---

# ADR-0063: STYNX 3.1.0 adoption

## Status

Accepted under the Owner decisions of 2026-12-15 for the STYNX 3.x consumer
program (STYNX `ADR-PROGRAM-0001`): consumers are supported on 3.x only, with
no 1.6.x line (D1); DETRAN adopts first and its open upstream asks #317, #318,
#319 and #320 are re-baselined on 3.x (D2, D3); the next STYNX release is 3.1.0
(D6). This record amends the pin of ADR-0015 and ADR-0039. It does not
authorize publication, integration into `main`, a CI workflow change or a
change of any HTTP contract.

## Decision

Pin every `@stynx-nyx/*` dependency to exactly `3.1.0` through the single source
`tools/stynx-version.json`, as ADR-0039 did for 1.5.3. The blueprint-owned
manifests follow the generator. The scoped `@stynx-nyx/pdf@…>handlebars`
security override moves with the pin. `@stynx-nyx/audit` leaves
`@detran/app`: no source imports it. `@stynx-nyx/signature` stays, because
`@stynx-nyx/pdf` 3.x declares it as a required peer.

`pnpm-lock.yaml` is regenerated only from the published 3.1.0 packages. Until
then the candidate was validated against locally packed 3.1.0 tarballs; the
committed manifests never reference them.

### Changes 3.x requires of DETRAN

1. **Application SQL role (STYNX 1.5.7+, ADR-OUTBOX-0003 D1).** Before its first
   app-role transaction, `@stynx-nyx/data` proves that the app pool's
   `current_user` is the configured role, that the role is neither superuser
   nor `BYPASSRLS`, and that a different `session_user` behind `SET ROLE` is
   neither. `detranDataOptions()` sets `appRoleName` to `role_app_backend`
   (DDL 01), overridable by `STYNX_APP_ROLE_NAME`. Consequence: an app or
   reader URL that logs in as `postgres` and sets `role=role_app_backend` is
   refused at startup. Today the CI backend jobs (`.github/workflows/ci.yml`
   backend env, `tools/ci/run-backend-kernel.sh`) and the
   `prepare-rait-priority-upgraded-legacy.mjs` guard, which requires the app
   URL to use the owner's user name, do exactly that. They need a non-owner
   login role that is a member of `role_app_backend`, such as
   `detran_app_login`. That change touches a workflow and a test guard, so it
   is a separate Owner-authorized change. Non-local profiles already require
   distinct owner, app and reader principals.
2. **Mandatory `X-Request-Id` (STYNX 3.0.0 SM-15, D-014).** Every HTTP request
   except a `GET`/`HEAD` liveness or readiness probe must carry a client-minted
   UUIDv7 `X-Request-Id`. Without it the request gets 400
   `{code: VALIDATION, messageKey: REQUEST_ID_INVALID}` before any guard runs.
   STYNX never synthesises one and offers no option to. The Angular apps that
   bootstrap through `provideStynxDefaults` or `provideStynxAngular` get the
   STYNX `requestIdInterceptor`, and their SSE readers use `HttpClient`, so they
   send the header. The HTTP test tiers of `@detran/app` now mint the header
   the same way (`tests/shared/request-id.setup.ts`). **Open:** callers that
   cannot be changed are rejected: external webhooks (RENACH, PEC toxicology,
   SEFAZ), the native `EventSource` of the TEAT web SSE client, and the mobile
   apps' HTTP layers. Whether DETRAN mints an id at its edge for named external
   routes, which deviates from SM-15, or requires the header from every caller
   is an Owner/Architect decision that this record does not make. Production
   rollout is blocked on it.
3. **Tenancy ordering shim removed.** Core initializes one request context
   before guards, and `TenantContextInterceptor` patches that context after
   membership validation in either interceptor order (tenancy-context-1.5
   UPS-TEN-01). The general branch of `patchTenantContextInterceptorOrdering`
   is gone. What remains is a narrow bypass,
   `bypassTenancyForPortalPublicRequests`, for `request.portalPublic`.
   Replacing that bypass with `StynxTenancyModule.forRoot({ publicTenant })` and
   `@PublicTenantRoute` changes observable behaviour, as documented in R-0022
   CTG-0003 (D-03-1…6):
   - The Host alone selects the tenant.
   - A source conflict returns 400 `TENANCY:CONFLICT:*`.
   - The nominal actor must be UUID v4 or v7 (OD-R22-62).
   - The opportunistic manifestation route can no longer fall back to
     anonymous on a tenant mismatch (C-03-18/19).
   - Rate-limit tenant resolution changes (OD-R22-63).

   That work is the CTG-0003 change with its own tests, not a dependency
   update.

4. **Idempotency 409 deferred (OD-T45).** STYNX 3.1.0 offers
   `fingerprintMismatchStatus: 409`. DETRAN keeps the default 422 for now. Nine
   command OpenAPI contracts declare the kernel response as 422
   (`x-kernel: idempotency`, `status: const 422`), five e2e suites assert 422,
   and the catalogue's 409 also expects the DETRAN code
   `TEAT.IDEMPOTENCY_REPLAY`, which a STYNX `ConflictException` does not carry.
   Resolving OD-T45 changes a public contract and stays with Owner and
   Architect.
5. **DDL GUCs unchanged.** `auth.current_tenant()` already reads `app.tenant_id`
   first, and `Database.tx` writes `app.tenant_id`, `app.actor_id`, `app.role`
   and now `app.roles`. The legacy fallbacks (`app.current_tenant`,
   `auth.current_tenant`, `stynx.current_tenant`) are applied DDL history and
   stay. No DETRAN policy depends on a setting that 3.x stopped writing.
6. **ESM-only backend packages.** DETRAN backend packages are already
   `"type": "module"`. Typecheck, build and tests needed no import change.

## Validation (local 3.1.0 candidate tarballs)

The 63 workspace typechecks pass. All 47 backend unit commands, all 31
integration commands (after the `dashboard-monitor` support registry gained the
app-role check), and all 42 `@detran/app` e2e suites (2,105 tests, on PostGIS
16.16 with a non-owner app login and the SENATRAN mock) pass. All six apps
pass lint, test and build. The pin check and the runnable steps of
`pnpm check` were evaluated separately. DEVAI-dependent steps
(`verify:law-corpus`, `devai doctor`, evidence) and the frozen-lockfile install
cannot run until 3.1.0 is published and a registry token is available.

## Consequences

- Merge waits for 3.1.0 publication, a regenerated lockfile, and decisions on
  item 1 (CI app login) and item 2 (`X-Request-Id` for external callers).
- STYNX asks #317/#318/#320 (tracker #319) close on DETRAN acceptance on 3.x.
- Outbox, offline-sync and signature adoption on 3.x remain separate work,
  with `codex/detran-r22-adoption-160` as salvage reference only.
