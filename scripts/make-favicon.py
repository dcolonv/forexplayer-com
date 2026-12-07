"""Draws the play mark of src/app/icon.svg into src/app/favicon.ico (16, 32 and 48 px).

Standard library only. Run it again if the mark changes:  python3 scripts/make-favicon.py
"""
import struct
import zlib
from pathlib import Path

BG = (0x1B, 0x1E, 0x24)
AMBER = (0xFF, 0xB2, 0x24)
SS = 6  # samples per pixel side


def inside_round_rect(x, y, x0, y0, x1, y1, r):
    if not (x0 <= x <= x1 and y0 <= y <= y1):
        return False
    cx = min(max(x, x0 + r), x1 - r)
    cy = min(max(y, y0 + r), y1 - r)
    return (x - cx) ** 2 + (y - cy) ** 2 <= r * r


def inside_triangle(x, y):
    # The play triangle of the mark: (12, 8.6), (25.4, 16), (12, 23.4) in a 32-unit box.
    if x < 12:
        return False
    half = (25.4 - x) / 13.4 * 7.4
    return half >= 0 and abs(y - 16) <= half


def sample(x, y):
    """Colour and alpha at a point of the 32-unit box."""
    if not inside_round_rect(x, y, 0, 0, 32, 32, 7):
        return (0, 0, 0, 0)
    if inside_triangle(x, y):
        return (*AMBER, 255)
    if inside_round_rect(x, y, 6.5, 9, 9.1, 23, 1.3):
        return (*(round(a * 0.55 + b * 0.45) for a, b in zip(AMBER, BG)), 255)
    return (*BG, 255)


def render(size):
    rows = []
    for py in range(size):
        row = bytearray([0])
        for px in range(size):
            acc = [0, 0, 0, 0]
            for sy in range(SS):
                for sx in range(SS):
                    r, g, b, a = sample((px + (sx + 0.5) / SS) * 32 / size, (py + (sy + 0.5) / SS) * 32 / size)
                    acc[0] += r * a
                    acc[1] += g * a
                    acc[2] += b * a
                    acc[3] += a
            alpha = acc[3] / (SS * SS)
            if acc[3]:
                row += bytes([round(acc[0] / acc[3]), round(acc[1] / acc[3]), round(acc[2] / acc[3]), round(alpha)])
            else:
                row += bytes([0, 0, 0, 0])
        rows.append(bytes(row))
    return b"".join(rows)


def png(size):
    def chunk(tag, data):
        body = tag + data
        return struct.pack(">I", len(data)) + body + struct.pack(">I", zlib.crc32(body) & 0xFFFFFFFF)

    header = struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", header) + chunk(b"IDAT", zlib.compress(render(size), 9)) + chunk(b"IEND", b"")


def main():
    sizes = [16, 32, 48]
    images = [png(s) for s in sizes]
    out = struct.pack("<HHH", 0, 1, len(sizes))
    offset = 6 + 16 * len(sizes)
    for size, data in zip(sizes, images):
        out += struct.pack("<BBBBHHII", size, size, 0, 0, 1, 32, len(data), offset)
        offset += len(data)
    target = Path(__file__).resolve().parent.parent / "src" / "app" / "favicon.ico"
    target.write_bytes(out + b"".join(images))
    print(f"wrote {target} ({target.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
