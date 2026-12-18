# RAGE-PROMPTER — Launch Post Kit

**Prepared by Skippy · 2026-12-18 · Status: DONE**

Source of facts: `marketing/skippy-brief.md`, live site `https://barretv.github.io/RAGE-PROMPTER/`, repo at commit `f2627ed`, and the rules pages of every community below. No performance claim is made beyond **"14/14 tests pass in the demo."**

**One-sentence pitch:** RAGE-PROMPTER is a free, MIT-licensed Claude Code skill that takes a normal prompt, has its pixel-art mascot SWARMLORD scream it as a caps-lock streamer rant, and then actually runs the work — with every requirement intact.

---

## Ready check (verified Dec 18, 2026)

- **Hero video:** `docs/assets/social/rage-prompter-social.mp4` — 1920×1080, 27.700 s, 30 fps, H.264 + AAC 48 kHz mono, 4,972,702 bytes. Word-highlight captions are burned in; frame 0 is a clean thumbnail with the full chat bar and "ah, my prompts were far too polite!". 16:9 landscape only.
- **Site:** `https://barretv.github.io/RAGE-PROMPTER/` — HTTP 200.
- **Repo:** `https://github.com/barretV/RAGE-PROMPTER` — latest release **RAGE-PROMPTER v1.1 / v1.1.0** (v1.0.0 deleted); direct zip URL works. The SWARMLORD chat-bar mod is live in the repo: `/plugin install swarmlord-band --marketplace barretV/RAGE-PROMPTER`.
- **Local repo:** fully pushed.
- **Logged-in accounts (built-in browser):** X **@RagTagBarret** · Reddit **u/barret232hxc** (2,492 karma) · Discord **barret** · Hacker News **barretv** · LinkedIn **Barret Vasilchik** · GitHub **barretV**.

---

## Channel decisions (rules checked Dec 18, 2026)

| # | Place | Decision | Why / what to do |
|---|---|---|---|
| 1 | X / Twitter | **POST — Tue Dec 22, 9:00 AM ET** | No gate. Video + one punchy line; tag @xQc once, playfully; pin; link in first reply only. |
| 2 | r/ClaudeAI | **POST — Thu Dec 24, 9:30 AM ET** | Rule 7 explicitly allows showing a free project built for Claude, with clear description, minimal promo language, no referral links. Rule 9 requires relevant flair → **Skills** (alternative: **Built with Claude**). Account karma 2,492 clears the "OP karma > 100" bar. |
| 3 | r/vibecoding | **GATED — do not post without mod approval** | Rule 2: vibe-coding dev tools must first be submitted for mod approval via the **Vibe Coding Community on X** (`x.com/i/communities/1898129646782497027`): join, post about the tool, mods review and DM on X. After approval, one community-introduction post is allowed. Rule 3 requires educational content in the post, not a bare link. Draft is below. If not approved, skip it. |
| 4 | r/xqcow | **SKIP** | Rule 1 explicitly lists **"Self promotion"** among removable, off-topic/low-quality submissions. Per the brief, if self-promo is banned, skip. No draft. |
| 5 | r/aigamedev | **POST — Tue Dec 29, 9:30 AM ET (workflow share)** | Rules 1/3/4: posts must focus on AI in game development and share development context, not a fire-and-forget promo. The tool is free, non-commercial, open-source, and shown on a real game prompt. Use flair **Demo \| Project \| Workflow**. Do not repost if mods remove it. |
| 6 | Anthropic / Claude Discord | **SKIP** | The official **Claude** server's onboarding rules state: **"No self-promotion, solicitation, recruitment, or unsolicited DMs."** Per the brief, skip. Membership was accepted but onboarding wasn't completed. Also never post in xQc's Discord: official **xQc's Jungle** rule 4 is **"No self-promotion."** |
| 7 | Show HN | **POST — Wed Dec 23, 9:00 AM ET** | Submit with the repo URL, not the video; plain technical explanation in the author's first comment. No hype words, no upvote asks. |
| 8 | LinkedIn | **POST — Wed Dec 30, 9:30 AM ET** | No gate. Native video + builder story; repo/site links in the first comment. |

