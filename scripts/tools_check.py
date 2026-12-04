#!/usr/bin/env python3
"""工具登记闸（17 §5 规则 tool-1，v4.2 对齐）：ag/ 分支改动 web/、assets/3d/ 时，cx/ 分支改动 workers/ 时，
必须有 delivery/<分支名>/TOOLS.md，内含一行 `TOOLS_USED: T01, T04, …`，编号必须在 T01–T12 登记范围内。
CI 查不到工具是否真的用过、数据是否真实。"""
import sys, re, subprocess


def git(*a):
    r = subprocess.run(['git', '-c', 'core.quotepath=false', *a], capture_output=True, text=True)
    return r.stdout if r.returncode == 0 else ''


def main(base, head, branch):
    role = branch.split('/')[0].split('-')[0]   # v4.3：cx-u / cx-p3 归为 cx（POSS 延伸写 workers/ 同样须登记工具）
    trig = {'ag': ('web/', 'assets/3d/'), 'cx': ('workers/',)}.get(role)
    if trig is None:
        print('OK: tools-check skipped (%s)' % role); return 0
    ch = [l.split('\t')[-1] for l in git('diff', '--name-status', '-M', '%s...%s' % (base, head)).splitlines() if l]
    if not any(p.startswith(trig) for p in ch):
        print('OK: tools-check not needed'); return 0
    p = 'delivery/%s/TOOLS.md' % branch.replace('/', '-')
    t = git('show', '%s:%s' % (head, p))
    if not t:
        print('FAIL: 缺少 %s（写 TOOLS_USED: T01, T04…，见 17 §5）' % p); return 1
    m = re.search(r'^TOOLS_USED:\s*(.+)$', t, re.M)
    if not m:
        print('FAIL: %s 缺少 TOOLS_USED 行' % p); return 1
    ids = [x for x in re.split(r'[,\s]+', m.group(1).strip()) if x]
    bad = [x for x in ids if not re.fullmatch(r'T(0[1-9]|1[0-2])', x)]
    if bad or not ids:
        print('FAIL: TOOLS_USED 含未登记的编号：%s（只允许 T01–T12，表外工具需 15 立项）' % (bad or '空')); return 1
    print('OK: tools passed'); return 0


if __name__ == '__main__':
    if len(sys.argv) != 5 or sys.argv[1] != 'check':
        sys.exit(__doc__)
    sys.exit(main(sys.argv[2], sys.argv[3], sys.argv[4]))
