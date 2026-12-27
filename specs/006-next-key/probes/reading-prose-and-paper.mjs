// Reading, citing and printing bare HTML: defaults against the kit's stylesheet.
// OUT names a folder for the PDFs and screenshots; nothing is written in the repository.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { probe } from './browser.mjs'

const out = process.env.OUT ?? join(tmpdir(), 'reading-prose')
mkdirSync(out, { recursive: true })
const html = readFileSync(new URL('./reading-prose-and-paper.html', import.meta.url), 'utf8')
const bare = html.replace(/<link [^>]*>\n/, '')
const path = '/specs/006-next-key/probes/reading-prose-and-paper.html'

const open = async (page, base, source) => {
  await page.route(`**${path}`, (route) => route.fulfill({ contentType: 'text/html', body: source }))
  await page.goto(base + path)
  await page.evaluate(() => document.fonts.ready)
  await page.unroute(`**${path}`)
}

const styles = () => Object.fromEntries(['body', 'h1', 'hgroup p', 'h2', 'h4', 'small:not([class])', 'code', 'pre', 'sup', 'mark', 'abbr', 'dfn', 'blockquote', 'figure', 'figcaption', 'dt', 'dd', 'hr', 'a', 'th', 'td', 'kbd kbd', '[role=note]', 'small.status'].map((s) => {
  const e = document.querySelector(s)
  const c = getComputedStyle(e)
  return [s, `${c.fontFamily.split(',')[0]} ${c.fontSize}/${c.lineHeight} ${c.fontWeight} ${c.fontStyle} margin ${c.marginTop} ${c.marginLeft} w${Math.round(e.getBoundingClientRect().width)}`]
}))

const sideways = () => {
  const width = document.documentElement.clientWidth
  const over = [...document.body.querySelectorAll('*')].filter((e) => {
    const range = document.createRange()
    range.selectNodeContents(e)
    return [...range.getClientRects()].some((r) => r.right > width + 1)
  }).map((e) => e.localName)
  return { viewport: width, scroll: document.documentElement.scrollWidth, over: [...new Set(over)] }
}

// The tops of the lines of the first long paragraph, as steps from one line to the next.
const steps = () => {
  const p = document.querySelector('hgroup + p')
  const tops = []
  for (const node of p.childNodes) {
    if (node.localName === 'sup') continue
    const range = document.createRange()
    range.selectNodeContents(node)
    for (const r of range.getClientRects()) if (!tops.some((t) => Math.abs(t - r.top) < 8)) tops.push(r.top)
  }
  tops.sort((a, b) => a - b)
  return tops.slice(1).map((t, i) => +(t - tops[i]).toFixed(1))
}

for (const width of [320, 1280]) {
  await probe(`width ${width}`, async ({ page, base, see, engine }) => {
    for (const [name, source] of [['bare', bare], ['kit', html]]) {
      await open(page, base, source)
      see(`${name}, all`, await page.evaluate(sideways))
      see(`${name}, without the pre`, await page.evaluate(`document.querySelector('pre').hidden = true; (${sideways})()`))
      see(`${name}, without the long address`, await page.evaluate(`document.querySelector('pre').hidden = false; document.querySelector('a[href*=autumn]').textContent = 'the notebook'; (${sideways})()`))
      see(`${name}, without either`, await page.evaluate(`document.querySelector('pre').hidden = true; (${sideways})()`))
      await open(page, base, source)
      see(`${name}, line steps with sup`, await page.evaluate(steps))
      await page.evaluate(() => document.querySelector('sup').remove())
      see(`${name}, line steps without sup`, await page.evaluate(steps))
      await open(page, base, source)
      see(`${name}, height of the page`, await page.evaluate(() => document.documentElement.scrollHeight))
      await page.screenshot({ path: join(out, `${engine}-${name}-${width}.png`), fullPage: true })
    }
  }, { viewport: { width, height: 800 } })
}

await probe('styles, and what a selection carries', async ({ page, base, see }) => {
  for (const [name, source] of [['bare', bare], ['kit', html]]) {
    await open(page, base, source)
    see(`${name} styles`, await page.evaluate(styles))
    see(`${name} selected quotation`, await page.evaluate(() => {
      const take = (s) => { getSelection().selectAllChildren(document.querySelector(s)); return getSelection().toString() }
      return { q: take('h3 ~ p:has(q)'), blockquote: take('blockquote'), pre: take('pre'), chord: take('p:has(> kbd)') }
    }))
  }
})

for (const scheme of ['light', 'dark']) {
  await probe(`print, ${scheme}`, async ({ page, base, see }) => {
    for (const [name, source] of [['bare', bare], ['kit', html]]) {
      await open(page, base, source)
      for (const printBackground of [false, true]) {
        const file = join(out, `${name}-${scheme}-${printBackground ? 'bg' : 'nobg'}`)
        const pdf = await page.pdf({ path: `${file}.pdf`, format: 'A4', printBackground, margin: { top: '15mm', bottom: '15mm', left: '15mm', right: '15mm' } })
        execFileSync('pdftoppm', ['-r', '80', '-png', `${file}.pdf`, file])
        const text = execFileSync('pdftotext', ['-layout', `${file}.pdf`, '-']).toString()
        writeFileSync(`${file}.txt`, text)
        see(`${name} bg=${printBackground}`, { pages: text.split('\f').length - 1, linkTargetInText: text.includes('example.org/preserving-pan'), linkAnnotation: pdf.includes('example.org/preserving-pan'), expansionInText: text.includes('methoxyl') })
      }
    }
  }, { engines: ['chromium'], colorScheme: scheme })
}

