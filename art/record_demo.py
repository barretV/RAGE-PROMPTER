"""Record the site's scripted demo (docs/demo/) to docs/assets/rage-prompter-demo.mp4.

    python art/record_demo.py [--fps 60] [--scale 1.5] [--url http://127.0.0.1:8801/demo/?capture]

Frame-exact: headless Chromium over CDP, the demo seeked to i/fps before every screenshot,
so the video never drops or doubles a frame whatever the machine. 1280x720 CSS pixels at
--scale 1.5 gives 1920x1080. The sound track is built from the demo's own cue sheet
(window.__demo.events): soft key clicks, mouse clicks, a send blip, and the chat-bar mod's
yell/rage sounds on those rant lines. Needs ffmpeg on PATH and the site served (python -m
http.server 8801 --bind 127.0.0.1 from docs/).
"""
import argparse, asyncio, base64, json, math, os, pathlib, random, struct, subprocess, sys, tempfile, time, urllib.request, wave
import websockets

ROOT = pathlib.Path(__file__).resolve().parent.parent
CHROME = pathlib.Path(os.environ['LOCALAPPDATA']) / 'ms-playwright' / 'chromium-1248' / 'chrome-win64' / 'chrome.exe'
MOD_SOUNDS = pathlib.Path(os.environ['USERPROFILE']) / '.claude' / 'dev-mods' / 'c02ecc6b-cf8a-4693-a842-4f9cde85a0ee' / 'swarmlord-band' / 'sounds'
OUT = ROOT / 'docs' / 'assets' / 'rage-prompter-demo.mp4'
SR, PORT = 44100, 9334


class CDP:
    def __init__(self, ws): self.ws, self.n = ws, 0
    async def __call__(self, method, **params):
        self.n += 1; i = self.n
        await self.ws.send(json.dumps({'id': i, 'method': method, 'params': params}))
        while True:
            m = json.loads(await self.ws.recv())
            if m.get('id') == i:
                if 'error' in m: raise RuntimeError(f"{method}: {m['error']}")
                return m['result']
    async def js(self, expr):
        r = await self('Runtime.evaluate', expression=expr, returnByValue=True, awaitPromise=True)
        return r['result'].get('value')


# ---------- sound track ----------
def read_wav(p):
    with wave.open(str(p)) as w:
        sr, n, ch = w.getframerate(), w.getnframes(), w.getnchannels()
        raw = struct.unpack(f'<{n * ch}h', w.readframes(n))
    mono = [raw[i * ch] / 32768 for i in range(n)]
    if sr != SR:  # nearest resample is fine for these chiptune blips
        mono = [mono[min(n - 1, int(i * sr / SR))] for i in range(int(n * SR / sr))]
    return mono

def click(rnd, dur=.018, gain=.22, tone=None):
    """A soft keyboard tick: a burst of filtered noise with a fast decay (plus an optional pitched body)."""
    out, lp = [], 0.0
    for i in range(int(dur * SR)):
        env = math.exp(-i / (SR * dur / 5))
        lp += .35 * ((rnd.random() * 2 - 1) - lp)
        s = lp * env
        if tone: s += .5 * math.sin(2 * math.pi * tone * i / SR) * env
        out.append(s * gain)
    return out

