---
id: ADR-0069
title: Idempotency key reuse answers 409 with the domain catalogue code; client errors are not replayed
type: adr
status: active
date: '2026-12-16'
authority: Owner
supersedes: []
superseded_by: null
---

# ADR-0069: Idempotency key reuse answers 409 with the domain catalogue code; client errors are not replayed

## Status

Accepted by the Owner on 2026-12-16, when he approved the `stynx-3x` orchestra
(`docs/meta/agents/orchestra/stynx-3x.md`, decisions Q3 and Q4, accepted as recommended).
Architect authored. Implemented by WP-S4 of that orchestra.

## Context

Every domain error catalogue already specifies `<DOMAIN>.IDEMPOTENCY_REPLAY` with status 409 for a
reused `Idempotency-Key` with a different body (`docs/framework/arch/teat-error-catalog.md`,
`boat-error-catalog.md`, `dashboard-error-catalog.md`, `rait-build-pack.md` §37). The kernel,
`@stynx-nyx/idempotency`, answered 422 with no catalogue `code`, so the command contracts declared
the 422 as the one 4xx without `code.enum` (`x-kernel: idempotency`) and OD-T45 stayed open.

The kernel also persisted and replayed 4xx responses, so a client that corrected its request and
retried under the same key received the old error.

STYNX 3.1.0 (adopted under [ADR-0067](ADR-0067-stynx-3x-adoption.md)) adds
`fingerprintMismatchStatus`, `fingerprintMismatchCode` and `persistClientErrors` to
`@stynx-nyx/idempotency`, with unchanged defaults.

## Decision

1. **409 for key reuse with a different body.** The backend sets `fingerprintMismatchStatus: 409`.
   The error body carries the catalogue code of the route's domain (`<DOMAIN>.IDEMPOTENCY_REPLAY`).
   This closes OD-T45 in favour of the catalogues; the `x-kernel: idempotency` 422 exception leaves
   the command contracts.
2. **Client errors are not replayed.** The backend sets `persistClientErrors: false`: a 4xx response
   is not stored under the key, so a corrected retry with the same key runs. Responses below 400
   are still replayed; 5xx handling is unchanged.

## Consequences

- WP-S4 changes `detranPipelineOptions().idempotency`, the command contracts and schemas under
  `docs/framework/`, the clients in `packages/api-clients` and the contract tests, in one PR.
- `fingerprintMismatchCode` is one value per module configuration. If the code cannot be chosen per
  domain through the STYNX options, WP-S4 maps it per route in the detran exception layer, or asks
  STYNX for a per-route option; it does not fall back to a single cross-domain code without a new
  decision.
- The Portal's handler-level idempotency (`PortalIdempotencyService`, R-0009 A4(a)) is assessed in
  WP-S4 against the same two rules.

## Addendum: implementation (WP-S4, 2026-12-16)

The STYNX options take one `fingerprintMismatchCode` per application, so the code is chosen per route
by `IdempotencyKeyReuseInterceptor` (`backend/app/src/idempotency-key-reuse.interceptor.ts`):

| Routes                                                                                                   | Code on 409                                  |
| -------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| `/v1/inf/rait`, `/v1/inf/infraction`, `/v1/inf/notification`, `/v1/inf/collection`, `/v1/ops/parameters` | `RAIT.IDEMPOTENCY_REPLAY`                    |
| other `/v1/inf` and `/v1/ops`                                                                            | `TEAT.IDEMPOTENCY_REPLAY`                    |
| `/v1/est`                                                                                                | `BOAT.IDEMPOTENCY_REPLAY`                    |
| `/v1/dashboard`                                                                                          | `DASH.IDEMPOTENCY_REPLAY`                    |
| `/v1/portal`                                                                                             | `PORTAL.IDEMPOTENT_KEY_REUSE_DIFFERENT_BODY` |
| `/v1/ch`, `/v1/admin`, `/v1/audit` (PEC)                                                                 | none: no catalogue exists (OD-S4-001)        |

The Portal catalogue names its code differently from the other four; the existing name is kept,
because the Portal web and contracts already use it.

`PortalIdempotencyService` was assessed and stays unchanged. It already follows both rules: a reused key
with a different body answers 409 with the catalogue code, and a 4xx is never recorded, because only the
command records, after it persisted state. The STYNX interceptor does not replace it: the Portal scopes
keys by citizen or by anonymous use, records inside the command transaction, and replays the 502
`PORTAL.DELEGATION_FAILED`, which STYNX would not store.
