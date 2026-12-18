import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, RenderChildren, TurnStepChunk } from 'claude-code'

import type { Prefs, RantLine, SkillSettings, View } from '../types'
import { ANIMS, FRAMES, SVGS } from './frames'

// SWARMLORD in the chat bar: an idle loop while nothing is happening, "think" while
// Claude works, and when a reply holds a ```rage block (RAGE-PROMPTER's avatar mode)
// he acts it out line by line, each line's text in his speech bubble.

const TAGS = ['idle', 'mumble', 'think', 'hype', 'yell', 'rage', 'fired']
const TICK = 60

const view = atom(
  { plugin: 'swarmlord-band', key: 'view' } as const,
  { frame: 0, tag: 'idle', text: '', line: 0, total: 0, canReplay: false } as View,
)
const hidden = atom({ plugin: 'swarmlord-band', key: 'hidden' } as const, false)
const menuOpen = atom({ plugin: 'swarmlord-band', key: 'menuOpen' } as const, false)
// the rant as a chat log: every line, and how many he has said so far
const log = atom({ plugin: 'swarmlord-band', key: 'log' } as const, [] as RantLine[])
const shown = atom({ plugin: 'swarmlord-band', key: 'shown' } as const, 0)
// how many lines up from the newest the log window is scrolled (0: following him)
const scrollBack = atom({ plugin: 'swarmlord-band', key: 'scrollBack' } as const, 0)
// true: SWARMLORD lives in the side pane and the band shrinks to one row with a button to bring him back
const side = atom({ plugin: 'swarmlord-band', key: 'side' } as const, false)

// the side-panel button's icon: a window with its right column lit, breathing a green glow
const SIDE_ICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16">
<rect x="9" y="2" width="6" height="12" rx="1.5" fill="#39ff88"><animate attributeName="opacity" values="0.45;1;0.45" dur="1.8s" repeatCount="indefinite"/></rect>
<rect x="1" y="2" width="14" height="12" rx="2" fill="none" stroke="#39ff88" stroke-width="1.4"/>
<line x1="9" y1="2" x2="9" y2="14" stroke="#39ff88" stroke-width="1.2"/>
<path d="M3.5 8h3.2M5.3 6.2 7 8 5.3 9.8" fill="none" stroke="#b9ffd6" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`

// the desktop chat's own background, measured from a screenshot: the band's text sits on it like a reply
const CHAT_BG = '#191919'
// a yelled run: two or more all-caps words in a row (a word counts only when no lowercase follows its capitals,
// so the M of "Make" after a yell stays plain), or one all-caps word of 3+ letters
export const CAPS_RUN = /(\b[A-Z][A-Z0-9'’!?.,]*(?![a-z])(?:\s+[A-Z][A-Z0-9'’!?.,]*(?![a-z]))+|\b[A-Z]{3,}[!?.,]*(?![a-z]))/
const STILL: View = { frame: 0, tag: 'idle', text: '', line: 0, total: 0, canReplay: false }
export const COMPACT_ROWS = 6
export const LOG_PANE = 'swarmlord-log'

/** Opens the full rant log beside the chat: a pane, which the desktop app scrolls with the wheel. */
async function openLog($: EngineInterface) {
  await update($, side, () => true)
  await $.store.set('side', true)
  return $.ui.open({ id: LOG_PANE, title: 'SWARMLORD' })
}

/** Back to the chat: close the side pane and restore the full band. */
async function dockBack($: EngineInterface) {
  await update($, side, () => false)
  await $.store.set('side', false)
  await $.ui.close({ id: LOG_PANE }).catch(() => undefined)
  await hideSideArea($)
}

/**
 * The desktop app keeps its side area open (its Changes / Browser / Files list) after the last pane in it
 * closes. Its own view tool hides that area, the same move as the side-panel button: tabs stay open, nothing
 * is closed. Only the desktop app has the tool; elsewhere this does nothing.
 */
async function hideSideArea($: EngineInterface) {
  try {
    const tools = await $.tool.list()
    if (!tools.some(t => t.name === 'mcp__ccd_view__close_pane')) return
    await $.tool.call({ tool: 'mcp__ccd_view__close_pane', pane: 'all' })
  } catch { /* not the desktop app, or the app said no: leave it */ }
}

/** Rows a line takes when wrapped at `cols` cells. */
export function rowsFor(text: string, cols: number): number {
  return Math.max(1, Math.ceil(text.length / Math.max(10, cols)))
}

/**
 * The slice of the log that fits in `budget` rows, ending `back` lines up from the newest:
 * the band itself never scrolls, so SWARMLORD never scrolls away. Always shows at least one line.
 */
export function fitWindow(rows: readonly number[], budget: number, back: number): { start: number; end: number; back: number } {
  const n = rows.length
  if (n === 0) return { start: 0, end: 0, back: 0 }
  const b = Math.max(0, Math.min(back, n - 1))
  const end = n - b
  let start = end - 1
  let used = rows[start] ?? 1
  while (start > 0 && used + (rows[start - 1] ?? 1) <= budget) { start -= 1; used += rows[start] ?? 1 }
  return { start, end, back: b }
}
const TAG_COLOR: Record<string, string> = {
  idle: '#8b8b93', mumble: '#a1a1aa', think: '#7cc4ff', hype: '#39ff88', yell: '#ffb347', rage: '#ff5a5a', fired: '#ff3b6b',
}
export const DEFAULT_PREFS: Prefs = { size: 'M', showText: true, autoRage: true, speed: 2, maxModel: 'sonnet', sound: false }

// Everything needed to rage inline, so no Skill tool round trip (that reload was most of the wait).
const alwaysRage = (swearing: string, level: string) => [
  intensityRule(level),
  'SWARMLORD ALWAYS-RAGE MODE is ON for this message (the person turned it on in the swarmlord-band mod).',
  'If the message asks for work or asks a question: do NOT call the Skill tool. Open your reply with a short rage-prompter rant of it as a ```rage block, 4 to 6 lines, each line starting with one tag:',
  '[mumble] lowercase stalling, [think] thinking out loud, [yell] CAPS demands, [rage] full-line yell (max once), [fired] fire-then-rehire the agent, [hype] hype.',
  phrasePicks().replace(/\n/g, ' '),
  'Style: a streamer yelling at a coding agent. Swing lowercase mumbling into short CAPS yells; keep every technical detail of the request exact (names, numbers, paths in backticks, never in caps);',
  'one quality demand about how good the result must be (never new features); one joke about this specific task; end on a short send-off. Never reuse a bit from earlier rants in this chat.',
  `Swearing: ${swearing === 'uncensored' ? 'real swearing, spelled out, aimed at the situation, never at people or groups' : swearing === 'clean' ? 'none, use "what the heck" style' : 'bleeped as [ __ ]'}.`,
  'Right after the block write one line "--- SENDING IT ---", then do the task in your normal voice in the same turn. Never ask "SEND IT?". Permission rules for risky actions still apply.',
  'Skip the rant entirely for slash commands, answers to a question you asked, and messages about RAGE-PROMPTER or SWARMLORD themselves.',
].join(' ')

