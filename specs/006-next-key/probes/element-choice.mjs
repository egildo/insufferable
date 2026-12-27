// The switch: when its value leaves the page, and whether on can be told from off in forced colours,
// as shipped and with each candidate override. SHOTS=<folder> keeps a picture of every variant.
import { probe } from './browser.mjs'

const sw = (id, more = '') => `<input type="checkbox" role="switch" id="${id}" ${more}>`

await probe('when: sent, reset, Back', async ({ page, blank, expect, see }) => {
  const sent = []
  page.on('request', (r) => { if (r.url().includes('/sent')) sent.push(new URL(r.url()).search) })
  await blank(`<form action="/sent"><label><input type="checkbox" name="box" id="box"> Remind me</label> <label>${sw('inside', 'name="inside"')} Remind me</label> <button type="reset" id="undo">Reset</button> <button id="save">Save</button></form>
    <label>${sw('outside', 'name="outside"')} Remind me</label> <a href="/dev/choice.html">away</a>`)
  const state = () => page.evaluate(() => [box.checked, inside.checked, outside.checked])
  const turn = async () => { for (const id of ['#box', '#inside', '#outside']) await page.click(id) }
  await turn()
  expect('requests before Save', sent.length, 0)
  expect('FormData before Save', await page.evaluate(() => [...new FormData(document.forms[0])].map((p) => p.join('='))), ['box=on', 'inside=on'])
  await page.click('#undo')
  expect('after Reset: box, switch in form, switch outside', await state(), [false, false, true])
  await page.click('#box'); await page.click('#inside')
  // Back, from a link, before any Save. Playwright rebuilds the page rather than keeping it whole.
  await page.evaluate(() => addEventListener('pageshow', () => {}))
  await page.click('a'); await page.waitForURL('**/choice.html'); await page.goBack(); await page.waitForTimeout(300)
  see('after Back: box, switch in form, switch outside', await state())
  await page.evaluate(() => { document.forms[0].reset(); outside.checked = false })
  await turn(); await page.click('#save'); await page.waitForTimeout(300)
  expect('what Save sends', sent, ['?box=on&inside=on'])
})

// The candidates, each only in forced colours.
const only = (css) => `<style>@media (forced-colors: active) { ${css} }</style>`
const on = 'input[type=checkbox][role=switch]'
const candidates = {
  shipped: '',
  'appearance-auto': only(`${on} { appearance: auto }`),
  'appearance-auto-unmirrored': only(`${on} { appearance: auto; scale: none }`),
  // A url() anywhere in background-image keeps the whole value, the gradient too.
  'url-kept': only(`${on} { background-image: radial-gradient(circle closest-side, currentColor 75%, transparent calc(75% + 1px)), url("data:,") }`),
  // A thick side of the border as the thumb; physical sides, so the kit's mirror still turns it round.
  'border-thumb': only(`${on} { border-left-width: 14px } ${on}:checked { border-left-width: 1px; border-right-width: 14px }`),
}
const ring = '<style>@layer ins.tokens, ins.base, ins.components, ins.forced; @layer ins.forced { @media (forced-colors: active) { :not(:focus-visible, :has(:focus-visible), :user-invalid, [aria-invalid=true]) { outline-style: none } } }</style>'

const row = (id, words, more = '') => `<p><label id="L${id}">${words === 'box' ? `<input type="checkbox" id="${id}" ${more}>` : sw(id, more)} ${words}</label></p>`
const sheet = [row('off', 'off'), row('on', 'on', 'checked'), row('doff', 'disabled off', 'disabled'), row('don', 'disabled on', 'checked disabled'), row('foc', 'focused'),
  `<div dir="rtl">${row('roff', 'right to left off')}${row('ron', 'right to left on', 'checked')}</div>`, row('plain', 'box'), row('dplain', 'box', 'disabled')].join('')

