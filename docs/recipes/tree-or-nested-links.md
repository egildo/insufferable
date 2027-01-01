# Tree or nested links

*Do the arrow keys look, or choose? Also searched as: tree view, sidebar navigation, nested menu, folder tree.*

**If arriving at a line costs something to wait for or undo, arrows must only look, and Enter chooses.** Where each line is a place to go, nested lists of links are enough.

## Which one

| The lines are | Write | The arrows |
| --- | --- | --- |
| Places to go | [Nested lists of links](#the-html), with folds | Leave the choice alone. Tab walks |
| One answer in a form | [Radio buttons](#an-answer-in-a-form) in nested lists | Choose, and nothing is sent until the button, or Enter |
| Many lines, several levels deep, or a choice that acts at once | [A tree](#when-a-tree-is-worth-it) | Look. Enter chooses |
| Names of passages already on the page | [Tabs](./link-tab-or-radio.md) | Choose, since showing costs nothing |

The W3C's advice is the same: let [the choice follow the arrows](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/#kbd_selection_follows_focus) only where nothing has to be waited for.

## The HTML

The server sends each page with its own link marked, and the fold that holds that link open.

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Jars · Kitchen notes</title>
<style>nav [aria-current] { font-weight: bold }</style>
<nav aria-label="Kitchen notes">
  <ul>
    <li><a href="/notes/fruit">Fruit</a></li>
    <li>
      <details open>
        <summary>Storing</summary>
        <ul>
          <li><a href="/notes/jars" aria-current="page">Jars</a></li>
          <li><a href="/notes/cellar">Cellar</a></li>
        </ul>
      </details>
    </li>
    <li><a href="/notes/labels">Labels</a></li>
  </ul>
</nav>
<h1>Jars</h1>
```

It needs no script. Tab moves from line to line, Enter follows a link, and Enter or Space opens and shuts a fold, a `details`. The links in a shut fold are out of Tab's way. In Playwright's WebKit, Tab needs Option for links.

The price is a Tab stop for every line in view, and no jump to a line by its first letter. If “Storing” is a page too, make its link the first line inside the fold: the `summary` only opens and shuts.

### An answer in a form

A piece of a page:

```html
<form method="post" action="/notes/12">
  <fieldset>
    <legend>File this note under</legend>
    <ul>
      <li><label><input type="radio" name="folder" value="drafts" checked> Drafts</label></li>
      <li>
        <label><input type="radio" name="folder" value="jam"> Jam</label>
        <ul>
          <li><label><input type="radio" name="folder" value="quince"> Quince</label></li>
        </ul>
      </li>
      <li><label><input type="radio" name="folder" value="archive"> Archive</label></li>
    </ul>
  </fieldset>
  <button>Save</button>
</form>
```

Down and Up walk all the buttons, whatever their level, and choose as they go. Nothing is sent until Save, or Enter, so the person can look about.

## What a script adds

The two samples above need no script. A table of contents whose links lead to places on the same page does: arriving at an address that ends in `#jars` should open the fold that holds that link. This is a piece of a page:

```html
<nav id="parts" aria-label="Recipe parts">
  <ul>
    <li><a href="#fruit">Fruit</a></li>
    <li>
      <details>
        <summary>Storing</summary>
        <ul>
          <li><a href="#jars">Jars</a></li>
        </ul>
      </details>
    </li>
  </ul>
</nav>
<h2 id="fruit">Fruit</h2>
<h2 id="jars">Jars</h2>
<script>
{
  const reveal = () => {
    for (const fold of document.querySelectorAll('#parts details')) {
      if ([...fold.querySelectorAll('a')].some((link) => link.href === location.href)) fold.open = true
    }
  }
  addEventListener('hashchange', reveal)
  reveal()
}
</script>
```

Without the script the fold stays shut, and the link to where the person is stays hidden.

### When a tree is worth it

A tree is a list that the arrows walk, with one Tab stop for all of it. It is worth its script when the lines are many and deep, when people work in it for long, or when choosing must act at once, as when a click files a note. HTML has no such element. The W3C's [example](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/examples/treeview-1a/) shows the script, and says it is not meant for production.

A tree sends nothing with a form: your script writes the choice into a hidden field. It is a plain list until the script runs. Where the script may not run, send radio buttons and let it put the tree in their place: we expect that to work. If in your tree an arrow chooses, [changing the page by script](./a-page-changed-by-script.md), do not add a step for Back at each press.

### What a tree must do

Check any tree against this, after the W3C's [tree view pattern](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/). It is for one choice at a time.

| Do this | Expect |
| --- | --- |
| Look at the roles | `tree` with a name; `treeitem` on each line; `group` around the lines under one |
| Look at the states | `aria-expanded` on lines with lines under them, and on no others. `aria-selected="true"` on the chosen one only |
| Tab into it | One stop: the chosen line, else the first |
| Down, Up | The next or previous line in view. Nothing opens, shuts or is chosen |
| Right | Opens a shut line. On an open one, goes to its first line |
| Left | Shuts an open line. Else goes to the line it is under |
| Home, End | The first and last line in view |
| Enter | Chooses |
| A click (not in the pattern) | Chooses. On the mark that says a line opens, opens or shuts |
| Look at it | Lines under a shut line are not shown. The chosen line and the focused line look different |
| A letter (recommended) | The next line that starts with it |
| Load lines only when a fold opens | Then each line needs `aria-level`, `aria-setsize` and `aria-posinset` |

Last, remove the line that has the focus, and see [where the focus goes](./focus-and-keys.md#give-the-focus-a-next-place).

## What the server does

| Asked for | It answers |
| --- | --- |
| A page of the notes | The whole page, with `open` on the folds around its link and `aria-current="page"` on the link |
| A `folder` that exists and may be used | Files the note, then `303` |
| Any other `folder`, or none | [`422`](./refused-by-the-server.md), and the note stays |

## The mistake

Radio buttons that send on every change.

```html wrong
<form method="post" action="/notes/12">
  <fieldset onchange="this.closest('form').requestSubmit()">
    <legend>File this note under</legend>
    <label><input type="radio" name="folder" value="drafts" checked> Drafts</label>
    <label><input type="radio" name="folder" value="jam"> Jam</label>
    <label><input type="radio" name="folder" value="archive"> Archive</label>
  </fieldset>
</form>
```

One press of Down files the note under Jam. By the arrows, nobody reaches Archive without passing Jam. Give the form a button, and drop the `onchange`.

## Tested

| | |
| --- | --- |
| Tried, 1 January 2027 | The blocks above as printed, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6 on macOS |
| Not tried | A tree built to the list, a screen reader, a phone, an installed browser; what your server does |
| To run it again, or cite it | [The check](../../specs/007-recipes/probes/tree-or-nested-links.mjs), and [how](./how-it-was-tried.md) |

## With insufferable

The [tree](../../src/components/tree.md) element takes nested lists, adds the roles and keys, and sends a command when a line is chosen.
