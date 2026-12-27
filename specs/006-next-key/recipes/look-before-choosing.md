# Let me look around before I choose

“What sits beside it? Don't move me.” **The fact that decides** is what the person must undo, or wait for, after merely arriving. If there is anything, arriving only looks, and Enter chooses. If there is nothing, the choice may follow the focus.

The near miss is a row of [tabs](../../../src/components/tabs.md) whose panels are already on the page. An arrow shows the next panel and costs nothing. A panel that must be fetched makes every arrow a wait.

## The document

Where each line is a place to go, links in nested lists are enough.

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

<script type="module">
  // Opens every branch above the line that the address names.
  const reveal = () => {
    for (const branch of document.querySelectorAll('#parts details')) {
      if ([...branch.querySelectorAll('a')].some((link) => link.href === location.href)) branch.open = true
    }
  }
  addEventListener('hashchange', reveal)
  reveal()
</script>
```

Tab looks, Enter follows, Space opens a branch. The script opens the branches above the line that the address names, so that someone who arrives by a link finds it. It marks no line as current. The address says where she was sent, and she may have scrolled away since: see [A place, an answer or a view](./place-answer-or-view.md).

The price is a Tab stop for every line, and no search by letter.

## When it must be a tree

Links stop serving when the lines are many, or when choosing acts on something else, as when it files a note. If Save files the note, a `select` or radio buttons in its form are enough: an arrow changes the answer, and nothing is sent until then (observed, radio buttons). They stop where the folders lie many levels deep, or where choosing must act at once. Plain HTML ends there: take the kit's [tree](../../../src/components/tree.md), which owns the roles and the keys, rather than write one.

```html
<p id="where">File this note under</p>
<insufferable-tree aria-labelledby="where">
  <ul>
    <li data-key="drafts" aria-selected="true"><span>Drafts</span></li>
    <li data-key="jam" aria-expanded="false">
      <span>Jam</span>
      <ul>
        <li data-key="quince"><span>Quince</span></li>
      </ul>
    </li>
    <li data-key="archive"><span>Archive</span></li>
  </ul>
</insufferable-tree>
<p role="status" id="why"></p>

<script type="module">
  const why = document.querySelector('#why')
  document.querySelector('insufferable-tree').addEventListener('command', (event) => {
    if (event.command !== '--select') return
    const locked = event.source.dataset.key === 'archive'
    if (locked) event.preventDefault()
    why.textContent = locked ? 'Archive is locked. The note stays where it was.' : ''
  })
</script>
```

- **Focus and selection** are two marks on two rows. Arrows move the first. Enter or a click moves the second, and sends the `--select` command.
- **Refused:** the app cancels that command, as above. Focus stays on the refused row, selection on the old one.
- **In a form** the tree sends nothing (observed). The same listener writes the chosen key in a hidden field, or sends it.
- **Before its script** the tree is a nested list, all open, where nothing takes the focus and nothing can be chosen (observed). The `aria-` attributes mean nothing yet. If the script may not come, write the `select`, and let the script put the tree in its place (reasoned).
- **Letters** reach open branches only. For the rest, offer a search field that opens the branch and focuses the row, and chooses nothing.
- **Drawn again:** new rows lose the focus. If it was in the tree, and only then, the app focuses the row with the same key. The new rows must already carry `aria-expanded`, `aria-selected` and `tabindex="-1"`. The [tree specimen](./look-before-choosing-tree.html) has the lines.

A fault to repair in the kit, not to copy: today Space scrolls the page, even inside a name typed quickly, and so does an arrow at either end ([observed](../probes/recipe-look-before-choosing-edges.mjs)).

## When arrows choose

Tabularius lets them, because a file seen costs nothing. The kit's tree has no such setting: the app listens for the arrows itself, and calls `navigate()` (read, `src/inspect/app.js`).

It does cost something. That function writes the address, and three arrows written that way add three steps to Back ([observed](../probes/recipe-look-before-choosing-back.mjs)). `history.replaceState()` [adds none](./README.md#writing-the-address), and the app draws the choice itself. Write it once the arrows rest: WebKit's limit on such writes is real ([observed](../probes/recipe-look-before-choosing-repaired.mjs)), and a held arrow can pass it (reasoned).

## The proof

Specimens of [the links](./look-before-choosing.html) and [the tree](./look-before-choosing-tree.html). Probes of [both blocks above](../probes/recipe-look-before-choosing-repaired.mjs), [the plain page](../probes/recipe-look-before-choosing-plain.mjs) and [the kit's tree and tabs](../probes/recipe-look-before-choosing-tree.mjs), in Playwright's Chromium 153, Firefox 155 and WebKit 26.6. The Authoring Practices leave a single-select tree [either way](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/), and warn against following [where each move waits](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/#kbd_selection_follows_focus) (read).

**Unknown:** screen readers, and Tab in installed Safari: Playwright's WebKit skipped the links without Alt.

## The view

Links first, then a tree where Enter chooses. The price is one more key. A tool whose people read every line in turn, with instant answers and Back left alone, would change my mind.
