#!/usr/bin/env python3
"""模型技术闸 A（仅标准库）：模型主体必须是 .glb（glTF 2.0 binary）。
  check <base> <head>   CI：检查本次改动的 assets/3d/** 下的模型文件
规则：
  1. assets/3d/ 下不得出现 .gltf/.fbx/.obj 等非 .glb 主体（见 model-gate.json）
  2. .glb：魔数 glTF、版本 2、头部长度=文件大小、首块为 JSON、asset.version=2.0、
     extensionsRequired ⊆ 允许表、buffers/images 不得引用外部 uri（须自包含）
  3. 同目录 MODEL_MANIFEST.json 必须登记每个 glb（_trial/ 下除外）：
     {"models":[{"file","id","r_tier":"r1|r2|r3","store":"R2|KV|ARTIFACTS|OTHER","key","sha256","bytes",
                 "in_repo":true|false,"l5_budget_bytes":可选}]}
     sha256/bytes 必须与文件一致
  4. 体积：硬上限 300MB（Cloudflare 控制台单文件上传上限，超过即失败）；r 档只给"建议值"警告，不阻塞迭代；
     只有 L5 明确写了 l5_budget_bytes 时，超出才失败
  5. 仓库限制：GitHub 单文件 100MB 硬上限、网页上传 25MB。仓库内 .glb 不得超过 repo_max_bytes（90MB）；
     更大的模型登记 in_repo:false（只登记 sha256/bytes/key，文件本体放 Cloudflare 与 Drive）
深度检查（Khronos glTF-Validator / glTF-Transform / three.js GLTFLoader / react-three-fiber）见协议 12 的 B、C 闸。"""
import sys, json, struct, hashlib, subprocess, os, posixpath, re

CFG_DEFAULT = {"hard_max_bytes": 314572800, "repo_max_bytes": 94371840, "warn_bytes": {"r1": 10485760, "r2": 41943040, "r3": 104857600},
               "allowed_extensions_required": [],
               "allowed_stores": ["R2", "KV", "ARTIFACTS", "OTHER"], "forbidden_main_ext": [".gltf", ".fbx", ".obj"]}


def run(*a):
    r = subprocess.run(['git', '-c', 'core.quotepath=false', *a], capture_output=True)
    return r.stdout if r.returncode == 0 else None


def parse_glb(b):
    """返回 (json, 错误列表)"""
    err = []
    if len(b) < 20:
        return None, ['文件过短，不是 glb']
    magic, ver, length = struct.unpack('<4sII', b[:12])
    if magic != b'glTF':
        return None, ['魔数不是 glTF（不是 .glb 二进制）']
    if ver != 2:
        err.append('glb 版本必须是 2（当前 %d）' % ver)
    if length != len(b):
        err.append('头部长度 %d 与文件大小 %d 不一致（文件被截断或损坏）' % (length, len(b)))
    clen, ctype = struct.unpack('<I4s', b[12:20])
    if ctype != b'JSON':
        return None, err + ['首个数据块必须是 JSON']
    try:
        j = json.loads(b[20:20 + clen].decode('utf-8').rstrip(' \x00'))
    except Exception as e:
        return None, err + ['JSON 块无法解析：%s' % e]
    return j, err


def check_glb(path, b, cfg):
    j, err = parse_glb(b)
    if j is None:
        return err, None
    if (j.get('asset') or {}).get('version') != '2.0':
        err.append('asset.version 必须是 2.0')
    allow = set(cfg.get('allowed_extensions_required', []))
    bad = [x for x in j.get('extensionsRequired', []) if allow and x not in allow]
    if bad:
        err.append('extensionsRequired 含未允许项：%s' % ', '.join(bad))
    for kind in ('buffers', 'images'):
        for i, o in enumerate(j.get(kind, [])):
            u = o.get('uri')
            if u and not str(u).startswith('data:'):
                err.append('%s[%d] 引用外部文件 %s：glb 必须自包含' % (kind, i, u))
    return err, j


