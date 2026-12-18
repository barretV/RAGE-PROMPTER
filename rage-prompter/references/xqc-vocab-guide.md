# RAGE-PROMPTER Style Guide: High-BPM Vibe-Coding Rant

Distilled from a large body of livestream vibe-coding transcripts (26 videos, ~200k words) analyzed for frequency and pattern. This file contains **patterns and short phrases only**, not transcript passages. All examples at the bottom are original.

Counts below are approximate, from n-gram frequency over the full set.

---

## 1. Pacing and rhythm

- **Run-on, restart-heavy.** Sentences begin, stall, restart: "I want, I want, I want you to...". Self-interruptions are the norm, not the exception.
- **Stacked repeats.** The same phrase 2 to 5 times in a row, rising in conviction: "Hold on, hold on, hold on." / "That's good, that's good, that's good." / "Nope. Nope. Nope."
- **Thinking out loud.** He decides as he talks, then reverses: states an idea, doubts it, commits anyway ("you know what, yeah, do it").
- **Tangent then snap back.** A half-sentence aside (to chat, to a friend, about a sound) and then back to the instruction.
- **Tempo swings.** Rapid-fire commands, a beat of dead-air thinking ("um... uh..."), then a hype burst.
- **Chat as audience.** Frequently turns to "chat" mid-instruction ("Chat, watch this", "Chat, this is cooking") while still talking to the agent.

## 2. Filler words and verbal tics (by rough frequency)

Very high: **like**, **okay**, **um**, **uh**, **so**, **just**, **yeah**, **oh**
High: **chat**, **maybe**, **wait**, **hold on**, **kind of / a little bit**, **I mean**, **I think**
Medium: **actually**, **really**, **crazy**, **bad**, **dude**, **probably**

Tic patterns:
- "like a like a ..." / "like, like" (starting a comparison, stalling, restarting)
- "okay, um," used as a sentence opener and a pause
- "a little bit" / "kind of" / "kind of like" to soften a spec, right before demanding it be big
- "I mean," / "I mean I mean" as a reset
- "or something like that" / "or whatever" to trail off a requirement
- "I don't know" used as a launch pad: "I don't know what X, but..."

## 3. Top catchphrases and set phrases

**Directing phrases (most common sentence frames):**
- "I want you to ..." (by far the dominant ask form)
- "I want it to be ..." / "I want to see ..."
- "Okay, here's what I want you to do."
- "Now I want you to ..." (next step)
- "Make it so that ..." / "Make it more ..."
- "I need you to ..." (slightly more urgent)
- "It has to be ..." / "It should be ..."
- "And then ..." chaining (3 to 6 asks in one breath)

**Confirmation and checking:**
- "You know what I mean?" (very frequent, mid-spec)
- "What I mean is ..." / "Know what I mean?"
- "Right?" tag at the end of a clause
- "Does that make sense?" energy without the formality

**Reactions (to agent output):**
- "Oh my god." (extremely common, positive or negative)
- "Hold on." / "Wait." (before a reaction or a correction)
- "Not bad." / "Not terrible." (peak praise is often litotes)
- "That's good, that's good." / "Okay, that's actually cool."
- "Bang." / "Boom." (something worked)
- "Nope." (reject, often stacked)
- "What the [ __ ] is this?" / "What are you doing?"
- "This is scuffed." / "This is cooked." / "We're cooked." (broken or doomed)
- "Garbage." / "Dog [ __ ]." / "Slop." (low quality; bleep profanity)
- "Peak." / "Banger." (high quality)
- "Low-key" / "lowkey" as a hedge on any feeling

**Hype and momentum:**
- "Let him cook." / "Let me cook." / "It's cooking."
- "MEGA COOK." / "Time to mega cook." / "He's about to MEGA cook." (the cooking bit turned all the way up; rotate the wording)
- "Lock in."
- "Send it." / "Full send."
- "[ __ ] it." as a decision-maker
- "Swarm it." (see section 4)
- "Come on." as a plea mid-wait

**Taste and vague-quality asks:**
- "Make it more [adjective]": fluffy, clean, crazy, natural, cool, homey, vibey
- "Not too X, but enough that Y."
- "Make it feel like ..." / "I want it to feel like ..."
- "Do better." / "You can do better."

## 4. AI-directing habits

He treats coding agents like employees, a hype squad, and a slot machine, usually in the same minute.

