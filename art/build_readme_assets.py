"""Build the README's images into docs/assets/readme/.

    python art/build_readme_assets.py

  og.gif + og.png    1200x630 link-preview card (python art/build_readme_assets.py og)
  banner.gif        animated banner: art/readme_banner.html rendered once per SWARMLORD frame (headless Chromium)
  demo_rage.gif     demo clip: a normal prompt, SWARMLORD rages it, the agent does the work

GIFs, because every README viewer animates them. Needs Chromium (same lookup as record_demo.py) and ffmpeg. Re-run after re-recording the demo.
"""
import asyncio, base64, io, json, os, subprocess, sys, tempfile, time, urllib.request
from PIL import Image
import websockets
from record_demo import CDP, CHROME

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, "docs", "assets", "readme")
MP4 = os.path.join(ROOT, "docs", "assets", "rage-prompter-demo.mp4")
SHEETS = json.load(open(os.path.join(ROOT, "docs", "demo", "sheets", "sheets.json")))
PORT = 9337
CLIP_W, FPS = 900, 12

# (name, start s, length s) from the scripted demo
CLIPS = [("demo_rage", 0.4, 27.0)]
async def banner(tag="yell", w=1280, h=400, og=False):
    n, ms = SHEETS[tag]["frames"], SHEETS[tag]["ms"]
    prof = tempfile.mkdtemp()
    chrome = subprocess.Popen([str(CHROME), "--headless=new", f"--remote-debugging-port={PORT}", f"--user-data-dir={prof}",
                               "--allow-file-access-from-files", "--hide-scrollbars", "about:blank"],
                              stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    frames = []
    try:
        for _ in range(60):
            try: tabs = json.load(urllib.request.urlopen(f"http://127.0.0.1:{PORT}/json")); break
            except Exception: time.sleep(.25)
        tab = next(t for t in tabs if t["type"] == "page")
        async with websockets.connect(tab["webSocketDebuggerUrl"], max_size=64 * 1024 * 1024) as ws:
            c = CDP(ws)
            await c("Emulation.setDeviceMetricsOverride", width=w, height=h, deviceScaleFactor=1, mobile=False)
            await c("Page.enable")
            url = "file:///" + os.path.join(HERE, "readme_banner.html").replace("\\", "/")
            for f in range(n):
                await c("Page.navigate", url=f"{url}?tag={tag}&n={n}&f={f}" + ("&og=1" if og else ""))
                await asyncio.sleep(.35)
                shot = await c("Page.captureScreenshot", format="png")
                frames.append(Image.open(io.BytesIO(base64.b64decode(shot["data"]))).convert("RGB"))
    finally:
        chrome.terminate()
        try: chrome.wait(10)
        except Exception: chrome.kill()
    # one shared palette for every frame, so the static parts never shimmer
    strip = Image.new("RGB", (w, h * len(frames)))
    for i, fr in enumerate(frames): strip.paste(fr, (0, h * i))
    pal = strip.quantize(colors=255, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    q = [fr.quantize(palette=pal, dither=Image.Dither.FLOYDSTEINBERG) for fr in frames]
    if og:   # link-preview card (og:image): animated in Discord, the still for apps that only take one frame
        q[0].save(os.path.join(ROOT, "docs", "assets", "og.gif"), save_all=True, append_images=q[1:], duration=ms, loop=0, optimize=False)
        frames[0].save(os.path.join(ROOT, "docs", "assets", "og.png"))
        return
    q[0].save(os.path.join(OUT, "banner.gif"), save_all=True, append_images=q[1:], duration=ms, loop=0, optimize=False)
    frames[0].save(os.path.join(OUT, "banner.png"))     # still fallback


def clips():
    for name, ss, dur in CLIPS:
        # one palette per clip (built from the changes, so text stays crisp), light ordered dither
        vf = (f"fps={FPS},scale={CLIP_W}:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128:stats_mode=diff[p];"
              "[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(ss), "-t", str(dur), "-i", MP4, "-filter_complex", vf,
                        "-loop", "0", os.path.join(OUT, name + ".gif")], check=True)


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    if sys.argv[1:] == ["og"]:
        asyncio.run(banner(w=1200, h=630, og=True)); sys.exit()
    asyncio.run(banner(w=1200, h=630, og=True))
    asyncio.run(banner())
    clips()
    for f in sorted(os.listdir(OUT)):
        print(f"{os.path.getsize(os.path.join(OUT, f)) / 1e6:6.2f} MB  {f}")
