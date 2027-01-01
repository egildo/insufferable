// Two people and one batch: the printed form, the printed page that comes back, the script and the server function.
import { printed, probe, serve, settles } from './lib.mjs'
const { html: [first, conflict, script, long], wrong: [mistake], js: [js] } = printed('changed-by-somebody-else')
const merge = new Function(`${js}; return merge`)()

// The server: the printed function, drawing its answers with the printed pages.
let record, mode = '', delay = 0, code = '', last = ''
const reset = () => { record = { version: 3, by: 'ada', sugar: '600', shelf: 'Top' }; mode = ''; delay = 0 }
const mira = (values) => { Object.assign(record, values); record.version++; record.by = 'mira' }
const editPage = () => first.replace('value="3"', `value="${record.version}"`).replaceAll('value="600"', `value="${record.sugar}"`).replaceAll('value="Top"', `value="${record.shelf}"`) + code
let strip = false
const server = await serve(async ({ method, path, body, request }) => {
  if (path === '/away') return '<p>Away'
  if (method === 'GET') return strip ? editPage().replace(' autocomplete="off"', '') : editPage()
  if (mode === 'drop') { request.socket.destroy(); return '' }
  if (mode === 'error') return { status: 500, body: '<h1>Error</h1>' }
  if (mode === 'refuse') return { status: 422, body: editPage().replace('<h1>', '<h1 id="refused">Not saved: ') }
  last = body
  await new Promise((done) => setTimeout(done, delay))
  const answer = merge(record, new URLSearchParams(body))
  if (answer.write) { Object.assign(record, answer.write); record.version++ }
  return answer.status === 303 ? { status: 303, headers: { location: '/batches/1' } } : { status: 409, body: conflict.replace('name="version" value="4"', `name="version" value="${record.version}"`) }
})

