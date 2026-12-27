# Dialog: leaving it, and what the page promises

## The answer

The document is right about closing and wrong about what is left: the focus, `returnValue`, the dialog that is not modal. The example keeps her paragraph, but its obvious repair makes Enter press Cancel.

## What I saw

Observed, [probe](../../probes/element-dialog-leaving.mjs): Playwright's Chromium 153, Firefox 155, WebKit 26.6, the kit's stylesheet, the published markup. Alike unless said. The shade ignores clicks.

| The sentence or example | What happens | True, and as short |
| --- | --- | --- |
| "hands it the focus back to what had it before" | Lost if the opener is removed, hidden, `disabled` or in the kit's menu, and in WebKit after a click. A keyed opener that stays gets it | "It returns focus to whatever had it at opening, if that can still take it." |
| "to the first control that can take it or to the one marked `autofocus`" | The example lands on Close, not Title. In an alert a link takes it from Keep it, as does a scrolling list in Chromium. `autofocus` wins | "It focuses the `autofocus` element, else the first that can take it, often Close." |
| "`returnValue`, the value of the form's button that closed it" | Save, reopen, Escape: still `save` in Firefox and WebKit, empty in Chromium. In the published alert: Discard, reopen, Escape, and an app discards twice (Firefox, WebKit) | "A valued button sets `returnValue`; clear it on opening, since it lasts." |
| dev page: "nothing for Escape and the close command" | True only because its script clears it | "Escape and Close give no new value." |
| "`close` and `cancel`" (under Sends) | `beforetoggle` and `toggle` are sent too | "`beforetoggle`, `toggle`, `cancel`, `close`." |
| "which the app may cancel to keep it open" | A second Escape with nothing between closes. The buttons send no `cancel` | "It can refuse, though not every Escape." |
| "Tab moves only among the dialog's controls" | It leaves them after Save in Chromium and Firefox; WebKit stops on the dialog itself | "Tab does not reach the page behind." |
| "The platform has no command that opens a dialog without making it modal" | `toggle-popover` on `<dialog popover="manual">` does; see below | "No command calls `show()`." |
| "only script opens one, by `show()`" | `<dialog open>` in markup is open and not modal, and `command="close"` closes it | "No command calls `show()`; `open` in markup shows one." |
| The example's field, outside the form | Enter does nothing; the form's `FormData` is empty. Inside the form, Enter presses Cancel | Say Enter saves nothing |
| The example's Cancel | Keeps the typed words, as does every way out | "Closing keeps what was typed." |

**Remedies for `returnValue`.** Clearing on `beforetoggle` works. Price: a script, and Safari 26 ([data](https://github.com/mdn/browser-compat-data/blob/main/api/HTMLElement.json)). Listening to `submit` works too. Price: a dismissal sends nothing.

**`request-close` on the header's button.** It adds a `cancel`, which a refusing app can now stop. Price: a browser that knows `command` but not this value has a dead button. Read, [compat data](https://github.com/mdn/browser-compat-data/blob/main/html/elements/button.json): `commandfor` Chrome 135 (April 2025), Firefox 144 (October 2025), Safari 26.2 (December 2025); `request-close` the same except Chrome 139 (August 2025). [`closedby`](https://github.com/mdn/browser-compat-data/blob/main/html/elements/dialog.json): Chrome 134 (March 2025), Firefox 141 (July 2025), Safari 27.3 (14 December 2026).

**The popover dialog.** No script is needed. Escape, `command="close"` and the form's buttons all leave it open; `hide-popover` works. It is fixed mid-window, unlike `show()`. The shadow stays. It has no `open`, so the kit's column and gap are lost. Focus falls to the body. A plain `popover` closes on Escape and returns focus, but also on a click outside (reasoned).

**A status line outside a modal dialog** is inert, and absent from Chromium's accessibility tree (`activeModalDialog`). One inside is present.

**"Discard the draft?"** is asked in `dev/dialog.html` (five places, one Arabic), `dialog.component.kdl` (the drawing), `dev/index.html`, `dev/button.html`, `dev/demo.html` and `examples/app/index.html`. Where something is lost: "Delete the Quince notebook?", "All fourteen pages go, for you, Ada and Bruno. No copy is kept.", buttons Cancel and Delete the notebook.

## What surprised me

The map says `returnValue` keeps an old answer after Escape. Not in this Chromium: the [standard](https://html.spec.whatwg.org/multipage/interactive-elements.html#close-the-dialog) keeps it (read). The markup contradicts neither recipe.

## What I could not settle

Installed Chrome's `returnValue`; a screen reader on the status line.
