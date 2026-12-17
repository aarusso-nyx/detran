---
id: ADR-0067
title: STYNX 3.1.0 adoption (1.5.3 to 3.x)
type: adr
status: active
date: '2026-12-15'
authority: Architect
supersedes: []
superseded_by: null
---

# ADR-0067: STYNX 3.1.0 adoption

## Status

Accepted under the Owner decisions of 2026-12-15 for the STYNX 3.x consumer
program (STYNX `ADR-PROGRAM-0001`): consumers are supported on 3.x only, with
no 1.6.x line (D1); DETRAN adopts first and its open upstream asks #317, #318,
#319 and #320 are re-baselined on 3.x (D2, D3); the next STYNX release is 3.1.0
(D6). This record amends the pin of ADR-0015 and ADR-0039. It does not
authorize publication, integration into `main`, a CI workflow change or a
change of any HTTP contract. The amendment of 2026-12-16 below closes items 1
and 2 inside the same adoption, at the Owner's request to adopt STYNX >= 3.1.0.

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
   `detran_app_login`. Non-local profiles already require distinct owner, app
   and reader principals. **Closed 2026-12-16:** see the amendment.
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
   is an Owner/Architect decision that this record does not make. **Closed
   2026-12-16:** STYNX 3.1.0 added `requestId.mintWhenAbsent` for exactly this
   case; see the amendment.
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

## Amendment 2026-12-16: items 1 and 2 closed, public readiness

The Owner asked on 2026-12-16 to adopt STYNX >= 3.1.0 in this repository. The
pin stays at exactly `3.1.0`: the `v3.1.0` tag exists on `stynx-nyx/stynx`
(2026-12-15), while 3.2.0 is versioned on `main` but not yet tagged and only
changes tooling (`@stynx-nyx/cli`, `@stynx-nyx/migration-linter`); its runtime
packages are dependency-only bumps. Moving to 3.2.0 later is a pin change with
no code impact.

1. **Non-owner app login for tests and CI.**
   `backend/database/tests/ensure-app-login.sh` creates, idempotently, the
   disposable login `detran_app_login` (`LOGIN NOSUPERUSER NOBYPASSRLS
NOINHERIT`, member of `role_app_backend`; overridable through
   `DETRAN_APP_LOGIN` and `DETRAN_APP_LOGIN_PASSWORD`). `role_app_backend`
   itself stays `NOLOGIN`, as the `apply.sh` role preflight requires. The CI
   `invariant-producers` job runs it after the DDL, `run-backend-kernel.sh`
   runs it after the reset, and every app and reader URL in `ci.yml`,
   `run-backend-kernel.sh` and `run-backend-kernel-local.mjs` now logs in as
   that login with `options=-c role=role_app_backend`. The guard in
   `prepare-rait-priority-upgraded-legacy.mjs` now requires app and reader URLs
   to log in as a principal other than the owner, still with exactly the
   `role_app_backend` option. Existing tests that assert `current_user =
role_app_backend` hold unchanged.
2. **Server-minted request ids on three routes.** `detranRequestIdOptions()`
   feeds `StynxCoreModule.forRoot({ requestId })` in `AppModule`. The server
   mints a UUIDv7 (`requestIdServerMinted: true`) only when the header is
   absent on:
   - `POST /v1/ch/transmissions/callbacks/renach` and
     `POST /v1/ch/transmissions/callbacks/toxicology` (external RENACH/PEC
     webhooks, authenticated by `RenachWebhookGuard`);
   - `GET /v1/ops/stream` (TEAT web, native `EventSource`).

   A malformed header is still rejected there. Every other route keeps SM-15.
   The portal, RAIT and dashboard SSE readers use the STYNX `HttpClient` and
   send the header. The in-repo mobile apps bootstrap through
   `provideDetranAuthenticatedApp`, which calls `provideStynxDefaults` and so
   registers `requestIdInterceptor`. `POST /v1/ch/integrations/sefaz/payment/validate`
   is called by DETRAN clients, not by SEFAZ, and stays strict. The separate
   `teat-mobile-expo` client must send the header when it targets this backend.