def manifest_check(f, d, head, cfg, b):
    err = []
    raw = run('show', '%s:%s/MODEL_MANIFEST.json' % (head, d))
    if raw is None:
        return ['%s：同目录缺少 MODEL_MANIFEST.json 登记' % f]
    try:
        mf = json.loads(raw.decode('utf-8'))
    except Exception as ex:
        return ['%s/MODEL_MANIFEST.json 不是合法 JSON：%s' % (d, ex)]
    ent = [m for m in mf.get('models', []) if m.get('file') == posixpath.basename(f)]
    if not ent:
        return ['%s：未在 MODEL_MANIFEST.json 登记' % f]
    m = ent[0]
    for k in ('id', 'r_tier', 'store', 'key', 'sha256', 'bytes'):
        if m.get(k) in (None, ''):
            err.append('%s 的登记缺少 %s' % (f, k))
    if m.get('in_repo', True) is False:
        err.append('%s：登记为 in_repo:false 但文件却在仓库里，请二选一' % f)
    if m.get('store') and m['store'] not in cfg.get('allowed_stores', []):
        err.append('%s 的 store 必须是 %s' % (f, '/'.join(cfg.get('allowed_stores', []))))
    if m.get('sha256') and m['sha256'] != hashlib.sha256(b).hexdigest():
        err.append('%s：sha256 与登记不一致' % f)
    if m.get('bytes') is not None and int(m['bytes']) != len(b):
        err.append('%s：bytes 与登记不一致（文件 %d）' % (f, len(b)))
    tiers = cfg.get('warn_bytes', {})
    if m.get('r_tier') not in tiers:
        err.append('%s 的 r_tier 必须是 %s' % (f, '/'.join(tiers)))
    else:
        if len(b) > tiers[m['r_tier']]:
            print('WARN: %s：%d 字节超过 %s 档建议值 %d（仅提示，不阻塞；以 L5 预算为准）' % (f, len(b), m['r_tier'], tiers[m['r_tier']]))
        if m.get('l5_budget_bytes') and len(b) > int(m['l5_budget_bytes']):
            err.append('%s：%d 字节超过 L5 写明的预算 %d' % (f, len(b), int(m['l5_budget_bytes'])))
    return err


def main(base, head):
    cfg = json.loads((run('show', '%s:model-gate.json' % head) or b'null') or b'null') or CFG_DEFAULT
    out = run('diff', '--name-status', '-M', '%s...%s' % (base, head)) or b''
    err = []
    for line in out.decode('utf-8').splitlines():
        p = line.split('\t')
        st, f = p[0][0], p[-1]
        if not f.startswith('assets/3d/') or st == 'D':
            continue
        ext = posixpath.splitext(f)[1].lower()
        if ext in cfg.get('forbidden_main_ext', []):
            err.append('%s：模型主体必须是 .glb（不接受 %s）' % (f, ext))
            continue
        if ext != '.glb':
            continue
        b = run('show', '%s:%s' % (head, f))
        if b is None:
            err.append('%s：读取失败' % f)
            continue
        e, _ = check_glb(f, b, cfg)
        err += ['%s：%s' % (f, x) for x in e]
        if '/_trial/' in '/' + f:
            continue
        if len(b) > cfg.get('hard_max_bytes', 314572800):
            err.append('%s：%d 字节超过 300MB 硬上限' % (f, len(b)))
        if len(b) > cfg.get('repo_max_bytes', 94371840):
            err.append('%s：超过 GitHub 仓库单文件限制（>90MB），请改为 in_repo:false，只登记不入库' % f)
        d = posixpath.dirname(f)
        err += manifest_check(f, d, head, cfg, b)
    # 只登记不入库的大模型：本次改动的 MODEL_MANIFEST.json 里的 in_repo:false 条目
    for line in out.decode('utf-8').splitlines():
        p = line.split('\t'); f = p[-1]
        if line[0] != 'D' and f.startswith('assets/3d/') and f.endswith('/MODEL_MANIFEST.json') and '/_trial/' not in '/' + f:
            try:
                mf = json.loads(run('show', '%s:%s' % (head, f)).decode('utf-8'))
            except Exception as ex:
                err.append('%s 不是合法 JSON：%s' % (f, ex)); continue
            for m in mf.get('models', []):
                if m.get('in_repo', True) is False:
                    for k in ('id', 'r_tier', 'store', 'key', 'sha256', 'bytes'):
                        if m.get(k) in (None, ''):
                            err.append('%s：%s（in_repo:false）缺少 %s' % (f, m.get('file'), k))
                    if m.get('bytes') and int(m['bytes']) > cfg.get('hard_max_bytes', 314572800):
                        err.append('%s：%s 超过 300MB 硬上限' % (f, m.get('file')))
                    if m.get('sha256') and not re.fullmatch(r'[0-9a-f]{64}', str(m['sha256'])):
                        err.append('%s：%s 的 sha256 不合法' % (f, m.get('file')))
    for e in err:
        print('FAIL:', e)
    if not err:
        print('OK: model-gate passed')
    return 1 if err else 0


if __name__ == '__main__':
    if len(sys.argv) != 4 or sys.argv[1] != 'check':
        sys.exit(__doc__)
    sys.exit(main(sys.argv[2], sys.argv[3]))
