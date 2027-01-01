// The page's blocks as printed, on a server that filters with the page's own function: two widths, no script, a resize, Back and the arrows.
import { keptAlive, printed, probe, serve, settles } from './lib.mjs'
const { html: [page_, script, none], wrong: [mistake], js: [js] } = printed('filters-beside-a-list')
const [filtered, fruits] = new Function(`${js}; return [filtered, fruits]`)()
const batches = [{ name: 'Vranja', fruit: 'quince' }, { name: 'Royal', fruit: 'medlar' }, { name: 'Nottingham', fruit: 'medlar' }]
const escape = (text) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)

// what the server sends: the printed page, with each part written where the page has it
const render = (query) => {
  const { q, fruit, found, chosen, count, title } = filtered(query, batches)
  return page_
    .replace(/<title>.*<\/title>/, `<title>${escape(title)}</title>`)
    .replace('name="q" value=""', `name="q" value="${escape(q)}"`)
    .replaceAll(' checked', '').replace(/value="(quince|medlar)"/g, (all, name) => fruit.includes(name) ? `${all} checked` : all)
    .replace(/<h2 id="count">.*<\/h2>/, `<h2 id="count">${count}</h2>`)
    .replace(/<li>Quince <a .*<\/li>/, chosen.map((one) => `<li>${escape(one.words)} <a href="${escape(one.href)}" aria-label="Remove ${escape(one.words)}">×</a></li>`).join(''))
    .replace(/ {4}<ul>\n[\s\S]*?<\/ul>/, found.length ? `<ul>${found.map((batch) => `<li><a href="/batches/1">${batch.name}</a></li>`).join('')}</ul>` : none)
}
const site = await serve(({ path, query }) => {
  if (path === '/batches') return render(query) + script
  if (path === '/bare') return render(query)
  if (path === '/header') return render(query).replace('<h1>', '<form action="/search"><input name="s"></form><h1>') + script
  if (path === '/slow') return render(query) + script + '<img src="/late.png">'
  if (path === '/late.png') return new Promise((done) => setTimeout(() => done({ status: 404 }), 1000))
  if (path === '/wrong') return `<!doctype html><title>wrong</title>${mistake.replace('action="/batches"', 'action="/wrong"').replace(' checked', '').replace(`value="${query.get('store') ?? ''}"`, '$& checked')}`
  return '<!doctype html><title>one batch</title>'
})

