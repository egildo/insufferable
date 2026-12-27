// A stranger's trial of recipes/refused-and-corrected.md, on the page beside this file.
import { readFileSync } from 'node:fs'
import { probe } from '../../probes/browser.mjs'

const here = '/specs/006-next-key/notes/recipes/refused-and-corrected-built.html'
const html = readFileSync(new URL('./refused-and-corrected-built.html', import.meta.url), 'utf8')
const kitted = html.replace('<style>', '<link rel="stylesheet" href="/dist/insufferable.css">\n<style>')
const bare = html.slice(0, html.indexOf("<!-- The recipe's second script"))
// The page as a server would send it back: the answers in the HTML, and its reason in the markup the recipe prints.
const sentBack = html
  .replace('<title>', '<title>Not saved: ')
  .replace(/<label>Name <input[^>]*><\/label>/, `<label>Name <input name="name" required value="Orchard row 3" autofocus aria-invalid="true" aria-describedby="name-hint name-why"></label>
<small id="name-hint">As on the label.</small>
<small id="name-why" class="why">That name is already in the notebook.</small>`)
  .replace('name="crates"', 'name="crates" value="5"')
  .replace('name="picked"', 'name="picked" value="2026-09-10"')
  .replace('name="cook"', 'name="cook" value="2026-09-12"')
  .replace('value="jam"', 'value="jam" checked')
// A guess: the recipe prints no server markup for radio buttons.
const sentBackRadios = sentBack.replace('<fieldset role="radiogroup">', '<fieldset role="radiogroup" aria-invalid="true" aria-describedby="how-why">')
  .replace('Jam</label>', 'Jam</label> <small id="how-why" class="why">The jam pan is lent out.</small>')

const state = (page) => page.evaluate(() => ({
  words: [...document.querySelectorAll('.why')].filter((n) => !n.hidden).map((n) => n.textContent),
  marked: [...document.querySelectorAll('[aria-invalid=true]')].map((e) => e.name || e.localName),
}))
// Where each shown reason sits against what it is about: under it, or on the same line.
const places = (page) => page.evaluate(() => [...document.querySelectorAll('.why:not([hidden])')].map((note) => {
  const q = document.querySelector(`#batch [aria-describedby~="${note.id}"]`)
  const last = q.matches('fieldset') ? q.querySelector('input[value=jam]') : q
  const a = last.getBoundingClientRect(), b = note.getBoundingClientRect()
  return `${q.name || q.localName}: ${b.top >= a.bottom - 1 ? 'under' : 'same line'}`
}))
const add = (page) => page.click('#batch button:not([type=reset])')
const crates = '#batch [name=crates]'

