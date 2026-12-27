# Finding a command

Probe: [`working-finding-a-command.mjs`](../../probes/working-finding-a-command.mjs), Playwright on a Mac: Chromium 153, Firefox 155, WebKit 26.6 ("all").

## The answer

A shortcut and a command search stay second roads until an app gives a command no button. A split button's menu is usually the only road to what it holds, and it is reached well. A menu at the pointer is the worst to make the only road.

| Road, if the only one | Who is left out |
| --- | --- |
| Split button's menu | nobody by construction: two named buttons |
| Menu at the pointer | **unknown** for touch and dictation; keyboards with no menu key; anyone who does not guess it |
| Shortcut | touch, anyone not knowing the key, anyone whose system or browser takes it |
| Command search | anyone who cannot name the command; everyone without script |

## What I saw

**Split button**

- **observed**, all: today's markup gives two named buttons; Down on "More ways to print" opens the menu; Escape and choosing return focus to it.
- **observed**, Chromium, Firefox: in `insufferable-toolbar` the arrow loses its Tab stop; Right reaches it and Down still opens.
- **observed**, all, **a fault**: in a vertical toolbar, Down on the arrow moves focus to "Print" *and* opens the menu; Escape lands on "Print". The menu ignores `defaultPrevented`.

**Menu at the pointer**

- **observed**, all: a right click opens the menu on button down and **closes it on release**, so today's menu does not serve. **reasoned**: popover light dismiss.
- **observed**: with the row as source it sits under the row's left edge, 400 px from the pointer; without one, near a window corner that differs by engine. It is unnamed unless the app writes `aria-label`.
- **observed**: Shift+F10 sent no `contextmenu` in any engine. The `ContextMenu` key sent one in Chromium only: `target` the focused row, `clientX`/`clientY` the row's centre (348, 109), `button` -1, `pointerType` "mouse".
- **read**: from a keyboard or voice, `pointerType` [must be empty](https://www.w3.org/TR/pointerevents3/#the-click-auxclick-and-contextmenu-events); this one differs.
- **reasoned**: cancelling removes the browser's whole menu: "open in new tab" on a link, "copy" on selected text. The app must let those through. **read**: Firefox shows its own anyway on [Shift with right click](https://developer.mozilla.org/en-US/docs/Web/API/Element/contextmenu_event).

**Shortcuts**: one page listener for `k`, Control+K, Command+K, F2.

| Focus in | What the listener met |
| --- | --- |
| text field | all unclaimed: `k` is typed and the app acts; Control+K also deletes to line's end in Chromium and WebKit |
| tree with a node beginning K | `k` is `defaultPrevented` |
| tree without one, table `grid`, button, open menu, modal dialog | all unclaimed |

- **observed**: so `defaultPrevented` says what a widget used this time, not what it would take. Listener removed, nothing ran.
- **read**: WCAG wants a single-character shortcut [turned off, remapped or active only on focus](https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts.html), partly for speech software.
- **read**: shortcuts [never replace](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/#keyboardshortcuts) ordinary access. [`aria-keyshortcuts`](https://www.w3.org/TR/wai-aria-1.2/#aria-keyshortcuts) only announces. [`accesskey`](https://html.spec.whatwg.org/multipage/interaction.html#the-accesskey-attribute) lets the browser pick modifiers.

**Command search**: `dialog`, `search`, combobox, a script that clicks the named button.

- **observed**: choosing runs the command; focus and selection return to the document.
- **observed**, **the first failure**: in Chromium and Firefox the command **runs twice**. The element sends `change`, then closing the dialog blurs the field and sends another. Emptying the field first cures it.
- **observed**: free text also sends `change`; a misspelling fails silently.
- **observed**: an unavailable command needs `<option disabled>`, which is skipped. Firefox leaves it out of `datalist.options`, so the combobox shows "No commands".
- **observed**: a shortcut can only be text in the option's `label`, with no `kbd`.

**Full toolbar**, **observed**: at 320 px it wraps; every button stays reachable.

**Prior art**, **read**: [Google Docs](https://support.google.com/docs/answer/179738) lists its shortcuts and has a "Tool finder" (Alt or Option with `/`), listing Windows and Mac apart. [VS Code](https://code.visualstudio.com/docs/configure/keybindings) lets any shortcut be changed or removed; its [palette](https://code.visualstudio.com/docs/getstarted/userinterface) reaches all functionality, and Mac symbols come with Windows words in brackets.

## What surprised me

The self-closing menu and doubled command. The split button needs nothing new.

## What I could not settle

- Whether long press or dictation raises `contextmenu`: needs devices.
- Shift+F10 on Windows or Linux.
- Whether `popover="manual"` or opening on release keeps the menu open.
- Which keys an installed browser or screen reader takes first.
- Whether Docs' keys can be changed.
