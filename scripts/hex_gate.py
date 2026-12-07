#!/usr/bin/env python3
"""hex / 纯白 / HK$ 闸门（v4.4，替代 check_gates.sh 旧的 WARN 块）。用法：hex_gate.py <base> <head>

依据：PALETTE v2.0 的 hard_rules（hex_only_in_palette_and_dna_whitelist、pure_white_FFFFFF_forbidden）、
      Antigravity 铁律（零裸 Hex、零纯白 #FFFFFF、零 HK$），以及 design/theme 的 palette-v2 包。

规则（只检查本次新增行，即 diff 的 + 行）：
1. 代码路径（web/、assets/3d/、workers/、contracts/）：
   - 出现任何 hex → FAIL（必须改用 var(--sv-*) / var(--svd-*) 令牌）。
   - 出现 #FFF / #FFFFFF → FAIL（纯白禁用）。
   - 出现 HK$ → FAIL（零 HK$）。
2. 调色板源文件（basename 为 PALETTE_v*.json 或 sv-palette*.css）：
   - hex 必须已登记在仓库 HEAD 中的 PALETTE_v*.json 内（单一来源），否则 FAIL。
   - 出现 #FFF / #FFFFFF → FAIL。
3. 文档与设计侧（docs/、design/、.agent/、scripts/ 等）：不检查（可以在文档里描述色值）。
   但 design/ 与 docs/ 中的纯白示例，不构成违规。
退出码：0 通过，1 失败。旧的 STRICT_HEX 开关已废除。
"""
import re, subprocess, sys, os

HEX = re.compile(r'#(?:[0-9A-Fa-f]{6}|[0-9A-Fa-f]{3})(?![0-9A-Fa-f])')
WHITE = re.compile(r'#(?:FFF|FFFFFF)(?![0-9A-Fa-f])', re.I)
HKD = re.compile(r'HK\$')
CODE_PREFIX = ('web/', 'assets/3d/', 'workers/', 'contracts/')
PAL_JSON = re.compile(r'(^|/)PALETTE_v[0-9.]+\.json$')
PAL_CSS = re.compile(r'(^|/)sv-palette[^/]*\.css$')

def git(*a):
    r = subprocess.run(['git', '-c', 'core.quotepath=false', *a], capture_output=True, text=True)
    return r.stdout if r.returncode == 0 else ''

def registered_hex(head):
    """HEAD 中所有 PALETTE_v*.json 登记的 hex（小写）。"""
    allowed, files = set(), []
    for p in git('ls-tree', '-r', '--name-only', head).splitlines():
        if PAL_JSON.search(p):
            files.append(p)
            allowed |= {h.lower() for h in HEX.findall(git('show', f'{head}:{p}'))}
    return allowed, files

def added_lines(base, head):
    """yield (path, line_no_hint, text) for every added line in the diff."""
    cur = None
    for raw in git('diff', '-U0', '--no-color', f'{base}...{head}').splitlines():
        if raw.startswith('+++ '):
            cur = raw[4:].strip()
            cur = cur[2:] if cur.startswith('b/') else None
        elif raw.startswith('+') and cur:
            yield cur, raw[1:]

def main(base, head):
    fails = []
    allowed, pal_files = registered_hex(head)
    if not pal_files:
        pal_missing = True
    else:
        pal_missing = False
    for path, text in added_lines(base, head):
        base_name = os.path.basename(path)
        is_pal = bool(PAL_JSON.search(path) or PAL_CSS.search(path))
        if is_pal:
            if WHITE.search(text):
                fails.append(f'{path}: 调色板出现纯白 #FFFFFF/#FFF（PALETTE hard_rules）')
            if pal_missing:
                fails.append(f'{path}: 仓库内没有登记 hex 的 PALETTE_v*.json，调色板源文件不得提交')
                continue
            for h in HEX.findall(text):
                if h.lower() not in allowed:
                    fails.append(f'{path}: 调色板出现未登记 hex {h}（须先写入 PALETTE_v*.json）')
            continue
        if not path.startswith(CODE_PREFIX):
            continue
        if HEX.search(text):
            fails.append(f'{path}: 代码路径出现裸 hex「{HEX.search(text).group(0)}」（改用 var(--sv-*) / var(--svd-*)）')
        if WHITE.search(text):
            fails.append(f'{path}: 代码路径出现纯白（禁用）')
        if HKD.search(text):
            fails.append(f'{path}: 代码路径出现 HK$（零 HK$）')
    if fails:
        seen = []
        for f in fails:
            if f not in seen:
                seen.append(f); print('FAIL: ' + f)
        return 1
    print(f'OK: hex-gate passed (登记 hex {len(allowed)} 个，来源 {len(pal_files)} 份调色板)')
    return 0

if __name__ == '__main__':
    if len(sys.argv) != 3:
        print(__doc__); sys.exit(1)
    sys.exit(main(sys.argv[1], sys.argv[2]))
