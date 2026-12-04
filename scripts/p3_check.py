#!/usr/bin/env python3
"""P3 精密化加固申请校验（23 v1.0）。用法：p3_check.py <requests/P3/<id>.request.md>
必填字段：TARGET、BASELINE_SCORE（AG 80 基线，须有 verify/ag 实测依据）、TARGET_SCORE（95–120）、
EST_MSGS_CODEX（单批次 ≤ 35，超出须拆批）、DRIVE_SYNCED: yes、STATEMENT（不改 L5、不改原文件、仅输出补丁）。
退出码：0 通过，1 拦截。
"""
import re, sys

REQ = ["TARGET", "BASELINE_SCORE", "TARGET_SCORE", "EST_MSGS_CODEX", "DRIVE_SYNCED", "STATEMENT"]

def fields(t):
    kv = {}
    for l in t.splitlines():
        m = re.match(r"^([A-Z_]+):\s*(.+?)\s*$", l)
        if m:
            kv[m.group(1)] = m.group(2)
    return kv

def check(text):
    kv = fields(text); err = []
    for k in REQ:
        if not kv.get(k):
            err.append(f"缺少必填字段 {k}")
    try:
        base = float(kv.get("BASELINE_SCORE", "nan"))
        if base != base or base < 80:
            err.append("BASELINE_SCORE 须为 ≥80 的实测分（AG 基线 80，见 verify/ag）")
    except ValueError:
        err.append("BASELINE_SCORE 须为数字")
    try:
        tgt = float(kv.get("TARGET_SCORE", "nan"))
        if tgt != tgt or not (95 <= tgt <= 120):
            err.append("TARGET_SCORE 须在 95–120 之间")
    except ValueError:
        err.append("TARGET_SCORE 须为数字")
    try:
        m = float(kv.get("EST_MSGS_CODEX", "nan"))
        if m != m or m > 35:
            err.append("EST_MSGS_CODEX 须为数字且 ≤35（超出须拆批，见 22 §3）")
    except ValueError:
        err.append("EST_MSGS_CODEX 须为数字")
    s = kv.get("STATEMENT", "")
    if not ("不改" in s and "L5" in s and "原文件" in s):
        err.append("STATEMENT 须声明：不改 L5、不改原文件、仅输出补丁")
    return err

if __name__ == "__main__":
    if len(sys.argv) != 2:
        print(__doc__); sys.exit(1)
    errs = check(open(sys.argv[1], encoding="utf-8").read())
    for e in errs:
        print("FAIL: " + e)
    if not errs:
        print("OK: P3 request passed")
    sys.exit(1 if errs else 0)