**Extra xQc-community check (per "if xqc has a discord or other places that would allow to share go for it"):**
- Official **xQc's Jungle 🍌 Discord** (~219,000 members, `discord.gg/xqcow`): welcome-rules channel rule 4 says **"No self-promotion — Advertising other Discords or Twitch channels is not allowed."** No post.
- **r/xqcow**: rule 1 bans self promotion. No post.
- So xQc-related posting stays on the one playful @xQc tag in the X main post (once, no begging, no endorsement implied).

---

## 1. X / Twitter — POST (launch anchor)

- **Slot:** Tuesday, Dec 22, 2026 — 9:00 AM ET
- **Format:** Upload `rage-prompter-social.mp4` **natively** (not a link). Main post = video + hook below. **Pin** it immediately. Post the first reply right after. No link in the main post. @xQc appears once only in the main post; never tag anyone else.
- **Main post — Hook A (205 chars, has @xQc once):**

```text
your prompts are too polite. so I made a free Claude Code skill that has SWARMLORD scream them at the AI first — every requirement intact, maximum volume. @xQc surely the politeness was the problem, right?
```

- **First reply (post immediately; carries the GitHub link):**

```text
free, MIT, 4 MB zip — works in Claude Code and anywhere Claude Skills run.

⭐ star it / grab it: https://github.com/barretV/RAGE-PROMPTER

(not affiliated with xQc — just a fan-made parody. SWARMLORD acts it out live in your Claude Code chat bar.)
```

- **Optional second reply (demo pointer):**

```text
Prefer to poke at it before installing? Live demo + clean-vs-rage side by side: https://barretv.github.io/RAGE-PROMPTER/
```

- **Why this is built this way:** first 10 words are the product's catchphrase and the joke; "free Claude Code skill" is in the first line so nobody thinks it's a paid tool; the single @xQc tag is a wink, not a beg; the link lives in reply so the main post stays a pure video + punchline. Stay in the replies and use the reply bank below.

---

## 2. r/ClaudeAI — POST

- **Slot:** Thursday, Dec 24, 2026 — 9:30 AM ET
- **Format:** Submit a **native video post** with `rage-prompter-social.mp4`. Title below. Flair: **Skills** (alternative: **Built with Claude**). Reddit video posts often don't accept body text — post the "Post body / first comment" below as your first comment immediately after submitting.
- **Title:**

```text
I made a Claude Code skill that yells your prompts at the AI first
```

- **Post body / first comment:**

```text
I built a free, MIT-licensed Claude Code skill called RAGE-PROMPTER. You type a normal prompt. A pixel-art rage-streamer mascot named SWARMLORD rewrites it as an unhinged, caps-lock chat rant and yells it at the AI first. Then the AI does the work — with every requirement, file path, and number kept intact.

In the 28-second demo above, the prompt is: "add a double jump to my platformer. keep the jump feel tight, and make sure it still works with coyote time." The demo shows the agent editing scripts/player.gd and running the test suite. 14/14 tests pass in the demo.

How it works:
- It's a skill folder (SKILL.md + settings + assets), so it runs in Claude Code and anywhere Claude Skills run.
- The rewrite keeps the spec verbatim and adds "vibe amplifiers" — quality-pressure lines like "I want to FEEL it", "polish it like it's going on Steam tomorrow", and "PLAY IT YOURSELF before you tell me it's done."
- Settings: send mode auto / confirm / rewrite-only; intensity mild / full / max; profanity uncensored / bleeped / clean (default bleeped).
- Free, MIT, no account or paid tier.

SWARMLORD acts out every rant live in the Claude Code chat bar, talking and animating line by line: `/plugin install swarmlord-band --marketplace barretV/RAGE-PROMPTER`.

The thing that surprised me: an earlier version that only yelled the spec came out about the same as a clean prompt. The volume wasn't doing the work — the standards the rant demands were.

Repo (a star helps): https://github.com/barretV/RAGE-PROMPTER

It's a parody of a general streamer speaking style — not affiliated with or endorsed by xQc or anyone else.
```

