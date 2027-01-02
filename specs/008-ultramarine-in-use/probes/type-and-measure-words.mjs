// Real long words in the headings on a phone, the kit alone, and with the cure; and two radio buttons side by side.
//   SLOTS=4 node specs/008-ultramarine-in-use/probes/type-and-measure-words.mjs <folder>
import { probe } from '../../006-next-key/probes/browser.mjs'
const out = process.argv[2]
const words = [['de', 'Benachrichtigungen'], ['de', 'Datenschutzerklärung'], ['it', 'Amministrazione'], ['en', 'Acknowledgements'], ['de', 'Kontoeinstellungen']]
const cure = '<style>@layer ins.base{:is(h1,h2,h3,h4,h5,h6){overflow-wrap:break-word;hyphens:auto}}</style>'
const page390 = (lang, word, extra) => `<meta name="viewport" content="width=device-width, initial-scale=1">${extra}<style>body{margin:0;padding:1rem}</style><div lang="${lang}"><h1>${word}</h1><p>Text.</p></div>`
await probe('words', async ({ page, blank, see, engine }) => {
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 400 })
    for (const [lang, word] of words) {
      const got = []
      for (const extra of ['', cure]) {
        await blank(page390(lang, word, extra)); await page.evaluate(() => document.fonts.ready)
        got.push(await page.evaluate(() => { const r = document.createRange(), h = document.querySelector('h1'); r.selectNodeContents(h); return `word ${r.getBoundingClientRect().width.toFixed(0)} page ${document.documentElement.scrollWidth} h ${h.getBoundingClientRect().height.toFixed(0)}` }))
        if (engine === 'chromium' && width === 390 && lang === 'de' && word.startsWith('Daten')) await page.screenshot({ path: `${out}/words-${extra ? 'cure' : 'kit'}.png` })
      }
      see(`${width} ${word}`, got)
    }
  }
  await page.setViewportSize({ width: 600, height: 300 })
  await blank('<fieldset id="f"><legend>Jar</legend>\n<label><input type="radio" name="j"> Small</label>\n<label><input type="radio" name="j"> Large</label></fieldset>')
  see('radio: word to next circle, circle to own word', await page.evaluate(() => { const [a, b] = document.querySelectorAll('label'); const i = b.querySelector('input').getBoundingClientRect(); const r = document.createRange(); r.selectNodeContents(b.lastChild); const t = r.getBoundingClientRect(); return [(i.left - a.getBoundingClientRect().right).toFixed(1), (t.left - i.right).toFixed(1)] }))
}, { engines: ['chromium', 'firefox', 'webkit'] })
