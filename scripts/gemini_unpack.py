#!/usr/bin/env python3
"""把 Gemini 的文字包还原成 zip（11 交付协议 §1）。
用法：gemini_unpack.py <gemini.txt> <out.zip>
      gemini_unpack.py --flat <文件夹> <out.zip>   把文件名用 __ 代替 / 的逐个文件还原成按路径摆好的 zip（11 §1）
格式：每个文件以单独一行 `=== FILE: <路径> ===` 开头，其后是文件全文；整包以 `=== END ===` 结束。
路径必须以 sv-models/、sv-theme/、sv-softfx/ 开头，含 L1|L2|L3|L4|L5@vNN 之一，无 .. 与绝对路径。
输出 zip 内含全部文件与 SHA256SUMS.txt。"""
import sys, re, zipfile, hashlib
HEAD = re.compile(r'^=== FILE: (.+?) ===\s*$')
OKP = re.compile(r'^(sv-models|sv-theme|sv-softfx)/.+/(L[1-4]|L5@v\d+)/.+')


def main(src, out):
    txt = open(src, encoding='utf-8').read().replace('\r\n', '\n')
    files, cur, buf, end = {}, None, [], False
    for line in txt.split('\n'):
        m = HEAD.match(line)
        if m or line.strip() == '=== END ===':
            if cur is not None:
                files[cur] = '\n'.join(buf).strip('\n') + '\n'
            cur, buf = (m.group(1).strip() if m else None), []
            if not m:
                end = True
                break
        elif cur is not None:
            buf.append(line)
    if cur is not None:
        files[cur] = '\n'.join(buf).strip('\n') + '\n'
    bad = [p for p in files if '..' in p.split('/') or p.startswith('/') or not OKP.match(p)]
    if not files:
        print('FAIL: 没有找到任何 === FILE: 路径 === 块'); return 1
    if bad:
        for p in bad:
            print('FAIL: 路径不合法（需符合 11 §2）：', p)
        return 1
    if not end:
        print('WARN: 未见 === END ===，最后一个文件可能被截断，请核对')
    sums = []
    with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
        for p, c in sorted(files.items()):
            b = c.encode('utf-8'); z.writestr(p, b)
            sums.append('%s  %s' % (hashlib.sha256(b).hexdigest(), p))
        z.writestr('SHA256SUMS.txt', '\n'.join(sums) + '\n')
    print('OK: %d 个文件 → %s' % (len(files), out))
    return 0 if end else 2


def flat(folder, out):
    import os
    files = {}
    for n in sorted(os.listdir(folder)):
        fp = os.path.join(folder, n)
        if not os.path.isfile(fp) or n in ('IMPORT_MAP.md', 'SHA256SUMS.txt') or n.startswith('.'):
            continue
        files[n.replace('__', '/')] = open(fp, 'rb').read()
    bad = [p for p in files if '..' in p.split('/') or p.startswith('/') or not OKP.match(p)]
    if not files:
        print('FAIL: 文件夹里没有文件'); return 1
    if bad:
        for p in bad:
            print('FAIL: 还原后的路径不合法（需符合 11 §2）：', p)
        return 1
    sums = []
    with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
        for p, b in sorted(files.items()):
            z.writestr(p, b); sums.append('%s  %s' % (hashlib.sha256(b).hexdigest(), p))
        z.writestr('SHA256SUMS.txt', '\n'.join(sums) + '\n')
    print('OK: %d 个文件 → %s' % (len(files), out)); return 0


if __name__ == '__main__':
    if len(sys.argv) == 4 and sys.argv[1] == '--flat':
        sys.exit(flat(sys.argv[2], sys.argv[3]))
    if len(sys.argv) != 3:
        print(__doc__); sys.exit(1)
    sys.exit(main(sys.argv[1], sys.argv[2]))
