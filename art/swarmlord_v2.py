"""SWARMLORD v2: animates the MOSS-generated reaction sprites (art/moss/native4, one shared
32-colour palette, snapped to the true pixel grid) and adds anime reaction effects and
comic speech bubbles, all drawn at native resolution so they sit on the same grid.

    python art/swarmlord_v2.py [outdir]      (default art/out/v2)

Effects: breathing, blinks, mouth flaps, shake, steam from the ears, anger-vein marks,
sweat drops, sparkles, shock lines, a flame aura, a FIRED stamp, and speech bubbles.
"""
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "moss", "native_all")
ORDER = ["idle", "mumble", "think", "hype", "yell", "rage", "fired"]
CHILL = ["chill", "glance", "yawn", "amused", "vibe"]   # extra relaxed faces the idle cycles through
SPR = {k: Image.open(os.path.join(SRC, f"seed_00081_{k}_00001_.png")).convert("RGBA") for k in ORDER + CHILL}
SW, SH = SPR["idle"].size            # 81 x 91
W, H = 120, 110                      # canvas (room for bubbles and effects)
SX, SY = 20, H - SH                  # sprite placement (bottom, slightly left)
SCALE = 4

INK    = (24, 14, 34, 255)
WHITE  = (248, 246, 255, 255)
STEAM  = (222, 222, 236, 255)
STEAM2 = (176, 176, 200, 255)
RED    = (236, 46, 64, 255)
RED2   = (150, 22, 44, 255)
ORANGE = (255, 146, 40, 255)
YEL    = (255, 216, 74, 255)
SWEAT  = (132, 204, 255, 255)
SWEAT2 = (70, 140, 220, 255)

# sprite-space landmarks (measured on the idle sprite with a coordinate grid)
EYES = [(31, 41), (48, 58)]          # x ranges
EYE_Y = (33, 39)
MOUTH = (34, 43, 57, 57)             # x0, y0, x1, y1
EAR_L, EAR_R = (14, 21), (67, 25)    # tops of the headset cups (steam vents)
VEIN = (56, 16)                       # anger mark spot on the hair
SWEAT_AT = (60, 25)


# ---------- helpers ----------
def blank(): return Image.new("RGBA", (W, H), (0, 0, 0, 0))

def outlined(layer, color=INK):
    """1 px ink outline around every opaque pixel (4-neighbour), like the sprites."""
    a = np.array(layer)[:, :, 3] > 0
    ring = np.zeros_like(a)
    ring[1:, :] |= a[:-1, :]; ring[:-1, :] |= a[1:, :]; ring[:, 1:] |= a[:, :-1]; ring[:, :-1] |= a[:, 1:]
    ring &= ~a
    out = np.array(layer); out[ring] = color
    return Image.fromarray(out).copy()

def dilate(mask, r):
    m = mask.copy()
    for _ in range(r):
        n = m.copy()
        n[1:, :] |= m[:-1, :]; n[:-1, :] |= m[1:, :]; n[:, 1:] |= m[:, :-1]; n[:, :-1] |= m[:, 1:]
        m = n
    return m

def with_mouth(expr, closed_from="idle"):
    """expression sprite with the mouth box taken from another sprite (mouth-flap frame)."""
    im = SPR[expr].copy(); x0, y0, x1, y1 = MOUTH
    im.paste(SPR[closed_from].crop((x0, y0, x1, y1)), (x0, y0))
    return im

def blink(sprite):
    """close the eyes: paint each eye column with the cheek colour, then a lid line."""
    im = sprite.copy(); px = im.load()
    for xa, xb in EYES:
        for x in range(xa, xb + 1):
            cheek = px[x, EYE_Y[1] + 2]
            if cheek[3] == 0: continue
            for y in range(EYE_Y[0] + 1, EYE_Y[1] + 1): px[x, y] = cheek
            if xa + 1 <= x <= xb - 1: px[x, EYE_Y[0] + 4] = INK
    return im

