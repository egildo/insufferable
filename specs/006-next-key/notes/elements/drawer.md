# The drawer: scout's note

Probe: [`element-drawer.mjs`](../../probes/element-drawer.mjs). Playwright's Chromium 153, Firefox 155, WebKit 26.6.

## The answer

The modal drawer is right for the first person: nothing was lost or hidden. Three of our sentences send the second one to it, and on a full-width page they are wrong: opened with `show()` it covers the end of every row, ignores Escape and scrolls away. What is owed is words and the examples' buttons.

## What I saw

**Modal**

- **Observed.** At 1280, 390 and 320 px, both edges, a left-to-right page, a right-to-left page and a right-to-left box: whole, flush, as tall as the window, border towards the page, opened and left by key and by click. No sideways scroll during the slide (the control gave 100 px).
- **Observed.** After Escape, at 20, 50, 150, 300 and 450 ms, the focus is on the opener, in sight by hit test; Tab and typing reach the next field; Enter presses the opener and the drawer comes back. Clicks reach the page, covered or not. While open, the same clicks reach nothing. With reduced motion, the same.
- **Observed.** A button inside the leaving drawer does not take a press made right after Escape.
- **Observed.** The exit is drawn only in Chromium (about 350 ms to `display: none`). In Firefox and WebKit the drawer and its shade are gone at once. `drawer.md` promises the slide out: true in one engine of three.
- **Observed.** Escape then Enter, 0 to 300 ms apart: open, in place, focus inside.
- **Observed.** The long example's last field, reached by Tab, is 13 px clear of the footer at 1280×700, 390×600 and 320×450.

**Not modal, `show()`**, twelve rows with a button at the far end

- **Observed.** At 390, 768, 1200 and 1920 px all twelve buttons are under the drawer. With an `aside`, none.
- **Observed.** Focus jumps into the drawer. Escape does nothing. From the opener, Tab goes through all twelve covered buttons before reaching the drawer, each focused and unseen.
- **Observed.** It is `position: absolute`, not fixed: scrolled 900 px, it is wholly above the window.
- **Observed.** `show()` widens the page by 322 px while it slides, in all three; `close()` does so in Chromium.
- **Observed.** The sentence "a panel the page can be read beside" holds only if the page's content stops 322 px short of the edge. With a centred column of 40rem: covered at 1200, clear at 1300 and 1400 (from 1284, by arithmetic). The kit's body is full width: no width serves it unless the content is short.

**The examples**

| Button | Does | Its word promises | In a form (no `type`) |
| --- | --- | --- | --- |
| Close (cross) | closes | that | dead |
| Reset | closes; variety and box stay | the defaults back | dead |
| Show 12 recipes | closes; the number is fixed text | apply and show | dead |
| Cancel | closes; the box stays ticked | discard | dead |
| Done | closes | that | dead |

- **Observed.** Dead with a form outside or inside the drawer; `type="button"` revives them. **Read**: [the button's activation](https://html.spec.whatwg.org/multipage/form-elements.html#the-button-element) returns early for a button with a form owner and no `type`.
- **Observed.** In a form, `type="reset"` with `command="close"` resets and stays open: what Reset should do. It needs a form.

**Sentences that offer it for use together with the page**

- [`drawer.md`](../../../../src/components/drawer.md), line 20: "a panel the page can be read beside".
- [`drawer.tokens.json`](../../../../tokens/drawer.tokens.json), line 4: "for what sits beside the page rather than over it".
- [`manual.md`](../../../../manual.md), line 99: "A panel beside the page, the page still readable".
- Near: [`dialog.md`](../../../../src/components/dialog.md), line 59: the page “stays usable” behind a `show()` dialog.

## What surprised me

- In Chromium a press on the still painted, leaving drawer reaches the page beneath. The person acts on what they cannot see.
- Against “keep”: a stated feature is Chromium's alone.

## What I could not settle

- I found no case for a non-modal drawer that an `aside` or the shell's pane cannot serve.
- Installed Safari and Firefox, a screen reader, a finger: unknown.
