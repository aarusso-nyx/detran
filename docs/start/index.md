---
title: Start here
sidebar_position: 1
---

# DETRAN — start here

**DETRAN** is the private monorepo consolidating a Brazilian DETRAN software suite:
one unified NestJS modular-monolith backend organised domain-first around the national
traffic systems (`inf`/RENAINF, `est`/RENAEST, `ch`/RENACH, `ops` cross-domain;
`vam`/RENAVAM reserved), frontend apps only under `apps/` (TEAT, BOAT, RAIT, PORTAL,
DASHBOARD), the `senatran-mock` national-API mock and the `senatran-adapter` sole
integration boundary, built on the STYNX 1.5.3 platform substrate (Angular 22,
ADR-0015).

## Status

The implementation backlog of campaign C-0001 is merged into `main`: the work packages of the
RAIT, TEAT, PORTAL, BOAT and DASHBOARD build packs were delivered in rounds R-0001…R-0016, and
campaign C-0002 (consolidation) followed. Work-package state: `BUILD-PLAN.md` (repository root).
The DEVAI governance framework and its round records were removed by
[ADR-0063](../meta/adr/ADR-0063-remove-devai.md); see git history for the removed records.
Binding architecture decisions: the [ADR index](../meta/adr/).
