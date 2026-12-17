---
id: ADR-0070
title: Postgres date columns reach the API as civil date text
type: adr
status: active
date: '2026-12-16'
authority: Architect
supersedes: []
superseded_by: null
---

# ADR-0070: Postgres `date` columns reach the API as civil date text

## Status

Accepted as an engineering decision under the Owner-approved `stynx-3x` orchestra (WP-S8). It takes
effect when its pull request is merged.

## Context

The contracts declare `format: date` for deadlines, validities and birth dates. The `pg` driver turns
a `date` column into a JavaScript `Date` at the process's local midnight, and JSON serializes it as an
instant. With the API in UTC, `due_on` left as `2026-12-28T00:00:00.000Z` and a browser in -03:00 or
-04:00 showed 27/12/2026, one day before the legal deadline. 133 of the 135 contracted fields that
held a value were wrong ([measurement](../stynx-3x/civil-dates-api.md)).

Inside the backend, guards that compare a `date` column with `YYYY-MM-DD` text were comparing it with
a `Date`, which is never true or never false, so some rules did not act.

## Decision

1. `AppModule.forRoot()` installs a `pg` type parser that delivers `date` and `date[]` as
   `YYYY-MM-DD` text (`backend/app/src/pg-civil-date.ts`). `timestamptz` and `timestamp` are unchanged.
2. The parser is process-wide. STYNX creates the pools and has no option for type parsers.
3. RAIT and infraction code that needs "today" (deadlines, sweeps, duty schedules, mandates, session
   notice) uses the civil date in the tenant's timezone (`rait-deadline-engine.md` §5).
   TEAT does the same for breathalyzer and speed-meter validity and for the AIT reprint window
   (Owner decision DT-136).
4. The canonical form hashed into a mobile package manifest keeps dates as midnight-UTC instants. The
   `manifest_hash` of published packages stays valid, and the content sent to devices is unchanged.

## Consequences

- A client that expected an instant in a `format: date` field now receives what the contract says.
- Guards that were dormant now act; they are listed in the measurement document.
- RENACH submissions carry birth date and validity as dates, the form the adapter tests use.
- A process that opens its own `pg` pool without `AppModule` still gets `Date`.

## Alternatives rejected

- **Cast each query to text.** There are 100+ date columns and generated repositories; a new query
  would bring the defect back.
- **Correct the date in the apps.** The client cannot tell a civil date from an instant.
