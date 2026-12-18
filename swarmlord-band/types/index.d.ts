export type View = {
  /** index into FRAMES of the picture on screen */
  frame: number
  /** the reaction playing: idle, mumble, think, hype, yell, rage or fired */
  tag: string
  /** the rant line in his speech bubble, or '' */
  text: string
  /** 1-based line number while a rant plays, 0 otherwise */
  line: number
  /** lines in the rant playing, 0 otherwise */
  total: number
  /** true when there is a rant to replay */
  canReplay: boolean
}

/** one line of a rant, with its reaction tag */
export type RantLine = { tag: string; text: string }

export type Prefs = {
  /** avatar size: S, M or L */
  size: 'S' | 'M' | 'L'
  /** show the rant line's text beside him */
  showText: boolean
  /** run every message through RAGE-PROMPTER, then do it (no SEND IT? step) */
  autoRage?: boolean
  /** playback speed multiplier: 1, 2 or 3 */
  speed?: number
  /** the highest model a rant may use without asking: longer prompts that want more ask first */
  maxModel?: 'haiku' | 'sonnet' | 'opus'
  /** a short sound when he yells or rages (off by default) */
  sound?: boolean
}

/** the RAGE-PROMPTER settings from setup, kept in ~/.claude/rage-prompter/settings.json and shared with the skill */
export type SkillSettings = {
  profanity: 'uncensored' | 'bleeped' | 'clean'
  intensity: 'mild' | 'full' | 'max'
  send_mode: 'rewrite_only' | 'confirm' | 'auto'
  animations: boolean
}

declare module 'claude-code' {
  interface PluginState {
    'swarmlord-band': { view: View; hidden: boolean; menuOpen: boolean; prefs: Prefs; log: RantLine[]; shown: number; scrollBack: number; side: boolean; skill: SkillSettings }
  }
}
