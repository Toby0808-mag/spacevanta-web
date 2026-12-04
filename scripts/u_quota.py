#!/usr/bin/env python3
"""U 系列自动迭代：token 限额 + 空转警报（Antigravity 自动跑；不含 Gemini 自身消耗）。
  check-sheet <方向单.md>                       校验方向单（总额、四个池、方向档位与上限）
  check-runs  <方向单.md> <运行记录.md…>         校验运行记录（单方向/池/总额不超）
  round-close <事项目录> <方向单> <轮次> <运行记录…>  收轮：判定是否空转，写 ROUNDS.md / ALERT / RETURN_TO_GEMINI
  round-gate  <base> <head> [分支]               CI：上一轮空转且无你的重新批准，不得开下一轮；两轮空转后须 Gemini 重做 U1

方向单头部：
  PROFILE: model|template|sfx           # 模型资产 1M / 网页模板 500k / 软特效 250k（每轮上限，我的配置，可调）
  TOKEN_QUOTA / POOL_OVERHEAD / POOL_DIRECTIONS / POOL_FOLLOWUP / POOL_SUBMIT_RESERVE
  DIR|<id>|<类型 缺陷/功能/展示>|<owner ag/cx>|<档位 S/M/L>|<上限>|<描述>
运行记录：SHEET / DIR_ID / POOL: DIRECTIONS|FOLLOWUP / TOKENS_USED / RESULT
RESULT 取值：有结论·正向 / 有结论·负向 / 无结论 / 额度截停（前两者算"有结论"；全部为后两者＝空转）"""
import re, sys, os, subprocess, datetime

PROFILES = {
    'model':    dict(total=1_000_000, pools=dict(POOL_OVERHEAD=50_000, POOL_DIRECTIONS=750_000, POOL_FOLLOWUP=150_000, POOL_SUBMIT_RESERVE=50_000),
                     tiers=dict(S=40_000, M=75_000, L=150_000)),
    'template': dict(total=500_000, pools=dict(POOL_OVERHEAD=25_000, POOL_DIRECTIONS=375_000, POOL_FOLLOWUP=75_000, POOL_SUBMIT_RESERVE=25_000),
                     tiers=dict(S=20_000, M=40_000, L=75_000)),
    'sfx':      dict(total=250_000, pools=dict(POOL_OVERHEAD=15_000, POOL_DIRECTIONS=175_000, POOL_FOLLOWUP=40_000, POOL_SUBMIT_RESERVE=20_000),
                     tiers=dict(S=10_000, M=20_000, L=40_000)),
}
POOLS = list(PROFILES['model']['pools'])
CONCLUSIVE = ('有结论·正向', '有结论·负向')


def num(x):
    return int(str(x).replace(',', '').replace('_', '').strip())


def git(*a, ok=False):
    r = subprocess.run(['git', '-c', 'core.quotepath=false', *a], capture_output=True, text=True)
    if r.returncode and not ok:
        sys.exit('git %s 失败：%s' % (' '.join(a), r.stderr.strip()))
    return r.stdout if r.returncode == 0 else ''


def parse_sheet(path):
    t = open(path, encoding='utf-8').read()
    f = {}
    m = re.search(r'^PROFILE:\s*(\w+)', t, re.M)
    f['PROFILE'] = m.group(1) if m else None
    for k in ['TOKEN_QUOTA'] + POOLS:
        m = re.search(r'^%s:\s*([\d,_]+)' % k, t, re.M)
        f[k] = num(m.group(1)) if m else None
    dirs = {}
    for l in t.splitlines():
        if l.startswith('DIR|'):
            p = [x.strip() for x in l.split('|')]
            if len(p) >= 6:
                dirs[p[1]] = dict(type=p[2], owner=p[3], tier=p[4], cap=num(p[5]) if p[5].replace(',', '').isdigit() else None)
    return f, dirs


