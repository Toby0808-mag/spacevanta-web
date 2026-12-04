#!/usr/bin/env python3
"""22 v1.1 §3 + v4.2 闸门：判定 POSS 延伸为 EASY / HARD。

用法：
  python3 scripts/poss_classify.py <request.md>                       # 只看申报（EST 块）
  python3 scripts/poss_classify.py <request.md> --base B --head H     # 申报 + 实际 diff 核对（闸门使用）
退出码：0 = EASY；2 = HARD；1 = 格式错误或无法判定。

"夹带"判定：申报为 EASY，但实际 diff 命中任一 HARD 条件，同样判 HARD（闸门拦截）。
"""
import re, subprocess, sys

THRESH_CX_MSGS = 35
THRESH_FILES = 10
REQUIRED = ["EST_ID", "EST_POOL", "EST_FILES", "EST_TOUCH", "EST_REAL_DATA",
            "EST_NEW_WORKER", "EST_FITS_WINDOW"]
EXCLUDE = ("requests/", "u-runs/", "learning/", "verify/", "quota/", "delivery/", "code-checklist/")
SECURITY_RE = re.compile(r"签名|权限|支付|订单|密钥|secret|signature|sign\(|permission|stripe|payment|order|token", re.I)

def git(*a):
    r = subprocess.run(["git", "-c", "core.quotepath=false", *a], capture_output=True, text=True)
    return r.stdout if r.returncode == 0 else ""

def parse(text):
    kv = {}
    for line in text.splitlines():
        m = re.match(r"^(EST_[A-Z_]+):\s*(.+?)\s*$", line)
        if m:
            kv[m.group(1)] = m.group(2)
    return kv

def declared(kv):
    """只看申报。返回 (cls, reasons)；cls in EASY/HARD/FORMAT_ERROR。"""
    reasons = []
    missing = [k for k in REQUIRED if k not in kv]
    if missing:
        return "FORMAT_ERROR", ["缺少字段：" + ", ".join(missing)]
    pool = kv["EST_POOL"].upper()
    if pool == "CX":
        try:
            msgs = float(kv.get("EST_MSGS_CODEX", "nan"))
        except ValueError:
            return "FORMAT_ERROR", ["EST_MSGS_CODEX 须为数字"]
        if msgs != msgs:
            return "FORMAT_ERROR", ["CX 池须填写 EST_MSGS_CODEX"]
        if msgs > THRESH_CX_MSGS:
            reasons.append(f"CX 消息数 {msgs:g} > {THRESH_CX_MSGS}")
    elif pool == "AG":
        for k in ("EST_QUOTA_AG_PCT", "EST_AG_STANDARD_CAP"):
            if k not in kv:
                return "FORMAT_ERROR", [f"AG 池须填写 {k}"]
        try:
            if float(kv["EST_QUOTA_AG_PCT"]) > float(kv["EST_AG_STANDARD_CAP"]):
                reasons.append("超过 AG 池单次 Standard 封顶")
        except ValueError:
            return "FORMAT_ERROR", ["AG 池数值字段须为数字"]
    else:
        return "FORMAT_ERROR", ["EST_POOL 须为 AG 或 CX"]
    try:
        if int(kv["EST_FILES"]) > THRESH_FILES:
            reasons.append(f"申报改动文件数 > {THRESH_FILES}")
    except ValueError:
        return "FORMAT_ERROR", ["EST_FILES 须为整数"]
    if kv["EST_TOUCH"] not in ("none", "frontend", "backend", "security"):
        return "FORMAT_ERROR", ["EST_TOUCH 取值须为 none/frontend/backend/security"]
    if kv["EST_TOUCH"] == "security":
        reasons.append("触及资金、签名或权限（security）")
    if kv["EST_REAL_DATA"] == "yes":
        reasons.append("需读取真实数据")
    if kv["EST_NEW_WORKER"] == "yes":
        reasons.append("新建或废除 worker")
    if kv["EST_FITS_WINDOW"] == "no":
        reasons.append("无法在一个 5 小时窗口内完成")
    return ("HARD", reasons) if reasons else ("EASY", ["申报未命中任何 HARD 条件"])

def actual(kv, base, head):
    """核对实际 diff，返回夹带的 HARD 原因列表。"""
    reasons = []
    rows = [l.split("\t") for l in git("diff", "--name-status", "-M", f"{base}...{head}").splitlines() if l]
    paths = [(r[0][0], r[-1]) for r in rows]
    code = [(s, p) for s, p in paths if not p.startswith(EXCLUDE)]
    if len(code) > THRESH_FILES:
        reasons.append(f"实际改动文件 {len(code)} > {THRESH_FILES}（夹带）")
    touched_backend = [p for _, p in code if p.startswith(("workers/", "contracts/"))]
    if touched_backend and kv["EST_TOUCH"] in ("none", "frontend"):
        reasons.append(f"申报 EST_TOUCH={kv['EST_TOUCH']}，实际改动后端 {touched_backend[0]}（夹带）")
    if any(p == "protected-data.json" for _, p in code):
        reasons.append("实际触及受保护源数据 protected-data.json（夹带真实数据）")
    base_tree = set(git("ls-tree", "-r", "--name-only", base).splitlines())
    new_workers = {"/".join(p.split("/")[:2]) for s, p in code if p.startswith("workers/") and s == "A"
                   and not any(t.startswith("/".join(p.split("/")[:2]) + "/") for t in base_tree)}
    if new_workers and kv["EST_NEW_WORKER"] != "yes":
        reasons.append(f"实际新建 worker {sorted(new_workers)[0]}，申报 EST_NEW_WORKER=no（夹带）")
    added = git("diff", "-U0", f"{base}...{head}", "--", "workers/", "contracts/")
    hits = [l[1:] for l in added.splitlines() if l.startswith("+") and not l.startswith("+++") and SECURITY_RE.search(l)]
    if hits and kv["EST_TOUCH"] != "security":
        reasons.append(f"实际新增涉及资金/签名/权限的内容（如：{hits[0].strip()[:60]}），申报 EST_TOUCH={kv['EST_TOUCH']}（夹带 security）")
    return reasons

def main(argv):
    if len(argv) < 2:
        print(__doc__); return 1
    text = open(argv[1], encoding="utf-8").read()
    kv = parse(text)
    cls, reasons = declared(kv)
    if cls == "EASY" and "--base" in argv and "--head" in argv:
        base = argv[argv.index("--base") + 1]; head = argv[argv.index("--head") + 1]
        extra = actual(kv, base, head)
        if extra:
            cls, reasons = "HARD", extra
    print(f"EST_ID: {kv.get('EST_ID', '?')}")
    print(f"EST_CLASS: {cls}")
    for r in reasons:
        print(f"REASON: {r}")
    return {"EASY": 0, "HARD": 2}.get(cls, 1)

if __name__ == "__main__":
    sys.exit(main(sys.argv))
