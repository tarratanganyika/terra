"""Minimal PDF text extractor, for reading TANAPA's official park brochures.

Usage:  python3 scripts/decode-pdf-text.py <file.pdf>

The Southern Circuit research needed TANAPA's own wording rather than a travel
site's paraphrase of it, and TANAPA publishes its per-park facts as PDF brochures
whose text no reader on this machine could select.

Those brochures embed subsetted fonts, so the byte values inside the content
stream's string operands are glyph indices, not ASCII. The correct decoding is the
font's own /ToUnicode CMap, so this walks page -> resources -> font -> CMap and
decodes each show-text operand under whichever font was last selected with Tf.
"""
import re, sys, zlib

data = open(sys.argv[1], 'rb').read()

objs = {}
for m in re.finditer(rb'(\d+)\s+(\d+)\s+obj\b(.*?)\bendobj', data, re.S):
    objs[int(m.group(1))] = m.group(3)

def stream_of(body):
    m = re.search(rb'stream(?:\r\n|\n|\r)(.*?)(?:\r\n|\n|\r)?endstream', body, re.S)
    if not m: return None
    raw = m.group(1)
    if b'FlateDecode' in body:
        try: return zlib.decompress(raw)
        except Exception:
            try: return zlib.decompressobj().decompress(raw)
            except Exception: return None
    return raw

def ref(body, key):
    m = re.search(key.encode() + rb'\s+(\d+)\s+\d+\s+R', body)
    return int(m.group(1)) if m else None

def parse_cmap(txt):
    cmap = {}
    for blk in re.findall(rb'beginbfchar(.*?)endbfchar', txt, re.S):
        for src, dst in re.findall(rb'<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>', blk):
            cmap[int(src, 16)] = bytes.fromhex(dst.decode()).decode('utf-16-be', 'replace')
    for blk in re.findall(rb'beginbfrange(.*?)endbfrange', txt, re.S):
        for lo, hi, dst in re.findall(rb'<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>', blk):
            lo, hi = int(lo, 16), int(hi, 16)
            base = int(dst, 16)
            for i in range(lo, min(hi, lo + 65535) + 1):
                cmap[i] = chr(base + i - lo)
    return cmap

cmap_cache = {}
def cmap_for_font(fobj):
    if fobj in cmap_cache: return cmap_cache[fobj]
    body = objs.get(fobj, b'')
    tu = ref(body, '/ToUnicode')
    cm = {}
    if tu is not None:
        s = stream_of(objs.get(tu, b''))
        if s: cm = parse_cmap(s)
    # A composite font delegates to its descendant.
    if not cm:
        for d in re.findall(rb'/DescendantFonts\s*\[\s*(\d+)\s+\d+\s+R', body):
            cm = cmap_for_font(int(d)) or cm
    cmap_cache[fobj] = cm
    return cm

def show(s_bytes, cmap, two_byte):
    out = []
    if two_byte:
        for i in range(0, len(s_bytes) - 1, 2):
            code = (s_bytes[i] << 8) | s_bytes[i+1]
            out.append(cmap.get(code, ''))
    else:
        for b in s_bytes:
            out.append(cmap.get(b, chr(b) if 32 <= b < 127 else ''))
    return ''.join(out)

def unescape(s):
    res = bytearray(); i = 0
    while i < len(s):
        c = s[i]
        if c == 0x5c and i + 1 < len(s):
            n = s[i+1]
            mp = {0x6e:10, 0x72:13, 0x74:9, 0x62:8, 0x66:12}
            if n in mp: res.append(mp[n]); i += 2; continue
            if 0x30 <= n <= 0x37:
                j = i + 1; oct_ = b''
                while j < len(s) and 0x30 <= s[j] <= 0x37 and len(oct_) < 3:
                    oct_ += bytes([s[j]]); j += 1
                res.append(int(oct_, 8) & 0xFF); i = j; continue
            res.append(n); i += 2; continue
        res.append(c); i += 1
    return bytes(res)

pages = []
for num, body in objs.items():
    if re.search(rb'/Type\s*/Page\b', body):
        pages.append((num, body))
pages.sort()

for num, body in pages:
    fonts = {}
    res_body = body
    r = ref(body, '/Resources')
    if r is not None: res_body = objs.get(r, body)
    fm = re.search(rb'/Font\s*<<(.*?)>>', res_body, re.S)
    if not fm:
        fr = ref(res_body, '/Font')
        if fr is not None: fm = re.search(rb'(.*)', objs.get(fr, b''), re.S)
    if fm:
        for name, onum in re.findall(rb'(/[A-Za-z0-9#._+-]+)\s+(\d+)\s+\d+\s+R', fm.group(1)):
            fonts[name] = int(onum)

    contents = []
    cm_ = re.search(rb'/Contents\s+(\d+)\s+\d+\s+R', body)
    if cm_: contents = [int(cm_.group(1))]
    else:
        arr = re.search(rb'/Contents\s*\[(.*?)\]', body, re.S)
        if arr: contents = [int(x) for x in re.findall(rb'(\d+)\s+\d+\s+R', arr.group(1))]

    buf = b''.join((stream_of(objs.get(c, b'')) or b'') for c in contents)
    if not buf: continue

    cur, two_byte = {}, False
    out = []
    token = re.compile(rb'/([A-Za-z0-9#._+-]+)\s+[\d.]+\s+Tf|\((?:\\.|[^\\()])*\)\s*(?:TJ|Tj)?|\[((?:\\.|[^\\\[\]])*)\]\s*TJ|(TD|Td|T\*|ET)', re.S)
    for t in token.finditer(buf):
        if t.group(1):
            key = b'/' + t.group(1)
            fo = fonts.get(key)
            cur = cmap_for_font(fo) if fo is not None else {}
            two_byte = bool(cur) and max(cur) > 255
        elif t.group(2) is not None:
            for s in re.findall(rb'\((?:\\.|[^\\()])*\)', t.group(2)):
                out.append(show(unescape(s[1:-1]), cur, two_byte))
        elif t.group(3):
            out.append('\n' if t.group(3) in (b'TD', b'Td', b'T*') else '')
        else:
            s = t.group(0)
            m2 = re.match(rb'\((?:\\.|[^\\()])*\)', s)
            if m2: out.append(show(unescape(m2.group(0)[1:-1]), cur, two_byte))
    text = ''.join(out)
    text = re.sub(r'\n{3,}', '\n\n', text)
    if len(text.strip()) > 40:
        print(f'\n===== PAGE obj {num} =====')
        print(text.strip())
