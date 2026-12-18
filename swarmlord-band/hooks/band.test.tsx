import { expect, test } from 'claude-code/testing'

const LOG = [
  { tag: 'mumble', text: 'okay so the button, uh, the button' },
  { tag: 'yell', text: 'MAKE IT LOOK INCREDIBLE' },
]

const BAND = {
  plugin: 'swarmlord-band',
  component: 'AbovePrompt',
  props: { maxRows: 14, bodyColumns: 100, hasSurvey: false, isCollapsed: false, isWorking: false, scroll: { offset: 0, bodyRows: 14 }, view: {} },
} as const

// draws the band with a rant in its log, in each state, on every surface: a tree a surface refuses rejects here
test('the band draws on every surface: log, side-panel button, docked row, settings', async ($, on) => {
  const seeded: Record<string, unknown> = { log: LOG, shown: 2 }
  on('state.get', (_, e) => {
    const key = (e as { key?: string }).key ?? ''
    return key in seeded ? { value: { value: seeded[key], version: 1 } } : { value: { value: undefined, version: 0 } }
  })

  for (const surface of ['desktop', 'terminal', 'vscode', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...BAND, surface })
    expect(await ui.find({ type: 'Button', key: 'sl-full' })).toBeDefined()
    await ui.unmount()
  }

  seeded.side = true
  for (const surface of ['desktop', 'terminal'] as const) {
    const ui = await $.ui.mount({ ...BAND, surface })
    expect(await ui.find({ type: 'Button', key: 'sl-dock' })).toBeDefined()
    expect(await ui.find({ type: 'Button', key: 'gear' })).toBeDefined()
    await ui.unmount()
  }

  // settings open while docked to the side: the panel shows in the band, not the one-row strip
  seeded.menuOpen = true
  for (const surface of ['desktop', 'terminal'] as const) {
    const ui = await $.ui.mount({ ...BAND, surface })
    expect(await ui.find({ type: 'Button', key: 'sl-swear-clean' })).toBeDefined()
    expect(await ui.find({ type: 'Button', key: 'sl-dock' })).toBeUndefined()
    await ui.unmount()
  }

  seeded.side = false
  for (const surface of ['desktop', 'terminal'] as const) {
    const ui = await $.ui.mount({ ...BAND, surface })
    expect(await ui.find({ type: 'Button', key: 'sl-swear-clean' })).toBeDefined()
    await ui.unmount()
  }
})

test('the side panel draws on every surface, with the log as its scrolling part', async ($, on) => {
  const seeded: Record<string, unknown> = { log: LOG, shown: 2, side: true }
  on('state.get', (_, e) => {
    const key = (e as { key?: string }).key ?? ''
    return key in seeded ? { value: { value: seeded[key], version: 1 } } : { value: { value: undefined, version: 0 } }
  })
  for (const surface of ['desktop', 'terminal', 'vscode', 'mobile'] as const) {
    const ui = await $.ui.mount({
      plugin: 'swarmlord-band', component: 'Pane', requestId: 'swarmlord-log', surface,
      props: { title: 'SWARMLORD', isFocused: false, bodyColumns: 60, placement: 'dock', scroll: { offset: 0, bodyRows: 30 }, view: {} },
    })
    expect(await ui.find({ type: 'Button', key: 'sl-pane-dock' })).toBeDefined()
    expect(await ui.find({ type: 'Button', key: 'sl-pane-gear' })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /MAKE IT LOOK INCREDIBLE/ })).toBeDefined()
    await ui.unmount()
  }
})

test('side panel: a long log is drawn whole, first line to newest, under the header', async ($, on) => {
  const long = Array.from({ length: 30 }, (_, i) => ({ tag: 'mumble', text: `line number ${i + 1} of the rant` }))
  const seeded: Record<string, unknown> = { log: long, shown: 30, side: true }
  on('state.get', (_, e) => {
    const key = (e as { key?: string }).key ?? ''
    return key in seeded ? { value: { value: seeded[key], version: 1 } } : { value: { value: undefined, version: 0 } }
  })
  for (const surface of ['desktop', 'terminal'] as const) {
    const ui = await $.ui.mount({
      plugin: 'swarmlord-band', component: 'Pane', requestId: 'swarmlord-log', surface,
      props: { title: 'SWARMLORD', isFocused: false, bodyColumns: 80, placement: 'dock', scroll: { offset: 0, bodyRows: 20 }, view: {} },
    })
    expect(await ui.find({ type: 'Text', text: /line number 1 of/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /line number 30 of/ })).toBeDefined()
    expect(await ui.find({ type: 'Button', key: 'sl-pane-dock' })).toBeDefined()
    await ui.unmount()
  }
})

test('the wheel scrolls the settings panel normally; with settings closed it steps the log', async ($, on) => {
  const seeded: Record<string, unknown> = { log: LOG, shown: 2, menuOpen: true }
  on('state.get', (_, e) => {
    const key = (e as { key?: string }).key ?? ''
    return key in seeded ? { value: { value: seeded[key], version: 1 } } : { value: { value: undefined, version: 0 } }
  })
  let moved = 0
  on('ui.scroll', () => { moved += 1; return {} }) // stands for the engine moving the band's window
  const tick = { component: 'AbovePrompt', requestId: 'band', offset: 1, by: 1, bodyRows: 10, contentRows: 30, origin: { kind: 'person' } } as const

  await $.ui.scroll(tick) // settings open: the band itself scrolls
  expect(moved).toBe(1)

  seeded.menuOpen = false // settings closed: the mod steps its log and the band stays put
  await $.ui.scroll(tick)
  expect(moved).toBe(1)
})

test('the new controls draw: sound card in settings, copy in the side panel', async ($, on) => {
  const seeded: Record<string, unknown> = { log: LOG, shown: 2, menuOpen: true }
  on('state.get', (_, e) => {
    const key = (e as { key?: string }).key ?? ''
    return key in seeded ? { value: { value: seeded[key], version: 1 } } : { value: { value: undefined, version: 0 } }
  })
  for (const surface of ['desktop', 'terminal'] as const) {
    const band = await $.ui.mount({ ...BAND, surface })
    expect(await band.find({ type: 'Button', key: 'sl-sound-on' })).toBeDefined()
    await band.unmount()
    const ui = await $.ui.mount({
      plugin: 'swarmlord-band', component: 'Pane', requestId: 'swarmlord-log', surface,
      props: { title: 'SWARMLORD', isFocused: false, bodyColumns: 60, placement: 'dock', scroll: { offset: 0, bodyRows: 30 }, view: {} },
    })
    expect(await ui.find({ type: 'Button', key: 'sl-pane-copy' })).toBeDefined()
    await ui.unmount()
  }
})

test('with settings open, his face changing does not redraw the settings panel', async ($, on) => {
  const seeded: Record<string, unknown> = { log: LOG, shown: 2, menuOpen: true }
  const reads: string[] = []
  on('state.get', (_, e) => {
    const key = (e as { key?: string }).key ?? ''
    reads.push(key)
    return key in seeded ? { value: { value: seeded[key], version: 1 } } : { value: { value: undefined, version: 0 } }
  })
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  expect(await ui.find({ type: 'Button', key: 'sl-swear-clean' })).toBeDefined()
  expect(reads).not.toContain('view') // not subscribed to his face, so his reactions leave the panel alone
  await ui.unmount()
})
