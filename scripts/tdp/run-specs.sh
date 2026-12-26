#!/usr/bin/env bash
# Runs our own tests: the script tests, the type check, and the specs in specs.txt. Fails when a listed file is gone or tests disappear,
# so an upstream sync cannot quietly drop them.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
min_tests=861 # raise it when tests are added; lowering it needs a reason in the commit

specs=()
while IFS= read -r f || [ -n "$f" ]; do
  case "$f" in '' | '#'*) continue ;; esac
  [ -f "$f" ] || { echo "FAIL: $f is listed in scripts/tdp/specs.txt but does not exist"; exit 1; }
  specs+=("$f")
done < scripts/tdp/specs.txt

node --test scripts/tdp/*.test.mjs scripts/tdp/icons/*.test.mjs

npm run -s test:types

out=$(mktemp)
trap 'rm -f "$out"' EXIT
npx jest --ci --coverage=false --maxWorkers=4 --reporters=default --json --outputFile="$out" --runTestsByPath "${specs[@]}"
node -e '
  const r = JSON.parse(require("fs").readFileSync(process.argv[1]));
  const [min, files] = process.argv.slice(2).map(Number);
  console.log(`specs: ${r.numPassedTests} tests passed in ${r.numPassedTestSuites} of ${files} files`);
  if (r.numPassedTestSuites !== files || r.numPassedTests < min) {
    console.log(`FAIL: expected ${files} files and at least ${min} passing tests`);
    process.exit(1);
  }' "$out" "$min_tests" "${#specs[@]}"
