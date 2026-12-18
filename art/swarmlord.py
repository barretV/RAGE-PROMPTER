"""SWARMLORD - original pixel-art rage-streamer mascot for RAGE-PROMPTER.
Generates reaction loops procedurally from one base face (identity stays fixed,
only brows/eyes/mouth/extras change). Run: python swarmlord.py [outdir]"""
import sys, os, math, json
from PIL import Image, ImageDraw

W, H = 64, 56
C = dict(
    ol=(26,18,32), skin=(242,199,160), skin2=(224,160,121), skin3=(184,110,85), skinD=(122,61,56),
    rage=(236,120,96), rage2=(196,72,62), vein=(150,20,40),
    hair=(255,244,176), hair2=(240,206,96), hair3=(196,150,52), hair4=(128,88,34),
    gr=(157,255,106), gr2=(63,209,74), gr3=(29,122,58), band=(42,42,53), band2=(74,74,90),
    hood=(43,45,66), hood2=(61,64,96), hood3=(86,90,128), bolt=(157,255,106),
    white=(223,230,240), pupil=(26,18,32), catch=(255,255,255),
    mouth=(74,16,32), tongue=(201,75,94), teeth=(244,240,232),
    steam=(235,235,245), steam2=(180,180,200), sweat=(120,200,255), spark=(255,236,39),
)

def new(): return Image.new("RGBA", (W, H), (0,0,0,0))
def px(im, x, y, c):
    if 0 <= x < W and 0 <= y < H: im.putpixel((x,y), C[c] + (255,))
def rect(im, x0, y0, x1, y1, c):
    for y in range(y0, y1+1):
        for x in range(x0, x1+1): px(im, x, y, c)
def rows(im, ox, oy, grid, key):
    for j, r in enumerate(grid):
        for i, ch in enumerate(r):
            if ch in key: px(im, ox+i, oy+j, key[ch])

def outline(im):
    out = im.copy(); a = im.load(); o = out.load()
    for y in range(H):
        for x in range(W):
            if a[x,y][3] == 0:
                for dx, dy in ((1,0),(-1,0),(0,1),(0,-1)):
                    nx, ny = x+dx, y+dy
                    if 0 <= nx < W and 0 <= ny < H and a[nx,ny][3]:
                        o[x,y] = C['ol'] + (255,); break
    return out

# ---------------- body (static) ----------------
def body():
    im = new()
    # hoodie: shoulders + hood collar
    g = [
        "..........aaaaaaaaaaaaaaaaaaaa..........",
        ".......aaaabbbbbbbbbbbbbbbbbbbbaaaa.......",
    ]
    cx = W//2
    for y in range(40, H):
        half = min(27, 12 + (y-40)*3)
        for x in range(cx-half, cx+half):
            px(im, x, y, 'hood')
    # hood rim around neck
    for y in range(38, 43):
        half = 10 + (y-38)
        for x in range(cx-half, cx+half):
            px(im, x, y, 'hood2')
    # neck
    rect(im, cx-4, 35, cx+3, 41, 'skin2'); rect(im, cx-4, 35, cx+3, 36, 'skin3')
    # inner hood shadow V
    for y in range(41, 46):
        w = 5 - (y-41)
        rect(im, cx-w, y, cx+w-1, y, 'ol') if w > 0 else None
    # shoulder light (upper-left light)
    for y in range(40, H):
        half = min(27, 12 + (y-40)*3)
        x = cx-half
        px(im, x, y, 'hood3'); px(im, x+1, y, 'hood3')
        if y < 46: px(im, x+2, y, 'hood3')
    for y in range(44, H): px(im, cx-12, y, 'hood2'); px(im, cx+11, y, 'hood2')
    # drawstrings
    rect(im, cx-4, 44, cx-4, 50, 'white'); rect(im, cx+3, 44, cx+3, 50, 'white')
    # lightning bolt chest logo
    rows(im, cx+8, 46, ["..##", ".##.", "####", ".##.", "##.."], {'#':'bolt'})
    return outline(im)