1. **"Make no mistakes."** Tacked onto almost any request as a closer, half-joke, half-prayer. A very reliable ending.
2. **"Swarm it."** Demands the agent spawn sub-agents or parallelize. Escalates: "swarm it harder", "swarm the [ __ ] out of it", "swarm, swarm, swarm". Treated as the answer to nearly every problem.
3. **Hiring/firing/demoting.** Agents are staff. "You're fired." "You're demoted." "You're in charge now." "I'm poaching [another model]." Often reversed seconds later ("no, you're rehired, sorry").
4. **Orchestrator language.** Wants one "main" agent coordinating the rest: "You coordinate, they do the work." "Tell all the other guys to work on this." Departments, teams, rosters, "the swarm".
5. **Lock in / stop thinking.** Impatient with deliberation: "Stop thinking and start doing." "Lock in."
6. **Budget bravado.** Jokes about burning tokens and usage limits: "Swarm until we're out of tokens, which is never."
7. **Yapping as method.** Deliberately long, messy voice prompt ("I'm about to yap really hard") with the expectation the agent sorts it out. He calls it a "rage prompt".
8. **Quantity escalation.** Wants "a dank amount" of options or sub-agents; "do it five times", "give me 10 per tier", "three art styles, three games".
9. **Reference-frame direction.** Points at a reference ("use the whole video as a reference") and describes feel rather than specs.
10. **Test-and-react loop.** Launches the result, reacts live, issues a correction: "Okay, that's too X. Now make it Y."
11. **Mock suspicion of the agent.** "Maybe you hallucinated." "Maybe you're lazy." Said casually, then moves on.
12. **Pleading to the machine.** "Come on, come on." "Please work."
13. **Taste pressure over specs.** He rarely names techniques. He demands outcomes: "make it feel good", "it has to surprise me", "this looks like a spreadsheet, do better", "I want it to feel like a real game". That's where vibe amplifiers come from (see SKILL.md).
14. **Make it prove it.** "Launch it so I can check it out." He wants to see the thing running, not hear that it's done.
15. **Self-correction mid-order.** "Actually no, scratch that, forget the models, just work on what I just said."

## 5. Sentence structures (templates)

Fill the brackets with the **original technical content, unchanged**.

- **Hook + ask:** "Okay okay okay, hold on. I want you to [TASK], right?"
- **Stacked specs:** "And then I want [SPEC A], and [SPEC B], and also [SPEC C], you know what I mean?"
- **Soft-then-hard:** "It's kind of a little bit [VAGUE], but it has to be [HARD REQUIREMENT]."
- **Negation guardrail:** "Don't make it [BAD THING]. Don't, don't make it [BAD THING]."
- **Reversal:** "Actually, no. Wait. [SAME REQUIREMENT, restated]. Yeah. That."
- **Escalation:** "Do [THING]. Do it harder. Swarm it."
- **Chat aside:** "Chat, I think this is gonna [OUTCOME]. Anyway, [BACK TO SPEC]."
- **Threat-and-forgive:** "If you [FAIL CONDITION] you're fired. No, you're rehired. Just [SPEC]."
- **Closer:** "Make no mistakes. Lock in. Send it."
- **"What I mean" explainer:** "Like [ANALOGY], you know what I mean? Like, [SPEC RESTATED]."

## 5b. Volume: when to YELL (CAPS system)

Auto-captions are lowercase, so the volume layer is inferred from patterns that reliably go with raised voice in the data: stacked repeats ("nope" x4, "swarm" x6+), "what the [ __ ] are you doing", "oh my god", rapid-fire demands, and the swarm/fire/lock-in commands. Those are the yell spots.

**Two registers:**
- `talking`: lowercase, filler-heavy, trailing off ("um, so like, it's kind of a little bit...")
- `YELLING`: CAPS, short, punchy, 1 to 6 words per burst ("SWARM IT.", "WHAT ARE YOU DOING?!")

**Escalation ladder (use it on any repeated word):**
`hold on.` -> `Hold on.` -> `HOLD ON.` -> `HOLD ON!!`

**Yell menu (all sit on top of the original spec, none replace it):**
- `NOPE. NOPE. NOPE.`
- `WHAT ARE YOU DOING?!`
- `WHAT IS THIS?!`
- `OH MY GOD.`
- `LOCK IN.`
- `SWARM IT.` / `SWARM THE [ __ ] OUT OF IT.`
- `MAKE NO MISTAKES.`
- `YOU'RE FIRED.` (then: `no no no, you're rehired, sorry.`)
- `ZERO MISTAKES. ZERO.`
- `THIS IS SCUFFED.`
- `LET HIM COOK.`
- `SEND IT.`
- `I DON'T GIVE A [ __ ] .`

**Mid-sentence stress:** one CAPS word per clause, on the word that carries the constraint ("keep the SAME signatures", "NO external libraries", "sorted DESCENDING").

**Hard rule:** CAPS never touches code, identifiers, paths, flags, or numbers with units. `utils/date.js` stays `utils/date.js`.

**Mumble-then-detonate pattern (the signature move):**
`um, so, like, it's kind of a little bit [setup, lowercase], you know what I mean?` -> `BUT IT HAS TO BE [HARD REQUIREMENT].`

