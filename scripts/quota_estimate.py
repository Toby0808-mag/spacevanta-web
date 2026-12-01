#!/usr/bin/env python3
"""立项估算可视化（配额纪律 15 §5A）：把 PROJECT 申请画成一页图 + 终端文字版，便于检查。
  quota_estimate.py <id.request.md> [--ledger quota/LEDGER.md] [--actual <id.actual.md>] [--out <id.estimate.html>] [--today YYYY-MM-DD]
展示：各步花费条形、与 Standard 封顶对比、本周池（已用/本次/剩余）、步数；有 --actual 时逐步"预估 vs 实际"。
零依赖（只用标准库），HTML 自包含。"""
import re, sys, argparse, datetime, html

STD = {'STYLE': (0.3, 5), 'INTERACT': (1.5, 15), 'VARIANT': (0.8, 10), 'PRECISION': (2.0, 20)}
POOL = {'AB': ('AB 池', 30.0), 'F': ('软特效池', 12.0)}
TOK_PER_PCT = 4_200_000   # 1% ≈ 420 万 token（100% ≈ 4.2 亿）


def fields(t):
    d = {}
    for m in re.finditer(r'^([A-Z_0-9]+):[ \t]*(.*)$', t, re.M):
        d[m.group(1)] = m.group(2).strip()
    for k in re.findall(r'^([A-Z_0-9]+):[ \t]*$', t, re.M):
        m = re.search(r'^%s:[ \t]*\n((?:(?![A-Z_0-9]+:).*\n?)+)' % k, t, re.M)
        if m and m.group(1).strip():
            d[k] = m.group(1).strip()
    return d


def steps(txt):
    out = []
    for l in (txt or '').splitlines():
        m = re.match(r'^\s*(\d+)\)\s*(.*?)\s*≈\s*([0-9.]+)\s*%', l)
        if m:
            out.append((m.group(1), m.group(2), float(m.group(3))))
    return out


def pool_of(asset):
    return 'F' if asset.startswith('F-') else 'AB'


def week_used(ledger, pool, today):
    mon = today - datetime.timedelta(days=today.weekday())
    used = 0.0
    try:
        for l in open(ledger, encoding='utf-8'):
            p = l.strip().split('|')
            if len(p) >= 7 and re.match(r'\d{4}-\d\d-\d\d', p[0]):
                d = datetime.date.fromisoformat(p[0][:10])
                if d >= mon and ('F' if p[2].strip() == 'F' else 'AB') == pool:
                    used += float(p[5])
    except FileNotFoundError:
        pass
    return used


