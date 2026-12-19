#!/usr/bin/env bash
# Run all versioned Node tests under tests/. No dependencies, no network.
# Prints PASS / FAIL / SKIP per test file and exits non-zero if any test fails.
set -u

cd "$(dirname "$0")/.."
NODE_BIN="${NODE:-node}"
shopt -s nullglob
# Tests are discovered via this glob; test_decision_eval_flow.mjs is included like the rest.
tests=(tests/test_*.mjs)
if [ ${#tests[@]} -eq 0 ]; then
  echo "no tests/test_*.mjs files found" >&2
  exit 1
fi

pass=0
fail=0
skipped=0
failed_files=()

for t in "${tests[@]}"; do
  out="$("$NODE_BIN" "$t" 2>&1)"
  rc=$?
  if [ $rc -eq 0 ] && printf '%s\n' "$out" | grep -q '^SKIP:'; then
    printf 'SKIP %s — %s\n' "$t" "$(printf '%s\n' "$out" | grep '^SKIP:' | head -1 | sed 's/^SKIP: //')"
    skipped=$((skipped + 1))
  elif [ $rc -eq 0 ]; then
    printf 'PASS %s\n' "$t"
    pass=$((pass + 1))
  else
    printf 'FAIL %s (exit %s)\n' "$t" "$rc"
    printf '%s\n' "$out" | sed 's/^/    /'
    fail=$((fail + 1))
    failed_files+=("$t")
  fi
done

printf '\n%d passed, %d failed, %d skipped\n' "$pass" "$fail" "$skipped"
if [ $fail -gt 0 ]; then
  printf 'failed: %s\n' "${failed_files[*]}" >&2
  exit 1
fi
exit 0
