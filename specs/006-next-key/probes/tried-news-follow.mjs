// "Log": three versions of the script that follows the end, against a reader who leaves a fast stream, a log that drops its oldest lines, a box that shrinks and a box that closes.
// Run: node specs/006-next-key/probes/tried-news-follow.mjs
import { probe } from './browser.mjs'

const first = `let atEnd = true, last = 0;
const follow = () => { if (atEnd) box.scrollTop = box.scrollHeight; };
box.addEventListener('scroll', () => {
  const end = box.scrollHeight - box.scrollTop - box.clientHeight < 2;
  atEnd = end || (atEnd && box.scrollTop >= last);
  last = box.scrollTop;
});
new ResizeObserver(follow).observe(box);`
const worker = `let atEnd = true, last = 0;
const follow = () => {
  if (box.clientHeight && box.scrollTop < last && box.scrollHeight - box.scrollTop - box.clientHeight >= 2) atEnd = false;
  if (atEnd) { box.scrollTop = box.scrollHeight; if (box.clientHeight) last = box.scrollTop; }
};
box.addEventListener('scroll', () => {
  const end = box.scrollHeight - box.scrollTop - box.clientHeight < 2;
  atEnd = end || (atEnd && box.scrollTop >= last);
  last = box.scrollTop;
});
new ResizeObserver(follow).observe(box);`
const looks = `let atEnd = true, last = 0;
const look = () => {
  const end = box.scrollHeight - box.scrollTop - box.clientHeight < 2;
  if (box.clientHeight) atEnd = end || (atEnd && box.scrollTop >= last);
  last = box.scrollTop;
};
const follow = () => { look(); if (atEnd) { box.scrollTop = box.scrollHeight; last = box.scrollTop; } };
box.addEventListener('scroll', look);
new ResizeObserver(follow).observe(box);`
const versions = { first, worker, looks, 'looks, no anchoring': `box.style.overflowAnchor = 'none';` + looks }
const page_ = (script) => `<style>#run { block-size: 300px; inline-size: 300px; overflow: auto }</style><div id="run" role="log" aria-live="off" aria-label="Print run" tabindex="0"><ol class="log"></ol></div>
<script>const box = document.getElementById('run'), ol = box.firstElementChild; ${script}
let n = 0
window.put = () => ol.insertAdjacentHTML('beforeend', '<li><time datetime="10:43">10:43</time> <small class="status ok">Done</small> <span>' + (n++ % 3 ? 'Printed a label' : 'Printed a label, and this one needs a second line and perhaps a third') + '</span></li>')
window.add = (k = 1) => { while (k--) { put(); follow() } }
window.roll = () => { put(); ol.firstElementChild.remove(); follow() }
window.gap = () => Math.round(box.scrollHeight - box.scrollTop - box.clientHeight)</script>`

await probe('following the end, three versions', async ({ page, blank, see, expect, engine }) => {
  const wait = (ms = 150) => page.waitForTimeout(ms)
  for (const [name, script] of Object.entries(versions)) {
    const kept = name.startsWith('looks')
    await blank(page_(script))
    await page.evaluate(() => document.fonts.ready)
    await page.evaluate(() => add(60)); await wait(400)
    expect(`${name}: at the end`, await page.evaluate(() => gap() < 2), true)
    // a log that drops its oldest lines, one at each frame and several in one
    await page.evaluate(async () => { for (let i = 0; i < 30; i++) { roll(); if (i % 3) roll(); await new Promise(requestAnimationFrame) } }); await wait()
    const rolled = await page.evaluate(() => gap() < 2)
    see(`${name}: dropping the oldest, still at the end`, rolled)
    await page.evaluate(() => { box.scrollTop = 1e7 }); await wait()
    await page.evaluate(() => { add(); box.style.blockSize = '200px' }); await wait()
    see(`${name}: a box that shrinks as a line lands, at the end`, await page.evaluate(() => gap() < 2))
    await page.evaluate(() => { box.style.inlineSize = '200px'; add() }); await wait()
    see(`${name}: narrower, at the end`, await page.evaluate(() => gap() < 2))
    await page.evaluate(() => { box.style.inlineSize = '500px'; add() }); await wait()
    see(`${name}: wider, at the end`, await page.evaluate(() => gap() < 2))
    await page.evaluate(() => { box.style.inlineSize = '300px'; box.style.blockSize = '300px'; box.scrollTop = 1e7 }); await wait()
    const closed = []
    for (let i = 0; i < 4; i++) {
      await page.evaluate(() => { box.style.display = 'none' }); await wait()
      await page.evaluate(() => add(20)); await wait()
      await page.evaluate(() => { box.style.display = '' }); await wait()
      closed.push(await page.evaluate(() => gap() < 2))
    }
    see(`${name}: closed four times, at the end`, closed)
    await page.evaluate(() => { box.scrollTop -= 200 }); await wait()
    await page.evaluate(() => { box.style.display = 'none' }); await wait()
    await page.evaluate(() => add(5)); await page.evaluate(() => { box.style.display = '' }); await wait()
    see(`${name}: gone up and closed, not taken to the end`, await page.evaluate(() => gap() > 2))
    const b = await page.locator('#run').boundingBox()
    await page.mouse.move(b.x + 100, b.y + 100)
    for (const every of [16, 33, 100]) for (const how of ['add', 'roll']) {
      let got = 0
      for (let k = 0; k < 10; k++) {
        await page.evaluate(() => { box.scrollTop = 1e7 }); await wait(100); await page.evaluate(() => add()); await wait(100)
        await page.evaluate(([ms, how]) => { window.timer = setInterval(() => window[how](), ms) }, [every, how])
        await wait(100)
        const lost = await page.evaluate(() => gap() >= 2)
        for (let i = 0; i < 5; i++) { await page.mouse.wheel(0, -8); await wait(30) }
        await wait(300)
        await page.evaluate(() => clearInterval(timer)); await wait(100)
        got += !lost && await page.evaluate(() => gap() > 2)
      }
      see(`${name}: she got away, of ten, at ${every} ms, ${how}`, got)
    }
  }
})
