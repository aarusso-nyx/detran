# DETRAN CI

Source: `.github/workflows/ci.yml`. Runs on every pull request, push to main and manual workflow dispatch, without path filters. Jobs: `invariant-suites` (the nine invariant suites against an isolated database), `foundation` (`pnpm check`, documentation build and audit, whitespace), `backend-kernel` (complete backend unit, integration and e2e suites), `boat-documents-real`, `senatran-mock`, `senatran-mock-tests` and `stack-smoke`. Dependency installation uses the frozen workspace lockfile and PACKAGES_READ_TOKEN. Inspect the failed job and repair the candidate before retrying.
