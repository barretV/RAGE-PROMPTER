import { expect, test } from 'claude-code/testing'
import { CAPS_RUN, DEFAULT_SKILL, PHRASES, intensityRule, mergeSkill, parseSkill, phrasePicks } from './register'

test('reads the setup file, falling back per key', () => {
  expect(parseSkill(undefined)).toEqual(DEFAULT_SKILL)
  expect(parseSkill('not json')).toEqual(DEFAULT_SKILL)
  expect(parseSkill('{"profanity":"uncensored","intensity":"max","send_mode":"confirm","animations":false}'))
    .toEqual({ profanity: 'uncensored', intensity: 'max', send_mode: 'confirm', animations: false })
  expect(parseSkill('{"profanity":"spicy","intensity":"loud","animations":"yes"}')).toEqual(DEFAULT_SKILL)
})

test('a change flips just that setting and keeps every other key in the file', () => {
  const file = '{"setup_done":true,"send_mode":"auto","intensity":"full","avatar":true,"animations":true,"profanity":"uncensored","show_original":false}'
  const clean = JSON.parse(mergeSkill(file, { profanity: 'clean' }))
  expect(clean).toEqual({ ...JSON.parse(file), profanity: 'clean' })
  expect(parseSkill(mergeSkill(mergeSkill(file, { profanity: 'clean' }), { profanity: 'uncensored' })).profanity).toBe('uncensored')
  expect(JSON.parse(mergeSkill(undefined, { intensity: 'mild' }))).toEqual({ intensity: 'mild', setup_done: true })
})

test('intensity changes what the rant is told', () => {
  expect(intensityRule('mild')).toContain('MILD')
  expect(intensityRule('max')).toContain('MAX')
  expect(intensityRule('full')).toContain('FULL')
})

test('the yelled-words highlighter never splits a normal word', () => {
  const hot = (t: string) => t.split(CAPS_RUN).filter((_, i) => i % 2 === 1)
  expect(hot('KEEP THE BOLDER! Make it read CLEAN and check')).toEqual(['KEEP THE BOLDER!', 'CLEAN'])
  expect(hot('YOU\'RE FIRED for making it, MAKE NO MISTAKES.')).toEqual(['YOU\'RE FIRED', 'MAKE NO MISTAKES.'])
  expect(hot('hold on... I mean, Odette and Bram are fine')).toEqual([])
  expect(hot('PC and OK then')).toEqual([])
})

test('each rant gets a different random handful of flavors', () => {
  let seed = 1
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  const a = phrasePicks(rand), b = phrasePicks(rand), c = phrasePicks(rand)
  expect(new Set([a, b, c]).size).toBe(3)
  for (const tag of ['mumble', 'think', 'yell', 'rage', 'fired', 'hype']) expect(a).toContain(`[${tag}] `)
  expect(a).toMatch(/End on something like: \S/)
  for (const list of Object.values(PHRASES)) expect(new Set(list).size).toBe(list.length) // no duplicates in the bank
})
