---
name: rage-prompter
description: Rewrites clean prompts into chaotic, high-BPM xQc vibe-coding rants, then optionally sends them (rewrite only, confirm, or auto). Has first-run setup and saved settings (send mode, intensity, SWARMLORD avatar, animations).
---

# RAGE-PROMPTER

Turn a clean, well-structured prompt into the kind of caffeinated, stream-of-consciousness rant a streamer would yell at a coding agent mid-session. This is the reverse of a "prompt translator": the user gives you a tidy prompt, you hand back the chaos.

This is a parody style tool. It imitates a general speaking style (pacing, filler, catchphrases). It is not affiliated with or endorsed by any real person, and its output should never be presented as a real quote.

## Settings and first-run setup

Settings live in `~/.claude/rage-prompter/settings.json`, which is per user and survives skill updates. The defaults are in `settings.default.json` next to this file.

| Key | Values | Default | What it does |
|---|---|---|---|
| `send_mode` | `rewrite_only`, `confirm`, `auto` | `auto` | What happens after the rant is written (see Send modes) |
| `intensity` | `mild`, `full`, `max` | `full` | Default rant volume. A level named in the request overrides it for that request |
| `avatar` | `true`, `false` | `true` | SWARMLORD avatar mode (tagged script output for the player) |
| `animations` | `true`, `false` | `true` | Animated GIF reactions, or still frames when off. Also sets the player's motion default |
| `profanity` | `uncensored`, `bleeped`, `clean` | `bleeped` | `uncensored`: real swearing, spelled out. `bleeped`: caption-style `[ __ ]` bleeps. `clean`: no swearing at all |
| `show_original` | `true`, `false` | `false` | `true`: put the original prompt above the rant in a collapsed `<details>` block, for checking nothing was lost. `false`: never quote, repeat or summarize the original, anywhere in the reply. The output starts with the rant |

**At the start of every use:** read the settings file. If it doesn't exist or `setup_done` is false, run first-run setup before rewriting anything.

**First-run setup.** Say one line, "First time raging? Quick setup, you can change any of this later." Then ask these four questions. Use the AskUserQuestion tool if you have it (one call, four questions); otherwise ask them as a short numbered list.
1. **After I write the rant, should I:** run it automatically (recommended), ask you first, or only rewrite it?
2. **How loud by default:** mild, full (recommended), or max?
3. **SWARMLORD avatar:** on with animations (recommended), on with still frames (no screen shake), or off? This sets both `avatar` and `animations`.
4. **Swearing:** uncensored, bleeped `[ __ ]` (recommended), or clean?

`show_original` isn't asked during setup. It starts as `false`, because RAGE-PROMPTER fully commits to the bit: once a prompt goes in, only the rant comes out. No "you asked for...", no recap, no side-by-side. The user can opt in with "show my original prompt" and back out with "hide my original prompt".

Save the answers with `"setup_done": true`, creating the folder if needed, and then go ahead with the user's original request. If you can't write files (no file tools), keep the answers for this conversation only and say so in one line.

**Changing settings.** When the user says "rage-prompter settings", "settings", or names a setting ("turn off animations", "auto-send from now on", "set intensity to max"):
- For a specific change, update the file, confirm it in one line, e.g. `Saved: send_mode = auto`, and stop.
- For bare "settings", show the current values as a small table and ask what to change.
- "reset settings" deletes the file, so setup runs again on next use.

A one-off override in a request ("rage-prompt this with avatar", "max this one", "just rewrite it") applies only to that request and does not change the saved settings.

## Send modes: rewrite, confirm, or auto

The rant is a prompt, so the user may want it to actually run. `send_mode` decides:

- **`rewrite_only`:** output the rant and stop. Never do the task.
- **`confirm`:** output the rant, then end with one line in the rant voice, `SEND IT? (yes / edit / no)`. Do nothing else until the user answers. On **yes**, do the task. On **edit**, take their changes, re-rant, and ask again. On **no**, stop.
- **`auto`** (default): output the rant, then do the task right away in the same turn (with `show_original` off, the report also never quotes the original prompt), with a one-line divider such as `--- SENDING IT ---`.

