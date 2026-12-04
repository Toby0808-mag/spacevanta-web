#!/usr/bin/env bash
# SpaceVanta 闸门 v4.3（v4.3：P3 精密化加固闸、工具调用政策闸；v4.0：Codex 角色 cx/，Cursor 暂停；v4.2：POSS 延伸闸门，申报与实际 diff 双重核对）：路径所有权 + L5 不可变 + 受保护前缀 + 各类记录闸。
# 用法：scripts/check_gates.sh <base-ref> [head-ref] [branch-name]
set -u
git(){ command git -c core.quotepath=false "$@"; }   # 中文文件名不被转义成 \346… 形式
BASE="${1:?base ref}"; HEAD="${2:-HEAD}"; BRANCH="${3:-$(git rev-parse --abbrev-ref HEAD)}"
D="$(dirname "$0")"; SAFE="${BRANCH//\//-}"
fail=0; UMODE=0; EXT=0; P3=0
err(){ echo "FAIL: $*"; fail=1; }
case "$BRANCH" in
  ag-u/*)   ROLE=ag; UMODE=1;;   # 自动跑沙箱：只写 u-runs/、自己的学习记录、申请
  cu-u/*|cu/*) echo "FAIL: Cursor 已暂停（v4.0 不启动），cu/ 与 cu-u/ 分支不接受"; exit 1;;
  ag/*)     ROLE=ag;;           # Antigravity：工程施工总方
  cx-p3/*)  ROLE=cx; P3=1;;     # Codex P3 精密化加固（v4.3，23）：只写 p3/ 补丁，不改原文件、不改 L5
  cx-u/*)   ROLE=cx; UMODE=1;;  # Codex 自动跑（v4.1，22）：只写 u-runs/cx/、学习记录、POSS 申请
  cx/*)     ROLE=cx;;           # Codex：后端施工与安全兜底（v4.0）
  design/*) ROLE=design;;       # Gemini 设计区的同步
  gov/*)    ROLE=gov;;          # 用户：治理与批准
  *) echo "FAIL: 分支名必须以 ag/ ag-u/ cx/ cx-u/ cx-p3/ design/ gov/ 开头（当前：$BRANCH）"; exit 1;;
esac

# v4.2：延伸分支（*poss-<id>）在判定前即置 EXT=1，allowed() 才能按正常施工路径放行草稿
case "$BRANCH" in *poss-*) EXT=1;; esac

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
  if [ "$P3" = 1 ]; then   # P3（23）：只允许补丁目录与本角色记录，原文件一律拒绝
    case "$1" in p3/*|requests/P3/*|u-runs/cx/*|verify/cx/*|learning/codex/*|delivery/cx-p3-*) return 0;; esac
    return 1
  fi
  local p="$1"
  case "$p" in
    change/CR-*.md) return 0;;
    track/TRACK_*.md) { [ "$ROLE" = ag ] || [ "$ROLE" = cx ]; } && return 0; return 1;;
    review/request/*) [ "$ROLE" = ag ] || [ "$ROLE" = cx ] || [ "$ROLE" = design ] || [ "$ROLE" = gov ] && return 0; return 1;;
    review/gemini/*) { [ "$ROLE" = design ] || [ "$ROLE" = gov ]; } && return 0; return 1;;
    review/chatgpt/*) [ "$ROLE" = gov ] && return 0; return 1;;
    review/codex/*) { [ "$ROLE" = cx ] || [ "$ROLE" = gov ]; } && return 0; return 1;;
    requests/*/README.md) [ "$ROLE" = gov ] && return 0; return 1;;
    requests/*/*.deferred.md) { [ "$ROLE" = ag ] || [ "$ROLE" = cx ]; } && return 0; return 1;;
    requests/*/*.request.md) { [ "$ROLE" = ag ] || [ "$ROLE" = cx ]; } && return 0; return 1;;
    requests/*/*.review.md) [ "$ROLE" = design ] && return 0; return 1;;
    requests/*/*.approval.md) [ "$ROLE" = gov ] && return 0; return 1;;
    u-runs/*/*/RESUME_APPROVED_R*.md) [ "$ROLE" = gov ] && return 0; return 1;;
    deferred/*/DEFERRED_APPROVAL.md) [ "$ROLE" = gov ] && return 0; return 1;;
  esac
  if [ "$UMODE" = 1 ] && [ "$EXT" != 1 ]; then
    case "$ROLE" in
      ag) case "$p" in u-runs/ag/*|learning/antigravity/*) return 0;; esac;;
      cx) case "$p" in u-runs/cx/*|learning/codex/*) return 0;; esac;;
    esac
    return 1
  fi
  case "$ROLE" in
    ag) case "$p" in web/*|assets/3d/*|links/*|deferred/*|verify/ag/*|code-checklist/*|learning/antigravity/*|delivery/ag-*|u-runs/ag/*|requests/POSS/*) return 0;; esac;;
    cx) case "$p" in workers/*|contracts/*|links/*|deferred/*|verify/cx/*|learning/codex/*|code-checklist/*|delivery/cx-*|quota/LEDGER_CX.md|requests/BACKEND/*|u-runs/cx/*|requests/POSS/*) return 0;; esac;;
    design) case "$p" in design/*|docs/brand/*) return 0;; esac;;
    gov) case "$p" in review/*|quota/*|web/*|workers/*|contracts/*|assets/*|.github/*|.cursor/*|.agent/*|scripts/*|docs/*|AGENTS.md|README.md|.gitignore|.gitattributes|protected-data.json|model-gate.json|web-paths.json|links/*|deferred/*|design/BRAND_TERMS.json|code-checklist/scopes.json) return 0;; esac;;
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
  if [ "$ROLE" = ag ] || [ "$ROLE" = cx ]; then
    case "$(basename "$f")" in
      L3_*|L4_*|L5_*|ASSET_MAP_*|AGENT_ASSET_REGISTRY*|SMART_MODEL_REGISTRY*|PRESENT_LOG_*|PALETTE*) err "施工方不得触碰设计侧受保护文件：$f";; esac
  fi
done < <(git diff --name-status -M "$BASE...$HEAD")

# hex 提示（默认警告；STRICT_HEX=1 则失败）
if [ "$ROLE" = ag ] || [ "$ROLE" = cx ]; then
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
  runs=$(git diff --name-only "$BASE...$HEAD" | grep -E '^u-runs/(ag|cx)/[^/]+/R[0-9]+/U1_run_[^/]*\.md$' || true)
  if [ -n "$runs" ]; then
    sheet=$(grep -h -m1 '^SHEET:' $runs | head -1 | sed 's/^SHEET:[[:space:]]*//')
    if [ -z "$sheet" ] || [ ! -f "$sheet" ]; then echo "FAIL: 运行记录缺少有效的 SHEET: 方向单路径"; fail=1
    else python3 "$D/u_quota.py" check-runs "$sheet" $runs || fail=1; fi
  fi
