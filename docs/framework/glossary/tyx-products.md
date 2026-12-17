# TYX products

**Decision:** [ADR-0066](../../meta/adr/ADR-0066-tyx-brand-and-design-system.md). **Source:**
`aarusso-nyx/TYX` `brand/naming.md` and `catalog/` (edition 0.9.0).

TYX (pronounced "tíks") is the family mark of the applications for DETRANs. On first mention
write TYX followed by the product name, with capital initial and accents preserved. Historical
acronyms remain valid in manuals, integrations, code and legal references.

| Product     | Function                                                        | Historical name                      | Route key |
| ----------- | --------------------------------------------------------------- | ------------------------------------ | --------- |
| TYX Talão   | Electronic citation book and field enforcement (mobile)         | TEAT (agent app); formerly TYX Campo | `campo`   |
| TYX Pauta   | Processing and judgement of defences and appeals                | RAIT                                 | `pauta`   |
| TYX Clínica | Driver electronic record in the accredited clinic network       | PEC / PECAM                          | `clinica` |
| TYX Portal  | The agency's digital services for citizens, in all three groups | Portal do Cidadão                    | `portal`  |
| TYX Central | Shared operational environment of the family, incl. monitoring  | TEAT retaguarda; DASHBOARD           | `central` |
| TYX Informe | Mobile crash (sinistro) registration for RENAEST                | BOAT                                 | `informe` |
| TYX Atlas   | Crash-statistics portal aligned with RENAEST, decision support  | REAT                                 | `atlas`   |

| Group            | Specific products      | Transversal products    |
| ---------------- | ---------------------- | ----------------------- |
| TYX Fiscalização | TYX Talão, TYX Pauta   | TYX Central, TYX Portal |
| TYX Sinistros    | TYX Informe, TYX Atlas | TYX Central, TYX Portal |
| TYX Habilitação  | TYX Clínica            | TYX Central, TYX Portal |

Rules that affect product UI:

- Groups organise the portfolio; they have no mark, logo, pictogram or licence.
- TYX Talão and TYX Informe are distinct mobile apps (the TEAT field app splits into the two);
  Talão offers no crash registration.
- TYX Campo was renamed TYX Talão by the Owner on 2026-12-16; the TYX kit 0.9.0 and its route
  key `campo` predate the rename.
- In citizen service the agency's identity prevails over the TYX mark.
- "Sistematech TYX" and "VTECH TYX" are partner commercial names, never product names.
- The campaign signature ("O trânsito já dá trabalho.") never joins the logo or product UI.
