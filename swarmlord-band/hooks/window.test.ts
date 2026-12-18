import { expect, test } from 'claude-code/testing'
import { DEFAULT_PREFS, fitWindow, rowsFor } from './register'

test('rowsFor wraps long lines and never returns less than one row', () => {
  expect(rowsFor('', 40)).toBe(1)
  expect(rowsFor('x'.repeat(40), 40)).toBe(1)
  expect(rowsFor('x'.repeat(41), 40)).toBe(2)
  expect(rowsFor('x'.repeat(100), 3)).toBe(10) // columns floor at 10 so a squeezed band cannot explode
})

test('following him: the window ends on the newest line and fits the budget', () => {
  const rows = [1, 1, 2, 1, 2, 1, 1]
  expect(fitWindow(rows, 6, 0)).toEqual({ start: 3, end: 7, back: 0 }) // 1+2+1+1 = 5, adding 2 more would be 7
})

test('scrolling back moves the window up one line per step and clamps at the top', () => {
  const rows = [1, 1, 1, 1, 1, 1, 1, 1]
  expect(fitWindow(rows, 3, 2)).toEqual({ start: 3, end: 6, back: 2 })
  expect(fitWindow(rows, 3, 99)).toEqual({ start: 0, end: 1, back: 7 })
  expect(fitWindow(rows, 3, -4)).toEqual({ start: 5, end: 8, back: 0 })
})

test('a line taller than the whole budget still shows, alone', () => {
  expect(fitWindow([1, 9], 6, 0)).toEqual({ start: 1, end: 2, back: 0 })
})

test('an empty log and a short log that fits whole', () => {
  expect(fitWindow([], 6, 0)).toEqual({ start: 0, end: 0, back: 0 })
  expect(fitWindow([1, 2], 6, 0)).toEqual({ start: 0, end: 2, back: 0 })
})

test('playback defaults to 2x', () => {
  expect(DEFAULT_PREFS.speed).toBe(2)
})

