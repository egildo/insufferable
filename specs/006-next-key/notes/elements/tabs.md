# Tabs: keys, a form, names

## The answer

All four faults are real and `tabs.ts` cures each, except a press before the script arrives, which only markup cures. The type is worse than reported: in a form, a type-less tab does nothing once the script has arrived. The unavailable rule works if the arrows do not click the tab they cannot choose.

## The patches

```ts
// 1 and 2, first lines of #onKeydown
if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;

// 3, in #sync, beside set(tab, 'role', 'tab')
if (!tab.hasAttribute('type')) tab.setAttribute('type', 'button');

// 4: `let minted = 0;` beside `count`, and
if (!tab.id) tab.id = `${this.id}-tab-${++minted}`;

// 5, in #sync, replacing `const stop = …`
const reachable = tabs.map((tab) => !tab.disabled);
const stop = reachable[selected] ? selected : enabled.includes(true) ? enabled.indexOf(true) : reachable.indexOf(true);

// 5, in #onKeydown
const next = nextIndex(event.key, current, tabs.map((tab) => !tab.disabled), this.matches(':dir(rtl)'));
// …
if (isEnabled(tabs[next])) tabs[next].click();
```

## What I saw

**Observed**, unless marked: [`element-tabs.mjs`](../../probes/element-tabs.mjs), Chromium 153, Firefox 155, WebKit 26.6.

**Modified keys.** Shipped: Alt, Control and Meta with Left, Right, Home and End are all cancelled and another tab is chosen. Patched: none is cancelled. In WebKit, Control+Left and Meta+Left then went back a page. Plain keys, both directions, are unchanged. Shift with any of the four still chooses; I left it.

**A key already taken.** Shipped, the strip moves though a listener on the document or the tab has cancelled Right; patched, it stays. **Read**: I found nobody who meets this in the two tools. Take the line.

**The type, in a form.**

| Type-less tab | Click | Enter in a text field |
| --- | --- | --- |
| before the script | submits | submits, with the first tab as submitter |
| after, shipped | no submit, no command, no selection | Save; in Firefox nothing |
| after, patched | selects | Save |

**Read**: HTML gives a button with no `type`, inside a form, [no activation at all](https://html.spec.whatwg.org/multipage/form-elements.html#the-button-element) once it has `command`: it returns before the command step. An authored `type="submit"` stands. Only an authored `type="button"` is right before the script, so examples should write it.

**Ids.** Shipped: a tab put in front repeats `-tab-0` and the old first panel is named by the new tab. A tab moved to another strip, then one added, repeats `-tab-1`. Replacing the first repeats nothing, but the orphaned panel is named by the newcomer. Patched: no repeats; the orphaned panel points at nothing. Authored ids stay. **Read**: neither tool relies on `-tab-` and a number.

**Unavailable, patched.** `disabled` is still passed over. The arrows reach `aria-disabled`: focus moves; selection, panel and tab stop stay; no command is sent. Enter and Space send `--select` and the element refuses, so the app can say why. The focus ring is drawn.

| Case | Shipped | Patched |
| --- | --- | --- |
| Selected tab unavailable: Tab enters at | first available tab | the selected tab |
| All `aria-disabled` | no tab stop | one stop |
| All `disabled` | no tab stop | no tab stop |

With none marked and all unavailable, no panel shows.

From a refused tab there is one extra stop, on the selected tab: Shift+Tab reaches it when it stands before, Tab when it stands after; otherwise focus leaves the strip. Lichen in `dev/tabs.html` does the same today.

## What surprised me

- **Clicking on arrival would break the rule.** An app that cancels `--select` and does not check `aria-disabled` would hear, and might obey, a command it never heard before. Hence the last line of patch 5.
- `nextIndex` needs no change: it takes the list it is given. The rule must be written into toolbar and menu too, or they will differ.
- **Reasoned**: arrowing from a refused tab back to the selected one sends `--select` for a tab already selected. Home on the first tab does so today.
- **Observed**: a selected, unavailable tab, once left, cannot be chosen again.
- **Read**, not run: Practical Pig's global keymap does not ask `defaultPrevented` here, so Home on a tab would also reset its view.
- The [APG](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/#focusabilityofdisabledcontrols) keeps unavailable tabs focusable in its own convention, not as a requirement.
- [`tabs.md`](../../../../src/components/tabs.md) would need new Writes, Reads and Keyboard lines.

## What I could not settle

- What installed, older browsers do with a type-less command button.
- What a screen reader says on a refused tab.
- Whether the extra stop matters; moving the stop with focus is untried.
- Toolbar and menu in a form were not run.