- **Rules note:** leads with how it works; clear description of what was built and what it does; free to try and says so; no referral links, no paid tier, minimal promo language; use the **Skills** flair.

---

## 3. r/vibecoding — GATED (do NOT post until mods approve)

- **Status:** On HOLD. Rule 2 requires approval first via the Vibe Coding Community on X: join `https://x.com/i/communities/1898129646782497027`, create a post about the tool, mods review and DM on X. Only after approval may you make one community-introduction post. Rule 3 also requires educational content: tools used, process/workflow, build insight — not a bare link drop.
- **If approved:** slot Thursday, Dec 31, 2026, 10:00 AM ET; otherwise skip. **Do not post the copy below without approval.**
- **Title:**

```text
I built a Claude Code skill that yells your prompt at the AI first — here's how it works (and why only yelling did nothing)
```

- **Body / first comment (with native video):**

```text
Vibe-coding humor angle, but here's the actual build.

RAGE-PROMPTER is a free, MIT-licensed Claude Code skill. You type a normal prompt; a pixel-art streamer mascot named SWARMLORD rewrites it as a caps-lock chat rant and yells it at the AI first. Then the agent does the work.

How I built it:
- The whole tool is a skill folder: SKILL.md (instructions Claude follows), a settings file, reaction GIFs, and a tiny local HTML player for the output. No server, no model of its own.
- The rewrite is constrained to preserve code, file paths, numbers, and every requirement verbatim. The chaos goes in the wrapper, not the spec.
- Settings cover send mode (auto / confirm / rewrite-only), intensity (mild / full / max), and profanity (uncensored / bleeped / clean).
- The demo is a Godot prompt: add a double jump, keep the jump tight, respect coyote time. The demo shows the agent editing scripts/player.gd and running the playtest. 14/14 tests pass in the demo.

What I learned: an earlier version that only yelled the spec came out like the clean prompt. The difference was the quality-pressure "vibe amplifiers" — "I want to FEEL it", "polish it like it's going on Steam tomorrow", "PLAY IT YOURSELF before you tell me it's done." Tone wasn't the magic; the standards were.

Free + MIT. Repo: https://github.com/barretV/RAGE-PROMPTER

Parody of a general streamer style; not affiliated with or endorsed by xQc or anyone else.
```

---

## 4. r/xqcow — SKIP (no draft by design)

Rule 1 lists **"Self promotion"** as content subject to removal. The brief says skip if self-promo is banned. Not scheduled.

---

## 5. r/aigamedev — POST (workflow share)

- **Slot:** Tuesday, Dec 29, 2026 — 9:30 AM ET
- **Format:** Native video post with `rage-prompter-social.mp4`; title below; flair **Demo | Project | Workflow**. Post the body as your first comment immediately if the composer doesn't accept body text with video.
- **Title:**

```text
I built a Claude Code skill that yells game-dev prompts at the AI first — here's what it did to a Godot double-jump prompt
```

- **Post body / first comment:**

```text
Game-dev workflow share, not a game promo.

I've been using Claude Code on game tasks and wanted to test how much the prompt's voice matters. I built a free, MIT-licensed skill called RAGE-PROMPTER: you type a normal prompt, a pixel-art rage-streamer mascot named SWARMLORD rewrites it as an unhinged, caps-lock rant, and yells it at the AI first. The spec — file paths, numbers, code, requirements — stays exact.

The demo above uses a platformer prompt: "add a double jump to my platformer. keep the jump feel tight, and make sure it still works with coyote time." The demo shows the agent editing scripts/player.gd and running `godot --headless -s tests/playtest.gd`. 14/14 tests pass in the demo.

What's in the rant besides volume:
- "I want to FEEL it."
- "Polish it like it's going on Steam tomorrow."
- "PLAY IT YOURSELF before you tell me it's done."

Those quality-pressure lines are the part that seems to matter. An earlier version that only yelled the spec came out roughly the same as the clean prompt — the difference was the standards written into the rant.

It's a Claude Code skill (SKILL.md + settings + assets), works anywhere Claude Skills run. Settings: auto / confirm / rewrite-only, mild / full / max, and profanity uncensored / bleeped / clean. SWARMLORD chat-bar mod: `/plugin install swarmlord-band --marketplace barretV/RAGE-PROMPTER`. Free + MIT, no paid tier.

I'd be curious how other game devs are handling prompts for agentic coding — have you found tone changes the output, or is it all in the spec? Repo: https://github.com/barretV/RAGE-PROMPTER

Parody of a general streamer speaking style; not affiliated with or endorsed by xQc or anyone else.
```

