#!/usr/bin/env python3
"""工具调用政策闸（24 v1.0）。用法：tool_policy_check.py <base> <head> <branch>
1) 扫描本次改动中的 delivery/、verify/、learning/、u-runs/、requests/ 文本与 *.sh/*.js/*.py：
   命中 tools/TOOL_POLICY.json 的 forbidden_patterns / global_forbidden 即 FAIL。
2) 若改动了 delivery/**/TOOL_LOG.md：每行 `CMD: <命令>` 须匹配某一 allowed_prefixes，且不命中禁止模式。
退出码：0 通过，1 拦截。CI 查不到工具是否真的用过；这里只查"写下来的命令"。
"""
import json, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
POLICY = json.load(open(os.path.join(HERE, "..", "tools", "TOOL_POLICY.json"), encoding="utf-8"))
SCAN_DIRS = ("delivery/", "verify/", "learning/", "u-runs/", "requests/")
SCAN_EXT = (".sh", ".js", ".py", ".md", ".txt", ".json")

def git(*a):
    r = subprocess.run(["git", "-c", "core.quotepath=false", *a], capture_output=True, text=True)
    return r.stdout if r.returncode == 0 else ""

def forbidden_patterns():
    pats = []
    for tid, t in POLICY["tools"].items():
        for p in t.get("forbidden_patterns", []):
            pats.append((tid, p))
    for p in POLICY.get("global_forbidden", []):
        pats.append(("GLOBAL", p))
    return pats

def main(base, head, branch):
    fail = []
    rows = [l.split("\t")[-1] for l in git("diff", "--name-status", "-M", f"{base}...{head}").splitlines() if l]
    scanned = [p for p in rows if (p.startswith(SCAN_DIRS) or p.endswith(".sh")) and p.endswith(SCAN_EXT)]
    fps = forbidden_patterns()
    for p in scanned:
        text = git("show", f"{head}:{p}")
        for i, line in enumerate(text.splitlines(), 1):
            for tid, pat in fps:
                try:
                    if re.search(pat, line):
                        fail.append(f"{p}:{i} 命中禁止模式 [{tid}] {pat}")
                except re.error:
                    pass
    for p in rows:
        if p.startswith("delivery/") and p.endswith("TOOL_LOG.md"):
            text = git("show", f"{head}:{p}")
            for i, line in enumerate(text.splitlines(), 1):
                m = re.match(r"^CMD:\s*(.+)$", line)
                if not m:
                    continue
                cmd = m.group(1).strip()
                ok = False
                for tid, t in POLICY["tools"].items():
                    if any(cmd.startswith(pre) for pre in t.get("allowed_prefixes", [])):
                        ok = True; break
                if not ok:
                    fail.append(f"{p}:{i} 命令不在任何工具的 allowed_prefixes 内：{cmd}")
    if fail:
        for f in fail:
            print("FAIL: " + f)
        return 1
    print(f"OK: tool-policy passed ({branch}, scanned {len(scanned)} files)")
    return 0

if __name__ == "__main__":
    if len(sys.argv) != 4:
        print(__doc__); sys.exit(1)
    sys.exit(main(sys.argv[1], sys.argv[2], sys.argv[3]))
