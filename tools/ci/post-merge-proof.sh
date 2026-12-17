#!/usr/bin/env bash
# Decides whether a commit pushed to main was already tested by its pull request (ADR-0074).
# Prints "tested=true" only when a merged PR produced this commit, the PR head has the same git
# tree, and the CI run of that head finished with success in every job. Any doubt, including an API
# error, prints "tested=false", and the caller runs the full suite.
# usage: post-merge-proof.sh <owner/repo> <commit> [attempts]
set -uo pipefail

repo=$1
commit=$2
attempts=${3:-6}

full_suite() {
  echo "post-merge proof: $1; the full suite runs" >&2
  echo 'tested=false'
  exit 0
}

head=$(gh api "repos/$repo/commits/$commit/pulls" \
  --jq "[.[] | select(.merged_at != null and .base.ref == \"main\" and .merge_commit_sha == \"$commit\")][0].head.sha // \"\"") ||
  full_suite 'could not read the pull request'
[[ $head =~ ^[0-9a-f]{40}$ ]] || full_suite 'no merged pull request produced this commit'

tree_main=$(gh api "repos/$repo/git/commits/$commit" --jq .tree.sha) || full_suite 'could not read the merged tree'
tree_head=$(gh api "repos/$repo/git/commits/$head" --jq .tree.sha) || full_suite 'could not read the tested tree'
[[ $tree_main =~ ^[0-9a-f]{40}$ && $tree_main == "$tree_head" ]] || full_suite 'the merged tree differs from the tested one'

# The PR run can still be closing when the merge lands, so wait up to about a minute.
for ((i = 1; i <= attempts; i++)); do
  green=$(gh api "repos/$repo/actions/runs?head_sha=$head&event=pull_request&per_page=100" \
    --jq '[.workflow_runs[] | select(.path == ".github/workflows/ci.yml")] | sort_by(.run_number) | last | select(.conclusion == "success") | .id') ||
    full_suite 'could not read the pull request run'
  if [[ $green =~ ^[0-9]+$ ]]; then
    echo "post-merge proof: tree $tree_main was tested at $head in run $green" >&2
    echo 'tested=true'
    exit 0
  fi
  ((i < attempts)) && sleep 10
done
full_suite 'the latest pull request run is not successful'
