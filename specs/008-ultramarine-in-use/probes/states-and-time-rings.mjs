// Walks every page of dev/ with Tab, paints each focus ring magenta and counts how much of it reaches the screen.
//   SLOTS=4 node … <folder> [width] [back] [page…]
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import { probe } from '../../006-next-key/probes/browser.mjs'
const [folder, width = '1000', dir = 'fwd', ...only] = process.argv.slice(2)
mkdirSync(folder, { recursive: true })
const pages = readdirSync(new URL('../../../dev', import.meta.url)).filter((f) => f.endsWith('.html') && f !== 'shadow.html').filter((f) => !only.length || only.includes(f.slice(0, -5)))
await probe(`rings ${width} ${dir}`, async ({ page, base, see, engine }) => {
  const found = []
  for (const file of pages) {
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
    await page.goto(`${base}/dev/${file}`); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(250)
    if (dir === 'back') await page.evaluate(() => { const end = document.createElement('button'); end.id = 'zz'; end.textContent = 'end'; document.body.append(end); end.focus() })
    const seen = new Set(); let walked = 0, repeats = 0
    for (let i = 0; i < 260 && repeats < 3; i++) {
      await page.keyboard.press(dir === 'back' ? 'Shift+Tab' : 'Tab')
      const at = await page.evaluate(() => {
        let el = document.activeElement
        while (el?.shadowRoot?.activeElement) el = el.shadowRoot.activeElement
        if (!el || el === document.body || el.id === 'zz') return null
        const drawn = (e) => { const s = getComputedStyle(e); return s.outlineStyle !== 'none' && s.opacity !== '0' && parseFloat(s.outlineWidth) > 0 && !/rgba\(0, 0, 0, 0\)|transparent/.test(s.outlineColor) }
        const ring = [el, ...el.querySelectorAll(':scope > span'), el.parentElement, el.parentElement?.parentElement].find((e) => e && drawn(e))
        const path = (e) => { const p = []; for (; e && e !== document.body; e = e.parentElement) p.unshift(`${e.localName}${e.id ? '#' + e.id : ''}:${[...e.parentElement?.children ?? []].indexOf(e)}`); return p.join('>') }
        const name = `${el.closest('section[id]')?.id ?? ''} ${el.localName}${el.type ? '[' + el.type + ']' : ''}${el.className ? '.' + el.className : ''} "${String(el.getAttribute('aria-label') || el.textContent || el.value || '').trim().slice(0, 30)}"`
        if (!ring) return { key: path(el), name, none: true }
        ring.style.setProperty('outline-color', 'rgb(255,0,255)', 'important'); ring.style.setProperty('transition', 'none', 'important')
        window.__ring = ring
        // what clips: the window, or the nearest box that scrolls or hides and does not hold the whole ring
        const clip = (() => { const r = ring.getBoundingClientRect(), s = getComputedStyle(ring), g = parseFloat(s.outlineOffset) + parseFloat(s.outlineWidth)
          const out = (b) => r.left - g < b.left - .5 || r.top - g < b.top - .5 || r.right + g > b.right + .5 || r.bottom + g > b.bottom + .5
          for (let e = ring.parentElement; e && e !== document.body && e !== document.documentElement; e = e.parentElement) if (getComputedStyle(e).overflow !== 'visible' && out(e.getBoundingClientRect())) return e.localName + (e.className ? '.' + e.className : '')
          return out({ left: 0, top: 0, right: innerWidth, bottom: innerHeight }) ? 'window' : '' })()
        const r = ring.getBoundingClientRect(), s = getComputedStyle(ring)
        return { key: path(el), name, clip, x: r.x, y: r.y, w: r.width, h: r.height, off: parseFloat(s.outlineOffset), ow: parseFloat(s.outlineWidth), rad: parseFloat(s.borderTopLeftRadius) || 0, vw: innerWidth, vh: innerHeight }
      })
      if (!at) continue
      if (seen.has(at.key)) { repeats++; continue }
      seen.add(at.key); walked++
      if (at.none) { found.push({ file, name: at.name, none: true }); continue }
      await page.waitForTimeout(30)
      const grow = at.off + at.ow, out = { x: at.x - grow, y: at.y - grow, w: at.w + 2 * grow, h: at.h + 2 * grow }
      const shot = await page.screenshot({ scale: 'css' })
      const cut = await page.evaluate(async ({ data, out, ow, rad }) => {
        const img = new Image(); img.src = 'data:image/png;base64,' + data; await img.decode()
        const c = new OffscreenCanvas(img.width, img.height).getContext('2d'); c.drawImage(img, 0, 0)
        const magenta = (x, y) => { if (x < 0 || y < 0 || x >= img.width || y >= img.height) return false
          const [r, g, b] = c.getImageData(x, y, 1, 1).data; return r > 170 && b > 170 && g < 130 }
        // any pixel of the stroke, across its width and one to each side, for rounding
        const hit = (x, y, dx, dy) => { for (let k = -1; k <= 1; k++) if (magenta(Math.round(x + dx * k - .5), Math.round(y + dy * k - .5))) return true; return false }
        const inset = Math.min(rad + ow + 2, out.w / 3, out.h / 3), sides = {}
        for (const [side, horizontal, fixed] of [['top', 1, out.y + ow / 2], ['bottom', 1, out.y + out.h - ow / 2], ['left', 0, out.x + ow / 2], ['right', 0, out.x + out.w - ow / 2]]) {
          const from = (horizontal ? out.x : out.y) + inset, to = (horizontal ? out.x + out.w : out.y + out.h) - inset
          let n = 0, miss = 0
          for (let p = from; p <= to; p += Math.max(1, (to - from) / 40)) { n++; if (!(horizontal ? hit(p, fixed, 0, 1) : hit(fixed, p, 1, 0))) miss++ }
          if (n && miss / n > .1) sides[side] = Math.round(100 * miss / n)
        }
        return sides
      }, { data: shot.toString('base64'), out, ow: at.ow, rad: at.rad })
      if (Object.keys(cut).length) {
        const x = Math.max(0, Math.min(out.x - 12, at.vw - 20)), y = Math.max(0, Math.min(out.y - 12, at.vh - 20))
        const name = `${file.slice(0, -5)}-${width}-${dir}-${walked}`
        await page.screenshot({ path: `${folder}/${name}.png`, clip: { x, y, width: Math.max(20, Math.min(out.w + 24, at.vw - x, 700)), height: Math.max(20, Math.min(out.h + 24, at.vh - y, 300)) } })
        found.push({ file, name: at.name, cut, by: at.clip, shot: name })
      }
      await page.evaluate(() => { window.__ring?.style.removeProperty('outline-color') })
    }
    see(file, `${walked} stops, ${found.filter((f) => f.file === file).length} flagged`)
  }
  writeFileSync(`${folder}/rings-${width}-${dir}.json`, JSON.stringify(found, null, 1))
  for (const f of found) console.log(' ', f.file, f.name, f.none ? 'NO RING' : JSON.stringify(f.cut), f.by || 'OTHER', f.shot ?? '')
}, { engines: [process.env.ENGINE ?? 'chromium'], viewport: { width: +width, height: 700 } })
