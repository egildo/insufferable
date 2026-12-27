// What a bare text field in a form sends on Enter, on Tab, and after a script's own change. No kit script.
import { probe } from './browser.mjs'

const field = '<input id="i" name="a">'
const forms = {
  'Enter, submit button': [`${field}<button>Send</button>`, true],
  'Enter, no button, one field': [field, true],
  'Enter, no button, two fields': [`${field}<input name="b">`, false],
  'Enter, disabled submit button': [`${field}<button disabled>Send</button>`, false],
}

await probe('bare field: Enter, Tab, script change', async ({ page, blank, engine, see, expect }) => {
  const open = async (inside) => {
    await blank(`<form id="f">${inside}</form><a href="#x" tabindex="0">next</a><script>window.log = []
      for (const type of ['input', 'change', 'submit']) document.addEventListener(type, (e) => { log.push(type + (e.isTrusted ? '' : ' (script)')); if (type === 'submit') e.preventDefault() }, true)</script>`, { css: false })
    await page.focus('#i')
    await page.keyboard.type('x')
  }
  const log = () => page.evaluate(() => log.splice(0))

  for (const [name, [inside, submits]] of Object.entries(forms)) {
    await open(inside)
    await page.keyboard.press('Enter')
    const got = await log()
    see(name, got)
    expect(`${name}: submits`, got.includes('submit'), submits)
  }

  await open(field)
  await page.keyboard.press('Tab')
  expect('type, Tab', await log(), ['input', 'change'])

  // The standard is silent on whether the browser still owes a change here: seen, not judged.
  await open(field)
  await page.evaluate(() => { i.value = 'Champion'; i.dispatchEvent(new Event('change', { bubbles: true })) })
  await page.keyboard.press('Tab')
  see('type, script sets value and sends change, Tab', await log())

  await open(field)
  await page.keyboard.press('Tab')
  await log()
  await page.evaluate(() => { i.value = 'y' })
  await page.focus('#i')
  await page.keyboard.press('Tab')
  expect('script sets value with nothing typed, focus and Tab', await log(), [])

  await blank('<datalist id="d"><option value="a"><option value="b" disabled><option value=""></datalist>', { css: false })
  expect('datalist.options holds every option element, but in Firefox not the disabled one', await page.evaluate(() => [...d.options].map((o) => o.value)), engine === 'firefox' ? ['a', ''] : ['a', 'b', ''])
})
