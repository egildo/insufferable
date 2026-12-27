// Shared by the element-table-sort probes: the built table.js and stylesheet, patched on a copy that is only served, never written.
import { readFileSync } from 'node:fs'

const built = (path) => readFileSync(new URL(`../../../dist/${path}`, import.meta.url), 'utf8')

export const patch = (text, changes) => changes.reduce((out, [from, to]) => {
  if (!out.includes(from)) throw new Error(`patch does not apply: ${from}`)
  return out.replaceAll(from, () => to)
}, text)

export const css = (changes) => patch(built('insufferable.css'), changes)

/** Loads table.js, with the changes, on the page as it stands. */
export async function load(page, changes = []) {
  await page.unroute('**/dist/components/table.js')
  await page.route('**/dist/components/table.js', (route) => route.fulfill({ contentType: 'text/javascript', body: patch(built('components/table.js'), changes) }))
  await page.addScriptTag({ url: '/dist/components/table.js', type: 'module' })
  await page.waitForFunction(() => customElements.get('insufferable-table'))
}
