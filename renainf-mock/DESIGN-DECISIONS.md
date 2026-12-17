# DESIGN-DECISIONS — renainf-mock

Decisions of this module. Repository-wide decisions are ADRs under `docs/meta/adr/`. The
package's own decisions about RENAINF behaviour (`D-PROT-…`, `D-LAY-…`, `D-NEG-…`, `D-ARQ-…`)
live in [`pacote/especificacao/05-decisoes-do-mock.md`](pacote/especificacao/05-decisoes-do-mock.md)
and are not repeated here. Entries below are numbered `RM-nnnn`.

## RM-0001 — Frozen import under `pacote/`

**Context.** The package was produced in a local folder without version control. ADR-0065 absorbs
it; ADR-0004 freezes an origin once its port lands.

**Decision.** The package is imported unchanged under `pacote/`: 375 files, pinned one by one in
`MANIFEST.sha256`. The origin's `fonte/` (313 files) and `anexos/` (89 files) are withheld
(ADR-0065, decision 1) and listed in `fonte-anexos.sha256`. The origin's `graft/.cache/` is tool
residue and was not imported.

**Consequence.** Paths inside the package (`dados/layouts-efetivos/…`, `fonte/…`) are relative to
`pacote/`. References to `fonte/` and `anexos/` do not resolve in this repository.

## RM-0002 — Amendment to document 06 (architecture and stack)

**Context.** [`pacote/especificacao/06-arquitetura-e-stack.md`](pacote/especificacao/06-arquitetura-e-stack.md)
fixes PostgreSQL + Node.js + Next.js in a single container and states that the three pieces and
the single container cannot be changed. The monorepo runs NestJS 11 in its existing mock, Angular
22 in its frontends and PostgreSQL as a separate Compose service.

**Decision** (ADR-0065, decision 3). Document 06 is read with these replacements; everything it
says that is not listed here stands.

| Document 06                                                      | In this repository                                                                                         |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| §1 Web / UI / HTTP: Next.js, Route Handlers serve every endpoint | NestJS serves every endpoint of documents 03 and 07                                                        |
| §1 Banco: PostgreSQL inside the same container                   | PostgreSQL 16 or later as its own Compose service                                                          |
| §1 Empacotamento: one OCI image, `docker run`                    | a Compose stack; `docker compose up` with no dependency outside the stack                                  |
| §2 one container, three processes under a supervisor             | three Compose services: `db`, `web`, `operario`; the worker still talks to `web` only through the database |
| §3 `/painel`: Next.js pages                                      | Angular, or deferred to the end of `WP-11`; the control API of document 07 comes first                     |
| §6 Painel (Next.js)                                              | same content and purpose, in Angular                                                                       |
| §1 Runtime: Node.js LTS (22 or later)                            | the monorepo's engine, Node 24                                                                             |

Unchanged and binding: TypeScript `strict`; the pure `nucleo` with no I/O and no import from
outside itself; explicit SQL with versioned migrations and no ORM that hides SQL; Vitest; the
prohibition of external services, of the real clock in business rules and of state that does not
survive a restart; port 8080; `GET /saude`; cold start under 60 seconds; the data model and its
invariants; the single clock function; the quality bar of §7.

**Consequence.** `WP-01` is delivered as a Compose stack. The acceptance criterion "in a single
container" of document 01 reads "in a single Compose stack, from an empty database".

## RM-0003 — Not a workspace member yet

**Decision.** `renainf-mock/` has no `package.json` and is not listed in `pnpm-workspace.yaml`
until `WP-01` gives it dependencies. Its two gates are root scripts under `tools/renainf/`.

**Why.** A member without dependencies adds nothing but a lockfile entry.