// The mod writes the rant itself with a fast model the moment the message is sent, so SWARMLORD performs
// it before the main reply starts; the main model is then told to answer normally.
// Phrase bank: each rant is handed a random few per tag as the flavors to riff on, so no stock line
// ("let him cook", "you know what I mean?", "MAKE NO MISTAKES") shows up in every rant. All original lines.
export const PHRASES: Record<string, readonly string[]> = {
  mumble: ['okay so, uh...', 'right, so basically...', 'mm, okay, listen...', 'so here is the thing...', 'alright alright alright...',
    'uh, chat, real quick...', 'okay hear me out...', 'so I was thinking, right...', 'lemme just, uh...', 'okay so like...'],
  think: ['hold on, hold on...', 'wait. wait wait wait.', 'does that make sense?', 'you following me?', 'think about it for one second...',
    'okay but logically...', 'is that crazy? no. no it is not.', 'chat, am I wrong?', 'here is where it gets interesting...', 'see where I am going?'],
  yell: ['LOCK IN!', 'NO SHORTCUTS!', 'DO IT PROPERLY!', 'EYES ON THE DETAILS!', 'ZERO SLOP!', 'GET IT RIGHT THE FIRST TIME!',
    'CHECK IT TWICE!', 'NOT HALF DONE, ALL THE WAY DONE!', 'SWARM IT!', 'TIGHT AND CLEAN!'],
  rage: ['WHAT IS THIS?!', 'ARE YOU KIDDING ME?!', 'I AM LOSING IT, CHAT!', 'HOW IS THIS STILL HAPPENING?!', 'I CANNOT WATCH THIS AGAIN!',
    'THIS IS DRIVING ME UP THE WALL!', 'ABSOLUTELY NOT, NOPE, NOPE, NOPE!', 'WHO APPROVED THIS?!'],
  fired: ['you are fired. ...okay, rehired.', 'demoted to intern. promoted back, fine.', 'performance review, right now. passed, barely.',
    'clean out your desk. kidding. sit down.', 'chat, vote to fire him. vote failed, he stays.', 'one more like that and you are benched. back in, go.'],
  hype: ['let him cook.', 'we are SO back.', 'okay this is going to be clean.', 'chat, watch this.', 'he is locked in now.',
    'trust the process.', 'this is the one, I can feel it.', 'send it.', 'cooking with gas now.', 'GG, go.', 'oh he is about to MEGA cook.'],
  closer: ['MAKE NO MISTAKES.', 'SEND IT.', 'GO, GO, GO.', 'DO NOT LET ME DOWN.', 'NAIL IT.', 'GET IN THERE.', 'DO IT CLEAN.',
    'MAKE ME PROUD.', 'CLOCK IN.', 'GO COOK.', 'MEGA COOK.', 'MEGA COOK IT.', 'TIME TO MEGA COOK.', 'GO MEGA COOK, NOW.'],
}

/** A few random picks per tag, plus one closer: the flavors this rant riffs on (rephrased, not pasted). */
export function phrasePicks(rand: () => number = Math.random): string {
  const pick = (list: readonly string[], n: number) => [...list].sort(() => rand() - 0.5).slice(0, n)
  const tags = ['mumble', 'think', 'yell', 'rage', 'fired', 'hype']
  return [
    'Flavors for this rant (riff on them in your own words, never use the same line every time):',
    ...tags.map(t => `[${t}] ${pick(PHRASES[t] ?? [], 2).join(' / ')}`),
    `End on something like: ${pick(PHRASES.closer ?? [], 1)[0] ?? 'SEND IT.'}`,
  ].join('\n')
}

const recentRants: string[] = []
const rantSystem = (swearing: string, pick: RantPick, level: string) => [
  intensityRule(level),
  `You write a parody rant: a hyped streamer yelling a request at a coding agent. Output ONLY ${pick.minLines} to ${pick.maxLines} lines, no code fences, no preamble.`,
  ...(pick.isLong ? ['This is a long prompt and your rant IS that prompt, converted: carry every requirement, name, number, list item and constraint from the message, in its order, spread across the lines. Drop nothing; a coding agent must be able to do the whole task from your rant alone.'] : []),
  'Rant ONLY about what the message actually says. Never invent files, paths, numbers, settings, bugs or tasks that are not in it. If the message is not a request or question (thanks, ok, chit-chat), or it is about the rant avatar SWARMLORD, RAGE-PROMPTER or this rant system itself, output exactly NONE.',
  'Each line starts with exactly one tag, then 1 or 2 short sentences: [mumble] lowercase stalling, [think] thinking out loud or checking chat agrees, [yell] CAPS demands, [rage] one full-line yell at most, [fired] fire-then-rehire the agent, [hype] hype and confidence. Not every tag every time.',
  phrasePicks(),
  'Vary the shapes: do not open with "okay so" every time, do not use "you know what I mean?" or "let him cook" unless they are in the flavors above, and never repeat a phrase within one rant.',
  'Swing lowercase mumbling into short CAPS yells. Keep every technical detail of the request exact (names, numbers, paths in backticks, never in caps).',
  'Include 1 or 2 quality demands that fit the task: how GOOD, polished, clear or well-checked the result must be (for code: test it, handle the dumb edge cases; for games and UI: make it feel and look great; for answers: short, confident, backed up). Never ask for new features. Add one joke specific to this request. End on a short send-off.',
  `Swearing: ${swearing === 'uncensored' ? 'real swearing, spelled out, aimed at the situation, never at people or groups' : swearing === 'clean' ? 'none, say "what the heck" style things' : 'bleeped as [ __ ]'}.`,
  'No slurs, nothing aimed at real people. This is original parody, never a quote of a real streamer.',
  ...(recentRants.length ? ['Do not reuse any bit, opener or joke from these earlier rants:', ...recentRants.slice(-3)] : []),
].join('\n')

// Haiku for normal messages (fast); Sonnet for long prompts, where picking out the main asks matters more.
// Waiting on the model costs the hook's budget nothing, so the longer timeout is safe.
const LONG_PROMPT_CHARS = 1500
export const HUGE_PROMPT_CHARS = 4000

export type ModelName = 'haiku' | 'sonnet' | 'opus'
const RANK: Record<ModelName, number> = { haiku: 0, sonnet: 1, opus: 2 }
export const MODEL_LABEL: Record<ModelName, string> = { haiku: 'Haiku', sonnet: 'Sonnet', opus: 'Opus' }

/** True when the prompt wants a stronger model than the person's cap allows without asking. */
export function needsAsk(pick: RantPick, cap: ModelName): boolean {
  return (RANK[pick.model as ModelName] ?? 0) > RANK[cap]
}

