# AGENTS.md — Instructions for agents (SENATRAN mock)

Terser parallel of `CLAUDE.md`. Same substance; keep both in sync. Either is
authoritative.

## Project

`senatran` is a **dev-only mock** of SENATRAN/DENATRAN APIs, a deterministic
integration target for sibling repos `pec` and `teat`. Not production. Never real
data. **Two surfaces, one convention** (`/v1`, `x-cpf-usuario` auth,
`{ returnCode, message }` errors, Portuguese camelCase):

1. **Read — WSDenatran** (57 GET): veículos/condutores/infrações/indicadores →
   `docs/framework/contracts/openapi.yaml`.
2. **Transactional — RENACH/RENAINF** (30): exam + infraction workflows, stateful
   (state machine, idempotency, audit), ported into WSDenatran conventions (D-0009)
   → `openapi-transactional.yaml` + `canonical-mapping.md`.

## Read first

`README.md` → `CONTEXT.md` → `BUILD-PLAN.md` →
`docs/framework/contracts/openapi.yaml` → `DESIGN-DECISIONS.md`.

## Discipline

- Propose before producing; execute the approved plan.
- Contract (`openapi.yaml`) is the reference signal; it wins over code/DB on drift.
- Thin controllers: a service issues ONE query against a prepared `contract.*`
  view. No business logic in TypeScript.
- Every non-2xx body is `{ returnCode, message }` with WSDenatran status semantics.
- Deterministic seeds; documented magic-key fixtures for error scenarios.
- `pnpm check` + tier tests before declaring done.

## Stack (locked)

TS6 strict + ESM · NestJS 11 · Postgres SQL-first (`database/ddl/*.sql`) · plain
`pg` · Vitest tiered · pnpm 9 · Node 24.

## Gotchas

- DI: always `@Inject(Token)` — `tsx`/esbuild emits no decorator metadata
  (D-0007). ESM specifiers end in `.js`. API names Portuguese; governance docs
  English.

## Do not

- Point at real SENATRAN/personal data. Add logic to thin controllers. Edit
  `docs/framework/schemas/` without a reviewed contract change. Add deps
  unproposed. Mutate a DB without confirming the target.

## Hard-fails (non-negotiable)

- Weakening the `x-cpf-usuario` auth guard or the `{ returnCode, message }` error
  envelope (either surface) to pass a test.
- Business logic added to a **read** (WSDenatran) controller/service beyond a
  single view read.
- A **transactional** (RENACH/RENAINF) write that mutates state without enforcing
  the state machine, without idempotency, or without writing an `audit.evento`
  (INV-RENACH/RENAINF/IDEMP).
- Pointing any config at real SENATRAN endpoints or real personal data.
- Editing `docs/framework/schemas/` without a reviewed contract change.
- Non-parameterized SQL built from request input.
