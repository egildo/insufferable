// The samples of the documents, taken from the documents by script, so that nothing is retyped.
import { readFileSync } from 'node:fs'
const root = new URL('../../..', import.meta.url)
export const doc = (name) => readFileSync(new URL(`src/components/${name}.md`, root), 'utf8')
export const fences = (name, lang = 'html') => [...doc(name).matchAll(new RegExp('^( *)```' + lang + '\\n([\\s\\S]*?)^\\1```', 'gm'))].map((m) => m[2])
export const names = ['avatar', 'breadcrumb', 'button', 'calendar', 'callout', 'card', 'chips', 'choice', 'choices', 'combobox', 'count', 'dialog', 'disclosure', 'divider', 'drawer', 'empty', 'field']
export const script = (name) => `<script type="module" src="/dist/components/${name}.js"></script>`
export const needs = { calendar: ['calendar'], combobox: ['combobox'] }
export const head = (name) => '<meta name="viewport" content="width=device-width,initial-scale=1">' + (needs[name] ?? []).map(script).join('')
// A second copy with ids of its own: every id, and what points at it, takes a 2.
export function second(html) {
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])
  let out = html
  for (const id of ids) out = out.replace(new RegExp(`((?:\\sid|\\sfor|commandfor|aria-labelledby|aria-describedby|\\slist)="(?:[^"]* )?)${id}(?=[ "])`, 'g'), `$1${id}2`).replaceAll(`getElementById('${id}')`, `getElementById('${id}2')`)
  return out
}