const measure = async (page) => {
  const clip = (id) => page.evaluate((i) => { const r = document.getElementById(i).getBoundingClientRect(); return { x: r.x - 5, y: r.y - 5, width: r.width + 10, height: r.height + 10 } }, id)
  const changed = async (id, act, undo) => {
    const at = await clip(id), before = await page.screenshot({ clip: at }); await page.evaluate(act); const after = await page.screenshot({ clip: at }); await page.evaluate(undo)
    return page.evaluate(async (two) => {
      const [p, q] = await Promise.all(two.map(async (s) => { const i = await createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob()), c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data }))
      let n = 0; for (let k = 0; k < p.length; k += 4) if (Math.abs(p[k] - q[k]) + Math.abs(p[k + 1] - q[k + 1]) + Math.abs(p[k + 2] - q[k + 2]) > 40) n++
      return n
    }, [before.toString('base64'), after.toString('base64')])
  }
  return {
    'on/off': await changed('off', 'off.checked = true', 'off.checked = false'),
    'disabled on/off': await changed('doff', 'doff.checked = true', 'doff.checked = false'),
    'rtl on/off': await changed('roff', 'roff.checked = true', 'roff.checked = false'),
    focus: await changed('foc', 'foc.focus({ focusVisible: true })', 'foc.blur()'),
    'native box': await changed('plain', 'plain.checked = true', 'plain.checked = false'),
    'disabled native box': await changed('dplain', 'dplain.checked = true', 'dplain.checked = false'),
  }
}
const geometry = (page) => page.evaluate(() => { const i = off.getBoundingClientRect(), l = Loff.getBoundingClientRect(); return [i.width, i.height, i.x - l.x, i.y - l.y, l.width] })

for (const forcedColors of ['none', 'active']) {
  await probe(`forced-colors: ${forcedColors}`, async ({ page, blank, engine, see, expect }) => {
    let shipped
    for (const [name, css] of Object.entries(candidates)) {
      if (forcedColors === 'none' && name !== 'shipped') continue
      for (const mended of forcedColors === 'none' ? [false] : [false, true]) {
        const tag = `${name}${mended ? ' + ring rule' : ''}`
        await blank(`${mended ? ring : ''}<style>body { padding: 16px } * { transition: none !important }</style>${css}${sheet}`)
        const got = await measure(page), geo = await geometry(page)
        shipped ??= geo
        see(`${tag}: pixels changed`, got)
        see(`${tag}: input w, h, x and y in label, label width`, geo)
        expect(`${tag}: the native box tells on from off`, got['native box'] > 0, true)
        expect(`${tag}: role`, (await page.locator('#off').ariaSnapshot()).startsWith('- switch'), true)
        if (forcedColors === 'none') expect('the switch tells on from off in ordinary colours', got['on/off'] > 0, true)
        else {
          if (name === 'shipped') expect(`${tag}: on and off give the same picture`, [got['on/off'], got['disabled on/off'], got['rtl on/off']], [0, 0, 0])
          else expect(`${tag}: on can be told from off`, got['on/off'] > 0 && got['disabled on/off'] > 0 && got['rtl on/off'] > 0, !(name === 'url-kept' && engine === 'firefox')) // Firefox drops the url() too
          see(`${tag}: background-image`, await page.$eval('#off', (e) => getComputedStyle(e).backgroundImage.slice(0, 40)))
        }
        if (process.env.SHOTS) { await page.focus('#foc'); await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Tab'); await page.screenshot({ path: `${process.env.SHOTS}/${forcedColors}-${engine}-${tag.replaceAll(' ', '')}.png`, clip: { x: 0, y: 0, width: 400, height: 420 } }) }
      }
    }
  }, { engines: forcedColors === 'none' ? ['chromium', 'firefox', 'webkit'] : ['chromium', 'firefox'], forcedColors, viewport: { width: 400, height: 460 }, deviceScaleFactor: 2 })
}

await probe('one glance each: aria-disabled, a mixed box after Reset', async ({ page, blank, expect }) => {
  await blank(`<form><label id="l"><input type="checkbox" id="a" aria-disabled="true"> Ripe</label> <label><input type="checkbox" id="m"> Some</label></form><label id="n"><input type="checkbox" id="b"> Ripe</label>`)
  const look = (i) => page.evaluate((i) => [getComputedStyle(document.getElementById(i)).color, getComputedStyle(document.getElementById(i).control).accentColor], i)
  const [a, b] = [await look('l'), await look('n')]
  expect('words grey, box as before', [a[0] !== b[0], a[1] === b[1]], [true, true])
  await page.click('#a', { force: true })
  expect('the aria-disabled box still turns', await page.$eval('#a', (e) => e.checked), true)
  expect('mixed after Reset', await page.evaluate(() => { m.indeterminate = true; document.forms[0].reset(); return m.indeterminate }), true)
})
