#!/usr/bin/env bash
# Gate A · run the ORIGINAL scripts/model_gate.py unchanged against the trial GLBs.
# model_gate.py only inspects assets/3d/** (and skips manifest checks under /_trial/),
# so we mirror the trial LODs into their would-be main paths on a THROWAWAY local
# worktree branch, commit, run the gate, record output, then delete the worktree+branch.
# Nothing is pushed. Usage: bash gate_a_mirror.sh   (from _trial/build)
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
TRIAL="$(cd "$HERE/.." && pwd)"
REPO="$(git -C "$TRIAL" rev-parse --show-toplevel)"
BASE="${BASE:-main}"
WT="$(mktemp -d /tmp/gate_a_wt.XXXX)"
BR="tmp/gate-a-mirror-$$"
OUT="$TRIAL/gates/gate_a_model_gate.txt"
cleanup() { git -C "$REPO" worktree remove --force "$WT" >/dev/null 2>&1 || true; git -C "$REPO" branch -D "$BR" >/dev/null 2>&1 || true; }
trap cleanup EXIT
git -C "$REPO" worktree add -q -b "$BR" "$WT" "$BASE"
for L in lod0 lod1 lod2; do
  D="$WT/assets/3d/ecosystem/ag/Child_Tray_B/$L"
  mkdir -p "$D"
  cp "$TRIAL/model/$L/"*.glb "$D/"
  # mirror copy is physically in-repo inside the throwaway branch -> in_repo:true
  jq '.models |= map(.in_repo = true | .status = "GATE_A_MIRROR")' "$TRIAL/model/$L/MODEL_MANIFEST.json" > "$D/MODEL_MANIFEST.json"
done
git -C "$WT" add -A assets/3d/ecosystem/ag/Child_Tray_B
git -C "$WT" -c user.name=gate-a -c user.email=gate-a@local commit -qm "throwaway gate-a mirror (never pushed)"
{
  echo "# Gate A · original scripts/model_gate.py (unmodified, sha256 $(sha256sum "$REPO/scripts/model_gate.py" | cut -c1-64))"
  echo "# base=$BASE ($(git -C "$REPO" rev-parse --short "$BASE"))  head=throwaway mirror commit $(git -C "$WT" rev-parse --short HEAD)"
  echo "# date=$(date -u +%FT%TZ)"
  echo "# mirrored files:"
  git -C "$WT" diff --name-status "$BASE...HEAD" | sed 's/^/#   /'
  echo "\$ python3 scripts/model_gate.py check $BASE HEAD"
} > "$OUT"
set +e
( cd "$WT" && python3 scripts/model_gate.py check "$BASE" HEAD ) >> "$OUT" 2>&1
RC=$?
set -e
echo "EXIT=$RC" >> "$OUT"
cat "$OUT"
exit $RC
