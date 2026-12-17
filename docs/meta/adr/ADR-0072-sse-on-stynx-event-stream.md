---
id: ADR-0072
title: The four SSE streams run on StynxEventStreamService
type: adr
status: active
date: '2026-12-16'
authority: Architect
supersedes: []
superseded_by: null
---

# ADR-0072: The four SSE streams run on StynxEventStreamService

## Status

Accepted. Scope approved by the Owner on 2026-12-16 with the `stynx-3x` orchestra
(`docs/meta/agents/orchestra/stynx-3x.md`, Q2, WP-S10). The wire changes below apply the Owner
decisions of 2026-09-29 (OD-R22-04, 05, 21, 42, 45, 50, 52 and 55), recorded in
`docs/meta/knowledge-base/open-decisions-rait.md` of the `orchestra/stynx-sse-tenancy` branch and
restated here because that branch is not merged.

## Context

`GET /v1/ops/stream`, `/v1/portal/stream`, `/v1/dashboard/stream` and `/v1/inf/rait/stream` each
carried their own framing, polling loop, replay window and cleanup. `@stynx-nyx/backend` 3.2.0
publishes that mechanism as `StynxEventStreamService`.

## Decision

1. **Framing comes from STYNX.** Each controller keeps its route, policy and pre-open steps, then
   calls `StynxEventStreamService.open` once. Headers, heartbeat, replay, tick serialisation,
   connection limit, payload limit and shutdown belong to the service.
2. **The source stays in detran.** Each stream has a thin `EventStreamSource` over its existing
   queries on `integration.outbox`, with the same SQL role and RLS. It carries the textual
   `created_at` cursor, because a JavaScript `Date` loses the microseconds and would repeat or skip
   rows.
3. **Explicit tenant scope.** Every read reopens the request context with the tenant and actor
   captured when the connection opened. Nothing depends on context inherited by a timer.
4. **RAIT event name and read filter (OD-R22-04, 52).** `event:` is the envelope `type`
   (`rait.case.changed`), as `rait-events-sse-contract.md` §3 specifies, not `case`. An event is
   delivered only when the role can read its aggregate: `clock` uses `inf:rait-case`, `outbox` uses
   `inf:rait-integration`, and an unmapped kind is not delivered.
5. **`integration.health` is its own fact (OD-R22-05, 50).** The freshness cycle writes it in the
   same transaction as the `source.freshness` row that causes it. The stream sends one frame per
   row, so a frame `id` never repeats. This supersedes OD-D54.

## Wire changes

| Case                                           | Before                        | Now                                                               |
| ---------------------------------------------- | ----------------------------- | ----------------------------------------------------------------- |
| `Last-Event-ID` that is not a UUID             | 500                           | 200, treated as unknown: the stream starts at the present         |
| `Last-Event-ID` empty or over 4,096 characters | 200 or 500                    | 400 `SSE_INVALID_LAST_EVENT_ID`                                   |
| Sixth DASHBOARD connection of one user         | 429 with a JSON body          | 429 without a body, with `Retry-After` and `SSE_CONNECTION_LIMIT` |
| Database failure while opening                 | 500                           | 503 `SSE_SOURCE_UNAVAILABLE`                                      |
| First read without `Last-Event-ID`             | on opening                    | on the first tick (1 s)                                           |
| Replay window in TEAT, Portal and RAIT         | measured by the process clock | measured by the database clock                                    |

The codes travel in the `X-Stynx-Error-Code` header.

## Consequences

- `rait-analyst` and `rait-rapporteur` only receive events of cases they can open (OD-R22-53, Owner,
  2026-12-17): the stream source applies the predicate of the HTTP reads
  (`RaitCaseScopeService.purposeSql`) to the case of each event, and the rule of
  `GET /v1/inf/rait/batches` to batches. Session events stay visible to everyone who reads sessions.
  Any other role the same person holds keeps its own access. An event whose case cannot be
  identified is not delivered to these two roles. When a colleague claims a case, the other
  analysts no longer see it, so their queue only changes on the next reload.
- RAIT commands write `type`, `aggregate` and `data` to `integration.outbox` (2026-12-17). Before
  that they wrote no `aggregate`, and the per-kind filter delivered none of their events. The
  payload leaves out `id`, `version`, `occurredAt` and `tenantId` so that the Portal and Dashboard
  projections keep ignoring these rows. Rows written earlier age out of the 24-hour replay window.
  Schedule, impediment and minutes events have no `aggregate.kind` in the contract and stay
  undelivered.
- `?caseId=` and `?sessionId=` on the RAIT stream are still ignored.
- `integration.outbox` is not append-only and `created_at` is assigned before commit, so a
  transaction that commits late can be missed by a live cursor. This predates the change. The STYNX
  outbox migration (WP-S11) is where the source can be replaced.
- The RAIT, Portal and dashboard web clients are unchanged. TEAT web moved from the native
  `EventSource` to `provideStynxEventStream` on 2026-12-17 (R-0022 TASK-0008, OD-R22-57 and 61): the
  stream now goes through `HttpClient` with the bearer token, `X-Tenant-Id` and `X-Request-Id`. The
  `mintWhenAbsent` entry of `GET /v1/ops/stream` (ADR-0067) is no longer needed by TEAT web; it is
  kept until it is removed on its own.