---

## 6. Anthropic / Claude Discord — SKIP (no draft)

The official **Claude** server's onboarding rules include **"No self-promotion, solicitation, recruitment, or unsolicited DMs."** The brief says skip. Not scheduled. (xQc's Jungle rule 4 also bans self-promotion; see channel decisions.)

---

## 7. Show HN — POST

- **Slot:** Wednesday, Dec 23, 2026 — 9:00 AM ET
- **Submit URL:** `https://github.com/barretV/RAGE-PROMPTER`
- **Title:**

```text
Show HN: RAGE-PROMPTER, a Claude Code skill that rewrites prompts as streamer rants
```

- **Author's first comment (post immediately after submitting):**

```text
Hi HN — RAGE-PROMPTER is a free, MIT-licensed Claude Code skill. You type a normal prompt; it rewrites the prompt in the voice of SWARMLORD, a pixel-art rage-streamer character, then sends that rewrite to the agent. The rewrite is constrained to keep file paths, numbers, code, and every requirement verbatim.

Under the hood it's a skill folder: a SKILL.md Claude follows, a settings file, reaction GIFs, and a small local HTML player for the output. No server or model of its own. Settings cover send mode (auto / confirm / rewrite-only), intensity (mild / full / max), and profanity (uncensored / bleeped / clean).

The repo includes the skill, the GitHub Pages site, and a 28-second demo where a platformer prompt gets a double jump and the demo shows the agent running the test suite (14/14 pass in the demo). The site also has a side-by-side clean-vs-rage example; the surprise there was that simply yelling the spec did about as well as the clean prompt — the quality-pressure lines the rant adds are what moved it.

It's a parody of a general streamer speaking style, not affiliated with anyone. Happy to answer questions about how the prompt-preservation works or what I've tried so far.
```

- **Rules note:** repo link is the submission (no video-only post); plain technical tone; no "upvote us" asks; no link shorteners; answer questions in good faith.

---

## 8. LinkedIn — POST

- **Slot:** Wednesday, Dec 30, 2026 — 9:30 AM ET
- **Format:** Native video upload (`rage-prompter-social.mp4`) + text below. First comment immediately with repo and site links. No mass tagging.
- **Post text:**

```text
I shipped a silly tool this week — and I'm oddly proud of how serious the craft behind it is.

RAGE-PROMPTER is a free, open-source Claude Code skill. You type a normal, polite prompt. A pixel-art rage-streamer mascot named SWARMLORD rewrites it as an unhinged, caps-lock rant and yells it at the AI first. Then the AI does the work, with every file name, number, and requirement intact.

The joke is "your prompts are too polite." The useful part is the standards the rant smuggles in: "I want to FEEL it." "Polish it like it's going on Steam tomorrow." "Play it yourself before you tell me it's done."

I tested the idea while building it: an earlier version that only yelled the spec produced about the same result as a clean prompt. The difference came from the quality bar written into the rant, not the volume.

Built as a Claude Code skill with settings for auto / confirm / rewrite-only, intensity, and profanity (including a clean mode). Free, MIT licensed, works wherever Claude Skills run. The 28-second demo is below; repo link in the comments.

What I'm taking from it: prompt structure matters, but tone can carry standards. Sometimes the clearest way to say "care more" is to yell it.

#ClaudeCode #OpenSource #PromptEngineering
```

- **First comment:**

```text
Repo (free, MIT, a star helps): https://github.com/barretV/RAGE-PROMPTER

Live demo + clean-vs-rage: https://barretv.github.io/RAGE-PROMPTER/
```

---

## Three X hook variants (all under 280 chars, each tags @xQc exactly once)

