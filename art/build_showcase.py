"""Fill the showcase template with the prompts and verdict -> docs/index.html"""
import html, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
d = root/'docs'
t = (root/'art'/'showcase_template.html').read_text(encoding='utf8')
clean = (d/'prompts'/'clean.txt').read_text(encoding='utf8').strip()
rage = (d/'prompts'/'rage_uncensored.txt').read_text(encoding='utf8').strip()
verdict = (root/'art'/'verdict.html').read_text(encoding='utf8') if (root/'art'/'verdict.html').exists() else ''
repo = (root/'art'/'repo_url.txt').read_text().strip() if (root/'art'/'repo_url.txt').exists() else '../'
site = (root/'art'/'site_url.txt').read_text().strip() if (root/'art'/'site_url.txt').exists() else ''
out = (t.replace('__CLEAN_PROMPT__', html.escape(clean)).replace('__RAGE_PROMPT__', html.escape(rage))
        .replace('__CLEAN_WORDS__', str(len(clean.split()))).replace('__RAGE_WORDS__', str(len(rage.split())))
        .replace('__VERDICT__', verdict).replace('__REPO_URL__', repo).replace('__SITE_URL__', site))
(d/'index.html').write_text(out, encoding='utf8'); print('wrote', d/'index.html')
