<p align="center"><img src="docs/logo.svg" alt="insufferable" width="360"></p>

**A lean design system of UI elements, obsessed with the platform and the W3C.**

```html
<button type="button" class="solid">Keep it</button>
<details><summary>What is a quince?</summary>A hard, fragrant fruit, eaten cooked.</details>
```

With the stylesheet linked, that is a finished button and a finished disclosure. Each is native HTML, styled by its element name, and follows the system's colour scheme, light or dark, with no script. `class="solid"` marks the main button.

Where a standard or a native feature exists, insufferable uses that and nothing else: the tokens are W3C design tokens, the states are the ARIA attributes that mean them, and the elements are native markup, with a custom element only where script is needed. It ships elements, never a store. An app keeps its state however it wants, and no app needs a framework to use it.

It is written for Egildo's own tools, and published so that another tool can start from it: install it, give it a hue and a prefix, name its icons and build.

**Or take the thinking and leave the kit.** The [recipes](docs/recipes/README.md) answer one question each in plain HTML: is this a link, a tab or a radio button? What if Save is pressed twice? The row is gone, so where is the focus? Their samples work as printed, with nothing of ours, and you may copy them without asking.

## Install

```sh
npm install insufferable
```

Node 24 or later. The package ships the built stylesheet and scripts, the tokens, the sources and the build.

## Quick start

Link the stylesheet, import the elements the page uses and write HTML. Tabs need a script, so they are a custom element:

```html
<link rel="stylesheet" href="node_modules/insufferable/dist/insufferable.css">
<script type="module" src="node_modules/insufferable/dist/components/tabs.js"></script>

<insufferable-tabs aria-label="Fruit">
  <button type="button" aria-controls="apple">Apple</button>
  <button type="button" aria-controls="pear">Pear</button>
</insufferable-tabs>
<div id="apple">An apple.</div>
<div id="pear">A pear.</div>
```

## Make it yours

Three steps up, each enough on its own.

1. **Set a role in your own CSS**, after the stylesheet. Your rules are unlayered and win over every layer of ours, with no `!important`: `:root { --ins-color-accent: light-dark(#9a3d12, #f0a070); }`, or the same on `:host` when your app lives in a shadow root.
2. **Write a config and build.** `npx insufferable init` writes a starter; `npx insufferable build` composes your tokens over ours, generates a palette from your brand's hue under a contrast gate, cuts your icon font and writes one stylesheet, the fonts and every element's script under your prefix.
3. **Name your own resolver**, when the config cannot say what you need.

[guide.md](guide.md) is the reference for all three.

## Documentation

- **A question about HTML:** [the recipes](docs/recipes/README.md), one to a page, with what was tried and what was not.
- **One element:** [the list](docs/README.md#the-elements), each with its own page: what it is, when not to use it, its markup.
- **How-to guide:** [guide.md](guide.md), how an app uses it, themes it and builds its own stylesheet, with the config key by key.
- **Method:** [manual.md](manual.md), how to do UI this way, for an app and its own elements.
- **Reference:** [specs.md](specs.md), the principles, the element contract and the tokens.
- **Archive:** [decisions.md](decisions.md), dated rulings, what was considered and rejected and what was checked.
- **Everything, by what you came for:** [docs](docs/README.md), with the essays.

To see the elements, clone the repository, run `pnpm install` and `pnpm build`, serve the folder and open `dev/index.html`.

## Status

In use, and before 1.0. The elements are tried in the engines of Chrome, Firefox and Safari; an installed Firefox or Safari, a phone and a screen reader have not been tried. For the recipes, there is [a list of what nobody has tried](docs/recipes/how-it-was-tried.md#what-nobody-has-tried). The stylesheet leans on the platform of 2026: Invoker Commands, popover, anchor positioning, `light-dark()` and custom states. The kit carries one fallback, the tooltip's, to be deleted when the platform catches up. The [changelog](CHANGELOG.md) has every release.

## Working on it

```sh
pnpm install
pnpm build
pnpm typecheck
pnpm test
```

## License

[MIT](LICENSE)
