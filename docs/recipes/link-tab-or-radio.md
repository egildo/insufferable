# Link, tab or radio button

*Should this be a page, a tab or a choice in a form? Also searched as: tabs or links, tabs with a URL.*

**If somebody may want to send it to another, make it a page and a link.** If the server must be told, it is a form field, such as a radio button. A tab only swaps one passage for another.

## Which one

Ask in this order.

| Ask | If yes, it is | Write |
| --- | --- | --- |
| Must somebody who opens this address afresh see this? | a place | a page, and a link to it |
| Must the server be told? | an answer | a field in a form, such as a radio button |
| Is it the same list, drawn another way? | a setting | radio buttons, and [one list](#one-list-drawn-two-ways) |
| Is it all on the page already, and may a reload forget it? | a passage of this page | headings, one under the other. Tabs only if the passages are long, and nobody needs two at once or a link to one |

### What each one promises

| | A link | A radio button | A tab |
| --- | --- | --- | --- |
| Ctrl or Cmd with a click | opens a new tab | opens none | opens none |
| Arrow keys | leave you on the same page | move the choice | move to another tab and show its panel |
| Choosing changes the address | yes | not until the form is sent | no |
| Back | the page before, its title and its scroll | after sending: the form, with the choice made | leaves the page |
| Reload | the same page | Firefox keeps an unsent choice, Chromium and WebKit drop it | the first tab again |
| Title | the new page's own | once sent, that of the page that answers | does not change |
| A form around it sends | nothing of it | the choice | nothing of it, if the button says `type="button"` |
| Without script | works | works | every panel shows, and the buttons do nothing |

A panel is the passage a tab shows. The tab column is a small tab list written after the W3C's [ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/). In it an arrow also chooses the tab it lands on, which they recommend when the panel can show at once.

### One record with several views

A batch of jam has Details, History, Files and Notes. Somebody will want to send a colleague the History, or open the Files beside the Notes. So each view is a page with an address, and the four words are links, whatever they look like.

### The near misses

- **List or Timeline** looks like two tabs, but it is one list drawn two ways. Give each tab its own panel and the list is written twice: a line ticked in one is not ticked in the other. It is [below](#one-list-drawn-two-ways).
- **Tabs that stand in for a field** look like a choice and send no choice.

## The HTML

This is the Details page. The other three differ in their title, their content and the link that carries the mark.

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Details · Damson jam, 2 September</title>

<h1>Damson jam, 2 September</h1>
<nav aria-label="Views of this batch">
  <ul class="views">
    <li><a href="/batches/12" aria-current="page">Details</a></li>
    <li><a href="/batches/12/history">History</a></li>
    <li><a href="/batches/12/files">Files</a></li>
    <li><a href="/batches/12/notes">Notes</a></li>
  </ul>
</nav>
<p>Three jars, on the top shelf.</p>

<form action="/batches/12/label">
  <fieldset>
    <legend>Print a label</legend>
    <label><input type="radio" name="size" value="small" checked> Small</label>
    <label><input type="radio" name="size" value="large"> Large</label>
  </fieldset>
  <button>Print</button>
</form>
```

It works with no script and no stylesheet. `aria-current="page"` marks the link to [the page you are on](https://www.w3.org/TR/wai-aria-1.2/#aria-current), and the link keeps its `href`. With no stylesheet nothing shows which link is current.

### Links drawn as a strip

Add this to each of the four pages.

```html
<style>
  .views { display: flex; flex-wrap: wrap; padding: 0; list-style: none; border-bottom: 1px solid }
  .views a { display: block; padding: .5rem 1rem calc(.5rem + 3px); color: inherit; text-decoration: none }
  .views [aria-current] { padding-bottom: .5rem; border-bottom: 3px solid; font-weight: bold }
</style>
```

The current view has a thicker line and bolder words, so colour is not the only mark. On a narrow screen the links wrap.

### One list, drawn two ways

This goes in the History page. The style reads the radio button, so it needs no script and sends nothing.

```html
<style>
  .history:has([value=timeline]:checked) ol { list-style: none; padding-inline-start: 1rem; border-inline-start: 3px solid }
</style>
<section class="history">
  <h2>History</h2>
  <fieldset>
    <legend>Show as</legend>
    <label><input type="radio" name="as" value="list" checked> List</label>
    <label><input type="radio" name="as" value="timeline"> Timeline</label>
  </fieldset>
  <ol role="list">
    <li>2 September: three jars made</li>
    <li>9 November: one jar opened</li>
  </ol>
</section>
```

Opened afresh, it is a list again, though Back, or a reload in Firefox, may keep the timeline. Give a second such list its own `name`. If somebody will want to send the timeline, it is a place after all: write two links, the second to `/batches/12/history?as=timeline`.

## What a script adds

Links and radio buttons need none.

Tabs need one, to write the roles (what tells a screen reader that these are tabs), hide the other panels and answer the arrows. It can keep the chosen tab after the `#` in the address, but the browser [does not send that part to the server](https://www.rfc-editor.org/rfc/rfc3986#section-3.5), which cannot send the right panel first.

A script that [swaps pages without loading them](./a-page-changed-by-script.md) owes what the browser gave for nothing: the address, the title, the focus, the scroll and Back.

## What the server does

| Asked for | Answer |
| --- | --- |
| `/batches/12` | The whole Details page: its own title, the mark on Details |
| `/batches/12/history`, `/files`, `/notes` | The same, each with its own title, content and mark |

## The mistake

Links to four pages, dressed as tabs for a screen reader.

```html wrong
<div role="tablist" aria-label="Views of this batch">
  <a role="tab" aria-selected="true" href="/batches/12">Details</a>
  <a role="tab" aria-selected="false" href="/batches/12/history">History</a>
</div>
```

The browser now hands these to a screen reader as two tabs, and no links. A tab promises that the arrow keys move along the strip, and here Right does nothing. Space does not follow it either. We expect somebody who is told “tab” to try both.

## Tested

| | |
| --- | --- |
| Tried, 1 January 2027 | The blocks above as printed, and a small tab list written in the check, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6 on macOS |
| Not tried | An installed browser, a screen reader, a phone, a middle click, a contrast theme |
| To run it again, or cite it | [The check](../../specs/007-recipes/probes/link-tab-or-radio.mjs), and [how](./how-it-was-tried.md) |

## With insufferable

The [tabs](../../src/components/tabs.md) element is a tab list. It has no drawing for links: use the CSS above.
