#!/usr/bin/env python3
"""开工前全局扫描闸（v3.6）：施工分支（ag/ cu/，非 U 沙箱）凡改动 web/ 或 assets/3d/，
必须有 delivery/<分支名>/GLOBAL_SCAN.md：
  GLOBAL_SCAN: DONE                开工前已扫描全局资源与驱动层
  FOUND: <路径>, <路径>            扫到的现有全局资源/驱动层（须真实存在于本分支；仓库里一个都没有时写 none）
  NEW_GLOBAL: none | <路径>, ...   本次在固定全局路径下新增的文件（私有资源不得进全局；每个新增文件必须被列出）
机械检查：①文件齐全；②FOUND 路径存在；③固定全局路径下的新增文件都在 NEW_GLOBAL 里；
④疑似"第二套"（在固定路径之外新建 sv-driver*/sv-cart*/sv-market*/sv-model*/sv-dna*/sv-vendor* 同类目录或文件）直接失败。
CI 查不到"是否真的先跑了一遍"，那一步靠施工方诚实 + 你的 PR 复核。"""
import sys, re, json, subprocess


def git(*a):
    r = subprocess.run(['git', '-c', 'core.quotepath=false', *a], capture_output=True, text=True)
    return r.stdout if r.returncode == 0 else ''


def items(text, key):
    out = []
    for l in text.splitlines():
        m = re.match(r'^%s:\s*(.*)$' % key, l.strip())
        if m:
            out += [x.strip().strip('`') for x in re.split(r'[,\s]+', m.group(1)) if x.strip()]
    return out


def main(base, head, branch):
    role = branch.split('/')[0].split('-')[0]   # v4.3：cx-u / cx-p3 归为 cx，ag-u 归为 ag
    changed = git('diff', '--name-status', '-M', '%s...%s' % (base, head)).splitlines()
    paths = [(l.split('\t')[0][0], l.split('\t')[-1]) for l in changed if l]
    if role == 'cx':
        # v4.2：Codex 不得改前端（00 §5-10），不走全局扫描
        bad = [p for _, p in paths if p.startswith(('web/', 'assets/3d/'))]
        if bad:
            print('FAIL: cx 分支不得改前端路径：%s（00 §5-10）' % bad[0]); return 1
        print('OK: global-scan not applicable to cx (no frontend change)'); return 0
    if role not in ('ag',):
        print('OK: global-scan skipped (%s)' % role); return 0
    if not any(p.startswith(('web/', 'assets/3d/')) for _, p in paths):
        print('OK: global-scan not needed'); return 0
    safe = branch.replace('/', '-')
    doc = git('show', '%s:delivery/%s/GLOBAL_SCAN.md' % (head, safe))
    if not doc:
        print('FAIL: 缺少 delivery/%s/GLOBAL_SCAN.md（开工前必须先扫描全局资源与驱动层，见协议 04 §2A）' % safe); return 1
    err = []
    if not re.search(r'^GLOBAL_SCAN:\s*DONE', doc, re.M):
        err.append('GLOBAL_SCAN.md 缺少 "GLOBAL_SCAN: DONE"')
    cfg = json.loads(git('show', '%s:web-paths.json' % head) or '{"fixed": [], "repo_prefix": "web/"}')
    pre = cfg.get('repo_prefix', 'web/')
    fixed = [pre + x['path'] for x in cfg.get('fixed', [])]
    tree = git('ls-tree', '-r', '--name-only', head).splitlines()
    found = items(doc, 'FOUND')
    existing_global = [t for t in tree if any(t == f or (f.endswith('/') and t.startswith(f)) for f in fixed)]
    if not found:
        err.append('FOUND 为空（写扫到的路径；确实一个都没有时写 FOUND: none）')
    elif found == ['none']:
        if existing_global:
            err.append('FOUND: none，但仓库里已有全局资源（如 %s）' % existing_global[0])
    else:
        for f in found:
            if not any(t == f or t.startswith(f.rstrip('/') + '/') for t in tree):
                err.append('FOUND 里的路径不存在：%s' % f)
    new_global = items(doc, 'NEW_GLOBAL')
    allow = [] if new_global == ['none'] else new_global
    for st, p in paths:
        if st != 'A':
            continue
        if any(p == f or (f.endswith('/') and p.startswith(f)) for f in fixed):
            if not any(p == a or p.startswith(a.rstrip('/') + '/') for a in allow):
                err.append('固定全局路径下新增了文件但未在 NEW_GLOBAL 列出（私有资源不得进全局）：%s' % p)
        elif re.search(r'(^|/)sv-(driver|cart|market|model|dna|vendor)[^/]*(/|$)', p) and p.startswith(pre):
            err.append('疑似创建了第二套全局资源（固定路径之外的 sv-* 同类）：%s' % p)
    if err:
        for e in err: print('FAIL: ' + e)
        return 1
    print('OK: global-scan passed'); return 0


if __name__ == '__main__':
    if len(sys.argv) >= 5 and sys.argv[1] == 'check':
        sys.exit(main(sys.argv[2], sys.argv[3], sys.argv[4]))
    print(__doc__); sys.exit(2)
