# Tabs, folds or headings

*Show it all, or let people open a part? Also searched as: tabs or accordion, link to closed details.*

**Keep it all on the page, under headings, until it is too long. Then fold each part by itself, with its `id` after the `summary`, so that a link opens it.**

## Which one

| Who comes | Write | What it takes away |
| --- | --- | --- |
| Most read most of it, or compare passages | [headings](#headings) | nothing, but the page is long |
| Most want one part, some want two | [separate folds](#folds), which are `details` elements | a press for each part |
| Each wants exactly one short part | folds that [share a `name`](#a-shared-name) | two open at once |
| They switch the view of a tool, and never need two at once | [tabs](#what-a-script-adds) | two at once. In older browsers also links and Find |

If each part deserves its own address, make it [a page and a link](./link-tab-or-radio.md). GOV.UK [advises against tabs](https://design-system.service.gov.uk/components/tabs/#when-not-to-use-this-component) for reading in order or comparing.

| | Headings | Separate folds | Shared `name` | Tabs, as below |
| --- | --- | --- | --- | --- |
| A link opens a passage | yes | yes | yes, and closes yours | in newer browsers |
| Find in the page reaches it | yes | in [newer browsers](https://github.com/mdn/browser-compat-data/blob/main/html/elements/details.json) | the same | we expect so, in [newer ones](https://github.com/mdn/browser-compat-data/blob/main/html/global_attributes.json) |
| On paper | all | all, with one line of CSS | the same | all, with one line of CSS |
| Two passages side by side or one under the other | yes | yes | no | no |

## The HTML

### Headings

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Quince paste, two ways</title>
<h1>Quince paste, two ways</h1>
<ul>
  <li><a href="#portugal">Portugal</a></li>
  <li><a href="#spain">Spain</a></li>
</ul>
<h2 id="portugal">Portugal</h2>
<p>Cook the quinces whole, then peel them.</p>
<h2 id="spain">Spain</h2>
<p>Peel first, then cook with a glass of water.</p>
```

### Folds

This is a piece of a page. It needs no script.

```html
<style>
  details :target { scroll-margin-block-start: 8rem }
  @media print { details::details-content { content-visibility: visible } }
</style>
<p>With cheese, make <a href="#spain">the Spanish one</a>.</p>
<details>
  <summary>Portugal</summary>
  <div id="portugal"><p>Cook the quinces whole, then peel them.</p></div>
</details>
<details>
  <summary>Spain</summary>
  <div id="spain"><p>Peel first, then cook with a glass of water.</p></div>
</details>
```

**The `id` goes inside the fold, after the `summary`.** A link opens the folds its target [lies in](https://html.spec.whatwg.org/multipage/interaction.html#ancestor-revealing-algorithm). The `details`, the `summary` and a heading in the `summary` do not lie in the part that folds.

**The first line of CSS keeps the title in view.** A link brings its target to the top of the window, which would cut off the `summary` above it. A title that wraps to many lines needs more than `8rem`.

**The second line prints closed folds.** Before [Chrome 131, Firefox 143 or Safari 18.4](https://github.com/mdn/browser-compat-data/blob/main/css/selectors/details-content.json), we expect the browser to drop that rule and print them closed.

Which folds are open is not in the address. After a reload they are closed again. Even the one the address names may stay closed in Chromium, until a link opens it.

### A shared name

Add `name="way"` to each `details`, and opening one closes the others. Use it only when nobody wants two. The standard warns that this [can frustrate people](https://html.spec.whatwg.org/multipage/interactive-elements.html#the-details-element) who do. Before [Chrome 120, Firefox 130 or Safari 17.2](https://github.com/mdn/browser-compat-data/blob/main/html/elements/details.json), we expect the name to be ignored, so several can be open. Nothing else is lost.

## What a script adds

Tabs need a script. Without it both passages show and the buttons do nothing. A panel is the passage a tab shows.

A link cannot reach a panel hidden with plain `hidden`. **Hide it with `hidden="until-found"` instead**: the browser then shows it when a link or Find leads inside, and fires `beforematch`, so that you can select the tab. Chrome 102 and Firefox 148 have it; Safari 26.2 has it [only partly](https://github.com/mdn/browser-compat-data/blob/main/html/global_attributes.json), and does not scroll to a match.

```html
<p>See <a href="#jar">how to keep it in a jar</a>.</p>
<div id="tabs" aria-label="Where to keep it">
  <button type="button" data-panel="in-paper">In paper</button>
  <button type="button" data-panel="in-a-jar">In a jar</button>
</div>
<div id="in-paper"><p>Wrap each block in baking paper.</p></div>
<div id="in-a-jar"><p id="jar">Pour it hot into a wide jar.</p></div>
<style>
  [aria-selected=true] { font-weight: bold; text-decoration: underline }
  @media print { [role=tabpanel] { display: block; content-visibility: visible } }
</style>
<script>
{
  const list = document.getElementById('tabs'), tabs = [...list.children]
  const panel = (tab) => document.getElementById(tab.dataset.panel)
  const show = (chosen) => {
    for (const tab of tabs) {
      tab.setAttribute('aria-selected', tab === chosen)
      tab.tabIndex = panel(tab).tabIndex = tab === chosen ? 0 : -1
      if (tab === chosen) panel(tab).removeAttribute('hidden')
      else panel(tab).setAttribute('hidden', 'until-found')
    }
  }
  list.role = 'tablist'
  for (const tab of tabs) {
    tab.role = 'tab'
    tab.id = `${tab.dataset.panel}-tab`
    tab.setAttribute('aria-controls', tab.dataset.panel)
    panel(tab).role = 'tabpanel'
    panel(tab).setAttribute('aria-labelledby', tab.id)
    tab.addEventListener('click', () => show(tab))
    panel(tab).addEventListener('beforematch', () => show(tab))
  }
  list.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const i = tabs.indexOf(event.target)
    const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[event.key]
    if (to === undefined) return
    event.preventDefault()
    const tab = tabs.at(to % tabs.length)
    tab.focus()
    show(tab)
  })
  const target = document.querySelector(':target') // a link followed before the script ran
  const linked = tabs.find((tab) => panel(tab).contains(target))
  show(linked ?? tabs[0])
  if (linked) target.scrollIntoView()
}
</script>
```

This follows the [tab pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/) for a short strip read from left to right. The chosen tab is not in the address, so a reload may show the linked panel or the first one.

## The mistake

```html wrong
<p><a href="#spain">The Spanish one</a></p>
<details id="spain">
  <summary>Spain</summary>
  <p>Peel first, then cook with a glass of water.</p>
</details>
```

The link changes the address and scrolls to the title. The fold stays closed, and no error says why.

## Tested

| | |
| --- | --- |
| Tried, 1 January 2027 | The blocks above as printed, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6 on macOS. Paper was the browser's print style |
| Not tried | Find in the page, which no tool here can press; an older browser; a real printer; a screen reader; tabs read from right to left |
| To run it again, or cite it | [The check](../../specs/007-recipes/probes/tabs-folds-or-headings.mjs), and [how](./how-it-was-tried.md) |

## With insufferable

The same folds, drawn by [disclosure](../../src/components/disclosure.md), whose stylesheet has both lines of CSS. [Tabs](../../src/components/tabs.md) is an element with its own script, which links do not reach.
