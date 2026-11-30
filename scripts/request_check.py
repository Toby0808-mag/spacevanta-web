#!/usr/bin/env python3
"""申请与可能性请求校验（变体 V1/V2、精细度 P1/P2、软特效、可能性 POSS、后端 BACKEND）。
  check <base> <head> <branch>    CI：校验新增/修改的申请文件结构；校验角色写权限；校验"跑之前必须有批准"
文件命名（仓库 requests/<类型>/<id>.*；Drive 同步一份）：
  <id>.request.md   申请（Antigravity 写；只能新增，提交后不得改）
  <id>.review.md    Gemini 复核（design 分支写）
  <id>.approval.md  用户批准（gov 分支写；含 APPROVED_BY: user）
类型：V1 V2 P1 P2 POSS BACKEND CFOPS
必填字段（缺一不予提交）：
  V1/V2/P1/P2：BASE_ASSET（已落地资产 id）、HYPOTHESIS、BENEFIT、CAP（token 上限）、WHY_WORTH
  POSS：BENEFITS（利益）、RISKS（风险）、DIRECTION（探索方向）、APPROACH（思路）、STATEMENT（声明：不改变 L5、不作为变体偷跑）
  BACKEND：KIND（MECHANISM/ABOLISH_WORKER/NEW_WORKER）、TARGET、REASON、BENEFITS、RISKS、ROLLBACK
  CFOPS（Cloudflare 额外配置操作明细：KV、CORS、生命周期、Access、绑定等）：TARGET、OPERATIONS（逐步操作）、WHY、RISKS、ROLLBACK；无需 Gemini 复核，用户批准即可
并且：同步声明 DRIVE_SYNCED: yes（Drive 与 GitHub 双端一致，附 SHA256）"""
import re, sys, subprocess, os, json, fnmatch

REQ = {
    'V1': ['BASE_ASSET', 'HYPOTHESIS', 'BENEFIT', 'CAP', 'WHY_WORTH'],
    'V2': ['BASE_ASSET', 'HYPOTHESIS', 'BENEFIT', 'CAP', 'WHY_WORTH'],
    'P1': ['BASE_ASSET', 'HYPOTHESIS', 'BENEFIT', 'CAP', 'WHY_WORTH'],
    'P2': ['BASE_ASSET', 'HYPOTHESIS', 'BENEFIT', 'CAP', 'WHY_WORTH'],
    'POSS': ['BENEFITS', 'RISKS', 'DIRECTION', 'APPROACH', 'STATEMENT'],
    'BACKEND': ['KIND', 'TARGET', 'REASON', 'BENEFITS', 'RISKS', 'ROLLBACK'],
    'CFOPS': ['TARGET', 'OPERATIONS', 'WHY', 'RISKS', 'ROLLBACK'],
}
COMMON = ['DRIVE_SYNCED', 'SHA256']


def git(*a, ok=False):
    r = subprocess.run(['git', '-c', 'core.quotepath=false', *a], capture_output=True, text=True)
    if r.returncode and not ok:
        sys.exit('git %s 失败：%s' % (' '.join(a), r.stderr.strip()))
    return r.stdout if r.returncode == 0 else ''


def fields(t):
    d = {}
    for m in re.finditer(r'^([A-Z_0-9]+):[ \t]*(.*)$', t, re.M):
        d[m.group(1)] = m.group(2).strip()
    # 允许多行字段：以 "KEY:" 开头、值写在下面的缩进/普通行里
    for k in re.findall(r'^([A-Z_0-9]+):[ \t]*$', t, re.M):
        m = re.search(r'^%s:[ \t]*\n((?:(?![A-Z_0-9]+:).*\n?)+)' % k, t, re.M)
        if m and m.group(1).strip():
            d[k] = m.group(1).strip()
    return d


def check_request(path, typ, text):
    err = []
    F = fields(text)
    for k in REQ[typ] + COMMON:
        if not F.get(k):
            err.append('%s 缺少必填字段 %s（缺一不予提交）' % (path, k))
    if F.get('DRIVE_SYNCED', '').lower() != 'yes':
        err.append('%s 未声明 Drive 与 GitHub 双端同步（DRIVE_SYNCED: yes）' % path)
    if re.search(r'^STATUS:\s*APPROVED', text, re.M):
        err.append('%s 不得自行写 STATUS: APPROVED（批准只能来自用户的 approval 文件）' % path)
    if typ == 'POSS':
        for k in ('BENEFITS', 'RISKS'):
            if F.get(k) and len(F[k]) < 20:
                err.append('%s 的 %s 过于简略：必须真实客观地写出（利益与风险都要有内容）' % (path, k))
        s = F.get('STATEMENT', '')
        if not ('不改变' in s and 'L5' in s and ('变体' in s)):
            err.append('%s 的 STATEMENT 必须声明：提交不改变 L5；不会作为变体偷跑' % path)
    if typ == 'BACKEND' and F.get('KIND') not in ('MECHANISM', 'ABOLISH_WORKER', 'NEW_WORKER'):
        err.append('%s 的 KIND 必须是 MECHANISM / ABOLISH_WORKER / NEW_WORKER' % path)
    return err


