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
  4. TREE_PATH 符合固定路径 sv-models/<大类>/<类别>/…（模型侧）或 sv-theme/<模版>/…、sv-softfx/<特效>/…（其后 <迭代>/[<U>/]<跑动>/L5@vNN/正式交付/）（11 v2.0 §2）；SCOPE 内无残留旧文件
子命令 drivepack <head> <节点目录> <out.zip>：Drive 包 = 节点各层 对齐事项/ + 该 L5 的 正式交付/（路径与三端一致）
pack --kind chat：对话框包，只含 web/ workers/ cloudflare/ 下的文件
增量包内含 INCREMENT_MANIFEST.md，逐项标明：新增 / 替换 / 删除；删除项只列清单（需你在仓库手动删除）。"""
import sys, re, subprocess, zipfile, hashlib, argparse

EXCL = ('delivery/', 'learning/', 'code-checklist/')
CHAT_ROOTS = ('web/', 'workers/', 'cloudflare/')
BIG = ('生态业务模型', '商品模型', '智能模型')
TREE_RE = re.compile(r'^(sv-models/(?:%s)/[^/]+/(?:[A-Z]|X)/(?:U[123]/)?(?:V1|V2|P1|P2|X)/L5@v\d+/正式交付/?'
                     r'|sv-(?:theme|softfx)/[^/]+/(?:[A-Z]|X)/(?:U[123]/)?(?:V1|V2|P1|P2|X)/L5@v\d+/正式交付/?)$' % '|'.join(BIG))
JUNK = re.compile(r'(\.(bak|old|orig|tmp)$|~$|(^|/)\.DS_Store$|(^|/)Thumbs\.db$)')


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
    for k in ('ITEM', 'TREE_PATH', 'SCOPE', 'L4_REF', 'DRIVE_SYNCED', 'INCREMENT_ZIP', 'INCREMENT_SHA256'):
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
    if not TREE_RE.match(F['TREE_PATH'][0]):
        err.append('TREE_PATH 不符合固定路径：sv-models/<大类>/<类别>/ 或 sv-theme/<模版>/ 或 sv-softfx/<特效>/ 之后接 <迭代 A.. 或 X>/[U1-3/]<V1|V2|P1|P2 或 X>/L5@vNN/正式交付/（11 §2）：%s' % F['TREE_PATH'][0])
    item = F['ITEM'][0]
    ok = False
    for f in git('ls-tree', '-r', '--name-only', base, '--', 'design/%s/L4/' % item).splitlines():
        if f.endswith('.md') and re.search(r'^L4_RESULT:\s*PASS', git('show', '%s:%s' % (base, f)), re.M):
            ok = True
    if not ok:
        err.append('base 中没有 L4 复核通过记录（design/%s/L4/*.md 含 L4_RESULT: PASS）；L4 通过后才可出最终版' % item)
    tree = git('ls-tree', '-r', '--name-only', head).splitlines()
    # v4.2（11 v2.2 §9）：每个交付节点必须登记上传人
    node = F['TREE_PATH'][0].rsplit('正式交付/', 1)[0]
    meta = node + '交付元数据/UPLOAD_SOURCE.md'
    mt = git('show', '%s:%s' % (head, meta))
    if not mt:
        err.append('缺少上传人登记 %s（11 v2.2 §9）' % meta)
    else:
        for k, valid in (('GENERATED_BY', ('gemini', 'antigravity', 'codex', 'user')), ('UPLOADED_BY', ('gemini', 'user', 'antigravity', 'codex'))):
            m = re.search(r'^%s:\s*(\S+)' % k, mt, re.M)
            if not m or m.group(1) not in valid:
                err.append('%s 的 %s 缺失或不合法（允许：%s）' % (meta, k, '/'.join(valid)))
    for s in F['SCOPE']:
        left = [x for x in tree if x.startswith(s) and re.search(r'(^|/)_trial/', x)]
        if left:
            err.append('SCOPE %s 下仍有测试/失败预留占位：%s（L4 通过后必须清理）' % (s, left[0]))
        junk = [x for x in tree if x.startswith(s) and JUNK.search(x)]
        if junk:
            err.append('SCOPE %s 下仍有残留/旧文件：%s（交付前必须清理；L5 除外）' % (s, junk[0]))
    for e in err:
        print('FAIL:', e)
    if not err:
        print('OK: delivery-final passed')
    return 1 if err else 0


def drivepack(head, node, out):
    """node = 含 L3/L4/L5@vNN 的节点目录（如 sv-models/生态业务模型/bundle/A/U2/V1）；
    取 L1–L4 的 对齐事项/ 与每个 L5@vNN 的 对齐事项/、正式交付/。"""
    node = node.rstrip('/') + '/'
    n = 0
    with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
        for f in git('ls-tree', '-r', '--name-only', head, '--', node).splitlines():
            rel = f[len(node):]
            if re.match(r'^(L[1-4]|L5@v\d+)/对齐事项/', rel) or re.match(r'^L5@v\d+/正式交付/', rel):
                z.writestr(f, git('show', '%s:%s' % (head, f), raw=True)); n += 1
    print('已生成 Drive 包 %s：%d 个文件（对齐事项 + 完整上传文件）' % (out, n))
    return 0 if n else 1


def pack(base, head, out, strip, scopes, kind=''):
    items = diff_items(base, head)
    if kind == 'chat':
        items = [(k, f) for k, f in items if f.startswith(CHAT_ROOTS)]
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
    p.add_argument('--strip', default=''); p.add_argument('--scope', nargs='*', default=[]); p.add_argument('--kind', default='', choices=['', 'chat'])
    d = sp.add_parser('drivepack'); d.add_argument('head'); d.add_argument('node'); d.add_argument('out')
    x = ap.parse_args()
    if x.c == 'check':
        sys.exit(check(x.base, x.head, x.branch))
    if x.c == 'drivepack':
        sys.exit(drivepack(x.head, x.node, x.out))
    sys.exit(pack(x.base, x.head, x.out, x.strip, x.scope, x.kind))
