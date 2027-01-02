# Tabs

`<insufferable-tabs>` holding `<button>`s, each naming its panel with `aria-controls`: a row of buttons that swaps one passage of the page for another, in the same place. A tab list, as the [WAI-ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/) describe it. The panels sit anywhere in the page.

**When not.** For a passage that somebody will link to, search or print: a link into a panel that is not in front changes the address and shows nothing. Write headings or a [disclosure](./disclosure.md). A place with an address of its own is a [link](./link.md). One answer in a form is a radio group, which the [segmented control](./segmented.md) draws.

In plain HTML, with what was tried: [link, tab or radio button](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/link-tab-or-radio.md) and [tabs, folds or headings](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/tabs-folds-or-headings.md). To take this element without the rest: [one element alone](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/one-element-alone.md).

```html
<insufferable-tabs aria-label="Fruit">
  <button type="button" aria-controls="apple">Apple</button>
  <button type="button" aria-controls="pear">Pear</button>
</insufferable-tabs>
<div id="apple">An apple.</div>
<div id="pear">A pear.</div>
```

Its page is [`dev/tabs.html`](../../dev/tabs.html), which links back here.

## Writes

- **On itself:** `role="tablist"`, and an `id`, `ins-tabs-` and a number, when it has none, so that its tabs can name it.
- **On each tab,** a button that is its direct child: `role="tab"`; `type="button"` unless it has a `type`, since inside a form a button with a command and no type does nothing; `commandfor`, naming the element, unless the tab names its own target; `command="--select"` unless the tab names another command; an attribute the app wrote stands, so a tab pointed elsewhere sends its command there, and the element's default does not run for it, while a `commandfor` a tab list wrote is its own, so a tab moved into another list is pointed at that one; `aria-selected`, `"true"` on the selected tab and `"false"` on the others; and the roving `tabindex`, `0` on the selected tab, or, when that one is `disabled` or `hidden`, on the first that can be chosen, and `-1` on the rest.
- **On a tab whose panel is found,** an `id`, the element's id, `-tab-` and a number, when it has none.
- **On each panel:** `role="tabpanel"`; `aria-labelledby`, naming its tab; `tabindex="0"` unless it has a `tabindex`; and `hidden` on every panel but the selected tab's, which it takes away from that one.

It writes these at once, again whenever the app adds or removes a tab or writes `aria-selected`, `aria-controls`, `disabled`, `aria-disabled` or `hidden` on one, and after each choice. It does not watch the panels, unless they stand inside it: one that arrives later, or a new element put in place of an old one, is found at the next of these. Two tabs may name one panel, which shows for either and takes the name of the one in front.

## Reads

- **The variant, as its class:** on a strip by default; `pill` for pill tabs, the same element, keyboard and commands, drawn without the strip.

  ```html
  <insufferable-tabs class="pill" aria-label="Pane">
    <button type="button" aria-controls="structure">Structure <data value="26">26</data></button>
    <button type="button" aria-controls="log">Print log <data value="2">2</data></button>
  </insufferable-tabs>
  ```

- **On each tab:** `aria-selected`, which says which one is in front; `disabled` or `hidden`, which takes it out of the walk; `aria-disabled="true"`, which leaves it in the walk and refuses the choice; `aria-controls`, the id of its panel, looked up in the element's own tree, the document or the shadow root; and whether it has a `command`. It watches `aria-selected`, `aria-controls`, `disabled`, `aria-disabled` and `hidden` on the tabs, and the tabs coming and going, so an app that writes them is followed. A panel a tab no longer names is left as it stands: an app that takes a tab away, or points it at another panel, takes the old panel away too, and puts the focus on the tab now selected if it was on the one that went.
- **`hidden` on a panel** is the element's to write. An app's own `display` on a panel outranks it, so write that `display` in a rule that ends in `:not([hidden])`.
- **Its direction,** `:dir(rtl)`, for the arrows.
- **A count** after a tab's name is a `<data>`: see [Count](./count.md).
- **The platform's own states:** `:hover`, `:focus-visible` and `:disabled`.
- **The tokens:** the group `ins.tabs`, in `tokens/tabs.tokens.json`, and nothing outside it; each of its tokens is an alias of a role or a scale.

## Sends

`--select`, from the tab chosen, by a click or by the keyboard, to the element. A tab with `aria-disabled="true"` stays a working button and still sends it when clicked; only the default refuses it, so an app that cancels the command to own the state refuses such a tab itself. That click is not cancelled, so a listener for it asks for the attribute. The same holds for a command of the app's, one that starts with `--`, to the strip or to another target. Whatever else such a tab would do, open a dialog or send a form, the element stops, by cancelling the click. A tab with `disabled` sends nothing. The command is the platform's, sent by the tab's `commandfor` and `command`, so an app hears it with one `command` listener at its root and cancels it to own the state. Moving along the strip with the keyboard clicks the tab it lands on, so the platform's `click` goes out too; one with `aria-disabled="true"` is not clicked.

## Default

Unless the app cancels `--select`, the element selects the tab that sent it, provided it is one of its tabs and can be chosen: `aria-selected="true"` on it, `"false"` on the others, and its panel shown. A list that marks no tab selects the one that has the focus, or whose panel does, so that a script that comes late takes nothing from someone already writing there; else its first enabled one, as a native list box shows its first option. A tab the app marks wins even over that focus, since the mark is the app's word. So a page that marks one in its markup, and has a field in another panel, looks before the element's script loads: if that field has the focus, it moves `aria-selected` to that panel's tab. Load the script as a plain module, which waits for the whole page: with `async` it may run while the page is still arriving, and then the first tab stays selected and a panel that comes later stays shown.

