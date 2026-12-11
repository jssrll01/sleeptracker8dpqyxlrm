import math, struct, zlib
OUT = 'public/icons/'
CREAM = (243, 234, 215)
A0 = (14, 59, 61)
A1 = (35, 138, 125)

def sample(u, v, maskable, rounded):
    if rounded:
        r = 0.22
        x = abs(u - 0.5) - (0.5 - r)
        y = abs(v - 0.5) - (0.5 - r)
        d = math.hypot(max(x, 0), max(y, 0)) + min(max(x, y), 0) - r
        if d > 0:
            return None
    t = (u + v) / 2
    col = [A0[i] + (A1[i] - A0[i]) * t for i in range(3)]
    s = 0.74 if maskable else 1.0
    pu = (u - 0.5) / s + 0.5
    pv = (v - 0.5) / s + 0.5
    al = 0.0
    if math.hypot(pu - 0.46, pv - 0.5) < 0.26 and math.hypot(pu - 0.57, pv - 0.44) > 0.21:
        al = 1.0
    for cx, cy, rr in ((0.70, 0.30, 0.024), (0.79, 0.43, 0.015), (0.66, 0.20, 0.012)):
        if math.hypot(pu - cx, pv - cy) < rr:
            al = 1.0
    if abs(pu - 0.5) < 0.22:
        wy = 0.78 + 0.02 * math.sin((pu - 0.5) * math.pi * 7)
        if abs(pv - wy) < 0.009:
            al = max(al, 0.6)
    return [col[i] * (1 - al) + CREAM[i] * al for i in range(3)]

def render(size, maskable, rounded, ss):
    rows = []
    for py in range(size):
        row = bytearray()
        for px in range(size):
            r = g = b = a = 0.0
            for sy in range(ss):
                for sx in range(ss):
                    c = sample((px + (sx + 0.5) / ss) / size, (py + (sy + 0.5) / ss) / size, maskable, rounded)
                    if c is not None:
                        r += c[0]; g += c[1]; b += c[2]; a += 1.0
            if a > 0:
                row += bytes((int(r / a), int(g / a), int(b / a), int(255 * a / (ss * ss))))
            else:
                row += bytes((0, 0, 0, 0))
        rows.append(row)
    return rows

def write_png(path, size, rows):
    raw = b''.join(b'\x00' + bytes(r) for r in rows)
    def ch(t, d):
        c = struct.pack('>I', len(d)) + t + d
        return c + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
    data = b'\x89PNG\r\n\x1a\n' + ch(b'IHDR', struct.pack('>IIBBBBB', size, size, 8, 6, 0, 0, 0)) + ch(b'IDAT', zlib.compress(raw, 9)) + ch(b'IEND', b'')
    open(path, 'wb').write(data)

jobs = [
    ('icon-192.png', 192, False, True, 2),
    ('icon-512.png', 512, False, True, 2),
    ('icon-maskable-512.png', 512, True, False, 2),
    ('apple-touch-icon.png', 180, False, False, 2),
    ('favicon-48.png', 48, False, True, 4),
]
for name, size, mk, rd, ss in jobs:
    write_png(OUT + name, size, render(size, mk, rd, ss))
    print('wrote', name)
