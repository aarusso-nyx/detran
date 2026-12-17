---
id: ADR-0066
title: Adopt the TYX brand family, product names and design system
type: adr
status: active
date: '2026-12-16'
authority: Architect
supersedes: []
superseded_by: null
---

# ADR-0066: Adopt the TYX brand family, product names and design system

## Status

Accepted by the Architect on 2026-12-16 at the Owner's request ("absorver o contexto do
projeto TYX e adotar as novas diretrizes, nomes de produtos, design systems, tokens").
The Owner chose, on 2026-12-16, to adopt the **visible brand only** in this step: technical
identifiers (directories, workspace package names, routes, i18n keys, domain codes) are
unchanged until the parallel convergence work (teat, teat-mobile-expo and pecam into detran)
lands.

## Context

`aarusso-nyx/TYX` is the brand and editorial repository of the product family (edition
0.9.0, identity frozen at tag `identidade-2026-12-13`, TYX ADR 0003). It defines the family
mark TYX, seven products in three groups, the product route keys (TYX ADR 0006), the
typography (IBM Plex), the cold and warm palettes, generated design tokens and an Angular
bridge written against `@detran/ui` and STYNX 1.5.3 (`design-system/angular/`). TYX consumes
this repository's documentation; `docs/` here remains the documentation authority
(ADR-0010). Until now detran had no reference to TYX: apps were named after their historical
acronyms (TEAT, RAIT, PEC, BOAT, PORTAL, DASHBOARD) and `@detran/ui` carried its own blue and
yellow theme.

## Decision

1. **Product names.** User-visible product naming follows TYX. First mention writes "TYX"
   plus the product name, accents preserved. Historical acronyms stay valid in manuals,
   integrations, code and legal/technical references.

   | TYX product | Route key | Group                   | Historical name in detran   | detran workspace today                |
   | ----------- | --------- | ----------------------- | --------------------------- | ------------------------------------- |
   | TYX Talão   | `campo`\* | TYX Fiscalização        | TEAT (agent app); TYX Campo | `apps/teat/mobile`†                   |
   | TYX Pauta   | `pauta`   | TYX Fiscalização        | RAIT                        | `apps/rait/web`                       |
   | TYX Clínica | `clinica` | TYX Habilitação         | PEC / PECAM                 | `backend/domains/ch` (no app)         |
   | TYX Portal  | `portal`  | transversal (all three) | Portal do Cidadão           | `apps/portal/web`                     |
   | TYX Central | `central` | transversal (all three) | TEAT retaguarda; DASHBOARD  | `apps/teat/web`, `apps/dashboard/web` |
   | TYX Informe | `informe` | TYX Sinistros           | BOAT                        | `apps/boat/mobile`†                   |
   | TYX Atlas   | `atlas`   | TYX Sinistros           | REAT                        | none                                  |

   Groups organise the portfolio only; they have no mark, licence or app of their own.

   **Owner decisions of 2026-12-16** (after the TYX 0.9.0 kit was cut):
   - `apps/dashboard/web` (Monitoramento) **is TYX Central**, alongside the TEAT staff console.
   - **TYX Campo is renamed TYX Talão.** \*The vendored kit still says "TYX Campo" and keys the
     product `campo` (tokens, `data-app`, TYX ADR 0006 route key); detran keeps that key until
     TYX publishes the rename, and `TYX_PRODUCTS.campo.name` already reads "TYX Talão".
   - **The TEAT field app is split into TYX Talão and TYX Informe.** †Today the production
     field app is `teat-mobile-expo` ([ADR-0068](ADR-0068-tyx-campo-expo-field-app.md)), and
     the homologation build `apps/teat/mobile` mounts the BOAT extension (`apps/boat/mobile`);
     the split belongs to the convergence work.

2. **Design system as a vendored, pinned dependency.** `@detran/ui` vendors the generated
   TYX tokens, base styles, Angular bridge (CSS and `TyxScopeDirective`, `tyx-grid`,
   `tyx-field`, `tyx-filters`, `tyx-notice`, `tyx-confirm`, `tyx-app-switcher`) and the IBM
   Plex fonts (SIL OFL 1.1, as WOFF2) from TYX `42d5066`, under `packages/ui/styles/tyx/` and
   `packages/ui/src/lib/tyx/`. TYX owns those values; detran never edits the generated files
   and refreshes them only from a TYX build (procedure in `packages/ui/styles/tyx/README.md`).
   `@detran/ui/styles` imports them, and they stay inert until a host opts in with the `.tyx`
   scope, so the legacy DETRAN look and `DETRAN_THEME_TOKENS` keep working unchanged.
   `TYX_PRODUCTS` projects the table above from the vendored kit for code that needs names.

3. **Per-app opt-in scope.** Each frontend root carries the scope of its product:
   `pauta` (RAIT shell, theme bound to the existing theme signal), `central` (TEAT web and
   the monitoring console, both titled "TYX Central"), `campo` (TEAT mobile, titled "TYX Talão") and `portal` (citizen shell). Titles and
   brand labels of internal consoles use the TYX names. **The citizen Portal keeps the agency
   identity** (TYX rule: in citizen service the agency identity prevails); the bridge renders
   its header with the agency colours (`--tyx-org-*`) and the visible name stays the tenant's.

4. **Product boundaries recorded, not yet enforced.** TYX Talão and TYX Informe are distinct
   mobile apps with separate licensing (Talão offers no crash registration). Splitting the
   TEAT field app into the two belongs to the convergence work; this ADR records the target only.

## Consequences

- No route, package, directory, i18n key, database object or API contract changes. A later
  rename of technical identifiers needs its own decision and should follow the route keys of
  TYX ADR 0006 (`https://<cliente>.tyx.app.br/<produto>`).
- The bridge depends on STYNX internals (`stynx-pagination nav span`, `.stynx-table`), which
  are identical in STYNX 1.5.3 and 3.1.0 (ADR-0063); revalidate them on every STYNX upgrade.
- Commercial claims, partner names ("Sistematech TYX", "VTECH TYX") and campaign signatures
  stay out of product UI. TYX publication rules (TYX ADR 0002) are unaffected.
- Reversal: remove the scope attributes from the app roots; the vendored files are inert
  without them.
