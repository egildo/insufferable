// The browser's refusals written under their fields, alone and beside a server's reasons.
import { printed, probe, serve, settles } from './lib.mjs'
const { html: [form, script, rule], wrong: [mistake] } = printed('errors-under-the-field')
const { html: [refusedPage, serverScript] } = printed('refused-by-the-server')

const title = (t, body) => `<!doctype html><html lang="en"><meta charset="utf-8"><title>${t}</title>${body}`
const server = await serve(({ method }) => method === 'POST' ? title('Saved', 'Saved') : form + script + rule)

await probe('errors under the field', async ({ page, engine, expect, blank }) => {
  const reasons = () => page.evaluate(() => [...document.querySelectorAll('form .why')].map((e) => e.textContent).filter(Boolean))
  const marked = () => page.evaluate(() => [...document.querySelectorAll('form [aria-invalid=true]')].map((e) => e.id || e.localName))
  const focused = () => page.evaluate(() => document.activeElement.id || document.activeElement.name)
  const add = () => page.click('button:not([type=reset])')
  const own = (id) => page.evaluate((id) => document.getElementById(id).closest('p').querySelector('.why')?.textContent ?? null, id)
  const fill = async () => { await page.fill('#crates', '5'); await page.fill('#picked', '2026-09-03'); await page.fill('#cook', '2026-09-04'); await page.check('[value=small]') }
  const description = async (name) => {
    const cdp = await page.context().newCDPSession(page)
    const { nodes } = await cdp.send('Accessibility.getFullAXTree'); await cdp.detach()
    return nodes.find((n) => !n.ignored && n.role.value === 'spinbutton' && n.name.value.trim() === name)?.description?.value ?? ''
  }

  // no script
  await blank(form, { css: false })
  await page.fill('#crates', '25'); await add(); await page.waitForTimeout(200)
  expect('bare: stopped, focus on the first wrong field, answer kept, nothing added', [await focused(), await page.inputValue('#crates'), await page.locator('.why').count(), page.url().endsWith('blank.html')], ['crates', '25', 0, true])
  await page.goto(server.at); server.log.length = 0
  await blank(form, { css: false })

  // the script
  await blank(form + script + rule, { css: false })
  await page.fill('#crates', '25'); await page.press('#crates', 'Tab')
  expect('before any Add, nothing is written', await reasons(), [])
  await page.fill('#crates', ''); await add()
  expect('Add on an empty form: a reason under each question', (await reasons()).length, 4)
  expect('  one mark for the radio buttons', await marked(), ['crates', 'picked', 'cook', 'fieldset'])
  expect('  your words where given', (await reasons())[0], 'Say how many crates.')
  expect('  the browser’s elsewhere', await page.evaluate(() => { const i = document.getElementById('picked'); return i.closest('p').querySelector('.why').textContent === i.validationMessage }), true)
  expect('  focus on the first', await settles(focused, 'crates'), 'crates')
  if (engine === 'chromium') expect('  hint, then reason, describe the field', await description('Crates'), 'Whole crates, from 1 to 8. Say how many crates.')
  for (const [typed, want] of [['25', 'Choose at most 8 crates.'], ['1.5', 'Count whole crates.'], ['5', ''], ['9', 'Choose at most 8 crates.']]) {
    await page.fill('#crates', typed); expect(`${typed} crates`, await own('crates'), want)
  }
  await page.fill('#crates', '5'); expect('  the mark goes with the words', (await marked()).includes('crates'), false)
  await page.check('[value=large]'); expect('a radio choice clears the group', (await marked()).includes('fieldset'), false)

  // two answers
  await page.fill('#picked', '2026-09-10'); await page.fill('#cook', '2026-09-04')
  expect('crossed dates', await own('cook'), 'Choose the day of picking, or a later one.')
  await page.fill('#picked', '2026-09-01'); expect('repairing the first date clears the second', await own('cook'), '')
  await page.evaluate(() => { document.getElementById('picked').value = '2026-09-20' }); await add()
  expect('dates crossed by a script are refused at the press', await own('cook'), 'Choose the day of picking, or a later one.')

  // reset, Enter, sending, Back
  await blank(form.replace('<button>Add</button>', '<button>Add</button><button type="reset">Reset</button>') + script + rule, { css: false })
  await add(); await page.fill('#crates', '25'); await page.click('[type=reset]'); await page.waitForTimeout(100)
  expect('a reset button clears the reasons and marks', [await reasons(), await marked()], [[], []])
  await page.fill('#crates', '3'); expect('  and typing writes none until the next refusal', await reasons(), [])
  await page.press('#crates', 'Enter')
  expect('Enter refuses like Add', (await reasons()).length, 3)
  await page.goto(server.at); server.log.length = 0
  await add(); await fill(); await add()
  expect('the mended form is sent', await settles(() => page.title(), 'Saved'), 'Saved')
  expect('  once', server.log.filter((l) => l.startsWith('POST')).length, 1)
  await page.goBack(); await page.waitForTimeout(300)
  expect('Back: no stale reason', await reasons(), [])
  await blank('<form><p><input id="a" required></p><button>A</button></form><form><p><input id="b" required></p><button>B</button></form>' + script, { css: false })
  await page.click('text=B'); await page.fill('#a', 'x')
  expect('two forms on a page: only the refused one', await marked(), ['b'])
  await blank('<form><p><input id="a" required></p><button>A</button></form>' + script, { css: false })
  expect('checkValidity() only to know writes the reason; matches() does not', await page.evaluate(() => { const f = document.querySelector('form'); f.matches(':valid'); const quiet = document.querySelectorAll('.why').length; f.checkValidity(); return [quiet, document.querySelectorAll('.why').length] }), [0, 1])

  await blank('<form><p><label><input type="checkbox" required> Washed</label></p><p><select required><option value="">Choose<option>Vranja</select></p><p><textarea required></textarea></p><button>A</button></form>' + script, { css: false })
  await page.click('button')
  expect('a checkbox, a select and a textarea each get a reason', (await reasons()).length, 3)
  await page.check('input'); await page.selectOption('select', 'Vranja'); await page.fill('textarea', 'x')
  expect('  and lose it when answered', [await reasons(), await marked()], [[], []])

  await blank('<form><p><input type="hidden" name="h"><label><input type="checkbox" required> Washed</label></p><fieldset role="radiogroup"><legend>Jar</legend><p><input type="radio" name="j" required></p><p><input type="radio" name="j"></p></fieldset><button>A</button></form>' + script, { css: false })
  await page.click('button')
  expect('a hidden field first, and radios in paragraphs: one reason each', [(await reasons()).length, await page.getAttribute('[type=checkbox]', 'aria-invalid'), await page.getAttribute('fieldset', 'aria-invalid')], [2, 'true', 'true'])

  // two ways to send that skip the click
  await page.goto(server.at); server.log.length = 0
  await fill(); await page.evaluate(() => { document.getElementById('cook').value = '2026-09-01'; document.querySelector('form').requestSubmit() })
  expect('requestSubmit() sends the crossed dates', await settles(() => page.title(), 'Saved'), 'Saved')
  await page.goto(server.at); await fill()
  await page.evaluate(() => { const f = document.querySelector('form'); f.id = 'f'; document.body.insertAdjacentHTML('beforeend', '<button form="f" id="out">Out</button>'); document.getElementById('cook').value = '2026-09-01' })
  await page.click('#out')
  expect('and so does a button outside the form', await settles(() => page.title(), 'Saved'), 'Saved')

  // with the server's page, in both orders
  for (const [order, both] of [['server first', serverScript + script], ['server last', script + serverScript]]) {
    await blank(refusedPage + both, { css: false })
    const server_ = () => page.evaluate(() => document.getElementById('name-why').textContent.length > 0)
    const state = async () => [await server_(), (await own('name')) ?? '', await page.getAttribute('#name', 'aria-invalid')]
    await page.fill('#name', ''); await page.click('button')
    const [theirs, mine, mark] = await state()
    expect(`${order}: emptied and added, the browser’s reason alone`, [theirs, mine.length > 0, mark], [false, true, 'true'])
    await page.fill('#name', 'Orchard row 3')
    expect(`${order}: the refused name again, the server’s alone, still marked`, await state(), [true, '', 'true'])
    await page.fill('#name', 'Orchard row 4')
    expect(`${order}: a new name, neither`, await state(), [false, '', null])
    await page.check('[value=small]')
    expect(`${order}: the server’s radio mark stays`, (await marked()).includes('fieldset'), true)
  }

  await blank(mistake, { css: false })
  if (engine === 'chromium') expect('the mistake: hidden words describe the field', await description('Crates'), 'Choose at most 8 crates.')
})
server.close()
