// She corrects a name the server refused, leaves, and comes Back. The HTML holds the refused name; the browser puts hers in the field, sooner or later.
// The printed script reads the refused name from the HTML. The control reads it from a copy of the form, reset, and must keep a stale reason in Chromium and WebKit.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'
const printed = readFileSync(new URL('../recipes/refused-and-corrected.md', import.meta.url), 'utf8').match(/<script>\n\{\n  const told[\s\S]*?<\/script>/)[0]
const parsed = "new FormData(new DOMParser().parseFromString(html, 'text/html').forms[0])"
if (!printed.includes(parsed)) throw new Error('the control did not apply')
const scripts = { printed, control: printed.replace(parsed, '(() => { const copy = document.cloneNode(true).forms[[...document.forms].indexOf(form)]; copy.reset(); return new FormData(copy) })()') }
const log = `<script>
  window.log = []
  const note = (what) => log.push([what, document.querySelector('[name=name]').value])
  addEventListener('load', () => note('load')); addEventListener('pageshow', () => note('pageshow'))
</script>`
await probe('back', async ({ page, base, engine, see, expect }) => {
  let body
  await page.route('**/returned.html', (route) => route.fulfill({ contentType: 'text/html', body }))
  for (const [which, script] of Object.entries(scripts)) for (let turn = 1; turn <= 3; turn++) {
    body = `<!doctype html><html lang="en"><title>x</title>${log}<form><p><label>Name <input name="name" required value="Orchard row 3" aria-invalid="true" aria-describedby="w"></label> <small id="w" class="why">Taken.</small></p><button>Add</button></form>${script}`
    await page.goto(base + '/returned.html')
    await page.focus('[name=name]'); await page.keyboard.press('ControlOrMeta+a'); await page.keyboard.type('Orchard row 4')
    await page.goto(base + '/dev/field.html'); await page.goBack(); await page.waitForTimeout(500)
    if (turn === 1) see(`${which}, the field`, await page.evaluate(() => log))
    const words = await page.evaluate(() => document.querySelector('.why').textContent)
    expect(`${which} ${turn}: words beside the corrected name`, words, which === 'control' && engine !== 'firefox' ? 'Taken.' : '')
  }
})
