import { expect, test } from 'claude-code/testing'
import { isRestful, rantText, toolFace } from './register'

test('his face after my tool calls: rage on failure, hype on passing checks, nothing otherwise', () => {
  expect(toolFace('Bash', 'npm test', true, false)).toBe('rage')
  expect(toolFace('Edit', '', true, false)).toBe('rage')
  expect(toolFace('Bash', 'npm test', false, false)).toBe('hype')
  expect(toolFace('PowerShell', 'claude plugin validate .', false, false)).toBe('hype')
  expect(toolFace('Bash', 'ls -la', false, false)).toBeUndefined()
  expect(toolFace('Read', '', false, false)).toBeUndefined()
  expect(toolFace('Bash', 'rm x', false, true)).toBeUndefined() // a refused call is not his business
})

test('the timer rests only when nothing on screen will change', () => {
  const still = { queue: 0, textLeft: 0, working: false, reactLeft: 0, perFrame: false, anim: true, tag: 'idle', logDirty: false }
  expect(isRestful(still)).toBe(true)
  expect(isRestful({ ...still, queue: 3 })).toBe(false) // ranting
  expect(isRestful({ ...still, textLeft: 500 })).toBe(false) // last line still hanging
  expect(isRestful({ ...still, working: true })).toBe(false) // I am working: thinking face
  expect(isRestful({ ...still, reactLeft: 900 })).toBe(false) // a reaction is showing
  expect(isRestful({ ...still, tag: 'hype' })).toBe(false) // face not back to idle yet
  expect(isRestful({ ...still, logDirty: true })).toBe(false)
  expect(isRestful({ ...still, perFrame: true })).toBe(false) // terminal draws frames itself
  expect(isRestful({ ...still, perFrame: true, anim: false })).toBe(true)
})

test('copy gives a rage block the player can paste', () => {
  expect(rantText([{ tag: 'yell', text: 'LOCK IN!' }, { tag: 'hype', text: 'send it.' }]))
    .toBe('```rage\n[yell] LOCK IN!\n[hype] send it.\n```')
})
