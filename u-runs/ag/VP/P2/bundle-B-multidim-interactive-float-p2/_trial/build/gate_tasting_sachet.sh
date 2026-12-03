#!/usr/bin/env bash
# Gate A/B for SV_MPROTO_BASE_tasting_sachet.glb (original scripts/model_gate.py on throwaway mirror + Khronos validator)
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
P2_TRIAL="$(cd "$HERE/.." && pwd)"
REPO="$(git -C "$P2_TRIAL" rev-parse --show-toplevel)"
P1_BUILD="$REPO/u-runs/ag/VP/P1/bundle-B-cold2d-realcard-mapping-p1/_trial/build"
GLB="$P2_TRIAL/model/tasting-sachet/SV_MPROTO_BASE_tasting_sachet.glb"
MF="$P2_TRIAL/model/tasting-sachet/MODEL_MANIFEST.json"

# 1. Build + determinism check
node "$HERE/build_tasting_sachet.mjs"
H1="$(sha256sum "$GLB" | cut -d' ' -f1)"
node "$HERE/build_tasting_sachet.mjs" >/dev/null
H2="$(sha256sum "$GLB" | cut -d' ' -f1)"
[ "$H1" = "$H2" ] || { echo "FAIL: nondeterministic build"; exit 1; }
echo "Determinism OK: $H1"

# 2. Gate B: official Khronos glTF-Validator
OUT="$P2_TRIAL/gates/gate_b_tasting_sachet.json" node "$P1_BUILD/gate_b_validate.mjs" "$GLB"

# 3. Gate A: original scripts/model_gate.py on throwaway never-pushed mirror worktree
WT="$(mktemp -d /tmp/gate_a_sachet.XXXX)"
BR="tmp/gate-a-sachet-$$"
OUTA="$P2_TRIAL/gates/gate_a_tasting_sachet.txt"
cleanup() { git -C "$REPO" worktree remove --force "$WT" >/dev/null 2>&1 || true; git -C "$REPO" branch -D "$BR" >/dev/null 2>&1 || true; }
trap cleanup EXIT
git -C "$REPO" worktree add -q -b "$BR" "$WT" main
D="$WT/assets/3d/ecosystem/ag/Child_Tray_B/mproto-base"
cp "$GLB" "$D/"
# Append tasting sachet entry (in_repo:true) into mirror mproto-base/MODEL_MANIFEST.json
jq --slurpfile new "$MF" '.models += ($new[0].models | map(.in_repo = true | .status = "GATE_A_MIRROR")) | .count = (.models | length)' "$D/MODEL_MANIFEST.json" > "$D/MODEL_MANIFEST.json.tmp"
mv "$D/MODEL_MANIFEST.json.tmp" "$D/MODEL_MANIFEST.json"
git -C "$WT" add -A assets/3d/ecosystem/ag/Child_Tray_B/mproto-base
git -C "$WT" -c user.name=gate-a -c user.email=gate-a@local commit -qm "throwaway sachet gate-a mirror"
{
  echo "# Gate A · original scripts/model_gate.py (SV_MPROTO_BASE_tasting_sachet.glb)"
  echo "# date=$(date -u +%FT%TZ)"
  echo "\$ python3 scripts/model_gate.py check main HEAD"
} > "$OUTA"
set +e
( cd "$WT" && python3 scripts/model_gate.py check main HEAD ) >> "$OUTA" 2>&1
RC=$?
set -e
echo "EXIT=$RC" >> "$OUTA"
cat "$OUTA"
exit $RC
