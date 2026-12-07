#!/usr/bin/env python3
"""工具调用政策闸（24 v1.1 + 25 v1.0）。用法：tool_policy_check.py <base> <head> <branch>
1) 扫描本次改动中的 delivery/、verify/、learning/、u-runs/、requests/ 文本与 *.sh/*.js/*.py：
   - 命中 forbidden_patterns / global_forbidden：FAIL；
   - 命中 approval_gated_patterns（Cloudflare 变更命令）：FAIL（脚本与文本中不得写入未经批准的 Cloudflare 命令）。
2) delivery/**/TOOL_LOG.md 的每条 `CMD:`：
   - 落在某工具 allowed_prefixes 内：OK；
   - 命中 approval_gated_patterns：须同行含 `APPROVAL: CF-<id>`，且 HEAD 中存在 approvals/CF-<id>.approval.md（APPROVED_BY: user、STATUS: APPROVED），
     且 CMDS 块逐字包含该命令；否则 FAIL；
   - 其他：FAIL。
退出码：0 通过，1 拦截。
"""
import json, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
POLICY = json.load(open(os.path.join(HERE, '..', 'tools', 'TOOL_POLICY.json'), encoding='utf-8'))
SCAN_DIRS = ('delivery/', 'verify/', 'learning/', 'u-runs/', 'requests/')
SCAN_EXT = ('.sh', '.js', '.py', '.md', '.txt', '.json')

def git(*a):
    r = subprocess.run(['git', '-c', 'core.quotepath=false', *a], capture_output=True, text=True)
    return r.stdout if r.returncode == 0 else ''

def hard_patterns():
    pats = [(tid, p) for tid, t in POLICY['tools'].items() for p in t.get('forbidden_patterns', [])]
    pats += [('GLOBAL', p) for p in POLICY.get('global_forbidden', [])]
    return pats

def gated_patterns():
    return [(tid, p) for tid, t in POLICY['tools'].items() for p in t.get('approval_gated_patterns', [])]

def kv_block(text, key):
    out, on = [], False
    for l in text.splitlines():
        if re.match(r'^[A-Z_]+:', l):
            on = l.startswith(key + ':'); continue
        if on and l.strip().startswith('- '):
            out.append(l.strip()[2:].strip())
    return out

def fields(text):
    kv = {}
    for l in text.splitlines():
        m = re.match(r'^([A-Z_]+):\s*(.*)$', l)
        if m: kv[m.group(1)] = m.group(2).strip()
    return kv

def approved_cf(head, cf_id):
    path = f'approvals/CF-{cf_id}.approval.md'
    text = git('show', f'{head}:{path}')
    if not text:
        return None, f'缺少批准单 {path}'
    kv = fields(text)
    if kv.get('APPROVED_BY') != 'user' or kv.get('STATUS') != 'APPROVED':
        return None, f'{path} 未由用户批准（需 APPROVED_BY: user、STATUS: APPROVED）'
    return kv_block(text, 'CMDS'), None

def main(base, head, branch):
    fail = []
    rows = [l.split('\t')[-1] for l in git('diff', '--name-status', '-M', f'{base}...{head}').splitlines() if l]
    scanned = [p for p in rows if (p.startswith(SCAN_DIRS) or p.endswith('.sh')) and p.endswith(SCAN_EXT)]
    hp, gp = hard_patterns(), gated_patterns()
    for p in scanned:
        # TOOL_LOG 中的 Cloudflare 命令由下方逐条按批准单校验；其他文件中出现 Cloudflare 变更命令一律拦截
        pats = hp if p.endswith('TOOL_LOG.md') else hp + gp
        for i, line in enumerate(git('show', f'{head}:{p}').splitlines(), 1):
            for tid, pat in pats:
                try:
                    if re.search(pat, line):
                        fail.append(f'{p}:{i} 命中禁止模式 [{tid}] {pat}')
                except re.error:
                    pass
    for p in rows:
        if not (p.startswith('delivery/') and p.endswith('TOOL_LOG.md')):
            continue
        for i, line in enumerate(git('show', f'{head}:{p}').splitlines(), 1):
            m = re.match(r'^CMD:\s*(.+?)(?:\s+APPROVAL:\s*(CF-[A-Za-z0-9_-]+))?\s*$', line)
            if not m:
                continue
            cmd, cf = m.group(1).strip(), m.group(2)
            if any(cmd.startswith(pre) for t in POLICY['tools'].values() for pre in t.get('allowed_prefixes', [])):
                continue
            if any(re.search(pat, cmd) for _, pat in gp):
                if not cf:
                    fail.append(f'{p}:{i} Cloudflare 变更命令缺少 APPROVAL: CF-<id>：{cmd}'); continue
                cmds, err = approved_cf(head, cf[3:])
                if err:
                    fail.append(f'{p}:{i} {err}'); continue
                if cmd not in cmds:
                    fail.append(f'{p}:{i} 命令与批准单 CMDS 不逐字一致：{cmd}'); continue
                continue
            fail.append(f'{p}:{i} 命令不在任何工具的 allowed_prefixes 内：{cmd}')
    if fail:
        for f in fail: print('FAIL: ' + f)
        return 1
    print(f'OK: tool-policy passed ({branch}, scanned {len(scanned)} files)')
    return 0

if __name__ == '__main__':
    if len(sys.argv) != 4:
        print(__doc__); sys.exit(1)
    sys.exit(main(sys.argv[1], sys.argv[2], sys.argv[3]))
