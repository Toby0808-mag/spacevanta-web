#!/usr/bin/env bash
# SpaceVanta 闸门 v3：路径所有权 + L5 不可变 + 受保护前缀 + 各类记录闸。
# 用法：scripts/check_gates.sh <base-ref> [head-ref] [branch-name]
set -u
git(){ command git -c core.quotepath=false "$@"; }   # 中文文件名不被转义成 \346… 形式
BASE="${1:?base ref}"; HEAD="${2:-HEAD}"; BRANCH="${3:-$(git rev-parse --abbrev-ref HEAD)}"
D="$(dirname "$0")"; SAFE="${BRANCH//\//-}"
fail=0; UMODE=0
err(){ echo "FAIL: $*"; fail=1; }
case "$BRANCH" in
  ag-u/*)   ROLE=ag; UMODE=1;;   # 自动跑沙箱：只写 u-runs/、自己的学习记录、申请
  cu-u/*)   ROLE=cu; UMODE=1;;
  ag/*)     ROLE=ag;;           # Antigravity：工程施工总方
  cu/*)     ROLE=cu;;           # Cursor：仅在 TRACK 接管范围内施工
  design/*) ROLE=design;;       # Gemini 设计区的同步
  gov/*)    ROLE=gov;;          # 用户：治理与批准
  *) echo "FAIL: 分支名必须以 ag/ cu/ ag-u/ cu-u/ design/ gov/ 开头（当前：$BRANCH）"; exit 1;;
esac

# Cursor 接管范围：base 上存在 STATUS: HANDOVER 的 TRACK，其 SCOPE: 前缀内的路径才可写
takeover_ok(){ # $1=path
  local t s
  for t in $(git ls-tree -r --name-only "$BASE" -- track/ 2>/dev/null); do
    git show "$BASE:$t" 2>/dev/null | grep -Eq '^STATUS:[[:space:]]*HANDOVER' || continue
    while IFS= read -r s; do
      s="${s#SCOPE:}"; s="${s# }"; [ -n "$s" ] && case "$1" in "$s"*) return 0;; esac
    done < <(git show "$BASE:$t" 2>/dev/null | grep -E '^SCOPE:')
  done
  return 1
}

allowed(){ # $1=path
  local p="$1"
  case "$p" in
    change/CR-*.md) return 0;;
    track/TRACK_*.md) { [ "$ROLE" = ag ] || [ "$ROLE" = cu ]; } && return 0; return 1;;
    requests/*/README.md) [ "$ROLE" = gov ] && return 0; return 1;;
    requests/*/*.request.md) { [ "$ROLE" = ag ] || [ "$ROLE" = cu ]; } && return 0; return 1;;
    requests/*/*.review.md) [ "$ROLE" = design ] && return 0; return 1;;
    requests/*/*.approval.md) [ "$ROLE" = gov ] && return 0; return 1;;
    u-runs/*/*/RESUME_APPROVED_R*.md) [ "$ROLE" = gov ] && return 0; return 1;;
    deferred/*/DEFERRED_APPROVAL.md) [ "$ROLE" = gov ] && return 0; return 1;;
  esac
  if [ "$UMODE" = 1 ]; then
    case "$ROLE" in
      ag) case "$p" in u-runs/ag/*|learning/antigravity/*) return 0;; esac;;
      cu) case "$p" in u-runs/cu/*|learning/cursor/*) return 0;; esac;;
    esac
    return 1
  fi
  case "$ROLE" in
    ag) case "$p" in web/*|assets/3d/*|workers/*|contracts/*|links/*|deferred/*|verify/ag/*|code-checklist/*|learning/antigravity/*|delivery/*) return 0;; esac;;
    cu) case "$p" in verify/cu/*|learning/cursor/*|delivery/*|code-checklist/*) return 0;; esac
        takeover_ok "$p" && return 0;;
    design) case "$p" in design/*|docs/brand/*) return 0;; esac;;
    gov) case "$p" in web/*|workers/*|contracts/*|assets/*|.github/*|.cursor/*|.agent/*|scripts/*|docs/*|AGENTS.md|README.md|.gitignore|.gitattributes|protected-data.json|model-gate.json|web-paths.json|links/*|deferred/*|design/BRAND_TERMS.json|code-checklist/scopes.json) return 0;; esac;;
  esac
  return 1
}

while IFS=$'\t' read -r st f g; do
  [ -z "$st" ] && continue
  [ -n "${g:-}" ] && f="$g"                         # 重命名取新路径
  allowed "$f" || err "$ROLE 无权修改：$f"
  case "$f" in
    design/*/L5/*) case "$st" in A*) ;; *) err "L5 不可变（只能新增）：$st $f";; esac;;
  esac
  if [ "$ROLE" = ag ] || [ "$ROLE" = cu ]; then
    case "$(basename "$f")" in
      L3_*|L4_*|L5_*|ASSET_MAP_*|AGENT_ASSET_REGISTRY*|SMART_MODEL_REGISTRY*|PRESENT_LOG_*|PALETTE*) err "施工方不得触碰设计侧受保护文件：$f";; esac
  fi
done < <(git diff --name-status -M "$BASE...$HEAD")

# hex 提示（默认警告；STRICT_HEX=1 则失败）
if [ "$ROLE" = ag ] || [ "$ROLE" = cu ]; then
  hits=$(git diff -U0 "$BASE...$HEAD" -- 'web/sections/**' 'web/components/**' 'web/blocks/**' 'web/public/**/*.css' ':!web/public/sv-dna/dna.css' \
    | grep -E '^\+[^+]' | grep -Ei '#[0-9a-f]{6}\b|#[0-9a-f]{3}\b' | head -5 || true)
  if [ -n "$hits" ]; then
    echo "WARN: 新增行出现 hex（应改用 var(--svd-*)）："; echo "$hits"
    [ "${STRICT_HEX:-0}" = 1 ] && fail=1
  fi