def check_sheet(path):
    f, dirs = parse_sheet(path)
    err = []
    if f['PROFILE'] not in PROFILES:
        return ['缺少或无效的 PROFILE（model/template/sfx）']
    P = PROFILES[f['PROFILE']]
    for k in ['TOKEN_QUOTA'] + POOLS:
        if f[k] is None:
            err.append('缺少 %s' % k)
    if err:
        return err
    if f['TOKEN_QUOTA'] > P['total']:
        err.append('总限额 %d 超过 %s 档每轮上限 %d' % (f['TOKEN_QUOTA'], f['PROFILE'], P['total']))
    for k in POOLS:
        if f[k] > P['pools'][k]:
            err.append('%s=%d 超过 %s 档的 %d' % (k, f[k], f['PROFILE'], P['pools'][k]))
    if sum(f[k] for k in POOLS) > f['TOKEN_QUOTA']:
        err.append('四个池之和 %d 超过总限额 %d' % (sum(f[k] for k in POOLS), f['TOKEN_QUOTA']))
    if not dirs:
        err.append('没有任何方向（DIR|…）')
    tot = 0
    for i, d in dirs.items():
        if d['tier'] not in P['tiers']:
            err.append('方向 %s 档位必须是 S/M/L' % i)
            continue
        if d['cap'] is None or d['cap'] > P['tiers'][d['tier']]:
            err.append('方向 %s 上限 %s 超过 %s 档的上限 %d' % (i, d['cap'], d['tier'], P['tiers'][d['tier']]))
        if d['owner'] not in ('ag', 'cu', 'cx'):
            err.append('方向 %s 的 owner 必须是 ag 或 cx（cu 已暂停）' % i)
        tot += d['cap'] or 0
    if tot > f['POOL_DIRECTIONS']:
        err.append('所有方向上限之和 %d 超过方向池 %d' % (tot, f['POOL_DIRECTIONS']))
    return err


def read_run(r):
    t = open(r, encoding='utf-8').read()
    g = lambda k: (re.search(r'^%s:\s*(.+)$' % k, t, re.M) or [None, ''])[1].strip()
    return g('DIR_ID'), g('POOL').upper(), g('TOKENS_USED'), g('RESULT')


def check_runs(sheet, runs):
    f, dirs = parse_sheet(sheet)
    err = check_sheet(sheet)
    used = {'DIRECTIONS': 0, 'FOLLOWUP': 0}
    per = {}
    for r in runs:
        did, pool, tok, res = read_run(r)
        if not (did and pool and tok.replace(',', '').isdigit() and res):
            err.append('%s 缺少 DIR_ID/POOL/TOKENS_USED/RESULT（无论有无结论都必须填写）' % r)
            continue
        if did not in dirs:
            err.append('%s 的方向 %s 不在方向单里' % (r, did))
            continue
        if pool not in used:
            err.append('%s 的 POOL 必须是 DIRECTIONS 或 FOLLOWUP' % r)
            continue
        if res not in CONCLUSIVE + ('无结论', '额度截停'):
            err.append('%s 的 RESULT 取值无效：%s' % (r, res))
        used[pool] += num(tok)
        if pool == 'DIRECTIONS':
            per[did] = per.get(did, 0) + num(tok)
    for did, n in per.items():
        if dirs[did]['cap'] is not None and n > dirs[did]['cap']:
            err.append('方向 %s 用了 %d，超过其上限 %d' % (did, n, dirs[did]['cap']))
    if f.get('POOL_DIRECTIONS') is not None and used['DIRECTIONS'] > f['POOL_DIRECTIONS']:
        err.append('方向池用了 %d，超过 %d' % (used['DIRECTIONS'], f['POOL_DIRECTIONS']))
    if f.get('POOL_FOLLOWUP') is not None and used['FOLLOWUP'] > f['POOL_FOLLOWUP']:
        err.append('复核/追加池用了 %d，超过 %d' % (used['FOLLOWUP'], f['POOL_FOLLOWUP']))
    return err, used


def rounds_path(d):
    return os.path.join(d, 'ROUNDS.md')


def read_rounds(text):
    out = []
    for l in (text or '').splitlines():
        p = l.split('|')
        if p[0] == 'ROUND' and len(p) >= 5:
            out.append(dict(n=int(p[1]), at=p[2], status=p[3], tokens=p[4]))
    return out


