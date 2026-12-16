# Invariants

This catalog contains active source invariants transcribed from approved contracts. ADR-0056
adds the shared guard (`INV-RBAC-001`) and error-helper (`INV-API-001`) obligations. Each
`INV-*.json` file is canonical and `VERSION` records the catalog version.

The nine complete invariant suites run with `pnpm test:invariants` (configs in
`tools/security/invariants/`) and in the `invariant-suites` CI job. The 729 policy cases overlap
DASH/RBAC and are not additional distinct tests.

These records moved here from `law/invariants/` when DEVAI was removed
([ADR-0063](../../../meta/adr/ADR-0063-remove-devai.md)).
