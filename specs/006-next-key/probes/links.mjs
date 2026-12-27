// Every relative link in this study and in docs/ leads to a file, and every anchor to a heading in it. Exit 1 if not.
import { existsSync, globSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../../..', import.meta.url))
const prose = (file) => readFileSync(file, 'utf8').replace(/^(```|~~~)[\s\S]*?^\1/gm, '')
const slugs = (file) => {
  const seen = new Map()
  return new Set([...prose(file).matchAll(/^#{1,6} +(.+?) *#*$/gm)].map(([, text]) => {
    const slug = text.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').toLowerCase().replace(/[^\p{L}\p{N}\p{M}_ -]/gu, '').trim().replaceAll(' ', '-')
    const n = seen.get(slug) ?? 0
    seen.set(slug, n + 1)
    return n ? `${slug}-${n}` : slug
  }))
}
let links = 0, broken = 0
for (const file of globSync(['specs/006-next-key/**/*.md', 'docs/**/*.md'], { cwd: root }).map((f) => resolve(root, f))) {
  for (const [, href] of prose(file).replace(/`[^`\n]*`/g, '').matchAll(/\]\(<?([^)\s>]+)>?(?: "[^"]*")?\)/g)) {
    if (/^[a-z][a-z+.-]*:/i.test(href)) continue
    links++
    const [path, anchor] = decodeURIComponent(href).split('#')
    const to = path ? resolve(dirname(file), path.split('?')[0]) : file
    const why = !existsSync(to) ? 'no such file'
      : !anchor || statSync(to).isDirectory() ? ''
      : to.endsWith('.md') ? (slugs(to).has(anchor) || /^L\d+/.test(anchor) ? '' : 'no such heading')
      : to.endsWith('.html') && !readFileSync(to, 'utf8').includes(`id="${anchor}"`) && !readFileSync(to, 'utf8').includes(`id=${anchor}`) ? 'no such id' : ''
    if (why) { broken++; console.log(`${file.slice(root.length)}: ${href}: ${why}`) }
  }
}
console.log(`${links} links, ${broken} broken`)
process.exitCode = broken ? 1 : 0
