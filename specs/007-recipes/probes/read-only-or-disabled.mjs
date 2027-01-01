// What a read-only field, a disabled one and plain text send, where Tab goes, and what the server's few lines make of it.
import { printed, probe, serve, settles } from './lib.mjs'
const { html: [page_, hidden, question, script], wrong: [mistake], js: [js] } = printed('read-only-or-disabled')
const save = new Function(`${js}; return save`)()

let body = ''
const server = await serve((asked) => {
  if (asked.method === 'POST') { body = asked.body; return '<!doctype html><title>Saved</title>Saved' }
  return asked.path === '/ask' ? `<!doctype html><title>ask</title>${question}` : page_
})

await probe('read-only or disabled', async ({ page, engine, expect, blank }) => {
  const sentBy = async (act) => {
    body = ''; await act()
    await settles(() => page.title(), 'Saved')
    return [...new URLSearchParams(body).keys()]
  }
  const value = (selector) => page.inputValue(selector)
  const active = () => page.evaluate(() => document.activeElement.id || document.activeElement.name || document.activeElement.tagName)

  await page.goto(server.at + '/batches/12')
  const stops = []
  for (let i = 0; i < 3; i++) { await page.keyboard.press('Tab'); stops.push(await active()) }
  // WebKit passes over a button unless Option is held
  expect('Tab reaches the read-only field and passes over the disabled one', stops.slice(0, 2), ['kg', 'jars'])
  await page.focus('#kg'); await page.keyboard.type('9'); await page.click('#set', { force: true }); await page.keyboard.type('9')
  expect('neither takes typing', [await value('#kg'), await value('#set')], ['1.5', ''])
  const looks = await page.evaluate(() => {
    const look = (input) => { const s = getComputedStyle(input); return [s.color, s.backgroundColor, s.borderTopColor, s.borderTopStyle] }
    return [look(document.getElementById('kg')), look(document.querySelector('[name=jars]'))]
  })
  expect('with no stylesheet the read-only field is drawn as any other', looks[0], looks[1])
  expect('it sends kg and jars', await sentBy(() => page.click('button')), ['kg', 'jars'])

  await blank(`<form action="/x" method="post"><input name="a" readonly required><input type="text" name="b" value="1"><button>Go</button></form>`, { css: false })
  await page.evaluate((at) => { document.querySelector('form').action = at }, server.at + '/x')
  expect('read-only, empty and required: the form goes all the same', await sentBy(() => page.click('button')), ['a', 'b'])

  await blank('<form><textarea readonly>Damson jam, 2 September</textarea><p>Other words</p></form>', { css: false })
  await page.focus('textarea'); await page.keyboard.press('ControlOrMeta+a')
  expect('Select all in a read-only textarea takes its text alone', await page.evaluate(() => { const t = document.querySelector('textarea'); return [t.selectionStart, t.selectionEnd === t.value.length, String(getSelection()).includes('Other')] }), [0, true, false])
  expect('with no name, nothing of it is sent', await page.evaluate(() => [...new FormData(document.querySelector('form'))].length), 0)

  await blank('<form><dl><dt>Batch</dt> <dd>12</dd></dl><output name="o">12</output></form>', { css: false })
  expect('text and output send nothing', await page.evaluate(() => [...new FormData(document.querySelector('form'))].length), 0)
  expect('output is a status to the tool', (await page.locator('body').ariaSnapshot()).includes('status: "12"'), true)
  if (engine === 'chromium') {
    const session = await page.context().newCDPSession(page)
    const { nodes } = await session.send('Accessibility.getFullAXTree')
    const status = nodes.find((node) => node.role?.value === 'status')
    expect('and in Chromium’s own tree, read out on change', status?.properties?.find((p) => p.name === 'live')?.value.value, 'polite')
  }

  await blank(`<form><select readonly aria-label="s"><option>a</option><option>b</option></select><input type="checkbox" readonly aria-label="c"><input type="radio" name="r" readonly aria-label="r"><input type="range" readonly aria-label="g" value="50"></form>`, { css: false })
  await page.selectOption('select', 'b'); await page.click('[aria-label=c]'); await page.click('[aria-label=r]')
  await page.focus('[type=range]'); await page.keyboard.press('ArrowRight')
  expect('readonly stops no select, checkbox, radio button or slider', await page.evaluate(() => { const [s, c, r, g] = document.querySelector('form').elements; return [s.value, c.checked, r.checked, g.value] }), ['b', true, true, '51'])

  await blank(`<form action="/x" method="post">${hidden}<button>Go</button></form>`, { css: false })
  expect('the locked choice goes in the hidden field', await page.evaluate(() => [...new FormData(document.querySelector('form'))]), [['jar', 'small']])

  await page.goto(server.at + '/ask')
  await page.focus('#weight')
  body = ''; await page.keyboard.press('Enter'); await settles(() => page.title(), 'Saved')
  expect('Enter in the held field answers No', [...new URLSearchParams(body)], [['kg', '15'], ['keep', 'no']])

  await blank(`<form>${script}<button type="reset">Reset</button></form>`, { css: false })
  const off = () => page.evaluate(() => document.getElementById('set').disabled)
  expect('no jelly: the setting point is off', await settles(off, true), true)
  await page.check('#jelly'); expect('a jelly: on', await off(), false)
  await page.uncheck('#jelly'); await page.check('#jelly'); await page.click('[type=reset]')
  expect('reset: off again', await settles(off, true), true)
  await page.goto(server.at + '/batches/12')
  await page.setContent(script.replace(/<script>[\s\S]*/, ''))
  expect('without the script the field stays open', await off(), false)

  // sending and Back need the server
  await blank('', { css: false })
  await page.route('**/jelly', (route) => route.fulfill({ contentType: 'text/html', body: `<!doctype html><title>jelly</title><form>${script}</form><a href="/batches/12">away</a>` }))
  await page.goto(server.at + '/jelly'); await page.check('#jelly'); await page.fill('#set', '104'); await page.click('a'); await page.goBack()
  const agrees = () => page.evaluate(() => [document.getElementById('jelly').checked, document.getElementById('set').disabled, document.getElementById('set').value])
  await page.waitForTimeout(300)
  expect('Back: the box is ticked again, the field is on, and the figure is there', await agrees(), [true, false, '104'])

  const q = (text) => new URLSearchParams(text)
  const batch = { kind: 'jam', printing: true, kg: '1.5', jars: '3', price: '4.50' }
  const held = (given, role = 'helper', from = batch) => { const got = save(q(given), from, role); return got.status === 303 ? [303, got.batch.kg, got.batch.jars, got.batch.price, got.batch.set ?? ''] : [got.status] }
  expect('as held: the rest is taken', held('kg=1.5&jars=5'), [303, '1.5', '5', '4.50', ''])
  expect('a locked value, changed: 422', held('kg=9&jars=5'), [422])
  expect('a price from a helper: 403', held('price=1'), [403])
  expect('from the keeper: taken', held('price=5', 'keeper'), [303, '1.5', '3', '5', ''])
  expect('nothing at all: nothing changes', held(''), [303, '1.5', '3', '4.50', ''])
  expect('a name never offered is ignored', save(q('owner=me'), batch, 'helper').batch.owner ?? 'none', 'none')
  expect('a setting point for a jam is dropped', held('set=104')[4], '')
  expect('and kept for a jelly', held('set=104', 'helper', { ...batch, kind: 'jelly' })[4], '104')
  expect('or when the box on the form says jelly', held('jelly=on&set=104')[4], '104')

  await blank(mistake, { css: false })
  await page.selectOption('select', 'Large')
  expect('the mistake: the person picks Large, and it is what would be sent', await page.evaluate(() => document.querySelector('select').value), 'Large')
  await blank(`<form>${mistake.replace('readonly', 'disabled')}</form>`, { css: false })
  expect('disabled instead: locked, and nothing sent', await page.evaluate(() => [document.querySelector('select').matches(':disabled'), [...new FormData(document.querySelector('form'))].length]), [true, 0])
})
server.close()
