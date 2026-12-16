# TYX design system — vendored copy

**Source:** `aarusso-nyx/TYX` at `42d5066abeb831d5238ebc84f83f91eb1e9e989e`, edition **0.9.0**,
identity frozen at tag `identidade-2026-12-13` (TYX ADR 0003). Adopted by
[ADR-0066](../../../../docs/meta/adr/ADR-0066-tyx-brand-and-design-system.md).

| File                               | Origin in TYX (`build/design-system/` after `npm run build:design-system`) | Edits                                                                          |
| ---------------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| `tokens.css`                       | `tokens/tokens.css`                                                        | none (generated; never hand-edit)                                              |
| `ui.css`                           | `lib/ui.css`                                                               | `@font-face` URLs point to `./fonts/*.woff2`                                   |
| `bridge.css`                       | `angular/bridge.css`                                                       | none                                                                           |
| `../../src/lib/tyx/tyx-tokens.ts`  | `tokens/tokens.ts`                                                         | none (generated)                                                               |
| `../../src/lib/tyx/tyx-angular.ts` | `angular/tyx-angular.ts`                                                   | imports made relative; `Array.at` replaced (ng-packagr lib target); formatting |
| `fonts/*.woff2`                    | `brand/typography/fonts/*.ttf` (Git LFS)                                   | converted TTF → WOFF2 (fontTools); only the five faces `ui.css` declares       |
| `fonts/LICENSE.txt`                | `assets/fonts/LICENSE.txt`                                                 | none (SIL OFL 1.1 — keep with the fonts)                                       |

The four verbatim files are listed in the root `.prettierignore` so they stay
byte-identical to the TYX build output.

## Refreshing

TYX owns these values. To adopt a new edition: build TYX
(`git lfs pull && npm ci && npm run build:design-system`, Node 24, `rsvg-convert`), run
`node tokens/build.mjs --check` in `build/design-system`, copy the files above, bump the
source SHA/edition here and in ADR-0066, and re-run `pnpm --filter @detran/ui test`.
The bridge relies on STYNX internals (`stynx-pagination nav span`, `.stynx-table`); revalidate
them on every STYNX upgrade (unchanged between 1.5.3 and 3.1.0).
