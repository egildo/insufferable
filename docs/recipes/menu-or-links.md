# Menu or links

*What goes behind the button with three dots? Also searched as: dropdown menu, actions menu, kebab menu, navigation menu.*

**Places to go are a list of links. A passage to read is a `details`, a fold that a press opens. Only commands, such as Duplicate or Delete, make a menu**, which promises arrow keys and one Tab stop.

## Which one

| Behind the button | Write | What the keyboard is promised |
| --- | --- | --- |
| [Places to go](#places-a-list-of-links) | Links in a `popover`, a panel over the page, or a `details` | Tab, from link to link |
| [Something to read](#something-to-read-a-fold) | A `details` | The same |
| [Things to do](#things-to-do-buttons) to this one | Buttons in a `popover`, or with [a script](#what-a-script-adds) a menu | Tab, or in a menu one Tab stop and arrows |

First ask whether to hide anything. Two commands fit in a row as two buttons.

A site's menu of pages is still links: the W3C shows [site navigation without the menu role](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/#aboutthisexample). Nobody can see a menu that only a right click opens: give it a button.

## The HTML

Each is a piece of a page, and needs no script.

### Places: a list of links

```html
<button type="button" popovertarget="pages">Kitchen pages</button>
<div id="pages" popover>
  <nav aria-label="Kitchen pages">
    <ul>
      <li><a href="/batches">Cook a batch</a></li>
      <li><a href="/visits">Choose a day</a></li>
    </ul>
  </nav>
</div>
```

If the list may push the page down, put the same `nav` in a `details`.

### Something to read: a fold

```html
<details>
  <summary>Why are quinces so hard?</summary>
  <p>A quince is picked firm, and cooked slowly until it turns soft and pink.</p>
</details>
```

### Things to do: buttons

```html
<button type="button" id="actions" popovertarget="quince" aria-label="Actions for Quince">Actions</button>
<div id="quince" popover data-menu="Quince">
  <button type="button" popovertarget="quince" popovertargetaction="hide">Duplicate</button>
  <button type="button" popovertarget="quince" popovertargetaction="hide">Mark as paid</button>
  <button type="button" aria-disabled="true">Send a reminder (no address)</button>
  <button type="button" popovertarget="quince" popovertargetaction="hide">Delete</button>
</div>
<p id="said" role="status"></p>
<script>
document.addEventListener('click', (event) => {
  const item = event.target.closest('[data-menu] > button')
  if (!item || item.getAttribute('aria-disabled') === 'true') return
  document.getElementById('said').textContent = `${item.textContent}: ${item.parentElement.dataset.menu}`
})
</script>
```

**This is often enough** for a few items. Each is a Tab stop, and `popovertargetaction="hide"` closes the list after a choice. In Safari's engine, a choice by pointer loses the focus.

- **`type="button"` on every button**, or [a form around them is sent](./what-a-form-does.md#a-button-says-what-it-is).
- **One list for each row**, with an `id` made from the record's key, and the record in `data-menu`. The button's name holds the word it shows, [best at the start](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html).
- **An unavailable item** stays, [with its reason](./focus-and-keys.md#disabled-unavailable-or-absent), and your script refuses it. Write `aria-disabled`: the menu below cannot walk past `disabled`.

With no stylesheet the list opens mid-window. This puts it by its button, even at the end of a line, and greys the unavailable item:

```html
<style>
  @supports (position-area: block-end) {
    [popover] { inset: auto; margin: 0; position-area: block-end span-inline-end; position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline }
  }
  [data-menu]:popover-open { display: grid }
  [aria-disabled=true] { color: GrayText }
</style>
```

## What a script adds

**For links**, a link to this same page, and Tab past the last link, leave the list open. And [Safari does not focus a clicked button](./focus-and-keys.md#safari-does-not-focus-a-clicked-button), so Escape has none to return to. This cures all three, Tab only if the page goes on after the list.

```html
<script>
{
  const pages = document.getElementById('pages')
  const button = document.querySelector('[popovertarget=pages]')
  pages.addEventListener('click', (event) => { if (event.target.closest('a')) pages.hidePopover() })
  pages.addEventListener('beforetoggle', (event) => { if (event.newState === 'open') button.focus() })
  document.addEventListener('focusin', (event) => { if (!pages.contains(event.target) && event.target !== button) pages.hidePopover() })
}
</script>
```

**For a menu**, put this after the buttons. It gives the roles and keys of the W3C's [menu button pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/).

```html
<script>
for (const menu of document.querySelectorAll('[data-menu]')) {
  const button = document.querySelector(`[popovertarget="${menu.id}"]`)
  const items = [...menu.querySelectorAll(':scope > button')]
  let start = 0
  menu.setAttribute('role', 'menu')
  menu.setAttribute('aria-labelledby', button.id)
  button.setAttribute('aria-haspopup', 'menu')
  button.setAttribute('aria-expanded', false)
  for (const item of items) { item.setAttribute('role', 'menuitem'); item.tabIndex = -1 }
  menu.addEventListener('beforetoggle', (event) => { if (event.newState === 'open') button.focus() })
  menu.addEventListener('toggle', (event) => {
    button.setAttribute('aria-expanded', event.newState === 'open')
    if (event.newState === 'open') items.at(start).focus()
    start = 0
  })
  menu.addEventListener('click', (event) => {
    const item = event.target.closest('[role=menuitem]')
    if (item?.getAttribute('aria-disabled') === 'true') event.preventDefault()
    else if (item) menu.hidePopover()
  })
  const keys = (event) => {
    const inside = event.currentTarget === menu
    if (inside && event.key === 'Tab') return menu.hidePopover()
    if (event.ctrlKey || event.metaKey || event.altKey) return
    if (event.repeat && event.key === 'Enter') return event.preventDefault()
    if (!inside && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      event.preventDefault()
      start = event.key === 'ArrowUp' ? -1 : 0
      menu.showPopover({ source: button }) // so that it stands by the button
    }
    if (!inside) return
    const now = items.indexOf(event.target)
    const to = { ArrowDown: now + 1, ArrowUp: now - 1, Home: 0, End: -1 }[event.key]
    if (to !== undefined) { event.preventDefault(); items.at(to % items.length).focus() }
  }
  button.addEventListener('keydown', keys)
  menu.addEventListener('keydown', keys)
}
</script>
```

### What a menu must do

The sample does all but the last line.

| Do this | Expect |
| --- | --- |
| Look at the button and the menu | `aria-haspopup="menu"`, `aria-expanded` that follows, `menu` named by the button, `menuitem` on each item |
| Enter, Space, click or Down on the button; Up | Opens on the first item; on the last |
| Down, Up, Home, End | Walk the items, and wrap |
| Tab | Closes, and goes on from the button |
| Enter or a click on an item | Closes, then acts |
| The same on an unavailable item | [Reached, and does nothing](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/#keyboardinteraction) |
| Escape, or a click outside | Closes. Escape returns to the button |
| Ctrl, ⌘ or Alt with a key other than Tab | [Left to the browser](./focus-and-keys.md#some-keys-are-the-browsers) |
| A letter (optional, says the W3C) | Moves to the next item that starts with it |

## What the server does

An act that changes something is a POST. For no script at all, make the items buttons of a form with no text fields, where [Enter would press the first item](./what-a-form-does.md#enter-presses-the-first-button):

```html
<form method="post" action="/batches/12">
  <button type="button" id="more-button" popovertarget="more">More</button>
  <div id="more" popover data-menu>
    <button name="do" value="duplicate">Duplicate</button>
  </div>
</form>
```

The menu script works on it too. A `do` it knows and allows gets `303`, to a page that says so; anything else `422`. Two presses may [send it twice](./sent-twice.md).

## The mistake

```html wrong
<div role="menu" aria-label="Kitchen pages">
  <a role="menuitem" href="/batches">Cook a batch</a>
  <a role="menuitem" href="/visits">Choose a day</a>
</div>
```

A screen reader gets two menu items and no links. A menu promises arrow keys, and here Down does nothing.

## Tested

| | |
| --- | --- |
| Tried, 1 January 2027 | The blocks above as printed, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6 on macOS |
| Not tried | A screen reader, a phone, an installed or older browser; what your server does |
| To run it again, or cite it | [The check](../../specs/007-recipes/probes/menu-or-links.mjs), and [how](./how-it-was-tried.md) |

## With insufferable

The [menu](../../src/components/menu.md) element draws the menu and answers its keys. A list of links goes in the [popover](../../src/components/popover.md).
