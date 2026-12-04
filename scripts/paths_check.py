#!/usr/bin/env python3
"""固定路径闸：web-paths.json 里 fixed 的全局路径，非 gov 分支不得删除或改名。
  check <base> <head> <branch>
（新增与修改允许；模版私有路径不受限；增删固定路径条目须改 web-paths.json，只有 gov 可写。）"""
import sys, json, subprocess


def git(*a):
    r = subprocess.run(['git', '-c', 'core.quotepath=false', *a], capture_output=True, text=True)
    return r.stdout if r.returncode == 0 else ''


def main(base, head, branch):
    if branch.split('/')[0] == 'gov':
        print('OK: paths passed (gov)')
        return 0
    cfg = json.loads(git('show', '%s:web-paths.json' % base) or '{"fixed": [], "repo_prefix": "web/"}')
    pre = cfg.get('repo_prefix', 'web/')
    fixed = [pre + x['path'] for x in cfg.get('fixed', [])]
    err = []
    for l in git('diff', '--name-status', '-M', '%s...%s' % (base, head)).splitlines():
        if not l:
            continue
        p = l.split('\t')
        st = p[0][0]
        if st not in 'DR':
            continue
        old = p[1]
        for fx in fixed:
            hit = old == fx or (fx.endswith('/') and old.startswith(fx))
            if hit:
                err.append('固定路径不得%s：%s（属于 web-paths.json 的 fixed）' % ('删除' if st == 'D' else '改名', old))
                break
    for e in err:
        print('FAIL:', e)
    if not err:
        print('OK: paths passed')
    return 1 if err else 0


if __name__ == '__main__':
    if len(sys.argv) != 5 or sys.argv[1] != 'check':
        sys.exit(__doc__)
    sys.exit(main(*sys.argv[2:5]))
