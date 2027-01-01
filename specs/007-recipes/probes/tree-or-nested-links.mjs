// The page's blocks as printed, with nothing of the kit on the page.
import { printed, probe, serve, settles } from './lib.mjs'

const { html: [nav, radios, contents], wrong: [mistake] } = printed('tree-or-nested-links')
const doc = (body) => `<!doctype html><html lang="en"><meta charset="utf-8"><title>t</title>${body}`
let sent = []
const site = await serve(({ method, path, body }) => {
  if (method === 'POST') { sent.push(body); return { status: 303, headers: { location: '/done' } } }
  if (path === '/radios') return doc(radios)
  if (path === '/wrong') return doc(mistake)
  if (path === '/contents') return doc(contents)
  if (path === '/bare') return doc(contents.replace(/<script>[\s\S]*<\/script>/, ''))
  if (path === '/notes/jars') return nav
  return doc(`<h1>${path}</h1>`)
})

await probe('tree or nested links', async ({ page, engine, expect }) => {
  const go = (path) => page.goto(site.at + path)
  const at = () => page.url().replace(site.at, '')
  const focus = () => page.evaluate(() => document.activeElement === document.body ? 'body' : document.activeElement.value ?? document.activeElement.textContent.trim())
  const press = (key) => page.keyboard.press(key)
  const tab = () => press(engine === 'webkit' ? 'Alt+Tab' : 'Tab')
  const walk = async (n) => { const seen = []; for (let i = 0; i < n; i++) { await tab(); seen.push(await focus()) } return seen }

  console.log(' -- nested links')
  await go('/notes/jars')
  expect('open fold, marked link', await page.evaluate(() => [document.querySelector('details').open, document.querySelector('[aria-current=page]').textContent, getComputedStyle(document.querySelector('[aria-current]')).fontWeight]), [true, 'Jars', '700'])
  expect('Tab goes line by line', await walk(5), ['Fruit', 'Storing', 'Jars', 'Cellar', 'Labels'])
  await go('/notes/jars'); await tab(); await press('ArrowDown'); await press('ArrowRight'); await page.waitForTimeout(200)
  expect('arrows leave the line and the page alone', [await focus(), at()], ['Fruit', '/notes/jars'])
  await tab(); await press('Enter')
  expect('Enter shuts the fold', await settles(() => page.$eval('details', (d) => d.open), false), false)
  await press('Space')
  expect('Space opens it', await settles(() => page.$eval('details', (d) => d.open), true), true)
  await press('Space'); await settles(() => page.$eval('details', (d) => d.open), false)
  expect('shut: its links are out of the way', await walk(1), ['Labels'])
  await press('Enter'); await page.waitForURL('**/notes/labels')
  expect('Enter follows a link', at(), '/notes/labels')
  if (engine === 'webkit') { await go('/notes/jars'); await press('Tab'); expect('WebKit: a plain Tab passes the links', await focus(), 'Storing') }
  await go('/notes/jars'); await tab(); await press('l'); await page.waitForTimeout(100)
  expect('a letter jumps nowhere', await focus(), 'Fruit')

  console.log(' -- radio buttons')
  sent = []
  await go('/radios'); await page.focus('[value=drafts]')
  const seen = []
  for (const key of ['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowUp']) { await press(key); seen.push(await page.locator('[name=folder]:checked').getAttribute('value')) }
  expect('the arrows walk every level and choose', seen, ['jam', 'quince', 'archive', 'quince'])
  await page.waitForTimeout(200)
  expect('and nothing is sent', [sent, at()], [[], '/radios'])
  await page.click('text=Save'); await page.waitForURL('**/done')
  expect('the button sends the choice', sent, ['folder=quince'])

  await go('/radios'); await page.focus('[value=drafts]'); sent = []
  await press('Enter'); await page.waitForURL('**/done')
  expect('Enter sends it too', sent, ['folder=drafts'])

  console.log(' -- the table of contents')
  const open = () => page.$eval('#parts details', (d) => d.open)
  await go('/bare#jars'); await page.waitForTimeout(300)
  expect('without the script the fold stays shut', [await open(), await page.isVisible('a[href="#jars"]')], [false, false])
  await go('/contents#jars')
  expect('arriving by the address opens it', await settles(open, true), true)
  await go('/contents')
  expect('without that address it is shut', await open(), false)
  await page.evaluate(() => { location.hash = 'jars' })
  expect('the address changing opens it too', await settles(open, true), true)
  await page.setContent(doc(contents))
  expect('no name, no heading hidden', await page.isVisible('#jars'), true)

  console.log(' -- the mistake')
  sent = []
  await go('/wrong'); await page.focus('[value=drafts]'); await press('ArrowDown'); await page.waitForURL('**/done')
  expect('one press of Down files it under Jam', sent, ['folder=jam'])
})
site.close()