On a strip: the strip is a line of `color.line` at `border.1` (1 px) under the tabs, drawn as the strip's inset shadow and not its border, since a scrolling box cuts at its padding edge the border the selected tab would lend its line from, which sit `space.1` (5 px) apart. A tab is quiet, `color.text.2` on no ground, in the label style, `typography.label`, padded `space.2` (8 px) above and below and `space.3` (13 px) along the line, on one line; under it a clear line of `border.2` (2 px), drawn over the strip's.

Pill tabs: no strip, the pills `space.1` (5 px) apart; a pill is round, `radius.round`, padded `space.1` (5 px) above and below and `space.3` (13 px) along the line, in `color.text.2`, with no line under it.

## States

- **Selected** (`aria-selected="true"`): on a strip, the first text colour, `color.text.1`, and the line under it in the accent, `color.accent`, drawn over the strip's line. As a pill, the accent, `color.accent`, on the accent's tint, `color.accentTint`.
- **Under the pointer** (`:hover`): on a strip, the first text colour; a pill takes the fill, `color.fill`, and a selected pill keeps its tint, since the fill would take away the mark of the selection.
- **Disabled,** by `disabled` or `aria-disabled="true"`: the disabled text, `color.text.disabled`, in its place; a disabled pill has no ground, even under the pointer.
- **In forced colours,** where the browser takes the grounds away and paints every clear line, only the selected tab of a strip keeps its line, and the selected pill is underlined.
- **Selected and disabled:** on a strip it keeps the accent's line; a pill keeps a ground in the edge's grey, `color.line`, with the disabled text, so the choice still shows.

## Keyboard

After the WAI-ARIA tabs pattern, with automatic activation:

- **Tab** reaches the list at one tab, the selected one, or, when that one is `disabled` or `hidden`, the first that can be chosen; Tab again goes on in the document's order, where the panel is a stop. From a tab that cannot be chosen, the selected tab is one more stop, for Tab when it comes after and for Shift+Tab when it comes before.
- **Right and Left** move to the next and the previous tab, and wrap; right to left, Left is the next and Right the previous.
- **Home and End** go to the first and the last tab that can be reached.
- A tab with `disabled` or `hidden` is passed over. One with `aria-disabled="true"` takes the focus and nothing else, so that it can be found: the panel in front stays. Write `disabled` for a tab with nothing to say, and `aria-disabled` for one that can say why: the app answers a press on it (a [hint](./tooltip.md), by `interestfor`, shows on it too, but a touch screen may never show one). Any other tab the key lands on is focused and clicked, so it sends `--select` and the keyboard's choice reaches the app as a command like any other.
- **Enter and Space** are the button's own: they click the focused tab.

Up and Down do nothing. A key with Alt, Control or Command is the browser's, and is left alone, as is one that somebody has already cancelled. The element cancels the keys it uses, so an app with keys of its own asks `event.defaultPrevented` first.

## Focus

One tab stop, held by the selected tab, even while the focus is on one that cannot be chosen. When the selected tab is `disabled` or `hidden`, or none is selected, the first that can be chosen holds it, or else the first that is neither, so that Tab still finds the strip. From the keyboard (`:focus-visible`) the ring is drawn inside the tab, since the strip would cut one outside: an outline of `ring.width` (2 px) in `ring.color`, the accent, at `ring.inset` (-2 px). The outline is always there and clear at rest, so focus changes only its colour. Each panel takes focus too, by its `tabindex="0"`, and draws no ring of the element's.

**A strip too narrow for its tabs scrolls along itself,** since a tab keeps to one line: the page never moves sideways (checked at phone widths, down to the narrowest). The browser brings a focused tab in view only when none of it shows, and a tab half in view would keep its ring cut, so on focus the element moves the strip's own scroll by what is missing: the one thing here that CSS cannot do. A tab wider than the strip shows its start, where its name begins. It does not use `scrollIntoView`, which would move the page as well. The strip's scrollbar is thin, and its overscroll stays inside it.

## Right to left

The tabs run from the right, since the strip is a flex row, and the arrows follow the reading direction: Left moves to the next tab. The element reads the direction where it stands, so a list in a right-to-left box of a left-to-right page turns its arrows too.

## Contrast

The pairs it forms, in light and in dark, as measured on the hex values of the built stylesheet with `contrast` from `src/color.ts`. Those marked as gated are in the contrast gate, `src/color.ts`, which refuses a theme that breaks them.

| Pair | Owes | Light | Dark | |
|---|---|---|---|---|
| `text.2` on `surface`, a tab at rest | 4.5 | 4.96 | 6.73 | gated |
| `text.1` on `surface`, selected and under the pointer | 4.5 | 16.92 | 14.88 | gated |
| `accent` on `surface`, the selected tab's line and the focus ring | 3 | 7.70 | 8.37 | gated, at 4.5 |
| `text.2` on `fill`, a pill under the pointer | 4.5 | 4.67 | 5.34 | gated |
| `accent` on `accentTint`, the selected pill | 4.5 | 7.44 | 7.99 | gated |

The strip's own line, `line` on `surface`, is 1.28:1 in light and 1.68:1 in dark and owes nothing: the selected tab's accent line carries the selection. The disabled text owes nothing: WCAG exempts an inactive control.

## Without script

Every panel shows and the buttons do nothing. The tabs are drawn as tabs, and nothing marks one as selected. The strip still scrolls, but a tab half in view stays so. Two things in the markup matter then. Inside a form, a tab without `type="button"` sends the form. And `hidden` written on a panel by hand stays, so write it only where the panel's content comes from a script too.

## Not built

Manual activation, a vertical tab list, a tab chosen by the page's address.