def build_audio(ev, length, path):
    rnd = random.Random(42)
    track = [0.0] * int((length + .5) * SR)
    def mix(at, samples, g=1.0):
        o = int(at * SR)
        for i, s in enumerate(samples):
            if 0 <= o + i < len(track): track[o + i] += s * g
    for t in ev['keys']: mix(t, click(rnd, .016 + rnd.random() * .008, .16 + rnd.random() * .06, 1800 + rnd.random() * 500))
    for t in ev['clicks']: mix(t, click(rnd, .03, .3, 900))
    for t in ev['send']: mix(t, [.18 * math.sin(2 * math.pi * (660 + 500 * i / (.09 * SR)) * i / SR) * math.exp(-i / (SR * .03)) for i in range(int(.09 * SR))])
    sfx = {}
    for name in ('yell', 'rage'):
        p = MOD_SOUNDS / f'{name}.wav'
        if p.exists(): sfx[name] = read_wav(p)
    for t, tag in ev['lines']:
        if tag in sfx: mix(t, sfx[tag], .9)
    # end card: a little rising arpeggio
    for k, f in enumerate((523, 659, 784, 1047)):
        mix(ev['end'] + .12 * k, [.16 * (1 if (i * f * 2 // SR) % 2 else -1) * math.exp(-i / (SR * .12)) for i in range(int(.35 * SR))])
    peak = max(1e-9, max(abs(s) for s in track))
    k = min(1.0, .89 / peak)
    with wave.open(str(path), 'w') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(b''.join(struct.pack('<h', int(max(-1, min(1, s * k)) * 32767)) for s in track))


# ---------- video ----------
async def record(url, fps, scale, out=None):
    global OUT
    if out: OUT = pathlib.Path(out)
    prof = tempfile.mkdtemp()
    chrome = subprocess.Popen([str(CHROME), '--headless=new', f'--remote-debugging-port={PORT}', f'--user-data-dir={prof}',
                               '--hide-scrollbars', '--mute-audio', '--window-size=1280,720', 'about:blank'],
                              stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    ff = None
    try:
        for _ in range(60):
            try: tabs = json.load(urllib.request.urlopen(f'http://127.0.0.1:{PORT}/json')); break
            except Exception: time.sleep(.25)
        tab = next(t for t in tabs if t['type'] == 'page')
        async with websockets.connect(tab['webSocketDebuggerUrl'], max_size=64 * 1024 * 1024) as ws:
            cdp = CDP(ws)
            await cdp('Emulation.setDeviceMetricsOverride', width=1280, height=720, deviceScaleFactor=scale, mobile=False)
            await cdp('Page.enable')
            await cdp('Page.navigate', url=url)
            for _ in range(100):
                if await cdp.js('!!(window.__demo && window.__demo.ready)'): break
                await asyncio.sleep(.1)
            else: raise RuntimeError('demo never got ready (is the site served?)')
            length = await cdp.js('__demo.length')
            ev = await cdp.js('__demo.events')
            wav = OUT.with_suffix('.wav')
            build_audio(ev, length, wav)
            frames = int(length * fps)
            W, H = int(1280 * scale), int(720 * scale)
            ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', str(fps), '-i', '-',
                                   '-i', str(wav), '-vf', f'scale={W}:{H}:flags=lanczos,format=yuv420p',
                                   '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-tune', 'animation',
                                   '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', str(OUT)],
                                  stdin=subprocess.PIPE)
            t0 = time.time()
            for i in range(frames):
                await cdp.js(f'__demo.seek({i / fps})')
                shot = await cdp('Page.captureScreenshot', format='png')
                ff.stdin.write(base64.b64decode(shot['data']))
                if i % (fps * 5) == 0:
                    print(f'{i / fps:5.1f}s / {length}s  ({time.time() - t0:.0f}s elapsed)', flush=True)
            ff.stdin.close(); ff.wait()
            wav.unlink(missing_ok=True)
            if ff.returncode: raise RuntimeError(f'ffmpeg failed ({ff.returncode})')
            print(f'wrote {OUT} ({OUT.stat().st_size / 1e6:.1f} MB, {frames} frames at {fps} fps, {W}x{H}) in {time.time() - t0:.0f}s')
    finally:
        if ff and ff.poll() is None: ff.kill()
        chrome.terminate()
        try: chrome.wait(10)
        except Exception: chrome.kill()


if __name__ == '__main__':
    a = argparse.ArgumentParser()
    a.add_argument('--fps', type=int, default=60)
    a.add_argument('--scale', type=float, default=1.5)
    a.add_argument('--url', default='http://127.0.0.1:8801/demo/?capture')
    a.add_argument('--out', help='where to write the MP4 (default docs/assets/rage-prompter-demo.mp4)')
    o = a.parse_args()
    asyncio.run(record(o.url, o.fps, o.scale, o.out))
