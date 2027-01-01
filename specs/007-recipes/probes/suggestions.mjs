// A datalist in the browser's own hands, a select, a strict list, and what the server does with a word.
import { printed, probe, serve, settles } from './lib.mjs'
const { html: [form, select, several, strict, ask], wrong: [mistake], js: [js] } = printed('suggestions')
const [judge, lines, each] = new Function(`${js}; return [judge, lines, each]`)()

const title = (t, body) => `<!doctype html><html lang="en"><meta charset="utf-8"><title>${t}</title>${body}`
const stock = ['Champion', 'Vranja', 'Pèsca']
let sent
const server = await serve(({ method, body }) => {
  if (method === 'GET') return form
  sent = new URLSearchParams(body)
  const verdict = judge(sent, stock)
  return verdict.ask ? { status: 422, body: title('Ask', ask) } : title(verdict.save ? `Saved ${verdict.save}` : 'Refused', '')
})
const judged = (query) => judge(new URLSearchParams(query), stock)

await probe('suggestions', async ({ page, engine, expect, blank }) => {
  const value = (s = 'input') => page.inputValue(s)
  const heading = () => page.title()
  const press = async (...keys) => { for (const key of keys) { await page.keyboard.press(key); await page.waitForTimeout(250) } }
  const type = async (words) => {
    await page.goto(server.at); server.log.length = 0
    await page.evaluate(() => { window.told = []; for (const t of ['input', 'change']) document.querySelector('input').addEventListener(t, (e) => { if (!e.inputType || e.inputType === 'insertReplacementText') told.push(t) }) })
    await page.click('input'); await page.keyboard.type(words); await page.waitForTimeout(400)
    await page.evaluate(() => { told = [] })
  }
  const posted = async () => { await page.waitForTimeout(300); return server.log.filter((l) => l.startsWith('POST')).length }

  // any word
  await type('Medlar'); await press('Tab')
  expect('a new word, and leaving: the word stays, nothing sent', [await value(), await posted()], ['Medlar', 0])
  await page.click('button'); expect('  Add sends it', await settles(heading, 'Saved Medlar'), 'Saved Medlar')

  // the browser's own list
  if (engine !== 'chromium') {
    const firefox = engine === 'firefox'
    await type('ja'); await press('ArrowDown', 'Enter')
    expect('“ja” offers Vranja; Down, Enter takes it and sends nothing', [await value(), await posted()], ['Vranja', 0])
    expect('  events on choosing', await page.evaluate(() => told), firefox ? ['input'] : ['input', 'change'])
    await press('Tab'); expect('  change after leaving, once', await page.evaluate(() => told), ['input', 'change'])
    await type('esca'); await press('ArrowDown', 'Enter')
    expect('“esca” does not find Pèsca: Enter sends what was typed', [await posted(), sent?.get('variety')], [1, 'esca'])
    await blank(strict, { css: false })
    await page.click('#grower'); await page.keyboard.type('Ner'); await page.waitForTimeout(400); await press('ArrowDown', 'Enter')
    expect('the middle of a name is found, and the choice is accepted', await page.evaluate(() => { const i = document.getElementById('grower'); return [i.value, i.validity.valid] }), ['F.lli Neri (Alba)', true])
    await type('Champion'); await press('Enter')
    expect('Enter on a word typed in full', await posted(), firefox ? 1 : 0)
    if (!firefox) { await press('Enter'); expect('  the next one sends', await posted(), 1) }
    await type('ch'); await press('ArrowDown', 'Tab')
    expect('Down, Tab', await value(), firefox ? 'Champion' : 'ch')
    await blank(`<dialog>${form}</dialog>`, { css: false })
    const open = () => page.evaluate(() => document.querySelector('dialog').open)
    await page.evaluate(() => document.querySelector('dialog').showModal())
    await page.click('input'); await page.keyboard.type('ch'); await page.waitForTimeout(400)
    await press('ArrowDown', 'Escape')
    expect('in a dialog, the first Escape', await open(), firefox)
    if (firefox) { await press('Escape'); expect('  the second closes it', await open(), false) }
    expect('  the word stays', await value(), 'ch')
    await blank(mistake, { css: false })
    await page.click('input'); await page.keyboard.type('Cha'); await page.waitForTimeout(400); await press('ArrowDown', 'Enter')
    expect('the mistake: the field holds the number', await value(), '17')
  }

  // select and several
  await blank(`<form>${select}<button>A</button></form>`, { css: false })
  expect('the select is refused until one is chosen', await page.evaluate(() => { const f = document.querySelector('form'); const first = f.checkValidity(); f.variety.value = 'Vranja'; return [first, f.checkValidity()] }), [false, true])
  await blank(`<form>${several}</form>`, { css: false })
  await page.fill('textarea', ' Vranja \n\nMedlar'); await page.fill('input >> nth=0', 'Vranja'); await page.fill('input >> nth=1', 'Medlar')
  expect('several: lines, and fields under one name', await page.evaluate(() => { const d = new FormData(document.querySelector('form')); return [d.get('varieties'), d.getAll('variety')] }).then(([text, all]) => [lines(text), all]), [['Vranja', 'Medlar'], ['Vranja', 'Medlar']])

  // the strict list
  await blank(strict.replace(/<script>[\s\S]*<\/script>/, ''), { css: false })
  await page.fill('#grower', 'Quince')
  expect('strict without its script: any word would be sent', await page.evaluate(() => document.querySelector('form').checkValidity()), true)
  await blank(strict.replace('<button>Save</button>', '<button>Save</button><button type="reset">Reset</button>'), { css: false })
  const valid = () => page.evaluate(() => document.getElementById('grower').validity.valid)
  for (const [word, want] of [['monti', false], ['Quince', false], ['Monti', true]]) { await page.fill('#grower', word); expect(`strict: ${word}`, await valid(), want) }
  await page.fill('#grower', 'Quince'); await page.click('text=Save'); await page.waitForTimeout(200)
  expect('  refused, and the word stays', [await value('#grower'), page.url().endsWith('blank.html')], ['Quince', true])
  await page.click('[type=reset]'); await page.waitForTimeout(100); await page.fill('#grower', '')
  await page.fill('#grower', 'Quince'); await page.click('[type=reset]')
  expect('  reset takes the refusal with the word', await settles(() => page.evaluate(() => document.getElementById('grower').validity.customError), false), false)

  // the server
  expect('nothing, spaces, too long', [judged(''), judged('variety=++'), judged(`variety=${'a'.repeat(41)}`)].map((v) => 'refuse' in v), [true, true, true])
  expect('listed, new', [judged('variety=Champion'), judged('variety=Medlar')], [{ save: 'Champion' }, { save: 'Medlar' }])
  expect('spelt another way', [judged('variety=+champion+'), judged('variety=Pesca'), judged('variety=Pe%CC%80sca')], [{ ask: 'champion', like: 'Champion' }, { ask: 'Pesca', like: 'Pèsca' }, { save: 'Pèsca' }])
  expect('several words, each judged, and a kept one saved', each(new URLSearchParams('variety=Medlar&variety=&variety=champion&variety=pesca&keep=pesca&varieties=Vranja%0Achampion'), stock), [{ save: 'Medlar' }, { ask: 'champion', like: 'Champion' }, { save: 'pesca' }, { save: 'Vranja' }, { ask: 'champion', like: 'Champion' }])
  expect('“ø” and “ł” do not split, so nothing is asked', ['Lodz', 'Soren'].map((word) => judge(new URLSearchParams({ variety: word }), ['Łodz', 'Søren'])), [{ save: 'Lodz' }, { save: 'Soren' }])
  for (const [button, want] of [['Use', 'Saved Pèsca'], ['Keep', 'Saved pesca']]) {
    await type('pesca'); await press('Tab'); await page.click('button'); await settles(heading, 'Ask')
    await page.click(`button:has-text("${button}")`)
    expect(`asked, then “${button}”`, await settles(heading, want), want)
  }
})
server.close()