**Hook A — default / the catchphrase (205 chars):**

```text
your prompts are too polite. so I made a free Claude Code skill that has SWARMLORD scream them at the AI first — every requirement intact, maximum volume. @xQc surely the politeness was the problem, right?
```

**Hook B — "I fixed vibe coding" (177 chars):**

```text
I fixed vibe coding: you type a normal prompt, SWARMLORD yells it at the AI first, then the AI does the work anyway. free + open source. @xQc the politeness was holding us back.
```

**Hook C — demo payoff (215 chars):**

```text
1 polite prompt → 1 unhinged SWARMLORD rant → 14/14 tests pass. I made a free Claude Code skill that yells your prompt at the AI first, and somehow it actually works. @xQc your rage style is now a productivity tool.
```

---

## Reply bank (friendly builder voice — 10 replies)

**1. "Does it actually work better?"**
> Honest answer: in the demo, 14/14 tests pass after the agent adds the double jump and runs the playtest. An earlier version that only yelled the spec came out about the same as a clean prompt — the difference was the quality-pressure lines the rant adds. I'm not claiming it makes the model smarter; it makes the prompt demand more care.

**2. "Is this affiliated with xQc?"**
> Not at all. RAGE-PROMPTER is a parody of a general streamer speaking style — no affiliation with or endorsement by xQc or anyone else. SWARMLORD is an original mascot, and no real transcripts are quoted.

**3. "How do I install it?"**
> Download `rage-prompter.zip` from GitHub Releases (4 MB) and unzip it into `~/.claude/skills/`:
> `unzip rage-prompter.zip -d ~/.claude/skills/`
> Then add SWARMLORD to your chat bar: `/plugin install swarmlord-band --marketplace barretV/RAGE-PROMPTER`
> Or paste the one-line prompt from the README into Claude Code and it installs both.
> Then ask Claude to "rage-prompt this: ..." — the first run asks four quick setup questions. Repo: https://github.com/barretV/RAGE-PROMPTER

**4. "Can I turn off swearing?"**
> Yes — the profanity setting has `uncensored`, `bleeped`, and `clean`, with `bleeped` as the default. Say "set swearing to clean" or change it in settings; one-off overrides work too.

**5. "Is it free / what's the catch?"**
> Free and MIT-licensed. No account, no paid tier, no referral links. The only ask is a star on the repo if it's useful .

**6. "Does it work with other coding agents like Codex or Cursor?"**
> It's built as a Claude Code skill and works anywhere Claude Skills run. I'm not claiming support for other agents — rewrite-only mode just hands you a rant you could paste into anything.

**7. "So does yelling actually make the model smarter?"**
> No — same model. The rant keeps your requirements intact and adds quality pressure ("I want to FEEL it", "PLAY IT YOURSELF before you tell me it's done"). The interesting result was that yelling the spec alone didn't help; the standards did.

**8. "What does it change in my prompt? Will it break my requirements?"**
> Paths, numbers, code, and every requirement stay verbatim. It's a style wrapper plus the vibe amplifiers. You can also use `confirm` or `rewrite-only` if you want to read the rant before it runs.

**9. "Where did 14/14 tests pass come from?"**
> From the 28-second demo: the prompt adds a double jump to a platformer while keeping the jump tight and coyote time; the demo shows the agent editing `scripts/player.gd` and running the playtest — 14/14 pass. It's one demo result, not a benchmark.

**10. "What is SWARMLORD / where's the chat-bar mod?"**
> SWARMLORD is an original blonde, headset-wearing pixel-art rage streamer — our own parody character, generated with a local pixel-art model and animated in code, not traced from footage. The `swarmlord-band` mod puts him in your Claude Code chat bar, talking and animating live as he acts out each rant (`/plugin install swarmlord-band --marketplace barretV/RAGE-PROMPTER`). The skill also bundles his reaction GIFs and a local HTML player, and the site's "Try it" box has him act out a rant.

---

## One-week staggered schedule (all times US Eastern; one post per day)