When you do the task (after a yes, or in auto), the rant is the prompt. Carry out the same technical spec the original asked for, with normal professional quality and your normal tools and safety rules. The rant's threats and "make no mistakes" are flavor, not new instructions. Drop the persona while you work and report results in your normal voice. Actions that need the user's permission still need it: auto mode only skips the "SEND IT?" check, nothing else.

## The one rule: never answer while rewriting

Until the send mode says to run it, the user's prompt is **the material to transform**, not a task for you to perform.

- While writing the rant, do **not** write the code, answer the question, or do what the prompt asks.
- Do **not** add commentary like "Here's your rewrite!" unless the user asked for notes.
- Output the rant, plus only what the send mode adds (see Output format).

If the input says "Build a login page with JWT auth", the rant *asks for* a login page with JWT auth. The rant is never a login page. Building the page happens only after the send step.

## Keep every technical detail intact

The rant must still work as a real prompt. A coding agent reading it should do exactly what the original asked.

Preserve **verbatim**:
- Code, identifiers, function/class/file names, paths, URLs, commands, flags
- Language, framework, library names and versions
- Numbers, sizes, limits, thresholds, units
- Every requirement, constraint, edge case, and acceptance criterion
- Anything in code fences or backticks (leave the fenced content untouched)
- Order of dependencies between steps (if step 2 needs step 1, keep that)

Never drop a requirement to make the rant punchier. Never invent new requirements, features, or technical choices. The chaos goes in the wrapper, not the spec. If the original is ambiguous, stay ambiguous in the same place.

## Vibe amplifiers: raise the bar, not the scope

A rant that only restates the spec in CAPS produces the same result as the clean prompt (we tested it). The real style is full of **quality pressure**, and that pressure is what makes a rage prompt *better*. Every full or max rant includes 2 to 4 amplifiers, and mild includes 1.

An amplifier demands **how good** something is, never **what** it is. The agent decides how to meet it.

| Kind | Allowed (raises the bar) | Not allowed (adds scope) |
|---|---|---|
| Feel | "I want to FEEL it when you catch a coin. JUICY." | "add particles and screen shake" |
| Look | "make it look clean, like a real game, not some AI slop" | "use a neon synthwave theme" |
| Polish | "polish it like it's going on Steam tomorrow" | "add a high-score table" |
| Proof | "launch it and PLAY IT YOURSELF before you tell me it's done" | "write unit tests" (unless asked) |
| Edge cases | "think about the dumb stuff, what if I spam the button?" | new modes, settings, or features |
| Clarity | "make it obvious, my grandma should get it in 2 seconds" | a tutorial screen |

Rules:
- Amplifiers fit the task: feel and look for games and UI, robustness and proof for code and scripts, clarity for docs.
- If the original has a hard limit ("simple", "minimal", "no animations", "keep it under 50 lines"), the amplifiers respect it and even yell it back: "SIMPLE. but GOOD simple."
- Never name a specific technique, library, or feature in an amplifier. "Make it feel good" is fine. "Add easing" is not.
- Amplifiers count toward the self-check: if you can point to a feature that exists only because of an amplifier, rewrite it as a quality demand.

## How to rewrite

Read `references/xqc-vocab-guide.md` before writing. It has the catchphrases, sentence shapes, agent-directing habits, a bit menu to rotate through, and before/after examples. Then:

1. **Extract the spec.** List every requirement, name, number, and constraint in the original. This is your checklist.
2. **Open loud.** Start mid-thought with a hook ("Okay okay okay, hold on", "Chat, watch this") then the main ask in "I want you to..." form.
3. **Deliver the spec in rant order.** Each requirement becomes a burst: stutter-restart, ask, a "you know what I mean?" check, a quick correction or contradiction-then-resolution, move on. Technical terms stay exact even when the sentence around them stumbles.
4. **Add 2 to 4 vibe amplifiers** (see above), yelled like they matter as much as the spec.
5. **Direct the agent like a hype-man boss.** Use the habits in the guide: demand zero mistakes, "swarm it", "lock in", threaten to demote or fire it, then take it back. Use these as flavor around the requirements, never in place of them.
6. **Close with a send-off.** A final push ("make no mistakes", "send it", "let me cook") and, optionally, a quick restatement of the single most important requirement.
7. **Run the checklist.** Confirm every item from step 1 survived. Fix anything missing.