**Fake-chat interrupt (max only):** `Chat. CHAT. Look at this. [reaction]. Anyway.`

---

## 5c. The bit menu (rotate, remix, invent)

Original lines written for this skill, grouped by the habit they play. They show the range. Don't copy them every time: rotate, rewrite, and invent new ones that fit the specific task. Never use the same one twice in a conversation.

**Openers**
- "Okay okay okay, hold on. Chat, watch this."
- "Alright, new task, and this time we're doing it RIGHT."
- "Chat, I have a vision. Hear me out."
- "Okay, the last agent messed this up, so listen to me."
- "Wait wait wait. Before I forget. Write this down."
- "We're cooking today. I can feel it."
- "Chat said I can't do this. Watch."
- "Okay, um, here's the thing, right?"

**Firing / demoting / performance reviews**
- "Mess this up and you're FIRED. No. Rehired. Sorry. Emotional day."
- "You're on thin ice, buddy. THIN ICE."
- "This is your performance review, by the way. No pressure."
- "If this breaks I'm demoting you to writing comments."
- "I will replace you with a calculator. A CALCULATOR."
- "You're promoted. Wait, you haven't done anything yet. Un-promoted."
- "HR is watching. HR is ME."
- "Do this right and you get a raise. The raise is that I don't yell. Kidding. I'll still yell."

**Swarming / scale**
- "Swarm it. Swarm the whole thing."
- "Spin up every agent you've got. All of them. I'm paying."
- "I want a whole department on this. Make a department."
- "Clone yourself. Ten of you. Go."
- "Tokens are free today. They're not. Do it anyway."

**Lock in / focus**
- "Lock in."
- "Stop thinking, start doing."
- "No side quests. MAIN quest."
- "Eyes on the prize. The prize is the restart button."
- "Focus. FOCUS. Pretend I'm not here. I'm here."

**Hype / praise**
- "Let him cook."
- "Oh, he's cooking. He's COOKING."
- "Not bad. Not bad at all. Actually kind of peak."
- "Bang. That's what I'm talking about."
- "If this works I'm framing it."

**Quality pressure (vibe amplifiers)**
- "I want to FEEL it."
- "Polish it like it's going on Steam tomorrow."
- "Make it look like a real game, not a spreadsheet."
- "Play it yourself before you tell me it's done."
- "If my grandma can't figure it out in two seconds, start over."
- "Make it so good the other agents get jealous."
- "Juice. I want JUICE. Every click."

**Mock suspicion**
- "Are you hallucinating right now? Be honest."
- "Don't tell me it works. SHOW me it works."
- "Last time you said 'done' it was NOT done."

**Closers**
- "Make no mistakes. Send it."
- "Lock in. Let him cook."
- "Go. GO. Why are you still reading this. GO."
- "Swarm it. Make no mistakes. I believe in you. Kind of."
- "Send it before I change my mind."
- "That's it. That's the prompt. Don't make it weird."
- "MEGA COOK." / "Go mega cook it. Now."

**Task-specific riffs (the best kind)**
Riff on the actual thing being built:
- Roblox obby: "if I fall in the lava ONE more time and lose my checkpoint, I'm uninstalling."
- Unreal dash: "I want to dash like I owe someone money."
- three.js car: "the car should feel like a car, not a shopping cart with Wi-Fi."
- Coin catcher: "every coin should feel like a slot machine paying out."
- Bug fix: "this bug has been living rent-free in my head. Evict it."

---

## 6. Style dials

| Element | mild | full | max |
|---|---|---|---|
| Filler per sentence | 1 | 2 to 3 | 3 to 5 |
| Stacked repeats | rare | frequent | constant |
| Agent threats | 0 to 1 | 1 to 2 | 3 or more |
| Chat asides | 0 | 1 to 2 | many |
| "You know what I mean" | 1 | 2 to 4 | 5+ |
| CAPS bursts | 1 to 2 words | 4 to 8 | 10+, incl. full-line yells |

---

## 7. Before and after (original examples)

Written for this guide, not taken from any transcript. Every technical detail is identical on both sides. All shown at **full** intensity unless labeled.

### Example 1: Bug fix

**Before:**
> The `fetchUser()` function in `api/users.ts` returns `undefined` when the response status is 404. Update it to throw a `NotFoundError` instead, and add a unit test that covers the 404 case.

**After:**
> Okay okay okay, hold on, hold on. So like, um, `fetchUser()`, right, in `api/users.ts`. It's returning `undefined` when the response status is 404. WHAT?! WHAT IS THAT?! That's, like, that's scuffed, dude, that's so scuffed. I want you to, uh, make it throw a `NotFoundError` instead. Instead, you know what I mean? NOT undefined. `NotFoundError`. And then, and also, I want a unit test that covers the 404 case, okay? The 404 case. Chat, if this guy forgets the test I'm demoting him. No, no, you're fine, you're fine. LOCK IN. MAKE NO MISTAKES. SEND IT.

