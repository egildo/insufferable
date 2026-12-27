// Tries to break recipes/did-it-take.md, with its code as printed. The server is the recipe's table, played by a route.
// The breaks were found in the first version, rebuilt here as `first` by putting its lines back. Each runs on that version and on the recipe's own.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const recipe = readFileSync(new URL('../recipes/did-it-take.md', import.meta.url), 'utf8')
const [press] = [...recipe.matchAll(/```html\n([\s\S]*?)```/g)].map((m) => m[1])
const list = readFileSync(new URL('../recipes/what-i-asked-for.md', import.meta.url), 'utf8').match(/```html\n([\s\S]*?)```/)[1]
const swap = (code, from, to) => { if (!code.includes(from)) throw new Error(`no ${from}`); return code.replace(from, to) }

const swaps = (code, ...pairs) => pairs.reduce((c, [from, to]) => swap(c, from, to), code)
const first = {
  press: swaps(press,
    ["  form.addEventListener('input', () => { typed = true })\n", ''],
    ['let next //', 'let added //'],
    ['if (next && typed) [key.value, next] = [next, null]', ''],
    ["const to = button?.getAttribute('formaction') ?? form.getAttribute('action')", 'const to = form.action; if (added && String(new URLSearchParams(new FormData(form, button))) !== added.sent) [key.value, added] = [added.next, null]'],
    ['if (answer.ok) next = reply.key', 'if (answer.ok) added = { sent: String(body), next: reply.key }']),
  list: swaps(list, ['(await answer.text()).trim()', 'await answer.text()'], ['[list && picker, list]', '[picker, list]']),
}

