// Four strict lists in one form: a listed name, near misses and an unlisted one, by Enter and by Tab then the button.
// `plain script` is a fifth row: the third candidate's three lines on a bare datalist, with no module.
import { probe } from './browser.mjs'

// forty names; Pèsca is the thirtieth
const names = ['Abate', 'Alberi', 'Alpe', 'Amato', 'Arneis', 'Barbero', 'Basso', 'Bellini', 'Bianco', 'Borgo', 'Bosco', 'Bruno', 'Caruso', 'Castello', 'Cerri', 'Champion', 'Colle', 'Conti', 'Costa', 'Damiani', 'Ferrero', 'F.lli Neri (Alba)', 'Fontana', 'Gallo', 'Greco', 'Leone', 'Marino', 'Monti', 'Moretti', 'Pèsca', 'Piana', 'Ricci', 'Riva', 'Rosso', 'Sala', 'Serra', 'Testa', 'Valle', 'Villa', 'Vranja']
const options = names.map((n) => `<option value="${n}">${n}</option>`).join('')
const escape = (n) => n.replace(/[\\^$.*+?()[\]{}|\/]/g, '\\$&')
const field = (extra = '') => `<label>Grower <input name="grower" required ${extra} list="g" autocomplete="off"></label><datalist id="g">${names.map((n) => `<option value="${n}">`).join('')}</datalist>`
const judge = (normalise) => `<script>
  const input = document.querySelector('input'), listed = [...document.querySelector('datalist').options].map((o) => o.value)
  const fold = (s) => s.trim().normalize('NFD').replace(/\\p{M}/gu, '').toLocaleLowerCase()
  const judge = () => input.setCustomValidity(!input.value || listed.includes(input.value) ? '' : 'Choose a grower from the register')
  input.addEventListener('input', judge)
  ${normalise ? `input.addEventListener('change', () => { input.value = listed.find((n) => fold(n) === fold(input.value)) ?? input.value; judge() })` : ''}
</script>`
const module_ = '<script type="module" src="/dist/components/combobox.js"></script>'
const candidates = {
  select: () => `<label>Grower <select name="grower" required><option value="">Choose</option>${options}</select></label>`,
  pattern: () => field(`pattern="${names.map(escape).join('|').replaceAll('"', '&quot;')}"`),
  'plain script': () => field() + judge(false),
  combobox: () => `<insufferable-combobox>${field()}</insufferable-combobox>` + judge(false) + module_,
  normalised: () => `<insufferable-combobox>${field()}</insufferable-combobox>` + judge(true) + module_,
}
const page_ = (body) => `<form>${body}<button>Send</button></form><script>
  window.sent = []
  document.addEventListener('submit', (e) => { e.preventDefault(); sent.push(new FormData(e.target).get('grower')) })
</script>`

// typed text, and what each candidate must send ('-' is refused)
const cases = [
  ['listed, typed in full', 'Champion', 'Champion'],
  ['lower case', 'champion', null],
  ['Pesca for Pèsca', 'Pesca', null],
  ['decomposed accent', 'Pe\u0300sca', null],
  ['trailing space', 'Champion ', null],
  ['unlisted', 'Quince', '-'],
  ['special characters, listed', 'F.lli Neri (Alba)', 'F.lli Neri (Alba)'],
  ['special characters, dot replaced', 'Fxlli Neri (Alba)', '-'],
]

await probe('strict list', async ({ page, engine, blank, see, expect }) => {
  for (const [name, body] of Object.entries(candidates)) {
    const open = async () => {
      await blank(page_(body()))
      if (name === 'combobox' || name === 'normalised') await page.waitForFunction(() => customElements.get('insufferable-combobox'))
    }
    const sent = () => page.evaluate(() => window.sent.map((v) => JSON.stringify(v)).join(' then ') || '-')
    if (name === 'select') {
      for (const keys of ['P', 'Pè', 'Pe', 'Pi']) {
        await open(); await page.focus('select'); await page.keyboard.type(keys, { delay: 60 })
        see(`select: type ${keys} on the closed select`, await page.inputValue('select'))
        await page.keyboard.press('Escape')
      }
      await open(); await page.click('button'); expect('select: nothing chosen is refused', await sent(), '-')
      await open(); await page.selectOption('select', 'Champion'); await page.click('button'); expect('select: control, a listed name', await sent(), '"Champion"')
      await page.evaluate(() => { window.sent = [] }); await page.selectOption('select', ''); await page.click('button'); expect('select: emptied again is refused', await sent(), '-')
      continue
    }
    for (const [what, text, must] of cases) {
      const got = []
      for (const by of ['Enter', 'Tab']) {
        await open(); await page.focus('input'); await page.keyboard.type(text)
        await page.keyboard.press(by)
        if (by === 'Tab') await page.click('button')
        // WebKit's bare datalist can keep the first Enter for its popup: say so, and press again
        if (by === 'Enter' && must && must !== '-' && engine === 'webkit' && (name === 'pattern' || name === 'plain script') && await sent() === '-') {
          see(`${name}: ${what}`, 'the first Enter sends nothing')
          await page.keyboard.press('Enter')
        }
        got.push(await sent())
      }
      const line = `${name}: ${what} (Enter | Tab, Send)`
      if (must === null) see(line, got.join(' | '))
      else { const want = must === '-' ? '-' : JSON.stringify(must); expect(line, got, [want, want]) }
    }
    await open(); await page.fill('input', 'Champion'); await page.fill('input', ''); await page.press('input', 'Tab'); await page.click('button'); expect(`${name}: emptied field`, await sent(), '-')
    await open(); await page.focus('input'); await page.keyboard.type('Champion'); await page.keyboard.type('x'); await page.keyboard.press('Enter'); expect(`${name}: listed then one more letter`, await sent(), '-')
    if (name === 'combobox' || name === 'normalised') {
      await open(); await page.focus('input'); await page.keyboard.type('vr'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter'); await page.keyboard.press('Enter')
      expect(`${name}: control, chosen from the list`, await sent(), '"Vranja"')
    } else if (engine === 'webkit') {
      await open(); await page.focus('input'); await page.keyboard.type('Vr'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter'); await page.keyboard.press('Enter')
      see(`${name}: control, chosen from the native list`, await sent())
    } else {
      await open(); await page.fill('input', 'Vranja'); await page.press('input', 'Enter')
      expect(`${name}: control, value filled (native list not drivable)`, await sent(), '"Vranja"')
    }
  }

  // what `pattern` does with names written into it as they are
  for (const [what, pattern, wrong] of [['dot unescaped', 'Champion|F.lli', 'Fxlli'], ['bracket unbalanced', 'Champion|Neri (Alba', 'Quince'], ['hyphen escaped out of habit', 'Champion|Saint\\-Rémy', 'Quince']]) {
    await blank(`<form><input name="grower" pattern="${pattern}"><button>Send</button></form>`)
    await page.fill('input', wrong)
    see(`pattern, ${what}: does it accept ${wrong}?`, await page.evaluate(() => document.querySelector('input').checkValidity()))
  }
  // the two module candidates when the module and the page script are both absent: the plain datalist
  await blank(page_(`<insufferable-combobox>${field()}</insufferable-combobox>`))
  await page.fill('input', 'Quince'); await page.press('input', 'Enter')
  expect('no script for the check: unlisted is sent', await page.evaluate(() => window.sent), ['Quince'])
})
