#!/usr/bin/env python3
"""申请与可能性请求校验（变体 V1/V2、精细度 P1/P2、软特效、可能性 POSS、后端 BACKEND）。
  check <base> <head> <branch>    CI：校验新增/修改的申请文件结构；校验角色写权限；校验"跑之前必须有批准"
文件命名（仓库 requests/<类型>/<id>.*；Drive 同步一份）：
  <id>.request.md   申请（Antigravity 写；只能新增，提交后不得改）
  <id>.review.md    Gemini 复核（design 分支写）
  <id>.approval.md  用户批准（gov 分支写；含 APPROVED_BY: user）
类型：V1 V2 P1 P2 POSS BACKEND CFOPS PROJECT
  PROJECT（立项，配额纪律 15）：PROJECT、GOAL、CLASS(STYLE|INTERACT|VARIANT|PRECISION|NEW)、ASSET(Bundle|MTO|B-*|F-*)、BREAKDOWN 各步之和=QUOTA_PCT、QUOTA_PCT、QUOTA_TOKENS、QUOTA_USD、STEPS、OVER_STANDARD、BREAKDOWN、STOP；无需 Gemini 复核，用户批准即可；完工回写 <id>.actual.md（ACTUAL_PCT、ACTUAL_TOKENS、ESTIMATED_PCT，批准后才可回写）
必填字段（缺一不予提交）：
  V1/V2/P1/P2：BASE_ASSET（已落地资产 id）、KIND（M-E|M-P|M-S|W|F）、TIER_SCOPE（r1|r2|r3|ALL）、HYPOTHESIS、BENEFIT、CAP（token 上限）、WHY_WORTH
  POSS：BENEFITS（利益）、RISKS（风险）、DIRECTION（探索方向）、APPROACH（思路）、STATEMENT（声明：不改变 L5、不作为变体偷跑）
  BACKEND：KIND（MECHANISM/ABOLISH_WORKER/NEW_WORKER）、TARGET、REASON、BENEFITS、RISKS、ROLLBACK；v3.9 起无需 Gemini 复核，用户批准即可；改 workers/ 的每一轮须有 WORKER_SANDBOX_R<n>.md
  CFOPS（Cloudflare 额外配置操作明细：KV、CORS、生命周期、Access、绑定等）：TARGET、OPERATIONS（逐步操作）、WHY、RISKS、ROLLBACK；无需 Gemini 复核，用户批准即可
并且：同步声明 DRIVE_SYNCED: yes（Drive 与 GitHub 双端一致，附 SHA256）"""
import re, sys, subprocess, os, json, fnmatch

