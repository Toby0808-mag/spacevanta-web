#!/usr/bin/env python3
"""Codex 变更审批闸门（v4.3，25 协议）。
用法：
  codex_approval_gate.py <base> <head> <branch>            # PR 检查（cx/、cx-u/、cx-p3/）
  codex_approval_gate.py <base> <head> <branch> --merge    # 合入前：必须有 MERGE 批准单
  codex_approval_gate.py --main                            # main 上：不得保留 CHANGE_NOTE.md（合入即删）
退出码：0 通过，1 拦截。
规则：
 A 批准单（*.approval.md）只能由 gov 分支提交；cx 分支不得新增、修改或删除。
 B 修改（M）或删除（D）既有文件：须有 REPO-MOD / REPO-DEL 批准单（APPROVED_BY: user、STATUS: APPROVED、BRANCH 与本分支一致，且 FILES 覆盖该路径）。
   豁免：本分支自有的记录与新文件（delivery/<本分支>/、verify/cx/、learning/codex/、u-runs/cx/、p3/、requests/*/*.request.md）。
 C 改动代码或配置区（workers/、contracts/、web/、assets/、design/、scripts/、docs/protocols/、tools/、workers/REGISTRY.md、web-paths.json）的 cx 非自动跑分支：须存在 delivery/<分支安全名>/CHANGE_NOTE.md。
 D --merge：须有 approvals/MERGE-<分支安全名>.approval.md（APPROVED_BY: user、CHECKS_PASSED: yes、STATUS: APPROVED）。
 E --main：main 树中不得存在任何 delivery/*/CHANGE_NOTE.md。
"""
import re, subprocess, sys

APPROVAL_RE = re.compile(r'^approvals/.*\.approval\.md$')
OWN_PREFIXES = ('delivery/', 'verify/cx/', 'learning/codex/', 'u-runs/cx/', 'p3/')
OWN_GLOBS = re.compile(r'^requests/[^/]+/[^/]+\.request\.md$')
CODE_PREFIX = ('workers/', 'contracts/', 'web/', 'assets/', 'design/', 'scripts/', 'docs/protocols/', 'tools/')
CODE_FILES = ('workers/REGISTRY.md', 'web-paths.json')

def git(*a):
    r = subprocess.run(['git', '-c', 'core.quotepath=false', *a], capture_output=True, text=True)
    return r.stdout if r.returncode == 0 else ''

def safe(branch):
    return branch.replace('/', '-')

def fields(text):
    kv = {}
    for l in text.splitlines():
        m = re.match(r'^([A-Z_]+):\s*(.*)$', l)
        if m:
            kv[m.group(1)] = m.group(2).strip()
    return kv

def block(text, key):
    """返回 `KEY:` 之后的 `- item` 列表（直到下一个 KEY: 或空行结束）。"""
    out, on = [], False
    for l in text.splitlines():
        if re.match(r'^[A-Z_]+:', l):
            on = l.startswith(key + ':')
            continue
        if on and l.strip().startswith('- '):
            out.append(l.strip()[2:].strip())
    return out

def head_files(head, pattern):
    return [p for p in git('ls-tree', '-r', '--name-only', head).splitlines() if re.search(pattern, p)]

def head_text(head, path):
    return git('show', f'{head}:{path}')

def check_pr(base, head, branch, merge):
    fails = []
    diff = git('diff', '--name-status', '-M', f'{base}...{head}').splitlines()
    changes = []
    for line in diff:
        parts = line.split('\t')
        if len(parts) < 2: continue
        st = parts[0][0]
        path = parts[-1]
        changes.append((st, path))
    # A
    for st, p in changes:
        if APPROVAL_RE.match(p):
            fails.append(f'{p}：批准单只能由 gov 分支（用户）提交，cx 分支不得新增/修改/删除（25 §2、§6）')
    # B：M / D 既有文件需批准
    approvals = {}
    for p in head_files(head, r'^approvals/(REPO-MOD|REPO-DEL)-[^/]*\.approval\.md$'):
        t = head_text(head, p); kv = fields(t)
        # 批准单绑定分支（BRANCH 必须与本分支一致），防止一个批准被复用到其他分支
        if kv.get('APPROVED_BY') == 'user' and kv.get('STATUS') == 'APPROVED' and kv.get('BRANCH') == branch:
            approvals[p] = block(t, 'FILES')
    covered = [f for files in approvals.values() for f in files]
    for st, p in changes:
        if st not in ('M', 'D') or APPROVAL_RE.match(p):
            continue
        if p.startswith(OWN_PREFIXES) or OWN_GLOBS.match(p):
            continue
        ok = any((c.endswith('/') and p.startswith(c)) or p == c for c in covered)
        if not ok:
            fails.append(f'{st} {p}：修改或删除既有文件须有 REPO-MOD/REPO-DEL 批准单（FILES 覆盖该路径）（25 §1）')
    # C：代码或配置区须有 CHANGE_NOTE（非自动跑分支）
    if not branch.startswith(('cx-u/', 'cx-p3/')):
        touched = [p for _, p in changes if p.startswith(CODE_PREFIX) or p in CODE_FILES]
        if touched:
            note = f'delivery/{safe(branch)}/CHANGE_NOTE.md'
            if not head_files(head, '^' + re.escape(note) + '$'):
                fails.append(f'缺少 {note}（改动了 {len(touched)} 个代码或配置文件；须在线说明并入库，25 §3）')
    # D：合入批准
    if merge:
        mp = f'approvals/MERGE-{safe(branch)}.approval.md'
        if not head_files(head, '^' + re.escape(mp) + '$'):
            fails.append(f'缺少合入批准单 {mp}（须用户批准后合入，25 §2）')
        else:
            kv = fields(head_text(head, mp))
            if not (kv.get('APPROVED_BY') == 'user' and kv.get('CHECKS_PASSED') == 'yes' and kv.get('STATUS') == 'APPROVED'):
                fails.append(f'{mp}：须包含 APPROVED_BY: user、CHECKS_PASSED: yes、STATUS: APPROVED')
    return fails

def check_main():
    notes = head_files('HEAD', r'^delivery/.*/CHANGE_NOTE\.md$')
    return [f'main 上仍保留 {n}：合入时须删除 CHANGE_NOTE.md，main 只保留成功节点（25 §4）' for n in notes]

def main(argv):
    if argv and argv[0] == '--main':
        fails = check_main()
    else:
        if len(argv) < 3:
            print(__doc__); return 1
        base, head, branch = argv[0], argv[1], argv[2]
        if not branch.startswith(('cx/', 'cx-u/', 'cx-p3/')):
            print(f'OK: codex-approval 不适用于分支 {branch}'); return 0
        fails = check_pr(base, head, branch, '--merge' in argv)
    for f in fails:
        print('FAIL: ' + f)
    if not fails:
        print('OK: codex-approval passed')
    return 1 if fails else 0

if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
