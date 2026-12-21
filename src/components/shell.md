# Shell

An application on a desk: `<insufferable-shell>` holding, in a row, a dock, the side panes, the main pane, the side panes and a dock. Below a width, a side pane opens over the main pane.

```html
<insufferable-shell>
  <insufferable-toolbar class="dock" aria-orientation="vertical" aria-label="Left panes">
    <button aria-expanded="true" aria-controls="structure"><insufferable-icon name="list-tree"></insufferable-icon> Structure</button>
    <button aria-expanded="false" aria-controls="log"><insufferable-icon name="printer"></insufferable-icon> Print log <small class="status new">new</small></button>
  </insufferable-toolbar>
  <aside class="pane" id="structure" aria-labelledby="structure-title">
    <header><h2 id="structure-title">Structure <data value="26">26</data></h2></header>
    …
  </aside>
  <aside class="pane" id="log" aria-labelledby="log-title">…</aside>
  <main class="pane" aria-labelledby="doc-title">
    <header><h1 id="doc-title">Bolletta della luce</h1> <code>demos/bolletta/index.html</code></header>
    …
  </main>
</insufferable-shell>
```

- **The desk** is the shell's ground, `ins.color.desk`, a step below the surface: the lightest grey in light, black in dark. The panes take the surface, so every control on them keeps the contrast it has on a page.
- **The panes are landmarks:** `aside.pane` (complementary) at a side, `main.pane` in the centre, each named by its heading, so a screen reader moves between them. A pane is a rounded surface with a hairline, and scrolls inside. A side pane is `size.measure.2` (322 px) wide; the main pane takes the rest; a hidden pane takes no room.
- **The pane's head** is its `<header>`: tabs or a heading, then anything else, and its buttons at the end. Its heading, at whatever level, is in the label style. A path or an address, a `<code>` beside the heading, is in the code style at the small size and the second grey, `ins.pane.head.path`, so that it stays under the heading it names whatever the size of the text around it; it takes the room the heading, the notes (`<small>`) and the buttons leave and ellipsises, and never makes the line break, so a close or a theme control stays where it is. The notes and the buttons do not shrink. It is at least `size.control` (34 px) tall, and when what is in it wraps it grows to hold it and keeps that height while the pane scrolls: it does not shrink back to its least and lie over the content below.
- **A group's heading** in a pane is an `<hgroup>`, the platform's element for a heading with a line beside it: the heading in small capitals, in the tag's style, and a `<p>` at the end in small grey. An `hgroup` outside a pane is the document's and keeps its own look.
- **The dock** is the toolbar, `class="dock"` and vertical, a narrow pane of disclosure buttons, each naming its pane. Each button is its icon over its word in the dock's style, `typography.caption`: `font.size.xs` (11 px), medium, square, `size.dock` (55 px); open, the accent's tint. A status inside a button, `new`, sits at the icon's corner: the dot that says a closed pane has news, read with the button's name.
- **One pane per side is the app's.** The dock's default opens and closes each pane on its own, as the APG's accordion may; an app that keeps one pane per side hears `--expand` at the root and closes the others.
- **Narrow, a side pane opens over the main pane.** Below `size.shellNarrow` (987 px) the element makes each side pane a popover (`popover="auto"`); its dock opens it, raised, with the raised shadow, between its dock and the far edge, the whole height of the desk, over the shade. The platform closes it on Escape or a click outside, hands focus back to its dock button, and keeps one open at a time; the dock hears it close and says so. Its splitter hides, and the pane takes its own width.
- **A phone, a sheet.** Below `size.shellPhone` (610 px) the same popover is drawn as a sheet from the bottom, the full width, at most 85% of the window's height, its lower corners square.
- **The widths are read from the tokens** and shown to CSS as custom states, `:state(narrow)` and `:state(phone)`, the platform's own way for an element to show a state that is not ARIA's: a container query cannot read a custom property.
- **Going narrow, the open panes close,** so an overlay does not cover the main pane unasked; going wide, they open as they were, except that a pane open over the others takes its side's place. The element writes `aria-expanded` on their dock buttons for it, and the docks follow.
- **Without script** it is the row at every width.

Not built: the docks at phone width, which keep their room on both sides; a modal sheet, which only a `dialog` can be, with its focus held inside; the colour per pane.