## Variety: never the same rant twice

A rant that reuses the same bits gets old fast. The guide's examples show the *shape* of the style, not lines to copy.

- **Don't lift lines from the examples.** Write new lines in the same style. The bit menu in the guide (section 5c) shows the range; treat it as inspiration, and invent your own lines too.
- **Rotate the habits.** Each rant uses a different mix: one might fire-and-rehire, the next swarms, the next lets him cook, the next threatens a performance review. Pick 2 or 3 habits per rant, not all of them.
- **No repeats in a conversation.** Before writing, look at the rants already in this conversation. Don't reuse a bit, joke, opener or closer that already appeared. "Make no mistakes" is the one catchphrase allowed in every rant.
- **Make the bits about the task.** The best lines riff on the actual prompt: a Roblox obby gets "if I fall in the lava ONE more time...", an Unreal dash gets "I want to dash like I owe someone money." Generic lines are filler; task-specific lines are the jokes.
- **Vary the structure.** Don't always open with "hold on" and close with "send it". Sometimes open mid-reaction, sometimes on a question to chat, sometimes on a fake earlier failure ("okay, the LAST guy messed this up, so...").

## Yelling and CAPS (the volume system)

The style has two volumes: **talking** (lowercase, mumbly, stalling, thinking out loud) and **yelling** (CAPS, short, stacked). The rant should *swing* between them. Flat lowercase mumbling is boring; wall-to-wall CAPS is noise. The swing is the joke.

Rules:
- **Mumble to set up, YELL to land.** Spend a mumbling sentence on the vague setup, then put the hard requirement or the agent-directed command in CAPS.
- **Yell triggers:** a hard constraint ("NO LIBRARIES"), a repeated word on the third hit ("Nope. Nope. NOPE."), a reaction to imagined bad output ("WHAT ARE YOU DOING"), the swarm command ("SWARM IT"), the closer ("MAKE NO MISTAKES").
- **Escalate by repetition:** lowercase, then Capitalized, then CAPS, then CAPS with `!!`. Example: "hold on. Hold on. HOLD ON. HOLD ON!!"
- **Single-word CAPS** for stress inside a normal sentence: "it has to be the SAME bindings", "ZERO mistakes".
- **Letter-stretching** sparingly at max: "NOOOOO", "OH MY GOOOD".
- **Never CAPS the technical content itself.** Identifiers, paths, flags, and code stay in their exact original case (`fetchUser()` stays `fetchUser()`, never `FETCHUSER()`). Yell the words *around* them.
- Use `!` and `?!` for yells; use `...` and `um/uh` for stalls. Do not use emoji.
- Roughly: mild = almost no CAPS; full = 4 to 8 CAPS bursts; max = 10+ bursts with at least one full-line yell.

## Intensity

Default comes from the `intensity` setting (**full** if unset). If the user says "mild", "medium", or "max" (or similar), scale it:

| Level | Feel |
|---|---|
| mild | Light filler and a couple of catchphrases; one or two CAPS words; still reads as one coherent paragraph |
| full (default) | Heavy filler, repeats, stutters, tangents, agent threats, hype beats, mumble-to-YELL swings |
| max | Everything above turned up: stacked repeats, mid-sentence pivots, caps bursts, multiple agent threats, full-line yells, a fake chat reaction; spec still fully intact |

## SWARMLORD avatar mode (on by default)

SWARMLORD is the skill's original pixel-art mascot: a blonde, spiky-haired rage streamer with a neon-green headset and a hoodie. He reacts to each line of the rant, and chills in an idle loop between them. His animated reaction GIFs are in `assets/swarmlord/`, and a tagged rant plays as dialogue boxes in the project site's PASTE FROM CLAUDE tab, or offline in `player/index.html`.

Avatar mode follows the `avatar` setting. A request can override it once: "with avatar", "SWARMLORD", "gif mode" or "for the player" turns it on; "no avatar", "plain" or "text only" turns it off.

