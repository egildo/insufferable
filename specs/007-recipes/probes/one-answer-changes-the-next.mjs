// What a grouped list and two steps send, how the script narrows a list without losing the choice, through Back and reset, and what the server's few lines accept.
import { keptAlive, printed, probe, serve, settles } from './lib.mjs'
const { html: [grouped, first, second, scripted], wrong: [mistake], js: [js] } = printed('one-answer-changes-the-next')
const accepts = new Function(`${js}; return accepts`)()

let body = ''
const saved = scripted.replace('<option>Autumn</option><option>Spring</option>', '<option>Autumn</option><option selected>Spring</option>').replace('<option data-in="Autumn Summer Winter">', '<option data-in="Autumn Summer Winter" selected>')
const server = await serve(({ method, path, query, body: got }) => {
  if (method === 'POST') { body = got; return '<!doctype html><title>Saved</title>Saved' }
  if (path === '/batches/new') return `<!doctype html><title>new</title>${query.has('season') ? second : first}`
  if (path === '/away') return '<!doctype html><title>away</title>away'
  return `<!doctype html><title>cooking</title>${path === '/saved' ? saved : scripted}`
})

await probe('one answer changes the next', async ({ page, engine, expect, blank }) => {
  const send = async () => {
    body = ''; await page.click('button')
    await settles(() => page.title(), 'Saved')
    return [...new URLSearchParams(body)]
  }
  const state = (on = page) => on.evaluate(() => { const f = document.querySelector('form').elements; return [f.season.value, f.variety.value, [...f.variety.options].map((o) => o.value).filter(Boolean).join(), document.getElementById('gone').textContent] })

  await blank(grouped.replace('action="/batches"', `action="${server.at}/batches"`), { css: false })
  await page.selectOption('select', 'Winter/Vranja')
  expect('one list sends the value, which holds both answers', await send(), [['batch', 'Winter/Vranja']])

  await page.goto(server.at + '/batches/new'); await page.selectOption('[name=season]', 'Winter'); await page.click('button')
  expect('the first step sends the season in the address', await settles(() => page.url().replace(server.at, ''), '/batches/new?season=Winter'), '/batches/new?season=Winter')
  await page.selectOption('[name=variety]', 'Belle')
  expect('the second step sends both', await send(), [['season', 'Winter'], ['variety', 'Belle']])

  const whole = 'Champion,Vranja,Pink Lady,Belle'
  await page.goto(server.at + '/')
  const autumn = ['Autumn', '', 'Champion,Vranja', '']
  expect('opened: narrowed to autumn', await settles(() => state(), autumn), autumn)
  await page.selectOption('[name=variety]', 'Vranja'); await page.selectOption('[name=season]', 'Spring')
  expect('not offered: emptied, and said', await state(), ['Spring', '', 'Pink Lady', 'No Vranja in spring. Choose another.'])
  expect('required stops Save', await page.evaluate(() => document.querySelector('form').checkValidity()), false)
  await page.selectOption('[name=season]', 'Summer')
  expect('and back again: the choice returns', await state(), ['Summer', 'Vranja', 'Vranja', ''])
  await page.selectOption('[name=season]', 'Spring'); await page.selectOption('[name=variety]', 'Pink Lady')
  expect('a new choice takes the words away', (await state())[3], '')

  const heard = await page.evaluate(() => {
    const { season, variety } = document.querySelector('form').elements
    let count = 0
    variety.addEventListener('input', () => count++)
    season.value = 'Winter'; season.dispatchEvent(new Event('change'))
    season.value = 'Spring'; season.dispatchEvent(new Event('change'))
    return count
  })
  expect('emptying the list sends no event', heard, 0)
  await page.selectOption('[name=variety]', 'Pink Lady')
  await page.goto(server.at + '/away'); await page.goBack()
  const back = ['Spring', 'Pink Lady', 'Pink Lady', '']
  expect('Back, built again: both answers, and the list narrowed', await settles(() => state(), back), back)
  await page.evaluate(() => document.querySelector('form').reset())
  expect('reset: as opened', await settles(() => state(), autumn), autumn)
  await page.selectOption('[name=variety]', 'Champion')
  expect('a pair is sent', await send(), [['season', 'Autumn'], ['variety', 'Champion']])

  await page.goto(server.at + '/saved')
  const disagrees = ['Spring', 'Vranja', 'Vranja,Pink Lady', '']
  expect('a saved pair that disagrees stays', await settles(() => state(), disagrees), disagrees)
  await page.selectOption('[name=season]', 'Autumn'); await page.selectOption('[name=season]', 'Spring')
  expect('  until the season changes: judged like any other', (await state()).slice(1), ['', 'Pink Lady', 'No Vranja in spring. Choose another.'])
  await page.goto(server.at + '/away'); await page.goBack()
  await page.waitForTimeout(300)
  await page.selectOption('[name=season]', 'Summer')
  expect('after Back built the page again, an emptied choice is forgotten', (await state()).slice(1), ['', 'Vranja', ''])

  await keptAlive({ page, engine }, async (kept) => {
    await kept.goto(server.at + '/'); await kept.selectOption('[name=variety]', 'Vranja')
    await kept.goto(server.at + '/away'); await kept.goBack({ waitUntil: 'commit' })
    const held = ['Autumn', 'Vranja', 'Champion,Vranja', '']
    expect('Back to a page kept alive: as it was left', await settles(() => state(kept), held), held)
    await kept.selectOption('[name=season]', 'Spring')
    await kept.goto(server.at + '/away'); await kept.goBack({ waitUntil: 'commit' })
    await kept.waitForTimeout(300)
    await kept.selectOption('[name=season]', 'Autumn')
    expect('  and what was chosen is still remembered', (await state(kept))[1], 'Vranja')
  })

  await blank(scripted.replace(/<script>[\s\S]*/, ''), { css: false })
  expect('without the script the list is whole', (await state())[2], whole)
  expect('and Season answers by itself', (await state())[0], 'Autumn')

  const q = (given) => accepts(new URLSearchParams(given))
  expect('pairs that go together, from both shapes', [q('season=Winter&variety=Belle'), q('batch=Autumn/Vranja')], [true, true])
  expect('and that do not', [q('season=Winter&variety=Pink Lady'), q('batch=Autumn/Belle')], [false, false])
  expect('one answer, none, an empty one, unknown ones', ['season=Winter', 'variety=Belle', '', 'batch=', 'season=Winter&variety=', 'season=Winter&variety=Medlar', 'season=Monsoon&variety=Belle', 'season=Winter&variety=constructor'].map(q), Array(8).fill(false))

  await blank(`<form>${mistake}</form>`, { css: false })
  expect('the mistake: nothing of the second list is sent', await page.evaluate(() => [...new FormData(document.querySelector('form'))]), [['season', 'Autumn']])
})
server.close()
