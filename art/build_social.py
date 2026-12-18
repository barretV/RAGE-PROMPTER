"""Cut the social-media clip from the demo recording.

    python art/build_social.py

Writes docs/assets/social/rage-prompter-social.mp4: 1920x1080, 30 fps, about 25 s, captions burned in
(most feeds autoplay muted), sound effects leveled, then set to half volume (about -20 LUFS). Built for native upload to X, Reddit and Discord.

  0.0 s  cold open: SWARMLORD mid-scream, same framing as the next shot, 0.2 s dissolve  "my prompts were too polite."
  2.0 s  the normal prompt being typed (2.5x)            "so I type like a normal person..."
  5.0 s  the rant, line by line                          "...and SWARMLORD yells it at the AI first"
 17.0 s  the agent does the work (1.5x)                  "then it actually does the work. 14/14 tests pass."
 20.9 s  smooth crossfade into the end card, then where to get it

Times below are in the source recording (docs/assets/rage-prompter-demo.mp4). Re-run after re-recording it,
and check the beats still line up.
"""
import json, os, subprocess
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SRC = os.path.join(ROOT, "docs", "assets", "rage-prompter-demo.mp4")
OUT_DIR = os.path.join(ROOT, "docs", "assets", "social")
TMP = os.path.join(HERE, "out", "social")
W, H, FPS = 1920, 1080, 30
XFADE = 0.6                              # seconds of crossfade into the end card
SFX_GAIN = 0.25                          # the demo's sound effects at a quarter volume (-12 dB) after leveling
BOLD = "C:/Windows/Fonts/segoeuib.ttf"
MONO = "C:/Windows/Fonts/CascadiaMono.ttf"

# Impact hits, seconds into each beat: (time, strength). Each one punches the camera in on SWARMLORD's
# chat bar, shakes it and flashes red, then settles back in about half a second.
HITS = {
    "open": [(0.15, 0.14)],                         # opens mid-scream; frame 0 stays clean for the thumbnail
    "rant": [(3.0, 0.10), (7.0, 0.24), (9.0, 0.16)], # yell, RAGE ("...I AM UNPLUGGING THE PC!"), fired
}
ANCHOR_Y = {"open": 0.69, "rant": 0.69}              # where the chat bar sits, as a share of the frame height
# A steady zoom a beat can start at, easing back to 1x between two times (seconds into the beat):
# {"beat": (extra zoom, ease from, ease to)}. Unused for now: the cold open uses the same framing as the
# shot after it, so the dissolve between them never jumps, and frame 0 (the thumbnail) shows the whole chat bar.
PULLBACK = {}
# Crossfades, keyed by the beat they lead into: seconds of dissolve (other beats hard-cut).
DISSOLVE = {"type": 0.2, "end": XFADE}

# (name, source start, source end, speed, crop or None, has captions). The caption words come from the narrator's
# lines in art/build_voice.py, so they always match what is said.
CHAT = (355, 200, 1500, 844)            # the chat column without the sidebar, so text stays readable on phones
BEATS = [
    ("open",  15.0, 18.1, 1.0, CHAT, True),
    ("type",   0.6,  8.0, 2.5, CHAT, True),
    ("rant",   8.0, 20.0, 1.0, CHAT, True),
    ("work",  20.0, 26.8, 1.1, CHAT, True),
    ("end",   49.9, 54.1, 1.0, None, False),
]


VOICE = os.path.join(HERE, "out", "social")     # voice_<n>.wav + voice.json from art/build_voice.py
VOICE_GAIN_LUFS = -15                           # the narrator sits on top; the sound effects stay under it
HILITE = (255, 225, 77)                         # the word being spoken