# ---------- pixel font (5x7) ----------
GLYPHS = {
 "A": ["01110","10001","10001","11111","10001","10001","10001"],
 "C": ["01110","10001","10000","10000","10000","10001","01110"],
 "D": ["11110","10001","10001","10001","10001","10001","11110"],
 "E": ["11111","10000","10000","11110","10000","10000","11111"],
 "F": ["11111","10000","10000","11110","10000","10000","10000"],
 "H": ["10001","10001","10001","11111","10001","10001","10001"],
 "I": ["11111","00100","00100","00100","00100","00100","11111"],
 "K": ["10001","10010","10100","11000","10100","10010","10001"],
 "L": ["10000","10000","10000","10000","10000","10000","11111"],
 "M": ["10001","11011","10101","10101","10001","10001","10001"],
 "N": ["10001","11001","10101","10011","10001","10001","10001"],
 "O": ["01110","10001","10001","10001","10001","10001","01110"],
 "R": ["11110","10001","10001","11110","10100","10010","10001"],
 "S": ["01111","10000","10000","01110","00001","00001","11110"],
 "T": ["11111","00100","00100","00100","00100","00100","00100"],
 "U": ["10001","10001","10001","10001","10001","10001","01110"],
 "W": ["10001","10001","10001","10101","10101","11011","10001"],
 "Y": ["10001","10001","01010","00100","00100","00100","00100"],
 "!": ["1","1","1","1","1","0","1"],
 ".": ["0","0","0","0","0","0","1"],
 ",": ["00","00","00","00","00","01","10"],
 "'": ["1","1","0","0","0","0","0"],
 " ": ["000","000","000","000","000","000","000"],
}

def text_w(s, k=1): return sum((len(GLYPHS[c][0]) + 1) * k for c in s) - k

def draw_text(img, s, x, y, color, k=1):
    px = img.load()
    for c in s:
        g = GLYPHS[c]
        for gy, row in enumerate(g):
            for gx, bit in enumerate(row):
                if bit == "1":
                    for dy in range(k):
                        for dx in range(k):
                            X, Y = x + gx * k + dx, y + gy * k + dy
                            if 0 <= X < W and 0 <= Y < H: px[X, Y] = color
        x += (len(g[0]) + 1) * k

