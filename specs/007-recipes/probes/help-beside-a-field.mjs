// A hint, a fold, a popover and a tooltip beside one field: where they stand, what stays, and what the mistake does.
import { printed, probe, serve, settles } from './lib.mjs'
const { html: [form, script], wrong: [mistake] } = printed('help-beside-a-field')
const server = await serve(() => form + script)

await probe('help beside a field', async ({ page, engine, expect, blank }) => {
  const open = (id) => page.evaluate((id) => document.getElementById(id).matches(':popover-open'), id)
  const box = (s) => page.locator(s).boundingBox()
  const active = () => page.evaluate(() => document.activeElement.id || document.activeElement.localName)
  const rest = () => page.waitForTimeout(900) // longer than Chromium waits before it shows or hides
  const under = async (panel, button) => { const [p, b] = [await box(panel), await box(button)]; return Math.abs(p.y - b.y - b.height) < 2 }
  const overlap = (a, b) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height
  const description = async (role, name) => {
    const cdp = await page.context().newCDPSession(page)
    const { nodes } = await cdp.send('Accessibility.getFullAXTree'); await cdp.detach()
    return nodes.find((n) => !n.ignored && n.role.value === role && n.name.value.trim() === name)?.description?.value ?? ''
  }

  // no script
  await blank(form, { css: false })
  await page.hover('#again-button'); await rest()
  expect('no script: the tooltip shows in Chromium only', await open('zero'), engine === 'chromium')
  await page.mouse.move(600, 600); await rest()
  if (engine === 'chromium') {
    expect('the hint describes the field', await description('textbox', 'Fruit, in kilos'), 'The pan takes 4 kg at most.')
    expect('the shut tooltip describes its button', await description('button', 'Weigh again'), 'Reads the scale once more')
  }
  await page.fill('#weight', '2.5'); await page.click('summary'); await page.click('#weight')
  expect('the fold stays open back in the field', await page.evaluate(() => document.querySelector('details').open), true)
  await page.click('[popovertarget]')
  expect('the popover opens under its button, and sends nothing', [await open('batch'), await under('#batch', '[popovertarget]'), page.url().endsWith('blank.html')], [true, true, true])
  await page.click('#weight')
  expect('  a click in the field closes it', await open('batch'), false)
  await page.focus('[popovertarget]'); await page.keyboard.press('Enter')
  await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Shift+Tab')
  expect('  by keyboard it stays open', [await active(), await open('batch')], ['weight', true])
  expect('  and Shift+Tab selects what was typed', await page.evaluate(() => { const i = document.getElementById('weight'); return [i.selectionStart, i.selectionEnd] }), [0, 3])
  await page.keyboard.press('Escape'); expect('  until Escape', await open('batch'), false)
  await blank(form.replace(/<style>[\s\S]*<\/style>/, ''), { css: false })
  await page.click('[popovertarget]')
  expect('without the style it opens elsewhere', await under('#batch', '[popovertarget]'), false)
  await page.setViewportSize({ width: 390, height: 700 })
  await blank('<div style="height: 520px"></div>' + form.replace('A batch is what goes into the pan at one time.', 'A batch is what goes into the pan at one time. '.repeat(5)), { css: false })
  await page.click('[popovertarget]')
  expect('low in the window, a long popover opens upwards, over the field', [(await box('#batch')).y < (await box('[popovertarget]')).y, overlap(await box('#batch'), await box('#weight'))], [true, true])
  await page.setViewportSize({ width: 1280, height: 720 })

  // with the script
  await page.goto(server.at)
  await page.hover('#again-button'); expect('pointer on the button: shown', await settles(() => open('zero'), true), true)
  expect('  under it, and touching it', await under('#zero', '#again-button'), true)
  await page.hover('#zero'); await rest(); expect('  the pointer may go onto the words', await open('zero'), true)
  await page.mouse.move(600, 600); await rest(); expect('  gone when it leaves', await open('zero'), false)
  await page.focus('#weight')
  await page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab'); await page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab'); await page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab')
  expect('keyboard reaches the button', await active(), 'again-button')
  expect('  and shows it', await settles(() => open('zero'), true), true)
  await page.keyboard.press('Escape'); await rest(); expect('  Escape closes it', await open('zero'), false)
  await page.focus('#again-button'); await page.hover('#again-button'); await settles(() => open('zero'), true)
  await page.mouse.move(600, 600); await rest()
  expect('hidden when the pointer leaves, though the focus stays', [await active(), await open('zero')], ['again-button', false])
  await page.evaluate(() => document.activeElement.blur())
  await page.hover('#again-button'); await settles(() => open('zero'), true); await page.click('#again-button'); await rest()
  expect('a click on the button closes it, except in Chromium', await open('zero'), engine === 'chromium')
  await page.mouse.move(600, 600)
  const second = (text) => text.replaceAll('again', 'twice').replaceAll('zero', 'nought')
  await blank(form.replace('</style>', second(form.match(/<style>([\s\S]*?)<\/style>/)[1]) + '</style>') + second(form.match(/<span id="again">[\s\S]*?<\/span>\s*<\/span>/)[0]) + script + second(script), { css: false })
  await page.hover('#twice-button')
  expect('a second tooltip, renamed, shows under its own button', [await settles(() => open('nought'), true), await under('#nought', '#twice-button'), await open('zero')], [true, true, false])
  await blank(`<dialog>${form}</dialog>${script}`, { css: false })
  await page.evaluate(() => document.querySelector('dialog').showModal())
  await page.hover('#again-button'); await settles(() => open('zero'), true)
  await page.keyboard.press('Escape'); await page.waitForTimeout(300)
  expect('in a dialog, one Escape leaves the dialog open, except in Chromium', await page.evaluate(() => document.querySelector('dialog').open), engine !== 'chromium')

  // the mistake
  await page.goto(server.at); server.log.length = 0
  await blank(mistake, { css: false })
  await page.hover('button'); await rest()
  expect('the mistake: words shown in Chromium only', await open('limit'), engine === 'chromium')
  await page.click('button')
  expect('  and a press sends the form', await settles(() => page.url().includes('/batches'), true), true)
})
server.close()
