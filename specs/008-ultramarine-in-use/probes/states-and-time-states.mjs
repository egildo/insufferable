// The states of Phase 5, each as a crop in both schemes at 1x and 3x.
//   SLOTS=4 node specs/008-ultramarine-in-use/probes/states-and-time-states.mjs <folder> [dpr] [scheme] [name…]
import { mkdirSync, readFileSync } from 'node:fs'
import { probe } from '../../006-next-key/probes/browser.mjs'

const [folder, dpr = '1', scheme = 'light', ...names] = process.argv.slice(2)
mkdirSync(folder, { recursive: true })
const engine = process.env.ENGINE ?? 'chromium'
const css = process.env.CSS ? readFileSync(process.env.CSS, 'utf8') : ''

// A row of controls written for the purpose, with the kit's sheet alone, on the page's own ground.
const sheet = (body, head = '') => `<meta name="color-scheme" content="light dark"><style>.r{display:flex;gap:12px;align-items:center;padding:16px;inline-size:max-content}</style>${head}<div class="r" id="x">${body}</div>`
const icons = '<script type="module" src="/dist/components/icon.js"></script>'
const buttons = '<button>Outlined</button><button class="solid">Save</button><button class="plain">Plain</button><button aria-pressed="true">Pressed</button>'

const pointer = (n, down) => ({
  name: `pointer-${down ? 'held' : 'over'}-${n}`, html: sheet(buttons),
  run: async (page) => { const b = await page.locator('#x button').nth(n).boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); if (down) await page.mouse.down() },
})

export const states = [
  { name: 'buttons-rest', html: sheet(buttons) },
  ...[0, 1, 2, 3].flatMap((n) => [pointer(n, false), pointer(n, true)]),
  { name: 'busy', html: sheet('<button aria-busy="true">Save</button><button class="solid" aria-busy="true">Save</button><button class="plain" aria-busy="true">Save</button><button aria-pressed="true" aria-busy="true">Save</button><button class="solid" aria-busy="true" aria-disabled="true">Save</button>') },
  { name: 'disabled', html: sheet('<button>Rest</button><button disabled>disabled</button><button aria-disabled="true">aria-disabled</button><button class="solid" disabled>solid</button><button class="solid" aria-disabled="true">solid aria</button><button class="plain" disabled>plain</button><button class="plain" aria-disabled="true">plain aria</button><button aria-pressed="true" disabled>pressed</button>') },
  { name: 'pressed-focus', html: sheet(buttons + '<button class="plain" aria-pressed="true" aria-label="Help"><insufferable-icon name="help-circle"></insufferable-icon></button>', icons),
    run: async (page) => { for (let i = 0; i < 4; i++) await page.keyboard.press('Tab') } },
  { name: 'field-refused', html: sheet('<div style="inline-size:240px"><label>Email <input type="email" value="egildo@" aria-invalid="true" aria-describedby="h"></label><small id="h">Used only for the receipt.</small><p></p><label>Email <input type="email" value="egildo@example.com" aria-describedby="h2"></label><small id="h2">Used only for the receipt.</small></div>') },
  { name: 'field-refused-focus', html: sheet('<div style="inline-size:240px"><label>Email <input type="email" value="egildo@" aria-invalid="true" aria-describedby="h"></label><small id="h">Write the whole address.</small></div>'), run: (page) => page.keyboard.press('Tab') },
  { name: 'table-checked', path: '/dev/table.html', target: 'insufferable-table >> nth=0' },
  { name: 'table-checked-focus', path: '/dev/table.html', target: 'insufferable-table >> nth=0', run: async (page) => { await page.locator('insufferable-table').first().locator('tbody input').nth(0).focus(); await page.keyboard.press('Tab') } },
  { name: 'tree-unfocused', path: '/dev/tree.html', target: 'insufferable-tree >> nth=0' },
  { name: 'tree-focused', path: '/dev/tree.html', target: 'insufferable-tree >> nth=0', run: async (page) => { await page.locator('insufferable-tree').first().locator('[aria-selected=true]').focus(); await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowUp') } },
  { name: 'tree-focused-away', path: '/dev/tree.html', target: 'insufferable-tree >> nth=0', run: async (page) => { await page.locator('insufferable-tree').first().locator('[aria-selected=true]').focus(); await page.keyboard.press('ArrowDown') } },
  { name: 'calendar-today', path: '/dev/calendar.html', target: '#main', run: (page) => page.evaluate(() => { main.setAttribute('value', '2027-01-14'); main.setAttribute('month', '2027-01') }) },
  { name: 'calendar-today-chosen', path: '/dev/calendar.html', target: '#main', run: (page) => page.evaluate(() => { main.setAttribute('value', '2027-01-01'); main.setAttribute('month', '2027-01') }) },
  { name: 'calendar-today-chosen-focus', path: '/dev/calendar.html', target: '#main', run: async (page) => {
    await page.evaluate(() => { main.setAttribute('value', '2027-01-01'); main.setAttribute('month', '2027-01') })
    await page.locator('#main [aria-selected=true] button').focus(); await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowLeft') } },
]

const wanted = states.filter(({ name }) => !names.length || names.some((s) => name.startsWith(s)))
await probe(`states ${scheme} ${dpr}x`, async ({ page, base, blank, see }) => {
  for (const s of wanted) {
    await page.mouse.up(); await page.mouse.move(0, 0)
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' })
    if (s.html) await blank(s.html); else await page.goto(base + s.path)
    await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(200)
    if (css) await page.addStyleTag({ content: css })
    const target = page.locator(s.target ?? '#x')
    await target.scrollIntoViewIfNeeded()
    await s.run?.(page); await page.waitForTimeout(300)
    const b = await target.boundingBox()
    await page.screenshot({ path: `${folder}/${s.name}-${scheme}-${dpr}x.png`, clip: { x: Math.max(0, b.x - 6), y: Math.max(0, b.y - 6), width: b.width + 12, height: b.height + 12 } })
    see(s.name, 'taken')
  }
}, { engines: [engine], deviceScaleFactor: +dpr, viewport: { width: 1000, height: 800 }, timezoneId: 'Europe/Rome' })
