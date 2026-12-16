# MEMORY.md

Durable, cross-session lessons and non-obvious facts for `senatran`. Keep entries
short; link to the authoritative doc. Newest at the top.

- **DI needs `@Inject(Token)`.** `tsx`/esbuild emits no decorator type metadata, so
  type-based Nest injection silently yields `undefined` (no boot error). Always use
  explicit `@Inject(...)`. → `DESIGN-DECISIONS.md` D-0007.

- **Local Postgres is Postgres.app 18** on `localhost:5432`, trust auth. Both
  `postgres` and `aarusso` roles connect with no password. Dev DB: `senatran`.

- **Contract source** is `~/Downloads/WS Denatran - API-Doc v1.pdf` (117 pages);
  extracted text was mined for the OpenAPI. ~59 GET endpoints, all requiring
  `x-cpf-usuario`; non-2xx = `{returnCode, message}`.

- **Siblings' expectation** (from `pec` ADR-0003 + known-gaps): certificate-based
  auth simulation, driver lookup by CPF / CPF+registro / registroCnh, info tiers,
  and a documented error-scenario matrix. `senatran` fills that dev-only gap.
