<p align="center">
  <img src="docs/assets/readme/banner.gif" alt="RAGE-PROMPTER: your prompts are too polite. SWARMLORD yelling SWARM IT." width="100%">
</p>

<p align="center">
  <a href="https://barretv.github.io/RAGE-PROMPTER/"><b>▶&nbsp;LIVE&nbsp;SITE</b></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/barretV/RAGE-PROMPTER/releases/latest/download/rage-prompter.zip"><b>⬇&nbsp;DOWNLOAD&nbsp;THE&nbsp;SKILL</b></a>
  &nbsp;·&nbsp;
  <a href="#seven-moods-zero-chill">MOODS</a>
  &nbsp;·&nbsp;
  <a href="#install">INSTALL</a>
</p>

<p align="center">
  Streamers joke that they need a translator to turn their rambling into good prompts.<br>
  <b>RAGE-PROMPTER does the reverse.</b> A skill for <b>Claude Code</b>: type a normal prompt. SWARMLORD yells it at the AI first,<br>
  with every file name, number and requirement still intact.
</p>

<p align="center">
  <img src="docs/assets/readme/demo_rage.gif" alt="Demo: a normal prompt goes in, SWARMLORD rages it, the agent adds the double jump and 14 playtests pass" width="900">
  <br><sub>Mock-up app, real features: the skill plus the SWARMLORD chat-bar mod.</sub>
</p>

<h2 align="center">Same game, two prompts</h2>

<p align="center">
  <img src="docs/assets/clean_vs_rage.gif" alt="The clean-prompt game next to the rage-prompt game" width="720">
</p>

Two fresh agents got the same tiny coin-catcher spec, word for word. Same model, same brief; each one saw only its own prompt.

| | Clean prompt | Rage prompt |
|---|---|---|
| **Result** | It works. Flat boxes, plain game over. | Freeze frames, particle bursts, rising chimes, screen shake, a "FASTER!" banner, pause, mute, best score. |
| **Size** | 144 lines | 632 lines, and it playtested itself and fixed a bug it found |

