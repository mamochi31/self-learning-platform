#!/usr/bin/env bash
set -euo pipefail
ROOT="/home/e_s_d/takt-worktrees/20260813T0605-no-notame-books-nofuairu-wo-sh"
OUT="$ROOT/.takt/runs/20260813-071102-implement-using-only-the-files-ehl05x/reports/build-test-evidence.md"
{
  echo "# Build / test evidence"
  echo
  echo "## Commands run"
  echo
  echo "1. npm install (repo root)"
  echo "2. npm run check-types --prefix apps/web"
  echo "3. npm test --prefix apps/web"
  echo
  echo "## npm install"
  echo
  echo '```'
  set +e
  npm install
  INSTALL_EXIT=$?
  set -e
  echo '```'
  echo
  echo "Exit code: $INSTALL_EXIT"
  echo
  echo "## check-types"
  echo
  echo '```'
  set +e
  npm run check-types --prefix apps/web
  CHECK_EXIT=$?
  set -e
  echo '```'
  echo
  echo "Exit code: $CHECK_EXIT"
  echo
  echo "## test"
  echo
  echo '```'
  set +e
  npm test --prefix apps/web
  TEST_EXIT=$?
  set -e
  echo '```'
  echo
  echo "Exit code: $TEST_EXIT"
} > "$OUT" 2>&1
echo "Wrote $OUT"
echo "install=$INSTALL_EXIT check-types=$CHECK_EXIT test=$TEST_EXIT"