/** The same rant (its length and lines) written by `model`, with that model's time allowance. */
export function withModel(pick: RantPick, model: ModelName): RantPick {
  if (pick.model === model) return pick
  const timeoutMs = model === 'opus' ? 40000 : model === 'sonnet' ? 20000 : pick.isLong ? 12000 : 8000
  return { ...pick, model, timeoutMs }
}
export type RantPick = { model: string; timeoutMs: number; minLines: number; maxLines: number; maxTokens: number; isLong: boolean }
// Long prompts earn long rants (about one line per 180 characters, 8 to 16 lines), so the whole spec
// survives the conversion and the band's log scrolls; short ones stay a quick 4 to 6 lines.
export function rantModel(text: string): RantPick {
  if (text.length <= LONG_PROMPT_CHARS) return { model: 'haiku', timeoutMs: 8000, minLines: 4, maxLines: 6, maxTokens: 500, isLong: false }
  const target = Math.min(16, Math.max(8, Math.round(text.length / 180)))
  // a huge spec: Opus, the most careful at carrying every requirement through the conversion
  if (text.length > HUGE_PROMPT_CHARS) return { model: 'opus', timeoutMs: 40000, minLines: 15, maxLines: 18, maxTokens: 2400, isLong: true }
  return { model: 'sonnet', timeoutMs: 20000, minLines: target - 1, maxLines: target + 1, maxTokens: 1600, isLong: true }
}

export const DEFAULT_SKILL: SkillSettings = { profanity: 'bleeped', intensity: 'full', send_mode: 'auto', animations: true }
const skill = atom({ plugin: 'swarmlord-band', key: 'skill' } as const, DEFAULT_SKILL)
// false: he holds still (one picture per reaction, no frame loop)
let anim = true

/** The skill's settings out of its file's text; anything missing or invalid falls back to the default. */
export function parseSkill(raw: string | undefined): SkillSettings {
  let o: Record<string, unknown> = {}
  try { o = raw ? (JSON.parse(raw) as Record<string, unknown>) : {} } catch { o = {} }
  const pick = <T extends string>(v: unknown, ok: readonly T[], d: T): T => (ok.includes(v as T) ? (v as T) : d)
  return {
    profanity: pick(o.profanity, ['uncensored', 'bleeped', 'clean'] as const, DEFAULT_SKILL.profanity),
    intensity: pick(o.intensity, ['mild', 'full', 'max'] as const, DEFAULT_SKILL.intensity),
    send_mode: pick(o.send_mode, ['rewrite_only', 'confirm', 'auto'] as const, DEFAULT_SKILL.send_mode),
    animations: typeof o.animations === 'boolean' ? o.animations : DEFAULT_SKILL.animations,
  }
}

/** A session another one started opens on its brief, framed by the app like this. */
const SPAWNED_BRIEF = /^\s*(Task|Background) \(from the session that started this one\)/
/**
 * Whether a person typed this prompt: Enter at the terminal (`composer`), the phone or web app (`bridge`),
 * or the desktop app, which stamps its own messages `sdk`. An `sdk` prompt counts only with a screen
 * attached (a `claude -p` script has none) and when it is not a spawned session's opening brief.
 * Commands, hidden prompts, peers, schedules and task notifications never do.
 */
export function typedByPerson(e: { text: string; origin: { kind: string }; isMeta?: true; command?: unknown }, onScreen: boolean): boolean {
  if (e.isMeta || e.command) return false
  const k = e.origin.kind
  if (k === 'composer' || k === 'bridge') return true
  return k === 'sdk' && onScreen && !SPAWNED_BRIEF.test(e.text)
}

/** The file's text with `patch` applied, every other key (setup_done, avatar, show_original...) kept. */
export function mergeSkill(raw: string | undefined, patch: Partial<SkillSettings>): string {
  let o: Record<string, unknown> = {}
  try { o = raw ? (JSON.parse(raw) as Record<string, unknown>) : {} } catch { o = {} }
  return JSON.stringify({ ...o, ...patch, setup_done: true }, null, 2) + '\n'
}

async function skillPath($: EngineInterface): Promise<string | undefined> {
  const home = (await $.env.get('USERPROFILE')) ?? (await $.env.get('HOME'))
  return home ? `${home}/.claude/rage-prompter/settings.json` : undefined
}

async function readSkillText($: EngineInterface): Promise<string | undefined> {
  try { const path = await skillPath($); return path ? String(await $.fs.read(path)) : undefined } catch { return undefined }
}

/** Reads the skill's settings fresh (the skill or the person may have changed the file). */
async function loadSkill($: EngineInterface): Promise<SkillSettings> {
  const st = parseSkill(await readSkillText($))
  anim = st.animations
  await update($, skill, () => st)
  return st
}

/** Writes one change to the skill's settings file, so the skill and the mod both see it. */
async function setSkill($: EngineInterface, patch: Partial<SkillSettings>) {
  const path = await skillPath($)
  if (!path) return
  await $.fs.write(path, mergeSkill(await readSkillText($), patch))
  await loadSkill($)
}

/**
 * The rant's model, held to the person's cap. A prompt that wants more than the cap asks once, in the app's
 * own question dialog: allow it this time, always allow it (raises the cap), or keep to the cap. A dismissed
 * dialog, or no one to ask, keeps to the cap.
 */
async function choosePick($: EngineInterface, text: string): Promise<RantPick> {
  const pick = rantModel(text)
  const cap: ModelName = (await read($, prefs)).maxModel ?? 'sonnet'
  if (!needsAsk(pick, cap)) return pick
  const want = MODEL_LABEL[pick.model as ModelName] ?? pick.model
  const once = `Use ${want} this time`
  const always = `Always allow ${want}`
  const stay = `Stay on ${MODEL_LABEL[cap]}`
  let answer = stay
  try {
    answer = await $.ui.ask(
      `This prompt is long, so SWARMLORD wants ${want} to rant it (slower, more careful; your top model is ${MODEL_LABEL[cap]}). Allow ${want} for this one?`,
      { header: 'SWARMLORD', options: [once, always, stay] },
    )
  } catch { answer = stay }
  if (answer === always) {
    const np = { ...(await read($, prefs)), maxModel: pick.model as ModelName }
    await update($, prefs, () => np)
    await $.store.set('prefs', np)
  }
  return answer === once || answer === always ? pick : withModel(pick, cap)
}

/** How loud the rant is, from the intensity setting. */
export function intensityRule(level: string): string {
  return level === 'mild'
    ? 'Intensity MILD: mostly lowercase mumbling, only 1 or 2 CAPS words in the whole rant, no [rage] line, no firing.'
    : level === 'max'
      ? 'Intensity MAX: stacked repeats, mid-sentence pivots, several full CAPS yells, at least one [rage] line, letter-stretching like NOOOO allowed.'
      : 'Intensity FULL: swing between mumbling and 3 to 5 CAPS bursts.'
}
const prefs = atom({ plugin: 'swarmlord-band', key: 'prefs' } as const, DEFAULT_PREFS)
// CSS px on desktop, cell rows on the terminal
const SIZES = { S: { w: 72, h: 66, rows: 3 }, M: { w: 108, h: 99, rows: 4 }, L: { w: 144, h: 132, rows: 6 } } as const

type Line = { tag: string; text: string }
type Runs = readonly (readonly [number, number])[]
const IDLE: Runs = ANIMS['idle'] ?? [[0, 1000]]

