"""Embed SWARMLORD GIFs into the player so it is one self-contained HTML file."""
import base64, json, pathlib, sys
root = pathlib.Path(__file__).resolve().parent.parent
gifdir = root/'rage-prompter'/'assets'/'swarmlord'
gifs = {t: 'data:image/gif;base64,'+base64.b64encode((gifdir/f'swarmlord_{t}.gif').read_bytes()).decode()
        for t in ['idle','mumble','think','hype','yell','rage','fired']}
stills = {t: 'data:image/png;base64,'+base64.b64encode((gifdir/f'swarmlord_{t}.png').read_bytes()).decode() for t in gifs}
html = (root/'art'/'player_template.html').read_text(encoding='utf8').replace('__GIFS__', json.dumps(gifs)).replace('__STILLS__', json.dumps(stills))
out = root/'rage-prompter'/'player'/'index.html'; out.write_text(html, encoding='utf8')
print(out, len(html)//1024, 'KB')
