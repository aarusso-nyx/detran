# renainf-mock

Specification of a simulator of **RENAINF**, the SERPRO national infraction base, and the place
where that simulator is built. Absorbed into the detran monorepo by
[ADR-0064](../docs/meta/adr/ADR-0064-renainf-simulator-absorption.md).

> **State: specification only.** No simulator code exists yet. Nothing here is a service you can
> start. Passing the future simulator will not replace homologation at SERPRO.

## What is here

| Path                  | Content                                                                                     |
| --------------------- | ------------------------------------------------------------------------------------------- |
| `pacote/`             | The imported package, frozen byte for byte. Start at [`pacote/README.md`](pacote/README.md) |
| `MANIFEST.sha256`     | SHA-256 of each of the 375 files under `pacote/`                                            |
| `fonte-anexos.sha256` | SHA-256 of the 402 source files that are **not** versioned here (see below)                 |
| `DESIGN-DECISIONS.md` | Decisions of this module, starting with the amendment to the package's stack                |
| `AGENTS.md`           | Rules for agents working here, including the exemption rule                                 |

The package is derived from the _Manual RENAINF (Transacional), Usuário DETRAN, versão 11.5.0_
(June 2026). It covers 32 fixed-width transactions (`401`–`437` and `959`) and 6 batch files, with
132 message layouts, 402 return codes, the command pertinence matrix, 129 codec vectors and 1,671
catalogued conformance cases. Its text is in Portuguese, as is the manual's vocabulary.

## What is not here

`pacote/` refers throughout to `fonte/` (the manual PDF, its page text and figures) and `anexos/`
(complementary legislation and manuals). Those two directories are withheld from this public
repository until the Owner confirms the right to publish them (ADR-0064, decision 1). They are
kept privately; `fonte-anexos.sha256` identifies the exact files. The package's rule that _the PDF
prevails over every other file_ still holds: check a transcription against the private copy
before implementing from it.

## Relation to `senatran-mock`

`senatran-mock/` serves 19 RENAINF routes in REST/JSON, ported from a non-official corpus, and
models the administrative process as the issuing agency sees it. This module specifies the
protocol the real base speaks: fixed-width messages, propagation to other states, batch files.
The two coexist until `packages/senatran-adapter` speaks the transactional protocol (ADR-0064,
decision 6).

## Checks

```sh
pnpm verify:renainf-package     # manifest, declared inventory, layout geometry, codec vectors
pnpm verify:renainf-isolation   # nothing under renainf-mock/ depends on code outside it
```

Both run in `pnpm check`. To correct a file under `pacote/`, edit it, regenerate the manifest and
record the correction:

```sh
(cd renainf-mock/pacote && find . -type f | sed 's|^\./||' | LC_ALL=C sort | xargs -d '\n' sha256sum) \
  > renainf-mock/MANIFEST.sha256
```

## What comes next

The package's own work plan, [`pacote/especificacao/11-plano-de-trabalho.md`](pacote/especificacao/11-plano-de-trabalho.md)
(`WP-01`…`WP-12`), read together with `DESIGN-DECISIONS.md`.