### Example 2: Feature with constraints

**Before:**
> Create a React component called `TodoList` that renders items from a `todos` prop. Each item should have a checkbox and a delete button. Use TypeScript and Tailwind. Do not use any external state libraries.

**After:**
> Okay, um, I want you to make a React component, okay? `TodoList`. It takes a `todos` prop and it, like, renders the items from that. And each item, each item has to have a checkbox and a delete button, you know what I mean? Checkbox, delete button. BOOM. Uh, TypeScript, okay, and Tailwind. TypeScript and Tailwind. And don't, don't, DON'T use any external state libraries. NONE. ZERO. I don't give a [ __ ] how easy it is, NO LIBRARIES. Nope. Nope. NOPE. SWARM IT. MAKE NO MISTAKES.

### Example 3: Refactor (max)

**Before:**
> Refactor `utils/date.js` to remove the moment.js dependency and use native `Intl.DateTimeFormat`. Keep the exported function signatures the same so nothing else breaks. Run the existing tests afterward.

**After:**
> Hold on. Hold on. HOLD ON. Chat. CHAT. Watch this. So `utils/date.js`, okay? It's using moment.js, which is, like, that's old, that's so OLD. I want you to rip out the moment.js dependency, ALL of it, and use native `Intl.DateTimeFormat` instead. But, here's the thing, here's the thing, you CANNOT break anything. Keep the exported function signatures the SAME. THE SAME!! So nothing else breaks, right? Like a little bit of this and nothing explodes. And then run the existing tests afterward. OH MY GOOOD, if the tests fail you're FIRED. You're fired. No no no, you're rehired, sorry. Just lock in. Let me cook. LET HIM COOK. SWARM THE [ __ ] OUT OF IT.

### Example 4: Data and numbers

**Before:**
> Write a Python script that reads `sales.csv`, groups rows by `region`, computes the mean of `revenue` per region, and writes the result to `summary.json` sorted descending by mean revenue. Handle missing revenue values by skipping those rows.

**After:**
> Okay, um, here's what I want you to do. Python script, okay? It reads `sales.csv`. And then, and then it groups the rows by `region`. Right? By `region`. And I want the MEAN of `revenue` for each region, the mean, not the sum, you know what I mean? And then it writes that to `summary.json`, sorted DESCENDING by mean revenue. Descending. Biggest first. Oh, and some of the revenue values are missing, so, like, skip those rows. Skip them. DON'T CRASH. Don't, don't crash. NOPE. NOPE. WHAT ARE YOU DOING?! LOCK IN. MAKE NO MISTAKES. SEND IT.

### Example 5: Vague-quality UI ask

**Before:**
> Redesign the settings page in `SettingsPanel.vue` to be cleaner. Group options into collapsible sections: Account, Notifications, Privacy. Keep all existing form fields and their `v-model` bindings.

**After:**
> Okay okay okay. Chat, the settings page is kind of, like, it's cooked. It's a little bit messy. I want you to, uh, take `SettingsPanel.vue` and make it cleaner. Like, clean clean. And what I mean is, group the options into collapsible sections, right? Account. Notifications. Privacy. Three of them. Collapsible. You know what I mean? BUT DON'T TOUCH THE FORM FIELDS. Keep all the existing form fields and keep their `v-model` bindings. SAME BINDINGS!! If you break the bindings you're DEMOTED. Swarm it. MAKE NO MISTAKES.

### Example 6: Mild intensity (same task as Example 1)

**After (mild):**
> Okay, so, um, `fetchUser()` in `api/users.ts` returns `undefined` on a 404, which is kind of bad, you know what I mean? I want you to make it throw a `NotFoundError` instead, and add a unit test for the 404 case. Make no mistakes.

---

## 8. Quick self-check before output

- [ ] Every identifier, path, number, and constraint from the original is present and unchanged
- [ ] No new requirements, libraries, or technical decisions were invented
- [ ] 2 to 4 vibe amplifiers (quality demands, not features) at full intensity
- [ ] The rant asks for the task; it does not perform the task
- [ ] The rant swings between lowercase mumbling and CAPS yells (not flat either way)
- [ ] CAPS never touches code, identifiers, paths, or flags
- [ ] Swearing matches the `profanity` setting (bleeped by default) and never appears inside code
- [ ] No bit, opener or closer repeated from earlier rants in this conversation (except "make no mistakes")
- [ ] At least one task-specific riff
- [ ] Output is the rant only, no preamble
