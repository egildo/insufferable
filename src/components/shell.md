# Shell

An application on a desk, such as an editor with its structure at the side: `<insufferable-shell>` holding, in a row, a dock, the side panes, the main pane, the side panes and a dock. Below a width, a side pane opens over the main pane.

**When not.** For a page that is read and scrolled, such as an article with a sidebar: an `<aside>` beside `<main>`, or below it on a phone, needs no shell. A panel that is looked at or changed, and then left, is a [drawer](./drawer.md).

In plain HTML, with what was tried: [sidebar, drawer or dialog](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/sidebar-drawer-or-dialog.md) and [filters beside a list](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/filters-beside-a-list.md).

```html
<insufferable-shell>
  <insufferable-toolbar class="dock" aria-orientation="vertical" aria-label="Left panes">
    <button type="button" aria-expanded="true" aria-controls="structure"><insufferable-icon name="list-tree"></insufferable-icon> Structure</button>
    <button type="button" aria-expanded="false" aria-controls="log"><insufferable-icon name="printer"></insufferable-icon> Print log <small class="status new">new</small></button>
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

The page loads three scripts: the toolbar's, which opens and closes the panes, the splitter's and the shell's. Every side pane has an `id` and a button in a dock that names it. A pane whose button says `false` shows until the scripts come, and may then close under someone typing in it: write `hidden` on one that holds a field. A pane that no button names cannot be reached once the shell is narrow.

- **The desk** is the shell's ground, `ins.color.desk`, a step below the surface: the lightest grey in light, black in dark. The panes take the surface, so every control on them keeps the contrast it has on a page.
- **The panes are landmarks:** `aside.pane` (complementary) at a side, `main.pane` in the centre, each named by its heading, so a screen reader moves between them. A pane is a rounded surface with a hairline, and scrolls inside. A side pane is `size.measure.2` (322 px) wide, and a [splitter](./splitter.md) draws it in to `size.sideMin` (233 px) and out to `size.measure.3` (521 px); the main pane takes the rest; a hidden pane takes no room.
- **An inspector stops sooner.** A side pane that holds [property rows](./properties.md) is never narrower than they need: 307 px, which is `size.sideMin` (233 px) with the rows' mark, their reset button and three of their gaps, and 302 in an app whose controls are 29 px. On a phone, where the pane is a sheet, there is no such limit. Keep the `fieldset.properties` in the pane, empty, when nothing is chosen, and from the start: the splitter's value counts from the limit, so a width you stored comes back narrower if the rows arrive after it.
- **The pane's head** is its `<header>`: tabs or a heading, then anything else, and its buttons at the end. Its heading, at whatever level, is in the label style. A path or an address, a `<code>` beside the heading, is in the code style at the small size and the second grey, `ins.pane.head.path`, so that it stays under the heading it names whatever the size of the text around it; it takes the room the heading, the notes (`<small>`) and the buttons leave and ellipsises, and never makes the line break, so a close or a theme control stays where it is. The notes and the buttons do not shrink. It stays at the top while the pane scrolls under it, on the pane's own ground, as a dialog's head does; a field the keyboard reaches, or a link into the pane, is brought clear of it, also where its tabs and its buttons take two or three lines. A head of four lines, or of two in a pane under about 300 px high, can still cover a field. In a window under 480 px high, or 240 wide, it scrolls with the rest. To change the room in a pane set `--ins-pane-padding`, which the head reads too: a `padding` of yours would leave the head out of line. Something of yours that sticks to the top of the pane goes under the head. It is at least `size.control` (34 px) tall, and when what is in it wraps it grows to hold it and keeps that height while the pane scrolls: it does not shrink back to its least and lie over the content below.
- **A group's heading** in a pane is an `<hgroup>`, the platform's element for a heading with a line beside it: the heading in small capitals, in the tag's style, and a `<p>` at the end in small grey. An `hgroup` outside a pane is the document's and keeps its own look.
- **A low window.** A dock taller than the shell scrolls, when the shell has a height, as in an app of one window's height.
- **The dock** is the toolbar, `class="dock"` and vertical, a narrow pane of disclosure buttons, each naming its pane. Each button is its icon over its word in the dock's style, `typography.caption`: `font.size.xs` (11 px), medium, square, `size.dock` (55 px); open, the accent's tint; unavailable, by `disabled` or `aria-disabled="true"`, the disabled text, on the tint if its pane is open. A status inside a button, `new`, sits at the icon's corner: the dot that says a closed pane has news, read with the button's name.
- **One pane per side is the app's.** The dock's default opens and closes each pane on its own, as the APG's accordion may; an app that keeps one pane per side hears `--expand` at the root and closes the others.
- **Narrow, a side pane opens over the main pane.** Below `size.shellNarrow` (987 px) the element makes each side pane a popover (`popover="auto"`); its dock opens it, raised, with the raised shadow, between its dock and the far edge, the whole height of the desk, over the shade. The platform closes it on Escape or a click outside, hands focus back to its dock button, and keeps one open at a time; the dock hears it close and says so. Its splitter hides, and the pane takes its own width.
- **Room for the main pane.** The width at which the shell goes narrow is meant for one side pane. With one, the main pane is at least 466 px wide. With one at each side it falls to 130, and is readable again only at 1180. A page that shows two by default says so in a line of its own CSS, and then keeps 322 px, `size.measure.2`, or more, until somebody widens a pane:

  ```css
  insufferable-shell { --ins-size-shell-narrow: 74rem; }
  ```

- **A phone, a sheet.** Below `size.shellPhone` (610 px) the same popover is drawn as a sheet from the bottom, the full width, at most 85% of the window's height, its lower corners square.
- **The widths are read from the tokens** and shown to CSS as custom states, `:state(narrow)` and `:state(phone)`, the platform's own way for an element to show a state that is not ARIA's: a container query cannot read a custom property.
- **Going narrow, the open panes close,** so an overlay does not cover the main pane unasked, except the one that holds the focus. It lies over the main pane at once, with the caret and the letters where they were, and when it closes its dock button takes the focus. So does a pane someone was already typing in when the script arrived; an `autofocus` field that nobody has written in opens nothing. An editable element (`contenteditable`) with `autofocus` always counts as one, whatever is in it, so leave the attribute out there. A splitter that holds the focus gives it to the same button. Going wide, they open as they were, except that a pane that was closed before, and was opened over the others, takes its side's place. The browser then sends `change` for a word half written in such a pane, though the focus stays in the field: an app that saves on `change` saves what is there. The element writes `aria-expanded` on their dock buttons for it, and the docks follow.
- **What stays out of a side pane.** A modal `dialog`: write it after the shell, because a pane that closes takes the dialog out of sight and leaves the page inert. A `required` field, unless the page opens its pane when the field is refused: in a closed pane it stops the form without a word.
- **Without script** it is the row at every width.

Not built: the docks at phone width, which keep their room on both sides; a modal sheet, which only a `dialog` can be, with its focus held inside; the colour per pane.
