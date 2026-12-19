# insufferable

A lean design system of UI elements, obsessed with the platform and the W3C. Where a standard or a native feature exists, it uses that and nothing else: the tokens are W3C design tokens, the states are the ARIA attributes that mean them, the elements are native markup with a custom element only where script is needed. It ships elements, never a store. An app keeps its state however it wants, and no app needs a framework to use it.

It is written for Egildo's own tools, and published so that another tool can start from it: install it, give it a hue and a prefix, name its icons, and build.

## Install

```sh
npm install insufferable
```

Node 24 or later. The package ships the built stylesheet and scripts, the tokens, the sources and the build.

## A first page

Link the stylesheet, import the elements the page uses, write HTML.

```html
<link rel="stylesheet" href="node_modules/insufferable/dist/insufferable.css">
<script type="module" src="node_modules/insufferable/dist/components/tabs.js"></script>

<insufferable-tabs aria-label="Fruit">
  <button aria-controls="apple">Apple</button>
  <button aria-controls="pear">Pear</button>
</insufferable-tabs>
<div id="apple">An apple.</div>
<div id="pear">A pear.</div>

<button class="solid">Keep it</button>
<details><summary>What is a quince?</summary>A hard, fragrant fruit, eaten cooked.</details>
```

Most of the system is native markup: a `button`, a `details`, a `dialog`, a `select`, each styled by its element name. The page follows the system's colour scheme, light or dark, with no script.

## Make it yours

Three steps up, each enough on its own.

1. **Set a role in your own CSS**, after the stylesheet. Your rules are unlayered and win over every layer of ours, with no `!important`: `:root { --ins-color-accent: light-dark(#9a3d12, #f0a070); }`, or the same on `:host` when your app lives in a shadow root.
2. **Write a config and build.** `npx insufferable init` writes a starter; `npx insufferable build` composes your tokens over ours, generates a palette from your brand's hue under a contrast gate, cuts your icon font, and writes one stylesheet, the fonts and every element's script under your prefix.
3. **Name your own resolver**, when the config cannot say what you need.

`guide.md` is the reference for all three.

## The docs

| Doc | What it is |
|---|---|
| [manual.md](./manual.md) | How to do UI this way: the method, for an app and its own elements |
| [guide.md](./guide.md) | How an app uses it, themes it, and builds its own stylesheet: the config, key by key |
| [specs.md](./specs.md) | The reference: principles, the element contract, the tokens |
| [decisions.md](./decisions.md) | The archive: dated rulings, what was considered and rejected, what was checked |

Each element is told by its document, `src/components/<element>.md`, beside its code, and shown by its page, `dev/<element>.html`: every stylesheet has a page of its name, which a test holds. Serve the folder and open `dev/index.html`.

## Status

Version 0.1, in use. The elements are checked in Chrome; Firefox and Safari are not checked yet, and the stylesheet leans on the platform of 2026: Invoker Commands, popover, anchor positioning, `light-dark()`, `@scope`, custom states. The kit carries one fallback, the tooltip's, to be deleted when the platform catches up. The changelog is `CHANGELOG.md`.

MIT.