await probe('changed by somebody else', async ({ page, engine, expect, blank }) => {
  const posts = () => server.log.filter((line) => line.startsWith('POST')).length
  const focus = () => page.evaluate(() => { const e = document.activeElement; return e.getAttribute('role') ?? e.tagName })
  const values = () => page.evaluate(() => [...new FormData(document.getElementById('batch'))].map(([n, v]) => `${n}=${v}`))
  const stored = () => [record.sugar, record.shelf, record.version]
  const open = async () => { reset(); await page.goto('about:blank'); await page.goto(server.at + '/batches/1'); server.log.length = 0 }
  const save = () => page.click('button')
  const title = () => page.title()
  const conflicted = async () => { mira({ sugar: '650', shelf: 'Middle' }); await page.fill('[name=sugar]', '610'); await save(); return settles(title, 'Not saved: Quince paste') }

  for (const chosen of ['610', '650']) {
    await open()
    await conflicted(); await page.waitForLoadState()
    expect('409 page: title, focus on the news', [await title(), await settles(focus, 'group')], ['Not saved: Quince paste', 'group'])
    expect('neither radio is chosen', await page.locator('input:checked').count(), 0)
    expect('the shelf is Mira\'s, and says so', await page.evaluate(() => { const i = document.querySelector('[name=shelf]'); return [i.value, document.getElementById(i.getAttribute('aria-describedby')).textContent] }), ['Middle', 'Mira moved it from Top.'])
    expect('nothing was written', stored(), ['650', 'Middle', 4])
    server.log.length = 0; await save(); await page.waitForTimeout(300)
    expect('with nothing chosen, Save sends nothing', posts(), 0)
    await page.check(`[type=radio][value="${chosen}"]`); await save(); await page.waitForLoadState()
    expect(`choose ${chosen} and save, no script`, await settles(stored, [chosen, 'Middle', chosen === '610' ? 5 : 4]), [chosen, 'Middle', chosen === '610' ? 5 : 4])
  }
  await open(); await conflicted(); await page.click('a'); await page.waitForLoadState()
  expect('the link leaves it as Mira saved it', [await settles(() => page.inputValue('[name=sugar]'), '650'), stored()], ['650', ['650', 'Middle', 4]])

  // With the script
  code = script
  await open()
  delay = 400; await page.fill('[name=sugar]', '610'); await page.focus('button'); await page.keyboard.press('Enter'); await page.keyboard.press('Enter')
  expect('while it waits, typed fields are read-only', await page.evaluate(() => [...document.querySelectorAll('#batch input:not([type=hidden])')].map((i) => i.readOnly)), [true, true])
  expect('saved, in the status', await settles(() => page.textContent('#said'), 'Saved.'), 'Saved.')
  expect('one post, and the new version in the form', [posts(), await values(), await focus()], [1, ['version=4', 'sugar-was=610', 'shelf-was=Top', 'sugar=610', 'shelf=Top'], 'BUTTON'])
  delay = 0

  await open(); await page.evaluate(() => { window.stayed = true }); await conflicted()
  expect('conflict by script: the form is replaced, the news has the focus', [await settles(focus, 'group'), await page.locator('[type=radio]').count(), await page.textContent('#said')], ['group', 2, ''])
  await page.check('[type=radio][value="610"]'); mira({ sugar: '660' }); await save()
  expect('changed again meanwhile: the news takes the focus again', [await settles(() => page.inputValue('[name=version]'), '5'), await settles(focus, 'group')], ['5', 'group'])
  record.sugar = '650'; record.version = 5
  await page.check('[type=radio][value="610"]'); await save()
  expect('choose and save, through the new form', [await settles(() => page.textContent('#said'), 'Saved.'), stored(), await page.locator('[type=radio]').count(), await page.evaluate(() => window.stayed)], ['Saved.', ['610', 'Middle', 6], 0, true])

  for (const how of ['drop', 'error']) {
    await open(); mode = how; await page.fill('[name=sugar]', '610'); await save()
    const alert = 'We could not tell whether this was saved. Save again: the same values twice do no harm.'
    expect(`${how}: we could not tell`, await settles(() => page.textContent('#batch [role=alert]'), alert), alert)
    expect('the fields can be typed in again', await page.locator('[name=sugar]').evaluate((i) => [i.readOnly, i.value]), [false, '610'])
    mode = ''; await save()
    expect('saved on the next press, and the alert has gone', [await settles(() => page.textContent('#said'), 'Saved.'), await page.locator('[role=alert]').count(), record.sugar], ['Saved.', 0, '610'])
  }

  await open(); mode = 'refuse'; await page.fill('[name=sugar]', '610'); await save(); await page.waitForTimeout(500)
  expect('422: the refused form is shown, with no "could not tell"', [await page.locator('[role=alert]').count(), await page.textContent('#said'), await page.inputValue('[name=sugar]')], [0, '', '600'])
  await open(); await conflicted(); await settles(focus, 'group'); delay = 500; await page.check('[type=radio][value="610"]'); await save(); await page.check('[type=radio][value="650"]')
  await settles(() => page.textContent('#said'), 'Saved.')
  expect('a radio changed while it waits is lost', [record.sugar, await page.inputValue('[name=sugar]')], ['610', '610'])
  code = ''; delay = 0

  // After a reload and after Back, as printed and with autocomplete="off" taken out
  for (const off of [true, false]) {
    for (const how of ['reload', 'back']) {
      strip = !off; await open(); await page.fill('[name=sugar]', '610')
      if (how === 'back') await page.goto(server.at + '/away')
      mira({ sugar: '650' })
      if (how === 'back') await page.goBack(); else await page.reload()
      await page.waitForTimeout(400)
      const got = await page.evaluate(() => [document.querySelector('[name=version]').value, document.querySelector('[name=sugar]').value])
      const stale = !off && engine === (how === 'reload' ? 'firefox' : 'webkit')
      if (off) expect(`${how}, as printed: old typing is not put back`, got[1] === '610', false)
      else expect(`${how}, without autocomplete="off": old typing beside the new version`, got[0] === '4' && got[1] === '610', stale)
    }
  }
  strip = false

  // The server's table
  const now = () => ({ version: 4, sugar: '650', shelf: 'Middle' })
  const sent = (o) => new URLSearchParams({ version: '3', 'sugar-was': '600', 'shelf-was': 'Top', sugar: '610', shelf: 'Top', ...o })
  expect('the stored version writes', merge(now(), sent({ version: '4' })).write, { sugar: '610', shelf: 'Top' })
  expect('an old version with the stored values: a save sent twice', merge(now(), sent({ sugar: '650', shelf: 'Middle' })), { status: 303 })
  expect('an old version: the page\'s case', merge(now(), sent({})), { status: 409, fields: { sugar: { choose: ['610', '650'] }, shelf: { value: 'Middle', before: 'Top' } } })
  expect('only you changed it: yours', merge({ version: 4, sugar: '600', shelf: 'Middle' }, sent({})).fields.sugar, { value: '610' })
  const bare = sent({}); bare.delete('version')
  expect('no version', merge(now(), bare).status, 409)
  reset(); mira({ sugar: '650' }); mira({ sugar: '660' })
  expect('changed again: the newest values', merge(record, sent({ version: '4' })).fields.sugar, { choose: ['610', '660'] })

  code = ''; await open(); await blank(`<form method="post" action="/x">${long}</form>`, { css: false })
  expect('the long text: theirs in view, yours to edit', await page.evaluate(() => [document.querySelector('textarea').value, document.querySelector('blockquote').textContent]), ['Stir until it sets.', 'Stir until it leaves the pan.'])
  await open(); await page.setContent(long.replace('<textarea', `<form method="post" action="${server.at}/batches/1"><textarea`) + '<button>Save</button>')
  await page.fill('textarea', 'one\ntwo'); await save(); await page.waitForTimeout(300)
  expect('a textarea sends its line ends as \\r\\n', last, 'method=one%0D%0Atwo')

  reset(); mira({ sugar: '650' })
  await page.setContent(mistake.replace('action="', `action="${server.at}`)); await save(); await page.waitForTimeout(300)
  expect('the mistake: no version sent', last, 'sugar=600')
})
server.close()
