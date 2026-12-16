# Security

Engineering specifications and assessments of security controls. Source inventories,
native measurements and legal decisions have separate scopes; none substitutes for
the others.

- [Threat model](threat-model.md) — trust boundaries, existing controls and gaps.

The DEVAI-era security registers (historical compatibility, C5–C8 continuation,
post-PR214 verification, authorization and personal-data crosswalks) were removed with
DEVAI ([ADR-0063](../adr/ADR-0063-remove-devai.md)); they remain in git history. The
RBAC, error-semantics and other invariant suites still run as `pnpm test:invariants`.

## LGPD

- [`lgpd-rait.md`](lgpd-rait.md) — RAIT domain: legal-basis, sensitive-data, retention and
  data-sharing engineering projection from the canonical in-repository knowledge base
  (requirements only, not yet implemented).