def main(base, head, branch):
    err = []
    role = branch.split('/')[0]
    changed = [l.split('\t') for l in git('diff', '--name-status', '-M', '%s...%s' % (base, head)).splitlines() if l]
    for c in changed:
        st, f = c[0][0], c[-1]
        m = re.match(r'^requests/(V1|V2|P1|P2|POSS|BACKEND|CFOPS)/([^/]+)\.(request|review|approval)\.md$', f)
        if f.startswith('requests/') and f.endswith('/README.md'):
            continue
        if f.startswith('requests/') and not m:
            err.append('%s：不符合命名 requests/<类型>/<id>.(request|review|approval).md' % f)
            continue
        if not m:
            continue
        typ, rid, kind = m.groups()
        if kind == 'request':
            if role not in ('ag', 'cu', 'ag-u', 'cu-u'):
                err.append('%s：只有施工方可以提交申请' % f)
            if st != 'A':
                err.append('%s：申请提交后不得修改或删除（只能新增）' % f)
            else:
                err += check_request(f, typ, git('show', '%s:%s' % (head, f), ok=True))
        elif kind == 'review' and role != 'design':
            err.append('%s：复核只能由 Gemini（design 分支）写' % f)
        elif kind == 'approval':
            if role != 'gov':
                err.append('%s：批准只能由用户（gov 分支）写' % f)
            elif 'APPROVED_BY: user' not in git('show', '%s:%s' % (head, f), ok=True):
                err.append('%s：批准文件缺少 APPROVED_BY: user' % f)
            if typ != 'CFOPS' and not git('show', '%s:requests/%s/%s.review.md' % (head, typ, rid), ok=True):
                err.append('%s：没有 Gemini 复核（%s.review.md）不得批准' % (f, rid))
    # 跑之前必须有批准：V/P 的沙箱运行
    for c in changed:
        f = c[-1]
        m = re.match(r'^u-runs/(?:ag|cu)/VP/(V1|V2|P1|P2)/([^/]+)/', f)
        if m and not git('show', '%s:requests/%s/%s.approval.md' % (base, m.group(1), m.group(2)), ok=True):
            err.append('%s：对应申请没有用户批准（base 中缺 requests/%s/%s.approval.md），不得开跑' % (f, m.group(1), m.group(2)))
    # 后端：worker/契约机制改动必须有批准的 BACKEND 申请
    touched = [c[-1] for c in changed if c[-1].startswith(('workers/', 'contracts/'))]
    if touched and role in ('ag', 'cu'):
        ref = git('show', '%s:delivery/%s/BACKEND_APPROVAL.txt' % (head, branch.replace('/', '-')), ok=True)
        m = re.search(r'^REQUEST:\s*(\S+)', ref or '', re.M)
        if not m:
            err.append('改动了 workers/ 或 contracts/（%s…）：必须在 delivery/%s/BACKEND_APPROVAL.txt 写 REQUEST: <BACKEND 申请 id>' % (touched[0], branch.replace('/', '-')))
        elif not git('show', '%s:requests/BACKEND/%s.approval.md' % (base, m.group(1)), ok=True):
            err.append('后端改动没有用户批准（base 中缺 requests/BACKEND/%s.approval.md）' % m.group(1))
    # 受保护的源数据：任何施工方都不得改
    pd = 'protected-data.json'
    cfg = json.loads(git('show', '%s:%s' % (head, pd), ok=True) or '{"globs": []}')
    if role in ('ag', 'cu', 'ag-u', 'cu-u'):
        for c in changed:
            f = c[-1]
            if any(fnmatch.fnmatch(f, g) for g in cfg.get('globs', [])):
                err.append('%s：属于受保护的现有源数据（如 shipping details），不可修改' % f)
    for e in err:
        print('FAIL:', e)
    if not err:
        print('OK: requests passed')
    return 1 if err else 0


if __name__ == '__main__':
    if len(sys.argv) != 5 or sys.argv[1] != 'check':
        sys.exit(__doc__)
    sys.exit(main(sys.argv[2], sys.argv[3], sys.argv[4]))