await probe('filters beside a list', async ({ page, engine, expect, blank }) => {
  const tab = engine === 'webkit' ? 'Alt+Tab' : 'Tab'
  const open = () => page.$eval('details', (d) => d.open)
  const focus = () => page.evaluate(() => document.activeElement === document.body ? 'body' : document.activeElement.value || document.activeElement.tagName)
  const address = () => page.url().replace(site.at, '')
  const state = () => page.evaluate(() => [document.title, document.getElementById('count').textContent, [...document.querySelectorAll('[aria-label="Filtered by"] li')].map((li) => li.firstChild.textContent.trim()), document.querySelector('[value=quince]').checked])
  const beside = () => page.evaluate(() => document.querySelector('section').getBoundingClientRect().left > document.querySelector('form').getBoundingClientRect().right)
  const inView = (selector) => page.$eval(selector, (e) => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight })

  console.log(' -- the server')
  const ask = (text) => { const got = filtered(new URLSearchParams(text), batches); return [got.count, got.title, got.chosen.map((one) => `${one.words} ${one.href}`)] }
  expect('nothing', ask(''), ['3 batches', 'Batches', []])
  expect('an empty q is no filter', ask('q=&fruit=quince'), ['1 of 3 batches', 'Quince: 1 of 3 batches', ['Quince /batches']])
  expect('two fruits: either', ask('fruit=quince&fruit=medlar'), ['3 of 3 batches', 'Quince, Medlar: 3 of 3 batches', ['Quince /batches?fruit=medlar', 'Medlar /batches?fruit=quince']])
  expect('kinds must all match, and removing one keeps the rest', ask('q=roy&fruit=medlar'), ['1 of 3 batches', '“roy”, Medlar: 1 of 3 batches', ['“roy” /batches?fruit=medlar', 'Medlar /batches?q=roy']])
  expect('twice, or unknown', ask('fruit=quince&fruit=quince&fruit=plum&fruit=toString'), ['1 of 3 batches', 'Quince: 1 of 3 batches', ['Quince /batches?fruit=quince&fruit=quince&fruit=plum&fruit=toString'.replace(/\?.*/, '?fruit=plum&fruit=toString')]])
  expect('none', ask('q=zzz')[0], '0 of 3 batches')
  await blank(page_, { css: false })
  const shape = () => page.evaluate(() => document.body.innerHTML.replace(/\s+/g, ' '))
  const printedShape = await shape()
  await page.goto(`${site.at}/bare?fruit=quince`)
  const squash = (text) => text.replace(/> </g, '><').trim()
  expect('the printed page is what the server works out for quince', squash(await shape()), squash(printedShape))

  console.log(' -- wide, and sending')
  await page.setViewportSize({ width: 1200, height: 700 })
  await page.goto(`${site.at}/batches`)
  expect('open, beside the list', [await open(), await beside()], [true, true])
  await page.check('[value=quince]'); await page.click('text=Show batches'); await page.waitForURL('**fruit=quince')
  expect('the address holds the filters', address(), '/batches?q=&fruit=quince')
  expect('count, title, what is filtered, the tick', await state(), ['Quince: 1 of 3 batches', '1 of 3 batches', ['Quince'], true])
  await page.reload()
  expect('and a reload keeps them', await state(), ['Quince: 1 of 3 batches', '1 of 3 batches', ['Quince'], true])
  await page.goBack(); await page.waitForURL('**/batches')
  expect('Back: the list and the ticks agree', await settles(state, ['Batches', '3 batches', [], false]), ['Batches', '3 batches', [], false])
  await page.goto(`${site.at}/batches?fruit=quince`); await page.getByRole('link', { name: 'Remove Quince' }).click(); await page.waitForURL('**/batches')
  expect('the cross takes the filter away', await state(), ['Batches', '3 batches', [], false])
  await page.goto(`${site.at}/batches?q=zzz`)
  expect('none found: the count, the filter, the way out', [await page.locator('#count').textContent(), await page.locator('[aria-label="Filtered by"] li').count(), await page.getByRole('link', { name: 'Show all batches' }).count(), await page.inputValue('[name=q]')], ['0 of 3 batches', 1, 1, 'zzz'])

  console.log(' -- narrow')
  await page.setViewportSize({ width: 390, height: 600 })
  await page.goto(`${site.at}/batches?fruit=quince`)
  expect('folded, with count and filters in view', [await open(), await inView('#count'), await inView('[aria-label="Filtered by"]')], [false, true, true])
  await page.click('summary'); await page.check('[value=medlar]'); await page.click('text=Show batches'); await page.waitForURL('**fruit=medlar')
  expect('after sending, folded again, the results in view', [await open(), await inView('#count')], [false, true])

  await page.setViewportSize({ width: 1200, height: 700 })
  await page.goto(`${site.at}/batches`); await page.click('summary')
  expect('wide, the summary can still close it', await settles(open, false), false)
  await page.goto(`${site.at}/header`)
  expect('another form higher on the page does no harm', await settles(open, true), true)
  await page.goto(`${site.at}/slow`, { waitUntil: 'commit' }); await page.locator('[name=q]').fill('vran'); await page.waitForLoadState('load')
  await page.waitForTimeout(200)
  expect('typed before the page has loaded: kept', await page.inputValue('[name=q]'), 'vran')
  await page.setViewportSize({ width: 390, height: 600 }); await page.goto(`${site.at}/batches?fruit=medlar`)

  console.log(' -- across a resize')
  await page.setViewportSize({ width: 1200, height: 700 })
  expect('narrow to wide opens it', await settles(open, true), true)
  await page.focus('[value=medlar]')
  await page.setViewportSize({ width: 390, height: 600 }); await page.waitForTimeout(400)
  expect('wide to narrow with the focus in a filter: open, and the focus stays', [await open(), await focus()], [true, 'medlar'])
  await page.setViewportSize({ width: 1200, height: 700 }); await page.waitForTimeout(200)
  await page.evaluate(() => document.activeElement.blur())
  await page.setViewportSize({ width: 390, height: 600 })
  expect('with the focus elsewhere it folds', await settles(open, false), false)
  const without = script.replace(' || fold.contains(document.activeElement)', '')
  await page.setViewportSize({ width: 1200, height: 700 })
  await blank(page_ + without, { css: false })
  await page.focus('[value=medlar]'); await page.setViewportSize({ width: 390, height: 600 })
  expect('without that half of the line, the focus falls to the page', await settles(focus, 'body'), 'body')

  console.log(' -- no script')
  for (const width of [1200, 390]) {
    await page.setViewportSize({ width, height: 600 })
    await page.goto(`${site.at}/bare`)
    expect(`folded at ${width}`, [await open(), await page.isVisible('[value=quince]')], [false, false])
  }
  await page.focus('summary'); await page.keyboard.press('Enter'); await page.check('[value=quince]'); await page.click('text=Show batches'); await page.waitForURL('**fruit=quince')
  expect('one press opens it, and sending works', await page.locator('#count').textContent(), '1 of 3 batches')
  await page.goBack(); await page.waitForURL('**/bare'); await page.waitForTimeout(500)
  expect('with no script, Back puts back no unsent tick', await page.isChecked('[value=quince]'), false)

  await keptAlive({ page, engine }, async (kept) => {
    await kept.goto(`${site.at}/batches`); await kept.check('[value=quince]'); await kept.click('text=Show batches'); await kept.waitForURL('**fruit=quince')
    await kept.goBack({ waitUntil: 'commit' })
    expect('Back to a page kept alive: the ticks agree with the list', await settles(() => kept.isChecked('[value=quince]'), false), false)
  })

  console.log(' -- the mistake')
  await page.setViewportSize({ width: 1200, height: 700 })
  await page.goto(`${site.at}/wrong`)
  await page.focus('[value=""]'); await page.keyboard.press('ArrowDown')
  expect('one arrow loads a new page', await settles(address, '/wrong?store=cellar'), '/wrong?store=cellar')
  await page.waitForLoadState()
  expect('and the focus is at the top', await settles(focus, 'body'), 'body')
  await page.keyboard.press(tab); await page.waitForTimeout(100)
  await page.keyboard.press('ArrowDown'); await page.waitForTimeout(600)
  expect('a Tab back to the buttons, one more arrow, one more load', await settles(address, '/wrong?store=cold'), '/wrong?store=cold')

  console.log(' -- CSS alone')
  await blank('<style>details::details-content { content-visibility: visible; display: block }</style><details><summary>Filters</summary><input type="checkbox"></details>', { css: false })
  expect('::details-content shows a closed fold, except in WebKit', await settles(() => page.isVisible('input'), engine !== 'webkit'), engine !== 'webkit')
})
site.close()
