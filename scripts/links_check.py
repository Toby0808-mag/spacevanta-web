#!/usr/bin/env python3
"""链接登记闸：worker 与模型调用的连接状态。
  check <base> <head> <branch>
登记文件 links/LINKS.md，每行：
  LINK|<id>|<kind: worker|model|page>|<target>|<status: LINKED|DEFERRED>|<defer_id 或 ->|<说明>
规则：
  - LINKED：target 不得为空（已开放、已直连）
  - DEFERRED：未开放，必须带 defer_id，且 deferred/<defer_id>/PROPOSAL.md 存在（批准前只登记+提案）
  - deferred/<id>/ 专项区域施工：除 PROPOSAL.md 外，写入前 base 必须已有用户批准文件 DEFERRED_APPROVAL.md
  - 批准文件只能由用户（gov 分支）写，须含 APPROVED_BY: user"""
import sys, re, subprocess

KINDS = ('worker', 'model', 'page')


def git(*a):
    r = subprocess.run(['git', '-c', 'core.quotepath=false', *a], capture_output=True, text=True)
    return r.stdout if r.returncode == 0 else ''


def main(base, head, branch):
    role = branch.split('/')[0]
    err = []
    changed = [l.split('\t') for l in git('diff', '--name-status', '-M', '%s...%s' % (base, head)).splitlines() if l]
    for c in changed:
        f = c[-1]
        m = re.match(r'^deferred/([^/]+)/(.+)$', f)
        if m:
            did, rest = m.groups()
            if rest == 'DEFERRED_APPROVAL.md':
                if role != 'gov':
                    err.append('%s：批准只能由用户（gov 分支）写' % f)
                elif 'APPROVED_BY: user' not in git('show', '%s:%s' % (head, f)):
                    err.append('%s：缺少 APPROVED_BY: user' % f)
            elif rest != 'PROPOSAL.md' and rest != 'README.md' and role != 'gov':
                if not git('show', '%s:deferred/%s/DEFERRED_APPROVAL.md' % (base, did)):
                    err.append('%s：专项区域未获用户批准 deferred（base 缺 deferred/%s/DEFERRED_APPROVAL.md），只能先写 PROPOSAL.md' % (f, did))
    if any(c[-1] == 'links/LINKS.md' for c in changed):
        text = git('show', '%s:links/LINKS.md' % head)
        seen = set()
        for n, l in enumerate(text.splitlines(), 1):
            if not l.startswith('LINK|'):
                continue
            p = [x.strip() for x in l.split('|')]
            if len(p) < 7:
                err.append('links/LINKS.md 第 %d 行字段不足（需 7 段）' % n)
                continue
            _, lid, kind, target, status, did, _note = p[:7]
            if lid in seen:
                err.append('links/LINKS.md 第 %d 行 id 重复：%s' % (n, lid))
            seen.add(lid)
            if kind not in KINDS:
                err.append('%s：kind 必须是 %s' % (lid, '/'.join(KINDS)))
            if status == 'LINKED':
                if not target or target == '-':
                    err.append('%s：LINKED 必须有 target（未开放请标 DEFERRED）' % lid)
            elif status == 'DEFERRED':
                if not did or did == '-':
                    err.append('%s：DEFERRED 必须带 defer_id' % lid)
                elif not (git('show', '%s:deferred/%s/PROPOSAL.md' % (head, did)) or git('show', '%s:deferred/%s/DEFERRED_APPROVAL.md' % (head, did))):
                    err.append('%s：DEFERRED 须在 deferred/%s/PROPOSAL.md 写明理由（批准前只登记与提案，不施工）' % (lid, did))
            else:
                err.append('%s：status 必须是 LINKED 或 DEFERRED' % lid)
    for e in err:
        print('FAIL:', e)
    if not err:
        print('OK: links passed')
    return 1 if err else 0


if __name__ == '__main__':
    if len(sys.argv) != 5 or sys.argv[1] != 'check':
        sys.exit(__doc__)
    sys.exit(main(*sys.argv[2:5]))