def bar(v, mx, w=30):
    n = 0 if mx <= 0 else max(1 if v > 0 else 0, round(w * min(v, mx) / mx))
    return '█' * n + '░' * (w - n)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('req'); ap.add_argument('--ledger', default='quota/LEDGER.md')
    ap.add_argument('--actual'); ap.add_argument('--out'); ap.add_argument('--today')
    a = ap.parse_args()
    F = fields(open(a.req, encoding='utf-8').read())
    A = fields(open(a.actual, encoding='utf-8').read()) if a.actual else {}
    today = datetime.date.fromisoformat(a.today) if a.today else datetime.date.today()
    S = steps(F.get('BREAKDOWN'))
    AS = {n: v for n, _, v in steps(A.get('ACTUAL_BREAKDOWN'))}
    q = float(F.get('QUOTA_PCT', '0').rstrip('%')); nsteps = int(F.get('STEPS', '0') or 0)
    cls = F.get('CLASS', ''); cap, mx = STD.get(cls, (None, None))
    pool = pool_of(F.get('ASSET', '')); pname, plim = POOL[pool]
    used = week_used(a.ledger, pool, today); left = plim - used - q
    scale = max([q, cap or 0, 0.01] + [v for _, _, v in S] + list(AS.values()))
    L = ['【%s】%s  类别 %s  资产 %s' % ('立项估算', F.get('PROJECT', ''), cls, F.get('ASSET', '')),
         '本次预估 %.2f%%（≈%s token）  步数 %d%s' % (q, format(round(q * TOK_PER_PCT), ','), nsteps, '' if mx is None else '  / 封顶 %.1f%%·%d 步' % (cap, mx))]
    L.append('Standard 封顶对比：' + ('NEW 新类型，无 Standard，须立项' if cap is None else ('超出 +%.2f%%' % (q - cap) if q > cap else '在封顶内') + ('；步数超 %d' % (nsteps - mx) if nsteps > mx else '')))
    L.append('')
    for n, t, v in S:
        s = '%s) %-24s %s %.2f%%（≈%s）' % (n, t[:24], bar(v, scale), v, format(round(v * TOK_PER_PCT), ','))
        if n in AS:
            s += '  实际 %.2f%%（%+.2f）' % (AS[n], AS[n] - v)
        L.append(s)
    L.append('Σ) %-24s %s %.2f%%（≈%s）' % ('合计', bar(q, scale), q, format(round(q * TOK_PER_PCT), ',')))
    L += ['', '%s（上限 %.0f%%）：已用 %.2f%% + 本次 %.2f%% → 剩余 %.2f%%  %s' % (pname, plim, used, q, left, '⚠ 将超池，需额外批准' if left < 0 else 'OK'),
          '  ' + bar(used, plim, 40) + ' 已用', '  ' + bar(used + q, plim, 40) + ' 含本次']
    if A.get('ACTUAL_PCT'):
        L.append('完工：预估 %s%% → 实际 %s%%' % (F.get('QUOTA_PCT'), A['ACTUAL_PCT']))
    txt = '\n'.join(L)
    print(txt)
    if a.out:
        def row(n, t, v):
            w = 100 * v / scale
            extra = ''
            if n in AS:
                extra = '<div class="b act" style="width:%.1f%%"></div><span class="n">实际 %.2f%%（%+.2f）</span>' % (100 * AS[n] / scale, AS[n], AS[n] - v)
            return '<div class="r"><div class="t">%s) %s</div><div class="b" style="width:%.1f%%"></div><span class="n">%.2f%% ≈ %s</span>%s</div>' % (n, html.escape(t), w, v, format(round(v * TOK_PER_PCT), ','), extra)
        capline = '' if cap is None else '<div class="cap" style="left:%.1f%%"><span>Standard 封顶 %.1f%%</span></div>' % (100 * cap / scale, cap)
        pw = lambda x: 100 * min(x, plim) / plim
        h = '''<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>立项估算</title>
<style>:root{--bg:#fbf7f0;--fg:#252321;--b:#1d6bff;--a:#7a8a99;--bad:#c0392b;--ok:#2e7d32}@media(prefers-color-scheme:dark){:root{--bg:#1b1c20;--fg:#ece8e0;--b:#6ea0ff;--a:#9aa8b5;--bad:#ff6b5e;--ok:#6fcf7a}}
body{background:var(--bg);color:var(--fg);font:15px/1.5 system-ui,sans-serif;margin:0;padding:16px;max-width:760px}h1{font-size:18px}.r{position:relative;margin:10px 0}.t{font-size:13px}.b{height:14px;background:var(--b);border-radius:3px}.b.act{background:var(--a);margin-top:3px}.n{font-size:12px}
.chart{position:relative;padding-top:18px}.cap{position:absolute;top:0;bottom:0;border-left:2px dashed var(--bad)}.cap span{position:absolute;top:0;left:4px;font-size:11px;color:var(--bad);white-space:nowrap}
.pool{height:18px;background:rgba(128,128,128,.25);border-radius:4px;position:relative;margin:6px 0}.pool i{position:absolute;top:0;bottom:0;border-radius:4px}.flag{font-weight:600}.bad{color:var(--bad)}.ok{color:var(--ok)}</style>
<h1>立项估算｜%s</h1><p>类别 %s · 资产 %s · 本次预估 <b>%.2f%%</b>（≈%s token）· 步数 %d%s</p>
<p class="flag %s">%s</p><div class="chart">%s%s</div>
<h2 style="font-size:15px">%s（上限 %.0f%%）</h2><div class="pool"><i style="left:0;width:%.1f%%;background:var(--a)"></i><i style="left:%.1f%%;width:%.1f%%;background:var(--b)"></i></div>
<p>已用 %.2f%%（灰）＋ 本次 %.2f%%（蓝）→ 剩余 <b class="%s">%.2f%%</b></p>%s''' % (
            html.escape(F.get('PROJECT', '')), cls, html.escape(F.get('ASSET', '')), q, format(round(q * TOK_PER_PCT), ','), nsteps, '' if mx is None else ' / 封顶 %d 步' % mx,
            'bad' if (cap is not None and (q > cap or nsteps > mx)) else 'ok',
            'NEW 新类型：无 Standard，须立项' if cap is None else ('超 Standard +%.2f%%' % (q - cap) if q > cap else '在 Standard 封顶内') + ('；步数超 %d' % (nsteps - mx) if nsteps > mx else ''),
            capline, ''.join(row(*s) for s in S) + row('Σ', '合计', q), pname, plim, pw(used), pw(used), pw(used + q) - pw(used), used, q, 'bad' if left < 0 else 'ok', left,
            '<p>完工：预估 %s%% → 实际 <b>%s%%</b></p>' % (html.escape(F.get('QUOTA_PCT', '')), html.escape(A['ACTUAL_PCT'])) if A.get('ACTUAL_PCT') else '')
        open(a.out, 'w', encoding='utf-8').write(h)
        print('\n已写入 %s' % a.out)


if __name__ == '__main__':
    main()