# ---------------- head ----------------
def head(rage=0, jaw=0):
    im = new(); cx = W//2
    sk, sk2, sk3 = ('skin','skin2','skin3') if not rage else ('rage','rage2','skinD')
    # face shape: rows y=12..35, half-widths
    halfw = {12:8,13:9,14:10}
    for y in range(12, 36+jaw):
        yy = y if y < 29 else max(29, y-jaw)
        hw = halfw.get(y, 10 if yy < 29 else 10-(yy-28))
        hw = max(hw, 4)
        for x in range(cx-hw, cx+hw): px(im, x, y, sk)
    # shading: far (right) cheek + under hair + jaw
    for y in range(18, 34):
        hw = 10 if y < 29 else 10-(y-28)
        px(im, cx+hw-1, y, sk2); px(im, cx+hw-2, y, sk2) if y > 24 else None
    for y in range(29, 29+jaw): px(im, cx+9, y, sk2)
    for x in range(cx-6, cx+6): px(im, x, (34 if abs(x-cx)<5 else 33)+jaw, sk2)
    # ears (mostly under headset)
    rect(im, cx-11, 21, cx-11, 25, sk2); rect(im, cx+10, 21, cx+10, 25, sk2)
    # nose
    px(im, cx, 26, sk2); px(im, cx, 27, sk2); px(im, cx+1, 28, sk3); px(im, cx-1, 28, sk2)
    # stubble dots on chin
    for (x,y) in ((cx-3,33),(cx-1,34),(cx+2,33),(cx+4,32),(cx-5,32)): px(im, x, y+jaw, sk2)
    # HAIR: big asymmetric spiked swoop up-right, fringe over left brow
    hair = [
        "..............................#........",
        "........................#....##........",
        "..................#....##...###........",
        "..........#.....###...###..####........",
        "...........##..####..####.#####........",
        "...........#############.######........",
        "..........##########################...",
        ".........#############################.",
        "........##############################.",
        ".......###############################.",
        "......################################.",
        "......#################################",
        ".....##################################",
        ".....##################.........#######",
        ".....#############...............######",
        "....###########...................#####",
        "....##########.....................####",
        "....#########......................####",
        "....########........................###",
        ".....######.........................##.",
        ".....#####..........................#..",
    ]
    ox, oy = cx-20, 0
    rows(im, ox, oy, hair, {'#':'hair2'})
    # hair shading: dark underside / right, light band on top-left curve
    for j, r in enumerate(hair):
        for i, ch in enumerate(r):
            if ch != '#': continue
            x, y = ox+i, oy+j
            below = hair[j+1][i] if j+1 < len(hair) and i < len(hair[j+1]) else '.'
            if below != '#' and j > 6: px(im, x, y, 'hair4')
            elif i > 31: px(im, x, y, 'hair3')
            elif j in (7,8) and 9 < i < 26: px(im, x, y, 'hair')
            elif j in (5,6) and 10 < i < 18: px(im, x, y, 'hair')
    # strand lines (flow from part on left)
    for (x,y) in [(cx-12,10),(cx-10,11),(cx-8,12),(cx-6,13),(cx+2,9),(cx+5,10),(cx+8,11),(cx+11,12),(cx-14,14),(cx-15,16)]:
        px(im, x, y, 'hair3')
    # HEADSET band over hair
    for x in range(cx-15, cx+16):
        t = (x-cx)/15.0
        y = int(round(7 + 7*t*t))
        px(im, x, y, 'band'); px(im, x, y-1, 'band2')
    # ear cups
    for side in (-1, 1):
        x0 = cx-17 if side < 0 else cx+11
        rect(im, x0, 17, x0+5, 29, 'band')
        rect(im, x0+1, 18, x0+4, 28, 'gr2')
        rect(im, x0+1, 18, x0+2, 22, 'gr')
        rect(im, x0+3, 25, x0+4, 28, 'gr3')
    # boom mic from left cup to mouth corner
    for (x,y) in [(cx-14,29),(cx-13,30),(cx-12,31),(cx-11,32),(cx-10,32),(cx-9,33),(cx-8,33)]:
        px(im, x, y, 'band')
    rect(im, cx-8, 32, cx-6, 34, 'band2'); px(im, cx-7, 32, 'gr')
    return im

# ---------------- face features ----------------
EYE_Y = 21
LX, RX = W//2-7, W//2+2   # eye left x (5 wide)

