# The studio's icons, mapped to Tabler

Ruling 10 moves the studio from Phosphor to Tabler, the kit's icons, and lets the studio add an SVG of its own through its config where Tabler has no counterpart. This file names, for every icon the studio's source draws, Tabler's icon that takes its place, so the studio's `icons` list can be written once and its source renamed in one pass.

## How it was read

The studio was read at its commit `30c970c`, in the same 89 files as `studio-values.md`. The studio draws an icon from Phosphor's regular font (`@phosphor-icons/web`, loaded in `src/marks.js`, line 4) in four ways, and every site of each was found by a search over the files:

- a ligature in `data-icon="<name>"`, drawn by `[data-icon]::before { content: attr(data-icon) }` (`src/chrome/tokens.js`, line 61, and `src/toolbar.css`, line 67);
- a ligature in a `content: '<name>'` with `font-family: 'Phosphor'` (`src/chrome/studio-bar.js`, `src/print/caster-print.js`, `src/toolbar.css`);
- a verb's `icon`, renamed to Phosphor's name by the `PHOSPHOR` map in `src/verbs.js` (line 33) before the strip and the palette draw it;
- a code point, `&#xe4f6;`, Phosphor's `x`, since a one-letter name makes no ligature in that font.

Every Phosphor name below was checked against `@phosphor-icons/web/src/regular/style.css`, and every Tabler name against the outline set of `@tabler/icons` 3.50.0, the version the kit builds from: all exist.

## The names

| Where (line) | Phosphor | Tabler | Note |
|---|---|---|---|
| `src/verbs.js` (33), verb `row-add-before` | `rows-plus-top` | `row-insert-top` | prosemirror-spreads' table verbs. |
| `src/verbs.js` (33), verb `row-add-after` | `rows-plus-bottom` | `row-insert-bottom` | |
| `src/verbs.js` (33), verb `column-add-before` | `columns-plus-left` | `column-insert-left` | |
| `src/verbs.js` (33), verb `column-add-after` | `columns-plus-right` | `column-insert-right` | |
| `src/verbs.js` (33), verb `bold` | `text-b` | `bold` | In the kit's own list already. |
| `src/verbs.js` (33), verb `italic` | `text-italic` | `italic` | In the kit's own list already. |
| `src/verbs.js` (33), verb `link` | `link` | `link` | |
| `src/verbs.js` (33), verb `paragraph`; `src/structure/element.js` (117), the whitespace toggle | `paragraph` | `pilcrow` | Tabler has no `paragraph`; its pilcrow is the same mark. |
| `src/verbs.js` (33), verb `heading-1` | `text-h-one` | `h-1` | |
| `src/verbs.js` (33), verb `heading-2` | `text-h-two` | `h-2` | |
| `src/verbs.js` (33), verb `heading-3` | `text-h-three` | `h-3` | |
| `src/verbs.js` (33), verb `list-bullet` | `list-bullets` | `list` | Tabler's `list` is the bulleted list. |
| `src/verbs.js` (33), verb `list-ordered` | `list-numbers` | `list-numbers` | |
| `src/verbs.js` (33), verb `undo` | `arrow-u-up-left` | `arrow-back-up` | In the kit's own list already. |
| `src/verbs.js` (33), verb `redo` | `arrow-u-up-right` | `arrow-forward-up` | In the kit's own list already. |
| `src/verbs.js` (111), verb `save` | `floppy-disk` | `device-floppy` | |
| `src/dock.js` (15), pane `source` | `code` | `code` | In the kit's own list already. |
| `src/dock.js` (15), pane `values` | `brackets-curly` | `braces` | |
| `src/dock.js` (15), pane `structure` | `tree-structure` | `sitemap` | |
| `src/dock.js` (15), pane `amend` | `paint-brush-broad` | `brush` | |
| `src/dock.js` (15), pane `resources` | `files` | `files` | |
| `src/dock.js` (15), pane `sheet` | `file-css` | `file-type-css` | |
| `src/dock.js` (15), pane `changes` | `git-diff` | `git-compare` | Tabler's `git-compare` is the two branches with arrows, the diff's usual mark. |
| `src/marks.js` (19), `src/chrome/studio-bar.js` (70) | `caret-down` | `chevron-down` | Phosphor's caret is an open chevron, as Tabler's chevron is; Tabler's `caret-down` is a filled triangle. |
| `src/print/caster-print.js` (88) | `caret-right` | `chevron-right` | The disclosure's mark; the kit's `disclosure` draws it once batch I takes it. |
| `src/toolbar.css` (92) | `check` | `check` | A pressed row in the palette. |
| `src/chrome/studio-bar.js` (46) | `printer` | `printer` | |
| `src/structure/element.js` (117), expand all | `arrows-out-line-vertical` | `arrows-move-vertical` | The nearest: two arrows apart. Phosphor's line between them is lost. |
| `src/structure/element.js` (117), collapse all | `arrows-in-line-vertical` | `fold` | Tabler's `fold` is two arrows meeting at a line, the same drawing. |
| `&#xe4f6;` in the close button of eight panes: `src/amendments-pane.js` (114), `src/components/store-inspector.js` (114), `src/markdown/changes.js` (54), `src/markdown/pane.js` (66), `src/resources/element.js` (107), `src/sheet-pane.js` (38), `src/source-pane/element.js` (38), `src/structure/element.js` (117) | `x` | `x` | In the kit's own list already. A ligature named `x` works in the kit's font, which cuts every name, so the code point goes. |

