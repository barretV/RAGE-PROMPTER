"""SWARMLORD frame review + pixel editor.

    python art/review/serve.py            # then open http://127.0.0.1:8790/

Two kinds of edits:
  * Base faces  - the 12 expression sprites (art/moss/native_all). Fix something once and it
                  changes in every frame that uses that face. The first save keeps the original in
                  art/moss/native_all_orig, and Revert puts it back.
  * Frames      - one frame of one animation. Saved as a patch (art/review/edits/<anim>_<i>.png):
                  only the pixels you changed, so the effects can be re-rendered under it. Magenta
                  (255,0,255) in a patch means "erase to transparent".
EXPORT re-renders every GIF and still, copies them into the skill and the site, rebuilds the
offline player and the site page, and refreshes the installed skill.
"""
import base64, importlib, io, json, os, shutil, subprocess, sys, threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ART = os.path.dirname(HERE)
ROOT = os.path.dirname(ART)
sys.path.insert(0, ART)
import swarmlord_v2 as v

ORIG = os.path.join(ART, "moss", "native_all_orig")
LOCK = threading.Lock()
CACHE = {}


def anims():
    if "A" not in CACHE:
        CACHE["A"] = v.anims()
    return CACHE["A"]


def reload_sprites():
    global v
    v = importlib.reload(v)
    CACHE.clear()


def sprite_path(name): return os.path.join(v.SRC, f"seed_00081_{name}_00001_.png")


def png_bytes(img):
    b = io.BytesIO(); img.save(b, "PNG"); return b.getvalue()


def decode(data_url):
    raw = base64.b64decode(data_url.split(",", 1)[1] if "," in data_url else data_url)
    return Image.open(io.BytesIO(raw)).convert("RGBA")


def palette():
    cols = set()
    for name in v.ORDER + v.CHILL:
        a = np.array(Image.open(sprite_path(name)).convert("RGBA")).reshape(-1, 4)
        cols |= {tuple(c[:3]) for c in a if c[3] > 0}
    cols |= {c[:3] for c in (v.INK, v.WHITE, v.STEAM, v.STEAM2, v.RED, v.RED2, v.ORANGE, v.YEL)}
    lum = lambda c: 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]
    return ["#%02x%02x%02x" % c for c in sorted(cols, key=lum)]


def state():
    A = anims()
    return {
        "canvas": [v.W, v.H],
        "sprites": [{"name": n, "w": v.SW, "h": v.SH, "orig": os.path.exists(os.path.join(ORIG, os.path.basename(sprite_path(n))))} for n in v.ORDER + v.CHILL],
        "anims": [{"name": k, "ms": ms, "frames": len(fr), "patched": [os.path.exists(v.patch_path(k, i)) for i in range(len(fr))]} for k, (fr, ms) in A.items()],
        "palette": palette(),
    }