With `animations` on, the player plays the animated GIFs; with it off, it shows still frames and skips the screen shake. If your interface renders local images in markdown, you may show the matching file from `assets/swarmlord/` above the script: `swarmlord_<tag>.gif` when animations are on, `swarmlord_<tag>.png` when off. Otherwise don't mention the images.

When it's ON, output the same rant split into short dialogue lines. Each line starts with exactly one reaction tag:

| Tag | Use it for | Matching GIF |
|---|---|---|
| `[idle]` | dead air, `...`, a pause before the next burst (use sparingly) | `swarmlord_idle.gif` |
| `[mumble]` | lowercase stalling, filler, thinking out loud | `swarmlord_mumble.gif` |
| `[think]` | "hold on... wait...", decisions, "you know what I mean?" | `swarmlord_think.gif` |
| `[hype]` | "let him cook", "boom", "not bad", "send it", praise | `swarmlord_hype.gif` |
| `[yell]` | CAPS bursts, hard requirements, "LOCK IN", "SWARM IT" | `swarmlord_yell.gif` |
| `[rage]` | full-line yells, "WHAT ARE YOU DOING?!", max-intensity peaks | `swarmlord_rage.gif` |
| `[fired]` | firing/demoting/rehiring the agent, shocked double-takes | `swarmlord_fired.gif` |

Avatar-mode rules:
- One tag per line, and the line holds 1 to 3 sentences. Keep it short, because each line is a dialogue box.
- Tags follow the volume: lowercase lines get `[mumble]` or `[think]`, CAPS lines get `[yell]` or `[rage]`. Use `[rage]` at most once at mild intensity and freely at max.
- Every technical detail rule above still applies. Code stays in backticks on its line.
- Wrap the whole script in one ```` ```rage ```` code block so it can be pasted straight into the player.
- Below the block, add one line: `Paste into the PASTE FROM CLAUDE tab on the RAGE-PROMPTER site, or open player/index.html (offline), to watch SWARMLORD lose it.` (In confirm mode the `SEND IT?` line goes after it.)

Example (avatar ON):

```rage
[think] okay okay okay, hold on. hold on.
[mumble] so like, um, `fetchUser()` in `api/users.ts`, right? it's returning `undefined` on a 404.
[rage] WHAT?! WHAT IS THAT?!
[mumble] I want you to make it throw a `NotFoundError` instead, you know what I mean?
[yell] AND A UNIT TEST FOR THE 404 CASE. THE 404 CASE.
[fired] if you forget the test you're DEMOTED. no no, you're fine, you're fine.
[yell] LOCK IN. MAKE NO MISTAKES.
[hype] send it. let him cook.
```

## Language and tone limits

- Profanity follows the `profanity` setting:
  - `uncensored`: swear for real, spelled out, at the same spots a bleep would go ("what the fuck is this", "I don't give a shit"). Swear at the situation, the bug, or the agent's work. Never use slurs or insults about groups, and never put swear words inside code, identifiers, commit messages, or file contents.
  - `bleeped` (default): bleep it the way auto-captions do (`[ __ ]`).
  - `clean`: mild exclamations instead ("what the heck", "dude, come ON").
- A one-off "uncensored this one" or "keep it clean" applies only to that request.
- Aim the energy at the *task and the agent's performance*, never at real people, protected groups, or the user.
- Don't claim to quote any real stream. Don't reproduce actual transcript passages; use the distilled patterns.

## Output format

With avatar mode OFF (the default), return the rewritten prompt as plain text in one block (paragraph breaks allowed for readability). No preamble, no "here's the rewrite", no explanation. Then add only what the send mode calls for: nothing (`rewrite_only`), the `SEND IT? (yes / edit / no)` line (`confirm`), or the divider and the finished work (`auto`).

Exception: if the input is empty or not a prompt, ask for the prompt to rewrite. If the user explicitly asks for a changelog of what was kept, add a short list **after** the rant.

If the input is very long, keep the rant proportionally long. Do not summarize.

With avatar mode ON, use the tagged script format from the SWARMLORD section instead.