# ---------- effects (each returns a layer; front layers get an ink outline) ----------
def bubble(text, shout=False, tail_x=44, jitter=(0, 0), y=1):
    """comic speech bubble above the head; shout=True gives a spiky yell bubble."""
    L = blank(); d = ImageDraw.Draw(L)
    tw = text_w(text); bw = tw + 8; bx = max(1, min(W - bw - 1, (W - bw) // 2 + jitter[0])); by = y + jitter[1]
    fill = WHITE
    d.rectangle([bx, by, bx + bw, by + 12], fill=fill)
    if shout:   # spikes along the top and bottom edges + corners
        for sx in range(bx + 3, bx + bw - 2, 7):
            d.polygon([(sx, by), (sx + 3, by), (sx + 1, by - 2)], fill=fill)
            d.polygon([(sx + 2, by + 12), (sx + 5, by + 12), (sx + 4, by + 14)], fill=fill)
        for cx, cy, ox, oy in [(bx, by, -2, -1), (bx + bw, by, 2, -1), (bx, by + 12, -2, 1), (bx + bw, by + 12, 2, 1)]:
            d.polygon([(cx, cy), (cx + (3 if ox < 0 else -3), cy), (cx + ox, cy + oy)], fill=fill)
    else:       # rounded corners
        for cx, cy in [(bx, by), (bx + bw, by), (bx, by + 12), (bx + bw, by + 12)]:
            L.putpixel((cx, cy), (0, 0, 0, 0))
    tx = max(bx + 3, min(bx + bw - 6, tail_x))      # tail pointing down at the head
    d.polygon([(tx, by + 12), (tx + 5, by + 12), (tx + 1, by + 17)], fill=fill)
    L = outlined(L)
    draw_text(L, text, bx + 4, by + 3, RED if shout else INK)
    return L

def steam(t, n_frames):
    L = blank(); d = ImageDraw.Draw(L)
    for ex, ey, side in [(SX + EAR_L[0], SY + EAR_L[1], -1), (SX + EAR_R[0], SY + EAR_R[1], 1)]:
        for k in range(3):
            p = ((t / n_frames) + k / 3) % 1.0
            r = 2.2 + p * 3.0
            cx = ex + side * (3 + p * 10); cy = ey - 3 - p * 14
            col = STEAM if p < 0.55 else STEAM2
            for ox, oy, rr in [(0, 0, r), (-r * 0.8, r * 0.35, r * 0.75), (r * 0.8, r * 0.3, r * 0.7), (0, -r * 0.6, r * 0.7)]:
                d.ellipse([cx + ox - rr, cy + oy - rr, cx + ox + rr, cy + oy + rr], fill=col)
    return outlined(L)

ANGER = ["0R000R0", "RR000RR", "R00000R", "0000000", "R00000R", "RR000RR", "0R000R0"]
def anger(t, x, y, big=False):
    L = blank(); px = L.load(); k = 2 if big else 1
    for gy, row in enumerate(ANGER):
        for gx, b in enumerate(row):
            if b == "R":
                for dy in range(k):
                    for dx in range(k):
                        X, Y = x + gx * k + dx - (3 * k if big else 0), y + gy * k + dy - (3 * k if big else 0)
                        if 0 <= X < W and 0 <= Y < H: px[X, Y] = RED
    return outlined(L)

def sweat(t, x, y, drop=0):
    L = blank(); d = ImageDraw.Draw(L); y += drop
    d.polygon([(x + 2, y), (x + 4, y + 4), (x, y + 4)], fill=SWEAT)
    d.ellipse([x - 0.5, y + 2, x + 4.5, y + 7], fill=SWEAT)
    L.putpixel((x + 1, y + 4), WHITE)
    L = outlined(L, SWEAT2)
    return L

def sparkle(L, x, y, s, color=YEL):
    px = L.load()
    pts = [(0, 0)] + [(i, 0) for i in range(-s, s + 1)] + [(0, i) for i in range(-s, s + 1)]
    if s >= 2: pts += [(1, 1), (-1, -1), (1, -1), (-1, 1)]
    if s >= 3: pts += [(0, -s - 1), (0, s + 1), (-s - 1, 0), (s + 1, 0)]
    for dx, dy in pts:
        if 0 <= x + dx < W and 0 <= y + dy < H: px[x + dx, y + dy] = WHITE if (dx, dy) == (0, 0) else color

def sparkles(t):
    L = blank()
    spots = [(9, 30, 0), (106, 26, 2), (12, 62, 4), (110, 58, 1), (100, 86, 3), (8, 92, 5), (20, 44, 3), (98, 42, 0)]
    for x, y, ph in spots:
        s = [1, 2, 3, 2, 1, -1][(t + ph) % 6]
        if s >= 0: sparkle(L, x, y, s)
    return L

def shock_lines(t):
    L = blank(); d = ImageDraw.Draw(L); cx, cy = SX + 44, SY + 34
    for i in range(18):
        a = math.radians(i * 20 + (10 if t % 2 else 0))
        r0, r1 = 46 + (i % 3) * 3, 70
        d.line([(cx + r0 * math.cos(a), cy + r0 * math.sin(a)), (cx + r1 * math.cos(a), cy + r1 * math.sin(a))], fill=WHITE, width=1)
    return L

def aura(sprite_layer, t):
    a = np.array(sprite_layer)[:, :, 3] > 0
    outer, inner = dilate(a, 3), dilate(a, 1)
    # flicker: shift the flame up a pixel on odd frames, ragged top edge
    if t % 2: outer = np.roll(outer, -1, axis=0)
    rng = np.random.default_rng(t)
    edge = outer & ~dilate(a, 2)
    outer &= ~(edge & (rng.random(outer.shape) < 0.35))
    out = np.zeros((H, W, 4), np.uint8)
    out[outer & ~a] = RED; out[inner & ~a] = ORANGE
    return Image.fromarray(out).copy()

def stamp(t, start):
    """big FIRED stamp slamming in over the hoodie."""
    if t < start: return blank()
    k = 3 if t == start else 2
    L = blank(); s = "FIRED"; tw = text_w(s, k)
    x = (W - tw) // 2; y = H - 26 - (2 if t == start else 0)
    d = ImageDraw.Draw(L); d.rectangle([x - 3, y - 3, x + tw + 2, y + 7 * k + 2], outline=RED, width=2)
    draw_text(L, s, x, y, RED, k)
    return outlined(L)

NOTE = ["0011", "0101", "0100", "0100", "1100", "1100"]
def notes(t):
    L = blank(); px = L.load()
    for k, (x0, ph) in enumerate([(SX + 66, 0), (SX + 74, 5), (SX + 60, 10)]):
        p = ((t + ph) % 15) / 15
        x = int(x0 + math.sin(p * 6.28) * 2); y = int(SY + 30 - p * 26)
        for gy, row in enumerate(NOTE):
            for gx, b in enumerate(row):
                if b == "1" and 0 <= x + gx < W and 0 <= y + gy < H: px[x + gx, y + gy] = YEL if k != 1 else WHITE
    return outlined(L)

def place(sprite, dx=0, dy=0):
    L = blank(); L.alpha_composite(sprite, (SX + dx, SY + dy)); return L

def frame(back=(), sprite=None, front=(), bg=None):
    F = blank()
    if bg is not None: F.alpha_composite(bg)
    for b in back: F.alpha_composite(b)
    F.alpha_composite(sprite)
    for f in front: F.alpha_composite(f)
    return F

# ---------- the animations ----------
def anims():
    A = {}
    # chill idle: cycles through relaxed moods with breathing and blinks (~14 s loop)
    blinkable = {k: blink(SPR[k]) for k in ("idle", "chill", "glance", "amused")}
    segs = [("idle", 12, (5,)), ("chill", 12, (8,)), ("glance", 10, ()), ("idle", 8, (3,)),
            ("vibe", 16, ()), ("amused", 10, (6,)), ("yawn", 6, ()), ("chill", 10, (4,))]
    fr = []; t = 0
    for face, n, blinks in segs:
        for i in range(n):
            dy = [0, 0, 0, 1, 1, 1, 1, 0][t % 8]
            if face == "yawn": dy = -1 if 1 <= i <= 4 else 0       # head tips back mid-yawn
            spr = blinkable[face] if (i in blinks and face in blinkable) else SPR[face]
            front = [notes(i)] if face == "vibe" else []
            fr.append(frame(sprite=place(spr, 0, dy), front=front)); t += 1
    A["idle"] = (fr, 180)

    fr = []; closed = with_mouth("mumble")
    for t in range(8):                        # mouth flaps + a nervous sweat drop
        s = SPR["mumble"] if t % 2 == 0 else closed
        fr.append(frame(sprite=place(s, 0, t % 4 == 3), front=[bubble("UM, LIKE...", tail_x=50)]))
    A["mumble"] = (fr, 130)

    fr = []
    for t in range(12):                       # "..." builds up, big sweat drop slides
        dots = "." * (1 + (t // 3) % 3) + " " * (2 - (t // 3) % 3)
        fr.append(frame(sprite=place(SPR["think"], 0, 0 if t % 6 < 3 else 1),
                        front=[bubble(dots.replace(" ", ""), tail_x=52)]))
    A["think"] = (fr, 220)

    fr = []
    for t in range(8):                        # bounce + sparkles
        dy = [0, -2, -3, -2, 0, -1, -2, -1][t]
        fr.append(frame(back=[sparkles(t)], sprite=place(SPR["hype"], 0, dy), front=[bubble("LET HIM COOK!!", tail_x=46, y=1 + (dy < -1))]))
    A["hype"] = (fr, 120)

    fr = []; closed = with_mouth("yell", "mumble")
    for t in range(12):                       # shock lines, shake, flaps, SWARM IT!!!
        dx, dy = [(-1, 0), (1, 0), (0, 1), (1, -1), (-1, 1), (0, 0)][t % 6]
        s = SPR["yell"] if t % 3 != 2 else closed
        fr.append(frame(back=[shock_lines(t)], sprite=place(s, dx, dy), front=[bubble("SWARM IT!!!", shout=True, tail_x=46, jitter=(dx, 0))]))
    A["yell"] = (fr, 90)

    fr = []
    for t in range(12):                       # aura, steam, throbbing vein, hard shake
        dx, dy = [(-2, 0), (2, 1), (-1, -1), (2, 0), (-2, 1), (1, -1)][t % 6]
        spr = place(SPR["rage"], dx, dy)
        fr.append(frame(back=[aura(spr, t)], sprite=spr,
                        front=[steam(t, 12),                                bubble("MAKE NO MISTAKES!!", shout=True, tail_x=44, jitter=(dx // 2, 0))]))
    A["rage"] = (fr, 80)

    fr = []
    for t in range(16):                       # red flash, steam, stamp, then the rehire gag
        rehired = t >= 12
        dx, dy = ((-2, 1), (2, -1), (-1, 0), (1, 1))[t % 4] if t < 6 else (0, 0)
        spr = place(SPR["fired"] if not rehired else SPR["mumble"], dx, dy)
        bg = None
        if t < 2:
            bg = blank(); ImageDraw.Draw(bg).rectangle([0, 0, W, H], fill=RED if t == 0 else RED2)
        front = [] if rehired else [steam(t, 8), stamp(t, 3)]
        front.append(bubble("...REHIRED." if rehired else "YOU'RE FIRED!!", shout=not rehired, tail_x=46))
        fr.append(frame(sprite=spr, front=front, bg=bg))
    A["fired"] = (fr, 110)
    return A

EDITS = os.path.join(HERE, "review", "edits")
ERASE = (255, 0, 255)   # a patch pixel in this colour means "make transparent"

def patch_path(name, i): return os.path.join(EDITS, f"{name}_{i:03d}.png")

def apply_patch(img, name, i):
    """paint a review-page patch over a generated frame (opaque patch pixels win)."""
    p = patch_path(name, i)
    if not os.path.exists(p): return img
    out = np.array(img); pa = np.array(Image.open(p).convert("RGBA"))
    on = pa[:, :, 3] > 0
    erase = on & (pa[:, :, 0] == 255) & (pa[:, :, 1] == 0) & (pa[:, :, 2] == 255)
    out[on & ~erase] = pa[on & ~erase]; out[erase] = 0
    return Image.fromarray(out).copy()

def patched(A):
    return {k: ([apply_patch(f, k, i) for i, f in enumerate(fr)], ms) for k, (fr, ms) in A.items()}

STILL = dict(idle=0, mumble=0, think=8, hype=2, yell=0, rage=0, fired=5)

def export(outdir):
    os.makedirs(outdir, exist_ok=True)
    A = patched(anims()); manifest = {}; rows = []
    for name, (frames, ms) in A.items():
        big = [f.resize((W * SCALE, H * SCALE), Image.NEAREST) for f in frames]
        big[0].save(f"{outdir}/swarmlord_{name}.gif", save_all=True, append_images=big[1:],
                    duration=ms, loop=0, disposal=2, transparency=0, optimize=False)
        cam = []
        for b in big:
            bg = Image.new("RGBA", b.size, (24, 16, 40, 255)); d = ImageDraw.Draw(bg)
            for y in range(0, b.size[1], SCALE * 2): d.rectangle([0, y, b.size[0], y + SCALE - 1], fill=(30, 20, 52, 255))
            bg.alpha_composite(b)
            d = ImageDraw.Draw(bg); d.rectangle([0, 0, b.size[0] - 1, b.size[1] - 1], outline=(157, 255, 106, 255), width=SCALE)
            cam.append(bg.convert("RGB"))
        cam[0].save(f"{outdir}/swarmlord_{name}_cam.gif", save_all=True, append_images=cam[1:], duration=ms, loop=0)
        big[STILL[name]].save(f"{outdir}/swarmlord_{name}.png")
        manifest[name] = dict(frames=len(frames), ms=ms, gif=f"swarmlord_{name}.gif", cam=f"swarmlord_{name}_cam.gif", still=f"swarmlord_{name}.png")
        rows.append(frames)
    # clean square head crops (no effects) for the logo, profile picture and favicon
    for name in ORDER:
        face = SPR[name].crop((10, 0, 10 + 72, 72))
        face.resize((72 * SCALE, 72 * SCALE), Image.NEAREST).save(f"{outdir}/swarmlord_face_{name}.png")
    cols = max(len(r) for r in rows)
    sheet = Image.new("RGBA", (cols * W, len(rows) * H), (40, 30, 60, 255))
    for r, fr in enumerate(rows):
        for c, f in enumerate(fr): sheet.alpha_composite(f, (c * W, r * H))
    sheet.resize((sheet.width * 2, sheet.height * 2), Image.NEAREST).save(f"{outdir}/swarmlord_sheet_preview.png")
    json.dump(dict(size=[W, H], scale=SCALE, anims=manifest), open(f"{outdir}/manifest.json", "w"), indent=2)
    return A

if __name__ == "__main__":
    export(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "out", "v2"))
    print("ok")
