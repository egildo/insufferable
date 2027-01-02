# insufferable — Decisions

The archive of insufferable's rulings: what was decided, what was considered and rejected, and what was checked. Sections are moved here whole. A status line under a heading says what has happened since. The current design is in [specs.md](./specs.md).

## The element contract

> **Ruled 27 October 2026.** The contract is in [specs.md](./specs.md#the-element-contract). Tabs is the first element built on it.

### The question

insufferable's elements send commands with the Invoker Commands API, and are styled by their ARIA states. Who owns those states: the design system, the app, or the platform?

### Considered and rejected

- **A store inside insufferable.** One immutable state and a reducer that changes it only through commands, in the manner of The Elm Architecture. Rejected: insufferable ships UI elements. An app manages its state however it wants; what insufferable removes is the need for a framework.
- **The app's store owns every state, the platform's included.** Only custom commands, and the app's render opens and closes dialogs and popovers. Rejected: the platform closes a popover on Escape or a click outside without asking anyone, so the store would hold a state that is no longer true.

### The ruling

Attributes in, commands out. The element applies its own default unless the app cancels it. State the platform already holds stays with the platform.

The prior art:

- **Data down, actions up,** the rule Ember named: state flows into a component, intent flows out of it.
- **Controlled and uncontrolled** components, as React calls them. Here the same element is both, and the app chooses by cancelling the event or not.
- **The Elm Architecture.** An app that wants it writes its update in one root listener; insufferable does not need to know.

### What was checked

The ruling depends on one app being able to hear every command, although the `command` event does not bubble. Checked in the browser on 27 October 2026, with a page holding one button whose `commandfor` names its parent, a capture listener and a bubble listener on `document`, and a listener on the target. The button was clicked twice, the second time with the capture listener cancelling the event. What the page printed:

```
root capture: --select two bubbles=false cancelable=true
target: defaultPrevented=false
root capture: --select two bubbles=false cancelable=true
target: defaultPrevented=true
```

The capture listener on `document` hears the command before the target. The bubble listener hears nothing. Cancelling in the capture phase reaches the target as `defaultPrevented`.

## The first element: tabs

> **Built 27 October 2026.** The element is in [specs.md](./specs.md#tabs).

### Why tabs first

Tabs test every part of the contract at once: a state in an ARIA attribute (`aria-selected`), a command per tab, a roving focus, and a keyboard whose choices must reach the app.

### What the build settled

- **The keyboard goes through the command.** An arrow key focuses the next tab and clicks it, so its choice is a `--select` like a click's. An app that owns the state owns the keyboard's choices too, with no second path to cancel.
- **The element renders from attributes, its own default included.** The default only writes `aria-selected`; one function writes the panels and the tab stop from it. An app that writes `aria-selected` itself gets the same result, which a mutation observer follows.
- **A tab marked `aria-disabled` still sends its command.** The default ignores it. The app hears it, and may decide otherwise. A tab marked `disabled` sends nothing: the platform blocks it.
- **The panels are linked by `aria-controls`,** the ARIA attribute that means it, so they sit anywhere in the page. The Authoring Practices keep them out of the tab list.

Skipped until a tool needs them: manual activation, a vertical tab list, a dark theme.

### What was checked

In the built-in browser, on `dev/tabs.html`, with real clicks and keys. The uncontrolled list selected Pear on a click, ignored Plum (`aria-disabled`), and on the right arrow from Pear passed over Fig (`disabled`) and Plum to Quince. The controlled list, whose app cancels every command and refuses Lichen, selected Star, refused Lichen on a click, and refused it again on the right arrow from Star, with the focus on Lichen and Star still selected. The root listener heard all eight commands. `pnpm test` passes the keyboard's five cases.

## The first command: `--select`

> **Ruled 27 October 2026,** as proposed below. The rule is in [specs.md](./specs.md#commands).

### The rule

A command is named after the ARIA state it sets, as a verb: `aria-selected` gives `--select`. Further commands would follow: `aria-expanded` gives `--expand`, `aria-pressed` gives `--press`, `aria-checked` gives `--check`.

### Considered

- **A prefix, as `--ins-select`.** Rejected for now: a command always reaches one target, and the app's root listener tells the elements apart by `event.target`. The platform's own commands, such as `show-modal`, carry no prefix.
- **Naming the action, as `--choose` or `--activate`.** Rejected: the state's own word ties the command to the attribute it changes, which is the one thing the app has to write when it cancels.

### Open

A command that toggles, as a disclosure does, sets `aria-expanded` to either value. Whether that is `--expand` carrying the value in the control's `value`, or `--toggle`, waits for the first element that needs it.

## The disclosure is the native `details`

> **Built 27 October 2026.** The element is in [specs.md](./specs.md#disclosure).

### The question

The disclosure was chosen to settle whether a command that sets `aria-expanded` is `--expand` or `--toggle`.

### What the build found

The platform already has the disclosure: `<details>` and `<summary>`. It opens and closes without script, keeps one open in a group that shares a `name`, and tells the page with a `toggle` event. Whether it is open is state the platform holds, so by the contract it stays with the platform: no custom element and no command. The Invoker Commands API has no command for a details, and its `toggle` event cannot be cancelled, so an app could not own that state anyway.

So the question is not settled, only narrowed. It comes back with a disclosure the platform cannot draw: a button with `aria-expanded` showing a region outside it, such as a menu button. That element will need a custom element and a command.

### What the build added

- **A `disclosure` axis in the vocabulary,** `open`, spelled `[open]`. It sits after `selection` and before `pointer`, so the pointer, the focus and availability still win over it.
- **A guard in the build.** An `@apply` of a mixin that does not exist was left in the stylesheet without a word, which the first try at the disclosure's tokens showed. The build now fails when an `@apply` or an `@toghen` directive is left.

### What was checked

In the built-in browser, on `dev/disclosure.html`. Opening Star in the group closed Peat; a click opened the quince and Enter closed it. One capture listener at the root logged all four `toggle` events: Star open, Peat closed, the quince open, then closed.

## A native element is styled by its element name

> **Ruled 27 October 2026.** The principle is in [specs.md](./specs.md#principles).

### The question

The disclosure is a native `details`. How does the stylesheet name it: by the element name, or by a class on it?

### Considered

- **A class on each native element,** as `@toghen/ui` does with `tg-` classes. The design system reaches only the elements marked for it. Rejected: the class says nothing the element name does not, and insufferable's HTML is meant to stay bare.
- **The element name, in the components layer.** The classless approach, as Pico CSS takes it. Ruled: the markup is plain HTML, and the layer keeps the design system below any rule of the app's.

### What it costs

Every `details` on a page that loads the stylesheet takes the design system's look, whether the app meant it or not. An app that wants a bare one writes its own unlayered rule, which wins over the layer.

## The icon and the text styles

> **Built 27 October 2026.** The element is in [specs.md](./specs.md#icon), the text styles in [specs.md](./specs.md#typography).
>
> **Superseded the same day for the icon font:** Material Symbols and its ligatures gave way to Tabler Icons, subset by the build. See [Tabler Icons, subset on build](#tabler-icons-subset-on-build).

### The icon draws from a ligature font

An icon is the word for it, in a font that draws the word as one glyph. The markup carries the icon's name and nothing else: no table from names to code points, no class per icon, no script to draw it. Considered and rejected: a font reached by code points through a class per icon, as `@toghen/ui` does with Phosphor, which needs a class or a map for every icon; and inline SVG, which is not a font.

The face is Material Symbols Outlined: Apache 2.0, drawn by ligatures, a variable font, and of the family `sibardoc-prototype` already uses in its Sharp cut. It is installed from npm (`material-symbols`) and copied beside the stylesheet by the build.

### Why the icon is a custom element

It draws without script. The script says what it means: an image with a name when the page gives one, decoration otherwise, and in both cases kept from translation. Without it a screen reader would read every icon's name aloud. That is the script principle 4 asks for.

### The text styles are W3C typography tokens

Each style is one `typography` token whose members refer to primitives. A component reads the style whole, as its `font`, so changing a style changes every component that reads it. Tabs and the disclosure, which read family, size and weight one by one, now read `ins.typography.label`.

### What was checked

In the built-in browser, on `dev/icon.html`. Six glyphs drew from the font, one tinted by the colour around it; the font reported loaded. Each icon is 20 by 20 pixels. The one with `aria-label` became `role="img"`; the others `aria-hidden="true"`; all `translate="no"`. Inside a tab and a summary the icons first sat above the text: a box that clips takes its bottom edge as its baseline. `vertical-align: middle` set them on the text.

### Not done

The font is not subset: 4 MB for every icon and every axis. The axes are not tokens.

## The house fonts

> **Built and ruled 27 October 2026.** The fonts are in [specs.md](./specs.md#the-house-fonts).

Archivo is the house sans and Fraunces the house serif, both variable. Archivo sets the page and every control's label; Fraunces sets the display style, read by a top heading. Which font serves which style was ruled the same day, as built.

Both come from Fontsource's npm packages, with every axis each font has, in normal and italic. Fontsource splits each into Latin, Latin Extended and Vietnamese files under `unicode-range`, so a page downloads only what its text uses. The build copies Fontsource's face rules into the stylesheet, renamed from "Archivo Variable" and "Fraunces Variable" to the families' own names, so the tokens name the families as a designer would.

With fonts to set, the stylesheet gained a base layer, between the tokens and the components: the page in the body style, a top heading in the display style.

### What was checked

In the built-in browser, on `dev/type.html`: the page reported Archivo and the heading Fraunces. Italics and the width axis drew. Of the twelve face rules, only the ones whose text appeared loaded: Archivo's Latin Extended and Vietnamese files only for the line written in those letters.

## Tabler Icons, subset on build

> **Built 27 October 2026.** The element is in [specs.md](./specs.md#icon).

Asked for: Tabler Icons as a dependency, subset by the build.

### Ligatures and subsetting do not mix

Tabler's font carries ligatures, as Material Symbols does: the word "home" in it draws the icon. A subset cannot keep them. A ligature is reached through the letters that spell it, so a subset that keeps the letters keeps every ligature they spell, which is nearly all 5,000 icons; one that drops the letters loses every ligature. So the subset keeps each shipped icon's own character, and the name moved from the element's text to its `name` attribute, which the stylesheet reads.

The cost: an icon's name is no longer the text inside it, and an icon not in the list draws an empty box. The element warns in the console about one.

### The list of icons

`src/icons.ts` is the list, in TypeScript so an app can import the names and their type. The build reads each character from Tabler's own stylesheet, so there is no copy of Tabler's map to keep up, and a name Tabler lacks fails the build. The subset is made by `subset-font`, HarfBuzz's subsetter compiled to WebAssembly, so the build needs no Python and no native tool.

Material Symbols is removed: its 4 MB variable font could not be subset by name for the same reason.

### What was checked

The build wrote a 1.8 KB font for eight icons, from Tabler's 495 KB. In the built-in browser, on `dev/icon.html`, all nine icons on the page drew from it, inside a tab and a summary too; the labelled one became `role="img"` and the others `aria-hidden="true"`.

## The FigCraft datasheets

> **Ruled 28 October 2026,** as proposed below. **The library built the same day,** by a different road than ruled: see [What the build found](#what-the-build-found). It is saved in `figcraft/insufferable.figcraft`. The datasheets are not built.

### How sibardoc-prototype builds them

Two builds, both into the FigCraft app through its control port. A library, `sibardoc-ui.figcraft`: a page of tokens and a page of components, each component a set of variants laid out as a grid. Then a datasheet per component, saved beside its code, made of instances of that library and of a second one, the bench's, which gives the datasheet its look. A component's source is its component file (`.component.kdl`), Toghen's format for a component as variants, expanded by Toghen's own reader as the Figma sync expands it. The datasheet's prose is the component's `.md`, its drawing an `.anatomy.kdl`, its specifications the component's tokens. Small scripts lay the sets out after the import.

### What carries over

- **The variables come from the resolver,** through `@toghen/lib`, where sibardoc reads them back out of its CSS: one collection with one mode while there are no themes, and the four text styles from the typography tokens.
- **One component file per element,** read by `@toghen/figma`'s reader: tabs in its states, the disclosure closed and open, the icon in the shipped icons.
- **sibardoc's layout steps are copied,** the grid, the sections, the relayout and the instance sizing. Its generator is mostly its own token pages, so insufferable writes a short one.
- **The icon is a text in Tabler Icons,** its character the one the build already reads.

### The ruling

- **The library first, then the datasheets.** A datasheet places the library's instances.
- **The datasheet wears insufferable's own look.** One library, not a second one for the datasheet: the datasheet uses the system it documents.
- **Its prose is the element's section of specs.md.** No `.md` per element: one source.
- **A command of its own, `pnpm figcraft`.** It needs the app open, so `pnpm build` stays as it is.
- **The fonts are installed on the Mac,** since FigCraft draws only installed fonts: Archivo is, Fraunces and Tabler Icons are to be installed by hand.

### Parked

sibardoc's layout steps now live in two repositories. A shared home, in Toghen or in the figcraft skill, waits until a third needs them.

### What the build found

- **Toghen syncs into FigCraft itself.** `toghen-figma sync`, from `@toghen/figma`, writes the variables, the text styles and a set per component file straight into a `.figcraft` file. sibardoc's library predates it. So nothing of sibardoc's is copied, and the parked question above is moot for insufferable.
- **It runs with no app open,** through `figcraft-cli`. `pnpm figcraft` stays apart from `pnpm build` as ruled, but no longer because it needs the app. Folding it into `pnpm build` is open.
- **The component files sit beside the elements,** `src/components/*.component.kdl`: Tab, Tabs and Disclosure. Icon's is written by `scripts/figcraft.mjs` from `src/icons.ts` into `figcraft/out/`, so the list of icons stays one list.
- **A part axis is a collection of modes.** Selection, pointer, focus, availability and disclosure each became a collection with a mode per part; the tokens sit in one collection, `insufferable`. Tab has sixteen members, one per combination.
- **The tab's outline is its outer frame.** The stylesheet draws the outline inside the box, always, clear at rest. The component does the same: an outer frame whose stroke is the outline's colour, around the face that is the button.
- **Toghen makes a text style for every typography token,** the aliases included: `ins/page/font`, `ins/tabs/tab/font` and `ins/disclosure/summary/font` beside the styles they name.

Not drawn: the summary's hover and focus, since a component takes its axes from its own group's parts and those are the summary's; and the tab's line sitting over the strip's line, a negative margin in the stylesheet.

### What was checked

Built headless into a scratch file and rendered with `figcraft-cli`: the disclosure closed and open, the tab's sixteen members with the selected line, the hover and disabled colours and the focus outline, and the strip of three tabs with Apple selected. `get_node` on the strip read its line bound to the line colour and the border width. The real file stopped at Icon, whose text style cannot be made with Tabler Icons not installed; a run that stops saves nothing.

With Fraunces and Tabler's font installed, the icon style was still skipped: the installed font calls itself `tabler-icons`, as Tabler's own stylesheet does, and the token said "Tabler Icons", a name the build had given the face. The token and the face now say `tabler-icons`, as the house fonts go by their own names. The run then built all four sets and nine text styles, and saved the file. Rendered, Icon's eight members drew their glyphs. A second run planned nothing but the four text styles whose weight Toghen writes every time, since FigCraft cannot bind a weight.


## The four native elements

> **Built 28 October 2026:** button, field, checkbox and radio and switch, and dialog. All four are native elements styled by name in the components layer, with no script and no command. Their specs are in specs.md.

### What was chosen, and why

- **Native first, all the way.** The checkbox and radio button stay the platform's, coloured with `accent-color`: the keyboard, the forced-colours mode and the platform's own look come free. Only the switch is drawn, because no browser but Safari draws one, and Safari only from its own `switch` attribute.
- **The switch is the input alone.** `appearance: none`, the track its background, the thumb a radial gradient in `currentColor`. No pseudo-element, which an input does not reliably take, and no wrapper. `role="switch"` both means it and draws it, as principle 3 asks.
- **`@scope (:root) to (ins-tabs)` keeps the button rule out of the tab list.** A tab is a `<button>`; a plain `button` rule would have reached it with a radius and a minimum height the tab would have had to undo. Rejected: `button:not(ins-tabs > button)`, whose `:not()` weighs as much as its argument and would have beaten the tab's rule. `@scope` reached the last engine with Firefox 146, by my reading; it was checked here in the built-in browser only.
- **Invalid is `:user-invalid`.** It waits until the person has changed the field and left it, so a required field is not red on arrival. `aria-invalid="true"` covers what the app decides.
- **The selection axis now reads `:checked` too:** `:is([aria-selected='true'], :checked)`, since a checkbox's checked is the same state as a tab's selected. Two new axes: `variant`, first, and `validity`.
- **A control's edge is `lineStrong`,** #8a8a8a, 3.4:1 on white. The old line, #e0e0e0, is 1.3:1, under the 3:1 WCAG asks of a control's boundary; it stays for dividers and disabled edges.
- **The dialog keeps the platform's state.** It opens on `command="show-modal"` and closes on `close` or Escape, as the ruling on what the platform keeps says. Its width is a token, `ins.size.measure`, and the browser's own `max-width` keeps it inside a narrow window.
- **The tick is Tabler's `check`,** added to the shipped icons for the FigCraft checkbox, and useful beside a menu item later.

### What the build found

- **A variant's states keep their own variables.** The button's `variant` axis folds into a collection, but its hover and disabled stay in the path, since `solid.hover` holds a value with nothing at `hover` to fold into. The plan said so. It first refused to fold `variant` at all, until `button.hover.borderColor` gave `solid.hover.borderColor` a rest value.
- **A text whose colour stays in the path must bind the group.** Since 0.1.11, Toghen warns of a token named outright that a member's part replaces. The button's label first named `{ins.button.color}` outright, so the disabled members kept black text. Bound with `tokens="{ins.button}"`, it follows each member's part.
- **That border then leaked into CSS.** `button.hover.borderColor` reached the plain button under the pointer, in the browser too; `plain.hover` now clears it.
- **A part axis makes no guard.** The switch needs `guard selected { is (input)selection selected }` written out to move its thumb. Reported, with the next finding's mirror, as two issues on Codeberg, Toghen/figma; both fixed in `@toghen/figma` 0.1.11. On 29 October 2026 insufferable moved to it: the switch now says `guard selected` alone and Toghen supplies the body. The check read the nine component files with no error and no warning, the switch built the same members (the thumb at the end in its four selected ones), and the library synced with nothing changed.
- **The outline sits outside the button,** so in FigCraft the ring is an outer frame padded by the outline's width and offset (`space.1`). A member is 8px wider and taller than the button it draws.

Not drawn in FigCraft: the placeholder, the select and the textarea; a disabled checkbox; the switch right to left; the dialog's shade. No component for a label beside its checkbox.

### What was checked

In the built-in browser: each button 36px tall, the solid one in the accent, the disabled ones grey; a tab next to them kept its square corners and no border. On `dev/field.html`, the email field turned red only after "nope" was typed and the focus left it, and the focus ring drew around the next field. The checkboxes, radio buttons and switches drew checked, unchecked and disabled, and the right-to-left switch mirrored. The dialog opened on its button's command over the shade, and Escape closed it, which the page heard at the root.

`pnpm figcraft` built Button (24 members), Checkbox (8), Switch (8), Field (8) and Dialog (1), whose buttons are instances of Button, and saved the file. Each set was exported and looked at. `pnpm typecheck` and `pnpm test` pass.

## The shape of the tokens

> **Ruled 29 October 2026,** as proposed below, in three steps, each checked before the next: the split, the palette, the theme. Toghen's own checker passed the tokens before any of it: no holes, no collisions.

The tokens were well formed but not well shaped: one file held the vocabulary, the primitives, the colours and every element; the colours were bare hex values; and there was no modifier, so a dark theme had nowhere to go.

### The ruling

1. **One file per concern, in one set,** as Toghen's running example lays them out: the vocabulary, the scales, the type, the colour roles, and one file per element. No value changes, and the resolved tokens are compared before and after.
2. **A palette under the colours.** gosfuig generates a grey, a blue and a red family from `tokens/palette.config.json` into `tokens/palette.tokens.json`, with its own command, `pnpm palette`; the output is checked in. White and black sit beside them. Each colour role refers to a step instead of holding a hex value, and keeps its name. The colours move to their nearest step; a table of every role's old and new colour and the contrast it must keep comes before the move.
3. **A `theme` modifier holds the colour roles,** with one context, `light`, the default, spelled `[data-theme='{context}']`. As `@toghen/ui` does it, and not as the running example does: there the roles sit in the base and a dark context overrides some of them, so a role a dark file forgets keeps its light value without a word. With every context a whole file, a missing role is a hole `toghen-query check` reports.

### Considered and rejected

- **The palette under `ins`.** gosfuig flattens a dotted prefix, `ins.palette`, into `ins-palette`. The palette is a top-level group, `palette`, beside `ins`.
- **gosfuig inside `pnpm build`.** The palette changes rarely, and shaping its curves is design work; its output is checked in like any token file.

### What was checked

**The split, 29 October 2026.** `base.tokens.json` became twelve files, read in this order: vocabulary, scales, type, theme.light (the colour roles, still in the base set until the theme step), page, then one per element (`choice` holds the label beside a checkbox, the checkbox and the switch; `field` holds the label above a field). Every token's written value, resolved value, type and description, and the vocabulary each of the 54 groups sees, were listed before and after through `@toghen/lib`: identical, 174 tokens. `toghen-query check` found nothing. The stylesheet's rules are identical; 44 lines of the token layer changed order, which custom properties do not care about. `pnpm figcraft --dry-run` planned no change but the four text-style weights it writes every run.

**The palette, drafted.** `tokens/palette.config.json`: a grey family with no chroma, blue and red pinned at step 600 to today's accent and danger. Each role moved to its nearest step in OKLab, every contrast pair checked; the table was shown before the move. The greys' default ramp leaves a gap at the light end, `gray.25` #f8f8f8 to `gray.50` #e3e3e3, so the fill under the pointer would get lighter. The greys were then tuned: a lightness ramp from 0.97 to 0.22, gamma 1.4, S-curve 0.2, chosen by a search over gosfuig's own ramp for the curve whose steps land nearest today's six greys while text.2 keeps 4.5:1 and lineStrong 3:1. Its steps run #f5f5f5, #eeeeee, #e0e0e0, #cfcfcf, #b9b9b9, #a1a1a1, #888888, #6e6e6e, #575757, #414141, #2d2d2d, #1b1b1b; every grey moves by at most 3 in each channel, the line lands exactly, and gosfuig's own check for the family passes (700 on 200, 4.64).


**The palette, moved, 29 October 2026.** `gosfuig` 0.2.0 is a dev dependency; `pnpm palette` writes `tokens/palette.tokens.json`, read second in the set, after the vocabulary. Its colours are W3C colour objects in OKLCH with a hex fallback, not the hex strings its `--srgb` mode writes, which the format does not allow; the stylesheet writes them as hex. Nine roles now refer to a step, as tabled. Not as ruled: white and black do not sit beside the families. Black would serve only the shade, which needs an opacity a reference cannot give; white is two roles' value, kept there with `clear` and `shade`. `toghen-query check` found nothing. Every role resolves to its tabled value, and the demo pages draw them (`getComputedStyle`: text #1b1b1b, a control's edge #888888, the line #e0e0e0). `pnpm figcraft` made the 36 steps variables and the roles their aliases, and a second run planned nothing; the button set renders as before. gosfuig's own check fails the blue and the red (700 on 200, 4.33 and 4.49), pairs insufferable does not use.


**The theme, refused, 29 October 2026.** With the roles moved into a `theme` modifier whose one context is `light`, `@toghen/lib` refused the document: `Modifier "theme" has only one context, which is equivalent to a set. Use a set instead, or add more contexts.` Its code cites the W3C Resolver: a tool must throw on a modifier of one context. So step 3 as ruled breaks the standard. The resolver went back to step 2's shape, the roles in the base set, and the tokens and the stylesheet were checked identical to step 2's. The roles move into the modifier together with a second context, `dark`; `theme.light.tokens.json` is already the whole file a context needs. Done with the dark theme, below.

### Open

- **The greys' curves.** gosfuig's default grey came out tinted and steep. Settled by the search above; the studio can still reshape them by eye.
- **`color-scheme`.** Settled with the dark theme: the page says `color-scheme: light dark`, in `base.css`.

## The dark theme

> **Ruled 29 October 2026,** as proposed below. It brings the `theme` modifier the shape of the tokens waited for: two contexts, `light` the default and `dark`, each a whole file of the colour roles.

### The ruling

- **The system chooses.** The theme follows the platform's own signal, `prefers-color-scheme`, spelled `@media (prefers-color-scheme: {context})`, whose two values are the contexts' names. No script, and the platform's controls already follow it. Rejected for now: `[data-theme='dark']`, which lets an app offer its own switch but leaves a page that sets nothing light. `@toghen/postcss` takes one spelling per context, so it is one or the other.
- **`color-scheme: light dark`** on the page, in `base.css`, so the platform draws its checkboxes, radio buttons, the select's list and the scrollbars in the theme. Written as CSS: the W3C format has no type for it.
- **Every dark role is a palette step,** no new colour. The page is `gray.950`, today's text; the text `gray.50`. The accent lightens to `blue.400` and the text on it turns dark, `gray.950`: at `blue.600` the accent as text, a summary under the pointer, would be 3.26:1 on the dark page. The shade deepens to black at 60%.

| Role | Light | Dark |
|---|---|---|
| `surface` | white | `gray.950` |
| `text.1` · `2` · `3` | `gray.950` · `600` · `400` | `gray.50` · `400` · `600` |
| `fill` | `gray.50` | `gray.900` |
| `line` · `lineStrong` | `gray.100` · `500` | `gray.800` · `500` |
| `accent` · `accentStrong` | `blue.600` · `700` | `blue.400` · `300` |
| `onAccent` | white | `gray.950` |
| `danger` | `red.600` | `red.400` |
| `shade` | black at 40% | black at 60% |

Every contrast pair that must hold holds in both: text 14.85 on the dark page, quieter text 6.67, a control's edge 4.86, the accent 5.77 as a ring, as text and under its own text, the danger's edge 5.40.

### Left for later

- **A raised surface.** In dark a dialog has the page's own colour; the shade and its border set it apart. A lighter `raised` role would be a role of its own.
- **The switch's thumb** takes the page's colour, so it is dark in dark.

### What was checked

`toghen-query` reads the theme with two modes, light the default, and finds no hole: both files hold all thirteen roles. Every token's value in light is the same as before the theme, by the same listing as the split's. The stylesheet's rules are unchanged but for `color-scheme: light dark` on the page; the token layer gained a block per context under `@media (prefers-color-scheme: …)`, which grew the sheet from 33.3 to 41.2 KB, since each block repeats every token that reads a role, not only the roles. In the built-in browser with the scheme emulated dark: the page #1b1b1b, its text #eeeeee, a control's edge #888888, the solid button #519adf with #1b1b1b text, the tab strip's line #414141; the platform drew the checkboxes, radio buttons and select dark. Emulated light, the values are the light ones.

In FigCraft the roles moved from the `insufferable` collection into a `theme` collection with two modes. The sync refused the move until told `--allow-breaking`, since it removes the old variables; only the library's own components bound them, and the sync rebound them (the checkbox, which names roles outright, took 15 steps). The file was copied aside first. A second run planned nothing. A copy with the page set to dark rendered the button, field, switch and dialog sets in the dark roles.

## Links

> **Ruled 29 October 2026,** as proposed: the native `a` with an `href`, matched by `:any-link`, in the accent and always underlined; under the pointer the strong accent and a 2px line; focus the button's ring; no colour of its own for visited.

### Why always underlined

In dark the accent is 2.57:1 against the body text, under the 3:1 at which WCAG lets colour alone mark a link; in light it is 3.26:1. The line is the mark in both, and the hover thickens it so that change is not carried by colour alone. On the page the link is 5.28:1 in light and 5.77:1 in dark, 7.88 and 7.51 under the pointer.

### The tokens

`ins.link`, in `tokens/link.tokens.json`, read after the page: `color`, `textDecorationThickness` (`border.1`, `border.2` under the pointer), `textUnderlineOffset` (`border.outset`, 2px: a gap clear of an edge, as an outline's offset is), and the outline's three keys. No new colour and no new primitive.

### What was checked

`toghen-query` finds no hole, and under `pointer=hover` the colour and the thickness are the hover's. In the built-in browser, light: a link #0a6fb8, underlined, 1px at 2px from the text; under the pointer #00548f and 2px; tabbed to, the accent ring 2px outside; an `a` with no `href` kept the text's colour and no line. Dark: a link #519adf, underlined, beside text #eeeeee.

### What the build found

- **A text style also sets the underline,** so Toghen refuses `textStyle` beside `textDecoration` on one text. The Link's label takes the body's family, size, weight and line height member by member instead.
- **The underline does not reach FigCraft.** Toghen plans `textDecoration` on each of the four members, writes it, stamps it, and plans it again on the next run; the file holds no underline, and the render draws none. FigCraft 0.10.0 takes `textDecoration` from `node.set` in a scratch copy, in either spelling, and keeps it through later writes of the font, the size, the line height, the characters and the fill. So the fault is on Toghen's side of the FigCraft write, `@toghen/figma` 0.1.11. Until it is fixed, the Link is drawn without its line, and every sync patches its four members. Reported on Codeberg, Toghen/figma, the same day. Fixed in `@toghen/figma` 0.1.13: the FigCraft writer mapped a text's alignments, case and decoration but never wrote them. With 0.1.14 the Link draws its line, and a second run plans nothing.
- **Not drawn in FigCraft:** the line's thickness and offset, which a component file cannot bind, so the hover's thicker line neither.

## Divider, table, callout

> **Built 29 October 2026,** as proposed: three elements with no script and no command. Their specs are in specs.md.

### What was chosen, and why

- **The divider is `hr`, the table is `table`,** styled by element name, as every native element is.
- **The callout is styled by its role,** `role="note"` or `role="alert"`, since no element means it: `<aside>` is a complementary landmark, and a page with three notes would have three landmarks. The role is both what it means and what draws it, as principle 3 asks. Its kind is a variant, so `danger` joins the `variant` axis.
- **Two roles, `accentTint` and `dangerTint`.** On `blue.50` in light a link is 4.26:1 and the quieter text 4.12:1, under 4.5; on `blue.25` they are 4.99 and 4.82, so the tints are the palest steps, and the bar at the start does the marking. In dark, `blue.900` and `red.900`, where the link is 5.16 and 5.31.
- **The header cell is a group of its own beside the cell's,** `ins.table.header`, not a part: being a header is what the cell is, not a state it enters. In CSS a `th` reads the cell's mixin and then the header's.

### What was checked

`toghen-query` finds no hole, and the danger callout's ground in dark resolves to `red.900`. In headless Chrome, the overview page in light and in dark: the divider, the table with its quieter header over a stronger line, the two callouts. In the built-in browser: the alert appeared on Save, in the danger; a header cell is `text.2` over `lineStrong`, a data cell `text.1` over `line`, both with 12px at the start; a right-to-left table puts its first cell at the right.

In FigCraft: Divider (one member), Callout (rest and danger), TableCell (cell and header) and Table, a header row and two rows of TableCell instances. The table cell takes its kind's group through the axis, `{ins.table.(input)kind.color}`. Each set was rendered and looked at.

## The menu

> **Ruled 29 October 2026,** as proposed: `<ins-menu popover>`, opened by a button's `command="toggle-popover"`; the element adds the roles, the keyboard and the closing after a choice, and sends no command of its own. A raised surface comes with it.

### The ruling

- **Open is the platform's.** The menu is a popover, opened and closed by the platform's own commands, light-dismissed, its focus returned to its button; the platform exposes the button as expanded. An app that wants to know listens for `toggle`, and one that wants to refuse an opening cancels `beforetoggle`. So the menu sends no `--expand` or `--toggle`: the question that waited for it stays open, for a disclosure that is not a popover.
- **The items are buttons,** each sending what its author gives it. The element closes the menu once an item has been chosen, after the item's own command.
- **The element writes** `role="menu"`, `role="menuitem"` on each button, and a label from the button that opens it.
- **The keyboard,** after the WAI-ARIA menu button pattern: on the button, Down opens on the first item and Up on the last; in the menu, Up and Down move and wrap and pass over a disabled item, Home and End go to the ends, Tab closes and moves on, Escape closes (the platform's).
- **Placed by CSS anchor positioning,** under its button, flipping above when there is no room; the button that opens a popover is its anchor. Without anchor positioning the menu opens where the browser puts a popover, in the middle of the window.
- **A raised surface,** `ins.color.raised`: white in light, `gray.900` in dark, for the menu and the dialog. In light a shadow sets it off the page; in dark the lighter ground does, and the shadow's colour is clear.
- **An item** is a plain button across the menu, in the label style. Under the pointer the fill; focused, the accent ring drawn inside, as a tab's is: the fill alone is 1.16:1 against the menu, under the 3:1 a focus indicator wants.

Not built: checkbox and radio items, submenus, finding an item by its first letter. Open UI's proposed menu elements would replace the element if they ship.

### What was checked

`toghen-query` finds no hole; the raised shadow resolves to black at 12% in light. In the built-in browser, light: a click opened the menu 4px under its button, at its start, `role="menu"` labelled by the button, each item a `menuitem`, the shadow drawn. From the button Down opened it on Cut and Up on Select all; Down twice from Cut passed over the disabled Paste to Select all; Enter on it sent `--select-all` to the editor, closed the menu and gave focus back to Edit, all heard at the root; Tab from inside closed it and moved to the button after Edit. Dark: the menu `#2d2d2d` over the page `#1b1b1b`, the focused item ringed in `#519adf`. The first click of a session left focus on the button; a second, and a click from script, landed on Cut: the pane taking focus on its first click, as far as was seen. `pnpm test` adds the vertical walk, six pass.

In FigCraft: MenuItem, eight members over pointer, focus and availability, its ring the item's own stroke; Menu, two items, a separator, a disabled one and a last, on the raised surface with the raised shadow as an effect. Rendered in light and, from a copy set to dark, in dark. The shadow falls outside the set's bounds, so the export does not show it. The Icon set gained `chevron-down`.

## The segmented control and the toolbar

> **Ruled 29 October 2026,** as proposed: the segmented control is a native radio group styled as segments, with no script and no command; `<ins-toolbar>` holds toggle buttons and brings the second command, `--press`.

### The ruling

- **A segmented control is a radio group.** Choosing one of a few is what radio buttons mean, so the platform gives one choice, the arrows, one tab stop, the form's value and `change`. `fieldset[data-variant="segmented"]`: each label a segment, its circle hidden, the checked one read by `:has(> input:checked)`. No custom element, no command: checked is the platform's state, as a checkbox's.
- **A toolbar sends `--press`.** A button with `aria-pressed` is a toggle; the toolbar wires it to send `--press` to itself, and unless the app cancels, flips `aria-pressed`. One tab stop, the arrows walk it after the WAI-ARIA toolbar pattern, and moving does not press. Plain buttons in it are left alone.
- **`pressed` is a value of the selection axis,** spelled `[aria-pressed=true]`, so any toggle button, in a toolbar or not, takes its look from `ins.button.pressed`.

### Not as proposed

- **The pressed and checked looks are the accent.** Proposed: a pressed button in the fill with the strong accent's text, a checked segment on the raised ground with a stronger line. The fill against the page is 1.16:1, and WCAG wants 3:1 of what shows a state (1.4.11). Both now take the accent's ground and the text on it, 5.28:1 against the page in light and 5.77:1 in dark, as a solid button does; under the pointer the strong accent.

### What the build found

- **A variant value shares its name with every group.** `segmented` as a value of the variant axis made `ins.segmented` the "segmented" part of `ins`, so Toghen took `ins` for a component and SegmentedOption lost its axes; the sync stopped and saved nothing. The model says it: part keys and child keys share one namespace. The control's selector, `fieldset[data-variant=segmented]`, is the stylesheet's own and needs no vocabulary value, so it has none.
- **Pressed moved the button's colours.** With `selection` now an axis of the button, the button's rest colours fold into a `selection` collection: five variables moved from `variant`, and the Button set was rebuilt, 48 members for 24. The sync needed `--allow-breaking`; the file was copied aside first, and only the library's own sets bound them.
- **The toolbar's buttons are not made plain by the toolbar.** Proposed as "the plain button variant", it is the author's `data-variant="plain"`: an element writes roles and wiring, not looks.
- **The legend is hidden.** A fieldset's border breaks around its legend; the segmented control's border is the fieldset's, so the legend is visually hidden and still names the group.

### What was checked

`toghen-query` finds no hole; under `variant=plain, selection=pressed, pointer=hover` the button takes `pressed.hover`, and a checked segment under the pointer `selected.hover`. In the built-in browser: the segmented control, a click on Grid and Left back to List, the form's value logged each time; the checked segment `#0a6fb8` with white text, the disabled one grey, the ring around the group, the corners clipped; right to left, the first segment at the right. The toolbar: one tab stop, `--press` wired on the three toggles and not on Clear; a click pressed Bold; Right twice from Bold passed over the disabled Underline to Clear; Left and Space turned Italic over; in the controlled toolbar the app's refusal kept Strike unpressed; every `--press` heard at the root. `pnpm typecheck` and `pnpm test` pass.

In FigCraft: SegmentedOption (8 members), Segmented (rest and focus), Toolbar of Button instances, and the Button set rebuilt with its selection axis. Rendered; a second run planned nothing but the Link's underline.

## The listbox

> **Ruled 29 October 2026:** the native `<select>` with `size` above 1 or `multiple`, styled; no element and no command. Rejected for now: `<ins-listbox>` reusing `--select`, whose only gain is options holding more than text.

### What the build found

- **`size` counts the platform's rows.** In Chrome's customizable select the list was 120px for five rows of 24px, and the field's padding and border-box sizing hid the last. An option has no block padding, and the list measures its content box: five rows then end exactly at the list's inner edge.
- **In the customizable list, options take focus.** Down after a click moved focus from Pear past the disabled Fig to Quince and left the choice on Pear; Space chose Quince. The platform's own behaviour, kept. The focused option had the platform's thin outline; it now takes the house ring inside, in the text on the accent when chosen.
- **Toghen 0.1.11's new warning caught the ring.** The option's ring named its rest colour outright, which the focused members replace. A stroke cannot bind a group, so the focused members name it through `guard focus`, the one-word guard 0.1.11 supplies; selection folds into its modes, so a chosen option's ring follows.
- **FigCraft draws a disabled option under the pointer with the hover's fill.** The tokens say the disabled ground applies (`applies` gives `disabled.backgroundColor`), and the browser draws it so. In Figma the pointer stays in the path, so the hover's ground is a variable of its own, and it has no disabled mode for the folded availability to pick. A member then disagrees with CSS where a part left in the path meets a later folded axis that the path's token lacks. Reported on Codeberg, Toghen/figma, the same day; fixed in 0.1.14, where a member binds the variable that carries the token `applies` picks over every part, folded ones included. The hovered, disabled option now binds the rest's ground and pins `availability=disabled`. The same fix redrew two Button members and one SegmentedOption member, the same case.

### What was checked

`toghen-query` finds no hole. In the built-in browser, Chrome's customizable select: five rows exactly for `size="5"`; a chosen option `#0a6fb8` with white text and the platform's tick; Fig grey; a click on Pear logged the form's value; Down moved focus to Quince, ringed `#0a6fb8` 2px inside, and Space chose it; dark drew the list on the dark field. In FigCraft: ListboxOption (16 members), Listbox of five instances. Not checked in Safari or Firefox, where the list is the browser's own.

## `@toghen/figma` 0.1.14

> **Moved 29 October 2026,** from 0.1.11. Two issues insufferable reported are fixed in it: the underline that never reached FigCraft (0.1.13), and a member binding a path-kept part where a folded one outranks it (0.1.14).

Checked first on a copy of the library from Toghen's own checkout, then on the library itself: the check reads the 21 files with no error; the sync redrew the Link's four members with their line, two of the Button's, two of ListboxOption's and one of SegmentedOption's; a second run planned nothing, the Link included.

## The active state

> **Ruled 29 October 2026,** as proposed: a control held down goes one step deeper than under the pointer. The state is `active`, the second value of the pointer axis, spelled `:active`; "pressed" was already the toggle button's `aria-pressed`.

### The ruling

- **Buttons, outlined and plain:** the line's grey (`ins.color.line`) where hover is the fill. Solid, and a pressed toggle in any variant: a new role, `ins.color.accentDeep`, `blue.800` in light and `blue.200` in dark, where hover is the strong accent. Text on it is 11.50:1 in light and 9.46:1 in dark.
- **A menu item and a segment** do the same: the line's grey, and a checked segment the deep accent.
- **Left out:** links, tabs and the disclosure answer the pointer with colour, not a ground, and a press adds nothing there; a native select's options do not report `:active` reliably.
- **No contrast rule for it.** It lasts as long as the press, so the 3:1 a state's mark wants does not apply.

### What the build found

- **The base active needed a border.** The solid and pressed active looks set the border, and the button's own active did not, so Toghen could not fold the variant and the selection: the dry run planned moving every button colour between collections. The base active now names `lineStrong`, as hover does, and plain's active the clear border, as plain's hover does. The fold is then as before, with no breaking move.
- **A pressed toggle that is also disabled takes the accent under the pointer,** with the disabled grey text on it. `pressed.hover` and now `pressed.active` have two parts and beat `disabled`'s one, in the browser and in FigCraft alike. It predates this ruling; not fixed here.
- **The style plan always shows four updates,** with or without this change. Rerun noise in the text styles, not looked into.

### What was checked

`toghen-query` finds no hole. In headless Chrome, a real mouse held down on each control in both themes, colours read while held and released away so no click went out: outlined and plain `#eeeeee` under the pointer, `#e0e0e0` held (dark `#2d2d2d`, `#414141`); solid, a pressed toggle and a checked segment `#00548f` then `#073b66` (dark `#76b0e9`, `#9bc4ef`); a menu item and a segment the greys; the disabled button unchanged. In FigCraft: 24 new Button members, 4 MenuItem, 4 SegmentedOption; rendered; a second run planned nothing but the style noise. Not checked in Safari, where a tap has needed a touch listener before it shows `:active`.

## Selected and disabled

> **Ruled 29 October 2026,** as proposed: a pressed toggle, a checked segment and a chosen listbox option keep a grey ground when disabled: the line's grey (`gray.100` in light, `gray.800` in dark), the disabled text, and on the button the line for its border. Rejected: the disabled solid button's fill, `gray.50`, 1.04:1 against the page, where the selection would vanish again.

### Why

`toghen-query` showed one flaw in three controls. At rest, disabled (one part, on the later axis) beat selected (one part), so a disabled fieldset hid the segmented control's choice, and a pressed toggle or a chosen option looked unselected. Under the pointer, selected and hover (two parts) beat disabled, so they took the strong accent with the disabled text on it. The checkbox and the switch were spared: their tick and knob show the state. The new tokens, `ins.button.pressed.disabled`, `ins.segmented.option.selected.disabled` and `ins.listbox.option.selected.disabled`, have two parts and the later axis, so they win at rest, under the pointer and held down, in any variant.

### What the build found

- **The sync moved variables between collections.** With the new tokens, the button's disabled colours fold under `selection`, and the segment and the option keep availability in the path: seven breaking moves. The file was copied aside and the sync run with `--allow-breaking`.
- **A breaking move leaves members looking hand-edited.** Removing the old variables unbound the members that used them, and the next run read the missing bindings as changes made in Figma and left them: the pressed and disabled toggle drew white, the plain one clear, a checked and disabled segment clear. Toghen's notes said so, under the run's other notes. `--overwrite-drift` on the three component files alone rebound them; a rerun then plans nothing for them.
- **The Checkbox and the Dialog carry the same leftover drift** from earlier breaking moves (14 and 4 notes in the committed library). Not touched here; settled with `@toghen/figma` 0.1.15.

### What was checked

`toghen-query` finds no hole, and `applies` gives the new token for every combination of variant, pointer and focus. In headless Chrome, with the markup added to the overview page and a real mouse: a disabled pressed toggle, a plain pressed one with `aria-disabled`, a checked segment in a disabled fieldset and a chosen disabled option all `#e0e0e0` with `#a1a1a1` text at rest, under the pointer and held (dark `#414141` and `#6e6e6e`); an unpressed disabled toggle and an unchecked disabled segment unchanged. In FigCraft, every disabled member sampled from the renders: pressed, solid and pressed, plain and pressed, and a checked segment `#e0e0e0` in all three pointer states; ListboxOption rendered and looked at.

## `@toghen/figma` 0.1.15

> **Moved 29 October 2026,** from 0.1.14. The issue insufferable reported is fixed in it: a binding lost to a breaking variable move is now written again, not kept as a hand edit, and a set's summary line counts the fields it kept as drift.

A stamp written before 0.1.15 does not record what its fields were bound to, so the drift already in the library stayed, as the release says. Its new count named it: Checkbox 14 fields, Dialog 4. One run with `--overwrite-drift` on those two files settled it.

- **The Checkbox** had lost the bindings of its Box's fill and stroke and its Tick's and Dot's fill, the case the fix covers.
- **The Dialog was another case.** Its Keep and Discard buttons were instances of two Button members that no longer existed, left over from a rebuild of the Button set, and Toghen read each as a swap made by hand. The fix does not cover an instance whose main the sync deleted. Added to the same issue on Codeberg, Toghen/figma.

### What was checked

The library was copied aside first. After the run, the saved file binds every Box, Tick and Dot fill again, and the two instances use the plain and the solid Button at rest. Rendered: the checkbox and the radio in their eight states, the dialog with a plain Keep it and a solid Discard. A dry run of every file then planned nothing and counted no drift.

## The base typography

> **Ruled 29 October 2026,** as proposed: three new text styles, `title` (Fraunces, 1.5rem, 600) for `h2`, `heading` (Archivo, 1.25rem, 600) for `h3` and `small` (Archivo, 0.875rem, 400) for `small` and `figcaption`; `h4` to `h6` in the body style in bold; code in the platform's monospace; 24px above every heading and 8px below; and the type page rebuilt as a specimen. It closes the open question of the base layer, which styled only the page and a top heading.

### The ruling

- **The sizes are five steps,** 0.875, 1, 1.25, 1.5 and 2rem. The new 1.5rem needed a name between `lg` and `xl`, so the 2rem size became `xxl` and `xl` is now 1.5rem. *Rejected:* a name out of order for the new step.
- **The serif for the top two levels, the sans below.** Fraunces is a display face, at its best large; at 1.25rem and under, a heading reads better in the text's own family.
- **Code has a family, not a style.** Inline code should keep the size of the text around it, and a W3C dimension has no unit for that (`em` is not in the format). The family is `ui-monospace, monospace`, with no font shipped.
- **Only headings get margins.** Paragraphs, lists and quotes keep the browser's `1em`. No line length in the base: the page sets its own.

### What the build found

- **The heading group nests by level.** `ins.heading` holds the shared margins and the bold body; `ins.heading.h1` to `h3` hold only their style, applied after it. The base rule writes `font` before `font-weight`, so the bold survives the shorthand.
- **The dialog's title is an `h2`,** so it now takes the title style in the browser; its component file names the same style, so FigCraft draws it in Fraunces too.
- **Renaming a size made the display style read as hand-edited.** The display style was bound to `xl`; the variable sync gave `xl` its new value, the style followed it to 1.5rem, and the style sync then found a size it had not written, and left it. One run with `--overwrite-drift` rebound it to `xxl`. The same family as the bug fixed in `@toghen/figma` 0.1.15, on the style side. Reported on Codeberg, Toghen/figma, the same day.
- **FigCraft's text styles are all Regular.** Every style in the library, the label's 500 and the display's 600 included, reads `Regular` in the file, as it did before this change, so a component text in one of them draws at 400 in FigCraft. The fault is Toghen's, `@toghen/figma` 0.1.15: it takes a text style's name from a `fontStyle` member of the token, which the W3C typography type does not have, and never reads `fontWeight`, so a token written to the format always gets Regular. FigCraft lists the faces (Archivo Medium and SemiBold, Fraunces SemiBold) and keeps a SemiBold style written by hand. Reported on Codeberg, Toghen/figma, the same day. Until it is fixed, the library's text styles are all at 400. The style plan, which showed four updates on every run, now shows seven, one per text style; it may be the same cause, and is mentioned in the same report, but was not traced.

### What was checked

`toghen-query` finds no hole; typecheck and tests pass. In the built-in browser, light and dark, computed on the article: `h1` Fraunces 32px 600 on 40px, `h2` Fraunces 24px 600, `h3` Archivo 20px 600, `h4` Archivo 16px 600, each 24px above and 8px below; `p` 16px 400 on 24px; `small` and `figcaption` 14px on 21px; `code` in the monospace at 16px, with no shrink from the browser's monospace default; `kbd` inside `small` at 14px. Both families loaded, upright and italic. In FigCraft: three new styles and two new size variables, the dialog's title in Fraunces at 1.5rem, and a second run with nothing to write but the style plan's updates.

## A variant is a class

> **Ruled 29 October 2026,** and made the same day: every variant moved from `data-variant` to a class. The principle is in [specs.md](./specs.md#principles).

### The question

The variants were written `data-variant="solid"`, on the reading that a variant has no ARIA meaning and so belongs in a `data-*` attribute. Egildo asked whether `class` would do, used for what a thing is: CSS has its own syntax for it.

### What the platform says

HTML asks authors to use class values that describe the nature of the content, not its look, and keeps custom data attributes for data private to the page "for which there are no more appropriate attributes or elements". A kind of button, a kind of note, a radio group drawn as segments: each is the nature of its element, which is what `class` is for. So `data-*` was the less fitting attribute, not the more careful one.

### The ruling

- **Each attribute has one job.** The element name says what a thing is; an ARIA attribute or a native pseudo-class says its state; a class says its kind; `data-*` is left to the app.
- **Never a class for a state.** The earlier principle stands for states: `aria-pressed`, not `.pressed`.
- **A class is paired with its element.** The stylesheet reads `button.solid`, `fieldset.segmented`, a note's `.danger` under its role, never a bare `.solid`, so an app's own class of the same name elsewhere is left alone. The components layer keeps any rule of the app's above them.
- **Not a class that names the element.** The ruling on the disclosure stands: a class that says only what the element name says is still rejected.

### What changed

The vocabulary spells the variant axis `.solid`, `.plain`, `.danger`; the segmented control's own selector is `fieldset.segmented`; the stylesheets' comments, two token descriptions, every demo page and specs.md's markup follow. The coming parts are written as classes from the start: pill tabs, the tag, the chip list.

### What was checked

The built stylesheet holds no `data-variant`, and its variant rules read `:where(.solid)`, `:where(.plain)` and `:where(.danger)` nested under their elements. `toghen-query` finds no hole; typecheck and tests pass. In the built-in browser, on the index: the solid button in the accent, the outlined one clear, the plain one with no border, the danger note in its own tint beside the plain one, the segmented control laid out with its legend hidden. A FigCraft dry run plans no change to the variables or the components, since the sync reads the token names, not the selectors.

## The small parts

> **Ruled 29 October 2026,** as the first batch of the coverage that `beltype-studio-experiment`'s FigCraft file asks for, and built the same day: the icon button, the count, pill tabs, the tag and the chip list. Their specs are in specs.md.

### Where it comes from

The studio file draws an application: a desk of panes, docks, pill tabs with counts, trees, inspector rows, chips, logs. insufferable held the parts of a document. The coverage is built first, in four batches (the small parts; the rows; the shell; the studio screen rebuilt as a benchmark), at today's look; the style is studied after, and changes token values, not markup.

### The ruling

- **Icon button:** the plain button holding only an icon, named by `aria-label`, drawn square. No new markup.
- **Count:** `<data value>` inside a control.
- **Pill tabs:** `ins-tabs class="pill"`, the same element.
- **Tag:** `<small class="tag">`.
- **Chip list:** `<ul class="chips">`, each item's button sending `--remove` to the list; no script of insufferable's.

### What the build found

- **The icon button keeps the accent when pressed.** The proposal had it pressed as the studio draws it, the ink on a wash. The button's own ruling refused that ground already: the fill is 1.16:1 against the page, under the 3:1 a state's mark wants. So the icon button differs from the button only in its square.
- **The icon button is found by its markup:** `button[aria-label]:has(> ins-icon)`. An icon alone needs a name, so the selector asks for what the page must write anyway. A button with words and an `aria-label` is already a fault, since its spoken name would not be its visible one.
- **A count keeps the colour around it.** Studio draws the count in the same ink at 70%; on the solid button and the selected tab that falls under 4.5:1. insufferable's count takes the colour of its control whole and is set apart by its weight, regular beside the label's medium, and by tabular figures.
- **The tag's text is the strongest grey.** The second grey on the fill measured 4.39:1, under 4.5 for text; the first is 12:1 in light and in dark.
- **`--remove` sets no state.** The command rule names a command after the ARIA state it sets; removing a value sets none. The rule now says that a command that sets no state is named after what it asks for, and has no default. `src/commands.ts` lists it.
- **A disabled pill tab needed its own ground.** The pill's hover fill came through on a disabled tab, since the pill's hover outranks the tab's disabled; the pill now says disabled is clear, and selected and disabled keeps the line's grey, as the button's pressed and disabled does.
- **The stylesheet grew 9.6 KB,** to 88 KB, mostly the chip list's nested remove button with its three states. Its size stays an open item.
- **FigCraft:** five new sets, IconButton (72 members, the button's), PillTab (8), PillTabs, Tag and Chip; 35 new variables and three text styles (the tag's style, its alias, the size and tracking it needs). The first run's 50 variable updates changed no existing variable's value: a run into a scratch copy, compared variable by variable with the file before, found none changed. A second run plans nothing for the variables.
- **The tag is patched on every run.** Its label's case is written over its text style, which has none, and each run then rewrites the style and the case. The text draws in capitals all the same. Not traced; it may share a cause with the style plan's standing updates.

### What was checked

`toghen-query` finds no hole; typecheck and tests pass. In the built-in browser, light and dark: the icon buttons 36px square, the pressed one in the accent; the counts at 400 with tabular figures beside 500 labels; the pill tabs with the selected one at 5:1 on its tint in light and in dark, the disabled one grey; the tags in capitals at 12px; the chip list removing a value through `--remove` heard at the root, the focus moving to the next button, the remove icon 4.4:1 on the chip in light and 5.3:1 in dark. The demo page uses all five. In FigCraft, rendered: the pill tab's eight members, the icon button's grid, the tag in capitals, the chip with its ×.

## The rows

> **Ruled 29 October 2026,** as the second batch of the coverage, in two halves: the rows with no script (choice rows, property rows, status, log) built the same day, the tree to follow. Their specs are in specs.md. The references are now a principle: the specifications, MDN and the WAI-ARIA Authoring Practices Guide.

### The ruling

- **Choice rows:** `fieldset.choices`, labels holding radio buttons, as the segmented control is built.
- **Property rows:** `fieldset.properties` with `div.property` rows on a subgrid. The studio's "marked" dot is a checkbox, since its own words say only the marked rows become declarations: a choice the user makes, with a state the platform already has.
- **Status:** `small.status` with a kind, a dot whose word is read and not shown.
- **Log:** `ol.log`, a time, a status and the line.
- **File rows** are columns, so they are a table, which exists. The group header moved to the shell's batch, as the pane's heading.

### What the build found

- **Two new hues.** The statuses needed a green and an amber, so the palette has five families. gosfuig made both from the hue alone (150 and 70); the grey, the blue and the red are unchanged step for step. Its contract check passes both, and still fails the blue and the red at 700 on 200, as before. The roles: `ok` and `warn`, `500` in light and `300` in dark, each at least 4.5:1 on the page.
- **Warn needed its own shape.** As proposed, ok and warn were both dots told apart by colour alone, which WCAG's use of colour refuses. Warn is a triangle, a clip path in the stylesheet.
- **The status is drawn by its own ground and ring tokens,** not by the text colour, so the FigCraft set binds them and its kinds fold into modes.
- **The status's kinds join the shared variant collection.** `ok`, `warn` and `off` are values of the status's own variant axis, and Toghen folds every variant into one collection, so the button's and the callout's variables gained three modes holding their rest values. Nothing draws differently. A status axis of its own would need its own name for `danger`, since a key cannot be a value of two axes.
- **Two icons:** Tabler's `restore` for the reset, and `chevron-right` for the tree to come.
- **The IconButton set gained a glyph property,** so an instance can show any icon; the property row's reset is one.
- **The stylesheet is 103.7 KB,** 15.7 KB more for the four parts and the two colour roles.

### What was checked

`toghen-query` finds no hole; typecheck and tests pass. In the built-in browser, light and dark: the choice rows with the checked one on the tint (its description 4.8:1 in light, 6:1 in dark), the disabled one grey; the property rows lined up on one grid, the mark a ring at 3.5:1 and a filled dot in the accent, the resets disabled where the value is unchanged; the four statuses as a dot, a triangle, a square and a ring, each above 3:1 in light and in dark; the log's times and dots lined up. In FigCraft, rendered: ChoiceRow's eight members with a radio button instance, PropertyRow marked and clear, Status's five kinds, LogLine. A second sync plans nothing but the standing style updates and the tag's patch. The library's variables were compared before and after the sync: no value changed except the variant collection's three new modes.

## The tree

> **Ruled 29 October 2026,** as the second half of the rows' batch, after reading the APG's tree view pattern and its file directory example, and built the same day. Its spec is in specs.md.

### The ruling

- **The APG's markup:** nested lists, the `li` the node, its row a `span`, its children a `ul`.
- **Single select, selection apart from focus.** The arrows move; Enter or a click selects. The APG's guidance on selection following focus warns against it where selecting does work; in the studio, selecting a node moves the caret in the document.
- **The keyboard as the APG lists it,** with type-ahead, which it recommends for every tree. Not built: `*`, which it calls optional, and multi-select.
- **Two commands:** `--select` sets `aria-selected`; `--expand` turns `aria-expanded` over. The command rule had named `--expand` before any element sent it.
- **The element sends the command itself.** A node is an `li`, and only a button sends a command through `commandfor`; putting a button in each node would nest a control in a composite. So the element builds `new CommandEvent('command', { command, source })` with the node as the source and sends it to itself. The app hears it at the root in the capture phase, cancels it to own the state, exactly as with a tab.

### What the build found

- **A node is named by its row.** A `treeitem` takes its name from its content, and a parent node's content is its children too; the element points `aria-labelledby` at the row. The APG's example leaves this to the browser, with a row that holds only a word.
- **Type-ahead looks past the tags.** Matched against the whole row, "i" found nothing, since every row begins with its kind ("Section Informazioni utili"). A node is now found by its row's text without its `small.tag`s.
- **The chevron is the icon font's,** `chevron-right` from the subset, written as its code point in the stylesheet and turned 90 degrees when open, so FigCraft draws the same glyph (`chevron-down` there, since a component cannot turn a glyph by its state).
- **A click on the chevron opens and closes, a click on the rest of the row selects.** The chevron is a pseudo-element, which no event targets, so the element measures where the click fell: within the row's start padding and the chevron's width.
- **The row's states are its node's.** The selected and focused parts are spelled `:is([aria-selected=true] > *)` and `:is(:focus-visible > *)`, so the span reads the state of the `li` it sits in; the focus ring is drawn on the row, since the node holds its children.
- **A parent the app leaves unmarked is closed,** as in the APG's examples. Without script, every node is open, so a tree drawn before its script loads closes when it arrives.

### What was checked

The keyboard rules are pure functions, `treeAction` and `typeAhead` in `src/keys.ts`, with five new tests; eleven pass. In the built-in browser, on `dev/tree.html`, by real key presses: down, left to the parent, left to close it, down twice, right to open a closed section, right into it, Enter to select, "i" and later "v" for type-ahead, wrapping; the log heard `--select` and `--expand` at the root for each. A click on a chevron opened a node without selecting it; a click on its row selected it; with the app cancelling `--expand`, a click on the chevron changed nothing. One tab stop throughout; no end node carries `aria-expanded`; each node's name is its row. Light and dark: the focus ring and the selected tint show together on two rows. In FigCraft: TreeRow's 24 members, closed, open and end by selection, pointer and focus, rendered; the library's existing variables unchanged after the sync, and a second run plans nothing new.

## The shell

> **Ruled 29 October 2026,** as the first half of the shell's batch, and built the same day: the desk and its panes, the pane's head, the group header and the dock. The splitter and the narrow layouts are its second half. Their specs are in specs.md.

### The ruling

- **Desk and panes:** `div.shell` on the desk, `aside.pane` and `main.pane` as landmarks.
- **The pane's head:** its `header`, its buttons at the end.
- **The group header:** an `hgroup` inside a pane, the platform's element for a heading with a line beside it, styled only there.
- **The dock:** no new element. The toolbar, vertical, learns disclosure buttons after the APG's disclosure pattern; one pane per side is the app's.
- **The news dot:** a status of a new kind, `new`.

### What the build found

- **The panes take the surface; only the desk is new.** A pane role beside the surface would have been the same white in light, and in dark the raised grey, which is also the fill a control takes under the pointer, so a hover on a pane would not show. So the panes are the surface, and the desk sits a step below it: `gray.25` in light, black in dark. The warm values wait for the style study.
- **A pane's display hid nothing.** The pane is a flex column, and `display` outranks the browser's own rule for `hidden`; a closed pane showed. The pane now says `hidden` is `display: none`, as the choice rows had to.
- **A pane's heading is in the label style.** Its level is the document outline's, so the centre's `h1` would have been the display style; a heading in a pane's head is in the label style at any level.
- **The dock's icons** are seven more of Tabler's: `list-tree`, `folder`, `printer`, `adjustments-horizontal`, `stack-2`, `code` and `moon`. The shipped list is kept in order.
- **A text style for the dock,** `ins.typography.dock`: 0.75rem, medium, the word under an icon.
- **`new` joins the variant collection** as the other statuses did: one more mode on the button's and the callout's variables, holding their rest values.
- **Two component files re-patch their case on every run,** the tag and now the group header: both write `textCase` over a text style. This is the cause the tag's note left untraced.
- **The stylesheet is 119.5 KB.**

### What was checked

`toghen-query` finds no hole; typecheck and tests pass. In the built-in browser at 1400 by 860, light and dark, on `dev/shell.html`: the two docks, the structure pane with the tree, the main pane with its head (the title in the label style, the path in code, a status, the theme's icon button at the end), and the styles pane with pill tabs, group headers, a chip and choice rows. A click on Resources in the dock showed its pane and, by the demo app, hid Structure's; a second click hid it, and the main pane took the room. Down in the vertical dock moved the focus; one tab stop per dock. The news dot sits at the printer's corner, and the button reads "Print log new". In FigCraft: Dock, DockButton (four members, open by pointer), Pane with a slot, and GroupHeader, rendered. The news dot is placed at the glyph's corner by hand (`layoutPositioning=ABSOLUTE`, 14 and 0, its mark not clipping), as the stylesheet places it by percentages. After the sync, the library's variables are unchanged except the variant collection's new mode.

## The splitter

> **Ruled 30 October 2026,** as the second half of the shell's batch, and built the same day. Its spec is in specs.md. The narrow layouts, the other half of the ruling, did not fit as proposed; see the last finding below, and [The narrow shell](#the-narrow-shell).

### The question

The proposal had the splitter send `--resize`, named after what it asks for. Building it showed that a command carries only its name and its source: a tab's or a tree node's needs no more, since its source is the choice, but a splitter's must say how wide, or an app that cancels it cannot decide. Two ways were put to Egildo: speak as the platform's own range control does, with `input`, `change` and `.value`; or keep `--resize` and put the size asked for on a property of the splitter before sending it.

### The ruling

**Like a range input.** The splitter sends `input` while its value moves and `change` once it settles, the value in `.value`; an app that owns the size writes `aria-valuenow`. It is the element contract's one exception, and the contract says so: a value is a number, and a range control is the platform's own model for one.

### What the build found

- **The value is the APG's,** 0 to 100 between the pane's smallest and largest width, which the pane's own stylesheet gives: `ins.size.sideMin` and `sideMax`, 14rem and 32rem. So the splitter reads the range from the pane, not from attributes of its own.
- **Left and Right move the splitter, not the pane.** Which of them grows the pane depends on which side of the splitter the pane is on screen, so the rule takes that side and holds in either direction of reading. `splitterValue` in `src/keys.ts`, with two tests.
- **A hidden pane's width is its stylesheet's.** A splitter whose pane started hidden read a width of 0 and shrank the pane to its smallest; it now reads the pane's computed `inline-size`, which a hidden pane still has.
- **One splitter per pane.** A side holds several panes, one shown at a time; each pane has its own splitter, hidden with it, so each keeps its own size.
- **The splitter takes over the desk's gap,** with negative margins the gap's width, so panes sit 12px apart with a splitter between them as without.
- **The narrow layouts do not fit as proposed.** An overlay and a sheet were to be a popover and a modal dialog. But a pane is in the shell's row at a wide width, and an element in the top layer leaves the row whatever its style: one element cannot be both. Put to Egildo with two ways: an element that makes the side panes popovers below a width, or CSS alone, with Escape and a click outside left to the app.

### What was checked

Thirteen tests pass. In the built-in browser at 1400 by 860, on `dev/shell.html`: each splitter a separator, vertical, 0 to 100, named after its pane, starting at 33 from the pane's 20rem; two presses of Right grew Structure from 319 to 348px; Enter collapsed it to 224px (14rem) and Enter restored it; End took it to 512px (32rem); a drag of 200px to the left took it to 313px, with `input` on each move and one `change` at the end; Right on the splitter before the styles pane shrank that pane, to 28; a hidden pane's splitter is hidden, and shows with it. In FigCraft: Splitter's six members, the grip long under the pointer, held and focused, in the accent when held or focused, rendered.

## The narrow shell

> **Ruled 30 October 2026:** an element, `ins-shell`, that makes the side panes popovers below a width. Built the same day. Its spec is in specs.md, under Shell.
>
> **Amended 27 December 2026,** in [the next key](#the-next-key-fifteen-rulings): the pane that holds the focus does not close. It opens over the main pane, so that nothing typed is lost. The others close as before.

### The ruling

The shell becomes an element. Below a width it adds `popover` to each side pane, so its dock opens it over the main pane and the platform gives Escape, a click outside, and the focus back to the dock. At phone width the same popover is drawn as a sheet; it is not modal, since only a `dialog` is.

### What the build found

- **`div.shell` is now `<ins-shell>`.** The element measures its own width with a `ResizeObserver`.
- **The widths are tokens,** `ins.size.shellNarrow` (64rem) and `ins.size.shellPhone` (40rem). A container query cannot read a custom property, and the build writes a token as one, so the element reads them and shows the answer to CSS as custom states, `:state(narrow)` and `:state(phone)`: the platform's way for a custom element to show a state that is not ARIA's.
- **The toolbar learns popovers.** A disclosure button whose target is a popover shows and hides it (`showPopover({ source })`, so the platform knows its invoker and hands focus back), and hears its `toggle` to turn `aria-expanded` back when the platform closes it.
- **The pane's display hid the popover.** As with `hidden`, a pane's flex outranks the browser's rule that hides a closed popover; the pane now says so itself.
- **The anchor did not take.** The overlay was to sit beside its dock button through anchor positioning, the button being its source; in the built-in browser it fell back. It is placed instead by the dock's own size: the shell's padding, the dock's buttons, padding and hairline, and the gap, all tokens.
- **A popover is as tall as its content,** by the browser's own style; the overlay stretches to the desk's height.
- **The splitter steps aside.** A pane that is a popover hides its splitter and drops the width the splitter gave it, so the sheet spans the screen; back in the row, the splitter sizes it again from its value.
- **Going narrow closes, going wide restores.** Without it, an open pane would cover the main pane the moment the window narrowed. The element remembers the open panes, closes them by writing `aria-expanded="false"` on their dock buttons, and opens them again when the shell widens. A pane open over the others at that moment takes its side's place.
- **A late `toggle` undid the restore.** Closing a popover by removing its `popover` fires its `toggle` after the element had reopened the pane in the row, and the dock read it as the user's. The toolbar now ignores a `toggle` from an element that is no longer a popover.

### What was checked

Typecheck and tests pass. In the built-in browser: at 1400 by 860, the row, Structure and Styles open, no popover. At 900 by 700, `:state(narrow)`: all five side panes popovers, closed, every dock button saying so, no splitter. Structure from its dock: open past the dock (90px from the left edge, the dock ending at 78), the full height less the gap, over the shade at 40%; Escape closed it, its button said closed, and focus came back to the button. Styles from the right dock: 90px from the right edge; a click outside closed it. At 375 by 812, `:state(phone)`: Structure as a sheet, edge to edge, against the bottom. Widened back to 1400 after opening Resources as a sheet: Resources open in the row in Structure's place, with its splitter, and Styles as it was. In FigCraft: PaneOverlay, the pane raised with the raised shadow bound to its colour; the render crops the shadow at the frame's edge.

## The aesthetics round

> **Ruled 30 October 2026:** the dimensions come from sibardoc's Fibonacci and Lucas ladder, in rem; the neutrals take a trace of warmth. Built the same day. Its spec is in specs.md, under Quanta, Colours and Typography.

### The ruling

- **A quanta tier,** `ins.quanta.fi` and `ins.quanta.lu`, pure dimensions in rem. Space, radius, sizes, type sizes and the shadow refer to it; nothing else does.
- **Space and radius re-cut:** space 5, 8, 13, 21, 34 (was 4, 8, 12, 16, 24); radius 8 and 13 (was 6 and 12). The control is 34 and the dock 55; the side pane is 233, 322 and 521; the narrow and phone widths are 987 and 610.
- **Type on the ladder:** 11, 13, body at 1rem, 18, 21, 29, 47. Line heights 1.375 for text and 1.17 for headings. Body stays at 1rem: the browser's default is the ground, and sibardoc keeps its own body off the ladder too.
- **Warm neutrals:** the grey has chroma 0.005 at hue 80. Light is paper on a warm desk; dark lifts off black, panes on a desk one step deeper.
- **The shadow is two layers,** offsets 2 and 8, blurs 5 and 21, at 9% in light.

### What the build found

- **No element token held a literal,** so every dimension moved by editing the scales and the type, and nothing else. Space grows at its top: 16 became 21 and 24 became 34, and the panes breathe more.
- **Two pairs were already under 4.5:1.** Quieter text on the hover fill measured 4.39 and danger text on a raised surface in dark 4.32. The light fill is now `gray.25` (4.67) and the dark danger is `red.300` (5.71).
- **The desk needed a step.** With a warm paper surface, `gray.25` on the desk lost the edge between pane and desk; the light desk is now `gray.50`. The dark desk is a written value, `#0f0e0d`, since the ramp has nothing darker than `gray.950`.
- **The palette contract still fails for blue and red** (700 on 200 at 4.33 and 4.49), as before; this round touched only the grey.
- **The stylesheet** grew from 123.5 to 125.4 KB, the quanta's variables.

### What was checked

Typecheck and tests pass; the FigCraft library was synced. In the built-in browser, the shell in light and dark at 1345 wide: side panes 322 wide, the narrow width read as 61.6875rem, controls 55 for a dock button; at 900 the panes became popovers as before. Text, edge, accent, danger, ok and warn contrast measured against surface, desk, fill and raised in both themes: every text pair 4.5:1 or more except the quieter text on the desk in light (4.36) and the disabled text, which WCAG exempts.

### Not done

- The quieter text on the light desk, 4.36: no text sits straight on the desk today.
- The motion durations (89, 144, 233, 377 in sibardoc) and the style study.

### The FigCraft sync

The first sync made 26 variables (the quanta, and the display size) and updated 70, then 40 text and effect styles. Read back from the file, the shadow style is bound to the quanta variables for both layers' offsets and blurs, and the colour variable at 9%. Two things did not land:

- **Three text styles kept old line heights and the display style kept a size from before its variable changed:** the next run called nine styles drifted, since they differed from what the first run wrote. A run with `--overwrite-drift` wrote the document's values: label 13 at 117%, display 47, title 29, heading 21, tag and dock 11, body 16 at 137.5%.
- **Nine styles are updated on every run,** though the variables are unchanged. The values read back are right, so it costs nothing but noise. A question for Toghen's figma sync, with the textCase and the two open issues.

A render of the library shows the warm ground, the new sizes and the tree, choice and property rows intact.

## Theming by override

> **Ruled 30 October 2026:** the first way to theme is an app's own unlayered CSS. Built the same day. Its spec is in specs.md, under Theming an app.

### The ruling

An app sets the roles it wants in its own rules after the stylesheet. It is the lightest of three ways: the other two are a theme derived from a config, with gosfuig's contrast gate, and an app-chosen scheme through `color-scheme`, which wait.

### What was checked

The layers are `ins.tokens` (with `defaults` and `theme` inside it), `ins.base` and `ins.components`; an unlayered rule wins over all of them, as the stylesheet's own header says. `dev/theme.html` is the demo page with ten lines of override: accent, strong, deep, tint and on-accent as `light-dark()` pairs, and both radii at 0. In the built-in browser in light, the selected tab, the links and the buttons took the terracotta and the corners went square; in dark the solid button read as the lighter orange with dark text, a radius of 0. Contrast of the sample: accent on the surface 6.71 in light and 8.24 in dark; text on the accent 6.88 and 8.24; text on the tint 15.27 and 11.59. The override does not measure by itself: those numbers were measured by hand.

### Open

- A derived theme, from a hue, a warmth, the fonts and a density, written by gosfuig with its contrast gate: the tool.
- An app-chosen scheme: `color-scheme` on a container with `light-dark()` is the platform's way; the build writes the roles with `@media`, so the roles themselves do not follow a container yet. The override above does.
- The density mode.

## Building an app's own stylesheet

> **Ruled 30 October 2026:** an app may rebuild the stylesheet from its own resolver, which extends the system's. Slice one built the same day: the command and an example. The theme generator and the guide are next.

### The ruling

The deeper of the two ways to ship theming. The first, an override file, changes values; this one changes tokens, so an app may change the ladder, the type and the palette, and gets a stylesheet of its own. The cost is Toghen and the build in the app, which was accepted.

### What the build found

- **Extending works by file order.** An app's resolver lists the system's base set by reference, then its own token files; the later wins. A pointer into another resolver's set resolves.
- **Partial theme files work.** The theme modifier's context lists the system's file, then the app's, which holds only the roles it changes. The risk that an app's theme file replaces ours whole did not hold.
- **The name is a coupling.** Every `t()` in the stylesheet reads `insufferable.ins.…`, and the two directives name the resolver, so an app's resolver must be named `insufferable`. The build says so and stops. Rewriting the names at build time was tried in thought and left: one rule is plainer than a substitution.
- **`buildCss` and `writeCss` take a resolver,** the system's own by default, so the system's own build is the same command.

### What was checked

The system's own build is unchanged at 125.4 KB, typecheck and tests pass. `insufferable build examples/app/app.resolver.json` writes 125.2 KB. In the built-in browser the example page, in light and dark: solid button `rgb(154, 61, 18)` with white text in light, `rgb(240, 160, 112)` in dark, radius 0, headings in Georgia.

### Not yet

- **The package.** The build needs `src/` and `scripts/` in `files`, and the build's tools as dependencies, not dev dependencies; `private` is still true. Until then the command runs inside this repository.
- **A FigCraft library for an app** from its resolver and our component files: the mechanism should work and is not tried.
- **The theme generator and `guide.md`.**

## The element prefix

> **Ruled 30 October 2026:** an app chooses the prefix of the elements, in its resolver; the tokens keep theirs. Built the same day.

### The ruling

The prefix is set by `$extensions["dev.insufferable"].prefix` in the app's resolver and applied by the build, from a list of the seven elements, to the stylesheet and to the element scripts. The custom properties and the token group are not prefixed: that would rewrite the token files, the mixins and the FigCraft component files, and the one thing it buys, two design systems on one page, is not wanted. The same mechanism can do it later.

### What the build found

- **The scripts have to be built per app.** An element defines itself under its name when its script is imported, so the name is in the script. The build copies the compiled scripts, with their folders, beside the app's stylesheet, renamed; the app imports them as before.
- **The rename is by list and by whole name.** The pattern is an element from `src/elements.ts` not preceded or followed by a word character or a hyphen, so `--ins-icon-button` and `ins-tabs-extra` stay.
- **The generated ids keep `ins-`.** An element gives itself an id such as `ins-tabs-1` when it has none. It is not an element name and is left alone.
- **A test keeps the list honest:** every element the sources define is in it, every `ins-` element name in the sources and stylesheets is in it, and the rename and the validity check are tested.
- **A build may not write over the system's own `dist/`** with renamed scripts; it says so.

### What was checked

Typecheck, 17 tests, and the system's own build unchanged at 125.4 KB. `examples/app` is built with the prefix `quince`: the stylesheet has `quince-icon`, `quince-tabs` and the rest and no `ins-` element; the scripts define `quince-menu`, `quince-toolbar`, `quince-icon`, `quince-shell`, `quince-splitter`, `quince-tabs` and `quince-tree`. In the built-in browser the page's tabs work (the Pantry tab opened and was marked selected), the icons draw, and `ins-tabs` is not defined.

### Not done

- The theme generator and `guide.md`.
- The default prefix.

## The theme generator

> **Ruled 30 October 2026:** a config of a brand hue, the neutral's warmth and the fonts, and a gate on the contrast. Built the same day.

### The ruling

`insufferable theme theme.config.json` writes the app's palette, fonts and partial role files. Its output goes in the app's resolver, after the system's own files, and `insufferable build` does the rest. Density and an app-chosen scheme were left out, as before.

### What the build found

- **The roles come from the system's own files.** Pointing every reference to the blue at a `brand` family gives the accent roles of both themes, and a change to the system's roles reaches the generated ones. This answered the open question of whether the role table would be repeated.
- **Three roles are values, not references,** the paper, the raised surface and the dark desk, written by hand for the warm neutral. A different neutral needs different ones, so they are computed in OKLCH from its hue and chroma. The paper is a little more tinted than the hand-picked one (`#fefbf8` against `#fdfcfa`), a chroma halved to keep it close.
- **A hue alone did not hold in dark.** The terracotta's `400` step measured 3.83:1 against the hover fill. The system's steps were chosen for the blue, whose ramp lands differently. So a solid brand role moves along the ramp until its pairs hold, and says so: the example's dark accent moved one step lighter. A pale yellow in light moved two steps darker.
- **The gate holds only pairs the stock theme passes.** The quieter text on the desk and the disabled text are not in it: the first is not used, the second is exempt. The list is in `scripts/color.ts`, with the ratio each pair owes.
- **A refusal is hard to reach.** A ramp always ends dark, so a role moving along it nearly always finds a step. The gate is written to refuse and the pair arithmetic is tested; I did not find a config that refuses.
- **A pinned colour is not always the accent.** The `600` step is the lock, but the light accent may move darker than it. The generator reports the move; the example's own pin held.

### What was checked

21 tests pass, typecheck passes. The stock config, the system's own hues, generates unmoved. `examples/app` is built from a config of a terracotta brand and Georgia: in the built-in browser, light and dark, the selected tab, links and the callout take the accent, the paper and the dark desk are warm, and headings are in Georgia.

### Not done

- `guide.md`.
- The package: its files and dependencies, so that the commands run outside this repository.
- Density, and the app-chosen scheme.
- A FigCraft library for an app.

## The package and the guide

> **Ruled 30 October 2026:** the commands run from an installed package; `guide.md` is the practice. Built the same day. The package is not published: `private` stays.

### What the build found

- **Node does not strip types inside `node_modules`.** The build and the generator imported `.ts` from `src/`, which works in a checkout and stops when installed. They now import the compiled `dist/` files, and the colour helpers moved from `scripts/` to `src/` so that `tsc` compiles them. A consequence: the scripts need `pnpm build` to have run, which `prepack` does.
- **Paths were the repository's.** The fonts, the icon font and gosfuig were found under the checkout's `node_modules`. They are now found as Node finds a package, which holds when a package manager hoists them: `pkg()` for the packages that export their `package.json`, and `import.meta.resolve` for gosfuig, which exports only its main file.
- **The build's tools are dependencies,** no longer dev dependencies: postcss and its mixins, Toghen's library and plugin, gosfuig, the subsetter and the two house fonts. The FigCraft sync and the compiler stay dev.
- **The files:** `tokens/`, `dist/`, `src/` (the stylesheets the build inlines) and the three scripts. The tarball is 1.1 MB, mostly the fonts.

### What was checked

A tarball made by `pnpm pack`, installed into an empty app with `pnpm add`: `insufferable theme` wrote the theme from a green brand and a font, and `insufferable build` wrote a 125.9 KB stylesheet under the prefix `acme` and the scripts, which define `acme-shell`, `acme-tree` and the rest. 21 tests, typecheck and the system's own build as before.

### Not done

- Publication: the name, the version and the licence line are a decision for later.
- The scripts' copy of `color.js`, `icons.js` and `elements.js` into an app's folder is more than the app needs; harmless.
- A density mode, an app-chosen scheme, and an app's FigCraft library.

## The app-chosen scheme

> **Ruled 31 October 2026:** the theme is written with `light-dark()`, so an app chooses the scheme with `color-scheme`. Built the same day, on Toghen 0.1.1, which added `lightDark` to the resolver.

### What changed

- **The spelling.** The theme modifier carries `css.lightDark: { light: "light", dark: "dark" }` in place of the media query, in the system's resolver and in the example app's. The plugin writes each colour role once, `light-dark(light, dark)`, and leaves out the per-context blocks. The packages moved to 0.1.1.
- **The stylesheet** is 99.7 KB, from 125.4: the dark blocks are gone.
- **Nothing else moved.** The 21 tests pass; the page in a dark system is the page as it was.

### What was checked

In the built-in browser, on `dev/demo.html` with a dark system: `color-scheme: light` on the page gave the light text, `dark` the dark one, and `dark` on the tabs alone gave them light text on a light page. The example app builds, and its generated theme still passes the gate.

### Consequences

- The system's own default is unchanged: the page says `color-scheme: light dark`, so the system chooses.
- Browsers that do not know `light-dark()` (before 2024) get no colours. The principle is the platform's current baseline.
- The generator needed no change: it writes the roles, and the resolver spells them.

## The missing common components, first slice

> **Ruled 31 October 2026:** go with the ranked list, the cheap set first. Built the same day: progress, spinner, meter, slider, breadcrumb, pagination and card, each with its own token group.

### What was missing

Measured against Open UI's component list and the WAI-ARIA Authoring Practices patterns, the kit lacked, in the order an app needs them: progress, meter and spinner; a tooltip; a toast; a slider; breadcrumb and pagination; a card; a generic popover; avatar, skeleton and empty state; a drawer. Harder: a combobox, a calendar, a data grid. This slice is the cheap set. The tooltip and the toast are the second slice, since both need a check of what the platform has settled. The combobox needs a proposal of its own.

### What was built

- **Native first.** Progress, meter and slider are the platform's own elements, restyled; the spinner is a progress without a value, so it is announced as busy; breadcrumb and pagination are a `nav` holding a list, as the Authoring Practices say; the card is a class on a section. No new custom element, so the element list and the prefix are unchanged.
- **Tokens.** One group per element, and a group for each part a stylesheet reaches by a pseudo-element: `progressValue`, `meterOptimum`, `meterSuboptimum`, `meterWorst`, `sliderTrack`, `sliderThumb`, `breadcrumbSeparator`, `breadcrumbCurrent`, `paginationItem`. Every size reuses an existing role (`dot` for a track, `box` for a thumb and a ring, `control` for a page), so the scales gained nothing.
- **The vocabulary** gained `current` on the selection axis, `[aria-current='page']`, for the current page; a link cannot take `aria-selected`.
- **The first motion.** `ins.motion.spin` and `ins.motion.sweep`, Fibonacci numbers in milliseconds, as `duration` tokens. Each animation stands still where motion is reduced. The keyframes are named `insufferable-spin` and `insufferable-sweep`, since a name starting `ins-` would read as an element to the prefix rename and to its test.
- **The icon** `chevron-left` ships for pagination.

### What was checked

In the built-in browser, light and dark: the seven demo pages; the slider moved and ringed by the keyboard; the breadcrumb mirrored and wrapped; the animations running with the durations the tokens give. Contrast of every pair is measured and written in the specs. 23 tests pass, with two new ones: every token file is in the resolver, and every component stylesheet is imported.

### What the platform taught

- **Chrome's meter parts take no percentage height.** The value drew at half the track until the parts were given the track's height from its token.
- **A slider thumb is not an element.** Its states cannot be selected the way a button's are, so it takes the input's colour and the ring goes round the input.
- **Firefox was not run.** Its meter and progress pseudo-elements (`::-moz-meter-bar`, `::-moz-progress-bar`, `::-moz-range-thumb`) are written from the documentation and not seen.

### Not done

- **FigCraft.** No component files for these elements yet, and the library is not synced. A dry run plans 59 new variables and skips the four `duration` tokens, which Figma has no variable for.
- **The second slice:** tooltip and toast. Then a proposal for the combobox.
- **A fill on the slider's track,** and a vertical slider.

## The element prefix declared once, and the second slice

> **Ruled 31 October 2026:** the system's element prefix is `insufferable`, declared once in its resolver; the tooltip as an element with a fallback; the toast as markup and a stylesheet. Built the same day.

### The prefix

- **The complaint:** `ins` is also HTML's inserted-text element, and it was spelled out in every source, so it could not be changed in one place. The earlier decision about the app's own prefix (see *The element prefix*) kept `ins` as the system's, hard-coded.
- **What changed.** The system's resolver declares it, `$extensions["dev.insufferable"].prefix: "insufferable"`. The build, the generated icon rules, and the rename for an app read it from there; an app that says nothing gets it, and one that names another is renamed from it. The sources, the demo pages and the docs were renamed from `ins-` to `insufferable-` by the same whole-name rule the app rename uses, so neither the custom properties (`--ins-…`) nor the ids the elements generate (`ins-tabs-1`) were touched. The tests read the prefix from the resolver.
- **What did not change, on purpose.** The token group is still `ins`, so every custom property keeps its name, and so do the FigCraft variables, which are made from them. The rename is of elements only. The keyframes are `ins-spin` and `ins-sweep`, in the property namespace, so the prefix rename and its test never take them for elements. Renaming the group would rename every token in the library and every app's overrides; it is a separate decision, not made.
- **Older text** in this file keeps `ins-` as it was written.

### The tooltip

- **Checked first.** In Chrome 152, by feature detection: `popover="hint"`, `interestfor` and `interest-delay`, anchor positioning with fallbacks, `@starting-style` and discrete transitions all exist. Firefox has `popover="hint"` planned for 149 and no `interestfor` found; Safari's status was a page of unknown date saying no, and WebKit was reported to object to the tooltip use. Not confirmed, and not tested here.
- **An element with a fallback,** as proposed: where the platform has both features it does the showing and the element writes the roles; where it has not, the element shows and hides a manual popover on the pointer resting, focus and Escape, with the same delays. The delays are tokens on `interestfor` controls (`ins.tooltipTrigger`), which the platform reads as `interest-delay` and the element reads as a custom property, so the two never disagree.
- **Checked:** in Chrome, hover showed it under the button, centred, with 377 ms (`interest-delay` reads 0.377 s); and with `interestForElement` removed before the script loaded, the fallback showed it on hover and hid it on leaving. The keyboard in the fallback, Escape and touch were not exercised.

### The toast, and where it differs from the proposal

- **Proposed:** a region element, a manual popover, shown while it has items. **Built:** no element, a class on a `div`. A hidden popover is `display: none`, which takes it out of the accessibility tree, so a toast put into it while it opens may not be announced; a live region has to be in the page before its content. The region is therefore always there, fixed to the corner, empty, and the app puts toasts in. This is also the kit's rule: no element where the platform and a class do it.
- **The cost:** it is not in the top layer. A menu open over it covers it, and a modal dialog makes it inert; a toast a dialog raises goes in a region of its own inside the dialog. Written in the specs.
- **Entrance:** a fade and rise from `@starting-style`, `ins.motion.toast` (233 ms), stilled where motion is reduced. The third motion token, as ruled.
- **Checked:** two toasts stacked at the corner in dark, the error with the danger bar; the close button removed one; the entrance had finished by the time the DOM was read. The live announcement was not heard with a screen reader.

### Not done

- FigCraft: no component files and no sync for any of the nine new elements' groups; `duration` tokens are skipped there.
- Firefox and Safari, for the tooltip and the toast alike.
- The combobox: a proposal of its own.

## The combobox

> **Ruled 31 October 2026,** as proposed: an element over the platform's `<input list>` and `<datalist>`, free-form values, and no words of its own. Built the same day.
>
> **Amended 27 December 2026,** in [the next key](#the-next-key-fifteen-rulings): Escape closes the list and nothing more. A second press no longer empties the field.

### What was considered

- **Select-only needs nothing:** the customizable `<select>` is the platform's, and the field already uses it. The combobox is for a free value with suggestions.
- **Options from a datalist, or the app's own list markup.** A datalist gives the no-script fallback for nothing and keeps the markup the platform's own; the cost is that an option holds only text. Chosen.
- **Free-form or strict.** A datalist accepts what is typed, and so does the element. A strict mode is an app's validation and can be added later. Chosen: free-form.
- **Words.** The count announced as the list changes ("5 results") and the "no matches" line are words, and the kit has shipped none. Chosen: attributes `results` and `empty`, no English default. The cost is that forgetting them leaves a gap, which the specs say. One phrase has one form, so plural languages set the attribute as the count changes ("1 risultati" shows it).
- **Filtering in the element or the app.** In the element by default, over text and value, ignoring case and accents; `filter="none"` for an app that does it itself, with the datalist rewritten as the person types.
- **A listbox popover that is `manual`.** An `auto` popover would close on a click in the field, which is outside it. The element closes the list itself: on Escape, Tab, a choice, and focus leaving.

### What was built

The element, its keyboard rules and its filter as pure functions in `keys.ts` with seven new tests (30 pass), three token groups (the list, an option, the empty line), one size role (`ins.size.list`), a stylesheet, and `dev/combobox.html` with four comboboxes: English, Italian with accents, an app-filtered one answering after a delay, and a right-to-left one. The index page has a section.

### What was checked

In the built-in browser: typing narrowed the list with the count announced in the status line; Down and Up moved the active option and passed over a disabled one, wrapping; Enter chose it and sent `change`; Escape closed the list and, again, emptied the field; Alt+Down opened it; Tab closed it and moved on; a click on an option chose it; an unaccented query found an accented option; "no matches" showed the app's line; the app-filtered list followed a datalist rewritten while it was open; a real click outside closed it. Light and dark; right to left, the list aligned with its field. The list is as wide as the field after one fix (the border box).

### Not checked

Firefox and Safari. A screen reader, so the announcements are written and not heard. Touch. The browser's own datalist after the element is removed.

### Not done

Groups and rich options, multi-select, strict mode, virtual scrolling. FigCraft: no component file for the list.

## The conflict notice and the studio benchmark

> **Ruled 1 November 2026,** as the fourth batch of the studio coverage, and built the same day. Its specs are in specs.md, under Callout, Property rows and Commands.

### The ruling

- **The conflict notice is a callout in the property row,** across its columns: the other writer's value, and two buttons, **Take theirs** and **Keep mine**. No new element.
- **Two commands:** `--accept` for taking the other value, and `--dismiss`, already the toast's, for keeping one's own. Neither sets a state, so neither has a default; the app owns the value.
- **The studio screen is rebuilt as `dev/studio.html`,** from insufferable's parts alone, as the benchmark of the coverage.

### What the build found

- **The callout needed a warning.** It had the accent and the danger. A conflict is neither an error nor a note, so it is `class="warn"`, on a new colour role, `warnTint` (`amber.25` in light, `amber.900` in dark). Text on it is 14:1 or more in both schemes and the bar 4.9:1 or more.
- **`role="alert"`, not `status`.** The proposal said `status`, the polite one. The callout's rule is `note` or `alert`, and `status` is already the toast's and the combobox's own role, so styling it would have reached them. Another writer's change is announced, as an alert is.
- **`--dismiss` was in use but not in the vocabulary:** the toast sent it and `src/commands.ts` and the table did not list it. Both do now.
- **A light sheet in a dark app needs only `color-scheme: light`** on the sheet: every part resolves its colours from it. No part had to learn it.

### What the benchmark found: the gaps

At 1600 by 960, the screen assembles from the parts: the docks, the three panes, the tree, the pill tabs with counts, the rule cards with chips, the property rows with the conflict, the log, the status and the sheets. What the studio draws that the parts do not yet:

- **A tree row did not stay on one line,** and is now fixed: the row is one line, 32px, and a label written in an element of its own, `<span>Paola Esempio</span>`, is cut short with an ellipsis while the tag and the code keep their room, the code at the end. Bare text is clipped, not ellipsised: an ellipsis cannot be drawn on a text node inside a flex row, and a grid did not draw it either. The element does not wrap the text itself, so an app's own rendering is not fought; the demos now write the label in a span.
- **The tree's indent guides and closed-node count** are built since: a hairline in the line colour down each group, at the parent's chevron, and a `<data>` in the row shown only while the node is closed. The indent between levels went from 34px to 8px beside the guide, so a level now steps 17px, as the studio's does.
- **Heights differ a little:** the pane head is 34px and the tab 25px where the studio has 40 and 28. This is for the style study, since it changes token values, not markup.
- **The extension list's items are plain options,** where the studio's hold a tag beside the name: the rich options the listbox does not build.

### What was checked

Typecheck and tests pass; the stylesheet is 127.3 KB. In the built-in browser, on `dev/properties.html` and `dev/studio.html`: the notice under its row, in the warning's tint; **Take theirs** wrote the value and removed the notice, and **Keep mine** removed it and kept the value; focus returned to the field. Not checked: the light scheme in the browser (the contrast was read from the resolved colours), FigCraft (the callout's component file has no warn variant yet), a screen reader.

### The FigCraft library

Component files now exist for the elements built since the library was last synced: BreadcrumbItem, Card, Combobox and ComboboxOption, Meter (by zone), PaginationItem (24 members), Progress, Slider (8), Toast (rest and danger), Tooltip. TreeRow gained the count. The callout's warn variant is drawn, by the axis its tokens now declare. The sync was run into a scratch copy first and compared variable by variable: three existing variables changed, all intended (the callout's warn mode, bound where it held a placeholder, and the tree's indent), and the rest only gained modes (current, warn). Read back in a render: the options, the pagination states, the slider's thumb on its track, the breadcrumb's current page in the medium weight.

Not drawn: the spinner and the progress sweep, which are animations; the property row's notice, which is a Callout instance inside the row and is not yet placed there. nothing of the toast now: its bar is a frame of its own on the edge, in the accent or the danger, since a stroke is one colour; its first form, per-side strokes, drew a full outline.

## The rest of the common components, the third slice

> **Ruled 2 November 2026:** "components unbuilt, do a large sweep": build what was left of the list, on the kit's own rules. Built the same day, seven at once: popover, avatar, skeleton, empty state, drawer, calendar, and a table that sorts and selects.

### What was considered

- **Native first, again.** Popover, drawer and avatar need no element: the popover is the platform's attribute on a `div`, the drawer is the dialog with a class, the avatar is an `img` or a `span` with a class. The skeleton and the empty state are a class on a `div` or a `section`. Only the calendar and the table need script, and each is an element that draws or wraps what the platform has no element for.
- **The calendar as a form control.** `<input type="date">` is the platform's, and the specs now say to use it to pick a date in a form. The calendar is the month on the page, to look at and choose from. The date picker of the Authoring Practices is the model.
- **A data grid.** The Authoring Practices distinguish a table, which a sortable and selectable one still is, from a grid, where the arrows move from cell to cell and cells are edited. The first is built, as `<insufferable-table>`, and named a table; the second is not, since a grid is another widget with its own keyboard and the kit has no use for it yet. Recorded as open in the specs. The moving about, without the editing, came on 26 December 2026: see [a table that is worked](#a-table-that-is-worked).
- **Row selection.** `aria-selected` is not allowed on a row of a plain table, so the row is selected by a checkbox in it, the platform's own control, and the stylesheet reads `:has(:checked)`. The header's checkbox is the only script: it checks the others and says `indeterminate`.
- **Sorting where the data is the page's.** The element sorts the rows in the DOM, by the `value` of a `<data>` or the `datetime` of a `<time>`, else by text, with `Intl.Collator` in the page's language and digits by value. An app that holds its rows elsewhere cancels `--sort`, as it cancels any command.
- **The calendar's two commands.** `--select` carries a date in the day button's `value`; it names the ARIA state it sets (`aria-selected` on the day) and has a default. `--show` carries a month in the button's `value` and sets no ARIA state, which the rule would give no default; it has one, since a calendar that cannot change month does nothing. The rule in the specs says so.
- **A drawer as a dialog, not a popover.** A drawer is modal as the dialog is, with the shade, the focus kept and Escape: `<dialog class="drawer">`, slid in from its edge with `@starting-style` and `allow-discrete`, so the platform keeps the closing dialog drawn until it has left.

### What was built

The seven, with token groups of their own (`popover`, `avatar` and `avatars`, `skeleton`, `empty` and `emptyHeading`, `drawer`, `calendar`, `calendarTitle`, `calendarWeekday`, `calendarDay`, and `tableSort` and `tableRow` in the table's file), one duration (`ins.motion.drawer`, 377 ms), three icons (`arrow-up`, `arrow-down`, `selector`, for the sort mark) and `inbox` for the empty state's demo, two commands (`--sort`, `--show`), two elements (`calendar`, `table`), `dates.ts` with its rules as pure functions, eight new tests, and a demo page for each, the index page showing them all. The stylesheet is 147 KB.

The button's scope now leaves out a sort header's title and a calendar's day, as it left out a tab and a menu item, so neither undoes the button's rules.

### What the build found

- **The shell's panes are popovers when narrow,** and a rule on `[popover]` would have drawn them as a panel with a shadow. The popover rule is on `div` and `section` only, and says why.
- **The keyboard of the calendar can reach a month the buttons do.** A move into the next or the previous month goes through the heading button's `--show`, so an app that owns the month hears it; a move by a year (Shift with Page Up or Down) has no button and writes `month` itself. This is the one place the element writes where the app could not cancel.
- **The Arabic calendar** starts on Saturday, as the language's week info says, reads right to left, and mirrors the two chevrons by CSS (`scale: -1 1`), as the tree's chevron does.
- **A transition the browser pane throttles:** the first measure of the drawer, 700 ms after the click, found it still off the edge; it was the page's timers in a pane that is not in front, not the stylesheet, and a measure after a frame was drawn found it in place.

### What was checked

Typecheck and tests pass (38). In the built-in browser: the calendar chose a day, crossed from the 30th of November into December by the arrow key through `--show`, kept focus, and wrote one tab stop; the Italian one bounded by `min` and `max`; the Arabic one right to left. The table sorted a column of numbers as numbers (8, 9, 12, 105), a column of dates by `datetime`, and again descending, set `aria-sort` on one header and `none` on the others, and the header's checkbox went indeterminate with two rows checked, the two rows in the tint. The popover opened under its button; the drawer opened on the end edge, 322 px wide and the window's height, and the other on the start edge. Contrast, from the resolved colours: the avatar's initials 10.9:1 light and 8.5:1 dark, today's ring and the accent against the page 5.2:1 and 5.8:1. The skeleton is 1.3:1 and 1.7:1 against the page: it is decoration, and quiet on purpose.

### The FigCraft library

New component files: Popover, Avatar, Skeleton (bar or circle), Empty, Drawer (rest and start), CalendarDay (48 members from its parts) and Calendar (November 2026, from a Monday). The icon set gained its four glyphs. The sync added 83 variables and changed none that existed, compared by mode name before and after. Not drawn: today's ring on a day (the library has one stroke, and the focus ring takes it), the empty state's dashes, the avatar group's ring, the skeleton's pulse, the shade and slide of the drawer, a sort header and a selected row in the table.

### Not checked

Firefox and Safari: `position-area`, `@starting-style` with `allow-discrete` on a dialog, and `:has(:checked)` are written from the documentation. A screen reader: the calendar's live heading, the day's full name and the sort order are written, not heard. Touch. The light scheme of the calendar and the table in the browser, which were read from the resolved colours only.

### Not done

A date range and several chosen days; days of the neighbouring months drawn dimmed; a month and year jump. A grid in the Authoring Practices' sense, a resized or moved column, sorting by two columns, virtual scrolling. A sheet from the top or the bottom; a drawer that is resized. A shimmer for the skeleton. Sizes for the avatar. `package.json` does not export `calendar.js` and `table.js`, as it exports none of the elements since the shell.

## The general dialog

> **Ruled 2 November 2026:** "a general dialog", on the proposal: one markup for every case, with no new element.

- **Parts.** `header`, body and `footer`, laid out by the stylesheet, so the action row is no longer the demo page's. The footer may sit in a `form method="dialog"`.
- **Widths** `small` and `large`, as classes; **an alert** by `role="alertdialog"`, with a bar at the start in the danger and, by the app's markup, no close button; **not modal** by `show`, floating on the shadow, read as `:not(:modal)`.
- **The drawer shares the parts.** Its demo lost its own header and footer rules.
- **Tokens.** `dialogHeader`, `dialogFooter`, `dialogSmall`, `dialogLarge`, `dialogAlert`, `dialogFloating` and two size roles. They are groups of their own, not parts of `dialog`: the first form, with `small`, `alert` and `floating` as parts, made the sync move `ins.dialog.inlineSize` into a `variant` collection and drop the old variable, which was refused as breaking.
- **FigCraft.** Dialog is now a set of 12 (size, kind, modality) with a header, a body and a footer, an alert without its close button, and a floating one with the shadow. Replacing the old single Dialog needed `--allow-breaking`; nothing used it. No existing variable changed; eight were added. Not drawn: an alert's bar, which a stroke of one colour cannot draw.
- **Checked** in the built-in browser, dark: the edit dialog with its header, close button and footer; `returnValue` heard (`save`); the alert with the red edge and no close button; small 322 px, large 610 px; not modal open with no `:modal` state and the shadow set. Typecheck and tests pass. Not checked: the light scheme, Firefox and Safari, a screen reader.

## Four icons for a format toolbar

> **Asked 2 November 2026:** the icons the BelType studio's toolbar draws.

- **The icons** `bold`, `italic`, `arrow-back-up` and `arrow-forward-up` ship: Bold, Italic, Undo and Redo, by Tabler's names. The studio names them in its own taste; insufferable says nothing of what an icon means.
- **Not done:** the FigCraft library's icon set does not have them yet.

## A round on the dimensions and weights

Looked at the demo, the field and the studio pages, and changed what read as cramped or heavy. All of it is token values; no stylesheet changed.

- **The serif is lighter and closer.** Display and title go from semibold to medium, with a new `letterSpacing.tight` of -0.5px. At 47px and 29px, semibold Fraunces looked chunky; medium keeps the shape and reads as a quieter, more professional title. Headings in the sans stay semibold.
- **Line height opens.** Running text goes from 1.375 to 1.5 and the snug height from 1.17 to 1.2. Table rows and lists breathe; no control changed height, since controls are set by their minimum block size.
- **Fields are roomier.** Inline padding goes from the second space step (8px) to the third (13px), so text no longer sits against the border.
- **A callout is less squat.** Block padding goes from the second step to the third.
- **A card has more padding.** From the third step to the fourth (21px).

Considered and left: the radii (8px and 13px read well on 34px controls), the control height (34px), and the 13px label size (the ladder has no 14px, and a size off the ladder would break the rule that every size is cut from it). Not checked: the light scheme, and the FigCraft library, since `pnpm figcraft` currently fails against figcraft-cli 0.14.0 ("unknown parameter `depth`" in `node.get`), with or without this change.

## The icon font, built from SVG

> **Ruled 7 November 2026:** "why don't we make a system that stores svg and builds them as iconfont so we do what we want?" Go, on the proposal: SVG sources, a weight token, a build that writes the font.

- **Why.** Tabler's webfont is baked at one stroke weight, so a lighter icon meant a smaller one. Tabler's SVGs are strokes on a 24px grid, and the stroke is free there.
- **Sources.** `icons/<name>.svg` when the repo has one, otherwise Tabler's outline SVG from `@tabler/icons`. An icon of ours takes a private-use character from U+F000 on; a Tabler icon keeps Tabler's own character, since the stylesheets name some (the tree chevron, the sort marks).
- **The weight is a token,** `ins.border.icon` (1.5px on the 24px grid, against Tabler's 2). The build reads it from the resolved system, so an app's own build can choose another.
- **The build** (`scripts/icons.mjs`) offsets every stroke to an outline by half the weight, with round ends and corners as Tabler draws them, unites each icon into one shape, and writes a font on Tabler's own metrics (1000 units to the em, 900 above the baseline) as woff2. It replaces the subset of Tabler's font. New dependencies: paper and paperjs-offset (the outline), opentype.js (the font), ttf2woff2; `subset-font` goes.
- **Size back to 21px.** The stopgap of 18px for lighter icons is undone: the weight is now a token of its own.
- **Checked.** All 25 shipped glyphs drawn beside Tabler's own at 48px, in the built-in browser: same shapes, same place, thinner. Tests: the font builds at two weights and differs, and a name with no SVG fails by name. Not checked: other weights beyond 1.25 and 2 in the browser; Firefox and Safari; the FigCraft library (its sync is broken against figcraft-cli 0.14.0, and its Icon glyphs would need a re-sync, since the font changed).
- **Found on the way:** Tabler ships its own 200 and 300 weight fonts (`tabler-icons-200`, `-300`). They would have given two fixed lighter weights for no build; the SVG route gives any weight and our own icons.

## An app's own icons, and the icon's name as a ligature

> **Ruled 7 November 2026:** "icons, prior art?" then go, with "make sure to use ligatures for icon names so they work in Figma."

- **Prior art, checked.** The font side is the fontello chain, `svgicons2svgfont`, `svg2ttf`, `ttf2woff2`, which fantasticon wraps; all take fills only. The stroke side is the gap every set hits: Tabler wrote [unstroke](https://github.com/tabler/unstroke) for it, a geometric stroke-to-fill with a true union on clipper-lib, and its own webfont build runs it at three weights over the whole set, then the fontello chain. `oslllo-svg-fixer` traces a raster; Inkscape and FontForge do it right but are an application. Nothing left to invent, so no tool of our own and no new repository.
- **Swapped the outliner.** unstroke in place of paper.js and paperjs-offset; opentype.js stays for the font, reading unstroke's single path with `Path.fromSVG`. Checked: all 28 glyphs built both ways and overlaid at 96px in the built-in browser, coincident, a sub-pixel fringe on two circles from the curve fit. The font is 4.8 KB with the ligatures, from 4.1 KB without.
- **Each name is a ligature.** The font holds every letter, digit and hyphen the names use as an empty, zero-width glyph, and a `liga` substitution from the name to the icon, under `DFLT` and `latn`. Typed in the font, `home` is the house: a design tool that reads no stylesheet names the icon that way, as Material Symbols are named. Longest names are registered first, since opentype.js keeps the ligature sets in the order given and a shaper takes the first match; a single-letter name, `x`, is a ligature of one component, which HarfBuzz applies as a plain substitution. Checked in the built-in browser: `home`, `arrow-back-up`, `x` and a sentence of names draw as glyphs, and `homer` is the house and nothing. Tested: `check` against `checkbox`, and a zero-width letter. opentype.js's own shaper breaks a word at a hyphen, so the hyphenated names are the browser's check, not the test's. Not checked: Figma and FigCraft themselves.
- **An app names its icons in its resolver,** `"icons": [...]` in the `dev.insufferable` extension beside the prefix, the one place an app already configures the build. A Tabler name takes Tabler's SVG and character; any other is `icons/<name>.svg` beside the resolver. The build then writes the element scripts beside the stylesheet, as the prefix already does, and among them an `icons.js` holding the app's list, so the icon element warns against the right icons. `examples/app` ships a `quince-mark` of its own, in its heading.
- **Own icons move to plane 15.** A non-Tabler icon took the next character from U+F000; Tabler's own characters fill the basic plane's private area and run on past U+10000, so ours start at U+F0000, which Tabler will not reach.
- **A name is `[a-z0-9]+(-[a-z0-9]+)*`:** what a file name, a CSS attribute selector and a ligature can all carry. The build refuses another, by name.
- **The FigCraft sync, mended the same evening** by a session on Opus: `@toghen/figma` sent `node.get` a `depth` it never honoured and that figcraft-cli (0.15.1 installed, not 0.14.0) now refuses. Fixed in the neighbour, `cli/figcraft.ts`, its fake made as strict as the real one, 1569 tests pass; insufferable reaches the fix through a `pnpm link` for now, so `pnpm-workspace.yaml` and the lockfile's `@toghen/figma` lines are not to be committed: the lasting fix is a published 0.1.16. The library is re-synced, 28 icons in the Icon set. The ligature holds in FigCraft with our font loaded: `home` is the house, `homer` and `a home b` only the house. With this Mac's installed Tabler font, of the same family name, `home` is the word: a layer stores the character, and the stock font wins. The build writes only woff2; a TTF was cut for the test. Figma itself unchecked.
- **Not done:** another icon set in place of Tabler's outlines, Tabler's filled cut among them, which would be a folder named in the resolver.

## An app's wiring, from one config

> **Ruled 7 November 2026:** "What is most important is to make this usable in other projects: plan what we need to render the tokens wiring very robust and straightforward." Planned with Spec Kit as the feature in `specs/001-app-wiring`.

Until now an app wrote a W3C resolver by hand, about forty-five lines that mirrored the system's internals: the paths of its token files inside `node_modules`, its name, its theme modifier with both contexts and Toghen's `lightDark`, the generated theme's files in the right slots. It ran two commands, `theme` and `build`, and found the element scripts in one of two places, depending on whether it had chosen a prefix or its own icons.

### The proposal, five moves

1. **One config and no resolver.** An app names its choices in `insufferable.config.json`, and the build composes the resolver. `theme` is no longer a command: the build generates the theme.
2. **One layout, always.** Stylesheet, fonts, element and helper scripts with their types, the list of icons, beside the config, prefix or no prefix.
3. **Fail loud, by name.** Every mistake stops the build and says which key, value, file or token path.
4. **Publish.** To npm, under the name `insufferable`, which is free, at version 0.1.0. The author publishes; the work prepares.
5. **Later,** and not in this feature: the app's own FigCraft library, and an app's own stylesheets through the build's PostCSS pass. The config has room for a `sheets` key and does not accept one yet.

### The Toghen finding

`@toghen/lib`'s guide, under its overlays, gives two limits that come from the standard. An overlay cannot add a source inside a borrowed modifier's context, and only named sets and modifiers can be borrowed. So an app that changes a role in a scheme must redeclare the whole theme modifier, which is the boilerplate this feature removes. The standard's `$extends` is listed as future work in the lib's specs. The wiring therefore belongs in insufferable's own command.

### What was considered

- **Where the composing goes.** In our command, writing a plain resolver beside the output. Composing in memory and writing nothing was rejected: the FigCraft sync and any Toghen tool need the file, and a written document can be read by a person. An extension of Toghen's own was rejected: `$extends` is coming to the standard's own lib.
- **How an app's override is arranged.** Its files form a set of their own, `app`, after the base set. Measured against `@toghen/lib` with the example's old resolver: a later source in the same set does win, but `load` reports every such pair under `collisions`, and the generated palette repeated the system's whole. A set of its own is Toghen's overlay pattern and reports nothing. A modifier's context has no such split, so the partial files stay in the context, in order, and their collisions are only information. Merging a context's files into one generated file per scheme was rejected: a second generated thing for no behaviour.
- **Which token paths an app may define.** A path under `ins` must exist in the system; any other is the app's. A JSON Schema of every token was rejected: it would be generated from the tokens and say nothing the loader does not already know.
- **Generating the theme on every build,** with no hash to skip it: the generator is deterministic, a palette takes well under a second, and a refused theme stopping the build is the behaviour wanted.
- **The icon font's name follows the prefix.** Found the same day: Tabler's stock font, installed under the family `tabler-icons`, won over ours in FigCraft. One fixed name, `insufferable-icons`, for every app was rejected: two apps would still clash. The generated resolver sets the token in the `app` set, inline, so FigCraft reads the same name.
- **A TTF beside the woff2.** A browser wants woff2; macOS and the design tools install a TTF. The check of the ligature in FigCraft had needed one cut by hand.
- **One layout.** Never copying, and rewriting the prefix at run time, was rejected: the stylesheet is static and must name the elements.
- **Publication.** A git URL install was rejected: pnpm refuses to build a git dependency without an allow line, as Toghen's own guide documents, and a registry package builds nothing on install.

### What changed

Five sessions worked at once in one checkout, each on its own files, meeting at the signatures in the feature's contracts.

- **Config and composition.** `scripts/config.mjs` is new: it reads and checks the config, composes and writes the resolver, and runs the whole build. `scripts/cli.mjs` takes `build [config]` and `init [dir]`, and has lost `theme`. `generateTheme` takes the theme object as well as a path.
- **The layout and the font.** `scripts/build.mjs` writes the layout for every app, with the types and the TTF, and stops when the icon token and the prefix disagree. `scripts/icons.mjs` takes the family as a parameter. The token `ins.font.family.icon` is `insufferable-icons`, and the face in the stylesheet follows it.
- **The package.** The export map names every element, helper and the stylesheet, with a test that fails when a script has no export. The version is 0.1.0, the schema ships as `contracts/config.schema.json`, and the package builds itself when packed. The `pnpm link` to `@toghen/figma` is not removed: the author first publishes 0.1.16 there.
- **The checks and the starter.** `scripts/check.mjs` holds the check on token paths, `scripts/init.mjs` the starter's config, `icons/` folder and page.
- **The example and the documents.** `examples/app` is now a config, one token file, one icon and a page; its resolver and its theme config are gone. `guide.md` and `specs.md` describe the config, the layout, the checks and the font's name, and `CLAUDE.md` the commands. `.gitignore` lists the generated resolver and the helpers' types beside the other outputs of the example.

These rulings replace, for what an app does, the earlier ones here that name its icons and prefix in its resolver, the `theme` command, and a build that writes only woff2. An app's own resolver remains as the way out, with `resolver` in the config.

### Checked

By the integration pass, the same evening. `pnpm build`, `pnpm typecheck` and `pnpm test` pass, 76 tests, up from 42. The example app builds from its config: the generated resolver, `theme/`, the stylesheet naming `quince-icons` and never `tabler-icons`, `fonts/quince-icons.woff2` and `.ttf`, every element and helper with its types, `icons.js` with the six names; its page in the built-in browser is the Quince notebook as before, quince mark in the heading, no console message. Each mistake of the spec stops the build with its name: the unknown key with the accepted keys, the missing file with its resolved path, the capitalised prefix and the icon name with a space with their rules, `ins.radius.3` with its file and the rule, `resolver` beside `theme`; `acme.card.padding` builds and is a custom property. The package packs at 1.2 MB, 219 files, none from `examples/`, `dev/`, `specs/`, `test/` or `figcraft/`; installed from the tarball into an empty folder, `npx insufferable init` then `npx insufferable build` write the starter and its layout, `app-icons.woff2` and `.ttf` among them, and the page draws: a serif heading, a solid button in the brand, a tabs element, in the dark scheme.

### Not checked

Figma itself; the TTF installed and typed in FigCraft for an app's font (the system's own was checked earlier in the day); the publish, which is the author's; the `@toghen/figma` link's removal, which waits on 0.1.16; the light scheme of the starter page; Firefox and Safari.

## Light DOM is the tree the app lives in

> **Ruled 18 December 2026:** "one shadow boundary, light DOM inside it", for the BelType studio, which hosts a typeset document and must keep its own chrome out of it. The wording of principle 8 and of the manual was approved the same day, after the proof passed.

- **The question.** An app puts itself whole in one shadow root, to keep its chrome out of a document it hosts and that document's CSS out of its chrome. Does the kit go with it?
- **Considered and rejected.**
  - Elements that attach their own shadow roots: principle 8 stands for them, unchanged.
  - A config switch that writes other selectors for an app in a shadow root: `:root, :host` serves both with one stylesheet, since `:host` matches nothing in a document and `:root` nothing in a shadow root.
  - A script module that exports a constructed stylesheet: a CSS module script, `import sheet from '…' with { type: 'css' }`, is the platform's way, and a bundler has its own.
  - `@scope` with no root named, for the button rules: in a linked stylesheet its root is the parent of the `link`, which is `head`.
  - A selector in place of the button's scope, `button:where(:not(:is(…) *))`, prepared in case Chromium refused the host as a scope's root: it accepts it, so the selector was not written.
- **The ruling.**
  - "Light DOM" is the light DOM of the tree the app lives in: the document, or one shadow root the app gives itself.
  - An element never attaches a shadow root, and finds its tree with `getRootNode()`, never `document`.
  - The stylesheet writes its root rules on `:root, :host`.
  - The faces are declared in the document, from `fonts.css`: a face declared in a shadow root loads nothing.
  - The app hears commands at its shadow root, and not at the document.
  - An app that slots foreign content into its root cuts the inheritance itself, on the host and on every ancestor of the slot.
- **What changed.** The build passes `:root, :host` to Toghen as the root selector, so the tokens are declared on either root, and it writes `fonts.css` beside the stylesheet, the house faces and the icon face alone, for the system and for every app; the package exports it. The base's page rule and the button's scope are on `:root, :host`. The shell finds its dock buttons, and the tree the focused node, in their own tree; the table and the calendar look for a `lang` above the host when nothing in the root names one. Principle 8, the manual's first and last sections, the theming examples and the comment in `commands.ts` say it.
- **Checked** with `dev/shadow.html`, which mounts the index whole in one shadow root, adopts the stylesheet as a CSS module, links only `fonts.css` in the document, and compares itself with the same index loaded as a document. In the BelType studio's Electron 45.6.1 (Chromium 156), in a focused window, its 17 checks pass:
  - all 511 elements of the index have the same look in the root as in a document, on 19 properties each; a tab is not drawn as a button, so the scope's limit holds;
  - the host takes either scheme, and the surface follows `color-scheme` set on it;
  - the icon face is loaded from the document and drawn in the root; without `fonts.css`, the root's sheet holds 13 face rules and the document knows no face;
  - a capture listener on the shadow root heard `--select`, `--expand`, `toggle-popover` and `show-modal`, and one on the document heard nothing;
  - by id inside the root: the tabs' panels, the toolbar's disclosure, the splitter's pane, the combobox's datalist, the menu from its opener with Down and Up and its closing when focus leaves, the tooltip by the platform (`interestForElement` is the hint) and by the element's fallback, with `interestForElement` deleted before the scripts load;
  - the tree keeps its tab stop on the focused node through a sync, and the shell, narrowed, writes `aria-expanded="false"` on its dock button and `true` again when widened;
  - a calendar with no `lang` nearer than the host's `it` says novembre;
  - the menu, the popover and the dialog open in the top layer with their surface, beside their opener, and the dialog's backdrop is the one a document gives it;
  - a button of the document outside the host stays the browser's own, and no token is declared in the document;
  - with the cut written, a slotted paragraph has the document's font, colour and scheme, and the app's elements look as they did.
  Against the kit as it was before the change, ten of the seventeen fail. `pnpm build`, `pnpm typecheck` and `pnpm test` pass, 78 tests, two of them new: the root rules are on `:root, :host` and nothing is left that only a document's root matches; `fonts.css` holds every face the stylesheet declares and nothing else.
- **Found by the proof, for an app to know.** A popover in the root that is given an element outside it as its `source` sits under that element: the implicit anchor crosses the trees. What is slotted inherits from the slot's ancestors as well as from the host, `color-scheme` included, so the cut is written on each of them.
- **Not checked.** A real pointer and a screen reader; Firefox and Safari; an app's own build mounted in a root (the tests check that an app gets `fonts.css`; the page was run on the system's build). In the built-in browser, whose page has no keyboard focus and is laid out lazily, the menu's closing when focus leaves is noted by the page as not checked, and the shell's going narrow failed in some runs and passed in others. The same note appears in Electron whenever another app takes the focus during the run.

## The tokens, refined: four layers and eleven rules

> **Ruled 18 December 2026:** twelve rulings on the tokens, given together as "All as proposed", and written in [the feature's spec](./specs/002-token-refinement/spec.md). In the integration, the same day: the names `grip` and `iconLarge`, the ladder described once, and `font.size.lg` kept. The library has not been synced yet, and one rule waits on Toghen; both are under "Open" below.

- **The question.** The tokens grew one element at a time. A sub-element was sometimes a nested group and sometimes a sibling named in one word, a width was named after each surface that used it, a stylesheet read a role directly where no token of its element stood between, and nothing but habit said what a token may read. Before a tool's chrome is given back to the kit, which would add a token per batch, what is the order the tokens keep, and what holds it?
- **Considered and rejected.**
  - A list of exceptions in the test: a rule with a list is a rule nobody reads. Where a rule was wrong the contract was amended, in words, with its reason.
  - Old and new spellings side by side for a release: Toghen writes one custom property per path, so the two cannot stand together, and the kit has one app.
  - Equal padding for the three kinds of option: they differ on purpose, and the difference is now written in their descriptions.
  - A description on each step of the ladder: a step is its own number. The ladder is described once, itself and its two rows.
  - Removing `font.size.lg`, which nothing reads: it is the size of a lead, kept for the style that will read it, and a size of type is a primitive as a ladder's step is.
  - A contrast owed by the quieter text on the sunk ground, and by paper on the pasteboard: the first reaches 4.36:1 in light and is not used there; no ground gives the second 3:1, and the pair was dropped.
  - A token for the `transparent` inside a gradient: there it draws a shape, the edge of a dot or of a sweep, and is no colour of a theme.
- **The ruling.**
  - Four layers under `ins`: primitives (the ladder, the palette, the sizes of type), scales, roles (the colours, the text styles, the focus ring) and elements. An element's token is an alias of a role or of a scale.
  - Eleven rules, in [the contract](./specs/002-token-refinement/contracts/rules.md), held by `test/rules.test.ts`: an alias, no primitive, a key's own family, logical keys, nested sub-elements, no vocabulary word by accident, a stylesheet that reads its own element only and names no colour or easing, a description owed, a hand-written name that exists, nothing declared and never read.
  - A width a surface is read at is a measure, four steps, in place of a width named after each surface. A duration is a pace, three steps, and there is one easing. The focus ring is a role of its own.
  - Names change once, in this release, and the changelog lists every custom property that did.
- **What changed.** 129 token paths left and 160 arrived; the stylesheet declares 883 custom properties where it declared 850. Forty elements were put in order by four lanes, each in its own files; a fifth wrote the test, a sixth the palette's descriptions, a seventh the two maps of the studio's values and icons onto the kit. The old roles went last, when no reader was left: the widths named after a surface, the four durations named after an element, `typography.tag` and `dock`, `color.text.3`, and the two offsets under `border`. The build's check of an app's overrides learned the generated palette. The documents say the same: the token section of [specs.md](./specs.md#tokens), the list of what an app may change in the guide and the manual, and the changelog's table.
- **Amended in the integration,** where the rules met the tokens: an outline's colour may read the ring's; a key for line height, for one corner and for an animation's easing each joined its family; a font size alone is an icon's, and reads `size.icon` or `size.iconLarge`; a variant may add what the plain shape lacks, where a state only re-points what its element has at rest; the icon's stroke is spared from the last rule, since the build reads it to draw the icon font; so are the sizes of type.
- **Checked.**
  - `pnpm build` and `pnpm typecheck` pass. `pnpm test`: 93 tests where there were 78, 92 pass; the one that fails is the open requirement below.
  - Each rule's test also runs on a token made to break it, in memory. By hand: a button's ground pointed at a palette step, a property's name misspelled in the shell's script, and an app's override of a palette step that does not exist each stopped, naming the token, the file and the rule.
  - Of the 811 custom properties that kept their names, one resolves to another value than before the round: the field's placeholder, now the quieter text, as ruled.
  - `dev/index.html` in light and in dark, against pictures taken before the round, in the BelType studio's Electron: the same but for the placeholders and for three animations, which differ between any two pictures of one build.
  - `dev/shadow.html`: 17 passed, none failed, three noted.
  - No component file names a token path that no longer exists. The example app builds from its config.
- **Open.**
  - **Letter spacing.** A text style's letter spacing is declared and never read, the same in every style: the stylesheet writer leaves it out of what it applies. The fix is Toghen's; no release carries it yet (0.2.0 is the latest), so the last rule's test fails on ten properties and names them.
  - **Density.** `dev/density.html` is the index under the two overrides of the studio's map, a control one step lower and the text one step smaller. They compound: the page's text style is written on the root, so the smaller text makes the rem 13px and every dimension of the ladder shrinks with it. A button stands 23.6px high and not 29. An app's density is not settled by those two overrides.
  - **The library.** `figcraft/insufferable.figcraft` has not been synced with the renamed tokens: the dry run needs a wrapper round the current `figcraft-cli`. The count of variables made and of leftovers deleted is owed here.
  - **Colours not ruled:** whether the tracks read `sunk`, which would lighten them in light; whether `sunk` and `pasteboard` keep the desk's colour in dark.
- **Not checked.** A real pointer and a screen reader; Firefox and Safari; right to left, of which no picture was taken before the round; the states a picture at rest does not show, pressed, hover, a drawer's slide; `dev/shell.html` at its two widths; any file outside this repository that binds a variable of the library.

## An element's document, beside its code

> **Ruled 18 December 2026:** "Yes, reverse it." An element's document is a file beside its code, `src/components/<element>.md`. This reverses the place set by [the FigCraft datasheets](#the-figcraft-datasheets), ruled 28 October 2026, and keeps that ruling's rule. The October entry is left as it was.

- **The question.** In October the datasheets' prose was ruled to be "the element's section of specs.md. No `.md` per element: one source." The basic components are now each to be brought to one standard, by lanes that work at once, and later by the agents of the give-back. Where does an element's document live? The audit this began from said that the October ruling expected a file per element. It does not, and the question was put to the author again with the true premise.
- **Considered and rejected.** The reasons and what was weighed are in [the feature's research](./specs/003-basic-components/research.md), its first two sections.
  - The specification, as October ruled: the standard applied under each of its 41 headings. Lanes that write documents could not run at once, since they would write one file; they would become one lane, or the integrator's own pass, and so would every batch of the give-back.
  - A `docs/` folder: it keeps the lanes apart, but puts the document away from the code it describes, and gains nothing over a file beside it.
- **The ruling.**
  - An element's document is a file beside its code, `src/components/<element>.md`, named as its stylesheet; where the specification's heading names the element otherwise, the document keeps the heading's words.
  - "One source" stands. What it was against is two texts for one element, the section and a second file that repeats it. A section that moves to a file is still one text.
  - The specification keeps each heading of its Elements chapter, with one line that says what the element is and a link to its document, so every anchor holds.
  - Principle 10 says it: a datasheet's prose is "the element's own document, a file beside its code."
- **What changed.** Principle 10 was reworded. The 41 sections of the Elements chapter moved, word for word, by a script, to 41 documents: one per section, with three exceptions. The shipped icons went into the icon's document, under a heading of their own. Motion is no element and has no stylesheet, and stayed in the specification whole. The section on progress, the spinner and the meter became three documents, split by its own sentences: a sentence that serves more than one stayed in the progress bar's, and the other two link to it; its three lines of markup became three blocks. Two links inside the moved text became links across files, to the building of an app's stylesheet and to the count. Nothing else was rewritten in the move.
- **Checked,** by script, against the specification as committed, before the button's document was rewritten to the standard, which came after the move:
  - every one of the 581 lines of the old chapter that are not blank is found unchanged, but for a link's target and a heading's level, in the document of its own section, or still in the specification; none is missing, and none is found more often than before, but for the two fences each that the split markup added;
  - the lines added are the 40 lines with their links, one under each heading that moved, the progress bar's, the spinner's and the meter's headings, the two fences, and one line in each of the spinner's and the meter's documents that links to the progress bar's;
  - every link with an anchor into the specification from a tracked Markdown file still resolves: 13 distinct, from the archive and the manual, since the guide, the readme, the changelog and the feature folders link none; so do the three anchors the specification linked to itself, and every link inside the new documents;
  - no test and no script names `specs.md`, so none reads the chapter.
- **Not checked.** The documents' links as a Markdown renderer other than the script's own reading of headings would resolve them; whether the package's packed size changes, which is measured at the integration.
- **Since, 19 December 2026: the standard, on every basic element.** The ruling's file per element let eight lanes write at once, each checked by an adversary and fixed once; the integration followed.
  - **Built.** The frame of every development page, `dev/page.css` and `dev/page.js`. The 22 basic elements each with a page of seven sections and a document of eleven headings, the keycap, `kbd`, new among them: its tokens, stylesheet, page, document and drawing. The 18 pages of the structure and the occasional elements on the frame, `log` and `meter` new. Six guardrails in `test/standard.test.ts`. The index as a map of the three groups, and the shadow proof changed with it; the demo on the frame. The count's drawing, and the select and the textarea in the field's. The studio benchmark in one shadow root.
  - **Read as the standard left it open.** Variants are told under "Reads", as the classes an element reads. A basic element's page holds no style element; another page on the frame may hold one for a layout of its own, and never a colour: this is the test's reading of "the frame's allowance", which the contract names and does not define. A state table with no attribute state has one column, "At rest", since every class variant is owed a row.
  - **Checked.** `pnpm build` and `pnpm typecheck` pass. `pnpm test`: 99 tests, 98 pass; the one that fails is the letter spacing of the text styles, declared and never read, which is `@toghen/postcss`'s to fix. The themed page, `dev/theme.html`, was removed on the author's word, "Remove it": the demo with the frame's Theme switch shows what it showed. Each guardrail was broken once on a real file, and named the element and the file. The shadow proof reads 17 passed, 0 failed, 3 noted. Every page was opened in Chromium, in light and in dark, with no console error; the basic elements' pages right to left as well. The package: 268 files, 1 224 409 bytes packed, where it was 222 files and 1 184 082 bytes before the documents.
  - **Found in the kit and left, each named in an element's document or on its page.** A checkbox or a radio shrinks beside a label that wraps. A field is taller than a button by two pixels, though both read `size.control`. A menu cannot be shown open at rest: it closes when focus leaves it. In dark, a menu item under the pointer does not change, `fill` and `raised` being one colour there. A list disabled by `aria-disabled` greys its ground and not its options. A disabled field's placeholder is not greyed. A pane's header does not grow with what wraps in it. The table has no column aligned to the end. The contrast gate does not hold the callout's pairs on its tints. The icon warns twice of a name it does not ship.
  - **Open.** The library's one sync is not run: the dry run stops at the log line's drawing, whose time names a text style the sync cannot make without a monospace font, and the field's new axis renames its eight members, which the sync does only when told to break. The keycap's edge is the strong line, to owe 3:1 on the surface, heavier than the studio's three; its corner is `radius.1`, the smallest corner the scale has that is not square. A state table wider than the page's measure runs past it, on six pages. Four pages carry one rule to let a bar take the column's width, which the frame's column does not give.
  - **Not checked.** Firefox, Safari, a screen reader. Hover, press and focus by hand, and every keyboard walk the documents tell. The tooltip by real interest. The shell at a narrow window that is a window and not a narrowed box. Whether FigCraft draws the two new component files as meant.
- **Since, 19 December 2026, later: six rulings, and a second pass.**
  - **Ruled.** The library is synced once, the log line's time drawn in the sans: "Run it, time in sans". The version is 0.4.0. The keycap gains "air round the plus" and nothing else: its edge stays the strong line and its corner `radius.1`. The reading of the style element stands and is the standard's own words now: a basic element's page holds none; another page on the frame may hold one for a layout of its own, and never a colour. The frame's five gaps are closed: "All five". The kit's faults are fixed and its additions wait for the give-back: "Faults now, additions parked".
  - **Built,** by six lanes, each checked by an adversary and fixed once. The frame: a state table wider than the measure in a region that scrolls, named and in the tab order only while it overflows; the class `fill`; the header with its switches on a line of their own; the frame's rules on the header it marks, and its margins in a layer under the kit's; the index's title no link. The keycap: `kbd.chord.gap`, and a chord that wraps between its keys. The forms: the checkbox and the radio keep their size; the field's edge comes out of its padding, so it stands as tall as a button; a list disabled by `aria-disabled` greys its options; a disabled field's placeholder takes the disabled text. The overlays: a menu item under the pointer on `sunk`; the menu's separator, which the grid had shrunk to nothing; the menu's label written at each opening; the tooltip's padding inside its measure; a pane's header that does not shrink; the icon's warning once. The scripts: a `commandfor` the element wrote is its own and one the app wrote stands, by a record of what each element wrote; `aria-controls` watched. The gate: eleven pairs. By the integrator: a hidden button is not drawn, which an adversary found; the demo's own bar, by a rule of its own.
  - **Judged not a fault.** A table's box checked by script: the platform sends no event and writes no attribute, and the document says so. What the menu watches of its items: they are read afresh at every key and every opening.
  - **Checked.** `pnpm build` and `pnpm typecheck` pass; `pnpm test`: 101 tests, 100 pass, the letter spacing the one that fails. The shadow proof reads 17 passed, 0 failed, 3 noted. Measured in Chromium by the integrator: an input, a select and a button at 34 px; the state table's region on the field's page, 689 px of table in 610; a hidden button's display, none; the checkbox at 16 px beside a wrapped label; the longest tooltip at 199 px; the menu's separator at 79 px; 20 px between two keys of a chord; the icon's warning, once. The library was synced once, allowed to break: 557 variables and 13 styles applied, the field's 24 members made and its 8 old ones removed, the count and the key made. A dry run after it plans no variable and nothing breaking, and would still write eight styles and three sets again, the group header's, the tag's and the toast's: why they do not settle in one run was not looked into.
  - **Open.** In dark a menu item held down is lighter than one under the pointer, and in light darker: a matched step wants a colour role the themes do not have. A chip's remove button looks the same under the pointer and held down, for the same want. The sync left three layers as drift, changed by hand in the library: the breadcrumb's current label, and the toast's height in two members. The three scripts each carry a copy of the record of what they wrote; one module would serve them. The additions wait: an end-aligned column, a large size for an amount, the count's mark in a label, the dock's disabled look, a button's expanded state, a token for the sheet's height, the menu shown open at rest.
  - **Not checked.** Firefox, Safari, a screen reader, and what one says of the scroll region. A real pointer on the menu and on a chip, and a real keyboard focus on the region: both were set by script. The library as FigCraft draws it, by eye.

## Toghen's two fixes taken

> **Taken 20 December 2026,** the day `@toghen/postcss` 0.2.1 and `@toghen/figma` 0.1.22 were released, carrying the fixes of faults found from this repository. `@toghen/lib` stays at 0.2.2: neither release asks for more.

- **The letter spacing is read.** The open requirement of [the tokens, refined](#the-tokens-refined-four-layers-and-eleven-rules) is closed: postcss 0.2.1 writes an element's letter spacing through its text style, so `h1` now writes `letter-spacing: var(--ins-heading-h1-font-letter-spacing, var(--ins-typography-display-letter-spacing))`, which computes to −0.5px in the browser. The rule that nothing is declared and never read passes with no exception, and `pnpm test` is green for the first time since 0.3.0: 101 tests, 101 pass.
- **The wrapper went.** `scripts/figcraft-cli.sh` was removed and `scripts/figcraft.mjs` no longer names it in `FIGCRAFT_CLI`. Figma 0.1.22 passes `--headless` and its folders to `figcraft-cli` itself, and `figcraft-cli` refuses to start when the flags are given twice, so the wrapper that let 0.4.0 sync would have stopped every sync after the upgrade. The rulings that brought it in, and the feature folders that name it, are left as they were written.
- **The library settles in one run.** Figma 0.1.22 writes a stroke weight and a style once: the group header's, the tag's and the toast's sets, which 0.4.0 found written again by every run, were updated once on a copy and a second plan left them alone.

## The house serif and the monospace: IBM Plex Serif and Geist Mono

> **Ruled 20 December 2026,** by the author, in three steps: "Pick different fonts for the task I trust your taste."; then, shown the first choice, "Find a better mono"; then, shown five monospaces side by side, "Geist". The serif is the integrator's choice under the first ruling; the monospace is the author's. Built the same day. It replaces the serif ruled in [the base layer's type](#the-base-typography) and the monospace with no font shipped that the same entry set; those entries are left as they were.

- **The question.** Two choices were open. The display and the title are the house serif at weight 500, and Fraunces has no Medium face that FigCraft lists, so the library drew them at Regular while the browser drew 500. The monospace stack, `ui-monospace, monospace`, names no real family, so `ins.typography.code` got no style in FigCraft and the log line's time was drawn in the sans.
- **The path.**
  - Under the first ruling the integrator chose both from one family: IBM Plex Serif, and IBM Plex Mono for code. They are drawn to be set together, so they share proportions and tone; that tone is engineered rather than ornamental, which suits a kit for tools and sits well beside Archivo's grotesque; and both were installed on the author's Mac, where FigCraft draws only installed fonts. Each was shipped at the one weight its text styles set, static: the serif at 500, the monospace at 400.
  - Plex Mono at one weight drew code thin wherever the text around it was heavier: inside bold text, or in a heading, code kept 400, or the browser thickened the one face by itself. Asked whether to ship a bold face too, the author answered "Find a better mono".
  - The integrator set five families side by side in the kit's own styles: IBM Plex Mono, JetBrains Mono, Source Code Pro, Geist Mono and Martian Mono, and proposed Source Code Pro, with Geist Mono second. The author answered "Geist".
- **The choice.** The house serif is IBM Plex Serif, then `ui-serif`, `serif`. The monospace is Geist Mono, then `ui-monospace`, `monospace`.
- **Why Geist Mono serves.** Every weight from 100 to 900 is a true face, in one variable file per style, so code takes the weight of the text around it and the browser never thickens it. Its shapes are crisp and geometric, its zero is slashed, and it joins no letters: `=>` and `!=` are drawn as typed. It is under the Open Font License and published by Fontsource.
- **Why Plex Serif stays.** It has a true Medium, the weight the display and the title already ask for, so no style's weight changes; and it is installed where FigCraft runs.
- **What was given up.** Against the first choice, the serif and the monospace are no longer one family, drawn to be set together. Against Fraunces, its optical size, softness and wonk, and a variable serif: the serif is one static weight, and a heading's size no longer changes its drawing.
- **The drawings follow the browser.** Asked whether three drawings that showed the sans where the browser shows the monospace should follow it, the author chose "Draw them in mono": each takes the code style where it matches what the browser computes, and is left where it does not. Measured in Chromium:
  - The log line's time computes to Geist Mono 400 at 13 px, the code style: drawn in its own style, `ins.log.time.font`, which reads it.
  - A property row's name computed to Geist Mono 500 at 13 px on a line of 15.6 px: the label style with only its family changed, since `ins.properties.name` set the family alone over it. Its token now reads the code style, `ins.properties.name.font`, as ruled, so it computes to Geist Mono 400 at 13 px on 19.5 px, and the drawing reads that token. The name is lighter by one step than it was.
  - A choice row's description is a `small` holding `code`, and the code computes to Geist Mono 400 at 13 px on 19.5 px, the code style: drawn in it.
  - A tree row's class computes to Geist Mono 400 at 16 px, the row's own size; the code style is 13. It is left in the small style, and its drawing says so.
- **What was built.**
  - The two families in `tokens/type.tokens.json`, the code token's description in `tokens/page.tokens.json`, and the property name's token in `tokens/properties.tokens.json`.
  - `@fontsource-variable/fraunces` removed; `@fontsource/ibm-plex-serif` 5.3.1 and `@fontsource-variable/geist-mono` 5.3.1 added.
  - The build ships Archivo and Geist Mono whole, and from the serif's static package only the face a text style can reach, 500, upright and italic; each keeps Fontsource's split by character set. The serif's static sheets name a woff file after each woff2; the build drops it, since every browser the kit serves reads woff2, and a test holds that no woff is shipped. The serif's weight is named in the build by hand, with a `ponytail:` comment.
  - The drawings of the log line, the property row and the choice row read the code style; the tree row's says why it does not.
  - The type page, `dev/type.html`, shows the serif at its weight, and the monospace at five weights, in italic, and inside bold text and a heading.
  - The specification's tables of the text styles and of the house fonts, the base layer's comment, the property rows' document, the guide's list of font files, the changelog, and the version, 0.5.0.
- **Checked.**
  - `pnpm build`, `pnpm typecheck` and `pnpm test` pass: 101 tests, 101 pass.
  - The package: 284 files, about 928 000 bytes packed, where 0.4.0 was 268 files and 1 228 272 bytes.
  - In Electron's Chromium, headless, on `dev/type.html`, `dev/log.html`, `dev/tree.html`, `dev/properties.html` and `dev/choices.html`, in light and in dark: `h1` computes to IBM Plex Serif 500 at 47 px, `h2` the same at 29 px; `code` in running text to Geist Mono 400, inside `strong` to 700 and inside `h4` to 600, each a true face; the four rows as above. The faces Chromium loaded are Archivo 100–900, IBM Plex Serif 500 and Geist Mono 100–900, upright and italic. Seen in pictures: the zero slashed, `=>` and `!=` as typed with ligatures on and off, the weights distinct from 300 to 700.
  - The library, first on a copy of `figcraft/insufferable.figcraft` with Geist Mono not installed: the sync skipped `ins.typography.code`, `ins.properties.name.font` and `ins.log.time.font` for want of a family, left the log line, the property row and the choice row unbuilt, each naming the style it could not find, and saved nothing. A style without its font stops the whole run, not its own sets alone.
  - The three layers the sync named as changed in the library, read on the copy: the breadcrumb's current label held Archivo Regular and no weight binding, where the drawing sets the page's weight, medium; the toast's two members were 116 px tall, where the drawing hugs a body 40 px tall. Neither looked deliberate: the first matches a weight token since renamed, the second the app's own answer to a bar that fills a frame that hugs.
  - The author then ruled the font installed: "Download install do everything we gotta finish this job". Geist Mono's two variable files, upright and italic, were taken from its publisher's release 1.10.0 and put in the user's fonts on the Mac where FigCraft runs.
  - The library again, on a fresh copy and then on the tracked file, with `--overwrite-drift` as ruled: 2 variables updated, 3 styles created and 27 updated, and the breadcrumb item's, the choice row's, the group header's, the property row's, the log line's, the tag's and the toast's sets written; the three changed layers written from the drawings. A second plan, with `--verbose`, asks for 0 creates and 0 updates of variables, styles and sets, and names no changed layer. The only styles skipped for a font are the icon font's three, as before.
  - The library by eye, exported to pictures by `figcraft-cli`: the log line's time, the property row's name and the choice row's description are in Geist Mono; the dialog's title is in Plex Serif; the toast hugs its message. The icons draw as missing glyphs, since the icon font is not installed, as before.
- **Open.** The tree row's class is still drawn in the small style: the web sets it at the row's size, 16, and the code style is 13. A machine that syncs the library needs IBM Plex Serif and Geist Mono installed; without the second, the run saves nothing.
- **Not checked.** Firefox and Safari; the library in the FigCraft app's own window; whether the breadcrumb's weight holds when the library is next opened and saved by the app.

## Ultramarine

> **Ruled 21 December 2026,** by the author, on the design handoff "Ultramarine" (24 drafts, U01–U24), in four answers: all 24 drafts; keep the warm paper neutral; the main action in ink, the accent for what is pressed and selected; density the app's choice, fixed. Built the same day by an integrator and five lanes, each in a worktree of its own, and integrated by hand. Its plan is `specs/004-ultramarine/plan.md`.

- **The colours.** `blue` keeps its name and moves to hue 276, pinned at `#403cc4` on 600. In dark the accent is 200, `#a4b0f7`, the step nearest the study's `#aaaaff`; the strong and deep steps follow, to 100 and 50. Three roles are added, `ink`, `inkStrong` and `onInk`, and gated: `onInk` on `ink` and `inkStrong` at 4.5, `ink` on `surface` at 3. A theme's brand that needed correcting in dark at 400 no longer does at 200, so the theme's test measures a yellow brand where it measured a terracotta.
- **Rejected.** Cool greys: the paper stays, hue 80 and chroma 0.005. The accent as the solid button: a brand then colours the one thing on a screen that must read as an action, and every selected row competes with it. A 29px default: a reader's setting is the default, and a dense tool opts in.
- **Density.** It compounded because the page's style was written on the root, so `--ins-font-size-md` was the rem. The style is now written on `body` and the host; the root keeps the colours and the scheme. Measured in Chromium on `dev/density.html`: a button 29px with 13px text, the root 16px. This closes the density item [the tokens, refined](#the-tokens-refined-four-layers-and-eleven-rules) left open.
- **Selection and focus.** The tree and the list box declare an axis of their own, `holder`, value `focused`: the full accent while the tree or list holds focus, the tint with a bar otherwise. The table keeps the tint and bar in both, since its focus sits on an accent checkbox that a full-accent row would swallow. The draft asked for `Highlight` and `HighlightText` in forced colours; rule 8 names no system colour, so selection keeps a border and focus an outline, which forced colours keep. A system-colour role is the way, if wanted.
- **The tree row.** It is at least `size.control` high, not padded, so it is 29px in the studio and 34 by default. Its class reads the code style, 13px, which closes the open item of [the house fonts](#the-house-serif-and-the-monospace-ibm-plex-serif-and-geist-mono). Its tag has no pill and no outline: the tag's own outline, added in the same release, is taken off inside the tree, where it met the row's ground.
- **Found wrong in the drafts, and settled otherwise.**
  - U06's selector, `:has(+ button)`, also matched the unit's `select`; the value is the control after the name, `label + :is(input, select)`.
  - U11 assumed the browser brings a half-visible focused tab into view; Chromium does not, so `tabs.ts` calls `scrollIntoView` on focus. The strip's line is a shadow, since a scroll box clips a border it draws over.
  - U12's overflow was the hidden legend, placed against the page; the group is its containing block now.
  - U15's other month's days: the grid leaves those cells empty. U16's gutter and submenu mark were not in the markup: the menu reads `kbd:last-child` and the last icon of an `[aria-haspopup]` item. U18's chevron was the browser's triangle, now drawn.
  - U19, U20 for chips and status, and U22's thumbs: nothing to change but the documents.
  - U22's tracks keep `line`: `sunk` is fainter on raised in light, 1.16:1 against 1.31:1, and gains 0.07 in dark.
  - U23: the busy ring is laid over the hidden label, so the width never changes, where the plan reserved a slot.
- **Tried and dropped.** Baseline alignment and `text-box` trimming for the 1px a mono path sits below the sans in a pane's head: both made it worse. A flex shrink of 100 on the path: the heading wrapped by a sub-pixel. `overflow-wrap: anywhere` on a segment: the state table's "List" broke into letters. A padded gap in the calendar's fill: the fill shrank to 17px at 29. A zero-border join of details: details stacked with a gap lost their top edge. `justify-self: safe anchor-center` on the tooltip: Chromium did not clamp.
- **Visible changes an app will see.** The solid button is ink. Tags are outlines. A modal drawer casts no shadow. Cards join only in a list that asks for it.
- **Checked.** `pnpm build`, `pnpm typecheck` and `pnpm test`: 102 tests, 102 pass. In Chromium, the built-in browser: the studio at 1440×920 in light and dark, its tree row 29, the selected row tint while focus is elsewhere and full accent with its tag in `onAccent` when the tree holds it, the cards one rule, the amount 137 of 137; 36 pages at 390 and 320, left to right and right to left, none wider than the window but the popover's page at 320, whose running code is the frame's prose; the tab strip at 320 with the End key, left to right and right to left, the last tab flush with the strip; the long dialog at 420 high, header and footer in view at the end; a busy button's width unchanged, three kinds. Each lane measured its own drafts headless and reported what it did not.
- **Not checked.** Forced colours, Firefox, Safari, Electron, a screen reader, touch, 200% zoom, the terracotta theme beyond the lanes' pages, the drawer at the end of its scroll, the busy ring under real reduced motion.
- **A fresh review,** by an agent that had written none of it, on the integrated diff. Mended: the skeleton's circle had become a pill, since the line box's `1lh` overrode its height; and the tabs' focus handler called `scrollIntoView`, which moved the page as well, so it now sets the strip's `scrollLeft` alone. Both measured again in Chromium. Five more were put to the author with the open choices below, and mended as he ruled. A menu item whose icon follows its text is read as leading, since a selector sees no text node: left, the icon goes first.
- **The second round of rulings,** the same day, each as the integrator recommended:
  - **Cards join by a class.** Asked whether sibling cards should join everywhere, by a class or never, the author chose the class: `class="cards"` on the parent. Built to join everywhere, cards in a grid with a gap squared their corners and overlapped by a pixel, and a page could not keep two apart but by wrapping each. The studio's list of rules takes the class.
  - **A menu matches a combobox's options,** not a popover's content: the item's inline padding is `space.3` (13px) again. A menu and a list of options are both lists of choices in a layer; a popover holds free content.
  - **A modal drawer casts no shadow,** as a modal dialog: accepted. `scrollbar-gutter: stable` on the root, proposed against the sideways shift when a section opens, was not: it changes every page, and shows an empty gutter where nothing scrolls.
  - **Four mends.** The busy ring on a pressed toggle reads `ins.button.busy.ring.pressed`: the arc `onAccent`, 7.89:1 on the accent in light, the track `accentStrong`. The empty state takes its parent's width, 600px in a flex row of 600 where it had shrunk to its padding. The calendar's rows touch, measured: a day's bottom is the next row's top, so a ring 2px outside, 2px wide, reached 4px into the days above and below. The ring lies on the day's edge, a new step of the ring, `ring.edge`, 0px, which the table of families now allows an outline offset, and the day in focus is raised above its neighbours. A table row takes the bar and the tint only from a checked checkbox in its first cell.
  - **Not mended:** in forced colours a busy button's words, written bare in it, show under the ring, since the kit hides them by colour and forced colours set the colour; words in a `span` are hidden. Naming a system colour, or a fill colour that forced colours keep, is against rule 8; not measured, since no browser here forces colours.
  - **Measured again in Chromium:** the cards of the card page's stack keep their corners and their gap, and its list joins, as do the studio's two; a menu item 13px; the pressed busy ring's arc in the accent's text colour; the calendar's ring at 0px and the day raised, by the arrow key, the ring clear of the day above; the table's checked rows with the tint and a 2px bar, and its unchecked rows without. `pnpm build`, `pnpm typecheck` and `pnpm test`: 102 of 102.

## A table that is worked

> **Built 26 December 2026,** on the author's word to fix [issue 1](https://codeberg.org/egildo/insufferable/issues/1). The issue left its questions open; the answers below are the builder's. **Confirmed 27 December 2026,** in [the next key](#the-next-key-fifteen-rulings). It amends the line drawn on 2 November 2026 between a table and a grid, since a records app built on the kit now needs the arrows.

- **The same element, by an attribute,** `<insufferable-table grid>`. A second element would repeat the sorting and the header's box. A plain attribute of the element's own, as the combobox's `filter` and the calendar's `month`; not a class, since it changes what the element does and not how it looks.
- **The element writes `role="grid"`,** on the `<table>`; the page only opts in. The role promises a keyboard, so it is there only when the script is.
- **The header is the grid's first row.** One Tab stop for the whole leaves no other way to the sort buttons. Header cells without a button are reached too, which the Authoring Practices do not ask, so that the column holds on the way up.
- **The checkbox alone says a row is selected.** `aria-selected` is allowed on a grid's row, and is not written: a screen reader might say both.
- **A cell with several controls, or a text field, takes the focus itself,** and its controls stay in the Tab order. Enter to go in and Escape to come out wait until something needs them; until then nothing is out of reach, at the price of more than one Tab stop in such a table.
- **A focus that is lost is brought back only if the grid had it.** Where the reader clicked away, or the app put the focus elsewhere, the element leaves it.
- **Checked,** in Playwright's Chromium, Firefox and WebKit, with keys: every movement, right to left, a row removed, hidden, moved and rendered again under the focus, a control disabled under it, all the rows gone, the attribute taken away. On 1,000 rows of four cells, in Chromium, a key took 5 ms.
- **Not checked.** A screen reader, installed Safari, forced colours, touch.

**A dialog's footer in a form,** [issue 2](https://codeberg.org/egildo/insufferable/issues/2), the same day: the form hands the ground on, as the issue proposed. Seen while checking it, the header and the footer covered only the column of the text, so a field's focus ring showed at the sides; they now reach the dialog's edges. Compared by pixels in the three engines, in the dialog and both drawers, light and dark, both directions, the footer in a form and beside it.

## The next key, fifteen rulings

> **Ruled 27 December 2026.** The questions of [the study of the next key](./specs/006-next-key/decisions.md), each as recommended; the options, their prices and what would reopen each are there. Built from 28 to 31 December 2026, in [the study's order of work](./specs/006-next-key/tasks.md), and not released yet.

- **The arrows reach what is `aria-disabled`, and pass over what is `disabled`,** in the tabs, the menu and the toolbar. The word in the markup says which is meant. The element refuses the command; the press is still heard, so the app can answer it with the reason. A button in a table's cell is the page's own, and the app refuses it. This amends the arrows of [the tabs](#the-first-element-tabs), which passed over both. The price is one press more on the way past, and an app with a click listener of its own asks `event.defaultPrevented`. **Amended 30 December 2026:** a command that starts with `--` still goes out from such a button, to any target, and its click is not cancelled: the kit's defaults refuse their own, and the app refuses its own by `event.source`. Whatever else the button would do is stopped by cancelling the click, so `event.defaultPrevented` answers only for a click with no such command. The app knows why a thing is unavailable and the kit does not, and tabs, menu and toolbar follow one rule. The price is that an app which forgets to ask runs what it shows as unavailable, as at version 0.5.5.
- **In forced colours a refused field or choice wears a dashed ring until it has the focus.** The dash means *refused* and nothing else.
- **In forced colours a button that is `aria-disabled` is painted `GrayText`.** It is the one exception to the rule that no system colour is named, and the rules test holds it to this button. A pagination link, a menu item, a tab and a calendar day stay as they are.
- **The oldest browser is the first that has the `command` and `commandfor` attributes,** which the kit's own markup already needs. A newer refinement may be used where an older browser loses only the refinement.
- **The pane that holds the focus stays open when the window narrows,** over the document, until one Escape. It amends [the narrow shell](#the-narrow-shell), by which every side pane closes. A page that loads narrow with `autofocus` in a pane is left alone.
- **Select all takes the enabled box in the first cell of each row that is not `hidden`.** The header's box is the one in the header's first cell. Until now it took every enabled box.
- **The table's grid is confirmed as built,** all seven choices of [A table that is worked](#a-table-that-is-worked).
- **A row's own name, `th scope="row"`, no longer wears the look of a column's heading.** A theme's `ins.table.header` stops reaching it.
- **Escape in the combobox closes the list and nothing more.** It amends [the combobox](#the-combobox), where a second press emptied the field. A `type="search"` field still clears itself where the browser does so.
- **Neither an Undo nor a failure is in a toast, and a toast has no buttons.** They stand beside their subject. `warn` and `danger` stay in the sheet until practical-pig and tabularius have moved.
- **The refusal of the person's own press interrupts,** with `role="alert"`, and so does “we could not tell”.
- **A closed fold opens on paper,** by the kit, with an exception a page can write. Tab panels stay the page's.
- **A long line of code folds on the screen.** A page made mostly of source writes `white-space: pre` once.
- **A control may show before it can act,** and must do no harm while it cannot: a command button carries `type="button"`, and an element reads what the person has done before it writes. The tab strip is not hidden, the table makes no sort buttons of its own, and `hidden="until-found"` is declined for now. Panels are written with headings and sentences.
- **The calendar does not wrap a date field.** It stands beside one, and principle 4 names it as the exception: a date typed into a wrapped field is lost when the element draws.
- **The kit draws the current link,** from `aria-current`, by a rule that weighs nothing. The underline stays, as [ruled for links](#links).
- **Not checked.** A real Windows contrast theme, where the dash or the grey may not read, and a screen reader. A menu so long that its unavailable items are in the way would reopen the first. Whether a status would have been spoken in time, and printing from an installed Safari, are open too.

## The colours an app ends with, two rulings

> **Ruled 28 December 2026.** Both as recommended, from [the theme contract](./specs/006-next-key/theme.md); the options and their prices are in [the study](./specs/006-next-key/decisions.md#two-about-the-theme). Built the same day, as [task 0.4](./specs/006-next-key/tasks.md#04-the-colours-an-app-ends-with), and not released yet.

- **An app's own colour that breaks a pair stops the build,** which names the scheme, the two roles, the app's file, the ratio and what is owed. The colours are measured as they end up, after the app's files, on a supplied resolver too. The build never changes a colour the app wrote. Until now only the generated theme was measured. The price is that an app that builds today may stop at its next upgrade. What an app writes in its own CSS is still measured by nobody.
- **A pale brand's tint goes one step darker in dark,** from 900 to 950, when the quieter words on it would fall short, and the build says so. No other brand changes. The alternative was to refuse every brand pinned very pale.
- **What would reopen them.** An app that must keep a colour below the ratio and cannot set it in its own CSS.

## The recipes, five rulings

> **Ruled 1 January 2027.** All as recommended, from [the plan](./specs/007-recipes/plan.md#five-choices). Written the same day, all 33 files.

- **The recipes live in `docs/recipes/`, written fresh.** The study in `specs/006-next-key/` stays as the archive, since 45 of its checks open the old pages.
- **They are for somebody who has never installed insufferable.** The kit is named only in the last lines of a page. A part “With the kit” on each would have served our own apps better, and everybody else worse.
- **Their code samples are under 0BSD,** which asks for no notice. The words, and everything else, stay under MIT.
- **A website comes later,** as its own piece of work.
- **They do not ship to npm.** The element pages that do ship link to them on Codeberg.
- **What would reopen them.** An app that reads the recipes from `node_modules`, or a page that cannot be written without the kit.
- **What came with them, not ruled on its own.** Every element's page now says at its top when not to use the element, and a test holds it: [the standard](./specs.md#the-standard-a-page-and-a-document). People reach those pages by a name they know, which is often the wrong one.

## Where the kit left its own advice, four mends

> **Ruled 1 January 2027,** before Phase 5, from [the list the recipes left](./specs/007-recipes/notes/close-handover.md#where-the-kit-left-its-own-advice). Built the same day, and not released yet. They amend [the conflict notice](#the-conflict-notice-and-the-studio-benchmark).

- **A conflict in a property row is two radio buttons in a note,** in place of two buttons in an alert. An alert is for bad news about the person's own press, and this is somebody else's. And a button threw the other value away: now the two answers stay until the app saves, either can be taken back, and “yours” follows what is typed in the field. The price is that the notice no longer goes with the answer: an app that writes each change at once takes it away when it next draws the rows.
- **Why an answer does not close it.** The arrow keys choose as they move between radio buttons, so a notice that left at the first answer could not be read through from the keyboard. Leaving when the person moves on was considered: what stands below would shift between the press and the release, and the press would be lost.
- **`--accept` and `--dismiss` stay,** for a notice whose answers are things to do. No element's page writes them now. An app that never does would reopen whether they belong in the vocabulary.
- **A value that is only read is a `dl.property`,** a name and its value, as the recipe writes it. An `output` is a result, and stays for one.
- **A menu's button says `aria-haspopup="menu"`.** The study had left it until somebody heard it in a screen reader; nobody has yet, and the W3C's pattern asks for it. The element writes it, since without script there is no menu to promise. An author's own value stays.
- **The avatars' list has `role="list"`,** for Safari. The list of chips, which has no bullets either, leaves the role to the app, as [its page says](./src/components/chips.md).
- **Not checked.** A screen reader on any of the four.

## Ultramarine in use, ten rulings

> **Ruled 1 January 2027.** All ten as recommended, from [the comparisons](./specs/008-ultramarine-in-use/comparisons/README.md), which hold the pictures, the measures and what each costs. Built the same day, and not released yet.

- **In a narrow tree the code gives way before the name.** A row is found by its name. The kind keeps its capitals, since in small letters it ran into the name wherever the two are one colour. This amends the rule that the tag and the code keep their room.
- **A count in running text brings its own room,** and keeps the colour around it. A grey count in a pane's heading alone was refused: two headings on one page would have differed.
- **A select's arrow is the kit's chevron,** where the browser lets it be drawn.
- **A solid button held down goes one step past the pointer's ink,** to a new role, `inkDeep`. This amends [the active state](#the-active-state), by which it went back to the ink: with a mouse that read as a step, and under a finger nothing changed. Resting on the pointer's ink was the other choice, and then a mouse would show nothing.
- **A plain `<fieldset>` is the kit's to draw.** With only radio buttons or checkboxes in it, it is a question and has no box; with fields, a hairline. Without the hairline a group of fields looked like a stray label over its first field. One with a class is left to whoever gave it the class.
- **A word of twelve letters or more may break** in a heading and in a row's name. Breaking anywhere was refused: it crushed the names in a wide table. So were shorter words, which would have fitted on the next line.
- **An inspector has a least width of its own,** in place of rows that fold under it. It was shown as 304 px. It is built as the sum of what it holds, which comes to 307, since no step of the ladder is 304 and the nearest, 322, is the width at rest.
- **A pane's head stays, with no line under it,** as a dialog's does. In a low window it scrolls, by the dialog's own rule. What the keyboard reaches is kept clear of a head of three lines. With a head of one line a list moves on two rows sooner than it must, which is the price of a rule without a script.
- **Under a brand near red the ring may go in the ink.** It is advice in the guide, and not a default. The second page of the stranger, in a wine red, rested on it, and showed that a plain note needs the same: the guide now makes it grey.
- **A stand-in holds the lines while the house font is on its way.** Built after a fault the trial had not shown: Arial also claimed the Arabic, and Chromium drew it empty. So it did with signs such as ₪, and with a č whose accent is written apart. The cause was a second Arial in the Mac's own fonts folder, cut down to go in some document, which has those letters without ink, and others may have one too. So the stand-in is Helvetica, Arial's twin in width, and Arial only where there is none; it has only Latin letters and signs that both house fonts hold; and plain Arial, which was to follow it in the list for Firefox, is not there.
- **Refused again: a focused table row in the full accent,** [as pictured](./specs/008-ultramarine-in-use/comparisons/refused-table-row.png). The checkbox and the focus ring vanish on it.
- **The ink has a fourth role to set.** An app with an ink of its own and no `inkDeep` gets the house's grey under a held button, which can be hard to read on a light ink. None of Egildo's apps sets its ink. The changelog and the guide say it.
- **Dialogs on a phone,** ruled on 2 January 2027: mended before the release. Both of the stranger's pages had asked for it. The sides take `space.4`, a card's room, in place of `space.5`: `space.3` was tried and crowds the corners. The sideways scroll had one cause, a column that grew to its widest thing, so a button that would not wrap took the title and the fields with it. The column now grows no wider than the dialog, and words and buttons break where the kit lays them out and nowhere else, which keeps the ruling that a button in an app's own row does not break, and that a name in a wide table is not crushed. The room above and below stays as it was, since what the keyboard reaches is kept clear by it.
- **Not checked.** A real phone, a finger, a printer, Windows, and any screen reader. WebKit is the build Playwright brings, not an installed Safari.
- **What would reopen them.** An app whose fieldsets were drawn on purpose without a class, or an inspector that must be narrower than its rows.