def eyes(im, kind='normal', look=(0,0)):
    for ex in (LX, RX):
        if kind == 'blink':       # plain blink: lid line only
            rect(im, ex, EYE_Y+2, ex+4, EYE_Y+2, 'ol'); continue
        if kind == 'closed':      # happy ^ ^
            px(im, ex, EYE_Y+2, 'ol'); rect(im, ex+1, EYE_Y+1, ex+3, EYE_Y+1, 'ol'); px(im, ex+4, EYE_Y+2, 'ol'); continue
        if kind == 'squint':      # angry slit
            rect(im, ex, EYE_Y+1, ex+4, EYE_Y+1, 'ol'); rect(im, ex, EYE_Y+2, ex+4, EYE_Y+2, 'white')
            px(im, ex+2+look[0], EYE_Y+2, 'pupil'); rect(im, ex, EYE_Y+3, ex+4, EYE_Y+3, 'ol'); continue
        if kind == 'half':        # bored half lid
            rect(im, ex, EYE_Y+1, ex+4, EYE_Y+1, 'ol'); rect(im, ex, EYE_Y+2, ex+4, EYE_Y+3, 'white')
            rect(im, ex+2+look[0], EYE_Y+2, ex+3+look[0], EYE_Y+3, 'pupil'); continue
        rect(im, ex, EYE_Y, ex+4, EYE_Y, 'ol')                   # lid line
        rect(im, ex, EYE_Y+1, ex+4, EYE_Y+3, 'white')
        if kind == 'wide':        # shock: tiny pupil, white all round, extra row
            rect(im, ex, EYE_Y+4, ex+4, EYE_Y+4, 'white'); px(im, ex+2, EYE_Y+2, 'pupil')
        elif kind == 'crazy':     # max rage: tiny pupils, red veins
            rect(im, ex, EYE_Y+4, ex+4, EYE_Y+4, 'white'); px(im, ex+2, EYE_Y+2, 'pupil')
            px(im, ex, EYE_Y+3, 'vein'); px(im, ex+4, EYE_Y+1, 'vein')
        else:
            pxx, pyy = ex+2+look[0], EYE_Y+1+look[1]
            rect(im, pxx-1 if look[0]>=0 else pxx, pyy, pxx if look[0]>=0 else pxx+1, pyy+2 if look[1]<=0 else pyy+1, 'pupil')
            px(im, pxx-1 if look[0]>=0 else pxx, pyy, 'catch')