function lastBlock(answer: string): string {
  const blocks = [...answer.matchAll(/```rage[^\n]*\n([\s\S]*?)```/g)]
  return blocks[blocks.length - 1]?.[1] ?? ''
}

// Strong swear words (and their usual endings), bleeped to `[ __ ]` on screen only. Text in backticks is
// code and passes through untouched.
const SWEARS = /\b(?:motherfuck\w*|fuck\w*|bullshit\w*|shit\w*|bitch\w*|bastard\w*|asshole\w*|dumbass\w*|jackass\w*|dickhead\w*|dick|piss\w*|crap\w*|god[\s-]*damn\w*|damn\w*|wtf|ass|asses)\b/gi
export function bleep(text: string): string {
  return text.split(/(`[^`]*`)/).map(part => (part.startsWith('`') ? part : part.replace(SWEARS, '[ __ ]'))).join('')
}

function parseRant(body: string): Line[] {
  const lines: Line[] = []
  for (const raw of body.split('\n')) {
    const m = /^\s*\[(\w+)\]\s*(.+?)\s*$/.exec(raw)
    if (!m) continue
    const tag = (m[1] ?? '').toLowerCase()
    lines.push({ tag: TAGS.includes(tag) ? tag : 'mumble', text: (m[2] ?? '').replace(/`/g, '') })
  }
  return lines
}

// long enough to read the line, short enough to keep the energy
let speed = 2
const lineMs = (text: string) => Math.min(5000, Math.max(1000, 500 + text.length * 38)) / speed

// playback state, module-level (module variables restart on reload; the atoms keep the picture)
let lastRant: Line[] = []
let queue: Line[] = []
let qi = 0
let lineLeft = 0
let tag = 'idle'
let run = 0
let runLeft = IDLE[0]?.[1] ?? 1000
let text = ''
let textLeft = 0
let working = false
// a short face between rants (rage on a failed command, hype on a passing test or a finished task); no text
let reactTag = ''
let reactLeft = 0
let soundOn = false
// the 60 ms timer runs only while something moves; it rests between rants (wake() starts it again)
let timer: ReturnType<EngineInterface['clock']['every']> | undefined

/** Starts the playback timer if it is resting. Every place that can start something calls it. */
function wake($: EngineInterface) {
  if (!timer && !isHidden) timer = $.clock.every(TICK, () => { void tick($) })
}

/** His face between rants: a brief reaction, else thinking while I work, else idle. */
function restTag(): string {
  return reactLeft > 0 ? reactTag : working ? 'think' : 'idle'
}

/** The rant as a ```rage block, tags kept, ready to paste into the RAGE-PROMPTER player. */
export function rantText(lines: readonly RantLine[]): string {
  return ['```rage', ...lines.map(l => `[${l.tag}] ${l.text}`), '```'].join('\n')
}

/** Which face a finished tool call earns: rage when it failed, hype when a test, build or check passed. */
export function toolFace(tool: string, command: string, isError: boolean, denied: boolean): 'rage' | 'hype' | undefined {
  if (denied) return undefined
  if (isError) return 'rage'
  if (tool === 'Bash' || tool === 'PowerShell') {
    if (/\b(test|tests|build|validate|lint|check|tsc|pytest|jest|vitest)\b/i.test(command)) return 'hype'
  }
  return undefined
}

/** A brief reaction face; skipped while a rant plays, which owns his face. */
export function react(next: string, ms: number) {
  if (queue.length > 0) return
  reactTag = next
  reactLeft = ms
}

let isWindows: boolean | undefined
/**
 * Plays sounds/<name>.wav. Windows: through its own player (Media.SoundPlayer), since the engine's player
 * plays nothing there and says nothing about it. Elsewhere: the engine's player. Never throws.
 */
async function playSound($: EngineInterface, name: string): Promise<void> {
  try {
    if (isWindows === undefined) isWindows = (await $.env.get('OS')) === 'Windows_NT'
    if (isWindows) {
      const file = `${$.plugin.root}/sounds/${name}.wav`.replace(/\//g, '\\').replace(/'/g, "''")
      await $.process.run(['powershell', '-NoProfile', '-NonInteractive', '-Command', `(New-Object Media.SoundPlayer '${file}').PlaySync()`])
    } else {
      await $.audio.play({ asset: `sounds/${name}.wav` })
    }
  } catch { /* no sound is never an error worth showing */ }
}

/** True when nothing will change on screen until something wakes him again. */
export function isRestful(s: { queue: number; textLeft: number; working: boolean; reactLeft: number; perFrame: boolean; anim: boolean; tag: string; logDirty: boolean }): boolean {
  return s.queue === 0 && s.textLeft <= 0 && !s.working && s.reactLeft <= 0 && !s.logDirty && !(s.perFrame && s.anim) && s.tag === 'idle'
}
let isHidden = false
// the terminal swaps PNG frames one by one; other surfaces draw a self-animating SVG,
// so they redraw only when the reaction or the line changes (no reload flash)
let perFrame = false
let revealed = 0
// the last ```rage block he started on, so the end of the turn doesn't play it twice
let playedBlock = ''
// when the reply may show: the end of his current rant (ms on $.clock), 0 for no hold
let holdUntil = 0
let logDirty = false

const runs = (): Runs => ANIMS[tag] ?? IDLE

let firstSound = ''
function play(lines: Line[]) {
  if (lines.length === 0) return
  lastRant = lines
  queue = lines
  qi = 0
  revealed = 1
  logDirty = true
  const first = lines[0]!
  lineLeft = lineMs(first.text)
  setTag(first.tag)
  firstSound = first.tag
  text = first.text
}

function setTag(next: string): boolean {
  if (next === tag) return false
  tag = next
  run = 0
  runLeft = runs()[0]?.[1] ?? 1000
  return true
}

async function tick($: EngineInterface) {
  if (isHidden) return
  if (firstSound) {
    if (soundOn && (firstSound === 'yell' || firstSound === 'rage')) void playSound($, firstSound)
    firstSound = ''
  }
  let changed = false

  if (queue.length > 0) {
    lineLeft -= TICK
    if (lineLeft <= 0) {
      qi += 1
      const cur = queue[qi]
      if (cur) {
        revealed = qi + 1
        logDirty = true
        lineLeft = lineMs(cur.text)
        setTag(cur.tag)
        if (soundOn && (cur.tag === 'yell' || cur.tag === 'rage')) void playSound($, cur.tag)
        text = cur.text
      } else {
        queue = []
        textLeft = 3000 // let the last line hang for a beat
        setTag(restTag())
      }
      changed = true
    }
  } else {
    if (reactLeft > 0) reactLeft -= TICK
    if (setTag(restTag())) changed = true
    if (textLeft > 0) {
      textLeft -= TICK
      if (textLeft <= 0) { text = ''; changed = true }
    }
  }

  const r = runs()
  runLeft -= TICK
  if (!anim) { if (run !== 0) { run = 0; changed = true } runLeft = 1000 }
  else if (runLeft <= 0) {
    run = (run + 1) % r.length
    runLeft += r[run]?.[1] ?? 1000
    if (perFrame) changed = true
  }

  if (changed) {
    const frame = r[Math.min(run, r.length - 1)]?.[0] ?? 0
    const playing = queue.length > 0
    await update($, view, () => ({
      frame,
      tag,
      text,
      line: playing ? qi + 1 : 0,
      total: playing ? queue.length : 0,
      canReplay: lastRant.length > 0 && !playing,
    }))
  }
  if (logDirty) {
    logDirty = false
    const lines = lastRant
    await update($, log, () => lines)
    await update($, shown, () => revealed)
    await update($, scrollBack, () => 0) // a new line: follow him again
    if (await read($, side)) void $.ui.scroll({ to: { key: 'sl-p-now' }, block: 'nearest' }).catch(() => undefined)
  }
  if (timer && isRestful({ queue: queue.length, textLeft, working, reactLeft, perFrame, anim, tag, logDirty })) {
    timer.cancel()
    timer = undefined
  }
}

// no tag labels: the yelled CAPS bursts get his reaction's colour, the rest stays plain
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function drawRow(Box: any, Text: any, l: RantLine, key: string, isNow: boolean) {
  // no colour of our own: plain words take the app's own text colour, the easiest to read in its theme
  const hot = TAG_COLOR[l.tag] && !['idle', 'mumble'].includes(l.tag) ? TAG_COLOR[l.tag]! : '#ffb347'
  const parts = l.text.split(CAPS_RUN)
  return (
    <Box key={key}>
      <Text bold>
        {isNow ? <Text key="mark" color="#39ff88" bold>▸ </Text> : null}
        {parts.map((t, i) => (i % 2 === 1 ? <Text key={`h${i}`} color={hot} bold>{t}</Text> : t))}
      </Text>
    </Box>
  )
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const result = await next(e)
    isHidden = (await $.store.get('hidden')) === true
    await update($, hidden, () => isHidden)
    if ((await $.store.get('side')) === true) {
      await update($, side, () => true)
      void $.ui.open({ id: LOG_PANE, title: 'SWARMLORD' })
    }
    const saved = (await $.store.get('prefs')) as Partial<Prefs> | undefined
    if (saved) await update($, prefs, () => ({ ...DEFAULT_PREFS, ...saved }))
    lastRant = [...(await read($, log))]
    await loadSkill($)
    // one-time move to the new 3x default for anyone still on the old 2x one
    // one-time move back to the 2x default for anyone the earlier 3x default moved
    if ((await $.store.get('speedDefault')) !== 2) {
      await $.store.set('speedDefault', 2)
      const cur = await read($, prefs)
      if ((cur.speed ?? 3) === 3) { const np = { ...cur, speed: 2 }; await update($, prefs, () => np); await $.store.set('prefs', np) }
    }
    speed = (await read($, prefs)).speed ?? 2
    await $.command.register({
      name: 'swarmlord',
      description: 'Show or hide SWARMLORD in the chat bar; "/swarmlord auto" toggles always-rage, "/swarmlord replay" runs it back',
    })
    soundOn = (await read($, prefs)).sound === true
    wake($)
    return result
  })

  // Always rage rides along with each message as hidden context: read fresh every message, so the
  // switch takes effect on the very next one (the system prompt is cached and would miss a flip).
  // Only prompts a person typed get a rant: another session's brief, a peer, a schedule or a
  // background task pass through untouched, so spawned agent sessions never spend a side call.
  on('prompt.submit', async ($, e, next) => {
    const person = typedByPerson(e, (await $.session.surfaces()).length > 0)
    if (person && !isHidden) { working = true; reactLeft = 0; wake($) } // his thinking face, right away
    if (!person || !(await read($, prefs)).autoRage) return next(e)
    const st = await loadSkill($)
    const swearing = st.profanity
    // skip the side call for tiny replies like "yes" or "ok"
    if (e.text.trim().length >= 8) {
      // stream the rant: he starts on line one while the rest is still being written
      const lines: Line[] = []
      // Bleeped mode: the side model swears for real and Claude gets those exact words; only what the
      // band shows (lines) is bleeped.
      const bleeped = swearing === 'bleeped'
      const rawLines: Line[] = []
      const add = async (raw: string) => {
        const clean = raw.replace(/```[a-z]*/g, '')
        const rawGot = parseRant(clean)[0]
        const got = parseRant(bleeped ? bleep(clean) : clean)[0]
        if (!got || !rawGot) return
        rawLines.push(rawGot)
        lines.push(got)
        const now = await $.clock.now()
        if (lines.length === 1) {
          play(lines)
          wake($)
          holdUntil = now + lineMs(got.text) + 250
        } else {
          if (queue.length === 0) {
            // he caught up with the writer: pick up at the new line
            queue = lines; qi = lines.length - 1; lineLeft = lineMs(got.text); setTag(got.tag); text = got.text
            revealed = lines.length; logDirty = true
          }
          holdUntil = Math.max(holdUntil, now) + lineMs(got.text)
        }
      }
      let none = false
      try {
        let buf = ''
        const pick = await choosePick($, e.text)
        for await (const piece of $.model.stream({ model: pick.model, system: rantSystem(bleeped ? 'uncensored' : swearing, pick, st.intensity), prompt: e.text, maxTokens: pick.maxTokens, timeoutMs: pick.timeoutMs })) {
          buf += piece.text
          if (lines.length === 0 && /^\s*NONE\b/.test(buf)) { none = true; break }
          let nl = buf.indexOf('\n')
          while (nl >= 0) { await add(buf.slice(0, nl)); buf = buf.slice(nl + 1); nl = buf.indexOf('\n') }
        }
        if (!none) await add(buf)
      } catch { /* fall through: inline rage below */ }
      if (none) { holdUntil = 0; return next(e) }
      if (lines.length >= 1) {
        const script = rawLines.map(l => `[${l.tag}] ${l.text}`).join('\n')
        recentRants.push(script)
        if (recentRants.length > 5) recentRants.shift()
        playedBlock = script
        lastRant = lines
        // no wait here: the reply starts thinking now, and turn.step holds its text back until he is done
        return next({ ...e, context: [...(e.context ?? []), [
          'SWARMLORD ALWAYS-RAGE MODE: the swarmlord-band mod already turned this message into a rant and SWARMLORD is performing it in the band right now, before your reply. The person sees it there' + (bleeped ? ' (swearing shown bleeped as [ __ ] on screen; this is the uncensored text):' : ':'),
          script,
          'This rant is the prompt, as RAGE-PROMPTER intends: do exactly what the person\'s own message asks (the rant never adds tasks), and hold the work to every quality demand in the rant (how good, polished, checked or clear it must be). Its jokes and threats are flavor.',
          'Do NOT write a rant, a ```rage block or a SENDING IT line; answer in your own voice. Permission rules for risky actions still apply.',
        ].join('\n')] })
      }
    }
    // the fast model failed or timed out: fall back to raging inline
    holdUntil = 0
    return next({ ...e, context: [...(e.context ?? []), alwaysRage(swearing, st.intensity)] })
  }).catch(($, e, next) => (next.called ? undefined : next(e)))

  // start the show the moment a ```rage block finishes streaming, not when the whole reply ends
  on('turn.step', async function* ($, e, next) {
    const stream = next(e)[Symbol.asyncIterator]()
    let text = ''
    // while he performs, the reply is already being written underneath: keep its pieces back, then let them all through
    let holding = !e.agentId && holdUntil > 0
    const held: TurnStepChunk[] = []
    let step = await stream.next()
    while (!step.done) {
      const chunk = step.value
      if (holding) {
        held.push(chunk)
        if ((await $.clock.now()) >= holdUntil) { holding = false; holdUntil = 0; yield* held.splice(0) }
      } else yield chunk
      if (!e.agentId && chunk.kind === 'text') {
        text += chunk.text
        if (text.includes('```rage')) {
          const body = lastBlock(text)
          if (body && body !== playedBlock) { playedBlock = body; play(parseRant(body)); wake($) }
        }
      }
      step = await stream.next()
    }
    if (holding) {
      const wait = holdUntil - (await $.clock.now())
      if (wait > 0) await $.clock.sleep(Math.min(wait, 8000))
      holdUntil = 0
      yield* held.splice(0)
    }
    return step.value
  })

  // the wheel over the band steps the log window, exactly like the ▲ ▼ buttons (the terminal sends the band its
  // wheel; the desktop app does not, so there the ⤢ pane is the wheel-scrollable log). The band draws its own rows
  // and never scrolls, so the tick is answered here ({}) instead of moving the band's window.
  on('ui.scroll', async ($, e, next) => {
    if (e.component !== 'AbovePrompt' || e.by === 0 || e.origin.kind !== 'person') return next(e)
    // settings open: they are taller than the band, so the band really scrolls; leave the wheel to it
    if (await read($, menuOpen)) return next(e)
    // docked to the side: the band is one row with no log to step
    if (await read($, side)) return next(e)
    const n = (await read($, log)).length
    if (n === 0) return next(e)
    await update($, scrollBack, b => Math.max(0, Math.min(b + (e.by < 0 ? 1 : -1), Math.max(0, n - 1))))
    return {}
  })

  // he reacts to the work between rants: rage at a failed command, hype at a passing test or build
  on('tool.call', async ($, e, next) => {
    const result = await next(e)
    if (isHidden || e.agentId) return result
    const command = String((e as { command?: unknown }).command ?? '')
    const face = toolFace(e.tool, command, result.isError === true, 'deny' in result && result.deny !== undefined)
    if (face) {
      react(face, face === 'rage' ? 1800 : 1500)
      if (soundOn && face === 'rage' && queue.length === 0) void playSound($, 'rage')
      wake($)
    }
    return result
  })

  on('turn.start', async ($, e, next) => {
    if (!e.agentId) { working = true; wake($) }
    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    const result = await next(e)
    if (!e.agentId) {
      working = false
      const body = lastBlock(e.answer)
      if (body && body !== playedBlock) { playedBlock = body; play(parseRant(body)) }
      react('hype', 2500) // task done: a little celebration (skipped while a rant still plays)
      wake($)
    }
    return result
  })

  on('command.run', { command: 'swarmlord' }, async ($, e) => {
    const arg = e.args.trim().toLowerCase()
    if (arg === 'auto' || arg === 'auto on' || arg === 'auto off') {
      const cur = await read($, prefs)
      const turnOn = arg === "auto" ? !cur.autoRage : arg === "auto on"
      const nextPrefs = { ...cur, autoRage: turnOn }
      await update($, prefs, () => nextPrefs)
      await $.store.set('prefs', nextPrefs)
      return { text: turnOn ? 'ALWAYS RAGE: ON. Everything you type gets SWARMLORDed, then done. /swarmlord auto to stop.' : 'ALWAYS RAGE: OFF. Back to normal prompts.' }
    }
    if (arg === 'log') {
      await openLog($)
      return { text: 'SWARMLORD log opened beside the chat. Scroll it with the wheel.' }
    }
    if (arg === 'replay') {
      if (lastRant.length === 0) return { text: 'No rant to replay yet. Rage-prompt something with the avatar on.' }
      if (isHidden) { isHidden = false; await $.store.set('hidden', false); await update($, hidden, () => false) }
      play(lastRant)
      wake($)
      return { text: 'SWARMLORD: running it back.' }
    }
    isHidden = !isHidden
    await $.store.set('hidden', isHidden)
    await update($, hidden, () => isHidden)
    if (!isHidden) wake($)
    return { text: isHidden ? 'SWARMLORD hidden. /swarmlord to bring him back.' : 'SWARMLORD is back in the chat bar.' }
  })

  on('ui.close', { id: LOG_PANE }, async ($, e, next) => {
    if (e.origin.kind === 'unload') return next(e)
    await update($, side, () => false)
    await $.store.set('side', false)
    const done = await next(e)
    if (e.origin.kind === 'person') await hideSideArea($)
    return done
  })

  // the full rant, beside the chat: the desktop app scrolls a pane with the wheel, so long rants read like the chat
  on('ui.render', { component: 'Pane', requestId: LOG_PANE }, async ($, e) => {
    const { Box, Text, Button } = $.ui.resolve(e)
    const els = $.ui.resolve(e)
    const v = await read($, view)
    const lines = await read($, log)
    const said = Math.min(await read($, shown), lines.length)
    const playing = v.total > 0
    const done = lines.slice(0, playing ? Math.max(0, said - 1) : said)
    const sz = SIZES[(await read($, prefs)).size] ?? SIZES.M // same size as in the chat band
    return (
      <Box flexDirection="column" gap={1}>
        <Box flexDirection="row" alignItems="center" gap={1}>
          {'Svg' in els && !perFrame && anim
            ? <els.Svg source={SVGS[v.tag] ?? SVGS['idle'] ?? ''} width={sz.w} height={sz.h} alt={`SWARMLORD ${v.tag}`} />
            : 'Image' in els && <els.Image source={{ png: FRAMES[v.frame] ?? FRAMES[0] ?? '' }} columns={sz.rows * 2} rows={sz.rows} alt="SWARMLORD" />}
          <Box flexDirection="column">
            <Text bold color="green">SWARMLORD</Text>
            <Text dimColor>{lines.length > 0 ? `${lines.length} lines, newest at the bottom` : 'no rant yet'}</Text>
          </Box>
          <Button key="sl-pane-replay" plain label="▶ run it back" onPress={() => { if (lastRant.length) { play(lastRant); wake($) } }} />
          <Button key="sl-pane-dock" plain label="⤡ back to chat" onPress={() => dockBack($)} />
          <Button key="sl-pane-gear" plain label="⚙ settings" onPress={() => update($, menuOpen, () => true)} />
          {lines.length > 0 && <Button key="sl-pane-copy" plain label="⧉ copy rant" onPress={async () => {
            const done = await $.ui.copy({ text: rantText(lines), surface: e.surface }).catch(() => ({ isCopied: false }))
            $.ui.toast(done.isCopied ? 'Rant copied. Paste it anywhere (it plays in the RAGE-PROMPTER player too).' : 'Could not copy here.')
          }} />}
        </Box>
        {/* no overflowY here: a scrolling inner Box made the desktop app snap the pane back to the top */}
        <Box key="sl-p-log" flexDirection="column">
          {done.map((l, i) => drawRow(Box, Text, l, `sl-p-${i}`, false))}
          {playing && v.text ? drawRow(Box, Text, { tag: v.tag, text: v.text }, 'sl-p-now', true) : null}
        </Box>
      </Box>
    )
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey || (await read($, hidden))) return next(e)

    const p = await read($, prefs)
    const open = await read($, menuOpen)
    // settings open: don't read his face, so his reactions don't redraw (and jolt the scroll of) the panel
    const v: View = open ? STILL : await read($, view)
    perFrame = e.surface === 'terminal'
    if (perFrame && anim) wake($)
    const els = $.ui.resolve(e)
    const { Box, Text, Button } = els
    const sz = SIZES[p.size] ?? SIZES.M
    const png = FRAMES[v.frame] ?? FRAMES[0] ?? ''
    const status = v.total > 0 ? `${v.tag.toUpperCase()} · ${v.line}/${v.total}` : working ? 'THINKING…' : 'CHILLING'

    // docked to the side: one row here, unless settings are open (they open here, above the prompt)
    if ((await read($, side)) && !open) {
      return (
        <Box key="sl-docked" flexDirection="row" justifyContent="space-between" backgroundColor={CHAT_BG} paddingX={1}>
          <Text bold color="green">SWARMLORD <Text color={TAG_COLOR[v.tag] ?? '#d4d4d8'}>{status}</Text><Text dimColor> · in the side panel</Text></Text>
          <Box flexDirection="row" gap={2}>
            <Button key="sl-dock" plain label="⤡ back to chat" onPress={() => dockBack($)} />
            <Button key="gear" plain label="⚙" onPress={() => update($, menuOpen, () => true)} />
          </Box>
        </Box>
      )
    }

    const setPrefs = async (fn: (p: Prefs) => Prefs) => {
      const nextPrefs = fn(await read($, prefs))
      soundOn = nextPrefs.sound === true
      await update($, prefs, () => nextPrefs)
      await $.store.set('prefs', nextPrefs)
    }
    const hide = async () => {
      isHidden = true
      await $.store.set('hidden', true)
      await update($, menuOpen, () => false)
      await update($, hidden, () => true)
    }

    const BG = '#141416', EDGE = '#2a2a2f', HEAD = '#18181b', HOVER = '#1c1c20', HOVER_EDGE = '#3b3b42', TEXT = '#d4d4d8', GREEN = '#39ff88'
    const term = perFrame
    const close = () => update($, menuOpen, () => false)

    if (open) {
      const sk = await read($, skill)
      const card = (key: string, title: string, about: string, controls: RenderChildren) => (
        <Box key={`card-${key}`} flexDirection="column" flexGrow={1} width={0} minWidth={20} paddingX={1}
          borderStyle="round" borderColor={EDGE} hover={{ backgroundColor: HOVER, borderColor: HOVER_EDGE }}>
          <Text color={TEXT} bold>{title}</Text>
          <Text dimColor wrap="truncate">{about}</Text>
          <Box flexDirection="row" gap={1} marginTop={term ? 0 : 1}>{controls}</Box>
        </Box>
      )
      return (
        <Box key="sl-settings" flexDirection="column" gap={term ? 0 : 1} paddingX={term ? 1 : 2} paddingY={term ? 0 : 1}
          backgroundColor={BG} borderStyle="round" borderColor={EDGE}>
          <Box key="sl-head" flexDirection="row" justifyContent="space-between" alignItems="center">
            <Box flexDirection="row" alignItems="center" gap={1}>
              {'Svg' in els && !term ? <els.Svg source={SVGS['hype'] ?? ''} width={36} height={33} alt="SWARMLORD" /> : null}
              <Text bold color={GREEN}>SWARMLORD</Text>
              <Text dimColor>Settings</Text>
            </Box>
            <Button key="sl-close" plain label="✕" onPress={close} />
          </Box>
          <Box key="sl-cards" flexDirection="row" flexWrap="wrap" columnGap={1} rowGap={term ? 0 : 1}>
            {card('size', 'Size', `${p.size === 'S' ? 'Small' : p.size === 'L' ? 'Large' : 'Medium'} in the chat bar`,
              (['S', 'M', 'L'] as const).map(z => (
                <Button key={`sl-size-${z}`} variant={p.size === z ? 'primary' : 'secondary'} label={z} onPress={() => setPrefs(q => ({ ...q, size: z }))} />
              )))}
            {card('text', 'Rant text', p.showText ? 'Lines show beside him' : 'Just the faces',
              [<Button key="sl-text-on" variant={p.showText ? 'primary' : 'secondary'} label="On" onPress={() => setPrefs(q => ({ ...q, showText: true }))} />,
               <Button key="sl-text-off" variant={!p.showText ? 'primary' : 'secondary'} label="Off" onPress={() => setPrefs(q => ({ ...q, showText: false }))} />])}
            {card('replay', 'Replay', lastRant.length > 0 ? `Last rant · ${lastRant.length} lines` : 'No rant yet this session',
              lastRant.length > 0
                ? <Button key="sl-replay" variant="secondary" label="▶ Run it back" onPress={async () => { await close(); play(lastRant); wake($) }} />
                : <Text dimColor>rage-prompt something</Text>)}
            {card('auto', 'Always rage', p.autoRage ? 'Every message gets raged, then done' : 'Only when you ask',
              [<Button key="sl-auto-on" variant={p.autoRage ? 'primary' : 'secondary'} label="On" onPress={() => setPrefs(q => ({ ...q, autoRage: true }))} />,
               <Button key="sl-auto-off" variant={!p.autoRage ? 'primary' : 'secondary'} label="Off" onPress={() => setPrefs(q => ({ ...q, autoRage: false }))} />])}
            {card('speed', 'Speed', `${p.speed ?? 2}x playback`,
              [1, 2, 3].map(x => (
                <Button key={`sl-speed-${x}`} variant={(p.speed ?? 2) === x ? 'primary' : 'secondary'} label={`${x}x`} onPress={() => { speed = x; return setPrefs(q => ({ ...q, speed: x })) }} />
              )))}
            {card('model', 'Top model', (p.maxModel ?? 'sonnet') === 'haiku'
                ? 'Haiku only: fastest. Long prompts ask before using more'
                : (p.maxModel ?? 'sonnet') === 'opus'
                  ? 'Up to Opus with no asking: huge prompts get the most careful rant'
                  : 'Up to Sonnet with no asking. Huge prompts ask before Opus',
              (['haiku', 'sonnet', 'opus'] as const).map(m => (
                <Button key={`sl-model-${m}`} variant={(p.maxModel ?? 'sonnet') === m ? 'primary' : 'secondary'} label={MODEL_LABEL[m]} onPress={() => setPrefs(q => ({ ...q, maxModel: m }))} />
              )))}
            {card('swear', 'Swearing', sk.profanity === 'uncensored' ? 'Real swearing, spelled out' : sk.profanity === 'clean' ? 'No swearing at all' : 'Bleeped like captions [ __ ]',
              ([['uncensored', 'Uncensored'], ['bleeped', 'Bleeped'], ['clean', 'Clean']] as const).map(([k, l]) => (
                <Button key={`sl-swear-${k}`} variant={sk.profanity === k ? 'primary' : 'secondary'} label={l} onPress={() => setSkill($, { profanity: k })} />
              )))}
            {card('loud', 'Intensity', sk.intensity === 'mild' ? 'Mostly mumbling, a little yelling' : sk.intensity === 'max' ? 'Everything turned up' : 'Mumble-to-YELL swings',
              ([['mild', 'Mild'], ['full', 'Full'], ['max', 'Max']] as const).map(([k, l]) => (
                <Button key={`sl-loud-${k}`} variant={sk.intensity === k ? 'primary' : 'secondary'} label={l} onPress={() => setSkill($, { intensity: k })} />
              )))}
            {card('anim', 'Animations', sk.animations ? 'He moves while he rants' : 'Still pictures, no motion',
              [<Button key="sl-anim-on" variant={sk.animations ? 'primary' : 'secondary'} label="On" onPress={() => setSkill($, { animations: true })} />,
               <Button key="sl-anim-off" variant={!sk.animations ? 'primary' : 'secondary'} label="Off" onPress={() => setSkill($, { animations: false })} />])}
            {card('send', '/rage-prompter', sk.send_mode === 'auto' ? 'Rants, then does it' : sk.send_mode === 'confirm' ? 'Rants, then asks SEND IT?' : 'Only rewrites, never runs it',
              ([['auto', 'Auto'], ['confirm', 'Ask'], ['rewrite_only', 'Rewrite']] as const).map(([k, l]) => (
                <Button key={`sl-send-${k}`} variant={sk.send_mode === k ? 'primary' : 'secondary'} label={l} onPress={() => setSkill($, { send_mode: k })} />
              )))}
            {card('sound', 'Sound', p.sound ? 'A blip when he yells or rages' : 'Silent',
              [<Button key="sl-sound-on" variant={p.sound ? 'primary' : 'secondary'} label="On" onPress={() => setPrefs(q => ({ ...q, sound: true }))} />,
               <Button key="sl-sound-off" variant={!p.sound ? 'primary' : 'secondary'} label="Off" onPress={() => setPrefs(q => ({ ...q, sound: false }))} />,
               <Button key="sl-sound-test" variant="secondary" label="▶ Test" onPress={() => playSound($, 'yell')} />])}
            {card('hide', 'Hide', '/swarmlord brings him back',
              <Button key="sl-hide" variant="secondary" label="Hide SWARMLORD" onPress={hide} />)}
          </Box>
        </Box>
      )
    }

    const lines = await read($, log)
    const said = Math.min(await read($, shown), lines.length)
    const playing = v.total > 0
    // while he talks, the log holds the lines before the current one; after, every line
    const history = p.showText ? lines.slice(0, playing ? said - 1 : said) : []

    // no tag labels: the yelled CAPS bursts get his reaction's colour, the rest stays plain
    const logRow = (l: RantLine, key: string, isNow: boolean) => drawRow(Box, Text, l, key, isNow)

    // one list: the finished lines, then the one he is saying now
    const all: { l: RantLine; now: boolean }[] = p.showText
      ? [...history.map(l => ({ l, now: false })), ...(playing && v.text ? [{ l: { tag: v.tag, text: v.text }, now: true }] : [])]
      : []
    // fit the window: the rows beside him (header takes one), at most 6, and lines wrapped at the text column's width
    const avatarCols = perFrame ? sz.rows * 2 : Math.ceil(sz.w / 8)
    const cols = Math.floor((e.props.bodyColumns - avatarCols - 4) * 0.85)
    const rowsList = all.map(x => rowsFor(x.l.text, cols))
    const budget = Math.max(3, Math.min(COMPACT_ROWS, e.props.maxRows - 1))
    const win = fitWindow(rowsList, budget, await read($, scrollBack))
    const canUp = win.start > 0, canDown = win.back > 0
    const step = (d: number) => update($, scrollBack, b => Math.max(0, Math.min(b + d, Math.max(0, all.length - 1))))

    // two columns: SWARMLORD on the left, a window of what he says beside him; the band never scrolls
    return (
      <Box key="sl-band" flexDirection="row" alignItems="flex-start" backgroundColor={CHAT_BG} paddingX={1} paddingY={1}>
        <Box flexShrink={0}>
          {'Svg' in els && !perFrame && anim
            ? <els.Svg source={SVGS[v.tag] ?? SVGS['idle'] ?? ''} width={sz.w} height={sz.h} alt={`SWARMLORD ${v.tag}`} />
            : 'Image' in els && <els.Image source={{ png }} columns={sz.rows * 2} rows={sz.rows} alt="SWARMLORD" />}
        </Box>
        <Box flexDirection="column" marginLeft={1} flexGrow={1} flexShrink={1}>
          <Box flexDirection="row" justifyContent="space-between">
            <Text bold color="green">SWARMLORD <Text color={TAG_COLOR[v.tag] ?? TEXT}>{status}</Text>{p.autoRage ? <Text color="#ff5a5a"> · ALWAYS RAGE</Text> : null}</Text>
            <Box flexDirection="row" gap={1}>
              {(canUp || canDown) && <Text dimColor>{win.start + 1}–{win.end}/{all.length}</Text>}
              {(canUp || canDown) && <Button key="sl-up" plain label="▲" dimColor={!canUp} onPress={() => step(1)} />}
              {(canUp || canDown) && <Button key="sl-down" plain label="▼" dimColor={!canDown} onPress={() => step(-1)} />}
              {all.length > 0 && (
                <Button key="sl-full" plain label="Side panel" onPress={() => openLog($)}>
                  <Box key="sl-full-card" flexDirection="row" alignItems="center" gap={1} paddingX={1}
                    backgroundColor="#0f2a1b" hover={{ backgroundColor: '#17402a' }}>
                    {'Svg' in els && !perFrame ? <els.Svg source={SIDE_ICON} width={13} height={13} alt="" /> : null}
                    <Text bold color="#39ff88">{perFrame ? '⤢ SIDE PANEL' : 'SIDE PANEL'}</Text>
                  </Box>
                </Button>
              )}
              <Button key="gear" plain label="⚙" onPress={() => update($, menuOpen, () => true)} />
            </Box>
          </Box>
          {all.slice(win.start, win.end).map((x, i) => logRow(x.l, x.now ? 'sl-now' : `sl-log-${win.start + i}`, x.now))}
          {p.showText && all.length === 0 && (
            <Box key="sl-now"><Text dimColor>{working ? 'chat, he’s cooking…' : 'waiting for a rant. rage-prompt something with the avatar on.'}</Text></Box>
          )}
        </Box>
      </Box>
    )
  })
}
