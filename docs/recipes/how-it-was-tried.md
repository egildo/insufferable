# How it was tried

*What “tested” means on these pages, and what it does not.*

**Each page has a check that takes its code out of the page, as printed, and runs it in three browser engines with no stylesheet.** What a page says will happen has been seen to happen there. Where it has not, the page says “We expect”.

## The engines

Playwright's Chromium 153, Firefox 155 and WebKit 26.6, on macOS. They are the engines of Chrome, Firefox and Safari, and not the browsers a person has installed. Where an installed browser was tried too, the page names it.

One habit of the tool changes results. Playwright switches off the back/forward cache, the store in which a browser keeps the last page alive. So “after Back” on these pages means a page built again, unless the page says it was kept alive. Built again is the harder case for a script, which must draw everything once more. Kept alive is the harder case for a secret: a typed password was still there.

## What nobody has tried

- **A screen reader.** Where a page says what is announced, it goes by the standards and by the accessibility tree, which is what the browser hands over. Nobody has listened.
- **An installed Safari or Firefox.**
- **A phone**, or a finger on any screen.
- **A real Windows contrast theme.**
- **An input method** that composes a word, as for Japanese.
- **A person** at work with any of it.

If you try one of these, [tell us what you found](https://codeberg.org/egildo/insufferable/issues).

## Running a check

From a clone, with Node 24 or later and a copy of Playwright with its three browsers:

```sh
node specs/007-recipes/probes/decimal-numbers.mjs
```

The check has the name of its page. Each line says `holds` or `FAILS`.

## Citing a page

Give the title, “insufferable, recipes”, the day you read it, and an address with a commit in it, since a page changes when a browser does. Codeberg shows that address under “Permalink”.

> “Decimal numbers”, insufferable, recipes. Read on 1 January 2027. `https://codeberg.org/egildo/insufferable/src/commit/<the commit>/docs/recipes/decimal-numbers.md`
