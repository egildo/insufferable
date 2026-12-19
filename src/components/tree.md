# Tree

A hierarchical list whose nodes open and close: `<insufferable-tree>` holding a `<ul>`, each `<li>` its row in a `<span>` and, for a parent node, its children in a `<ul>`. It follows the [APG tree view pattern](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/): vertical, single select, selection apart from focus.

```html
<insufferable-tree aria-label="Structure">
  <ul>
    <li aria-expanded="true">
      <span><small class="tag">Section</small> <span>Paola Esempio</span> <code>.envelope</code></span>
      <ul>
        <li aria-selected="true"><span><small class="tag">Paragraph</small> <span>Paola Esempio</span> <code>.name</code></span></li>
      </ul>
    </li>
  </ul>
</insufferable-tree>
```

- **It writes:** `role="tree"` on itself and `none` on the outer list; `treeitem` on each `li`, `group` on each inner `ul`; `aria-labelledby` from each node to its row, so a node is named by its row and not by its children's text too; `aria-selected="false"` on every node not selected; `aria-expanded` on parent nodes only, `false` where the app wrote none, since the pattern says an end node must not carry it; the roving `tabindex`. Level, position and set size are the browser's, computed from the nesting, as the APG's own example shows.
- **It reads:** `aria-expanded` and `aria-selected`, and watches them, so an app that writes them is followed.
- **It sends:** `--select` when a node is chosen, by a click on its row or Enter, and `--expand` when it is opened or closed, by a click on its chevron or the arrows.
- **A node is an `li`,** which cannot send a command through `commandfor`. So the element builds the same event, `new CommandEvent('command', { command, source })`, with the node as its source, and sends it to itself: the app hears it at the root, in the capture phase, as it hears a tab's. Unless the app cancels it, the element applies it.
- **Selection apart from focus.** The arrows move focus and select nothing; the APG warns against selection following focus where selecting does work, as moving a caret does. Focus is a ring on the row, selection the accent's tint, so both show at once.
- **The keyboard, as the APG lists it:** down and up move without opening or closing, and stop at the ends; right opens a closed node, moves into an open one, and does nothing on an end node; left closes an open node, or moves to the parent; Home and End go to the first and the last visible node; Enter selects. Right to left, left and right change places. Type-ahead: a character, or several in quick succession, moves to the next node whose name starts with them, wrapping. A node is found by its own name, its row without its tags.
- **The look:** the chevron is the row's `::before`, Tabler's `chevron-right`, turned down when its node is open and mirrored right to left; an end node keeps its room, so the names line up. A group sits in by `ins.tree.indent`, with a hairline down its parent's chevron, the guide. A row's last `<code>` sits at its end, and a `<data>` count after it shows only while the node is closed, as the count of its children. A row is one line: a label written in an element of its own, `<span>Paola Esempio</span>`, is cut short with an ellipsis and leaves the tag and the code their room; bare text is clipped, since an ellipsis cannot be drawn on text that is not in an element.
- **Without script:** the nested lists, all open, with no chevron.

Not built: multi-select, `*` to open every sibling (optional in the pattern), disabled nodes, nodes loaded as they open.