REQ = {
    'V1': ['BASE_ASSET', 'KIND', 'TIER_SCOPE', 'HYPOTHESIS', 'BENEFIT', 'CAP', 'WHY_WORTH'],
    'V2': ['BASE_ASSET', 'KIND', 'TIER_SCOPE', 'HYPOTHESIS', 'BENEFIT', 'CAP', 'WHY_WORTH'],
    'P1': ['BASE_ASSET', 'KIND', 'TIER_SCOPE', 'HYPOTHESIS', 'BENEFIT', 'CAP', 'WHY_WORTH'],
    'P2': ['BASE_ASSET', 'KIND', 'TIER_SCOPE', 'HYPOTHESIS', 'BENEFIT', 'CAP', 'WHY_WORTH'],
    'POSS': ['BENEFITS', 'RISKS', 'DIRECTION', 'APPROACH', 'STATEMENT'],
    'P3': ['TARGET', 'BASELINE_SCORE', 'TARGET_SCORE', 'EST_MSGS_CODEX', 'STATEMENT'],
    'BACKEND': ['KIND', 'TARGET', 'REASON', 'BENEFITS', 'RISKS', 'ROLLBACK'],
    'CFOPS': ['TARGET', 'OPERATIONS', 'WHY', 'RISKS', 'ROLLBACK'],
    'PROJECT': ['PROJECT', 'GOAL', 'CLASS', 'ASSET', 'QUOTA_PCT', 'QUOTA_TOKENS', 'QUOTA_USD', 'STEPS', 'OVER_STANDARD', 'BREAKDOWN', 'STOP'],
}
STD_CAP = {'STYLE': (0.3, 5), 'INTERACT': (1.5, 15), 'VARIANT': (0.8, 10), 'PRECISION': (2.0, 20)}   # 15 §6：(封顶%, 步数)
ASSET_OK = re.compile(r'^(Bundle|MTO|B-(r1|r2|r3|V1|V2|P1|P2)|F-(softfx|V1|V2|P1|P2))$')
ACTUAL_REQ = ['ACTUAL_PCT', 'ACTUAL_TOKENS', 'ESTIMATED_PCT']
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
    if typ in ('V1', 'V2', 'P1', 'P2'):
        if F.get('KIND') not in ('M-E', 'M-P', 'M-S', 'W', 'F'):
            err.append('%s 的 KIND 必须是 M-E / M-P / M-S / W / F（17 §1）' % path)
        if F.get('TIER_SCOPE') not in ('r1', 'r2', 'r3', 'ALL'):
            err.append('%s 的 TIER_SCOPE 必须是 r1 / r2 / r3 / ALL（17 §3）' % path)
    if typ == 'PROJECT':
        cls = F.get('CLASS', '')
        if not ASSET_OK.match(F.get('ASSET', '')):
            err.append('%s 的 ASSET 不合法（Bundle|MTO|B-r1..r3|B-V1/V2/P1/P2|F-softfx|F-V1/V2/P1/P2；S 智能模型挂起不可立项）' % path)
        try:
            bd = [float(x) for x in re.findall(r'≈\s*([0-9.]+)\s*%', F.get('BREAKDOWN', ''))]
            q = float(F.get('QUOTA_PCT', '').rstrip('%'))
            if not bd:
                err.append('%s 的 BREAKDOWN 每步须写 ≈a%%' % path)
            elif abs(sum(bd) - q) > 0.05:
                err.append('%s 的 BREAKDOWN 各步之和 %.2f%% 与 QUOTA_PCT %.2f%% 不符（误差应 ≤0.05）' % (path, sum(bd), q))
        except ValueError:
            pass
        if cls not in STD_CAP and cls != 'NEW':
            err.append('%s 的 CLASS 必须是 STYLE / INTERACT / VARIANT / PRECISION / NEW' % path)
        try:
            pct, steps = float(F.get('QUOTA_PCT', '').rstrip('%')), int(F.get('STEPS', ''))
        except ValueError:
            err.append('%s 的 QUOTA_PCT / STEPS 必须是数字' % path)
        else:
            over = F.get('OVER_STANDARD', '').startswith('是')
            if F.get('OVER_STANDARD', '')[:1] not in ('是', '否'):
                err.append('%s 的 OVER_STANDARD 必须写 否 或 是（+N%%）' % path)
            elif cls in STD_CAP:
                cap, mx = STD_CAP[cls]
                exceeds = pct > cap or steps > mx
                if not over and exceeds:
                    err.append('%s 标了"否"，但 %s%% / %s 步超过 %s 封顶（%s%% / %s 步）' % (path, pct, steps, cls, cap, mx))
                if over and not exceeds:
                    err.append('%s 标了"是"，但未超过 %s 封顶（%s%% / %s 步），无需立项' % (path, cls, cap, mx))
            elif cls == 'NEW' and over:
                pass
    if typ == 'BACKEND' and F.get('KIND') not in ('MECHANISM', 'ABOLISH_WORKER', 'NEW_WORKER'):
        err.append('%s 的 KIND 必须是 MECHANISM / ABOLISH_WORKER / NEW_WORKER' % path)
    return err