**It's not the yelling, it's the standards.** An earlier test that only yelled the spec came out the same as the clean one. The difference is the *vibe amplifiers*: "I want to FEEL it", "polish it like it's going on Steam tomorrow", "PLAY IT YOURSELF before you tell me it's done". RAGE-PROMPTER writes them into every rant. **[Play both side by side →](https://barretv.github.io/RAGE-PROMPTER/#vs)**

## Seven moods. Zero chill.

<table align="center">
  <tr>
    <td align="center"><img src="docs/assets/swarmlord/swarmlord_idle_cam.gif" width="112" alt="idle"><br><b>IDLE</b><br><sub>waiting</sub></td>
    <td align="center"><img src="docs/assets/swarmlord/swarmlord_mumble_cam.gif" width="112" alt="mumble"><br><b>MUMBLE</b><br><sub>stalling</sub></td>
    <td align="center"><img src="docs/assets/swarmlord/swarmlord_think_cam.gif" width="112" alt="think"><br><b>THINK</b><br><sub>working it out</sub></td>
    <td align="center"><img src="docs/assets/swarmlord/swarmlord_yell_cam.gif" width="112" alt="yell"><br><b>YELL</b><br><sub>demands</sub></td>
    <td align="center"><img src="docs/assets/swarmlord/swarmlord_rage_cam.gif" width="112" alt="rage"><br><b>RAGE</b><br><sub>peak volume</sub></td>
    <td align="center"><img src="docs/assets/swarmlord/swarmlord_fired_cam.gif" width="112" alt="fired"><br><b>FIRED</b><br><sub>...and rehired</sub></td>
    <td align="center"><img src="docs/assets/swarmlord/swarmlord_hype_cam.gif" width="112" alt="hype"><br><b>HYPE</b><br><sub>tests pass</sub></td>
  </tr>
</table>

SWARMLORD is the skill's pixel-art mascot: a blonde, headset-wearing rage streamer, our own parody character. Every line of a rant gets one of these reactions. Paste a rant into the **Try it** box on the [site](https://barretv.github.io/RAGE-PROMPTER/#try) and he acts it out like a visual novel; `rage-prompter/player/index.html` does the same offline.

## What it does

- **Always rage.** Every prompt gets yelled first.
- **Spec survives.** Paths, numbers and code stay exact.
- **Then it works.** The rant runs as your prompt.
- **Asks first.** Wants a pricier model? It checks with you.
- **Side panel.** Long rants stay out of the chat.

<sub>Rage band, side panel and model ask come with the SWARMLORD chat-bar mod.</sub>

## Install

RAGE-PROMPTER comes in two parts. Install both to get the full show:

- **The skill** writes the rants.
- **SWARMLORD in your chat bar** (the `swarmlord-band` mod) acts out every rant live, line by line, with always-rage mode, sounds and a settings card.

**The easy way:** paste this into Claude Code and let it do the work.

```
Install RAGE-PROMPTER from https://github.com/barretV/RAGE-PROMPTER: put its rage-prompter/ folder in my Claude Code skills folder (~/.claude/skills/rage-prompter), then run "claude plugin install swarmlord-band --marketplace barretV/RAGE-PROMPTER" for the SWARMLORD chat-bar mod, then tell me when it's done.
```

Then start a new chat so Claude picks both up.

**By hand:**

1. **[Download `rage-prompter.zip`](https://github.com/barretV/RAGE-PROMPTER/releases/latest/download/rage-prompter.zip)** (4 MB), or copy the [`rage-prompter/`](rage-prompter/) folder from this repo.
2. Put the folder in your skills directory.

macOS / Linux:

```
unzip rage-prompter.zip -d ~/.claude/skills/
```

Windows (PowerShell):

```powershell
Expand-Archive rage-prompter.zip -DestinationPath $HOME\.claude\skills
```

Or right-click the zip, choose **Extract All**, and extract into your `.claude\skills` folder. You should end up with `.claude\skills\rage-prompter\SKILL.md`.

3. Add SWARMLORD to your chat bar. At a Claude Code prompt in a terminal:

```
/plugin install swarmlord-band --marketplace barretV/RAGE-PROMPTER
```

Answer `y` to add the marketplace, then press Enter for the user scope. From a shell instead: `claude plugin install swarmlord-band --marketplace barretV/RAGE-PROMPTER`. In the desktop app: click **+** next to the prompt box, then **Plugins**, **Add marketplace** with `barretV/RAGE-PROMPTER`, then **Add plugin**.

4. Ask Claude to rage-prompt something. The first run asks four quick setup questions.

```
rage-prompt this: Add pagination to GET /orders with page and limit query params, default limit 20, max 100.
```

```
rage-prompt (max): Write a bash script that backs up ~/projects to /mnt/backup nightly with rsync.
```

Works in Claude Code and anywhere Claude Skills run.

## Example

**You:**
> Refactor `utils/date.js` to remove the moment.js dependency and use native `Intl.DateTimeFormat`. Keep the exported function signatures the same. Run the existing tests afterward.

**RAGE-PROMPTER:**
> Hold on. Hold on. HOLD ON. Chat. CHAT. Watch this. So `utils/date.js`, okay? It's using moment.js, which is, like, that's so OLD. I want you to rip out the moment.js dependency, ALL of it, and use native `Intl.DateTimeFormat` instead. But you CANNOT break anything. Keep the exported function signatures the SAME. THE SAME!! And then run the existing tests afterward. OH MY GOOOD, if the tests fail you're FIRED. No no no, you're rehired, sorry. LOCK IN. LET HIM COOK. SWARM THE [ __ ] OUT OF IT.

## Settings

Your answers to the first-run questions are saved to `~/.claude/rage-prompter/settings.json`.

| Setting | Options | Default |
|---|---|---|
| **Send mode** | `auto` (runs it right away), `confirm` (asks "SEND IT?"), `rewrite_only` | `auto` |
| **Intensity** | `mild`, `full`, `max` | `full` |
| **SWARMLORD avatar** | on / off | on |
| **Animations** | on (GIFs) / off (still frames, no shake) | on |
| **Swearing** | `uncensored` / `bleeped` (`[ __ ]`) / `clean` | `bleeped` |
| **Show original prompt** | off (pure rant, never echoed) / on (collapsed above the rant) | off |

Change them any time: `rage-prompter settings`, `turn off animations`, `auto-send from now on`, `reset settings`. One-off overrides like `max this one` or `just rewrite it` don't change what's saved.

<details>
<summary><b>Repo layout and rebuilding the art</b></summary>

```
rage-prompter/                  # the skill (this is what the zip contains)
  SKILL.md                      # instructions Claude follows
  settings.default.json         # default settings (your copy lives in ~/.claude/rage-prompter/)
  references/xqc-vocab-guide.md # distilled style guide + before/after examples
  assets/swarmlord/             # reaction GIFs (transparent + stream-cam) and still PNGs
  player/index.html             # offline dialogue-box player
docs/                           # GitHub Pages site: index.html, demo/, games, prompts, downloads/
art/
  swarmlord_v2.py               # animates the SWARMLORD sprites (+ hand edits from art/review/)
  review/                       # local frame review and pixel-edit page (python art/review/serve.py)
  build_demo_sheets.py          # sprite sheets for the site's demo and face carousel
  record_demo.py                # records docs/demo/ to docs/assets/rage-prompter-demo.mp4 (1080p60, sound)
  build_readme_assets.py        # this README's banner, demo GIFs and feature stills
  build_player.py               # embeds the GIFs into player/index.html
  record_games.py               # re-records the clean vs rage game GIFs
```

After changing the art: `python art/swarmlord_v2.py`, copy `art/out/v2/swarmlord_*` into `rage-prompter/assets/swarmlord/` and `docs/assets/swarmlord/`, then run `build_player.py`, `build_demo_sheets.py`, `record_demo.py` and `build_readme_assets.py`. `docs/index.html` is edited by hand.

</details>

## About the style guide

The guide was distilled from frequency analysis of a large set of public livestream captions: filler-word rates, common phrase frames, and how the speaker directs AI agents. Only patterns and short stock phrases are included; **no transcript passages are reproduced**, and all examples are original.

## Disclaimer

Parody and fan project inspired by xQc's vibe-coding streams. Not affiliated with or endorsed by xQc or any company. SWARMLORD is an original character, generated with a local pixel-art model and animated in code, not traced from any footage. Output imitates a general speaking style and is not a real quote from anyone.

## License

[MIT](LICENSE). Fork it, remix it, yell at your own agents with it.
