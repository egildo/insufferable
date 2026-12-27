// Breaks of recipes/put-me-back.md, on the recipe's own markup, read out of the file.
// Each case has a control that must come out the other way.
// An `expect` states what happens now. A line that begins `limit` is a break that still works, and the recipe warns of it.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const md = readFileSync(new URL('../recipes/put-me-back.md', import.meta.url), 'utf8')
const doc = md.match(/```html\n([\s\S]*?)```/)[1]
const openersJs = md.match(/```js\n(const openers[\s\S]*?)```/)[1]

await probe('put me back: breaks', async ({ page, expect, see, blank }) => {
  let status = 200, wait = 400, posts = []
  await page.route(/\/(batches|labels)$/, async (route) => {
    posts.push(route.request().postData())
    await new Promise((done) => setTimeout(done, wait))
    await route.fulfill({ status, body: 'ok' })
  })
  const load = async (change = (html) => html) => { status = 200; wait = 400; posts = []; await blank(change(doc), { css: false }) }
  const at = () => page.evaluate(() => {
    const e = document.activeElement
    return e === document.body ? 'body' : e.getAttribute('aria-label') ?? e.id ?? e.tagName
  })
  const settle = () => page.waitForTimeout(wait + 400)
  const enterOn = async (name) => { await page.getByRole('button', { name, exact: true }).focus(); await page.keyboard.press('Enter') }
  const confirm = async () => { await page.locator('#ask button[value=delete]').focus(); await page.keyboard.press('Enter') }

  // Control
  await load()
  await enterOn('Delete Medlar'); await confirm(); await settle()
  expect('control: confirm Medlar lands on Sloe', await at(), 'Delete Sloe')

  // 1. Second press while the server is slow
  for (const [label, last] of [['cancel', 'Escape'], ['confirm', 'confirm']]) {
    await load(); wait = 1500
    await enterOn('Delete Medlar'); await confirm()
    await page.waitForTimeout(100)
    see('during wait, focus', await at())
    await page.keyboard.press('Enter') // "did it take?"
    await settle()
    see('row gone while the dialog is open', await page.evaluate(() => ({ medlar: !!document.getElementById('medlar'), open: ask.open, title: document.getElementById('ask-title').textContent })))
    if (last === 'Escape') await page.keyboard.press('Escape')
    else await confirm()
    await settle()
    expect(`slow server, Enter again, then ${label}: focus is not lost`, (await at()) !== 'body', true)
    see('requests', posts)
  }

  // 2. The next row's Delete is disabled (a locked batch)
  await load((html) => html.replace('name="remove" value="sloe"', 'disabled name="remove" value="sloe"'))
  await enterOn('Delete Medlar'); await confirm(); await settle()
  expect('next button disabled: focus is not lost', (await at()) !== 'body', true)
  await load((html) => html.replace('name="remove" value="sloe"', 'aria-disabled="true" name="remove" value="sloe"'))
  await enterOn('Delete Medlar'); await confirm(); await settle()
  expect('control: aria-disabled next button takes focus', await at(), 'Delete Sloe')

  // 3. A group heading row, and a second tbody
  await load((html) => html.replace('<tr id="sloe">', '<tr><th colspan="3" scope="colgroup">Fruit of the hedge</th></tr><tr id="sloe">'))
  await enterOn('Delete Medlar'); await confirm(); await settle()
  expect('group row after Medlar: lands on Sloe', await at(), 'Delete Sloe')
  await load((html) => html.replace('<tr id="sloe">', '</tbody><tbody><tr id="sloe">'))
  await enterOn('Delete Medlar'); await confirm(); await settle()
  expect('second tbody after Medlar: lands on Sloe', await at(), 'Delete Sloe')

  // 4. A label the server refuses
  await load(); status = 500
  await enterOn('Remove windfall'); await settle()
  expect('refused label is still on the page', await page.getByRole('button', { name: 'Remove windfall' }).count(), 1)
  see('status text', await page.locator('#said').textContent())

  // 5. A textarea added to the page, Enter held for blank lines
  await load((html) => html.replace('<h2>Labels</h2>', '<textarea id="notes"></textarea><h2>Labels</h2>'))
  await page.locator('#notes').focus()
  for (let i = 0; i < 4; i++) await page.keyboard.down('Enter')
  await page.keyboard.up('Enter')
  expect('held Enter in a textarea gives 4 lines', (await page.locator('#notes').inputValue()).length, 4)

  // 6. Held Space, held Enter on a label
  await load()
  await page.getByRole('button', { name: 'Remove for jelly' }).focus()
  for (let i = 0; i < 4; i++) await page.keyboard.down('Space')
  await page.keyboard.up('Space'); await settle()
  expect('held Space removes one label', await page.locator('#labels li').count(), 2)
  await load()
  await page.getByRole('button', { name: 'Remove for jelly' }).focus()
  for (let i = 0; i < 4; i++) await page.keyboard.down('Enter')
  await page.keyboard.up('Enter'); await settle()
  expect('control: held Enter removes one label', await page.locator('#labels li').count(), 2)

  // 7. Long name, and right to left
  await load((html) => `<div dir="rtl">${html.replaceAll('Medlar', 'Medlar "late frost" \\ second boiling, the one from the north wall')}</div>`)
  await page.locator('#medlar button').focus(); await page.keyboard.press('Enter'); await confirm(); await settle()
  expect('long quoted name, rtl: lands on Sloe', await at(), 'Delete Sloe')

  // 8. One menu shared by all rows, with the recipe's `openers` lines
  const shared = (buttons) => `<ul>${buttons}</ul><div id="m" popover><button commandfor="d" command="show-modal">Delete</button></div>
    <dialog id="d"><form method="dialog"><button>Cancel</button></form></dialog><script>${openersJs}</script>`
  const row = (name) => `<li><button commandfor="m" command="toggle-popover" aria-label="Actions for ${name}">…</button></li>`
  for (const [label, names] of [['shared menu', ['Quince', 'Medlar', 'Sloe']], ['control: one row, own menu', ['Sloe']]]) {
    await blank(shared(names.map(row).join('')), { css: false })
    await enterOn('Actions for Sloe')
    await page.locator('#m button').focus(); await page.keyboard.press('Enter')
    await page.keyboard.press('Escape'); await page.waitForTimeout(100)
    expect(`${label}: returns to Sloe's button`, await at(), 'Actions for Sloe')
  }
})