def cmd_round_close(d, sheet, n, runs):
    err, used = check_runs(sheet, runs)
    for e in err:
        print('FAIL:', e)
    if err:
        sys.exit(1)
    results = [read_run(r)[3] for r in runs]
    idle = not any(x in CONCLUSIVE for x in results)
    p = rounds_path(d)
    text = open(p, encoding='utf-8').read() if os.path.exists(p) else '# 轮次记录（ROUND|轮次|时间|OK/IDLE|已用 token）\n'
    prev = read_rounds(text)
    now = datetime.datetime.now().strftime('%Y-%m-%d %H:%M')
    text += 'ROUND|%d|%s|%s|%d\n' % (int(n), now, 'IDLE' if idle else 'OK', used['DIRECTIONS'] + used['FOLLOWUP'])
    os.makedirs(d, exist_ok=True)
    open(p, 'w', encoding='utf-8').write(text)
    print('第 %s 轮：%s（已用 %d token；有结论 %d / %d 个方向记录）' % (n, '空转' if idle else '正常', used['DIRECTIONS'] + used['FOLLOWUP'],
                                                          sum(1 for x in results if x in CONCLUSIVE), len(results)))
    if idle:
        a = os.path.join(d, 'ALERT_IDLE_R%s.md' % n)
        open(a, 'w', encoding='utf-8').write(
            '# 警报：第 %s 轮空转\n\n状态：等待用户重新批准（`RESUME_APPROVED_R%s.md`，由用户提交）才可继续下一轮。\n\n'
            '## 为什么空转（必须逐方向填写，不得留空）\n' % (n, n) +
            ''.join('- 方向 %s：结果=%s；原因类别=（方向不可测/工具失败/额度不足/重复已失败路线/其他）；说明=\n' % (read_run(r)[0], read_run(r)[3]) for r in runs))
        print('⛔ 已写 %s：请填写空转原因，并等待你的重新批准。' % a)
        if prev and prev[-1]['status'] == 'IDLE':
            rr = os.path.join(d, 'RETURN_TO_GEMINI_R%s.md' % n)
            open(rr, 'w', encoding='utf-8').write(
                '# 退回 Gemini：连续两轮空转\n\n第 %d 轮与第 %s 轮均空转。已记录，**退回 Gemini 重做 U1**（新方向单须写明 `REDO_OF_RETURN: R%s`，旧方向单作废）。\n' % (prev[-1]['n'], n, n))
            print('⛔ 连续两轮空转：已写 %s，退回 Gemini 重做 U1。请同时在学习记录里记一条 TRY。' % rr)
    return 0


def cmd_round_gate(base, head, branch=""):
    err = []
    changed = git('diff', '--name-only', '%s...%s' % (base, head)).splitlines()
    runs = [c for c in changed if re.match(r'^u-runs/(ag|cu|cx)/[^/]+/R\d+/U1_run_[^/]*\.md$', c)]
    for c in changed:
        if re.search(r'/RESUME_APPROVED_R\d+\.md$', c) and not branch.startswith('gov/'):
            err.append('%s：只有用户（gov 分支）可以写重新批准文件' % c)
    for r in runs:
        m = re.match(r'^(u-runs/(?:ag|cu|cx)/[^/]+)/R(\d+)/', r)
        d, n = m.group(1), int(m.group(2))
        rounds = read_rounds(git('show', '%s:%s/ROUNDS.md' % (base, d), ok=True))
        if n > 1:
            prev = [x for x in rounds if x['n'] == n - 1]
            if not prev:
                err.append('%s：第 %d 轮尚未收轮（round-close），不得开第 %d 轮' % (r, n - 1, n))
            elif prev[-1]['status'] == 'IDLE':
                if not git('show', '%s:%s/RESUME_APPROVED_R%d.md' % (base, d, n - 1), ok=True):
                    err.append('%s：第 %d 轮空转，缺少用户的重新批准 RESUME_APPROVED_R%d.md，不得继续' % (r, n - 1, n - 1))
            if len(rounds) >= 2 and rounds[-1]['status'] == 'IDLE' and rounds[-2]['status'] == 'IDLE':
                tree = git('ls-tree', '-r', '--name-only', head).splitlines()
                sheets = [x for x in tree if re.search(r'/U/R%d/U1_.*方向单\.md$' % n, x)]
                ok = any('REDO_OF_RETURN' in (git('show', '%s:%s' % (head, x), ok=True) or '') for x in sheets)
                if not ok:
                    err.append('%s：连续两轮空转，须由 Gemini 重做 U1（第 %d 轮方向单含 REDO_OF_RETURN）后才可继续' % (r, n))
        sh = re.search(r'^SHEET:\s*(\S+)', git('show', '%s:%s' % (head, r), ok=True) or '', re.M)
        if sh and not re.search(r'/R%d/' % n, sh.group(1)):
            err.append('%s：SHEET 必须是第 %d 轮自己的方向单（路径含 /R%d/）' % (r, n, n))
    for e in sorted(set(err)):
        print('FAIL:', e)
    if not err:
        print('OK: round-gate passed')
    return 1 if err else 0


if __name__ == '__main__':
    a = sys.argv[1:]
    if len(a) == 2 and a[0] == 'check-sheet':
        e = check_sheet(a[1])
    elif len(a) >= 3 and a[0] == 'check-runs':
        e, u = check_runs(a[1], a[2:])
        print('方向池已用 %d，复核/追加池已用 %d' % (u['DIRECTIONS'], u['FOLLOWUP']))
    elif len(a) >= 5 and a[0] == 'round-close':
        sys.exit(cmd_round_close(a[1], a[2], a[3], a[4:]))
    elif len(a) in (3, 4) and a[0] == 'round-gate':
        sys.exit(cmd_round_gate(a[1], a[2], a[3] if len(a) == 4 else ''))
    else:
        sys.exit(__doc__)
    for x in e:
        print('FAIL:', x)
    print('OK: u-quota passed' if not e else '')
    sys.exit(1 if e else 0)
