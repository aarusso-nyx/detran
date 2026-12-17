# AGENTS.md — rules for agents working in renainf-mock

The root [`AGENTS.md`](../AGENTS.md) applies. These rules add to it.

1. **Exemption rule.** The simulator is built from the SERPRO manual and from `pacote/`, by
   someone who does not look at the systems that will be tested against it. When implementing or
   testing here, do not read `backend/`, `apps/`, `packages/` or `senatran-mock/` for how RENAINF
   "should" behave, and do not copy a contract, schema or test from them. Read
   [`pacote/especificacao/01-brief-e-isencao.md`](pacote/especificacao/01-brief-e-isencao.md)
   first. In this repository the rule is a matter of discipline; `pnpm verify:renainf-isolation`
   checks only the imports and dependencies.
2. **`pacote/` is frozen.** Do not reformat or reword it. A correction is an edit plus a
   regenerated `MANIFEST.sha256` plus a line in `registro/correcoes-do-pacote.md` (create the file
   with the first correction).
3. **Every rule has an origin.** An implemented rule cites a manual item (`TR416-CONS-07`), a
   page, a return code or a decision `D-…`. Where the manual is silent or wrong, write the
   decision down; do not guess.
4. **No leniency.** The simulator does not relax a check to suit a client.
5. **The PDF prevails.** `fonte/` and `anexos/` are not in this repository (ADR-0065). When a
   transcription must be checked against the manual and you have no access to the private copy,
   say so; do not treat the transcription as verified.
6. **Roles.** The package's Leitor, Implementador, Verificador and Revisor are this repository's
   Architect, Engineer, Inspector and Auditor. Whoever writes the tests of a transaction is not
   who implements it.
7. **Identifiers.** `D-…`, `WP-…`, `P-…` and `ERR-…` are local to this module. Outside it, write
   `renainf-mock:D-PROT-05`.