def brows(im, kind='neutral', t=0):
    L = [(LX+i, EYE_Y-3) for i in range(5)]; R = [(RX+i, EYE_Y-3) for i in range(5)]
    if kind == 'angry':   # inner ends down, touching eye
        L = [(LX+i, EYE_Y-4+min(i,3)//1 if i>1 else EYE_Y-4) for i in range(5)]
        L = [(LX,EYE_Y-4),(LX+1,EYE_Y-4),(LX+2,EYE_Y-3),(LX+3,EYE_Y-2),(LX+4,EYE_Y-1)]
        R = [(RX,EYE_Y-1),(RX+1,EYE_Y-2),(RX+2,EYE_Y-3),(RX+3,EYE_Y-4),(RX+4,EYE_Y-4)]
    elif kind == 'raised':
        L = [(LX+i, EYE_Y-5+(1 if i in (0,4) else 0)) for i in range(5)]
        R = [(RX+i, EYE_Y-5+(1 if i in (0,4) else 0)) for i in range(5)]
    elif kind == 'think':  # one brow up
        L = [(LX+i, EYE_Y-3) for i in range(5)]
        R = [(RX+i, EYE_Y-5+(1 if i==0 else 0)) for i in range(5)]
    elif kind == 'flat':
        L = [(LX+i, EYE_Y-2) for i in range(5)]; R = [(RX+i, EYE_Y-2) for i in range(5)]
    for x,y in L+R:
        px(im, x, y, 'hair4'); 
    # thicken: second row on angry
    if kind == 'angry':
        for x,y in L+R: px(im, x, y-1, 'hair4')

MX, MY = W//2-4, 29
def mouth(im, kind='closed', w=8):
    cx = W//2
    if kind == 'closed':
        rect(im, cx-3, MY+1, cx+2, MY+1, 'skinD')
    elif kind == 'smirk':
        rect(im, cx-2, MY+1, cx+2, MY+1, 'skinD'); px(im, cx+3, MY, 'skinD')
    elif kind == 'talk1':
        rect(im, cx-2, MY, cx+1, MY+1, 'mouth'); px(im, cx-2, MY, 'skinD'); px(im, cx+1, MY, 'skinD')
    elif kind == 'talk2':
        rect(im, cx-3, MY, cx+2, MY+2, 'mouth'); rect(im, cx-2, MY, cx+1, MY, 'teeth'); rect(im, cx-1, MY+2, cx, MY+2, 'tongue')
    elif kind == 'O':
        rect(im, cx-2, MY, cx+1, MY+3, 'mouth'); px(im, cx-2, MY, 'skinD'); px(im, cx+1, MY, 'skinD'); px(im,cx-2,MY+3,'skinD'); px(im,cx+1,MY+3,'skinD')
    elif kind == 'grin':
        rect(im, cx-5, MY, cx+4, MY+2, 'mouth'); rect(im, cx-4, MY, cx+3, MY, 'teeth')
        px(im, cx-5, MY-1, 'skinD'); px(im, cx+4, MY-1, 'skinD'); rect(im, cx-2, MY+2, cx+1, MY+2, 'tongue')
    elif kind == 'yell':
        rect(im, cx-4, MY-1, cx+3, MY+5, 'mouth'); rect(im, cx-3, MY-1, cx+2, MY-1, 'teeth')
        rect(im, cx-2, MY+4, cx+1, MY+5, 'tongue')
    elif kind == 'yell2':
        rect(im, cx-5, MY-1, cx+4, MY+6, 'mouth'); rect(im, cx-4, MY-1, cx+3, MY-1, 'teeth')
        rect(im, cx-3, MY+6, cx+2, MY+6, 'teeth'); rect(im, cx-2, MY+4, cx+1, MY+5, 'tongue')
        px(im, cx-5, MY-1, 'ol'); px(im, cx+4, MY-1, 'ol')
    elif kind == 'rage':
        rect(im, cx-6, MY-2, cx+5, MY+6, 'mouth')
        for x in range(cx-5, cx+5): px(im, x, MY-2, 'teeth'); px(im, x, MY+6, 'teeth')
        for x in range(cx-5, cx+5, 2): px(im, x, MY-1, 'teeth'); px(im, x+1, MY+5, 'teeth')
        rect(im, cx-2, MY+3, cx+1, MY+4, 'tongue')

# ---------------- extras ----------------
def vein(im, x, y):
    for (dx,dy) in [(0,1),(1,0),(1,2),(2,1),(1,1)]: pass
    rows(im, x, y, ["#.#", ".#.", "#.#"], {'#':'vein'})

def steam(im, t):
    for k, (bx, by) in enumerate([(6, 14), (W-10, 12)]):
        y = by - (t*2 + k*3) % 10
        rows(im, bx, y, [".##.", "####", ".##."], {'#':'steam'})
        rows(im, bx+1, y+4, ["##"], {'#':'steam2'})

def motion_lines(im, t):
    for i,(x,y) in enumerate([(2,18),(1,24),(3,30),(W-6,18),(W-5,24),(W-7,30)]):
        L = 3 if (t+i)%2 else 2
        for d in range(L): px(im, x+d, y, 'white')

def sweat(im, t):
    x, y = W//2+12, 14 + (t%3)
    rows(im, x, y, [".#.", "###", "###", ".#."], {'#':'sweat'})

def spark(im, t):
    pts = [(8,8),(W-9,6),(5,30),(W-6,28)]
    x,y = pts[t%4]
    for d in (-1,0,1): px(im, x+d, y, 'spark'); px(im, x, y+d, 'spark')

def bang(im, t):  # "!" marks
    for (x,y) in [(W-8, 2)]:
        rect(im, x, y, x+1, y+5, 'spark'); rect(im, x, y+7, x+1, y+8, 'spark')

# ---------------- compose ----------------
BODY = None
def frame(br='neutral', ey='normal', mo='closed', look=(0,0), dx=0, dy=0, rage=0, extra=(), t=0, bdx=0):
    global BODY
    if BODY is None: BODY = body()
    jaw = {'yell':2,'yell2':3,'rage':3,'O':1}.get(mo,0)
    h = head(rage, jaw)
    brows(h, br); eyes(h, ey, look); mouth(h, mo)
    if rage: vein(h, W//2+5, 12)
    h = outline(h)
    out = new()
    out.alpha_composite(BODY.transform(BODY.size, Image.AFFINE, (1,0,-bdx,0,1,0)))
    out.alpha_composite(h.transform(h.size, Image.AFFINE, (1,0,-dx,0,1,-dy)))
    for e in extra: e(out, t)
    return out

def anims():
    A = {}
    # idle: chill. slow breathing bob, a blink, a lazy glance to the side and back
    I = []
    for look, ey, dy in [((0,0),'normal',0),((0,0),'normal',0),((0,0),'normal',1),((0,0),'normal',1),
                         ((0,0),'blink',1),((0,0),'normal',0),((0,0),'normal',0),((0,0),'normal',1),
                         ((1,0),'normal',1),((1,0),'normal',0),((1,0),'normal',0),((1,0),'normal',1),
                         ((0,0),'normal',1),((0,0),'normal',0),((0,0),'blink',0),((0,0),'normal',0)]:
        I.append(frame('neutral', ey, 'closed', look=look, dy=dy))
    A['idle'] = (I, 260)
    # mumble: half-lid side-eye, low-energy talking, tiny bob
    A['mumble'] = ([frame('flat','half',m,look=(1,0),dy=d) for m,d in
                    [('closed',0),('talk1',0),('closed',1),('talk1',1),('talk2',0),('talk1',0)]], 110)
    # think: pupils up-left, one brow up, smirk, blink
    A['think'] = ([frame('think','normal','smirk',look=(-1,-1)),
                   frame('think','normal','smirk',look=(-1,-1)),
                   frame('think','normal','closed',look=(1,-1)),
                   frame('think','half','closed',look=(1,0)),
                   frame('think','normal','smirk',look=(-1,-1))], 220)
    # hype: big grin, happy eyes, bounce + sparkles
    A['hype'] = ([frame('raised',e,'grin',dy=d,extra=(spark,),t=i) for i,(e,d) in
                  enumerate([('closed',0),('closed',-2),('normal',-1),('closed',0)])], 110)
    # yell: angry, big mouth, shake, motion lines
    A['yell'] = ([frame('angry','squint',m,dx=sx,extra=(motion_lines,),t=i) for i,(m,sx) in
                  enumerate([('yell',0),('yell2',1),('yell',-1),('yell2',0)])], 80)
    # rage: red, crazy eyes, huge mouth, strong shake, steam + !
    A['rage'] = ([frame('angry','crazy',m,dx=sx,dy=sy,rage=1,extra=(steam,motion_lines,bang),t=i,bdx=sx//2) for i,(m,sx,sy) in
                  enumerate([('rage',2,0),('yell2',-2,1),('rage',1,-1),('yell2',-1,0),('rage',2,1),('rage',-2,0)])], 60)
    # fired: side glance -> shocked double take -> smug rehire
    A['fired'] = ([frame('flat','half','closed',look=(1,0)),
                   frame('raised','wide','O',dy=-1,extra=(sweat,),t=0),
                   frame('raised','wide','O',dy=-2,extra=(sweat,),t=1),
                   frame('raised','wide','O',dy=-1,extra=(sweat,),t=2),
                   frame('neutral','normal','smirk',look=(-1,0)),
                   frame('raised','closed','grin')], 200)
    return A

def export(outdir, scale=6):
    os.makedirs(outdir, exist_ok=True)
    A = anims(); manifest = {}
    sheet_frames = []
    for name, (frames, ms) in A.items():
        big = [f.resize((W*scale, H*scale), Image.NEAREST) for f in frames]
        # transparent GIF
        pal = [b.convert('RGBA') for b in big]
        pal[0].save(f"{outdir}/swarmlord_{name}.gif", save_all=True, append_images=pal[1:],
                    duration=ms, loop=0, disposal=2, transparency=0, optimize=False)
        # stream-cam GIF (dark bg + frame) for sharing
        cam = []
        for b in big:
            bg = Image.new('RGBA', b.size, (24,16,40,255))
            d = ImageDraw.Draw(bg)
            for y in range(0, b.size[1], scale*2):
                d.rectangle([0,y,b.size[0],y+scale-1], fill=(30,20,52,255))
            bg.alpha_composite(b)
            d = ImageDraw.Draw(bg); d.rectangle([0,0,b.size[0]-1,b.size[1]-1], outline=(157,255,106,255), width=scale)
            d.rectangle([scale*3, scale*3, scale*11, scale*6], fill=(230,40,60,255))
            cam.append(bg.convert('RGB'))
        cam[0].save(f"{outdir}/swarmlord_{name}_cam.gif", save_all=True, append_images=cam[1:], duration=ms, loop=0)
        for i, f in enumerate(frames): f.save(f"{outdir}/frames/{name}_{i}.png") if os.path.isdir(f"{outdir}/frames") else None
        key = dict(idle=0, mumble=1, think=0, hype=0, yell=1, rage=0, fired=2)[name]
        big[key].save(f"{outdir}/swarmlord_{name}.png")   # still for animations-off
        manifest[name] = dict(frames=len(frames), ms=ms, gif=f"swarmlord_{name}.gif", cam=f"swarmlord_{name}_cam.gif", still=f"swarmlord_{name}.png")
        sheet_frames.append(frames)
    # preview sheet: one row per anim
    cols = max(len(f) for f in sheet_frames)
    sheet = Image.new('RGBA', (cols*W, len(sheet_frames)*H), (60,50,80,255))
    for r, fr in enumerate(sheet_frames):
        for c, f in enumerate(fr): sheet.alpha_composite(f, (c*W, r*H))
    sheet.resize((sheet.width*4, sheet.height*4), Image.NEAREST).save(f"{outdir}/swarmlord_sheet_preview.png")
    json.dump(dict(size=[W,H], scale=scale, anims=manifest), open(f"{outdir}/manifest.json","w"), indent=2)
    return A

if __name__ == '__main__':
    export(sys.argv[1] if len(sys.argv) > 1 else 'out')
