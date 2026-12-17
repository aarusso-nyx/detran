---
id: ADR-0074
title: A push to main reuses the CI run of its pull request
type: adr
status: active
date: '2026-12-17'
authority: Architect
supersedes: []
superseded_by: null
---

# ADR-0074: A push to main reuses the CI run of its pull request

## Status

Accepted. Approved by the Owner on 2026-12-17.

## Context

`ci.yml` ran every suite on the pull request and again on `main` after the merge, about 25 minutes
each. Branch protection requires the pull request to be up to date with `main`, so the merge
produces the tree that was already tested. The merges of #261, #263 and #265 confirm it: the tree on
`main` is identical to the tree of the pull request head.

## Decision

1. **Proof first.** On a push to `main`, the `post-merge` job runs `tools/ci/post-merge-proof.sh`.
   It answers `tested=true` only when a merged pull request produced the commit, the head of that
   pull request has the same git tree, and the latest CI run of that head finished with success in
   every job, `backend-kernel` included.
2. **Doubt runs everything.** Any other case runs the full suite on `main`: a different tree, a push
   without a pull request, a cancelled or unfinished run, or an API error.
3. **Pull requests do not change.** Outside a push, the suites never depend on the proof.
4. **Caches.** After a positive proof, `post-merge-cache` renews the dependency and image caches of
   `main`, because pull requests can restore only their own caches and those of `main`.

## Consequences

- A merge of a green pull request costs one short job on `main` instead of a second full run.
- A failure that depends on time or on an external service no longer shows up in a second run right
  after the merge. `workflow_dispatch` still runs the full suite on demand.
- On `main`, the suite jobs of a proven commit appear as skipped. The evidence is the pull request
  run named in the log of the `post-merge` job.