fi
python3 "$D/u_quota.py" round-gate "$BASE" "$HEAD" "$BRANCH" || fail=1

# 施工分支（非沙箱）：学习记录闸 + 交付清单闸（+ 被退回重交付时复跑链路验证）+ 代码清单闸
if { [ "$ROLE" = ag ] || [ "$ROLE" = cx ]; } && [ "$UMODE" = 0 ]; then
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
# Codex（v4.0）：改 workers/ 或 contracts/ 必须有本轮沙盒与安全自检
if [ "$ROLE" = cx ]; then
  changed=$(git diff --name-only "$BASE...$HEAD")
  if echo "$changed" | grep -Eq '^(workers|contracts)/'; then
    git ls-tree -r --name-only "$HEAD" -- verify/cx/ | grep -q 'WORKER_SANDBOX_R' || { echo "FAIL: cx 改动 workers/contracts 缺少 verify/cx/WORKER_SANDBOX_R<n>.md"; fail=1; }
    git ls-tree -r --name-only "$HEAD" -- verify/cx/ | grep -q 'SECURITY_SELF_CHECK_R' || { echo "FAIL: cx 改动 workers/contracts 缺少 verify/cx/SECURITY_SELF_CHECK_R<n>.md"; fail=1; }
  fi
fi

# 自动跑 POSS 延伸闸门（v4.2，22 v1.1 §3–4）：poss-<id> 分支只能跑 EASY 的延伸
if echo "$BRANCH" | grep -q 'poss-'; then
  EXT=1   # 延伸分支：允许写入本角色的正常施工路径（草稿），但不得合入（22 §2、§6）
  pid=$(echo "$BRANCH" | sed -n 's/.*poss-\([^/]*\).*/\1/p')
  req="requests/POSS/${pid}.request.md"
  tmp=$(mktemp)
  if [ -z "$pid" ] || ! git show "$HEAD:$req" > "$tmp" 2>/dev/null; then
    echo "FAIL: 延伸分支 $BRANCH 缺少 POSS 申请 $req"; fail=1
  else
    python3 "$D/poss_classify.py" "$tmp" --base "$BASE" --head "$HEAD" > "$tmp.out" 2>&1; rc=$?
    cat "$tmp.out"
    if [ $rc -eq 2 ]; then echo "FAIL: POSS-$pid 判定为 HARD，禁止自动跑（22 §4）"; fail=1
    elif [ $rc -ne 0 ]; then echo "FAIL: POSS-$pid 申请格式错误或无法判定（22 §3）"; fail=1; fi
  fi
  if git ls-tree -r --name-only "$HEAD" -- "requests/POSS/${pid}.deferred.md" | grep -q .; then
    echo "FAIL: POSS-$pid 已登记为 deferred（HARD 待用户决定），不得在延伸分支自动跑"; fail=1
  fi
  rm -f "$tmp" "$tmp.out"
fi

# 外部复核结论：每条必须有 CHECKED_AGAINST（v4.0，21 §5）
for f in $(git diff --name-only "$BASE...$HEAD" | grep -E '^review/(gemini|chatgpt|codex)/' || true); do
  head -1 "$f" 2>/dev/null | grep -Eq '^VERDICT: (PASS|REJECT|REQUEST_CHANGES)' || { echo "FAIL: 复核文件首行须为 VERDICT：$f"; fail=1; }
done

# P3 精密化加固闸（v4.3，23）：申请校验 + 必须有 BASELINE（AG 80 基线）与实测依据
if [ "$P3" = 1 ]; then
  pid=$(echo "$BRANCH" | sed -n 's|^cx-p3/\([^/]*\).*|\1|p')
  req="requests/P3/${pid}.request.md"; tmp=$(mktemp)
  if [ -z "$pid" ] || ! git show "$HEAD:$req" > "$tmp" 2>/dev/null; then
    echo "FAIL: P3 分支 $BRANCH 缺少申请 $req"; fail=1
  else
    python3 "$D/p3_check.py" "$tmp" || fail=1
  fi
  rm -f "$tmp"
fi

# 工具调用政策闸（v4.3，24）：扫描交付/验证目录与脚本中的禁止命令；TOOL_LOG 的 CMD 须在白名单内
python3 "$D/tool_policy_check.py" "$BASE" "$HEAD" "$BRANCH" || fail=1

[ $fail = 0 ] && echo "OK: gates passed ($ROLE)" || exit 1