for (const [version, press1, list1, now] of [['recipe', press, list, true], ['first version', first.press, first.list, false]]) await probe(`did it take, breaks, ${version}`, async ({ page, blank, engine, see, expect }) => {
  let batches, posts, lose, labels
  await page.route('**/{batches,drafts}', async (route) => {
    const request = route.request(), body = request.postData() ?? '', sent = new URLSearchParams(body)
    posts.push({ path: new URL(request.url()).pathname, type: (await request.allHeaders())['content-type'], body })
    const what = `${sent.get('fruit')}, ${sent.get('kilos')} kg`, known = batches.find((b) => b.key === sent.get('key'))
    const contents = now ? JSON.stringify([...sent].filter(([name]) => name !== 'key' && name !== 'do')) : body
    const json = (status, words, key) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify({ words, key }) })
    if (request.headers().accept !== 'application/json') { batches.push({ what }); return route.fulfill({ contentType: 'text/html', body: 'plain yes' }) }
    if (known && known.contents !== contents) return json(409, `Not added yet: ${what}. This form has already added ${known.what}. Press again to add this one too.`, `k-${posts.length + 1}`)
    if (!known) batches.push({ key: sent.get('key'), what, contents })
    if (sent.get('do') === 'label') labels.add(sent.get('key'))
    if (lose) { lose = false; return route.abort() }
    return json(200, known && now ? `Added once: ${what}. To add another like it, write it again.` : `Added: ${what}.`, `k-${posts.length + 1}`)
  })
  const open = async (code = press1) => { batches = []; posts = []; lose = false; labels = new Set(); await blank(code) }
  const fill = async (fruit = 'Quince', kilos = '9') => { await page.fill('[name=fruit]', fruit); await page.fill('[name=kilos]', kilos) }
  const said = () => page.textContent('#said')
  const rest = async () => { await page.waitForTimeout(250); await page.waitForFunction(() => !document.querySelector('[aria-busy]')) }
  const enter = async (selector) => { await page.focus(selector); await page.keyboard.press('Enter'); await rest() }
  const add = '[value=add]', label = '[value=label]'

  console.log(' 1. two equal batches, one after the other')
  await open(); await fill(); await enter(add)
  await fill('', ''); await fill(); await enter('[name=kilos]') // she empties the fields and writes the second crate
  expect('presses, batches, words', [posts.length, batches.length, await said()], [2, now ? 2 : 1, 'Added: Quince, 9 kg.'])
  await enter(add); expect('a third press, nothing written', [batches.length, await said()], now ? [2, 'Added once: Quince, 9 kg. To add another like it, write it again.'] : [1, 'Added: Quince, 9 kg.'])
  await fill('Quince', '8'); await enter(add); expect('other fields add', batches.length, now ? 3 : 2)

  console.log(' 2. the answer is lost, then the other button')
  await open(); await fill(); lose = true; await enter(add); await enter(label)
  expect('batches, labels', [batches.length, labels.size], now ? [1, 1] : [1, 0]); see('words', await said())
  await enter(label); expect('and pressed again', batches.length, now ? 1 : 2)

  console.log(' 3. a third submit button with its own address')
  await open(swap(press1, '<button type="button" id="last"', '<button name="do" value="draft" formaction="/drafts">Keep as a draft</button>\n  <button type="button" id="last"'))
  await fill(); await enter('[value=draft]'); expect('sent to', posts.map((p) => p.path), [now ? '/drafts' : '/batches'])

  console.log(' 4. a new field called action')
  await open(swap(press1, '<button name="do" value="add">', '<p><label>Action <input name="action" value="press"></label></p>\n  <button name="do" value="add">'))
  await fill(); await enter(add); expect('posts that reached /batches, words', [posts.length, (await said()).slice(0, 5)], now ? [1, 'Added'] : [0, 'We co'])

  console.log(' 5. a photograph: the recipe says how')
  const photo = swaps(press1, ['method="post"', 'method="post" enctype="multipart/form-data"'], ['<button name="do" value="add">', '<p><label>Photograph <input type="file" name="photo"></label></p>\n  <button name="do" value="add">'])
  for (const [how, code, want] of [['as printed', photo, false], ['the FormData itself', photo.replace('const body = new URLSearchParams(new FormData(form, button))', 'const body = new FormData(form, button)'), true]]) {
    if (!now && want) continue
    await open(code); await fill(); await page.setInputFiles('[name=photo]', { name: 'crate.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('PIXELS') }); await enter(add)
    see(`${how}: words`, await said())
    // WebKit under Playwright may not show a multipart body, so the type is judged and the picture recorded.
    expect(`${how}: type`, posts[0].type.split(';')[0], want ? 'multipart/form-data' : 'application/x-www-form-urlencoded'); see(`${how}: picture seen in the body`, posts[0].body.includes('PIXELS'))
  }

  console.log(' 6. a name written right to left: the recipe says how')
  // Pictures, not Range rects: WebKit's rects did not report the order it drew.
  const picture = async (html) => { await page.evaluate((h) => { document.querySelector('#said').innerHTML = h }, html); return (await page.locator('#said').screenshot()).toString('base64') }
  await open()
  const bare = await picture('Added: חבוש, 9 kg.'), bdi = await picture('Added: <bdi>חבוש</bdi>, 9 kg.')
  expect('bare, the 9 is drawn elsewhere', bare !== bdi, true)
  expect('with U+2068 and U+2069, as with bdi', await picture('Added: \u2068חבוש\u2069, 9 kg.') === bdi, true)

  console.log(' 7. a field filled by the app\'s script')
  if (now) for (const event of [false, true]) {
    await open(); await fill(); await enter(add)
    await page.evaluate((fire) => { const f = document.querySelector('[name=fruit]'); f.value = 'Medlar'; if (fire) f.dispatchEvent(new Event('input', { bubbles: true })) }, event)
    await enter(add); expect(event ? 'with an input event' : 'without', [batches.length, (await said()).slice(0, 9)], event ? [2, 'Added: Me'] : [1, 'Not added'])
  }

  console.log(' 8. tried, and it holds')
  await open(); await fill(); await page.focus(add); await page.keyboard.press('Enter'); await page.keyboard.press('Enter'); await rest()
  expect('Enter twice', batches.length, 1)
  const script = press1.match(/<script>([\s\S]*)<\/script>/)[1], bald = press1.replace(/<script>[\s\S]*<\/script>/, '')
  await open(press1 + press1.slice(press1.indexOf('<form'), press1.indexOf('</form>') + 7))
  const second = page.locator('form').nth(1); await second.locator('[name=fruit]').fill('Medlar'); await second.locator('[name=kilos]').fill('2'); await second.locator(add).press('Enter'); await page.waitForURL(/batches/)
  expect('a second copy the script never found posts plainly, once', batches.length, 1)
  await open(bald); await fill(); await page.addScriptTag({ content: script }); await enter(add); expect('typed before a late script, then pressed', [batches.length, await said()], [1, 'Added: Quince, 9 kg.'])

  console.log(' 9. the old answer, when "none" is a blank line')
  await page.route('**/picked/rows?*', (route) => route.fulfill({ contentType: 'text/html', body: '\n' }))
  await blank(list1); await page.locator('#find button').press('Enter'); await page.waitForTimeout(300)
  expect('the words', await page.textContent('#state'), now ? 'Ada has no batches yet.' : "Ada's batches, as of now.")
}, { viewport: { width: 800, height: 700 } })