def main(base, head, branch):
    err = []
    role = branch.split('/')[0]
    changed = [l.split('\t') for l in git('diff', '--name-status', '-M', '%s...%s' % (base, head)).splitlines() if l]
    for c in changed:
        st, f = c[0][0], c[-1]
        m = re.match(r'^requests/(V1|V2|P1|P2|P3|POSS|BACKEND|CFOPS|PROJECT)/([^/]+)\.(request|review|approval|actual|deferred)\.md$', f)
        if f.startswith('requests/') and f.endswith('/README.md'):
            continue
        if f.startswith('requests/') and not m:
            err.append('%s：不符合命名 requests/<类型>/<id>.(request|review|approval).md' % f)
            continue
        if not m:
            continue
        typ, rid, kind = m.groups()
        if kind == 'request':
            if role not in ('ag', 'cu', 'ag-u', 'cu-u', 'cx', 'cx-u', 'cx-p3'):
                err.append('%s：只有施工方可以提交申请' % f)
            if st != 'A':
                err.append('%s：申请提交后不得修改或删除（只能新增）' % f)
            else:
                err += check_request(f, typ, git('show', '%s:%s' % (head, f), ok=True))
        elif kind == 'actual':
            if typ != 'PROJECT':
                err.append('%s：只有 PROJECT 有 .actual.md' % f)
            elif role not in ('ag', 'cu', 'ag-u', 'cu-u', 'cx', 'cx-u', 'cx-p3'):
                err.append('%s：完工回写只能由施工方写' % f)
            else:
                if not git('show', '%s:requests/PROJECT/%s.approval.md' % (base, rid), ok=True):
                    err.append('%s：立项未获批准（base 中缺 requests/PROJECT/%s.approval.md），不得回写/开跑' % (f, rid))
                a = fields(git('show', '%s:%s' % (head, f), ok=True))
                for k in ACTUAL_REQ:
                    if not a.get(k):
                        err.append('%s 缺少 %s' % (f, k))
        elif kind == 'review' and role != 'design':
            err.append('%s：复核只能由 Gemini（design 分支）写' % f)
        elif kind == 'approval':
            if role != 'gov':
                err.append('%s：批准只能由用户（gov 分支）写' % f)
            elif 'APPROVED_BY: user' not in git('show', '%s:%s' % (head, f), ok=True):
                err.append('%s：批准文件缺少 APPROVED_BY: user' % f)
            if typ not in ('CFOPS', 'PROJECT', 'BACKEND') and not git('show', '%s:requests/%s/%s.review.md' % (head, typ, rid), ok=True):
                err.append('%s：没有 Gemini 复核（%s.review.md）不得批准' % (f, rid))
    # 跑之前必须有批准：V/P 的沙箱运行
    for c in changed:
        f = c[-1]
        m = re.match(r'^u-runs/(?:ag|cu|cx)/VP/(V1|V2|P1|P2)/([^/]+)/', f)
        if m and not git('show', '%s:requests/%s/%s.approval.md' % (base, m.group(1), m.group(2)), ok=True):
            err.append('%s：对应申请没有用户批准（base 中缺 requests/%s/%s.approval.md），不得开跑' % (f, m.group(1), m.group(2)))
    # 后端：worker/契约机制改动必须有批准的 BACKEND 申请
    touched = [c[-1] for c in changed if c[-1].startswith(('workers/', 'contracts/'))]
    if touched and role in ('ag', 'cu', 'cx'):
        ref = git('show', '%s:delivery/%s/BACKEND_APPROVAL.txt' % (head, branch.replace('/', '-')), ok=True)
        m = re.search(r'^REQUEST:\s*(\S+)', ref or '', re.M)
        if not m:
            err.append('改动了 workers/ 或 contracts/（%s…）：必须在 delivery/%s/BACKEND_APPROVAL.txt 写 REQUEST: <BACKEND 申请 id>' % (touched[0], branch.replace('/', '-')))
        elif not git('show', '%s:requests/BACKEND/%s.approval.md' % (base, m.group(1)), ok=True):
            err.append('后端改动没有用户批准（base 中缺 requests/BACKEND/%s.approval.md）' % m.group(1))
    # worker 每轮沙盒：改 workers/ 的施工分支，本次必须新增/更新 verify/<ag|cu>/WORKER_SANDBOX_R<n>.md，未通过项须说明（14 §4-0）
    if [c for c in changed if c[-1].startswith('workers/')] and role in ('ag', 'cu', 'cx'):
        sb = [c[-1] for c in changed if re.match(r'^verify/(ag|cu|cx)/WORKER_SANDBOX_R\d+\.md$', c[-1]) and c[0][0] != 'D']
        if not sb:
            err.append('改动了 workers/：本轮必须提交 verify/cx/WORKER_SANDBOX_R<n>.md（每一轮一次沙盒，14 §4-0；Codex 自行完成）')
        for f in sb:
            t = git('show', '%s:%s' % (head, f), ok=True)
            F2 = fields(t)
            if F2.get('SANDBOX') not in ('PASS', 'PARTIAL', 'FAIL'):
                err.append('%s：SANDBOX 必须是 PASS / PARTIAL / FAIL' % f)
            for k in ('ROUND', 'WORKER'):
                if not F2.get(k):
                    err.append('%s 缺少 %s' % (f, k))
            fails = re.findall(r'^TEST\|([^|]+)\|FAIL', t, re.M)
            unres = re.findall(r'^UNRESOLVED:\s*([^:]+):\s*(\S.*)$', t, re.M)
            named = {u[0].strip() for u in unres}
            for n in fails:
                if n.strip() not in named:
                    err.append('%s：未通过项「%s」缺少 UNRESOLVED: %s: <原因> 说明' % (f, n.strip(), n.strip()))
            if F2.get('SANDBOX') == 'PASS' and fails:
                err.append('%s：标了 PASS 但存在 FAIL 项' % f)
    # 受保护的源数据：任何施工方都不得改
    pd = 'protected-data.json'
    cfg = json.loads(git('show', '%s:%s' % (head, pd), ok=True) or '{"globs": []}')
    if role in ('ag', 'cu', 'ag-u', 'cu-u', 'cx', 'cx-u', 'cx-p3'):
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