## The count

- **Names in the studio's source:** 30 Phosphor names, at 39 sites (the verb map's 15 entries, the save verb, the dock's 7, and 16 more).
- **Tabler's name for it:** 30, all of them.
- **The studio's own SVG:** 0. Tabler has a counterpart for every name, so the studio adds no file of its own. One is the nearest and not the same: `arrows-move-vertical` for Phosphor's `arrows-out-line-vertical` lacks the line between the arrows. Tabler's `fold` has that line, and an SVG of the studio's own, an `unfold`, could have it too; it is not drawn here, since the nearest Tabler icon serves and ruling 10 adds an SVG only where Tabler has none.

## Names that never reach the font

The packages bring verbs whose icon names the studio never draws, and they need no Tabler name:

- prosemirror-verbs names `blockquote`, `code`, `code-block`, `bold`, `italic`, `link`, `list-bullet`, `list-ordered`, `paragraph`, `undo` and `redo`. The studio narrows the basic verbs to bold, italic and link, and the block type's members to paragraph and the three headings (`src/verbs.js`, line 69), so `blockquote` and `code-block` never reach it, and the rest are in the table above under the verb's name.
- prosemirror-spreads names `body-join`, `body-split`, `column-add-after`, `column-add-before`, `column-delete`, `formula-demote`, `region-body`, `region-foot`, `region-head`, `row-add-after`, `row-add-before`, `row-delete`, `row-headers` and `table-insert`. The studio keeps a table verb's icon only when the map has it (`src/verbs.js`, line 150), so only the four row and column insertions are drawn; the rest show their words.

## The studio's `icons` list

The config's `icons` replaces the kit's list (`guide.md`, "Your icons"), so the studio's list holds its own 30 and the icons the kit's elements draw by themselves when the studio uses those elements: `check` (the checkbox), `chevron-right` and `chevron-down` (the tree's row and the breadcrumb), and `restore` (a property row's reset). `chevron-left` is the calendar's, which the studio does not use.

```json
"icons": [
  "arrow-back-up", "arrow-forward-up", "arrows-move-vertical", "bold", "braces", "brush", "check",
  "chevron-down", "chevron-right", "code", "column-insert-left", "column-insert-right", "device-floppy",
  "file-type-css", "files", "fold", "git-compare", "h-1", "h-2", "h-3", "italic", "link", "list",
  "list-numbers", "pilcrow", "printer", "restore", "row-insert-bottom", "row-insert-top", "sitemap", "x"
]
```

That is 31 names: the studio's 30 and `restore`.