def caption(text, path, hi=None):
    """A full-width bar for the top of the frame: big white bold text, black outline, dark backing.
    hi: index of the word to light up (the one being spoken)."""
    im = Image.new("RGBA", (W, 132), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    for y in range(132):                                   # backing fades out at the bottom edge
        a = 235 if y < 104 else int(235 * (132 - y) / 28)
        d.line([(0, y), (W, y)], fill=(8, 7, 14, a))
    f = ImageFont.truetype(BOLD, 60)
    words, space = text.split(" "), d.textlength(" ", font=f)
    x = (W - d.textlength(text, font=f)) / 2
    for j, w in enumerate(words):                       # word by word, so one can be lit without moving the rest
        d.text((x, 20), w, font=f, fill=HILITE if j == hi else (255, 255, 255), stroke_width=4, stroke_fill=(0, 0, 0))
        x += d.textlength(w, font=f) + space
    im.save(path)


def end_line(path):
    """Where to get it, under the end card's tagline."""
    im = Image.new("RGBA", (W, 120), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    f1, f2 = ImageFont.truetype(BOLD, 40), ImageFont.truetype(MONO, 36)
    t1, t2 = "FREE CLAUDE CODE SKILL", "github.com/barretV/RAGE-PROMPTER"
    d.text(((W - d.textlength(t1, font=f1)) / 2, 0), t1, font=f1, fill=(57, 255, 136), stroke_width=2, stroke_fill=(0, 0, 0))
    d.text(((W - d.textlength(t2, font=f2)) / 2, 62), t2, font=f2, fill=(244, 241, 255), stroke_width=2, stroke_fill=(0, 0, 0))
    im.save(path)


def main():
    os.makedirs(OUT_DIR, exist_ok=True); os.makedirs(TMP, exist_ok=True)
    inputs, chains, cats = ["-i", SRC], [], []
    timing = json.load(open(os.path.join(VOICE, "voice.json")))
    for i, (name, a, b, speed, crop, cap) in enumerate(BEATS):
        v = f"[0:v]trim={a}:{b},setpts=(PTS-STARTPTS)/{speed}"
        if crop:
            x, y, w, h = crop
            v += f",crop={w}:{h}:{x}:{y}"
        v += f",scale={W}:{H}:flags=lanczos,fps={FPS}"
        if name in HITS:
            # punch: zoom jumps in on each hit and decays; shake rides on the punch alone, so it never shows an edge
            p = "+".join(f"{k}*if(gte(it,{t}),exp(-(it-{t})*5),0)" for t, k in HITS[name])
            base = "0"
            if name in PULLBACK:
                z0, t0, t1 = PULLBACK[name]
                e = f"clip((it-{t0})/{t1 - t0},0,1)"
                base = f"{z0}*(1-{e}*{e}*(3-2*{e}))"
            ay = ANCHOR_Y[name]
            v += (f",scale={W * 2}:{H * 2}:flags=lanczos"
                  f",zoompan=z='1+{base}+{p}':d=1:s={W}x{H}:fps={FPS}"
                  f":x='iw/2-iw/zoom/2+(iw-iw/(1+{p}))*0.12*sin(it*48)'"
                  f":y='ih*{ay}-ih/zoom*{ay}+(ih-ih/(1+{p}))*0.10*sin(it*41+1)'")
            flash = "+".join(f"between(t,{t},{t + 0.07:.2f})" for t, k in HITS[name] if k >= 0.15)
            if flash:
                v += f",drawbox=x=0:y=0:w=iw:h=ih:color=0xff2040@0.06:t=fill:enable='{flash}'"
        v += ",format=yuv420p"
        lines = [ln for ln in timing if ln["shot"] == name and ln["caption"]]
        if cap and lines:
            # one caption per narrator line, up from the line's start (the first from the cut) until the next line
            chains.append(f"{v}[v{i}a]")
            last, beat_len = f"[v{i}a]", (b - a) / speed
            for li, ln in enumerate(lines):
                text = " ".join(w["word"] for w in ln["words"])
                c0 = 0.0 if li == 0 else ln["at"]
                c1 = lines[li + 1]["at"] if li + 1 < len(lines) else beat_len + 1
                p = os.path.join(TMP, f"cap_{ln['n']}.png"); caption(text, p)
                inputs += ["-i", p]; k = len(inputs) // 2 - 1
                chains.append(f"{last}[{k}:v]overlay=0:0:enable='between(t,{c0:.3f},{c1 - 0.001:.3f})'[v{i}c{li}]")
                last = f"[v{i}c{li}]"
                # karaoke: each word lights up from the moment it is spoken until the next one starts
                spans = ln["words"]
                for j, sp in enumerate(spans):
                    p = os.path.join(TMP, f"cap_{ln['n']}_{j}.png"); caption(text, p, hi=j)
                    inputs += ["-i", p]; k = len(inputs) // 2 - 1
                    t0 = ln["at"] + sp["start"]
                    t1 = ln["at"] + (spans[j + 1]["start"] if j + 1 < len(spans) else sp["end"] + 0.35)
                    t1 = min(t1, c1 - 0.001)
                    chains.append(f"{last}[{k}:v]overlay=0:0:enable='between(t,{t0:.3f},{t1:.3f})'[v{i}h{li}_{j}]")
                    last = f"[v{i}h{li}_{j}]"
            chains.append(f"{last}null[v{i}]")
        elif name == "end":
            p = os.path.join(TMP, "end_line.png"); end_line(p)
            inputs += ["-i", p]; k = len(inputs) // 2 - 1
            # the GitHub line fades up once the crossfade into the card has finished
            chains.append(f"{v}[v{i}a]")
            chains.append(f"[{k}:v]format=rgba,loop=-1:1:0,setpts=N/{FPS}/TB,fade=t=in:st={XFADE + 0.3:.2f}:d=0.5:alpha=1[ln]")
            chains.append(f"[v{i}a][ln]overlay=0:812:shortest=1[v{i}]")
        else:
            chains.append(f"{v}[v{i}]")
        aud = f"[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS"
        if speed != 1.0:
            aud += f",atempo={speed}" if speed <= 2.0 else f",atempo=2.0,atempo={speed / 2.0}"
        chains.append(f"{aud}[a{i}]")
        cats.append(f"[v{i}][a{i}]")
    # hard cuts between most beats (they are the rhythm); a dissolve where DISSOLVE asks for one
    cur_v, cur_a = "[v0]", "[a0]"
    length = (BEATS[0][2] - BEATS[0][1]) / BEATS[0][3]
    starts = [0.0]                                     # when each beat begins in the finished clip
    for i in range(1, len(BEATS)):
        name, a, b, sp, _, _ = BEATS[i]
        dur, d = (b - a) / sp, DISSOLVE.get(name, 0)
        nv, na = f"[x{i}]", f"[y{i}]"
        if d:
            chains.append(f"{cur_v}settb=1/{FPS},fps={FPS}[p{i}];[v{i}]settb=1/{FPS},fps={FPS}[q{i}]")
            chains.append(f"[p{i}][q{i}]xfade=transition=fade:duration={d}:offset={length - d:.3f}{nv}")
            chains.append(f"{cur_a}[a{i}]acrossfade=d={d}{na}")
        else:
            chains.append(f"{cur_v}{cur_a}[v{i}][a{i}]concat=n=2:v=1:a=1{nv}{na}")
        starts.append(length - d)
        cur_v, cur_a, length = nv, na, length + dur - d
    total = length
    chains.append(f"{cur_v}fade=t=out:st={total - 0.5:.3f}:d=0.5[vo]")
    chains.append(f"{cur_a}loudnorm=I=-14:TP=-1.5:LRA=11,volume={SFX_GAIN}[sfx]")
    # the narrator: each line starts at its shot's start plus its offset, the same clock the word highlights use
    mix, names = ["[sfx]"], [bt[0] for bt in BEATS]
    for ln in timing:
        bi = names.index(ln["shot"])
        beat_len = (BEATS[bi][2] - BEATS[bi][1]) / BEATS[bi][3]
        assert ln["at"] + ln["words"][-1]["end"] <= beat_len - DISSOLVE.get(names[bi + 1] if bi + 1 < len(names) else "", 0), f"line {ln['n']} is still talking when its shot ends"
        inputs += ["-i", os.path.join(VOICE, f"voice_{ln['n']}.wav")]; k = len(inputs) // 2 - 1
        ms = round((starts[bi] + ln["at"]) * 1000)
        n = ln["n"]
        chains.append(f"[{k}:a]aresample=48000,aformat=channel_layouts=stereo,loudnorm=I={VOICE_GAIN_LUFS}:TP=-2,adelay={ms}|{ms}[vo{n}]")
        mix.append(f"[vo{n}]")
    chains.append("".join(mix) + f"amix=inputs={len(mix)}:normalize=0:duration=first,alimiter=limit=0.84:level=0,"
                  f"afade=t=out:st={total - 0.5:.3f}:d=0.5[ao]")
    out = os.path.join(OUT_DIR, "rage-prompter-social.mp4")
    cmd = ["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", ";".join(chains), "-map", "[vo]", "-map", "[ao]",
           "-c:v", "libx264", "-profile:v", "high", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p",
           "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-movflags", "+faststart", out]
    subprocess.run(cmd, check=True)
    print(f"wrote {out}: {os.path.getsize(out) / 1e6:.1f} MB")


if __name__ == "__main__":
    main()
