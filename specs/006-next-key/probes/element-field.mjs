// The six sentences proposed for field.md, each with a control that must come out the other way.
import { readFileSync, writeFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const form = (inside) => `<form action="/blank.html">${inside}<button>Add</button></form>`
const data = (page) => page.evaluate(() => [...new FormData(document.forms[0])].map(([k, v]) => `${k}=${v.name ?? v}`).join('&'))
const typeInto = async (page, text) => {
  await page.locator('#kg').click()
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.press('Backspace')
  if (text) await page.keyboard.type(text)
  await page.keyboard.press('Tab')
}
const state = (page) => page.$eval('#kg', (e) => ({ value: e.value, valid: e.checkValidity(), red: e.matches(':user-invalid, [aria-invalid=true]') }))

// ---- 1. the error nobody takes away, and the three repairs
const hint = '<small id="most">The pantry holds 20 kilograms at most.</small>'
const kg = (attrs) => form(`<label>Kilograms <input id="kg" name="kg" aria-describedby="most" ${attrs}></label>${hint}`)
const bound = `<script>{const k=document.getElementById('kg');const b=()=>{const n=k.value&&!k.validity.patternMismatch?Number(k.value.replace(',','.')):NaN;k.setCustomValidity(n>20?'At most 20 kg.':'')};k.addEventListener('input',b);b()}</script>`
const cases = {
  'as shipped': kg('type="number" value="25" aria-invalid="true"'),
  'control: mark removed on input': kg('type="number" value="25" aria-invalid="true" oninput="this.removeAttribute(\'aria-invalid\')"'),
  'delete aria-invalid only (a)': kg('type="number" value="25"'),
  'swap aria-invalid for max=20': kg('type="number" value="25" max="20"'),
  'max=20, valid start (b)': kg('type="number" value="5" max="20"'),
  'max=20 step=any (b)': kg('type="number" value="5" max="20" step="any"'),
  'text+pattern, no script (c)': kg('inputmode="decimal" value="5" pattern="[0-9]+([.,][0-9]{1,2})?"'),
  'text+pattern+bounds script (c)': kg('inputmode="decimal" value="5" pattern="[0-9]+([.,][0-9]{1,2})?"') + bound,
}
for (const locale of ['en-US', 'it-IT']) {
  await probe(`field 1 number ${locale}`, async ({ page, blank, see, expect }) => {
    for (const [name, html] of Object.entries(cases)) {
      const out = {}
      for (const typed of ['25', '5', '1,5', '1.5']) {
        await blank(html)
        await typeInto(page, typed)
        const s = await state(page)
        out[typed] = `${s.value || '(empty)'} ${s.valid ? 'sent' : 'refused'}${s.red ? ' red' : ''}`
      }
      see(name, out)
      if (name === 'as shipped') expect('shipped: 5 typed, mark stays', out['5'].endsWith('red'), true)
      if (name.startsWith('control')) expect('control: 5 typed, mark gone', out['5'].endsWith('red'), false)
      if (name.startsWith('swap')) expect('swap: 25 refused, 5 clean', [out['25'].includes('refused'), out['5']], [true, '5 sent'])
    }
  }, { locale })
}

await probe('field 1b shipped pages', async ({ page, base, see, expect }) => {
  for (const path of ['/dev/demo.html', '/examples/app/index.html']) {
    await page.goto(base + path)
    const f = page.locator('input[aria-describedby=most]')
    await f.evaluate((e) => { for (let at = e; at; at = at.parentElement) at.hidden = false }) // the form sits in a panel not on show
    await f.fill('5'); await f.press('Tab')
    see(path, await f.evaluate((e) => ({ ariaInvalid: e.getAttribute('aria-invalid'), sent: [...new FormData(e.form)].length, names: [...e.form.elements].filter((x) => x.name).length })))
    expect('mark stays', await f.getAttribute('aria-invalid'), 'true')
  }
  await page.goto(`${base}/dev/demo.html`)
})

// ---- 2 and 3. hint and label: name and description
const words = 'Write the weight of the fruit after cleaning, in kilograms, with at most two decimals, never more than twenty kilos.'
const named = {
  after: `<label>Kilograms <input id="x" aria-describedby="h"></label><small id="h">${words}</small>`,
  inside: `<label>Kilograms <input id="x"><small>${words}</small></label>`,
  'untied (control: no description)': `<label>Kilograms <input id="x"></label><small>${words}</small>`,
  wrap: '<label>Kilograms <input id="x"></label>',
  for: '<label for="x">Kilograms</label> <input id="x">',
  'select wrapped': '<label>Season <select id="x"><option>Autumn</option><option>Winter</option></select></label>',
  'select for': '<label for="x">Season</label> <select id="x"><option>Autumn</option><option>Winter</option></select>',
  'textarea wrapped with text': '<label>Notes <textarea id="x">Ripe in October.</textarea></label>',
}
await probe('field 2-3 names', async ({ page, engine, blank, see, expect, ax }) => {
  const cdp = engine === 'chromium' ? await page.context().newCDPSession(page) : null
  const read = async () => {
    if (!cdp) return ax('#x')
    const { root } = await cdp.send('DOM.getDocument')
    const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: '#x' })
    const { nodes: [n] } = await cdp.send('Accessibility.getPartialAXTree', { nodeId, fetchRelatives: false })
    return { role: n.role?.value, name: n.name?.value, description: n.description?.value ?? '', value: n.value?.value }
  }
  for (const css of [true, false]) {
    for (const [name, html] of Object.entries(named)) {
      if (!css && !name.startsWith('select')) continue
      await blank(html, { css })
      const got = await read()
      see(`${css ? '' : 'no kit css: '}${name}`, got)
      if (cdp && name.startsWith('untied')) expect('untied has no description', got.description, '')
      if (cdp && name === 'after') expect('tied has the description', got.description, words)
      if (css && ['wrap', 'for', 'select wrapped', 'select for'].includes(name)) {
        const box = await page.locator('label').boundingBox()
        await page.mouse.click(box.x + 8, box.y + 8)
        see('  click on the words focuses', await page.evaluate(() => document.activeElement.id === 'x'))
      }
    }
  }
})