// Page breaks. A filler of growing height pushes one block down the page; we record every height at which it is split.
// The control adds the break rule to the same case, and must come out clean.
await probe('page breaks', async ({ page, blank, see }) => {
  const prose = 'Cook on a low heat, stirring, until it pulls away. '.repeat(8)
  const cases = {
    'heading': [`<h2>HEAD</h2><p>FIRST ${prose} LAST</p>`, 'HEAD', 'FIRST', 'h2 { break-after: avoid }'],
    'figure': [`<figure><pre>FIRST\n.\n.\n.\n.\n.</pre><figcaption>LAST caption</figcaption></figure>`, 'FIRST', 'LAST', 'figure { break-inside: avoid }'],
    'table row': [`<table><tbody><tr><td>FIRST<br>.<br>.<br>.<br>LAST</td><td>x</td></tr></tbody></table>`, 'FIRST', 'LAST', 'tr { break-inside: avoid }'],
  }
  for (const css of [false, true]) for (const [name, [block, a, b, control]] of Object.entries(cases)) for (const fixed of [false, true]) {
    const split = []
    for (let h = 850; h <= 1040; h += 10) {
      await blank(`<style>${fixed ? control : ''}</style><div style="height:${h}px"></div>${block}`, { css })
      const file = join(out, 'break.pdf')
      await page.pdf({ path: file, format: 'A4', margin: { top: '15mm', bottom: '15mm', left: '15mm', right: '15mm' } })
      const pages = execFileSync('pdftotext', ['-layout', file, '-']).toString().split('\f')
      const at = (word) => pages.findIndex((t) => t.includes(word))
      if (at(a) !== at(b)) split.push(h)
    }
    see(`${css ? 'kit' : 'bare'}, ${name}${fixed ? ', control with the break rule' : ''}: split at filler heights`, split)
  }
}, { engines: ['chromium'] })

await probe('print media: which rules apply', async ({ page, base, see }) => {
  await open(page, base, html)
  await page.emulateMedia({ media: 'print', colorScheme: 'dark' })
  see('print rules in the sheet', await page.evaluate(() => {
    const found = []
    const walk = (rules) => { for (const r of rules) { if (r.media && /print/.test(r.media.mediaText)) found.push(r.media.mediaText); if (r.cssRules) walk(r.cssRules) } }
    for (const s of document.styleSheets) walk(s.cssRules)
    return found
  }))
  see('colours under print media, dark', await page.evaluate(() => [getComputedStyle(document.documentElement).color, getComputedStyle(document.documentElement).backgroundColor, getComputedStyle(document.documentElement).printColorAdjust]))
})

// Does the long line shrink the whole printed page? The width on paper of one word, with and without the `pre`.
await probe('print: shrink to fit', async ({ page, base, see }) => {
  for (const [name, source] of [['bare', bare], ['kit', html]]) for (const [label, change] of [['with the pre', source], ['without the pre', source.replace(/<pre>.*<\/pre>/s, '')]]) {
    await open(page, base, change)
    const file = join(out, 'shrink.pdf')
    await page.pdf({ path: file, format: 'A4', margin: { top: '15mm', bottom: '15mm', left: '15mm', right: '15mm' } })
    const words = execFileSync('pdftotext', ['-bbox', file, '-']).toString()
    const [, from, to] = words.match(/<word xMin="([\d.]+)" yMin="[\d.]+" xMax="([\d.]+)" yMax="[\d.]+">Quinces</)
    see(`${name} ${label}`, { pointsWide: +(to - from).toFixed(1), endOfLinePrinted: words.includes('quince.txt') })
  }
}, { engines: ['chromium'] })

// The dark scheme chosen by the page itself, and a control with colours written by hand, which must print dark.
await probe('print: a page that is dark by its own choice', async ({ page, base, see }) => {
  for (const [label, css] of [['color-scheme: dark', ':root { color-scheme: dark }'], ['control, literal dark colours', ':root { color: #fff; background: #000; print-color-adjust: exact }']]) {
    await open(page, base, html.replace('<hgroup>', `<style>${css}</style><hgroup>`))
    for (const printBackground of [false, true]) {
      const file = join(out, `own-${label.split(/\W/)[0]}-${printBackground ? 'bg' : 'nobg'}`)
      await page.pdf({ path: `${file}.pdf`, format: 'A4', printBackground, margin: { top: '15mm', bottom: '15mm', left: '15mm', right: '15mm' } })
      execFileSync('pdftoppm', ['-r', '40', '-png', '-f', '1', '-l', '1', '-singlefile', `${file}.pdf`, file])
      see(`${label}, bg=${printBackground}`, `${file}.png`)
    }
  }
}, { engines: ['chromium'] })
