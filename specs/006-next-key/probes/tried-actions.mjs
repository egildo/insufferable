// What was changed in the actions patches after the two trials, and the kbd patch, on a fresh copy of the kit.
// Each repair is taken out again in a second build, so the case is seen to fail without it. The shipped files are only read.
import { execFileSync, spawnSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import assert from 'node:assert/strict'
import { probe } from './browser.mjs'
import { copy, serve, SHIPPED } from './tried-actions-2-copy.mjs'

const tests = (at, file = 'test/*.test.ts') => {
  const out = spawnSync('node', ['--test', file], { cwd: at, encoding: 'utf8' }).stdout
  return Number(out.match(/^ℹ fail (\d+)/m)?.[1])
}
const count = (at) => Number(spawnSync('node', ['--test', 'test/*.test.ts'], { cwd: at, encoding: 'utf8' }).stdout.match(/^ℹ tests (\d+)/m)?.[1])
const rewrite = (at, file, from, to) => {
  const path = join(at, file), text = readFileSync(path, 'utf8')
  assert.ok(text.includes(from), `${file} lacks ${from}`)
  writeFileSync(path, text.replace(from, to))
  return text
}
const sheet = (at) => {
  execFileSync('node', ['scripts/build.mjs'], { cwd: at })
  return readFileSync(join(at, 'dist/insufferable.css'), 'utf8')
}

const all = copy('link', 'button', 'button-unavailable', 'icon', 'kbd')
assert.equal(tests(all.at), 0)
console.log(`all five patches: ${count(all.at)} tests, 0 fail`)

// Each repair out, one at a time, then back.
const without = (from, to) => {
  const kept = rewrite(all.at, 'src/components/button.css', from, to)
  const css = sheet(all.at)
  writeFileSync(join(all.at, 'src/components/button.css'), kept)
  return css
}
const NO_EDGE = without(`&[aria-busy='true']::before {\n        color: initial;`, `&[aria-busy='true']::before {`)
const NO_NOT = without(`&[aria-disabled='true']:not([aria-busy='true'])`, `&[aria-disabled='true']`)
sheet(all.at)

// The rules test refuses the sheet's GrayText when the test is the shipped one, and the icon's test fails without its repair.
{
  const kept = rewrite(all.at, 'test/rules.test.ts', `.replace(FORCED,`, `.replace(/(?!)/,`)
  assert.ok(tests(all.at, 'test/rules.test.ts') > 0)
  writeFileSync(join(all.at, 'test/rules.test.ts'), kept)
  const icons = rewrite(all.at, 'scripts/icons.mjs', 'if (!onGrid(svg)) throw', 'if (false) throw')
  assert.ok(tests(all.at, 'test/icons.test.ts') > 0)
  writeFileSync(join(all.at, 'scripts/icons.mjs'), icons)
  assert.match(readFileSync(join(all.at, 'dev/kbd.html'), 'utf8'), /the app listens/)
  assert.match(readFileSync(join(all.at, 'src/components/kbd.md'), 'utf8'), /defaultPrevented/)
  console.log('rules and icon tests fail without their repair; kbd words are in place')
}

const PAGE = readFileSync(join(all.at, 'dev/shadow.html'), 'utf8')
const box = (css, attrs, word = 'Save') => `<style>${css}</style><button type="button" ${attrs} style="inline-size:120px">${word}</button>`

await probe('tried: actions', async ({ page, base, engine, see, expect, blank }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const shot = async (html) => { await blank(html, { css: false }); return page.locator('button').screenshot() }

  if (engine !== 'webkit') {
    await page.emulateMedia({ forcedColors: 'active' })
    // Busy toggle: on must differ from off.
    for (const variant of ['', 'solid', 'plain']) {
      const alike = async (css) => (await shot(box(css, `class="${variant}" aria-busy="true" aria-pressed="true"`))).equals(await shot(box(css, `class="${variant}" aria-busy="true" aria-pressed="false"`)))
      expect(`busy toggle ${variant || 'outlined'}, on looks like off, shipped`, await alike(SHIPPED), !(engine === 'firefox' && variant === 'plain'))
      if (engine === 'firefox' && variant !== 'plain') expect(`same, without color: initial`, await alike(NO_EDGE), true)
      expect(`same, patched`, await alike(all.css), false)
    }
    // Busy and aria-disabled: the word must not show under the ring.
    const attrs = 'aria-busy="true" aria-disabled="true"'
    const hidden = async (css) => (await shot(box(css, attrs))).equals(await shot(box(css, attrs, '&nbsp;')))
    if (engine === 'firefox') {
      expect('busy unavailable, word hidden, patched', await hidden(all.css), true)
      expect('same, without the :not()', await hidden(NO_NOT), false)
    } else see('busy unavailable, bare word hidden in this engine, patched', await hidden(all.css))
    // Pagination, on its own page: what the unavailable rule reaches there. The page's buttons and links, made unavailable.
    const items = async (css) => {
      await serve(page, css)
      await page.goto(`${base}/dev/pagination.html`)
      return page.evaluate(() => ['button', 'a'].map((tag) => {
        const item = document.querySelector(`ul.pagination > li > ${tag}:not([aria-current])`)
        item.setAttribute('aria-disabled', 'true')
        return getComputedStyle(item).color
      }))
    }
    const [bare, gray, loose] = [await items(SHIPPED), await items(all.css), await items(NO_NOT)]
    see('pagination [button, link]: shipped, patched, patched without the :not()', [bare, gray, loose])
    expect('pagination button is greyed by the patched rule', gray[0] !== bare[0], true)
    expect('pagination link is not', gray[1], bare[1])
    await page.unroute('**/dist/insufferable.css')
    await page.emulateMedia({ forcedColors: 'none' })
  }

  // The kit's proof page for a shadow root, with its reworded check.
  for (const [name, css, html] of [['shipped', SHIPPED], ['patched', all.css, PAGE]]) {
    await serve(page, css)
    if (html) await page.route('**/dev/shadow.html', (route) => route.fulfill({ contentType: 'text/html', body: html }))
    await page.goto(`${base}/dev/shadow.html`)
    await page.waitForFunction(() => !/Checking/.test(document.getElementById('summary').textContent), null, { timeout: 60_000 }).catch(() => {})
    const failed = await page.$$eval('#results .fail', (all) => all.map((li) => li.textContent.slice(0, 90)))
    see(`shadow.html ${name}`, [await page.textContent('#summary'), failed])
    if (html) expect('patched page, failures that speak of a button rule', failed.filter((l) => /button rule/.test(l)), [])
  }
})
