// The installed Google Chrome, headless with a throwaway profile, on a Mac whose first language is Italian.
// Run on macOS 26.6.2. --lang=en-US did not change the language of the browser's own words, so English menus are not tried here.
// browser.mjs has no channel option, so the launch of the same Playwright copy is patched before it is used.
import { createRequire } from 'node:module'
import { existsSync, globSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { probe } from './browser.mjs'

const at = [process.env.PLAYWRIGHT, ...globSync(join(homedir(), '.npm/_npx/*/node_modules/playwright'))].filter((p) => p && existsSync(p))
  .find((p) => ['chromium', 'firefox', 'webkit'].every((n) => existsSync(createRequire(import.meta.url)(p)[n].executablePath())))
const { chromium } = createRequire(import.meta.url)(at)
const launch = chromium.launch.bind(chromium)

const runs = { 'installed Chrome, as the system has it': [], 'installed Chrome, --lang=it': ['--lang=it'], 'installed Chrome, --lang=en-US': ['--lang=en-US'], 'bundled Chromium, for comparison': null }
for (const [name, args] of Object.entries(runs)) {
  chromium.launch = (o) => launch(args ? { ...o, channel: 'chrome', args } : o)
  await probe(name, async ({ page, blank, see, expect }) => {
    await blank('<input id="r" required>')
    see('the browser\'s own words, and navigator.language', await page.evaluate(() => [r.validationMessage, navigator.language]))
    for (const lang of ['it', 'en']) for (const typed of ['1,5', '1.5', '1,500', '1.234,5', '2 kg']) for (const how of ['type', 'insertText']) {
      await blank(`<input id="n" type="number" step="any">`)
      await page.evaluate((l) => { document.documentElement.lang = l }, lang)
      await page.focus('#n'); await page.keyboard[how](typed)
      const got = await page.evaluate(() => [n.value, n.validity.badInput])
      await page.keyboard.press('Tab')
      see(`page ${lang}, ${how} ${typed}`, got)
      if (typed === '1,5' && how === 'type') expect(`page ${lang}: 1,5`, got[0], args ? '1.5' : '15')
    }
    for (const typed of ['2.000', '2,000']) {
      await blank('<input id="n" type="number" min="1">'); await page.focus('#n'); await page.keyboard.type(typed)
      expect(`a count, ${typed}: the number, and whether it is valid`, await page.evaluate(() => [n.valueAsNumber, n.checkValidity()]), typed === '2,000' && !args ? [2000, true] : [2, true])
    }
  }, { engines: ['chromium'] })
}
