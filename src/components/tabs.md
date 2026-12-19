# Tabs

`<insufferable-tabs>` holding `<button>`s, each naming its panel with `aria-controls`. The panels sit anywhere in the page.

```html
<insufferable-tabs aria-label="Fruit">
  <button aria-controls="apple">Apple</button>
  <button aria-controls="pear">Pear</button>
</insufferable-tabs>
<div id="apple">An apple.</div>
<div id="pear">A pear.</div>
```

- **It writes:** `role="tablist"` on itself; on each tab `role="tab"`, `commandfor`, `command="--select"` unless the tab names another, `aria-selected`, and the roving `tabindex`; on each panel `role="tabpanel"`, `aria-labelledby`, `tabindex="0"` unless it has one, and `hidden` on all but the selected tab's panel. It gives itself an id when it has none.
- **It reads:** `aria-selected`, `disabled` and `aria-disabled` on the tabs, and watches them, so an app that writes them is followed.
- **It sends:** `--select` from the tab chosen, by a click or by the keyboard.
- **Its default:** selects the tab that sent `--select`, unless the tab cannot be chosen.
- **The keyboard:** the arrows move and select (automatic activation), and wrap; Home and End go to the ends; a disabled tab is passed over; right to left, the arrows follow the reading direction. The keyboard's choice is a click on the tab, so it reaches the app as a command like any other.
- **No tab marked:** the first enabled tab is shown.
- **Without script:** every panel shows and the buttons do nothing.

**Pill tabs,** `<insufferable-tabs class="pill">`: the same element, keyboard and commands, drawn without the strip. Each tab is a pill; the selected one sits on the accent's tint, in the accent, 5:1 in light and in dark. Disabled, a tab is grey and clear under the pointer; selected and disabled, it keeps the line's grey ground, so the choice still shows. A count follows a tab's name.

```html
<insufferable-tabs class="pill" aria-label="Pane">
  <button aria-controls="structure">Structure <data value="26">26</data></button>
  <button aria-controls="log">Print log <data value="2">2</data></button>
</insufferable-tabs>
```

Not built: manual activation, a vertical tab list.
