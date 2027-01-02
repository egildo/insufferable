# insufferable — Specifications

> **Audience:** developers and AI coding agents changing the design system. The method, for an app and its own elements, is [manual.md](./manual.md); the config, key by key, is [guide.md](./guide.md); the history, the rulings and the open questions are in [decisions.md](./decisions.md).

---

## Purpose

insufferable is a lean design system of UI elements, used in Egildo's own tools. It is obsessed with the platform and the W3C: where a standard or a native feature exists, it uses that and nothing else.

It ships elements, never a store. An app manages its state however it wants. What insufferable removes is the need for a framework.

Every element it ships is named under [Elements](#elements) and described in its own document, a file beside its code.

## Principles

1. **Tokens are W3C design tokens.** They are written in the [Format](https://www.w3.org/community/reports/design-tokens/CG-FINAL-format-20251028/) and the [Resolver](https://www.w3.org/community/reports/design-tokens/CG-FINAL-resolver-20251028/), and read and resolved by `@toghen/lib`.
2. **The stylesheet is written with `@toghen/postcss`.** The tokens become custom properties, cascade layers and mixins at build time.
3. **The selectors are the states themselves.** A state is styled by the ARIA attribute that means it, or by the native pseudo-class where the element is native: `:checked` on a checkbox, `[aria-selected='true']` on a tab. Never a class: a class says what kind of thing an element is, not what state it is in. One attribute is both the meaning and the look.
4. **A native element first.** A custom element only where script is needed, and then it wraps native markup that already works without script. This is the pattern known as HTML Web Components. The calendar is the exception: the month it draws needs the script, so a date in a form is `input type="date"`, with the calendar beside it.
5. **A native element is styled by its element name,** in the components layer: `details`, not a class on it. The page's HTML stays bare, and an app's own unlayered rules win over the layer. A custom element is styled by its own name, as `insufferable-tabs`.
6. **A variant is a class.** HTML asks a class to say what the content is, and keeps `data-*` for data no other attribute fits; a kind of button is what `class` is for, and CSS has its own syntax for it. A variant has no ARIA meaning, so it does not borrow one. The stylesheet pairs each class with its element, as `button.solid`, so an app's class of the same name elsewhere is left alone, and `data-*` stays the app's.
7. **ARIA is written as attributes.** ARIA set through `ElementInternals` creates no attribute, so no selector could read it.
8. **Light DOM, of the tree the app lives in.** The elements attach no shadow root. They live in the app's tree: the document, or one shadow root the app gives itself, with the stylesheet adopted there once. `commandfor`, `aria-controls` and `interestfor` find their target by id in that tree, so a control and what it names share it, and the cascade reaches every element in it. An element finds its tree with `getRootNode()`, never `document`.
9. **The elements are written in TypeScript,** with no framework.
10. **The FigCraft datasheets are built with the design system,** from the same tokens and components, as `sibardoc-prototype` builds its library: a library of the tokens and the elements first, then a datasheet per element in the library's own look, its prose the element's own document, a file beside its code. Each element has a component file beside it (`*.component.kdl`, Toghen's format), and `pnpm figcraft` syncs them with the tokens into `figcraft/insufferable.figcraft` through `@toghen/figma`, with no app open. The datasheets are not built yet: see [the ruling](./decisions.md#the-figcraft-datasheets), and [the one that moved the document](./decisions.md#an-elements-document-beside-its-code).
11. **The references are the specifications, MDN and the APG.** An element's markup, roles and keyboard follow the WHATWG and W3C specifications (HTML, CSS, WAI-ARIA, the design token format), [MDN](https://developer.mozilla.org/) for how the platform behaves today, and the [WAI-ARIA Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/) for a widget's pattern. A design system's own habit is prior art, never the reference.

## The element contract

> Attributes in, commands out. The element applies its own default unless the app cancels it.

Every element follows it.

- **In: attributes.** The app sets states as ARIA attributes and variants as classes. The element reads them; it keeps no state of its own beyond what the attributes say.
- **Out: commands,** through the [Invoker Commands API](https://developer.mozilla.org/en-US/docs/Web/API/Invoker_Commands_API). A control names its target with `commandfor` and its intent with `command`. An insufferable command starts with `--`, as the platform requires of a custom command.
- **The default.** The element listens for `command` on itself. If the event is not cancelled, it applies its default: a tabs element sets `aria-selected` on the tab chosen. A page with no state management works.
- **Controlled.** An app that owns the state cancels the event and writes the attributes itself.
- **The one exception: a value.** A command carries only its name and its source, so it cannot say how much. The splitter, whose state is a number, and the combobox, whose state is text, speak as the platform's own range and text inputs do: `input` while the value moves, `change` once it settles, the value in `.value`. An app that owns the splitter's value writes `aria-valuenow`, and the element follows.

The `command` event does not bubble, but it passes through the capture phase. One listener at the root of the app's tree, the document or the shadow root the app lives in, hears every command before the element does:

```js
document.addEventListener('command', (event) => {
  event.preventDefault();                                 // the app owns this state
  state = update(state, event.command, event.source);
  render(state);                                          // writes the ARIA attributes
}, { capture: true });
```

`event.source` is the control that sent the command. Its `value` carries the payload.

### What the platform keeps

State the platform already holds stays with the platform: whether a popover or a dialog is open, focus, the text being typed into a field. Built-in commands such as `show-modal` and `toggle-popover` go straight to their element. An app that wants to know reads the platform's own events, such as `toggle` and `close`.

**The oldest browser** is the first that has the `command` and `commandfor` attributes, which our own markup needs. A newer refinement may be used where an older browser loses only the refinement.

### The standard: a page and a document

Every element is shown by a page and told by a document, both written to one standard, so that a reader who knows one element knows where to look in every other. The button is the model: [its page](./dev/button.html) and [its document](./src/components/button.md).

#### A page

An element's page is `dev/<element>.html`, named as its stylesheet. It links the stylesheet, the frame's two files and the icon's script, and holds nothing but its sections:

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>insufferable · button</title>
<link rel="stylesheet" href="../dist/insufferable.css">
<link rel="stylesheet" href="page.css">
<script type="module" src="../dist/components/icon.js"></script>
<script type="module" src="page.js"></script>

<section id="anatomy">…</section>
<section id="variants">…</section>
<section id="states">…</section>
<section id="long-text">…</section>
<section id="rtl">…</section>
<section id="composition">…</section>
<section id="events">…</section>
```

- **Eight sections, in this order:** anatomy, variants, states, long text, right to left, composition, events, and the markup. The page writes the first seven. The frame draws the eighth, under every element marked `data-sample`, from the page's own file, so the markup shown is never a copy that drifts, and never holds what a script wrote. A section with nothing to show says so in one sentence.
- **The anatomy** shows the element once, its parts named, then twice more, in a box of class `light` and a box of class `dark`, so the two schemes are seen side by side whatever the page's own.
- **The variants** show one of each class the element reads.
- **The states** are a table: the variants down, the attribute states across, each cell the element as an app writes it. No class, attribute or rule imitates hover, press or focus; those are the reader's to try.
- **The long text** is a label three times the usual length, and the element in a narrow box.
- **Right to left** is the element in a box with `dir="rtl"`, its text in a right-to-left script.
- **The composition** is the element among the neighbours it is used with.
- **The events** are the controls whose events the log shows. The log is the frame's: a page calls `log(text)`, which the frame exports, and writes no log of its own.
- **No colour by hand.** A basic element's page holds no style element. Any other page on the frame may hold one for a layout of its own, and never a colour. A page holds no style attribute but for a layout that its section is about, as the skeleton's three widths, and writes no colour: no hex, no `rgb()`, no `color-mix()`, no named colour. What a page shows is what the stylesheet draws.
- **A state that only script reaches,** an open menu, is opened by the element's own command, as an app would open it.

#### What the frame gives

The frame is `dev/page.css` and `dev/page.js`, written once, so that a page is its sections and nothing else:

- the header: the page's title, a link to the index (but on the index itself), and three switches under the title, for the scheme (light, dark, or the system's), the direction, and the theme (the kit's own, or the themed one). It is marked `class="frame"`, and the frame's rules reach only it, so a page's own header and sections stay the kit's;
- a heading for each section, from its id, but for a section the page has named already, as a tab names its panel;
- a box under a state table wider than the page, which scrolls sideways and, while the table is wider, is a region named by the section's heading that takes focus, so that a keyboard scrolls it too;
- the event log;
- the markup under each sample, as the page's file has it;
- the classes a page may use: `row`, `stack`, `fill` with `stack` for a column whose items take its width, as a bar's must, `light`, `dark` and `narrow`. The space around a row or a column gives way to the kit's own rules, so a card or an empty state that holds one keeps its children's margins at nothing.

Without its script a page still shows its sections; it loses the header, the headings and the space they open between sections, the log and the markup.

#### A document

An element's document is a file beside its code, `src/components/<element>.md`, named as its stylesheet; where a heading of this specification names the element otherwise, the document keeps the heading's words. It is the element's one text: this specification keeps a line and a link under each heading of [Elements](#elements). Its headings, in this order, each present:

1. the element's name, as its first heading, then **what it is**, **when not** to use it and its **markup**, the smallest that works;
2. **Writes**: the attributes and properties the element sets;
3. **Reads**: the attributes, classes and tokens it reads;
4. **Sends**: its events and commands;
5. **Default**: what it does with nothing set;
6. **States**;
7. **Keyboard**;
8. **Focus**;
9. **Right to left**;
10. **Contrast**: the pairs it owes, by the roles' names;
11. **Without script**;
12. **Not built**.

Every element's document opens in one way, a basic element's or not, so that whoever arrives with the wrong element leaves with the right one: the name; one paragraph that says what it is; one that begins `**When not.**`, sixty words at most, and names what to write instead; the line that leads to its recipes, if it has any, by their address on Codeberg, since the package ships this document and not them; and then the first sample.

The eleven after the name are second-level headings. A heading with nothing under it says "None.", so that an absence is written and not forgotten. A figure with a unit follows the token it comes from, the value in brackets, as `size.control` (34 px): the token is the source, and the figure only saves the reader a lookup. The document links its page, and the page links back.

Nine tests hold the standard, in `test/standard.test.ts`, each failure naming the element and the file: every stylesheet has a page of its name and every basic element a document; every basic element's document has the twelve headings in order; no page on the frame holds a colour written by hand, and no basic element's page holds a style element; every figure in a document follows a token and agrees with it; every class variant of a basic element is a row of its page's state table; every basic element's page has the seven written sections in order; and what a reader copies works, in every page, in the example and in the samples of the documents: a button with a command has a `type`, a link that is off has no `href`, and in a page each of the eight attributes that name another element names one that is there; every token that a document names exists; and every element's document opens as written above. The list of the basic elements is one array in that test, the only list kept by hand.

## What it holds

```
insufferable/
├── tokens/                          the resolver document and its token files
│   ├── insufferable.resolver.json   one set, its sources in this order, then the theme modifier
│   ├── vocabulary.tokens.json       the states, and how CSS spells them
│   ├── palette.tokens.json          the palette, written by gosfuig from palette.config.json
│   ├── scales.tokens.json           the quanta, then space, border, radius, size, shadow
│   ├── type.tokens.json             the font primitives and the text styles
│   ├── theme.light.tokens.json      the colour roles, light: the theme's default context
│   ├── theme.dark.tokens.json       the colour roles, dark
│   └── page, link, divider, table, callout, tabs, disclosure, icon, button, field, listbox, choice, segmented, dialog, menu, toolbar, count, tag, chips, choices, properties, kbd, status, log, tree, shell, progress, spinner, meter, slider, breadcrumb, pagination, card, tooltip, toast, combobox, popover, avatar, skeleton, empty, drawer, calendar .tokens.json   one per element
├── src/
│   ├── index.css                    the layers, the mixins and the imports
│   ├── tokens.css                   the token layer
│   ├── commands.ts                  the command vocabulary
│   ├── keys.ts                      the keyboard rules, as pure functions
│   ├── icons.ts                     the shipped icons, by Tabler's names
│   ├── elements.ts                  the elements, by name, the rename under an app's prefix, and a free id
│   ├── dates.ts                     the calendar's arithmetic, as pure functions
│   ├── color.ts                     OKLCH to hex, contrast, and the pairs of roles the theme owes a ratio
│   ├── base.css                     the page's text, in the house fonts
│   ├── last.css                     what holds for every element: `hidden` hides, and one focus ring in forced colours
│   └── components/                  one stylesheet per element, a component file for FigCraft, and a module where it needs script
├── scripts/
│   ├── build.mjs                    the system's build: dist/insufferable.css, dist/fonts.css, dist/fonts/, and an app's layout
│   ├── icons.mjs                    the icon font, cut from SVG with unstroke and opentype.js
│   ├── config.mjs                   reads insufferable.config.json and composes an app's resolver
│   ├── theme.mjs                    generates an app's palette and roles under the contrast gate
│   ├── check.mjs                    refuses a token path under ins the system does not define
│   ├── init.mjs                     the starter: a config, an icons folder, a page
│   ├── cli.mjs                      insufferable build, insufferable init
│   └── figcraft.mjs                 syncs tokens and component files into figcraft/insufferable.figcraft
├── contracts/config.schema.json     the config's shape, as JSON Schema
├── examples/app/                    an app built from a config: prefix, theme, own icon, own tokens
├── dev/                             one demo page per element
└── test/
```

The shape follows `@toghen/ui`, written in TypeScript. `tsc` writes the modules and their types into `dist/`; the build script writes the stylesheet beside them, and, for an app, the whole layout beside its config.

## Tokens

Four layers in one group, `ins`. **Primitives** hold the literals: the ladder `ins.quanta`, the palette, and the font sizes `ins.font.size`. **Scales** cut their steps from them: `ins.space`, `ins.border`, `ins.radius`, `ins.size`, `ins.motion`, `ins.shadow`, and the font's families, weights, line heights and letter spacings. **Roles** say what a step is for: the colours under `ins.color`, the text styles `ins.typography`, and the focus ring `ins.ring`. **Elements** are one group each, keyed by CSS property, and every token of an element is an alias of a role or of a scale: none holds a literal and none reads a primitive.

A sub-element is a group nested in its element: `ins.dialog.header`, `ins.slider.thumb`, `ins.table.row`. A key is logical, `borderBlockEnd…` and never `borderBottom…`, and reads its own family: a padding reads a space, a corner a radius, an outline the ring. A stylesheet reads tokens of its own element only, and names no colour but `currentColor`, or `GrayText` for what is unavailable in forced colours, and no easing by keyword but `linear`. These are eleven rules, written in `specs/002-token-refinement/contracts/rules.md` and held by `test/rules.test.ts`, which names the token that breaks one.

A state is a part: a subgroup named after its value, such as `ins.tabs.tab.selected`. The vocabulary in the `com.toghen` extension of `ins` spells each value as the platform does:

| Axis | Value | Spelled as |
|---|---|---|
| `variant` | `solid`, `plain`, `danger` | `.solid`, `.plain`, `.danger` |
| `selection` | `selected`, `pressed`, `current` | `:is([aria-selected='true'], :checked)`, `[aria-pressed='true']`, `[aria-current='page']` |
| `disclosure` | `open` | `[open]` |
| `validity` | `invalid` | `:is(:user-invalid, [aria-invalid='true'])` |
| `pointer` | `hover`, `active` | `:hover`, `:active` |
| `focus` | `focus` | `:focus-visible` |
| `availability` | `disabled` | `:is(:disabled, [aria-disabled='true'])` |

A later axis wins over an earlier one, so a disabled tab stays grey under the pointer. Within an axis a later value wins where both match: a control held down is under the pointer too, and `active` comes after `hover`. A variant comes first, and its own states nest under it, as `ins.button.solid.hover`.

A group may spell a value its own way, in its own `com.toghen` extension: a label holding a checkbox is disabled when its input is, `:has(> input:is(:disabled, [aria-disabled='true']))`. An element may declare a variant of its own there too: the skeleton's `circle`, the drawer's `start`. It may declare an axis of its own: the tree and the list box declare `holder`, whose one value, `focused`, is the tree or the list holding focus, so that `selected.focused` is the full accent and `selected` alone the tint with a bar.

A nested group named a word of the vocabulary is read as a state, so a sub-element is never named one: the last page of a breadcrumb is `ins.breadcrumb.page`, not `current`. A state re-points keys its element has at rest, so each of its tokens has a twin there; a variant is another shape of the element and may add what the plain shape lacks.

### Quanta

Every dimension is cut from one ladder, `ins.quanta`, in two rows that interleave: Fibonacci, `ins.quanta.fi`, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377, 610, 987; and Lucas, `ins.quanta.lu`, 4, 7, 11, 18, 29, 47, 76, 123, 199, 322, 521. Both grow by the golden ratio, so any two steps two apart stand in proportion. The key is the number itself, in pixels at the browser's default size; the value is written in rem, so the reader's font size scales every dimension. Hairlines, `ins.border`, stay px. This is sibardoc's ladder.

A quantum is pure: it means nothing on screen until a role names it. A role in `ins.space`, `ins.radius`, `ins.size`, `ins.font.size` or `ins.shadow` refers to one; no element token does, and none holds a literal. A step is chosen for the proportion it keeps with its neighbours, and a near miss is moved to it: the side pane's rest width is 322, once 320.

| Role | Quantum | Role | Quantum |
|---|---|---|---|
| `space.1` · `2` · `3` · `4` · `5` | 5 · 8 · 13 · 21 · 34 | `size.control` | 34 |
| `radius.1` · `2` | 8 · 13 | `size.dock` | 55 |
| `size.track` | 29 | `size.measure.1` · `2` · `3` · `4` | 199 · 322 · 521 · 610 |
| `size.dot` | 8 | `size.sideMin` | 233 |
| `size.shellNarrow` · `shellPhone` | 987 · 610 | `size.box` | 1rem, the body's size |
| `size.icon` · `iconLarge` | 21 · 47 | `size.grip` | 5 |

A measure is a width a surface is read at, and one step serves many: a hint is `measure.1` wide at most; a toast, a drawer, a small dialog and a side pane at rest are `measure.2`; a dialog, a popover and a side pane at its widest are `measure.3`; a large dialog is `measure.4`. `space.0`, `border.0` and `radius.0` are nothing, written as steps so that an element says "none" by name.

The raised shadow is two layers, offsets 2 and 8 with blurs 5 and 21.

### Colours

The colours are in two tiers. **The palette**, `palette` in `tokens/palette.tokens.json`, is five families of twelve steps, `25` to `950`, written by [gosfuig](https://codeberg.org/Toghen/gosfuig) from `tokens/palette.config.json` with `pnpm palette`, in OKLCH with a hex fallback. It is never edited by hand: change the config and run the command. The grey is warm, chroma 0.005 at hue 80, a trace that turns white into paper and black into a deep umber, and its curve is tuned to land on the greys below; the blue, an ultramarine at hue 276, and the red are pinned at `600`, to `#403cc4` for the accent and to the danger; the green and the amber, for the statuses, are the generator's own.

**The roles**, `ins.color`, are what the elements read. They live in the `theme` modifier, one whole file per context: `tokens/theme.light.tokens.json`, the default, and `tokens/theme.dark.tokens.json`. Each role refers to a step in both:

| Role | Light | Dark | What it is |
|---|---|---|---|
| `ins.color.text.1` · `2` | `gray.950` · `600` | `gray.50` · `400` | Text, and quieter text: a note, a placeholder |
| `ins.color.text.disabled` | `gray.400` | `gray.600` | Disabled text. It owes no contrast: WCAG exempts an inactive control |
| `ins.color.surface` | `#fdfcfa`, paper | `gray.950` | The page, a field, a dialog |
| `ins.color.fill` | `gray.25` | `gray.900` | A control under the pointer, a disabled field |
| `ins.color.fillDeep` | `gray.100` | `gray.800` | A neutral control's ground while it is pressed: the fill, a step deeper |
| `ins.color.line` | `gray.100` | `gray.800` | A divider, a disabled edge |
| `ins.color.lineStrong` | `gray.500` | `gray.500` | A control's edge: at least 3:1 on the surface, as WCAG asks of a control's boundary |
| `ins.color.accent` · `accentStrong` · `accentDeep` | `blue.600` · `700` · `800` | `blue.200` · `100` · `50` | The accent, under the pointer, and pressed: what is selected, a toggle that is on, a link, the focus ring |
| `ins.color.accentTint` | `blue.25` | `blue.900` | A ground tinted with the accent: a callout |
| `ins.color.onAccent` | white | `gray.950` | Text on the accent |
| `ins.color.ink` · `inkStrong` · `inkDeep` | `gray.950` · `800` · `700` | `gray.50` · `200` · `300` | The main action's ground, under the pointer, and pressed: the solid button |
| `ins.color.onInk` | the paper | `gray.950` | Text on the ink |
| `ins.color.danger` | `red.600` | `red.300` | An invalid field |
| `ins.color.dangerTint` | `red.25` | `red.900` | A ground tinted with the danger: a callout that warns |
| `ins.color.desk` | `gray.50` | `#0f0e0d` | The ground an application's panes sit on |
| `ins.color.sunk` | `gray.50` | the desk | A ground below the surface it sits in: a track, a well. Text keeps 4.5:1 on it; the quieter text does not, and is not used there |
| `ins.color.pasteboard` | `gray.100` | the desk | The desk around paper, as the layout tools call it: what shows beside a page being made |
| `ins.color.okTint` | `green.25` | `green.900` | A ground tinted with the ok: a callout that tells of a thing done |
| `ins.color.warnTint` | `amber.25` | `amber.900` | A ground tinted with the warning: a callout to heed before going on |
| `ins.color.ok` · `warn` | `green.500` · `amber.500` | `green.300` · `amber.300` | A status in order, a status that needs a look: 4.5:1 on the page |
| `ins.color.raised` | `#fffefd` | `gray.900` | What sits above the page: a menu, a dialog |
| `ins.color.shadow` | black at 9% | clear | A raised surface's shadow: in dark the lighter ground sets it apart |
| `ins.color.shade` | black at 40% | black at 60% | What a modal dialog lays over the page |
| `ins.color.clear` | nothing | nothing | A colour that is not there |

Paper, white, the dark desk and nothing are written as values: none is a step of a family, and a reference cannot change a colour's opacity. In dark the accent is lighter and the text on it dark, so the accent also reads as text on the dark page. The accent does not fill the main action: that is the ink, the text colour turned into a ground, so a brand colours what is selected and not the solid button.

**The focus ring** is a role of its own, `ins.ring`: its colour, the accent; its width, `ins.border.2`; and three offsets, `inset` (−2px) for an element that fills its row, `edge` (0px) for a cell of a grid whose cells touch, the calendar's day, and `outset` (2px) for one that stands free. Every outline reads it, so an app changes the ring in one place. The selected option's ring and the chosen day's alone stay on a colour role, since each lies on the accent. The base layer gives the ring to whatever else takes the focus, a heading or a region sent there by a script, and paper leaves it out.

### Themes

The scheme is the element's `color-scheme`. The theme modifier is written with `light-dark()` (`lightDark` in the resolver, read by Toghen), so every role is one declaration holding both colours, and it takes the used scheme of the element it is read on. The page says `color-scheme: light dark`, so the system chooses with no script and no attribute; an app chooses by setting `color-scheme` to `light` or `dark` on the page or on any container, a subtree included. The platform draws its own controls, the select's list and the scrollbars in the same scheme. Only colours can take part, and the theme files hold nothing else; the raised shadow follows because it reads the shadow colour. A modifier needs two contexts: the W3C Resolver forbids one.

### Theming an app

An app themes insufferable with its own CSS after the stylesheet. The stylesheet's rules are in the layers `ins.tokens`, `ins.base`, `ins.components` and `ins.last`, and an unlayered rule beats every layered one, so an app's `:root` rule wins with no `!important` and no knowledge of the order; an app that lives in a shadow root writes the same rule on `:host`, in a stylesheet adopted after this one. It sets a role, and everything that reads the role follows, since every element's token refers to a role and never a literal.

```css
:root {
  --ins-color-accent: light-dark(#9a3d12, #f0a070);
  --ins-color-accent-strong: light-dark(#7c2f0b, #f5b88f);
  --ins-radius-1: 0;
}
```

`light-dark()` is the platform's way to give one colour for each scheme in one declaration; it reads the page's `color-scheme`, which the base sets to `light dark`. An app's own `light-dark()` colours follow `color-scheme` set on `:root` or on one container, as the stock roles do. The Theme switch on every page of `dev/` restyles the page this way: a terracotta accent in both schemes, with square corners, in ten lines of `dev/page.css`.

What an app may set: any role under `ins.color`, `ins.radius`, `ins.space`, `ins.size` and `ins.font`, by its custom property. What it should set together: a role and its companions (the accent with its strong, deep, tint and the text on it), since the system names them apart so that each pair can be measured. This route does not measure for the app, and it does not regenerate a palette: a brand colour is chosen by hand, and its contrast checked by hand. A derived theme, from a hue and a warmth, with the contrast gate, is the config's `theme`, below.

#### Building an app's own stylesheet

The deeper route: the app rebuilds the stylesheet from its own tokens. It writes one file, `insufferable.config.json`, and runs `insufferable build`; `insufferable init` writes a starter, with a folder for icons and a page to look at.

```json
{
  "prefix": "quince",
  "icons": ["check", "chevron-down", "quince-mark", "search", "settings", "x"],
  "theme": {
    "brand": { "hue": 38, "lock": "#9a3d12" },
    "neutral": { "hue": 80, "chroma": 0.005 },
    "fonts": { "serif": "Georgia" }
  },
  "tokens": ["shape.tokens.json"]
}
```

The config holds the app's choices and nothing of the system's: no path inside the package, no file of ours by name, no modifier. It has eight keys, `prefix`, `icons`, `theme`, `tokens`, `light`, `dark`, `resolver` and `out`, and every path in it is read from its own folder. The package ships its shape as a JSON Schema, `contracts/config.schema.json`. A config that names nothing builds the system's own look in the app's folder. `examples/app` is the example: the demo page, square, with a terracotta accent and Georgia for the headings, from this config and one small token file. The ruling is [in the archive](./decisions.md#an-apps-wiring-from-one-config).

**The generated resolver.** From the config the build composes a plain W3C Resolver document and writes it as `insufferable.resolver.json` beside the stylesheet, its description saying that the build wrote it. The composing is ours because the standard leaves it to us. An overlay may borrow a base's named sets and modifiers, but it cannot add a source inside a borrowed modifier's context, so an app that changes one role in one scheme would have to redeclare the whole theme modifier: the paths into `node_modules`, both contexts, Toghen's `lightDark`. The standard's `$extends` is not yet read by `@toghen/lib`. An extension of Toghen's own would leave the standard, and composing in memory would leave the FigCraft sync and the other Toghen tools nothing to read. A document on disk is read by all of them as it stands. When `$extends` lands the document may shrink, and the config stays as it is.

**The order.** The document's resolution order is the system's base set, a set of the app's called `app`, then the theme modifier. The `app` set lists the generated theme's palette and fonts, the app's token files, and the icon font's name, so the app's values win over the base set. A colour role is not among them: the theme modifier comes after, so a role is changed in `light` or `dark`, and one in a token file changes nothing. A later source in the base set would win as well, but `@toghen/lib` reports each such pair as a collision; a set of its own is Toghen's overlay pattern and reports nothing. A modifier's context has no such split, so each context lists in order the system's theme file, the generated theme's and the app's partial files, named by `light` and `dark`. A partial file names only the roles it changes, so an app need not restate the rest. An app may change anything a role names: the radii, the ladder, the fonts, the palette.

The document keeps the name `insufferable`. The stylesheet refers to every token, and its two directives, by that name, and the build stops with a message when a resolver has another. The component files for FigCraft refer to tokens by the same names, so an app overrides tokens and does not rename them.

**The checks.** A mistake stops the build, and the message names it. A typo in an override would otherwise become a custom property nothing reads, and a page that looks wrong without a word. The config is read first, and a mistake in it stops the build before anything is written: an unknown key, with the keys accepted; a value of the wrong type; a prefix that cannot start a custom element name or an icon name that cannot be a ligature, with the rule; a file that is not there, by its resolved path; an icon that is neither Tabler's nor the app's, by its name; an app's drawing off the 24px grid, by its file; a `resolver` beside any key but `out`; an `out` that is the system's own `dist`. The theme's gate comes next, below. Once the tokens are read, and before the stylesheet is written, every path an app's file defines under `ins` must also be defined by a system file, or the build stops naming the path and the file. The group is the system's to name: a path outside `ins` is the app's own, and comes out as a custom property.

**The layout.** Every app gets one layout, beside the config or in `out`: `insufferable.resolver.json`, `insufferable.css`, `fonts.css` (the faces alone, for an app that lives in a shadow root and declares them in its document), `fonts/`, every element's script and types under `components/`, the helpers' scripts and types, and `icons.js` holding the icons the app ships. A page once imported from the package until it chose a prefix or its own icons, and from beside the stylesheet afterwards; one place, always, is what makes the wiring plain. `theme/` stays beside the config, wherever `out` points. Only the system's own build writes `dist/`.

**The prefix.** An app chooses the prefix of the elements with `prefix`. The build then writes `quince-tabs` for `insufferable-tabs`, in the stylesheet and in the element scripts. The rename is made from the list in `src/elements.ts`, and touches only a whole element name: not `--ins-icon-button`, nor the ids the elements generate. A prefix is lower case letters and digits starting with a letter, so that `prefix-name` is a valid custom element name. Custom properties, the token group, commands and classes keep their names; the prefix is for elements.

**The icon font's name** is `<prefix>-icons`, the system's being `insufferable-icons`: the face, the files and the token `ins.font.family.icon`. A design tool draws whichever installed font answers to the name, and with Tabler's stock font on this Mac, under the family `tabler-icons`, a FigCraft layer in ours drew the word and not the icon; two apps built by the system would clash the same way. The generated resolver sets the token in the `app` set, so FigCraft reads the same name as the stylesheet. The build writes the font twice, as woff2 for a browser and as TTF for macOS and the design tools to install.

**An app's own resolver** is the way out, when the config cannot say what is needed: `{ "resolver": "my.resolver.json" }`, with nothing beside it but `out`. The build reads that document as it is, composes nothing and generates no theme. The document keeps the name, carries the prefix and the icons in `$extensions["dev.insufferable"]` as the system's own does, and sets `ins.font.family.icon` to `<prefix>-icons` itself, since a token that disagrees with the prefix stops the build. The check on token paths holds here too.

#### Generating a theme

An app need not write its palette and roles. The config's `theme` key generates them:

```json
{ "brand": { "hue": 38, "lock": "#9a3d12" }, "neutral": { "hue": 80, "chroma": 0.005 }, "fonts": { "serif": "Georgia" } }
```

The brand is a hue, and optionally a colour pinned to the `600` step, as the system pins its own blue. The neutral is the hue and chroma of the grey. The fonts are family names, each with the system's fallbacks after it; the app loads the faces. On every build, four files are written into `theme/` beside the config, which the generated resolver lists: `palette.tokens.json`, `fonts.tokens.json`, and `light.tokens.json` and `dark.tokens.json`, the partial role files. Generating is deterministic and takes well under a second, so there is no cache to go stale.

The palette is gosfuig's: the system's own families with the neutral changed and a `brand` family in place of the blue. The roles are not a second table. They are the system's own theme files with every reference to the blue pointed at the brand, so a change to the system's roles reaches every generated theme. Four roles are written values tied to the neutral, and are computed from it in OKLCH: the paper, the raised surface and the text on the ink in light, and the desk in dark.

**The gate.** The generator measures the pairs of roles listed in `src/color.ts`, in both themes: text on surface, raised and fill; the edge of a control, 3:1; the accent on surface, fill and its tint; the text on the accent; the quieter text on that tint; the ink, and the text on it, under the pointer too; danger, ok and warn. The list also holds the ratio each owes, and an element's document names the pairs it does not hold. A brand role that falls short moves along the ramp, darker in light and lighter in dark, a step at a time, and the generator says how far; a theme that cannot hold is refused, with every pair named, nothing is written, and the build stops. A pale brand's tint is too light in dark for the quieter words on it, and goes one step darker. The stock system passes unmoved. The build then measures the same pairs once more on the colours the app ends with, after its own files, or on a resolver of its own, in light and in dark. There it moves nothing, since a colour the app wrote is the app's word: a pair that falls short stops the build before the stylesheet, with the context, both roles, the files that set them, the ratio and what is owed.

### Typography

A text style is a W3C `typography` token: font family, size, weight, letter spacing and line height, each referring to a primitive under `ins.font`. A component reads a style whole, under the key `font`, and the build writes it as the `font` shorthand and `letter-spacing` (the plugin's `typography: 'font'`).

| Style | Family | Size | Weight | Line height | Read by |
|---|---|---|---|---|---|
| `ins.typography.body` | Archivo | 1rem | 400 | 1.5 | the page (`body`, or a shadow root's host; the root keeps the reader's rem) |
| `ins.typography.label` | Archivo | 13 | 500 | 1.2 | a tab, a summary, a button, a field's label |
| `ins.typography.small` | Archivo | 13 | 400 | 1.5 | small print and a caption (`small`, `figcaption`) |
| `ins.typography.caps` | Archivo | 11 | 600 | 1.5 | a tag and a group's heading, in capitals, tracked 0.5px |
| `ins.typography.caption` | Archivo | 11 | 500 | 1.2 | a word under an icon: a dock button |
| `ins.typography.code` | Geist Mono | 13 | 400 | 1.5 | text in the monospace face that stands alone: a log's time, a property's name |
| `ins.typography.heading` | Archivo | 21 | 600 | 1.2 | a heading within a section (`h3`) |
| `ins.typography.title` | IBM Plex Serif | 29 | 500 | 1.2 | a section's heading (`h2`), a dialog's title |
| `ins.typography.display` | IBM Plex Serif | 47 | 500 | 1.2 | the top heading (`h1`) |
| `ins.typography.icon` | insufferable-icons | 21 | 400 | 1 | an icon |

The sizes are quanta, in pixels at the default size: `ins.font.size.xs` to `xxl` are 11, 13, 16, 18, 21 and 29, and `display` is 47. Body keeps 1rem, which is on no ladder: it is the browser's own ground, and the user's setting. The smallest is for a tag and a word under an icon; 18 is for a lead and is read by no style yet. `h4` to `h6` take no style of their own: the body style in bold (600). Code in running text takes `ins.font.family.mono`, Geist Mono, and keeps the size and the weight of the text around it: a W3C dimension cannot say "the size around it", so `code` has a family and no style. Text in the monospace face that stands alone takes `ins.typography.code`, the same face at 13.

The three faces have three jobs. Archivo is the application's: its headings, labels and controls, and the figures of amounts, which take its tabular figures (`font-variant-numeric: tabular-nums`) before any change of family. IBM Plex Serif is for what an author titles: a document's display and title, never a pane's heading. Geist Mono is for characters that must be exact: selectors, paths, key names and values. Code inside a label or a pane's head stays under the words it serves: it reads the code style, in the second grey, and never the size of the page around it (`ins.pane.head.path`, `ins.tree.code`).

### The house fonts

Three fonts, installed from npm as Fontsource packages (OFL). Archivo and Geist Mono are variable and ship with every weight they have, so code inside bold text or a heading takes a true face of that weight. IBM Plex Serif is static, a file per weight, and ships only the weight its text styles set, so no face is shipped that nothing reads:

| Family | Token | Ships | Falls back to |
|---|---|---|---|
| Archivo | `ins.font.family.sans` | weight 100–900, width 62–125% | its stand-in, `system-ui`, `sans-serif` |
| IBM Plex Serif | `ins.font.family.serif` | weight 500, for the display and the title | its stand-in, `ui-serif`, `serif` |
| Geist Mono | `ins.font.family.mono` | weight 100–900, for code | `ui-monospace`, `monospace` |

Each ships in normal and italic, split by character set, each its own file under a `unicode-range`: a page downloads only the sets its text uses. Archivo has three (Latin, Latin Extended, Vietnamese); the serif and the monospace add Cyrillic and Cyrillic Extended, and the monospace a set of symbols. The build copies Fontsource's own face rules into the stylesheet, renamed to the families' own names and without the woff fallback no browser the kit serves needs, and the woff2 files into `dist/fonts/`. A text style that sets the serif at another weight gets a face the browser synthesises until the build ships that weight.

**A stand-in while the font is on its way.** A page is written at once in another font, and its lines move when the house font lands. So the build writes two more faces, with no file: Helvetica, or Arial where there is none, at 98 per cent for Archivo, and Georgia at 107 for the serif, whose lines come out about as long. They hold only Latin letters and common signs that both house fonts have; whatever else goes to the system's font, as ever. Firefox passes over them while it waits. An app with fonts of its own names its own list, and the stand-ins are not in it.

The base layer sets, by element name:

- **The page** in the body style, the text colour and the surface (`ins.page`), in either colour scheme.
- **Every heading** with 24px above it and 8px below, in the body style in bold (`ins.heading`); `h1`, `h2` and `h3` then take the display, title and heading styles (`ins.heading.h1` to `h3`). In a heading a word wider than its line breaks rather than push the page wider than a phone. From twelve letters it takes a hyphen, where the page says its `lang` and the browser knows that language; Chromium and Firefox give none to an English word with a capital. In a table row's name only the hyphen breaks it, since a column is never narrower than its longest whole word. Code, a key and an address in a `mailto:` link take no hyphen; an address written as plain words may.
- **Small print and a caption** in the small style (`ins.small`), and **code, `samp` and `pre`** in the monospace (`ins.code`); a long line in a `pre` folds, and on paper a `mark` keeps its ground, as does every control whose state only a ground tells: a solid button, a pressed toggle, what is chosen in light words, a switch, a slider, a meter and a progress bar. A key, `kbd`, is not code: it is a keycap, drawn by its own stylesheet, [`src/components/kbd.css`](./src/components/kbd.css), and told in [its document](./src/components/kbd.md).

Everything else inherits, and keeps the browser's own margins: paragraphs, lists, quotes. The base sets no line length; that is the page's. The type page in `dev/` shows the styles, both families across their axes, and an article that uses them all.

## Elements

### Tabs

`<insufferable-tabs>` holding `<button>`s, each naming its panel with `aria-controls`. Its document is [`src/components/tabs.md`](./src/components/tabs.md).

### Icon

`<insufferable-icon>` naming a [Tabler icon](https://tabler.io/icons) in its `name` attribute. Its document is [`src/components/icon.md`](./src/components/icon.md).

### The shipped icons

`src/icons.ts` lists the icons insufferable ships, by name. They are listed in [the icon's document](./src/components/icon.md#the-shipped-icons).

### Disclosure

The native `<details>` and its `<summary>`. Its document is [`src/components/disclosure.md`](./src/components/disclosure.md).

### Link

The native `<a>` with an `href`, which `:any-link` matches. Its document is [`src/components/link.md`](./src/components/link.md).

### Divider

The native `<hr>`, a thematic break: a line across in the line colour, `ins.space.4` above and below. Its document is [`src/components/divider.md`](./src/components/divider.md).

### Table

The native `<table>`, its cells and its caption, by element name. Its document is [`src/components/table.md`](./src/components/table.md).

### Callout

A note set apart from the text around it, styled by its role. Its document is [`src/components/callout.md`](./src/components/callout.md).

### Button

The native `<button>`. Its document is [`src/components/button.md`](./src/components/button.md).

### Field

The native `<input>` that takes text, `<textarea>` and `<select>`, each named by a `<label>`. Its document is [`src/components/field.md`](./src/components/field.md).

### Listbox

The native `<select>` drawn as a list: `size` above 1, or `multiple`. Its document is [`src/components/listbox.md`](./src/components/listbox.md).

### Checkbox, radio, switch

The native `<input type="checkbox">` and `<input type="radio">`, drawn by the platform in the accent (`accent-color`), and the switch: a checkbox with `role="switch"`. Its document is [`src/components/choice.md`](./src/components/choice.md).

### Segmented control

A native radio group drawn as joined segments: `<fieldset class="segmented">` holding `<label>`s, each holding its `<input type="radio">`. Its document is [`src/components/segmented.md`](./src/components/segmented.md).

### Dialog

The native `<dialog>`, with a header, a body and a footer. Its document is [`src/components/dialog.md`](./src/components/dialog.md).

### Menu

`<insufferable-menu popover>` holding `<button>`s, opened by a button whose `commandfor` names it and whose `command` is the platform's `toggle-popover`. Its document is [`src/components/menu.md`](./src/components/menu.md).

### Toolbar

`<insufferable-toolbar>` holding `<button>`s: a row of controls with one tab stop. Its document is [`src/components/toolbar.md`](./src/components/toolbar.md).

### Count

A number after a name: `<data value="26">26</data>` inside a `button`, a tab, a `summary`, a `label`, a `legend`, a heading in a `header` or a tree row's name. Its document is [`src/components/count.md`](./src/components/count.md).

### Tag

A kind or a status beside a name: `<small class="tag">`. Its document is [`src/components/tag.md`](./src/components/tag.md).

### Chips

A list of removable values: `<ul class="chips">`, each item its text and a button that removes it. Its document is [`src/components/chips.md`](./src/components/chips.md).

### Choice rows

A group of radio buttons or of checkboxes drawn as rows: `<fieldset class="choices">` holding `<label>`s, each its `<input>`, a title in a `<span>`, what the choice reaches in a `<small>`, and a count. Its document is [`src/components/choices.md`](./src/components/choices.md).

### Property rows

An inspector: `<fieldset class="properties">` holding a `<legend>`, `div.property` rows, and a `dl.property` for values that are only read. Its document is [`src/components/properties.md`](./src/components/properties.md).

### Status

A status: `<small class="status ok">Synced</small>`, with `ok`, `warn`, `danger`, `off` or `new`. Its document is [`src/components/status.md`](./src/components/status.md).

### Kbd

A key of the keyboard, drawn as a keycap: `<kbd>`, and a chord as a `<kbd>` that holds one per key. Its document is [`src/components/kbd.md`](./src/components/kbd.md).

### Log

The lines of something that happened, in order: `<ol class="log">`, each line a `<time datetime>`, a status if it has one, and what happened, in the small style. Its document is [`src/components/log.md`](./src/components/log.md).

### Tree

A hierarchical list whose nodes open and close: `<insufferable-tree>` holding a `<ul>`, each `<li>` its row in a `<span>` and, for a parent node, its children in a `<ul>`. Its document is [`src/components/tree.md`](./src/components/tree.md).

### Shell

An application on a desk: `<insufferable-shell>` holding, in a row, a dock, the side panes, the main pane, the side panes and a dock. Its document is [`src/components/shell.md`](./src/components/shell.md).

### Splitter

The line between two panes that changes their sizes: `<insufferable-splitter>` between them, `aria-controls` naming the primary pane, the one it sizes. Its document is [`src/components/splitter.md`](./src/components/splitter.md).

### Progress, spinner, meter

The native `<progress>`, `<progress class="spinner">` and `<meter>`, each drawn by the stylesheet, none needing script. Their documents are [the progress bar's](./src/components/progress.md), [the spinner's](./src/components/spinner.md) and [the meter's](./src/components/meter.md).

### Slider

The native `<input type="range">`: a track (`ins.slider.track`) and a round thumb (`ins.slider.thumb`) in the accent. Its document is [`src/components/slider.md`](./src/components/slider.md).

### Breadcrumb

A trail of where the page sits: `<nav aria-label="Breadcrumb">` holding an `<ol class="breadcrumb">`, as the WAI-ARIA Authoring Practices describe it (https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/). Its document is [`src/components/breadcrumb.md`](./src/components/breadcrumb.md).

### Pagination

Pages of a list: `<nav aria-label="Pagination">` holding a `<ul class="pagination">`, an item for each page. Its document is [`src/components/pagination.md`](./src/components/pagination.md).

### Card

A surface that holds its own content: `<section class="card">`, `<article class="card">`, or a `<div>`. Its document is [`src/components/card.md`](./src/components/card.md).

### Tooltip

A short hint beside the control that explains it: `<insufferable-tooltip popover="hint">`, named by `interestfor` on the control. Its document is [`src/components/tooltip.md`](./src/components/tooltip.md).

### Toast

A short word that something was done, for a press that is out of view or gone: a region, `<div class="toasts" role="status">`, and its items, `<div class="toast">`. Its document is [`src/components/toast.md`](./src/components/toast.md).

### Combobox

A text field with suggestions under it, for a value the person may also write themselves: `<insufferable-combobox>` holding an `<input>` that names a `<datalist>`. Its document is [`src/components/combobox.md`](./src/components/combobox.md).

### Popover

The native `popover` attribute on a `<div>` or a `<section>`: a panel of any content, under the button that opens it. Its document is [`src/components/popover.md`](./src/components/popover.md).

### Avatar

A person or a thing, as a picture or as its initials: `<img class="avatar">`, or `<span class="avatar" role="img" aria-label="Paola Esempio">PE</span>`. Its document is [`src/components/avatar.md`](./src/components/avatar.md).

### Skeleton

What stands where content will be while it loads: `<div class="skeleton" aria-hidden="true">`. Its document is [`src/components/skeleton.md`](./src/components/skeleton.md).

### Empty state

A place that has nothing in it yet: `<section class="empty">`, or a `<div class="empty">`. Its document is [`src/components/empty.md`](./src/components/empty.md).

### Drawer

The native `<dialog class="drawer">`, pinned to the end edge of the window and as tall as it. Its document is [`src/components/drawer.md`](./src/components/drawer.md).

### Calendar

A month of days, one of them chosen: `<insufferable-calendar>`. Its document is [`src/components/calendar.md`](./src/components/calendar.md).

### Motion

The system's first motion, kept to what a spinner and a busy bar cannot do without: `ins.motion.spin` (987 ms) and `ins.motion.sweep` (1597 ms), then three steps named for their pace, `fast`, `medium` and `slow` (144, 233 and 377 ms): a toast comes in at `medium`, a drawer slides at `slow`, and a hint waits `slow` to show and `fast` to leave. They are Fibonacci numbers in milliseconds, on the same ladder as the dimensions. There is one easing, `ins.motion.ease`, a cubic Bézier that the drawer, the toast and the skeleton's pulse read. They are `duration` tokens, which FigCraft has no variable for, so the library skips them. The skeleton's pulse takes the sweep's duration. There are no other transitions: a state changes at once. Every animation stands still where the person asks for less motion.

## Commands

A command is named after the ARIA state it sets, as a verb: `aria-selected` gives `--select`, `aria-expanded` gives `--expand` (a tree node's; not the menu's, since a popover's open state is the platform's), `aria-pressed` `--press`, `aria-checked` `--check`. A command that sets no state is named after what it asks for, and has no default: `--remove`. One that changes what an element shows, with no ARIA state to name it, is named after that and has a default all the same: `--show` writes the calendar's `month`. No prefix: a command reaches one target, and the app tells the elements apart by `event.target`. Ruled 27 October 2026; see [decisions.md](./decisions.md#the-first-command---select).

| Command | Sent by | Sets |
|---|---|---|
| `--select` | a tab, a tree node | `aria-selected="true"` on the tab, `false` on its siblings |
| `--press` | a toggle button in a toolbar | `aria-pressed` on the button, turned over |
| `--expand` | a tree node, a disclosure button in a toolbar | `aria-expanded` on the node, turned over |
| `--remove` | a chip's button | nothing: it asks the app to remove the value, and has no default |
| `--dismiss` | a notice's button | nothing: it asks the app to put the notice away, and has no default |
| `--accept` | a notice's button | nothing: it asks the app to take what the notice offers, and has no default |
| `--sort` | a sortable column's button | `aria-sort` on its header, `none` on the others, and the rows in that order |
| `--show` | a calendar's month buttons | the calendar's `month`, from the button's `value` |

`src/commands.ts` exports them as `commands`, so an app reads the names from one place.

## Open questions

- **Other icon sets.** The build reads any folder of stroke SVGs on the 24px grid, and the weight is a token, so Tabler's weights are no longer a question. Tabler's filled cut, or another set entirely, would be a folder named in the config in place of Tabler's outlines; nothing asks for it yet.
- **The house fonts' other axes.** Archivo's width is not a token; the W3C typography type has no member for it.
