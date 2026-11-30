#!/usr/bin/env python3
"""三端交付：最终版闸 + 增量包生成。
  check <base> <head> <branch>                     CI：若存在 delivery/<分支>/FINAL.md，则校验最终版条件
  pack  <base> <head> <out.zip> [--strip web/] [--scope 前缀…]   生成"只含本次改动"的可上传增量包
FINAL.md 字段：ITEM: <类别>/<事项>；SCOPE: <路径前缀>（可多行）；L4_REF: <路径>；DRIVE_SYNCED: yes；
              INCREMENT_ZIP: <文件名>；INCREMENT_SHA256: <sha256>
最终版条件：
  1. base 中该 ITEM 的 design/<ITEM>/L4/*.md 含 L4_RESULT: PASS（L4 复核通过）
  2. SCOPE 前缀下不得存在任何 _trial/ 路径（测试/失败预留占位已清理）
  3. 已声明 Drive 备份同步，且记录增量包名与 sha256
增量包内含 INCREMENT_MANIFEST.md，逐项标明：新增 / 替换 / 删除；删除项只列清单（需你在仓库手动删除）。"""
import sys, re, subprocess, zipfile, hashlib, argparse

EXCL = ('delivery/', 'learning/', 'code-checklist/')


def git(*a, raw=False):
    r = subprocess.run(['git', '-c', 'core.quotepath=false', *a], capture_output=True)
    if r.returncode:
        return b'' if raw else ''
    return r.stdout if raw else r.stdout.decode('utf-8')


def diff_items(base, head):
    out = []
    for l in git('diff', '--name-status', '-M', '%s...%s' % (base, head)).splitlines():
        if not l:
            continue
        p = l.split('\t')
        st, f = p[0][0], p[-1]
        if f.startswith(EXCL):
            continue
        if st == 'D':
            out.append(('删除', f))
        elif st == 'A' or st == 'C':
            out.append(('新增', f))
        else:
            out.append(('替换', f))        # M / R：同路径内容变更或改名后的新路径
            if st == 'R':
                out.append(('删除', p[1]))
    return out


def fields(t):
    d = {}
    for m in re.finditer(r'^([A-Z_0-9]+):[ \t]*(.*)$', t, re.M):
        d.setdefault(m.group(1), []).append(m.group(2).strip())
    return d


def check(base, head, branch):
    p = 'delivery/%s/FINAL.md' % branch.replace('/', '-')
    t = git('show', '%s:%s' % (head, p))
    if not t:
        print('OK: 非最终版交付（无 FINAL.md），跳过最终版闸')
        return 0
    F = fields(t)
    err = []
    for k in ('ITEM', 'SCOPE', 'L4_REF', 'DRIVE_SYNCED', 'INCREMENT_ZIP', 'INCREMENT_SHA256'):
        if not F.get(k) or not F[k][0]:
            err.append('FINAL.md 缺少 %s' % k)
    if err:
        for e in err:
            print('FAIL:', e)
        return 1
    if F['DRIVE_SYNCED'][0].lower() != 'yes':
        err.append('未声明 Drive 备份已同步（DRIVE_SYNCED: yes）')
    if not re.fullmatch(r'[0-9a-f]{64}', F['INCREMENT_SHA256'][0]):
        err.append('INCREMENT_SHA256 不是合法 sha256')
    item = F['ITEM'][0]
    ok = False
    for f in git('ls-tree', '-r', '--name-only', base, '--', 'design/%s/L4/' % item).splitlines():
        if f.endswith('.md') and re.search(r'^L4_RESULT:\s*PASS', git('show', '%s:%s' % (base, f)), re.M):
            ok = True
    if not ok:
        err.append('base 中没有 L4 复核通过记录（design/%s/L4/*.md 含 L4_RESULT: PASS）；L4 通过后才可出最终版' % item)
    tree = git('ls-tree', '-r', '--name-only', head).splitlines()
    for s in F['SCOPE']:
        left = [x for x in tree if x.startswith(s) and re.search(r'(^|/)_trial/', x)]
        if left:
            err.append('SCOPE %s 下仍有测试/失败预留占位：%s（L4 通过后必须清理）' % (s, left[0]))
    for e in err:
        print('FAIL:', e)
    if not err:
        print('OK: delivery-final passed')
    return 1 if err else 0


def pack(base, head, out, strip, scopes):
    items = diff_items(base, head)
    if scopes:
        items = [(k, f) for k, f in items if f.startswith(tuple(scopes))]
    L = ['# 增量包清单（只含本次改动；未改动的文件不在包内）', '', 'BASE: %s' % base, 'HEAD: %s' % head]
    if strip:
        L.append('路径已去掉前缀 %s（可直接作为 Shopline 主题根上传）' % strip)
    cnt = {'新增': 0, '替换': 0, '删除': 0}
    rows = []
    with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
        for k, f in sorted(items, key=lambda x: (x[0], x[1])):
            name = f[len(strip):] if strip and f.startswith(strip) else f
            cnt[k] += 1
            if k == '删除':
                rows.append('删除|%s|（请在仓库中删除此文件）' % name)
                continue
            b = git('show', '%s:%s' % (head, f), raw=True)
            z.writestr(name, b)
            rows.append('%s|%s|sha256=%s' % (k, name, hashlib.sha256(b).hexdigest()))
        L += ['', '新增 %d / 替换 %d / 删除 %d' % (cnt['新增'], cnt['替换'], cnt['删除']), ''] + rows
        z.writestr('INCREMENT_MANIFEST.md', '\n'.join(L) + '\n')
    h = hashlib.sha256(open(out, 'rb').read()).hexdigest()
    print('已生成 %s：新增 %d / 替换 %d / 删除 %d\nsha256 %s' % (out, cnt['新增'], cnt['替换'], cnt['删除'], h))
    return 0


if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sp = ap.add_subparsers(dest='c', required=True)
    c = sp.add_parser('check'); c.add_argument('base'); c.add_argument('head'); c.add_argument('branch')
    p = sp.add_parser('pack'); p.add_argument('base'); p.add_argument('head'); p.add_argument('out')
    p.add_argument('--strip', default=''); p.add_argument('--scope', nargs='*', default=[])
    x = ap.parse_args()
    sys.exit(check(x.base, x.head, x.branch) if x.c == 'check' else pack(x.base, x.head, x.out, x.strip, x.scope))
