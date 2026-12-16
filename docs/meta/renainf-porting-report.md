# RENAINF-MOCK → detran porting report (parity inventory)

Absorption date: 2026-12-16. Decision record: [ADR-0065](adr/ADR-0065-renainf-transactional-mock-corpus.md).
File-level evidence: [renainf-import-manifest.json](knowledge-base/renainf-import-manifest.json).

## Source identity

| Field          | Value                                                                                   |
| -------------- | --------------------------------------------------------------------------------------- |
| Origin         | local folder `stech/renainf-mock` on the operator workstation; never versioned          |
| Files          | 788 (81,755,268 bytes); last content change 2026-12-05, tool cache 2026-12-07           |
| Content digest | `984c524aefad84e60e3cf91518c99fa635adc7c00337ee606887153be11793c8` (see manifest)       |
| Normative base | _Manual RENAINF (Transacional), Usuário DETRAN_ v11.5.0, 2026-06-16, 250 pages (SERPRO) |

## Disposition by area

| Area                            | Files | Imported | Deduplicated | Excluded | Notes                                                            |
| ------------------------------- | ----: | -------: | -----------: | -------: | ---------------------------------------------------------------- |
| `README.md`                     |     1 |        1 |            0 |        0 | package entry point                                              |
| `especificacao/`                |    12 |       12 |            0 |        0 | prescriptive documents 01–12                                     |
| `fonte/` (PDF, pages, chapters) |   313 |      313 |            0 |        0 | 1 PDF, 250 page texts, 19 chapters, 43 figures                   |
| `transacoes/`                   |    32 |       32 |            0 |        0 | TR-401 … TR-959                                                  |
| `arquivos-batch/`               |     6 |        6 |            0 |        0 | PA, CO/CD, CS, MC, BT, IMG                                       |
| `dados/`                        |   313 |      313 |            0 |        0 | 132 literal + 132 effective layouts, 38 chapter JSON, 11 indexes |
| `conformidade/`                 |     4 |        4 |            0 |        0 | 129 vectors; 659, 772 and 240 cases                              |
| `semente/minima/`               |     7 |        7 |            0 |        0 | synthetic seed                                                   |
| `anexos/`                       |    89 |       72 |           17 |        0 | duplicates mapped in `LOCALIZACAO-CANONICA.md`                   |
| `graft/.cache/`                 |    11 |        0 |            0 |       11 | agent-tool cache, not package content                            |
| **Total**                       |   788 |      760 |           17 |       11 |                                                                  |

Every imported file was verified byte-identical to its source (SHA-256). `pnpm docs:kb:check`
re-verifies all 777 kept hashes on every run.

## Content parity against the manual

| Package claim (README)                      | Present in detran | Check                                  |
| ------------------------------------------- | ----------------- | -------------------------------------- |
| 32 transaction chapters                     | 32                | `transacoes/*.md`, `dados/transacoes/` |
| 6 batch-file chapters                       | 6                 | `arquivos-batch/*.md`                  |
| 132 literal layouts / 132 effective layouts | 132 / 132         | `dados/layouts*/`                      |
| 34 layout errata                            | 28 + 6            | `dados/errata-layouts.json`            |
| 10 repeated groups                          | 10                | `dados/grupos-repetidos.json`          |
| 209 dictionary entries                      | 209               | `dados/dicionario.json`                |
| 402 return codes                            | 402               | `dados/codigos-retorno.json`           |
| 25 appendix tables                          | 25                | `dados/tabelas.json`                   |
| 129 codec vectors                           | 129               | `conformidade/vetores-codec.json`      |
| 659 / 772 / 240 conformance cases           | 659 / 772 / 240   | `conformidade/casos-*.json`            |
| 43 figures (39 flow + 4 pertinence)         | 43                | `fonte/figuras/`                       |

## Implementation parity

The origin contains no executable code. Nothing is frozen because nothing was built.

| Work package (doc. 11)              | Origin state | detran state |
| ----------------------------------- | ------------ | ------------ |
| WP-01 skeleton, container, `/saude` | not started  | not started  |
| WP-02 pertinence re-check (2 reads) | not started  | not started  |
| WP-03 codec + tables                | not started  | not started  |
| WP-04 full seed                     | not started  | not started  |
| WP-05 transaction sheets + matrix   | not started  | not started  |
| WP-06 … WP-11 transactions, batch   | not started  | not started  |
| WP-12 conformance and report        | not started  | not started  |

Acceptance criteria of `especificacao/01-brief-e-isencao.md`: 0 of 5 met.

## Relation to what detran already has

| detran artifact                           | Relation to the package                                                                                                                          |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `senatran-mock/domain/renainf`            | REST/JSON approximation from the canonical reference; **not** the SERPRO fixed-width protocol. It must not serve as reference for the simulator. |
| `packages/senatran-adapter` `RenainfPort` | Real mode assumes REST + mTLS. SERPRO needs a fixed-width codec and an asynchronous transport adapter (input to the integration-driver model).   |
| `docs/reference/legal/**`                 | Holds the 17 deduplicated annexes; canonical copy stays there.                                                                                   |

## Open items

1. Decided 2026-12-16 (Owner, option C): the simulator is a separate module inside `senatran-mock`,
   on its NestJS stack, isolated from `domain/renainf` (ADR-0065 §Implementation home).
2. Retire the local origin folder after this PR merges (ADR-0004 freeze); the manifest digest
   identifies the snapshot.
3. The package's own pending items stay open: official Infraction and Issuing-Agency tables
   (P-01, P-02), RENAVAM/RENACH/Batch manuals (P-03…P-05), SERPRO transport and homologation
   (P-06, P-07) and the SERPRO question list (`especificacao/12-lacunas-e-pendencias.md`).
4. `anexos/complementares/renavam/` holds an unofficial copy of the 2019 RENAVAM user manual; it is
   private and never published, but its authorization for use should be confirmed before any
   external distribution.