await probe('refused and corrected, built by a stranger', async ({ page, base, see, expect, engine }) => {
  let serve = html
  const posts = []
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url())
    if (url.pathname === '/batches') { posts.push(route.request().postData()); return route.fulfill({ contentType: 'text/html', body: sentBack }) }
    if (url.pathname === here) return route.fulfill({ contentType: 'text/html', body: serve })
    return route.continue()
  })
  const open = async (body) => { serve = body; await page.goto(base + here) }

  await open(bare); await add(page)
  expect('control, no second script: no words', (await state(page)).words, [])

  for (const [name, body] of [['no kit', html], ['kit', kitted]]) {
    await open(body); await add(page)
    see(`${name}: after Add on empty`, await state(page))
    see(`${name}: where the words are`, await places(page))
    see(`${name}: focus`, await page.evaluate(() => document.activeElement.name))
    await open(body); await page.fill(crates, '25'); await page.press(crates, 'Tab')
    see(`${name}: left wrong before Add, words / edge`, [(await state(page)).words, await page.$eval(crates, (e) => getComputedStyle(e).borderTopColor)])
  }

  await open(html); await add(page)
  const shown = () => page.$eval(crates, (e) => { const n = document.getElementById((e.getAttribute('aria-describedby')).split(' ').at(-1)); return n.textContent })
  for (const value of ['25', '1.5', '', '5', '9']) { await page.fill(crates, value); see(`crates "${value}"`, await shown()) }
  see('hint and reason ids', await page.getAttribute(crates, 'aria-describedby'))

  await page.fill('[name=picked]', '2026-09-20'); await page.fill('[name=cook]', '2026-09-10')
  see('crossed dates, before another Add', await state(page))
  await add(page)
  see('crossed dates, after Add', await state(page))
  await page.click('#batch [type=reset]'); await page.waitForTimeout(100)
  expect('Clear drops every reason', await state(page), { words: [], marked: [] })
  see('cook after Clear: value, custom message left on it', await page.$eval('[name=cook]', (e) => [e.value, e.validationMessage]))

  await open(html); await page.click('[role=search] button')
  see('empty search, another form on the page', await state(page))

  await open(html); await page.evaluate(() => document.getElementById('batch').checkValidity())
  see('the app only asks checkValidity()', (await state(page)).words.length)

  see('refuse() reachable from the app', await page.evaluate(() => typeof refuse))

  await open(html)
  await page.fill('#batch [name=name]', 'Orchard row 3'); await page.fill(crates, '5')
  await page.fill('[name=picked]', '2026-09-10'); await page.fill('[name=cook]', '2026-09-12'); await page.check('[value=jam]')
  await add(page); await page.waitForFunction(() => document.title.startsWith('Not saved'))
  expect('the form was sent once', posts.length, 1)
  see('server reply', await state(page)); see('server reply: where the words are', await places(page))
  see('server reply: focus', await page.evaluate(() => document.activeElement.name))
  await page.fill('#batch [name=name]', 'Orchard row 4'); expect('name changed', (await state(page)).words, [])
  await page.fill('#batch [name=name]', 'Orchard row 3'); expect('name typed again', (await state(page)).words.length, 1)
  await page.fill('#batch [name=name]', ''); see('refused name emptied', await state(page))
  await add(page); see('emptied, then Add', await state(page))
  await page.click('#batch [type=reset]'); await page.waitForTimeout(100)
  see('Clear on the server page', await state(page))

  await open(sentBackRadios)
  see('server refuses the radio group', await state(page))
  await page.check('[value=baked]'); see('other radio chosen', await state(page))
}, { viewport: { width: 800, height: 900 } })

await probe('second pass: typing, the first date, refuse() from an app', async ({ page, base, engine, see, expect }) => {
  let serve = html
  await page.route(`**${here}`, (route) => route.fulfill({ contentType: 'text/html', body: serve }))
  await page.goto(base + here); await add(page)
  await page.fill(crates, '25'); await page.focus(crates)
  await page.keyboard.press('ControlOrMeta+a')
  const seen = []
  for (const key of '1.5') { await page.keyboard.type(key); seen.push([await page.$eval(crates, (e) => e.value), (await state(page)).words.find((w) => /crates|figures/.test(w)) ?? '']) }
  see('typing 1.5 over 25, value and words at each key', seen)
  await page.fill('[name=picked]', '2026-09-20'); await page.fill('[name=cook]', '2026-09-10')
  const dates = () => page.$eval('[name=cook]', (e) => e.getAttribute('aria-invalid'))
  expect('crossed', await dates(), 'true')
  await page.fill('[name=picked]', '2026-09-05'); expect('first date repaired', await dates(), null)
  // An app's own call, with the script opened up the least possible.
  serve = html.replace('const refuse = (', 'const refuse = window.refuse = (')
  await page.goto(base + here)
  await page.evaluate(() => refuse(document.querySelector('[value=baked]'), 'The oven is cold.'))
  see('refuse(radio, words): where the words went and what is marked', await page.evaluate(() => [document.querySelector('.why').parentElement.textContent.trim().replace(/\s+/g, ' '), document.querySelector('[aria-invalid]').type]))
  if (engine !== 'chromium') return
  for (const [name, body] of [['no-kit', html], ['kit', kitted]]) {
    serve = body; await page.goto(base + here); await add(page)
    await page.screenshot({ path: `${process.env.TMPDIR ?? '/tmp/'}insufferable-rc/${name}.png`, fullPage: true })
  }
}, { viewport: { width: 800, height: 900 } })
