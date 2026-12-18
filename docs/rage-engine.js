/* RAGE-PROMPTER mini engine: a rule-based, in-browser rage-ifier.
   No AI, no network. The real skill (rage-prompter/SKILL.md) is much smarter;
   this is the toy version for the website.
   Rules it keeps from the skill:
   - code, paths, identifiers, URLs and numbers are never changed or CAPSed
   - every sentence of the original survives, in order
   - it adds vibe amplifiers (quality demands) but never new features */
(function (root) {
  "use strict";

  // ---------- seeded random so the same prompt + seed gives the same rant ----------
  function rng(seed) {
    let s = seed >>> 0;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }
  function hash(str) { let h = 2166136261; for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }

  // ---------- protected tokens: never touched ----------
  const PROTECT = new RegExp([
    "`[^`]*`",                          // inline code
    "https?:\\/\\/\\S+",                // urls
    "(?:[\\w.-]+\\/)+[\\w-]+(?:\\.[\\w-]+)*",  // paths a/b/c.ext (no trailing full stop)
    "\\b[A-Za-z_]\\w*(?:\\.[A-Za-z_]\\w*)+\\b", // dotted names: Intl.DateTimeFormat, moment.js
    "[\\w-]+\\.(?:js|ts|tsx|jsx|py|html|css|json|md|vue|go|rs|java|cs|cpp|c|h|rb|php|sh|yml|yaml|toml|sql|txt|csv)\\b", // files
    "\\b[A-Za-z_]+\\([^)]*\\)",         // calls foo()
    "\\b[a-z]+[A-Z]\\w*\\b",            // camelCase
    "\\b[A-Z][a-z]+[A-Z]\\w*\\b",       // PascalCase
    "\\b\\w+_\\w+\\b",                  // snake_case
    "(?<![\\w-])--?[A-Za-z][\\w-]*",     // flags like --force (not the dash in low-poly)
    "\\b\\d+(?:\\.\\d+)?(?:px|ms|s|kb|mb|gb|%)?\\b" // numbers
  ].join("|"), "g");

  function splitProtected(text) {
    const parts = []; let last = 0; let m;
    PROTECT.lastIndex = 0;
    while ((m = PROTECT.exec(text))) {
      if (m.index > last) parts.push({ t: text.slice(last, m.index), p: false });
      parts.push({ t: m[0], p: true }); last = m.index + m[0].length;
    }
    if (last < text.length) parts.push({ t: text.slice(last), p: false });
    return parts;
  }
  function yell(text) { return splitProtected(text).map(x => x.p ? x.t : x.t.toUpperCase()).join(""); }
  function stressWord(text, word) {
    const re = new RegExp("\\b(" + word + ")\\b", "i");
    return splitProtected(text).map(x => x.p ? x.t : x.t.replace(re, w => w.toUpperCase())).join("");
  }
  function codeify(text) { // wrap bare identifiers in backticks so they read as code in the dialogue box
    return splitProtected(text).map(x => (x.p && !/^`/.test(x.t) && !/^\d/.test(x.t) && !/^https?:/.test(x.t)) ? "`" + x.t + "`" : x.t).join("");
  }

  // ---------- phrase banks (original, distilled patterns; no transcript text) ----------
  const OPEN = [
    "Okay okay okay, hold on. Hold on.", "Chat. CHAT. Watch this.", "Okay, um, here's what I want you to do.",
    "Hold on. Hold on. HOLD ON.", "Alright alright, lock in, listen to me.", "Alright, new task, and this time we're doing it RIGHT.",
    "Chat, I have a vision. Hear me out.", "Okay, the last agent messed this up, so listen to me.",
    "Wait wait wait. Before I forget. Write this down.", "We're cooking today. I can feel it.",
    "Chat said I can't do this. Watch.", "Okay, um, here's the thing, right?", "Bro. BRO. I just had the best idea.",
    "Okay. Deep breath. Here we go.", "Listen. LISTEN. This is important.", "Chat, be quiet for one second. One second."
  ];
  const FILL = ["so like, um,", "okay,", "uh,", "and then, and then,", "like,", "so,", "and also,", "right, so", "um, okay, and", "oh, and", "wait, and", "also, also,"];
  const CHECK = ["you know what I mean?", "right?", "you know what I mean? Like,", "okay?", "does that make sense? It makes sense.", "yeah?", "right? RIGHT?", "you get it?"];
  const STRONG = /\b(no|not|never|don'?t|must|only|exactly|without|keep|all|every|each|zero|none|required?|cannot|can'?t)\b/i;
  const AMP = {
    game: ["I want to FEEL it. Like, JUICY, you know what I mean?", "Polish it like it's going on Steam tomorrow.",
      "Make it look like a real game, not some AI slop that looks like a spreadsheet.", "Launch it and PLAY IT YOURSELF before you tell me it's done.",
      "Juice. I want JUICE. Every single action.", "Make it so good the other agents get jealous.",
      "If it feels floaty I'm gonna lose it. It has to feel TIGHT.", "Make me want to play it again. And again. AGAIN.",
      "Every hit, every pickup, I want to FEEL it in my chair.", "Make it look expensive. Like a real studio made it."],
    ui: ["Make it look clean. CLEAN clean.", "My grandma should get it in two seconds. Two seconds!",
      "Think about the dumb stuff, what if I spam the button?", "Open it and click through it YOURSELF before you tell me it's done.",
      "Make it feel snappy. No lag. Nothing.", "It has to look good on my phone too. My PHONE."],
    code: ["Think about the dumb stuff. Empty input, weird input, all of it.", "Run it YOURSELF before you tell me it works. Don't just tell me. SHOW me.",
      "Make it so clean another dev reads it and cries.", "If it breaks on the edge cases I'm gonna lose it.",
      "Don't tell me it works. SHOW me it works.", "Last time someone said 'done' it was NOT done. Don't be that guy."],
    doc: ["Make it obvious. My grandma should get it in two seconds.", "No fluff. No AI slop. Every line earns its spot.",
      "Read it back YOURSELF before you tell me it's done.", "Short. SHORT. Nobody reads walls of text."]
  };
  const THREAT = [
    "If you mess this up you're FIRED. No no no, you're rehired, sorry. Just lock in.",
    "Chat, if he gets this wrong I'm demoting him. No, you're fine, you're fine.",
    "You're fired. Wait. No. You're rehired. Just DO IT RIGHT.",
    "You're on thin ice, buddy. THIN ICE.", "This is your performance review, by the way. No pressure.",
    "If this breaks I'm demoting you to writing comments.", "I will replace you with a calculator. A CALCULATOR.",
    "You're promoted. Wait, you haven't done anything yet. Un-promoted.", "HR is watching. HR is ME.",
    "Do this right and you get a raise. The raise is that I don't yell. Kidding. I'll still yell.",
    "Are you hallucinating right now? Be honest.", "Mess this up and I'm swapping you for the other AI. Don't test me."
  ];
  const SWARM = ["Swarm it. Swarm the whole thing.", "Spin up every agent you've got. All of them. I'm paying.",
    "I want a whole department on this. Make a department.", "Clone yourself. Ten of you. Go.",
    "Tokens are free today. They're not. Do it anyway.", "No side quests. MAIN quest.", "Stop thinking, start doing.",
    "Focus. FOCUS. Pretend I'm not here. I'm here."];
  const RAGE = ["NOPE. NOPE. NOPE.", "{what} is that?! WHAT ARE YOU DOING?!", "I SAID WHAT I SAID!!",
    "WHY IS THIS SO HARD?!", "DON'T LOOK AT ME LIKE THAT!!", "I'M NOT YELLING. THIS IS MY INSIDE VOICE!!",
    "CHAT, AM I CRAZY?! I'M NOT CRAZY!!", "OH MY GOD. OH MY GOD. OKAY."];
  const CLOSE_FULL = ["LOCK IN. SWARM IT. MAKE NO MISTAKES. SEND IT.", "SWARM THE {bleep} OUT OF IT. MAKE NO MISTAKES.",
    "Let him cook. LET HIM COOK. MAKE NO MISTAKES.", "Go. GO. Why are you still reading this. GO. MAKE NO MISTAKES.",
    "Swarm it. Make no mistakes. I believe in you. Kind of.", "Send it before I change my mind. MAKE NO MISTAKES.",
    "That's it. That's the prompt. Don't make it weird. MAKE NO MISTAKES.", "MAKE NO MISTAKES. I'm watching. Chat's watching. GO."];
  const OUTRO = ["Send it. Let him cook.", "Oh, he's cooking. He's COOKING.", "If this works I'm framing it.",
    "Bang. Let's go.", "Chat, clip this.", "We're so back."];
  const CLOSE_MILD = ["Make no mistakes.", "Lock in. Send it.", "Send it. Make no mistakes.", "Okay. Go. Make no mistakes."];
  // task-specific riffs: the best jokes are about the actual thing being built
  const RIFF = [
    [/\b(lava|obby)\b/i, "If I fall in the lava ONE more time and lose my checkpoint, I'm uninstalling."],
    [/\broblox\b/i, "Make it so good a 9-year-old spends their whole allowance on it. Ethically. ETHICALLY."],
    [/\bdash\b/i, "I want to dash like I owe someone money."],
    [/\b(unreal|blueprint)\b/i, "Don't make me open the Blueprint and see spaghetti. NO SPAGHETTI."],
    [/\bcar\b/i, "The car should feel like a car, not a shopping cart with Wi-Fi."],
    [/\bthree\.?js\b/i, "If it drops a frame on my laptop I'm throwing the laptop."],
    [/\bcoins?\b/i, "Every coin should feel like a slot machine paying out."],
    [/\bgems?\b/i, "Gems should sparkle like they cost real money."],
    [/\bjump\b/i, "The jump has to feel PERFECT. Floaty jump and you're fired."],
    [/\brocks?\b/i, "When a rock almost hits me I want my heart to stop. Almost."],
    [/\b(bug|fix)\b/i, "This bug has been living rent-free in my head. Evict it."],
    [/\b(enemy|enemies|boss)\b/i, "Make the enemies scary. I want to be a little scared. A LITTLE."],
    [/\bhud\b/i, "The HUD should be clean. I don't want to read a novel mid-fight."]
  ];
  // don't repeat lines across runs: remember what was used recently
  const RECENT = [];
  function fresh(arr, r) {
    let pool = arr.filter(x => !RECENT.includes(x)); if (!pool.length) pool = arr;
    const x = pool[Math.floor(r() * pool.length)];
    RECENT.push(x); if (RECENT.length > 80) RECENT.shift();
    return x;
  }
  const SWEAR = {
    uncensored: { bleep: "shit", what: "What the fuck", idgaf: "I don't give a shit" },
    bleeped:    { bleep: "[ __ ]", what: "What the [ __ ]", idgaf: "I don't give a [ __ ]" },
    clean:      { bleep: "heck", what: "What the heck", idgaf: "I don't even care" }
  };

  function lc(t) { return /^[A-Z][a-z]/.test(t) ? t[0].toLowerCase() + t.slice(1) : t; }
  function kind(text) {
    const t = text.toLowerCase();
    if (/\b(game|player|level|enemy|score|sprite|jump|coins?|boss|canvas|roblox|luau|obby|unreal|blueprint|ue5|three\.?js|godot|unity|hud|respawn|checkpoint|fps|gems?|dash)\b/.test(t)) return "game";
    if (/\b(page|button|ui|ux|layout|component|css|form|modal|navbar|screen|design)\b/.test(t)) return "ui";
    if (/\b(readme|docs?|documentation|blog|write-?up|email|copy)\b/.test(t)) return "doc";
    return "code";
  }

  function sentences(text) {
    const PH = []; // shield dots inside protected tokens (file.js, 1.5) from the sentence splitter
    const shielded = text.replace(PROTECT, m => { PH.push(m); return "\u0000" + (PH.length - 1) + "\u0000"; });
    return (shielded.replace(/\s+/g, " ").trim().match(/[^.!?]+[.!?]*/g) || [])
      .map(s => s.trim().replace(/\u0000(\d+)\u0000/g, (_, i) => PH[+i])).filter(Boolean);
  }

  // returns { lines: [{tag, text}], text }
  function rage(input, opts) {
    opts = Object.assign({ intensity: "full", swearing: "bleeped", seed: 0 }, opts || {});
    const r = rng(hash(input) + opts.seed * 7919);
    const pick = a => a[Math.floor(r() * a.length)];
    const take = a => fresh(a, r);
    const sw = SWEAR[opts.swearing] || SWEAR.bleeped;
    const lvl = { mild: 0, full: 1, max: 2 }[opts.intensity] ?? 1;
    const L = [];
    const say = (tag, text) => L.push({ tag, text: codeify(text.replace(/\{bleep\}/g, sw.bleep)) });

    const sents = sentences(input);
    if (!sents.length) return { lines: [], text: "" };

    say("think", lvl === 0 ? "Okay, so." : take(OPEN));
    sents.forEach((s, i) => {
      let body = s.replace(/[.]$/, "");
      const strong = STRONG.test(body);
      // numbers worth yelling: skip version numbers like "Engine 5.9" or "v2"
      const nums = [...body.matchAll(/(?:^|[^\w.])(\d+(?:\.\d+)?)(?![\w.]*\d)/g)]
        .filter(m => !/(engine|version|v|unity|ue|godot)\s*$/i.test(body.slice(0, m.index + m[0].indexOf(m[1]))))
        .map(m => m[1]);
      if (i === 0) {
        body = body.replace(/^(please\s+)?(can you\s+|could you\s+)?/i, "");
        const lead0 = body.match(/^((?:in|for|on|inside|using|with)\s+[^,]+,\s*)/i); // "In Unreal Engine 5.9, add..."
        const rest = lead0 ? body.slice(lead0[1].length) : body;
        body = (lead0 ? lc(lead0[1]) : "") + ("I want you to " + lc(rest)).replace(/^I want you to (I want|we need)/i, "$1");
        if (lead0) body = body[0].toUpperCase() + body.slice(1);
      }
      const lead = (i > 0 && r() < 0.55 + lvl * 0.15) ? pick(FILL) + " " : "";
      if (lead) body = lc(body);
      if (strong && lvl > 0) {
        const m = body.match(STRONG);
        say("mumble", lead + stressWord(body, m[1]) + ".");
        const echo = lvl === 2 ? yell(body) + "!!" : yell(m[0] === m[1] ? body.split(/,|;/)[0] : body) + ".";
        say(lvl === 2 && r() < 0.5 ? "rage" : "yell", echo);
      } else {
        const chk = (r() < 0.35 + lvl * 0.2) ? ", " + take(CHECK) : ".";
        say(r() < 0.25 ? "think" : "mumble", lead + body + chk);
        if (lvl === 2 && r() < 0.6) say("yell", yell(body.split(/,|;| where | and | so /)[0]) + "!!");
      }
      if (nums.length && lvl > 0 && r() < 0.8) {
        const n = nums[0], v = Number(n);
        const wrong = Number.isInteger(v) ? v + 1 : Math.round((v + 0.5) * 10) / 10;
        say("yell", n + ". " + n + "! Not " + wrong + ". " + n + ".");
      }
      if (i === Math.floor(sents.length / 2) && lvl > 0) say("fired", take(THREAT));
      if (lvl === 2 && r() < 0.35) say("rage", take(RAGE).replace("{what}", sw.what));
    });

    const amps = AMP[kind(input)];
    const n = [1, 3, 4][lvl];
    const chosen = []; for (let k = 0; k < Math.min(n, amps.length); k++) { let a; do { a = take(amps); } while (chosen.includes(a) && chosen.length < amps.length); chosen.push(a); }
    // one task-specific riff (the best jokes are about the actual thing)
    const riffs = RIFF.filter(([re]) => re.test(input)).map(([, line]) => line);
    say("think", take(["But listen. LISTEN.", "And listen to me.", "Okay, and here's the important part.", "Now. NOW. The real stuff."]));
    chosen.forEach((a, i) => say(i === 0 ? "hype" : (r() < 0.5 ? "yell" : "mumble"), a));
    if (riffs.length && lvl > 0) say(r() < 0.5 ? "yell" : "mumble", take(riffs));
    if (lvl > 0 && r() < 0.6) say("mumble", take([sw.idgaf + " how, just make it GOOD.", sw.idgaf + " how long it takes. Make it GOOD.", "However you do it, I don't care. Just make it GOOD."]));
    if (lvl > 0) say(r() < 0.5 ? "hype" : "yell", take(SWARM));
    say(lvl === 0 ? "hype" : "yell", (lvl === 0 ? take(CLOSE_MILD) : take(CLOSE_FULL)).replace(/\{bleep\}/g, sw.bleep));
    if (lvl > 0) say("hype", take(OUTRO));
    if (lvl === 0) { // mild: fewer lines, calmer tags
      for (const x of L) if (x.tag === "rage" || x.tag === "yell") x.tag = "mumble";
    }
    return { lines: L, text: L.map(x => x.text).join(" ") };
  }

  root.RageEngine = { rage, yell, splitProtected };
  if (typeof module !== "undefined") module.exports = root.RageEngine;
})(typeof window !== "undefined" ? window : globalThis);