class H(SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=HERE, **k)

    def send(self, code, body, ctype="application/json"):
        if isinstance(body, (dict, list)): body = json.dumps(body).encode()
        self.send_response(code); self.send_header("Content-Type", ctype)
        self.send_header("Cache-Control", "no-store"); self.send_header("Content-Length", str(len(body)))
        self.end_headers(); self.wfile.write(body)

    def do_GET(self):
        p = self.path.split("?")[0]
        try:
            with LOCK:
                if p == "/api/state": return self.send(200, state())
                if p.startswith("/img/sprite/"):
                    name = p.rsplit("/", 1)[1][:-4]
                    if name not in v.ORDER + v.CHILL: return self.send(404, {"error": "no such sprite"})
                    return self.send(200, open(sprite_path(name), "rb").read(), "image/png")
                if p.startswith("/img/frame/"):
                    _, _, _, name, i = p.split("/"); i = int(i[:-4])
                    fr, _ = anims()[name]
                    return self.send(200, png_bytes(v.apply_patch(fr[i], name, i)), "image/png")
        except (KeyError, IndexError, ValueError) as e:
            return self.send(404, {"error": str(e)})
        if p == "/": self.path = "/index.html"
        return super().do_GET()

    def do_POST(self):
        body = json.loads(self.rfile.read(int(self.headers.get("Content-Length", 0))) or b"{}")
        p = self.path
        with LOCK:
            try:
                if p == "/api/sprite":           # save a base face
                    name = body["name"]; assert name in v.ORDER + v.CHILL
                    img = decode(body["png"]); assert img.size == (v.SW, v.SH), "wrong size"
                    path = sprite_path(name); os.makedirs(ORIG, exist_ok=True)
                    bak = os.path.join(ORIG, os.path.basename(path))
                    if not os.path.exists(bak): shutil.copy2(path, bak)
                    img.save(path); reload_sprites()
                    return self.send(200, {"ok": True})
                if p == "/api/sprite-revert":
                    name = body["name"]; path = sprite_path(name)
                    bak = os.path.join(ORIG, os.path.basename(path))
                    if not os.path.exists(bak): return self.send(400, {"error": "no backup"})
                    shutil.copy2(bak, path); reload_sprites()
                    return self.send(200, {"ok": True})
                if p == "/api/frame":            # save a frame as a patch over the generated frame
                    name, i = body["anim"], int(body["i"])
                    clean = np.array(anims()[name][0][i]); new = np.array(decode(body["png"]))
                    assert new.shape == clean.shape, "wrong size"
                    diff = np.any(new != clean, axis=2)
                    patch = np.zeros_like(new)
                    patch[diff] = new[diff]
                    gone = diff & (new[:, :, 3] == 0)
                    patch[gone] = (*v.ERASE, 255)
                    os.makedirs(v.EDITS, exist_ok=True); path = v.patch_path(name, i)
                    if diff.any(): Image.fromarray(patch).save(path)
                    elif os.path.exists(path): os.remove(path)
                    return self.send(200, {"ok": True, "pixels": int(diff.sum())})
                if p == "/api/frame-revert":
                    path = v.patch_path(body["anim"], int(body["i"]))
                    if os.path.exists(path): os.remove(path)
                    return self.send(200, {"ok": True})
                if p == "/api/export":
                    return self.send(200, export())
            except (KeyError, AssertionError, ValueError) as e:
                return self.send(400, {"error": str(e)})
        return self.send(404, {"error": "unknown endpoint"})

    def log_message(self, fmt, *args):
        if self.command == "POST": sys.stderr.write("%s\n" % (fmt % args))


def export():
    out = os.path.join(ART, "out", "v2")
    v.export(out)
    log = ["rendered " + out]
    for d in ("rage-prompter/assets/swarmlord", "docs/assets/swarmlord"):
        dst = os.path.join(ROOT, d)
        for f in os.listdir(out):
            if f.startswith("swarmlord_") and f != "swarmlord_sheet_preview.png" and f.endswith((".gif", ".png")) or f == "manifest.json":
                shutil.copy2(os.path.join(out, f), dst)
        log.append("copied to " + d)
    for script in ("build_player.py", "build_showcase.py"):
        r = subprocess.run([sys.executable, os.path.join(ART, script)], capture_output=True, text=True, cwd=ROOT)
        log.append(script + (": ok" if r.returncode == 0 else ": FAILED " + r.stderr[-300:]))
    # the chat-bar mod (swarmlord-band): re-bake its frames wherever it is installed
    import glob
    for mod in glob.glob(os.path.join(os.path.expanduser("~"), ".claude", "dev-mods", "*", "swarmlord-band")):
        r = subprocess.run([sys.executable, os.path.join(ART, "build_band.py"), mod], capture_output=True, text=True, cwd=ROOT)
        log.append("band frames: " + ("ok" if r.returncode == 0 else "FAILED " + r.stderr[-300:]))
    skill = os.path.join(os.path.expanduser("~"), ".claude", "skills", "rage-prompter")
    if os.path.isdir(skill):
        shutil.copytree(os.path.join(ROOT, "rage-prompter"), skill, dirs_exist_ok=True)
        log.append("refreshed installed skill")
    return {"ok": True, "log": log}


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8790))
    print(f"SWARMLORD review: http://127.0.0.1:{port}/", flush=True)
    ThreadingHTTPServer(("127.0.0.1", port), H).serve_forever()
