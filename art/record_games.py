"""Record each showcase game with identical scripted input (headless Chromium over CDP).
Same seed for Math.random, same mouse path, same start key. Output: docs/assets/<game>.gif
Usage: python record_games.py clean rage_v1 rage rage_uncensored"""
import asyncio, base64, io, json, math, os, pathlib, subprocess, sys, tempfile, time, urllib.request
import websockets
from PIL import Image
ROOT = pathlib.Path(__file__).resolve().parent.parent
CHROME = pathlib.Path(os.environ['LOCALAPPDATA'])/'ms-playwright'/'chromium-1248'/'chrome-win64'/'chrome.exe'
W, H, SECS, FPS, PORT = 600, 600, 14, 12, 9333
MAX_STEP = 40
RESTART_JS = """[...document.querySelectorAll('button')].filter(b=>/restart|play|again|start/i.test(b.textContent)
  && b.offsetParent!==null && getComputedStyle(b).visibility!=='hidden' && getComputedStyle(b).opacity>0.5).forEach(b=>b.click())"""  # px per frame the bot can move: fast but not perfect
SEED_JS = """(()=>{let s=1337;Math.random=function(){s=(s*1664525+1013904223)>>>0;return s/4294967296;};})();"""

def coin_target(img):
    """Same bot for every game: find the lowest gold-coloured pixel blob in the play area."""
    sm = img.resize((W//4, H//4)); px = sm.load(); best = None
    for y in range(int(H/4*0.12), int(H/4*0.88)):
        xs = [x for x in range(W//4) if (lambda r,g,b: r>150 and g>100 and b<g*0.55 and g>r*0.6)(*px[x,y])]
        if xs: best = (sum(xs)/len(xs))*4
    return best

async def run(name):
    prof = tempfile.mkdtemp()
    p = subprocess.Popen([str(CHROME), '--headless=new', f'--remote-debugging-port={PORT}', f'--user-data-dir={prof}',
                          '--autoplay-policy=no-user-gesture-required', '--mute-audio', f'--window-size={W},{H}', 'about:blank'],
                         stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        for _ in range(50):
            try: tabs = json.load(urllib.request.urlopen(f'http://127.0.0.1:{PORT}/json')); break
            except Exception: time.sleep(0.2)
        ws_url = [t for t in tabs if t['type']=='page'][0]['webSocketDebuggerUrl']
        async with websockets.connect(ws_url, max_size=50_000_000) as ws:
            mid = 0
            async def cmd(method, **params):
                nonlocal mid; mid += 1; my = mid
                await ws.send(json.dumps({'id': my, 'method': method, 'params': params}))
                while True:
                    m = json.loads(await ws.recv())
                    if m.get('id') == my: return m.get('result', {})
            await cmd('Emulation.setDeviceMetricsOverride', width=W, height=H, deviceScaleFactor=1, mobile=False)
            await cmd('Page.enable')
            await cmd('Page.addScriptToEvaluateOnNewDocument', source=SEED_JS)
            url = (ROOT/'docs'/'games'/f'{name}.html').as_uri()
            await cmd('Page.navigate', url=url); await asyncio.sleep(1.0)
            await cmd('Input.dispatchMouseEvent', type='mouseMoved', x=W/2, y=H-60)
            frames, t0, started, mx = [], time.perf_counter(), False, W/2
            while (t := time.perf_counter()-t0) < SECS:
                if not started and t > 0.4:
                    for k, code in (('Enter', 13), (' ', 32)):
                        await cmd('Input.dispatchKeyEvent', type='keyDown', key=k, code='Enter' if k=='Enter' else 'Space', windowsVirtualKeyCode=code)
                        await cmd('Input.dispatchKeyEvent', type='keyUp', key=k, code='Enter' if k=='Enter' else 'Space', windowsVirtualKeyCode=code)
                    started = True
                if len(frames) % 6 == 0:  # same auto-restart for every game: click any visible Play/Restart button
                    await cmd('Runtime.evaluate', expression=RESTART_JS)
                shot = await cmd('Page.captureScreenshot', format='jpeg', quality=80)
                img = Image.open(io.BytesIO(base64.b64decode(shot['data']))).convert('RGB'); frames.append(img)
                tx = coin_target(img)
                if tx is not None: mx += max(-MAX_STEP, min(MAX_STEP, tx - mx))
                await cmd('Input.dispatchMouseEvent', type='mouseMoved', x=max(1,min(W-2,mx)), y=H-60)
                await asyncio.sleep(max(0, (len(frames)/FPS) - (time.perf_counter()-t0)))
        out = ROOT/'docs'/'assets'/f'{name}.gif'
        small = [f.resize((360, 360), Image.LANCZOS) for f in frames]
        small = [f.quantize(colors=128, method=Image.Quantize.MEDIANCUT) for f in small]
        small[0].save(out, save_all=True, append_images=small[1:], duration=int(1000/FPS), loop=0, optimize=True)
        print(name, len(frames), 'frames ->', out, out.stat().st_size//1024, 'KB')
    finally:
        p.terminate(); p.wait()

for n in sys.argv[1:]:
    asyncio.run(run(n)); time.sleep(3)
