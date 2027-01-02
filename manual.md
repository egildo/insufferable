# insufferable — Manual

> **Audience:** whoever builds an app on insufferable, and whoever writes an element of their own in the same manner. Each element is told by its document, `src/components/<element>.md`, beside its code, and shown by its page, `dev/<element>.html`; the principles, the element contract and the tokens are in [specs.md](./specs.md); the config, key by key, is [guide.md](./guide.md); the reasons behind each ruling are in [decisions.md](./decisions.md). The [recipes](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/README.md), in the repository and not in the package, answer how to do a thing in plain HTML that needs no kit, one question to a page. The `dev/` pages, `specs.md` and `decisions.md` are in [the repository](https://codeberg.org/egildo/insufferable) and not in the package. This is the method.

---

## 1. The stance

insufferable is a way of doing user interfaces, and the kit that comes out of doing it. The way can be said in one sentence: **where the platform has it, use the platform, and where a standard says how, do it that way.** Everything else follows from taking that sentence seriously, including the parts that look like stubbornness.

What it refuses, and what the refusal buys:

- **No framework.** The elements are plain custom elements, and most of the kit is not even that: a `button`, a `details`, a `dialog`, a `select`, styled by their element names. An app written in React, in Lit, in Rails templates or in a text editor uses the same markup. What it costs: no templating, no reactivity. The platform's own, `MutationObserver` and attributes, do that work in the elements, and the app does it however it already does.
- **No store.** An element keeps no state beyond what its attributes say. Which tab is selected is `aria-selected` on a button; whether a node is open is `aria-expanded` on it. The app that wants to own a state writes the attribute. The app that does not want to, lets the element write it. There is no state object, no event bus, nothing to synchronise, and nothing an app's own state management has to be told about.
- **Light DOM.** No shadow roots. The cascade reaches every element, so an app's CSS styles anything; an Invoker command's `commandfor` finds its target by id in the one tree; a screen reader sees one document. What it costs: the kit's selectors are in the page's cascade, and the kit answers by putting them in layers an unlayered rule always beats. An app may live in one shadow root of its own, to keep its chrome out of a document it hosts, and the kit lives there with it. What that costs: the fonts are declared in the document (`fonts.css`), since no browser draws with a face declared in a shadow root; commands are heard at the shadow root, and not at the document; the app's own rules go on `:host`; and foreign content slotted into the root inherits from the chrome around its slot, the host and every ancestor of the slot, unless the app cuts it there. `dev/shadow.html` is the proof, and shows the cut.
- **ARIA is the selector.** A tab is selected because it has `aria-selected="true"`, and the stylesheet draws it selected because it has `aria-selected="true"`. One attribute carries both the meaning and the look, so the two cannot drift apart, and a state class, `.is-selected`, `.active`, has nothing left to do.
- **The references are the specifications**, [MDN](https://developer.mozilla.org/) for how the platform behaves today, and the [WAI-ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/) for a widget's keyboard and roles. Another design system's habit is prior art, worth a look, never the reference. When the kit and a browser disagree, the kit checks the specification before it writes a workaround, and most of the time the disagreement was the kit's.

The position has a price, and it is better named than hidden: **the kit leans on the platform of 2026.** Invoker Commands, the `popover` attribute, anchor positioning, `light-dark()`, custom states, `@starting-style`. The engines of Chrome, Firefox and Safari had them all when they were tried, as section 10 says. One more, `interestfor`, by which a control shows its tooltip, is Chrome's alone. So the kit carries exactly one fallback, the tooltip's, and the rule for it is written in the element: it stands until the platform has the feature everywhere, and is then deleted. A fallback kept past its day is the beginning of a framework.

## 2. The page

**One stylesheet, four layers.** `insufferable.css` declares `@layer ins.tokens, ins.base, ins.components, ins.last;` and puts every rule in one of them. Tokens declare the custom properties; base styles the page's text by element name; components style every element and part; the last holds two rules for all of them, that `hidden` hides, and that in forced colours only the focused control has a ring, and a refused field a dashed one until it has the focus. An app's own stylesheet comes after, **unlayered**. The cascade gives an unlayered rule priority over every layered one, whatever their specificity, so an app's `:root { --ins-color-accent: … }` or `button { border-radius: 0 }` wins without `!important` and without knowing the layers' order. If an app wants to take part in the layering instead, it may declare a layer of its own after `ins.last`; nothing in the kit minds.

**Bare HTML.** The base layer sets the page's text, the headings, small print and code, by element name and nothing else. A page written as a document, `h1`, `p`, `ul`, `table`, `details`, reads in the house type with no class on anything. A long line of code folds, on the screen and on paper; a page made mostly of source, whose columns matter, writes `@media screen { pre { white-space: pre; overflow-x: auto } }` once, and gives each such `pre` `role="region"`, a name and `tabindex="0"`, since WebKit does not stop at a scrolling box by itself. On paper marked words keep their ground, and the focus ring and the toasts are left out; which controls a sheet does without is the page's to say, as in `@media print { nav, button { display: none } }`. Paragraphs and lists keep the browser's own margins: the base sets no line length, no vertical rhythm beyond the headings, because those are the page's to set. The starter page `insufferable init` writes shows the habit: the only CSS of its own is layout, a `max-width` and a margin.

**The scheme is `color-scheme`.** The base sets `color-scheme: light dark` on the page's root, every colour role is written with `light-dark()`, and the platform draws the page, its own controls, the scrollbars and the select's list in the scheme the person's system asks for. No script, no attribute, no toggle class. To choose for them, set the property:

```css
html { color-scheme: dark; }                  /* the whole app */
aside.pane { color-scheme: dark; }            /* one dark panel on a light page */
```

A subtree follows the nearest `color-scheme`, so a dark pane on a light page is one declaration. For an app in a shadow root the page's root is the host: where these examples say `html` or `:root`, it says `:host`. An app that offers a switch keeps the choice however it keeps anything, and writes one property. The platform's own `light-dark()` colours in the app's CSS follow the same property, so an app's colours and the kit's never disagree about which scheme they are in.

**Type is a text style.** The kit's text styles are W3C typography tokens, and each comes out as two custom properties: the `font` shorthand, `--ins-typography-label`, and its letter spacing, `--ins-typography-label-letter-spacing`. An app that wants its own element in the label style writes `font: var(--ins-typography-label); letter-spacing: var(--ins-typography-label-letter-spacing);` and gets the family, size, weight and line height in one go. The styles are listed in [specs.md](./specs.md#typography); a page needs `body`, `label`, `small`, `heading`, `title`, `display` and rarely more.

## 3. States and variants

HTML has three places to say something about an element, and the kit uses each for one thing.

**A state is an ARIA attribute, or the native pseudo-class where the element is native.** Selected is `aria-selected="true"` on a tab, `:checked` on a checkbox. Open is `[open]` on a details, `aria-expanded="true"` on a tree node. Pressed is `aria-pressed`, current is `aria-current`, invalid is `:user-invalid` or `aria-invalid`, disabled is `:disabled` or `aria-disabled`. The stylesheet's selectors are these, and only these. The table of how each value is spelled is in [specs.md](./specs.md#tokens); an app writing its own rules uses the same spellings, so its rules and the kit's agree.

Why never a state class: a class that says `.selected` beside an attribute that says `aria-selected` is two sources of one truth, and one of them is not read by assistive technology. The one that is, is the one to draw from. A class spent on a state is also a class an app cannot spend on what classes are for.

**A variant is a class.** HTML asks `class` to say what kind of thing an element is, and a kind of button is exactly that: `button.solid`, `button.plain`, `div[role=note].danger`, `fieldset.segmented`. A variant has no ARIA meaning, so it borrows none. The stylesheet always pairs the class with its element, so an app's `.plain` on something else is left alone.

**`data-*` is the app's.** The kit reads no data attribute and writes none, so an app may hang anything there: an id, a kind of its own, a hook for its own script.

**An `id` you count on is yours to write.** Where an element needs an `id` and finds none it makes one up, for itself, a tab, a tree's row or the button that opens a menu, and those can change from one load to the next. So write one on what you look up, and on an element in a piece of the page that you save and put back. Write it in the markup: one written after the element's script has run can leave its buttons pointing at the old name. What an element draws itself, as a calendar's heading or a combobox's options, keeps no `id` of yours: find it inside the element.

**What the element writes, and what the app writes.** Every custom element in the kit writes the attributes that are consequences: `role`, `commandfor`, the roving `tabindex`, `aria-labelledby`, `hidden` on the panel that is not selected. A `commandfor` the app wrote stands: a button the app points elsewhere keeps its target. The app writes the attributes that are choices: which tab is selected, which node is open, which button is pressed. The element watches those with a `MutationObserver` and follows. The line between the two is the line between what the platform could derive and what only the app knows.

## 4. Hearing the elements

Every element follows one contract, stated in [specs.md](./specs.md#the-element-contract): **attributes in, commands out, and the element applies its own default unless the app cancels it.** This is how an app talks to the kit, and the whole of it fits on a page.

**Commands.** When a person acts on an element, the control that was acted on sends a `command` event through the [Invoker Commands API](https://developer.mozilla.org/en-US/docs/Web/API/Invoker_Commands_API): the tab that was clicked has `commandfor` naming its tab list and `command="--select"`, and the platform dispatches the event on the tab list with `event.command` and `event.source` filled in. The kit's commands start with `--`, as the platform requires of a custom one, and are named after the ARIA state they set, as a verb: `--select`, `--expand`, `--press`, `--sort`, `--show`, and three that set nothing and ask the app for something, `--remove`, `--dismiss`, `--accept`. The list, with what each sets, is in [specs.md](./specs.md#commands), and `commands.js` exports the names so an app never spells one by hand.

**The default.** The element listens for `command` on itself. If the event arrives uncancelled, the element does the obvious thing: the tabs select the tab that sent it, the tree opens the node, the table sorts the rows. A page with no script of its own works, and most pages are that page.

**Controlled.** The event does not bubble, but it passes through the capture phase, so one listener at the document root hears every command in the app before any element does. An app that owns a state cancels the event and writes the attribute itself:

```js
import { commands } from 'insufferable/commands.js';     // or './commands.js' beside your stylesheet

document.addEventListener('command', (event) => {
  if (event.command !== commands.select) return;         // the platform's own commands pass by
  if (!event.target.matches('insufferable-tabs#views')) return;
  event.preventDefault();                                 // the element will not write aria-selected
  state.view = event.source.getAttribute('aria-controls');
  render();                                               // writes aria-selected on the tabs
}, { capture: true });
```

The element, seeing `aria-selected` change, shows the right panel and moves the tab stop. The keyboard went through the same door: an arrow key on a tab is a click on the next tab, which sends the same command, so an app that owns the state owns the keyboard's choices too. Mixing is fine. An app may own the tabs and let the tree apply its own default, element by element, command by command.

**The platform's own state stays the platform's.** Whether a popover is open, whether a dialog is open, where focus is, what is typed in a field: the platform holds these, and the kit does not pretend otherwise. The menu, the popover, the dialog and the drawer open and close by the platform's own commands, `toggle-popover`, `show-modal`, `close`, with no insufferable command in between. An app that wants to know listens for the platform's events, `toggle`, `close`, `change`, `input`, at the root in the capture phase exactly as it listens for commands, since most of them do not bubble either. An app that wants to refuse an opening cancels `beforetoggle`.

**The one exception: a value.** A command carries its name and its source, nothing more. The splitter, whose state is a number, and the combobox, whose state is text, cannot say how much in a command, so they speak as the platform's own range and text inputs do: `input` while the value moves, `change` once it settles, the value in `.value`. A combobox also sends `change` when a typed word is left, as any text field does, so a `change` does not say that a suggestion was chosen; and after a suggestion it may send a second one with the same value, so compare it with the last you acted on. An app that owns the value writes `aria-valuenow`, or the field's value, and the element follows.

**A node that is not a button.** `commandfor` lives on a button. A tree node is an `li`, a calendar day is a cell; neither can send a command through the platform. The element then builds the same event, `new CommandEvent('command', { command, source, cancelable: true })`, and dispatches it on itself. The app cannot tell the difference, and should not have to. Section 6 does the same thing in an element of yours.

## 5. Choosing and composing

The kit is small on purpose, and some of the restraint is the point. Before reaching for an element, ask whether the platform has one.

**To pick from a fixed list, a `select`.** Drawn as a dropdown it is a field; with `size` or `multiple` it is a listbox, and the stylesheet draws its options as rows. The platform does the choice, the keyboard, the form value and `change`. The kit's combobox is for the other case, **a value the person may also write**, with suggestions under it: see [suggestions](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/suggestions.md). The native `datalist` is the markup, so a page without script keeps the browser's own list.

**A date in a form is [`input type="date"`](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/picking-a-day.md),** unless the person is looking for a free day among a few, which are radios. The calendar is a month on the page, to look at and to choose from. The field brings a picker of its own. Where the month should stay in sight, the calendar stands beside the field: the app hears its `--select` and writes the date into the field, unless the day is `aria-disabled`, and gives the calendar the date the person types, taking its `month` off so that it turns there.

**One choice among a few, visible at once:** [radios](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/radio-select-checkbox-or-switch.md). As a `fieldset.segmented` they are joined segments, as a `fieldset.choices` they are rows with a title and a description. Both are the platform's radio group, and the stylesheet does the rest; neither has an element or a command. The rows take checkboxes too, for a choice of several.

**Something that opens over the page.** Five things do, and the choice is the meaning:

| It is | Use | Open state |
|---|---|---|
| [A list of actions](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/menu-or-links.md) | `insufferable-menu popover` | the platform's, by `toggle-popover` |
| Something to glance at and leave: two fields, a colour, a definition | a `div` with `popover` | the platform's |
| Something that must be answered | `dialog`, by `show-modal`; `role="alertdialog"` for [a confirmation](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/delete-or-undo.md) | the platform's, by `show-modal` and `close` |
| A panel to look at or change, and then leave: filters, settings | `dialog.drawer`, by `show-modal` | the platform's |
| [A panel used together with the page](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/sidebar-drawer-or-dialog.md): an inspector beside its list | an `aside`, or a pane of `insufferable-shell` | the app's, and the shell's when it is narrow |
| A hint that adds to a control's own name | `insufferable-tooltip popover="hint"` | the platform's, by `interestfor` |

A tooltip is never [where a person learns something they need](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/help-beside-a-field.md): the control keeps its own name, and a touch screen may never show the hint.

**[A message](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/where-a-message-goes.md).** A `div[role=note]` is a note in the flow, part of the page. A `div[role=alert]` is one that appears after an action and must interrupt. A toast is a short word that something was done, for a press that is out of view or gone. It goes into a region that is in the page from the start, `div.toasts[role=status]`, so that it is announced politely. The app puts it in, in place of the last, and takes it out. It holds nothing to press and no failure: those stay, in a callout.

**Things that hold things.** A `section.card` is a surface with a hairline. A `section.empty` is [a place with nothing in it yet](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/late-empty-or-failed.md), dashed. A `div.skeleton` stands where content will be, hidden from assistive technology, inside a region that says `aria-busy="true"`, and a sentence outside the region says what is waited for. An `insufferable-shell` is an application: a dock, side panes, a main pane, each pane a landmark, a splitter between two of them, and below a width the side panes open over the main one as popovers.

**Small things beside a name.** None of these has a script or a command. A `small.tag` is a kind beside a name, "String", in small capitals; it is not a control, and a tag that does something is a button. A `small.status` is a mark, `ok`, `warn`, `danger`, `off` or `new`, with a shape as well as a colour. The word goes beside it, and the mark is empty; where there is no room, the word goes inside, where assistive technology reads it and the eye does not. A count is the platform's `data` after a name, in a control or in a pane's heading, `<button>Messages <data value="3">3</data></button>`: it keeps the colour around it, and its figures are tabular, so a count that changes does not move the name. A key is the native `kbd`, drawn as a keycap; a chord is a `kbd` that holds one `kbd` per key, and only the keys inside are drawn.

**A row of controls.** An `insufferable-toolbar` holds buttons and gives them one tab stop, which the arrows move along. A button in it with `aria-pressed` is a toggle and sends `--press`; one with `aria-expanded` and `aria-controls` shows and hides what it names and sends `--expand`; any other is left as it is. Moving along the toolbar presses nothing.

**A break.** An `hr` is a thematic break: what follows it is about something else. It has one look, and a menu draws its own, tighter.

**Composing.** Elements compose because none of them owns anything:

- **A tag input** is `ul.chips` beside an `insufferable-combobox`. A suggestion taken adds a chip: the element sends that `change` itself, so its `isTrusted` is false. So does Enter on a word of one's own: the app hears it at `keydown`, on the document, and cancels it, or the form is sent. A key the element has already cancelled took a suggestion, and one with `isComposing` is still writing the word. Leaving the field adds none, though it sends a `change` too: a chip made then would move Save away from under the click. The chip's `--remove` [takes it away](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/focus-after-removal.md). The app owns the list.
- **An inspector** is `fieldset.properties`, its rows sharing one grid, each row a label and a value, with a mark, a unit, a reset and [the words that say where the value comes from](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/inherited-values.md) where it has them; [a conflict](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/changed-by-somebody-else.md) is a callout in the row with two radio buttons, yours and theirs. A value that is only read is a `<dl class="property">` among them.
- **A master–detail** is a shell with a tree in a side pane and the document in the main pane. The tree's `--select` sets what the main pane shows; the dock's `--expand` opens and closes the panes.
- **A wizard** is a dialog whose body swaps and whose footer's buttons are the steps; the kit does not build it, because a wizard's state is the app's and nothing in it needs a keyboard of its own.

**A button beside a field, or beside a text.** These are too small to be elements. Each is a `button type="button"` and a few lines of the app's own.

- **Copy.** The browser may refuse, and outside HTTPS it has no clipboard at all: then select the text, so that the person can copy it. The `role="status"` is in the page from the start, empty.

  ```js
  const copy = (text, said) => (navigator.clipboard?.writeText(text.textContent) ?? Promise.reject()).then(
    () => { said.textContent = 'Copied'; },
    () => { getSelection().selectAllChildren(text); said.textContent = 'Not copied. The text is selected: copy it from the keyboard'; },
  );
  ```

- **Clear.** `field.value = ''`, then `field.dispatchEvent(new Event('input', { bubbles: true }))` so that the app hears of it, then `field.focus()`. Beside a combobox leave out `bubbles`, or the list opens; listen then on the field itself.
- **One more, one less.** `field.stepUp()` and `field.stepDown()` keep to `min`, `max` and `step`; send `input` after them, as above. Do not disable the button at the limit: [the focus would be lost](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/focus-and-keys.md#disabled-unavailable-or-absent).
- **Show the password.** `field.type = 'text'`, and `'password'` again, with `aria-pressed` on the button. Turn it back before the form is sent, or the browser may keep the password among the words it suggests.
- **[All, and none](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/select-all.md).** Set `checked` on every box that is not `disabled` and for which `checkVisibility()` is true, so that a box the filter hides is left alone; then send a bubbling `change` from each. In a table the box in the header of `<insufferable-table>` does it, for the box in each row's first cell. It passes over a row marked `hidden`, though not one hidden by a class, and sends only its own `change`.

**Tomorrow.** `addDays` in `insufferable/dates.js` counts from a date written `2026-12-31`, and gives any other text back as it came. Write today from `getFullYear()`, `getMonth() + 1` and `getDate()`, the month and the day in two digits, as `String(n).padStart(2, '0')` writes them. `toISOString()` gives the day in UTC, which just after midnight in Rome is still yesterday.

**The way in, and the way round.** A page with much before its content starts with a link, `<a href="#main">Skip to the content</a>`, and has a `<main id="main" tabindex="-1">`. A site's menu is a `nav` with its links in a row that wraps. On a phone it takes two lines, and hides nothing.

**The words are the app's.** No element ships a word. The combobox's "Results: {n}", the calendar's "Previous month", a toast's text, an empty state's heading: the app writes them, in its language, and sets them as attributes or content. An element given no word mostly says nothing: the calendar alone warns once in the console, when its two buttons have no names. So read [your names](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/names-and-announcements.md) in the browser's accessibility panel. The reason is plain: a kit that ships words ships English, and an app in another language is then half in English forever.

## 6. Your own element, in this manner

Sooner or later an app needs an element the kit has not got. Write it the same way, and it sits beside the kit's as if it were one of them. Here is the whole method on one element, a listbox whose options hold more than text, which the native `select` cannot yet.

**First, is it the platform's?** A `select` with `size` already is a listbox, and the stylesheet draws it. If the options were plain text that would be the end of it. They are not: each is a person with an avatar and a role. So the element is justified, and the justification is written at its top, so that whoever reads it in two years knows when to delete it.

**Second, the markup works without script.** Options are `div`s inside the element, each holding whatever it holds. Without script it is a list of people. With it, a listbox.

```html
<quince-listbox aria-label="Editor">
  <div aria-selected="true"><span class="avatar" aria-hidden="true">PE</span> <span>Paola Esempio</span> <small>Owner</small></div>
  <div><span class="avatar" aria-hidden="true">GR</span> <span>Giulio Rossi</span> <small>Reviewer</small></div>
  <div aria-disabled="true"><span class="avatar" aria-hidden="true">MB</span> <span>Marta Bianchi</span> <small>Away</small></div>
</quince-listbox>
```

**Third, the pattern is the APG's.** The [listbox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/): `role="listbox"` on the container, `role="option"` and `aria-selected` on each option, one tab stop that roves, Up and Down move, Home and End go to the ends, and in a single-select list selection follows focus. The tree chooses the opposite, [selection apart from focus](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/tree-or-nested-links.md), because the APG warns against following focus where selecting does work; here it does none, so following is right. The decision is the pattern's, not ours, and that is the comfort of it.

**Fourth, the element.** Attributes in, a command out, a default unless cancelled, and the keyboard as pure functions the kit already ships.

```ts
// quince-listbox.ts: a single-select listbox whose options hold more than text.
// Delete it when the customizable select can hold an avatar in an option.
import { nextIndex, notOurs } from './keys.js'; // beside your stylesheet, or 'insufferable/keys.js'
import { freeId } from './elements.js';

const set = (element: Element, name: string, value: string) => {
  if (element.getAttribute(name) !== value) element.setAttribute(name, value);
};
const isEnabled = (option: Element) => option.getAttribute('aria-disabled') !== 'true';

export class QuinceListbox extends HTMLElement {
  #observer = new MutationObserver(() => this.#sync());

  connectedCallback() {
    if (!this.id) this.id = freeId(this, 'quince-listbox');
    this.addEventListener('command', this.#onCommand);
    this.addEventListener('click', this.#onClick);
    this.addEventListener('keydown', this.#onKeydown);
    this.#observer.observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-selected', 'aria-disabled'] });
    this.#sync();
  }

  disconnectedCallback() {
    this.removeEventListener('command', this.#onCommand);
    this.removeEventListener('click', this.#onClick);
    this.removeEventListener('keydown', this.#onKeydown);
    this.#observer.disconnect();
  }

  get #options() {
    return [...this.querySelectorAll<HTMLElement>(':scope > div')];
  }

  /** Writes the roles, aria-selected on every option and the one tab stop, from what the app wrote. */
  #sync() {
    set(this, 'role', 'listbox');
    const options = this.#options;
    const selected = options.findIndex((option) => option.getAttribute('aria-selected') === 'true');
    const stop = selected >= 0 ? selected : options.findIndex(isEnabled);
    options.forEach((option, index) => {
      set(option, 'role', 'option');
      set(option, 'aria-selected', String(index === selected));
      set(option, 'tabindex', index === stop ? '0' : '-1');
    });
  }

  /** An option is a div, which cannot carry commandfor: the element builds the event the platform would, and sends it to itself. */
  #send(option: HTMLElement) {
    if (!isEnabled(option)) return;
    this.dispatchEvent(new CommandEvent('command', { command: '--select', source: option, cancelable: true }));
  }

  /** The default: select the option that sent --select, unless the app cancelled it at the root. */
  #onCommand = (event: Event) => {
    const { command, source } = event as CommandEvent;
    if (command !== '--select' || event.defaultPrevented) return;
    for (const option of this.#options) set(option, 'aria-selected', String(option === source));
  };

  #onClick = (event: Event) => {
    const option = this.#options.find((candidate) => candidate.contains(event.target as Node));
    if (option) this.#send(option);
  };

  #onKeydown = (event: KeyboardEvent) => {
    if (notOurs(event)) return;                 // already used, or a chord of the browser's or the app's
    const options = this.#options;
    const current = options.indexOf(event.target as HTMLElement);
    if (current < 0) return;
    const next = nextIndex(event.key, current, options.map(isEnabled), false, true);
    if (next < 0) return;
    event.preventDefault();
    options[next].focus();
    this.#send(options[next]);                  // selection follows focus, through the same command
  };
}

if (!customElements.get('quince-listbox')) customElements.define('quince-listbox', QuinceListbox);
```

Read it against the kit's own tabs element and the shape is the same, because the shape is the contract. The element gives itself an id when it has none, so a command can name it. It writes consequences, `role`, `tabindex`, `aria-selected="false"`, and reads choices, `aria-selected="true"`, `aria-disabled`. It sets an attribute only when it differs, so its own writes do not wake the observer twice. The keyboard is `nextIndex` from the kit, vertical, which already wraps, passes over a disabled option and knows Home and End; the tabs' arrows also stop at a tab with `aria-disabled="true"`, so that it can be read; `notOurs`, asked first, leaves alone a key that is somebody else's; type-ahead is one more call, `typeAhead`, as the tree does it. An app that owns the selection hears `--select` at the root with `event.target` the listbox, cancels, and writes `aria-selected` itself. One thing more, when the script is late: the person has already started. So an element reads what is open, focused or ticked before it writes anything. Nothing is stored. Nothing is rendered: the options are the app's markup, unchanged.

**Fifth, the stylesheet.** Your element's rules go in your own stylesheet, after the kit's, and read the kit's roles, so a theme reaches your element as it reaches ours. The state selectors are the same spellings the kit uses.

```css
quince-listbox {
  display: grid;
  border: var(--ins-border-1) solid var(--ins-color-line-strong);
  border-radius: var(--ins-radius-1);
  background: var(--ins-color-surface);
  max-block-size: var(--quince-listbox-max-height);
  overflow-y: auto;
}
quince-listbox > [role='option'] {
  display: flex; align-items: center; gap: var(--ins-space-2);
  padding: var(--ins-space-1) var(--ins-space-2);
  font: var(--ins-typography-label); letter-spacing: var(--ins-typography-label-letter-spacing);
}
quince-listbox > [role='option'][aria-selected='true'] { background: var(--ins-color-accent); color: var(--ins-color-on-accent); }
quince-listbox > [role='option']:not([aria-selected='true']):hover { background: var(--ins-color-fill); }
quince-listbox > [role='option']:focus-visible { outline: var(--ins-ring-width) solid var(--ins-ring-color); outline-offset: var(--ins-ring-inset); }
quince-listbox > [role='option'][aria-selected='true']:focus-visible { outline-color: var(--ins-color-on-accent); }
quince-listbox > [role='option'][aria-disabled='true'] { color: var(--ins-color-text-disabled); }
quince-listbox > [role='option'] > small { margin-inline-start: auto; color: inherit; opacity: 0.8; }
```

Two things to notice. The selected option is the accent with the text on it, and focus on a selected option is ringed in that text's colour, exactly as the kit's listbox and combobox do it, because the ring must contrast with whatever it is on. And the order of the state rules is the kit's order of axes: variant, selection, disclosure, validity, pointer, focus, availability, so that a disabled option stays grey under the pointer. Write states in that order and the cascade does the rest.

**Sixth, a token of your own.** The list's height is a value no role of ours names, so it is a token of yours, in a group of yours, aliased to the ladder so it keeps proportion with everything else:

```json
{ "quince": { "listbox": { "maxHeight": { "$type": "dimension", "$value": "{ins.quanta.fi.377}" } } } }
```

Listed under `tokens` in the config, it comes out as `--quince-listbox-max-height`, in rem, and FigCraft reads it with the rest. A token path under `ins` that the system does not define stops the build on purpose: the group is ours to name, yours is yours, and a typo in an override would otherwise become a custom property nothing reads.

**Seventh, your icons.** Name them in the config, Tabler's by Tabler's names and your own as `icons/<name>.svg` beside it, and the build cuts them into your font under your prefix. `<quince-icon name="quince-mark">` then draws as any icon does, and the icon element warns against your list, with the five that our elements draw.

**What to put in a test.** Not the element: the functions. The kit tests `nextIndex`, `typeAhead`, `treeAction`, `moveDay` and the rest as pure functions with no DOM, and an element that routes every key through such a function has little left to be wrong. If your element needs a rule of its own, write it as a function first and test that.

## 7. Tokens and the theme

Everything visible is a token, and the tokens are in four layers under one group, `ins`. Knowing the layers is knowing what to change.

**Primitives** mean nothing on screen until something names them. `ins.quanta` is the ladder: Fibonacci and Lucas numbers in rem, interleaved, so any two steps two apart stand in the golden ratio. The palette, `palette`, is five families of twelve steps, written by gosfuig in OKLCH and never edited by hand. `ins.font.size` is the sizes of type.

**Scales** cut their steps from the primitives. `ins.space`, `ins.radius` and `ins.size` each name a quantum; `ins.border` is hairlines in px; `ins.motion` is durations, Fibonacci numbers in milliseconds, and one easing; `ins.shadow` is the raised shadow; `ins.font` holds the families, the weights, the line heights and the letter spacings. A width a surface is read at is a measure, `ins.size.measure.1` to `4`, and one step serves many surfaces.

**Roles** are what the elements read. `ins.color.text.1`, `ins.color.surface`, `ins.color.accent` and its companions, `ins.color.line`: each refers to a step of the palette in each scheme, and lives in the theme modifier, one file per scheme. `ins.typography` is the text styles, each referring to steps under `ins.font`. `ins.ring` is the focus ring: its colour, its width and its two offsets, read by every outline.

**Element tokens**, one group per element keyed by CSS property, are aliases of a role or of a scale: none holds a literal, none reads a primitive, and a sub-element is a group nested in its element, as `ins.dialog.header`. `ins.button.solid.hover.backgroundColor` is `{ins.color.inkStrong}`. The stylesheet applies a group as a mixin, so changing the role changes every element that reads it, and no element can be out of step with the theme.

**What to change.** By its token or its custom property:

- **Any role or step of a scale** by its token: the colours under `ins.color`, the text styles `ins.typography`, the focus ring `ins.ring`, and the steps of `ins.space`, `ins.radius`, `ins.border`, `ins.size`, `ins.motion`, `ins.shadow` and `ins.font`.
- **The ladder.** Every dimension is cut from `ins.quanta`, the Fibonacci and Lucas numbers in rem. Change what a step names, not the numbers.
- **A token of one element,** as `ins.button.borderRadius`, where one element alone should differ. It stays an alias: point it at another step, and write no literal.
- **The weight of the icons,** `ins.border.icon`, the stroke on their 24px grid (1.5 by default). The build draws the icon font from the icons' SVGs at that weight, so an app's own build gets the weight it chose.
- **The icons themselves,** by name, Tabler's or your own SVGs.
- **The prefix of the elements,** and with it the name of the icon font.
- **Tokens of your own,** in a group of your own.

A role comes with its companions: the accent with `accentStrong`, `accentDeep`, `accentTint` and `onAccent`, named apart so that each pair the elements put together can be measured, so set them together.

**What to keep.** The names. The stylesheet refers to every token by name, the FigCraft component files refer to them by name, and an app that renames one has to rebuild the world. Override values, add groups of your own, rename nothing.

**Why we measure.** A brand colour chosen by eye is the commonest way an interface fails the people with the least sight to spare. The config's `theme` generates a palette from a hue and a neutral, points the system's roles at it, and then measures the pairs of roles listed in `src/color.ts`, in both schemes: text on each surface at 4.5:1, a control's edge at 3:1, the text on the accent, the statuses. A basic element's document lists the pairs it owes under "Contrast"; a pair the list does not hold is not gated. A brand role that falls short moves along its ramp a step at a time, and the build says how far it moved; a brand that cannot hold is refused with every pair named. Colours from your own token files are measured after that, as they end up, and never moved: a pair that falls short stops the build. The stock system passes unmoved. The first step up, a role set by hand in CSS, measures nothing, and is fine for a prototype; an app that will be used builds from a config.

**The three steps up**, in full in [guide.md](./guide.md):

1. A role in your CSS after the stylesheet.
2. `insufferable.config.json` and `insufferable build`: a prefix, a theme from a hue, your token files, your icons, one layout written beside the config.
3. Your own W3C resolver document named in the config, when the config cannot say what you need. Most apps never get here.

**The resolver the build writes** is a plain W3C Resolver document on disk, `insufferable.resolver.json`, saying at its top that the build wrote it. It is on disk and in the standard so that every tool that reads the standard, the FigCraft sync first, reads the same thing the stylesheet was built from. The composing is the build's because the standard's own `$extends` is not yet read by the resolver library; when it is, the document shrinks and the config stays as it is.

**The designer's side.** The tokens and the component files sync into a FigCraft library with `pnpm figcraft`, so a datasheet is drawn in the same values the page is. The icon font is cut as a TTF as well as a woff2, named after the prefix, `quince-icons`, so that two apps built from the kit never answer to the same font name on one Mac. Installed, a text layer set to that font draws an icon when its name is typed: each name is a ligature.

## 8. Words, languages, direction

**No element ships a word**, as said in section 5, and the reason bears repeating as a rule for an element of yours: a word in an element is a word in one language. Take words as attributes or content, warn once when a control would have no name, and let the app translate.

**The language is the page's.** The calendar writes the month, the weekdays and the numerals with `Intl` in the nearest `lang`, and takes the week's first day from the language's week info unless the app says otherwise. The table sorts text in the page's language, digits by value. An element of yours that formats anything does the same: read `lang`, use `Intl`, ship no format string.

**Right to left is a direction, not a theme.** The stylesheet is written in logical properties, `inline-size`, `padding-inline`, `margin-inline-start`, so a page with `dir="rtl"` lays out mirrored with no second stylesheet. The keyboard follows: in a horizontal tab list the arrows follow the reading direction, and `nextIndex` takes `rtl` for it; a vertical list ignores direction, as it should. The chevrons that point along the reading direction are mirrored by the stylesheet; the icons an app chooses for previous and next are the app's to turn.

## 9. Motion

There is almost none, and that is a position. A state changes at once: a tab selected, a node opened, a menu shown. The animations the kit has are the ones a thing cannot do without: a spinner turns, a busy bar sweeps, a skeleton pulses, a toast rises in, a drawer slides, and a hint waits before it shows and before it hides. Each is a `duration` token, on the Fibonacci ladder in milliseconds, so an app changes the tempo in one place. Every one of them stands still under `prefers-reduced-motion`, and the words beside a spinner still say what is happening. An element of yours follows the same rule: no transition unless its absence would hide what happened, a token for its duration, and stillness where the person asks for it.

## 10. Checking your work

**Look at it.** Every stylesheet in `src/components` has a page of its name in `dev/`, which a test holds; the spinner and the splitter, which have no stylesheet of their own, are shown on the progress page and the shell page. In a clone, run `pnpm install` and `pnpm build`, serve the folder, open `dev/index.html` or an element's page, switch the system scheme, narrow the window, press Tab and the arrows. An app built from a config looks at its own page the same way; the Theme switch on every page of `dev/`, on `dev/demo.html` among them, and `examples/app` show the two theming routes side by side.

**Read it as a letter.** Turn off the stylesheet and read the page aloud, from top to bottom; then print it. What makes no sense there makes no sense to whoever hears the page instead of seeing it.

**Measure it.** The colours the build checks are listed in `src/color.ts` as pairs with the ratio each owes. An app's own element that puts two roles together that the list does not pair should check the pair once, in both schemes. The kit's rule of thumb: 4.5:1 for text, 3:1 for the edge of a control and for a graphic that carries meaning, and a state's mark should never be colour alone, which is why a status has a shape as well as a colour and a link is always underlined.

**Test the rules, not the DOM.** `pnpm test` runs the kit's tests with Node's own test runner and type stripping, no browser, because what is tested is the pure functions: the keyboard walks, the date arithmetic, the filtering, the config's refusals, the build's layout. The same run reads the tokens and the stylesheets against the rules of the element tokens, and the pages and the documents against the standard of [specs.md](./specs.md#the-standard-a-page-and-a-document). A function test cannot see what a person meets: where the focus lands, what a ring looks like, what a dialog covers. Try those in a browser, by hand, on the element's page: press every key, print the page, turn on forced colours.

**Browsers.** Tried in December 2026 on a Mac, in the engines of Chrome, Firefox and Safari as Playwright ships them: Chromium 153, Firefox 155 and WebKit 26.6. Of what the kit leans on, only `interestfor` is missing in two of them, Firefox and WebKit, and the tooltip carries its fallback. In an older browser without anchor positioning the menu and the popover open in the window's top corner, which is usable and not pretty. Not tried: an installed Firefox or Safari, a phone, a finger on the glass, a real contrast theme, a screen reader. These are the open items, written down so they are not mistaken for a position.

## 11. What we refuse, and why

Written plainly, so that the next person does not have to rediscover the reasons.

- **Sizes.** One control height, `ins.size.control`, and a field and a button sit on one line because of it. A small button is a request for density, below.
- **A density mode.** Not yet, and not as a class. When it comes it will be a token the app sets, since every dimension is cut from one ladder and a density is a different cut of the same ladder.
- **A shadow root per element.** Section 1. The isolation it offers is from the app's CSS, ids and screen reader, the three things an element exists to serve. An app that puts itself whole in one shadow root is not refused: the kit goes with it.
- **A store, a signal, a context.** The attributes are the state. An element that kept a copy would have two.
- **Words.** Section 8.
- **A fallback kept past its day.** The tooltip's is dated by the feature it waits for, and goes when the feature lands everywhere.
- **A design system's habit as a reference.** Many systems draw a pressed icon button as a wash. The wash is 1.06:1 against the page in light and 1.26:1 in dark, under the 3:1 a state's mark wants, so the kit draws it in the accent and says why in the element's section. When a habit and a measurement disagree, the measurement is kept.
- **Renaming.** A prefix renames the elements, and only the elements. Custom properties, token paths, commands and classes keep their names, so that two apps built from the kit, and the kit's own FigCraft files, speak one vocabulary.

What is not refused, only not built yet, is listed under "Not built" in each element's document: under a heading of that name in a basic element's, which a test holds, and in a "Not built" list in the others'. What the kit as a whole has not built is in [guide.md](./guide.md#not-yet).