// ---- 4. held
await probe('field 4 held', async ({ page, blank, see, expect }) => {
  for (const attr of ['readonly', 'disabled', 'aria-disabled="true"', '']) {
    for (const value of ['131,04', '']) {
      await blank(form(`<input id="a" name="a" aria-label="Before"><label>Amount <input id="x" name="amount" value="${value}" required ${attr} aria-describedby="why"></label><p id="why">Held while you answer.</p>`))
      await page.locator('#a').click(); await page.keyboard.press('Tab')
      const reached = await page.evaluate(() => document.activeElement.id === 'x')
      let selected = null
      if (reached) {
        await page.keyboard.press('ControlOrMeta+a')
        selected = await page.$eval('#x', (e) => e.value.slice(e.selectionStart, e.selectionEnd))
        await page.keyboard.press('ArrowRight'); await page.keyboard.type('9')
      }
      const got = { reached, selected, ...(await page.$eval('#x', (e) => ({ value: e.value, willValidate: e.willValidate, valid: e.checkValidity() }))), sent: await data(page) }
      see(`${attr || 'control: nothing'} value="${value}"`, got)
      if (attr.startsWith('aria') && value) expect('aria-disabled still takes typing and is sent', got.sent.includes('amount=131,049'), true)
      if (attr === 'readonly' && !value) expect('readonly empty required: not validated', got.valid, true)
      if (!attr && value) expect('control takes typing', got.value, '131,049')
    }
  }
  await blank(form('<label>Season <select id="x" name="s" readonly><option>Autumn</option><option>Winter</option></select></label>'))
  await page.locator('#x').selectOption('Winter')
  see('select readonly, after a choice', await data(page))
})

// ---- 5. a file
const file = '/private/tmp/insufferable-probe.ids'
writeFileSync(file, 'x')
const picker = (req = '') => form(`<input id="a" aria-label="Before"><button type="button" id="open">Open an IDS</button><input type="file" name="f" id="f" hidden ${req}> <output id="o" for="f"></output> <output id="t"></output><button type="reset">Reset</button>`) +
  `<script>open_=document.getElementById('open');open_.onclick=()=>f.click();f.onchange=()=>{o.value=f.files[0]?.name??'';t.textContent=o.value}</script>`
await probe('field 5 file', async ({ page, blank, see, expect, engine }) => {
  const tab = engine === 'webkit' ? 'Alt+Tab' : 'Tab' // WebKit on a Mac passes buttons and file fields by on a bare Tab
  await blank(picker())
  for (const key of ['Enter', 'Space']) {
    await page.locator('#a').click(); await page.keyboard.press(tab)
    const reached = await page.evaluate(() => document.activeElement.id)
    const chooser = page.waitForEvent('filechooser', { timeout: 3000 }).catch(() => null)
    await page.keyboard.press(key)
    const c = await chooser
    if (c) await c.setFiles(file)
    see(`${key}: Tab reached "${reached}", chooser opened`, !!c)
  }
  see('after choosing', { output: await page.textContent('#o'), sent: await data(page) })
  await page.getByRole('button', { name: 'Reset' }).click()
  const after = { output: await page.textContent('#o'), textContentOutput: await page.textContent('#t'), sent: await data(page) }
  see('after Reset (#t written by textContent is the control)', after)
  expect('output written by .value empties on reset', after.output, '')
  // the viewers' way: the field hidden inside its label
  await blank(form('<input id="a" aria-label="Before"><label>Open PDF <input type="file" hidden></label>'))
  await page.locator('#a').click(); await page.keyboard.press(tab)
  see('hidden field inside a label: Tab goes to', await page.evaluate(() => document.activeElement.textContent || document.activeElement.tagName))
  await blank(form('<input id="a" aria-label="Before"><label>Open PDF <input type="file"></label>'))
  await page.locator('#a').click(); await page.keyboard.press(tab)
  see('control, shown field inside a label: Tab goes to', await page.evaluate(() => document.activeElement.type))
  await blank(picker('required'))
  await page.getByRole('button', { name: 'Add' }).click()
  see('hidden required empty, pressing Add', { url: new URL(page.url()).search || '(not sent)', focus: await page.evaluate(() => document.activeElement.id || document.activeElement.tagName) })
})

// ---- 6. a date
await probe('field 6 date', async ({ page, blank, see, engine }) => {
  for (const attrs of ['', 'min="2026-09-01"']) {
    for (const year of ['20', '2026', '202611']) {
      await blank(form(`<label>Picked on <input type="date" id="x" name="d" ${attrs}></label>`))
      await page.locator('#x').focus()
      await page.keyboard.type('11'); await page.keyboard.type('12'); await page.keyboard.type(year)
      see(`${attrs || 'no min'}, year typed ${year}`, await page.$eval('#x', (e) => ({ value: e.value, valid: e.checkValidity() })))
    }
  }
}, { locale: 'en-US' })

// ---- the two lines of field.md, copied
await probe('field 0 the document example', async ({ page, blank, see, expect }) => {
  const md = readFileSync(new URL('../../../src/components/field.md', import.meta.url), 'utf8')
  await blank(form(md.match(/```html\n([\s\S]*?)```/)[1]))
  await page.locator('input').fill('a@x.it')
  see('sent', await data(page) || '(nothing)')
  expect('the example has no name, so nothing is sent', await data(page), '')
})
