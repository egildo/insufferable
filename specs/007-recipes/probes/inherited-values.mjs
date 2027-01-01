// What an inherited value sends, how the box and the field move each other, and what the server's few lines store.
import { printed, probe, serve, settles } from './lib.mjs'
const { html: [page_, script], wrong: [mistake], js: [js] } = printed('inherited-values')
const [save, shown] = new Function(`${js}; return [save, shown]`)()

const full = page_ + script
let body = ''
const server = await serve(({ method, path, body: got }) => {
  if (method === 'POST') { body = got; return '<!doctype html><title>Saved</title>Saved' }
  return path === '/away' ? '<!doctype html><title>away</title>away' : path === '/plain' ? page_ : full
})

await probe('inherited values', async ({ page, expect, blank }) => {
  const state = () => page.evaluate(() => [document.querySelector('[name=own]').checked, document.getElementById('note').value])
  const send = async () => {
    body = ''; await page.click('button:not([type=reset])')
    await settles(() => page.title(), 'Saved')
    return new URLSearchParams(body)
  }
  const result = (sent, own = {}) => { const got = save(sent, own); return got.status === 303 ? got.own : got.status }
  const open = (path = '/') => page.goto('about:blank').then(() => page.goto(server.at + path))
  const general = 'Keep in the dark.'

  await open()
  expect('untouched: nothing set', result(await send()), {})
  await open()
  await page.fill('#months', '9'); await page.selectOption('#wax', 'no')
  expect('months and wax set', result(await send()), { months: '9', wax: 'no' })
  await open()
  expect('chosen back and emptied: removed', result(await send(), { months: '9', wax: 'no' }), {})

  await open()
  await page.fill('#note', 'Shake first.')
  expect('typing ticks the box', await state(), [true, 'Shake first.'])
  await page.click('[name=own]')
  expect('clearing it shows the inherited note', await state(), [false, general])
  expect('  and removes what was set', result(await send(), { note: 'Old' }), {})
  await open()
  await page.fill('#note', 'x'); await page.fill('#note', '')
  expect('emptied: the box stays ticked', await state(), [true, ''])
  expect('  and no note is stored', result(await send()), { note: '' })
  await open()
  await page.fill('#note', 'Shake first.'); await page.click('[type=reset]')
  expect('reset goes back to what was served', await state(), [false, general])
  await blank(`<form><input type="checkbox" name="own" value="ink" aria-label="own"><input type="color" name="ink" value="#000000"><input type="hidden" name="ink-else" value="#000000"></form>${script}`, { css: false })
  const ink = () => page.evaluate(() => { const f = document.querySelector('form').elements; return [f.own.checked, f.ink.value] })
  await page.evaluate(() => { const i = document.querySelector('[name=ink]'); i.value = '#ff0000'; i.dispatchEvent(new Event('input', { bubbles: true })) })
  expect('a colour takes the box too: ticked', await ink(), [true, '#ff0000'])
  await page.click('[name=own]')
  expect('  and cleared, the inherited one', await ink(), [false, '#000000'])

  await open()
  await page.fill('#note', 'Shake first.'); await page.goto(server.at + '/away'); await page.goBack()
  await page.waitForTimeout(300)
  expect('Back: the box and the note agree', await state(), [true, 'Shake first.'])
  await page.click('[name=own]')
  expect('and the box still gives the inherited one back', await state(), [false, general])

  await open('/plain')
  await page.fill('#note', 'Shake first.')
  expect('without script: typed and not ticked is refused', result(await send()), 422)
  await open('/plain')
  await page.check('[name=own]'); await page.fill('#note', 'Shake first.')
  expect('without script: ticked is stored', result(await send()), { note: 'Shake first.' })

  // a value set here, served as the page says
  const set = page_.replace('aria-label="Set the note', 'checked aria-label="Set the note').replace('id="note" name="note" value="Keep in the dark."', 'id="note" name="note" value="Shake first."').replace('name="note-was" value="Keep in the dark."', 'name="note-was" value="Shake first."')
  await blank(set + script, { css: false })
  await page.click('[name=own]'); await page.click('[type=reset]')
  expect('reset goes back to what was saved, the box included', await state(), [true, 'Shake first.'])
  const entries = () => page.evaluate(() => new URLSearchParams(new FormData(document.querySelector('form'))).toString())
  await page.click('[name=own]')
  expect('set here, then cleared: the inherited note is back and the setting goes', [await state(), result(new URLSearchParams(await entries()), { note: 'Shake first.' })], [[false, general], {}])
  await blank(set, { css: false })
  await page.click('[name=own]')
  expect('the same without script, twice over', [result(new URLSearchParams(await entries()), { note: 'Shake first.' }), result(new URLSearchParams(await entries()), {})], [{}, {}])

  const q = (text) => new URLSearchParams(text)
  expect('nothing arrives: nothing changes', result(q(''), { months: '9', note: '' }), { months: '9', note: '' })
  expect('a name never offered is ignored', result(q('own=price&price=1')), {})
  expect('no value of its own: follows', [shown({}, { months: '12' }).months, shown({}, { months: '18' }).months], ['12', '18'])
  expect('its own, though equal: stays', shown({ months: '12' }, { months: '18' }).months, '12')
  expect('an empty note is its own', shown({ note: '' }, { note: general }).note, '')
  expect('a NULL left in hides the inherited value', [shown({ note: null }, { note: general }).note, null ?? general], [null, general])
  expect('opened before the notebook changed, saved after: follows', result(q('months=&note=Old&note-else=Old&note-was=Old'), { note: 'Old' }), {})
  expect('a refused page that moved note-was would drop the note', result(q('note=Typed&note-else=Old&note-was=Typed')), {})

  await blank(`<form>${mistake}</form>`, { css: false })
  expect('the mistake: the inherited note goes as the batch’s own', await page.evaluate(() => [...new FormData(document.querySelector('form'))]), [['note', general]])
})
server.close()
