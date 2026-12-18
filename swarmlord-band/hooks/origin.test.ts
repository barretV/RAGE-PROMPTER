import { expect, test } from 'claude-code/testing'
import { typedByPerson } from './register'

const p = (kind: string, text = 'add a double jump to my platformer', extra: object = {}) => ({ text, origin: { kind }, ...extra })

test('a person typing gets a rant, from any app', () => {
  expect(typedByPerson(p('composer'), true)).toBe(true)
  expect(typedByPerson(p('bridge'), false)).toBe(true)
  expect(typedByPerson(p('sdk'), true)).toBe(true)          // the desktop app
})

test('agents, schedules and background work never do', () => {
  for (const k of ['peer', 'peer-send-message', 'task-notification', 'scheduled-trigger', 'coordinator', 'plugin', 'unclassified', 'auto-continuation', 'observer'])
    expect(typedByPerson(p(k), true)).toBe(false)
  expect(typedByPerson(p('sdk', 'Task (from the session that started this one):\nBackground ...'), true)).toBe(false)
  expect(typedByPerson(p('sdk', 'Background (from the session that started this one): the repo ...'), true)).toBe(false)
  expect(typedByPerson(p('sdk', 'Reply with exactly: OK'), false)).toBe(false)   // a claude -p script: no screen
})

test('commands and hidden prompts are left alone', () => {
  expect(typedByPerson(p('composer', '/compact', { command: { name: 'compact' } }), true)).toBe(false)
  expect(typedByPerson(p('composer', 'x', { isMeta: true }), true)).toBe(false)
})
