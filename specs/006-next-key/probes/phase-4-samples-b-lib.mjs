// Samples cut out of the documents, nothing retyped. blocks('tabs') gives the html fences of src/components/tabs.md.
import { readFileSync } from 'node:fs'
const root = new URL('../../..', import.meta.url)
export const read = (file) => readFileSync(new URL(file, root), 'utf8')
export const fences = (file, lang) => [...read(file).matchAll(/^( *)```(\w+)\n([\s\S]*?)^ *```/gm)].filter((m) => m[2] === lang).map((m) => m[3].replace(new RegExp(`^${m[1]}`, 'gm'), ''))
export const blocks = (name, lang = 'html') => fences(`src/components/${name}.md`, lang)
export const names = ['icon','kbd','link','listbox','log','menu','meter','pagination','popover','progress','properties','segmented','shell','skeleton','slider','spinner','splitter','status','table','tabs','tag','toast','toolbar','tooltip','tree']
export const scripts = { icon: ['icon'], menu: ['menu', 'icon'], pagination: ['icon'], properties: ['icon'], shell: ['toolbar', 'splitter', 'shell', 'icon'], splitter: ['splitter'], table: ['table'], tabs: ['tabs'], toolbar: ['toolbar'], tooltip: ['tooltip', 'icon'], tree: ['tree'] }
export const tag = (list) => list.map((n) => `<script type="module" src="/dist/components/${n}.js"></script>`).join('')