3. **Public readiness without causes.** STYNX 3.1.0 makes `/healthz` and
   `/readyz` public under the global `StynxAuthGuard` (stynx#429).
   `detranHealthOptions()` sets `readinessDetails: 'omit'` outside the
   `local-sandbox` and `test` profiles, so a failing public `/readyz` answers
   only `{ status: 'error' }`.

## Amendment 2026-12-16: integration after the DEVAI removal

This record was drafted as ADR-0063. That number was taken on `main` by
[ADR-0063](ADR-0063-remove-devai.md) (DEVAI removal, #243), and 0064 to 0066 are
in use on open branches, so it is renumbered to ADR-0067 with no change of
decision. The DEVAI removal revoked ADR-0062 and deleted its governed-upgrade
verifier and the security export checks. The dependency transition therefore
needs no governed-upgrade map, and the security review of the changed
composition root is recorded in the
[threat model](../security/threat-model.md). The CI job named
`invariant-producers` above is now `invariant-suites`.

`pnpm-lock.yaml` is now regenerated from the published 3.1.0 packages.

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

- Merge waits for a lockfile regenerated from the published 3.1.0 packages
  and for green required checks.
- STYNX asks #317/#318/#320 (tracker #319) close on DETRAN acceptance on 3.x.
- Outbox, offline-sync and signature adoption on 3.x remain separate work,
  with `codex/detran-r22-adoption-160` as salvage reference only.

## Amendment 2026-12-16: pin 3.2.0 (orchestra `stynx-3x`, WP-S1)

The Owner approved the [`stynx-3x` orchestra](../agents/orchestra/stynx-3x.md) on 2026-12-16,
with 3.2.0 as the target. The pin moves 3.1.0 → 3.2.0 under this record, with no new ADR:
STYNX 3.1.0 → 3.2.0 changes only tooling (`@stynx-nyx/cli`: `stynx api-docs write`,
`stynx public-api-baselines write`, `list-routes` reading `@RequireRoles`/`@RequirePermissions`;
`@stynx-nyx/migration-linter`: quoted identifiers, dated prefixes, exit code 64; stynx#422,
#425–#427). No runtime package changes behaviour, so the decisions above stand unchanged.
Adopting the new tools is WP-S6/S7 of the orchestra.

## Amendment 2026-12-16: public tenancy of the Portal (orchestra `stynx-3x`, WP-S9)

Closes the open part of item 3. `bypassTenancyForPortalPublicRequests`,
`seedPortalPublicRequest`, the Host `AsyncLocalStorage` and the local
opportunistic-authentication code are gone. `AppModule` composes
`StynxTenancyModule.forRoot({ publicTenant })`, and the four public Portal routes carry
`@PublicTenantRoute`. The behaviour follows Owner decisions already taken in R-0022
(OD-S15-01, OD-R22-37/47/49/62/63); no new decision is made here.

1. **The Host alone selects the tenant** of `GET /v1/portal/brand`,
   `GET /v1/portal/services[/{key}]` and `POST /v1/portal/manifestations`. An `X-Tenant-Id`
   equal to the Host tenant is accepted; a different one answers 403
   `PORTAL.SESSION_TENANT_MISMATCH` (`DetranPortalTenantConflictFilter` translates the
   STYNX 400 `TENANCY:CONFLICT:*`). **Deployment effect:** outside the local profiles a
   Host missing from `portal.public_hostname` answers 421 `PORTAL.TENANT_UNRESOLVED` even
   when the request carries `X-Tenant-Id`, which used to be enough. The proxy must forward
   the public Host.
2. **Manifestations.** A verified citizen whose tenant is not the Host tenant gets 403
   instead of an anonymous 201. Missing, invalid or non-`Bearer` credentials are still
   anonymous. In the local profiles the tenant is `LOCAL_TENANT_ID`, so a header naming
   another tenant is also 403.
3. **STYNX now checks the tenant.** A public route of an inactive tenant answers 403
   `TENANT_ACCESS_DENIED`; the bypass did not check it.
4. **Nominal actor** is the fixed UUIDv7 `01a0f0bb-6b7e-74ab-bd54-f1b2761276a2`, because
   STYNX rejects the nil UUID. The audit sink still records it as a null actor (OD-P27).
5. **Rate limit** of a public route is always counted in the Host tenant. The tenant and
   user of the decision are ignored there, because `RateLimitGuard` reads them from an
   unverified JWT when the authentication guard has refused it.

**Superseded in part (2026-12-17).** [ADR-0075](ADR-0075-portal-tenant-from-installation-config.md)
retires `portal.public_hostname`: with one client and one hostname per installation, the Portal
tenant comes from configuration and the Host no longer selects it. Item 1 above describes `main`
until that change is implemented (#268); items 2 to 5 stand.

`BoatVictimPurposeInterceptor` is unchanged. CTG-0003 R-8 would audit the victim read after
the handler, so a read that fails would no longer be audited; that is a separate change.
