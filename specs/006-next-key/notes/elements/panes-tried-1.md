# Shell, the held pane and the splitter, tried

## The answer

The ready plans for Shell and Splitter repair every case written for them, in all three engines, with one new fault: a second button for a pane, outside the dock, can now close it for good. The waiting plan for the focused pane works as patched, but its words alone do not build it, and it opens a pane unasked on a narrow page with `autofocus`.

## What I saw

“All three” is Chromium 153, Firefox 155 and WebKit 26.6 under Playwright. Probes: [`tried-panes-1.mjs`](../../probes/tried-panes-1.mjs) and [`tried-panes-2.mjs`](../../probes/tried-panes-2.mjs). The changed kit was a copy of my own, built, with its 108 tests passing, and served in place of `dist/` and `dev/` (**observed**).

| Case | As built | Changed |
| --- | --- | --- |
| Shell script before the toolbar's | the closed pane opens | stays closed |
| Far sheet at 390 px, both directions | 45 or 64 to 297 | 0 to 390 |
| Tenth dock button, 500 px high | out of reach | the wheel reaches it |
| `dev/shell.html` at 1013 px | document 130 px | 801 px (the plan says 802) |
| WebKit, 20 round trips | panes lost twice | none lost |
| Press or drag that changes nothing | `change` sent | nothing sent |
| Alt, Control, Command with an arrow | pane moves | left alone |
| Forced colours (Chromium, Firefox) | see below | painted; rest, hover and focus differ |
| Focus held while narrowing (both patches) | letters lost, focus nowhere | pane over, letters kept, Escape reaches the dock button |

As built in forced colours, Chromium painted no grip; Firefox already passed my comparison, so there it proves nothing.

All observed. The controls held: open panes come back, the near sheet is unchanged, a roomy dock does not scroll, a true drag sends `change` once, plain and Shift arrows move, and with the focus in the document every pane closes. The neighbours were unharmed: the toolbar (opens, Escape, `aria-expanded`), a tree row in a held pane, the splitter after a round trip, `dev/studio.html`. The held pane also kept the caret in a `contenteditable`, a field far down a scrolled pane, and one inside a shadow root (**observed**).

## What argues against the plans

**A second button closes the pane for good.** The ready rule treats a pane as closed if *any* button says `aria-expanded="false"`. The toolbar writes only its own buttons. So a button in the document that still says `false` makes the open pane vanish after narrow and wide. Opening it from the dock does not help. As built, the pane comes back (**observed**, all three). The repair I tried is to ask only the dock's button: `buttons.filter((b) => b.closest('insufferable-toolbar')).some(...)`. It keeps the pane, and the script-order case still holds (**observed**).

**The words of the waiting plan are not enough.** I built it from “looks, opens with the dock button as source, puts the focus back”. The letters survive. After Escape the focus is nowhere and the button still says open (**observed**, all three). The patch also needs a `beforetoggle` listener, and writes `aria-expanded` even when unchanged so that the dock listens. The text should name both.

**A narrow page with `autofocus` in a side pane loads with that pane over the document** (**observed** with the patch). Without it every pane closes (**reasoned**, from the code). Here nobody has typed anything. Not counting the first measurement might mend it (untried).

**The dock scrolls only if the shell has a height.** With the kit's own `min-block-size` alone, the tenth button stays 120 px below the window (**observed**). `shell.md` says as much; the CHANGELOG line does not.

## What I had to guess

- `notOurs` is in no patch here. I copied its text from [places](../../elements/places.md#what-the-family-shares) into `keys.ts`.

## What I could not settle

- Playwright's Firefox, dragging past the window's edge: the splitter never heard the release, went to 0, and `change` never came. It does the same as built, and may be the test driver. Try an installed Firefox.
- An app that writes `.value` during a press that moves nothing still gets `change`. `splitter.md` says a script's write sends none. Marginal.
- Not tried: a finger, an input method, a screen reader, installed browsers, the combobox or modal dialog inside a held pane.