fi

# 申请 / 可能性请求 / 后端批准 / 受保护源数据
python3 "$D/request_check.py" check "$BASE" "$HEAD" "$BRANCH" || fail=1

# 模型技术闸 A（.glb）与链接登记（worker/模型调用的 LINKED/DEFERRED）
python3 "$D/model_gate.py" check "$BASE" "$HEAD" || fail=1
python3 "$D/links_check.py" check "$BASE" "$HEAD" "$BRANCH" || fail=1
python3 "$D/paths_check.py" check "$BASE" "$HEAD" "$BRANCH" || fail=1

# U 系列：token 限额与空转闸
while IFS= read -r sheet; do
  [ -z "$sheet" ] && continue
  python3 "$D/u_quota.py" check-sheet "$sheet" || fail=1
done < <(git diff --name-only "$BASE...$HEAD" | grep -E '(^|/)U1_.*方向单\.md$' || true)
if [ "$UMODE" = 1 ]; then
  runs=$(git diff --name-only "$BASE...$HEAD" | grep -E '^u-runs/(ag|cu)/[^/]+/R[0-9]+/U1_run_[^/]*\.md$' || true)
  if [ -n "$runs" ]; then
    sheet=$(grep -h -m1 '^SHEET:' $runs | head -1 | sed 's/^SHEET:[[:space:]]*//')
    if [ -z "$sheet" ] || [ ! -f "$sheet" ]; then echo "FAIL: 运行记录缺少有效的 SHEET: 方向单路径"; fail=1
    else python3 "$D/u_quota.py" check-runs "$sheet" $runs || fail=1; fi
  fi
fi
python3 "$D/u_quota.py" round-gate "$BASE" "$HEAD" "$BRANCH" || fail=1

# 施工分支（非沙箱）：学习记录闸 + 交付清单闸（+ 被退回重交付时复跑链路验证）+ 代码清单闸
if { [ "$ROLE" = ag ] || [ "$ROLE" = cu ]; } && [ "$UMODE" = 0 ]; then
  python3 "$D/learning_log.py" check "$ROLE" "$BASE" "$HEAD" "$BRANCH" || fail=1
  python3 "$D/delivery_manifest.py" check "$BASE" "$HEAD" "$BRANCH" || fail=1
  if git show "$HEAD:delivery/$SAFE/MANIFEST.md" 2>/dev/null | grep -Eq '^REDELIVERY:[[:space:]]*yes'; then
    python3 "$D/chain_check.py" check "$BASE" "$HEAD" "$BRANCH" || fail=1
  fi
  python3 "$D/global_scan.py" check "$BASE" "$HEAD" "$BRANCH" || fail=1
  python3 "$D/tools_check.py" check "$BASE" "$HEAD" "$BRANCH" || fail=1
  python3 "$D/code_checklist.py" check "$BASE" "$HEAD" "$BRANCH" || fail=1
  python3 "$D/delivery_final.py" check "$BASE" "$HEAD" "$BRANCH" || fail=1
fi
[ $fail = 0 ] && echo "OK: gates passed ($ROLE)" || exit 1
