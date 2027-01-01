// Which control: what each sends when left empty, what a switch looks like, the lines that draw one, and what select multiple loses.
import { printed, probe, serve, settles } from './lib.mjs'
const { html: [form, unit, bold], wrong: [mistake], js: [js], css: [css], text } = printed('radio-select-checkbox-or-switch')
const read = new Function(`${js}; return read`)()
const pressed = /`(\[aria-pressed=true\][^`]*)`/.exec(text)[1]

let body = ''
const server = await serve(({ method, path, body: sent }) => {
  if (method === 'POST') { body = sent; return '<!doctype html><title>Saved</title>' }
  if (path === '/switch') return `<!doctype html><meta charset="utf-8"><title>Switch</title>${unit}<a href="/away">away</a>`
  if (path === '/plain') return `<!doctype html><meta charset="utf-8"><title>Switch</title>${unit.replace(' autocomplete="off"', '')}<a href="/away">away</a>`
  if (path === '/away') return '<!doctype html><title>Away</title>'
  return form
})

await probe('radio, select, checkbox or switch', async ({ page, engine, expect, blank, ax }) => {
  const entries = () => page.evaluate(() => [...new FormData(document.querySelector('form'))])
  await page.goto(server.at + '/form')
  expect('as it opens: the empty option, the textarea and the ticked box', await entries(), [['variety', ''], ['add', 'sugar'], ['trees', '']])
  expect('an empty cook and variety stop the form', await page.evaluate(() => [...new Set([...document.querySelectorAll('form :invalid:not(fieldset)')].map((field) => field.name))]), ['cook', 'variety'])
  await page.uncheck('[value=sugar]')
  expect('every box clear: no add at all', (await entries()).map(([name]) => name), ['variety', 'trees'])
  await page.check('[value=bake]'); await page.selectOption('[name=variety]', 'Vranja'); await page.selectOption('[name=shelf]', 'Cellar')
  await page.check('[value=lemon]'); await page.check('[name=remind]'); await page.fill('[name=trees]', 'Old one\n\n By the wall ')
  await page.click('button'); await settles(() => page.title(), 'Saved')
  expect('sent, and read by the server', read(body), { cook: 'bake', variety: 'Vranja', shelf: 'Cellar', add: ['lemon'], trees: ['Old one', 'By the wall'], remind: true })
  expect('nothing sent, and things not offered', [read(''), read('cook=fry&add=salt&shelf=Attic&variety=')], Array(2).fill({ cook: '', variety: '', shelf: '', add: [], trees: [], remind: false }))

  await blank('<form><select name="a"><option>Autumn</option><option>Spring</option></select><select name="s" size="3"><option>Top</option></select><select name="m" multiple><option>x</option></select><input type="radio" name="r"><input type="checkbox" name="bare" checked></form>', { css: false })
  expect('a select with no empty option answers; a list and a multiple with nothing chosen do not; a bare box says on', await entries(), [['a', 'Autumn'], ['bare', 'on']])

  await blank(mistake, { css: false })
  await page.focus('select'); await page.keyboard.press('ArrowDown')
  const one = () => page.evaluate(() => document.querySelector('select').selectedOptions.length)
  expect('the mistake: one arrow leaves one', await one(), 1)
  await blank(mistake, { css: false });
  const list = await page.locator('select').boundingBox()
  await page.mouse.click(list.x + 20, list.y + list.height * 2.5 / 4)
  expect('a plain click on the third word leaves it alone', await page.evaluate(() => [...document.querySelector('select').selectedOptions].map((o) => o.value)), ['clove'])

  // The switch.
  await page.goto(server.at + '/switch')
  expect('the switch is shown once the script runs, and is a switch', [await page.isVisible('#units'), await page.getByRole('switch', { name: 'Weigh in pounds' }).count()], [true, 1])
  await page.click('#pounds')
  expect('it acts at once', await page.textContent('#weight'), '11 lb')
  const back = async (path) => {
    await page.goto(server.at + path); await page.click('#pounds'); await page.click('a'); await settles(() => page.title(), 'Away')
    await page.goBack(); await settles(() => page.title(), 'Switch'); await page.waitForTimeout(300)
    return page.evaluate(() => [document.getElementById('pounds').checked, document.getElementById('weight').textContent])
  }
  expect('Back, with autocomplete off: tick and weight agree', await back('/switch'), [false, '5 kg'])
  expect('Back, without it: the tick returns and the weight does not', await back('/plain'), [true, '5 kg'])
  await blank(unit.replace(/<script>[\s\S]*<\/script>/, ''), { css: false })
  expect('without the script it is not shown', await page.isVisible('#pounds'), false)

  const shot = async (html) => { await blank(`<style>body{margin:20px}</style>${html}`, { css: false }); return (await page.screenshot({ clip: { x: 0, y: 0, width: 90, height: 60 } })).toString('base64') }
  const box = '<input type="checkbox">', role = '<input type="checkbox" role="switch">'
  expect('no stylesheet: a switch looks like a checkbox', await shot(role) === await shot(box), true)
  expect('Safari’s attribute draws one only in WebKit', await shot('<input type="checkbox" switch>') !== await shot(box), engine === 'webkit')
  const styled = `<style>${css}</style>`
  const off = await shot(styled + role), on = await shot(styled + role.replace('>', ' checked>'))
  expect('drawn: unlike a checkbox, and on unlike off', [off !== await shot(box), on !== off], [true, true])
  const side = () => page.evaluate(() => { const s = getComputedStyle(document.querySelector('input')); return [s.backgroundPositionX, s.width !== s.height, s.scale] })
  await blank(styled + role.replace('>', ' checked>'), { css: false })
  expect('on, the thumb is at the right of a wide track', await side(), ['100%', true, 'none'])
  await blank(styled + `<div dir="rtl">${role}</div>`, { css: false })
  expect('right to left, it is mirrored', (await side())[2], '-1 1')
  await blank(styled + role, { css: false })
  expect('it keeps its role', await ax('body'), '- switch')
  await page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab')
  expect('from the keyboard it can be seen', await page.evaluate(() => [document.activeElement.type, getComputedStyle(document.activeElement).outlineStyle !== 'none']), ['checkbox', true])
  await page.keyboard.press('Space')
  expect('and Space turns it', await page.isChecked('input'), true)
  expect('disabled is paler', await shot(styled + role.replace('>', ' disabled>')) !== off, true)
  if (engine !== 'webkit') {
    await page.emulateMedia({ forcedColors: 'active' })
    expect('forced colours: a checkbox again', await shot(styled + role) === await shot(box), true)
    expect('  and on is not off', await shot(styled + role.replace('>', ' checked>')) !== await shot(styled + role), true)
    await page.emulateMedia({ forcedColors: 'none' })
  }

  // On paper backgrounds are left out, so the drawn one steps aside. Only Chromium makes a PDF.
  if (engine === 'chromium') {
    const paper = async (html) => { await blank(styled + html, { css: false }); return (await page.pdf({ width: '60px', height: '40px' })).toString('latin1').replace(/\/(CreationDate|ModDate) \([^)]*\)/g, '') }
    expect('on paper, on is not off', await paper(role) !== await paper(role.replace('>', ' checked>')), true)
  }

  // The toggle.
  await blank(`<form>${bold}</form>`, { css: false })
  await page.click('#bold')
  const state = () => page.evaluate(() => [document.getElementById('bold').getAttribute('aria-pressed'), document.getElementById('jar').style.fontWeight])
  expect('pressed, and no form sent', [await state(), page.url().endsWith('blank.html')], [['true', 'bold'], true])
  expect('the name stays', await page.getByRole('button', { name: 'Bold', pressed: true }).count(), 1)
  await page.click('#bold')
  expect('and back', await state(), ['false', ''])
  const plainButton = await shot('<button aria-pressed="false">Bold</button>')
  expect('no stylesheet: pressed looks like any button', await shot('<button aria-pressed="true">Bold</button>') === plainButton, true)
  expect('the line of CSS draws it', await shot(`<style>${pressed}</style><button aria-pressed="true">Bold</button>`) !== plainButton, true)
})
server.close()