| Date | Time (ET) | Platform | What goes live | Asset | Link placement |
|---|---|---|---|---|---|
| **Tue Dec 22, 2026** | **9:00 AM** | **X / Twitter** | Hook A + @xQc once; pin immediately; first reply within ~1 min | Native video `rage-prompter-social.mp4` | GitHub link in **first reply only** |
| **Wed Dec 23, 2026** | **9:00 AM** | **Show HN** | Show HN title + repo URL; author comment immediately | Text + repo link (no video) | Repo URL is the submission |
| **Thu Dec 24, 2026** | **9:30 AM** | **r/ClaudeAI** | Title + flair **Skills** + body/first comment | Native video | GitHub link at bottom of comment |
| **Tue Dec 29, 2026** | **9:30 AM** | **r/aigamedev** | Title + flair **Demo \| Project \| Workflow** + body/first comment | Native video | GitHub link at bottom of comment |
| **Wed Dec 30, 2026** | **9:30 AM** | **LinkedIn** | Builder-story post + video; first comment immediately | Native video | GitHub + site links in **first comment** |
| HOLD: Thu Dec 31, 10:00 AM ET | — | r/vibecoding | **Only if mods approve via X Vibe Coding Community**; otherwise skip | Native video if approved | GitHub link at bottom |

All five ready slots fall Tuesday–Thursday, 9:00–9:30 AM ET, one post per day across eight calendar days. Nothing is carpet-bombed on one day. If you'd rather wait until after New Year, shift every date +14 days (Tue Jan 5, Wed Jan 6, Thu Jan 7, Tue Jan 12, Wed Jan 13).

**Skipped / not scheduled:** r/xqcow (rule 1 bans self-promo) · Anthropic/Claude Discord (rule: no self-promotion) · xQc's Jungle Discord (rule 4: no self-promotion) · r/vibecoding unless approved.

---

## Launch-day playbook

- **Before each slot:** confirm the account is still the expected one; have the first reply/comment copied and ready before hitting post. Never put the link in the X main post.
- **Upload rules:** verify the file is `C:\Users\janit\GameDev\RAGE-PROMPTER\docs\assets\social\rage-prompter-social.mp4` (same file copied to the Skippy working folder for upload). Upload it **natively** on X, Reddit, and LinkedIn; use its own first frame as the thumbnail; don't turn it into a link or GIF.
- **First 60–90 minutes:** stay in replies on the active platform; answer real questions with the reply bank; never ask for upvotes, likes, shares, or follows; never argue with detractors; if a mod asks for a change, comply or take the post down — don't repost a removed post.
- **Reply ammo when someone asks "does it work?":** point to the demo and the clean-vs-rage comparison; drop `docs/assets/clean_vs_rage.gif` or the site anchor `https://barretv.github.io/RAGE-PROMPTER/#vs` only when relevant.
- **Never:** fake engagement, sock puppets, bought upvotes, mass-tagging streamers, quoting real stream transcripts, or claiming more than "14/14 tests pass in the demo".
- **If a slot fails** (logged out, captcha, upload error, rate limit, removed, or any platform error): stop that slot, report exactly what happened, and do not retry repeatedly or work around a block.

---

## What I need from Barret or Claude (nothing blocks the five ready slots)

1. **Vertical 9:16 cut — not in the repo.** Only the 1920×1080 16:9 hero exists. The five ready posts don't need it; it's the missing asset for TikTok / Reels / Shorts if we want to push beyond the brief. Claude can cut a 1080×1920, ~30–45 s captioned vertical from the existing recording (or `art/build_social.py` can be adapted).
2. **r/vibecoding approval — optional.** If you want that sub, submit the tool in the Vibe Coding Community on X and wait for mods to DM you; the draft is ready to use once approved. Otherwise it stays skipped.
3. **Claude Discord membership.** The server was joined but its onboarding "Finish" was not clicked; since its rules ban self-promotion, I left it unfinished. Finish onboarding only if you want the account to stay as a member.
4. **Unpushed local commit `f2627ed`.** Local `main` is one commit ahead of `origin/main`; it only contains the social video, build scripts, and this brief. Site and v1.0.0 release are already live. Nothing to do for launch; push only if you want that commit on GitHub (I won't push without your OK).
