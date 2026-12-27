# The Authoring Practices against the map

## The answer

One pattern of thirty is missing: the menubar. Among the seven practice pages, hiding semantics is missing whole, and four others have a part that no row touches. Everything else has a row or an omission with its reason.

## What I saw

- *Read*: the [pattern index](https://www.w3.org/WAI/ARIA/apg/patterns/) links thirty patterns, and the [practices index](https://www.w3.org/WAI/ARIA/apg/practices/) seven pages, all listed below.
- *Reasoned*: each verdict is my match of a page to a row of the [map](../../map.md) or its four accounts. “Row” means the person's task is answered, not that every clause of the pattern is.

| Page | Verdict | Account | Row, or what is absent |
| --- | --- | --- | --- |
| [accordion](https://www.w3.org/WAI/ARIA/apg/patterns/accordion/) | Row | [reading](../../map/reading.md) | “I only want the Spanish one” |
| [alert](https://www.w3.org/WAI/ARIA/apg/patterns/alert/) | Row | [telling](../../map/telling.md) | “It says it could not save” |
| [alertdialog](https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/) | Row | [telling](../../map/telling.md) | “Delete the notebook, for all of us” |
| [breadcrumb](https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/) | Row | [reading](../../map/reading.md) | “Where does this page sit?” |
| [button](https://www.w3.org/WAI/ARIA/apg/patterns/button/) | Row | [working](../../map/working.md) | “Bold does nothing” |
| [carousel](https://www.w3.org/WAI/ARIA/apg/patterns/carousel/) | Omitted: a plain list shows the pictures, later slides go unseen, no real task yet | [reading](../../map/reading.md) | “Show me the next picture” |
| [checkbox](https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/) | Row | [answers](../../map/answers.md) | “These rows and those lanes” |
| [combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) | Row (grid, tree and dialog popups are not named) | [answers](../../map/answers.md) | “I may type a variety” |
| [dialog-modal](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) | Row | [telling](../../map/telling.md) | “I typed a paragraph and pressed Escape” |
| [disclosure](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/) | Row | [reading](../../map/reading.md) | “I only want the Spanish one” |
| [feed](https://www.w3.org/WAI/ARIA/apg/patterns/feed/) | Omitted: forty items already on the page are not a list that loads while read | [reading](../../map/reading.md) | paragraph “The feed pattern”; also “What to decline” |
| [grid](https://www.w3.org/WAI/ARIA/apg/patterns/grid/) | Row (layout grids are not discussed) | [working](../../map/working.md) | “Down the list, tick, tick” |
| [landmarks](https://www.w3.org/WAI/ARIA/apg/patterns/landmarks/) | Row, for panes and navigation only | [working](../../map/working.md) | “From the document to the structure” |
| [link](https://www.w3.org/WAI/ARIA/apg/patterns/link/) | Row | [reading](../../map/reading.md) | “Which of these am I in?” |
| [listbox](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/) | Row | [answers](../../map/answers.md) | “Let me see the list and take one” |
| [menu-button](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/) | Row | [working](../../map/working.md) | “Print. Or rather, let me see the other ways” |
| [menubar](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/) | **Missing** | — | The map declines a menu at the pointer and F6. It says nothing of a bar of menus, and `menu.md` lists only submenus and check items as not built |
| [meter](https://www.w3.org/WAI/ARIA/apg/patterns/meter/) | Row | [answers](../../map/answers.md) | “How full is the pantry?” |
| [radio](https://www.w3.org/WAI/ARIA/apg/patterns/radio/) | Row | [answers](../../map/answers.md) | “Hard, clearance or duplicates?” |
| [slider-multithumb](https://www.w3.org/WAI/ARIA/apg/patterns/slider-multithumb/) | Omitted: two fields and one check do it; no use found; touch screen readers | [answers](../../map/answers.md) | “Two hundred to four hundred” |
| [slider](https://www.w3.org/WAI/ARIA/apg/patterns/slider/) | Row | [answers](../../map/answers.md) | “About there” |
| [spinbutton](https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/) | Row (the pattern is not named; the native number field answers) | [answers](../../map/answers.md) | “Ten runs” |
| [switch](https://www.w3.org/WAI/ARIA/apg/patterns/switch/) | Row | [answers](../../map/answers.md) | “Remind me” |
| [table](https://www.w3.org/WAI/ARIA/apg/patterns/table/) | Row | [working](../../map/working.md) | “How much did we take from Vranja?” |
| [tabs](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/) | Row | [reading](../../map/reading.md) | “Show me the pantry” |
| [toolbar](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/) | Row | [working](../../map/working.md) | “Bold does nothing” |
| [tooltip](https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/) | Row | [telling](../../map/telling.md) | “Which button is this?” |
| [treegrid](https://www.w3.org/WAI/ARIA/apg/patterns/treegrid/) | Omitted: no observed job; a `tbody` per group or a tree beside a table; uneven support | [working](../../map/working.md) | “Open Orchard, then the crates” |
| [treeview](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/) | Row | [working](../../map/working.md) | “What sits beside it? Don’t move me” |
| [windowsplitter](https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/) | Row | [working](../../map/working.md) | “A little wider” |
| *Practices:* [grid-and-table-properties](https://www.w3.org/WAI/ARIA/apg/practices/grid-and-table-properties/) | Row for sort order only; row and column counts **missing** | [working](../../map/working.md) | “Is this still in order of weight?”. No line on `aria-rowcount`, `aria-rowindex` or `aria-colindex` for a paged table or hidden columns |
| [hiding-semantics](https://www.w3.org/WAI/ARIA/apg/practices/hiding-semantics/) | **Missing** | — | No row and no stated omission for `role="presentation"` or for roles that flatten their children. The nearest is one unknown in reading: a heading inside a `summary` |
| [keyboard-interface](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/) | Rows, scattered; disabled items in composites **missing** | [working](../../map/working.md) | “I always press the same key” (shortcuts), the two near misses (selection follows focus), “It says I can’t undo” (a disabled button that keeps focus). Nothing weighs skipping disabled menu items, tabs or tree lines |
| [landmark-regions](https://www.w3.org/WAI/ARIA/apg/practices/landmark-regions/) | Row, for a shell only; page landmarks **missing** | [working](../../map/working.md) | “From the document to the structure”. Nothing on header, footer, search or naming two `nav`s on an ordinary page |
| [names-and-descriptions](https://www.w3.org/WAI/ARIA/apg/practices/names-and-descriptions/) | Rows, piecemeal; no single decision | [answers](../../map/answers.md), [reading](../../map/reading.md) | “Hard, clearance or duplicates?”, “In millimetres”, “Share this one”; telling, “Which button is this?” |
| [range-related-properties](https://www.w3.org/WAI/ARIA/apg/practices/range-related-properties/) | Rows for native ranges; spoken value text **missing** | [answers](../../map/answers.md) | “How full is the pantry?”, “About there”, telling “How long will this take?”. No line on `aria-valuetext`, for a slider or splitter whose number needs a unit |
| [structural-roles](https://www.w3.org/WAI/ARIA/apg/practices/structural-roles/) | Omitted: native elements already say it | [reading](../../map/reading.md) | “The card in a list”: ARIA list roles rebuild what `ul` says |

## What surprised me

- *Read*: the [keyboard practice](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/#focusabilityofdisabledcontrols) keeps disabled menu items focusable, so that they can be discovered. [`menu.md`](../../../../src/components/menu.md) passes over them. This is guidance, not a requirement, but it is a choice the map never weighs.
- Omissions are recorded in three places: the map's “What to decline”, its sentence “Other refusals held”, and single rows in the accounts. The treegrid is in the first, the two-thumb slider only in the other two. Structural roles is my reading, and the weakest verdict in the table.

## What I could not settle

- Whether the menubar matters to any of the author's tools. I did not search them. A desktop-like tool with File and Edit menus would settle it; without one, a line under “What to decline” is enough.
- Whether a screen reader needs row counts for the kit's paged tables. Hearing one would settle it.
- I did not compare each pattern's keyboard table with each element. That is a different count.
