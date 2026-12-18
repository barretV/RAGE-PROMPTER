import { expect, test } from 'claude-code/testing'
import { bleep, needsAsk, rantModel, withModel } from './register'

test('normal messages use Haiku: fast, 4 to 6 lines', () => {
  for (const text of ['add a double jump to my Roblox character', 'x'.repeat(1500)]) {
    expect(rantModel(text)).toEqual({ model: 'haiku', timeoutMs: 8000, minLines: 4, maxLines: 6, maxTokens: 500, isLong: false })
  }
})

test('prompts over 1500 characters switch to Sonnet and earn longer rants', () => {
  const just = rantModel('x'.repeat(1501))
  expect(just.model).toBe('sonnet')
  expect(just.isLong).toBe(true)
  expect([just.minLines, just.maxLines]).toEqual([7, 9])
  expect(rantModel('x'.repeat(2200))).toMatchObject({ minLines: 11, maxLines: 13 })
})

test('long prompts up to 4000 characters stay on Sonnet, capped at about 16 lines', () => {
  expect(rantModel('x'.repeat(4000))).toMatchObject({ model: 'sonnet', minLines: 15, maxLines: 17, maxTokens: 1600, timeoutMs: 20000 })
})

test('prompts over 4000 characters go to Opus for the fullest conversion', () => {
  expect(rantModel('x'.repeat(4001))).toEqual({ model: 'opus', timeoutMs: 40000, minLines: 15, maxLines: 18, maxTokens: 2400, isLong: true })
  expect(rantModel('x'.repeat(20000)).model).toBe('opus')
})

test('the top-model cap: asks only when the prompt wants more than the cap', () => {
  const short = rantModel('x'.repeat(100)), long = rantModel('x'.repeat(2000)), huge = rantModel('x'.repeat(5000))
  // default cap Sonnet: short and long run straight, huge asks before Opus
  expect([needsAsk(short, 'sonnet'), needsAsk(long, 'sonnet'), needsAsk(huge, 'sonnet')]).toEqual([false, false, true])
  // Haiku only: anything past Haiku asks
  expect([needsAsk(short, 'haiku'), needsAsk(long, 'haiku'), needsAsk(huge, 'haiku')]).toEqual([false, true, true])
  // Opus cap: nothing asks
  expect([needsAsk(short, 'opus'), needsAsk(long, 'opus'), needsAsk(huge, 'opus')]).toEqual([false, false, false])
  // keeping to the cap keeps the rant's length and gives that model its own time
  expect(withModel(huge, 'sonnet')).toEqual({ ...huge, model: 'sonnet', timeoutMs: 20000 })
  expect(withModel(long, 'haiku')).toEqual({ ...long, model: 'haiku', timeoutMs: 12000 })
  expect(withModel(short, 'haiku')).toBe(short)
})

test('bleep hides swear words on screen but leaves code in backticks alone', () => {
  expect(bleep('what the fuck is this shit')).toBe('what the [ __ ] is this [ __ ]')
  expect(bleep('Fucking `assert_shit()` works, damn it')).toBe('[ __ ] `assert_shit()` works, [ __ ] it')
  expect(bleep('goddamn it. God damn it. god-damned GD tools')).toBe('[ __ ] it. [ __ ] it. [ __ ] GD tools')
  expect(bleep('a class of passes, a bassline, hello')).toBe('a class of passes, a bassline, hello')
})
