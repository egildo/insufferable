# Kbd: is the keycap right as it is?

Probe: [`element-kbd.mjs`](../../probes/element-kbd.mjs), Playwright on a Mac: Chromium 153, Firefox 155, WebKit 26.6 ("all").

## The answer

Not quite: a chord copies on five lines in all three engines, and a key ignores `hidden`. `hidden` costs one rule. A drawing that copies on one line exists, but it shows white space typed inside a chord, which today's drops. The paragraph on who listens is owed anyway.

## What I saw

- **Observed, all.** Copied with the keyboard and pasted into a `textarea`, "Press Ctrl+P to print." arrives as `Press / Ctrl / + / P / to print.`, each on its own line. Without the stylesheet it is one line. A lone `kbd` in a sentence copies correctly today.
- **Observed, all.** `kbd hidden`, lone or chord, stays drawn. With `kbd[hidden] { display: none }` it goes. A writer's own unlayered `kbd { display: none }`, as for a phone, already works, because the kit's rules sit in a layer.
- **Read**: no hidden key found in practical-pig or tabularius.

The rules tried, as overrides:

```css
kbd:not(:has(kbd)) { display: inline-block; text-align: center; align-content: center; }
kbd:has(kbd) { display: inline-block; }   /* the brief's version: inline */
kbd > kbd:not(:first-child) { margin-inline-start: var(--ins-kbd-chord-gap); }
kbd > kbd:not(:last-child) { margin-inline-end: var(--ins-kbd-chord-gap); }
kbd[hidden] { display: none; }            /* tried separately */
```

- **Observed, all.** Both versions copy the sentence on one line.
- **Observed, all.** A chord as plain `inline` splits at a line's end, Ctrl above and P below, where today it moves down whole. As `inline-block` it stays whole, and still wraps inside a line too narrow for it.
- **Observed, all.** `inline-block` against today, on `dev/kbd.html` and a menu, at 1280 and 320, both directions, to half a pixel: keys in buttons, menu, tooltip, list and running text did not move. Only the long chord in the narrow box did: its lines sit about 5 px closer (the flex row's gap is lost), and its last key shifts 5 px along the line.
- **Observed, all.** A button's or menu item's text reads `Print / Ctrl+P` with the candidate; today, four lines.
- **Observed, all.** The loss that matters: `<kbd>Ctrl</kbd> + <kbd>P</kbd>`, with spaces round the plus, is drawn like the tight form today (20 px between the keys) and wider with the candidate (27 px).
- **Read** ([compatibility data](https://developer.mozilla.org/en-US/docs/Web/CSS/align-content#browser_compatibility)): `align-content` on a block needs Chrome 123, Firefox 125, Safari 17.4.

**Names.** **Observed**, all, and Chromium's own tree: a button and a menu item are both "Print Ctrl + P", shipped or candidate. Without the stylesheet they are "Print Ctrl+P" where the markup has a space before the key, and "PrintCtrl+P" where it has none, as in a menu item written with a `span`. Engines agree.

**Without the stylesheet** the chord reads as `Ctrl+P` in monospace text (the look is reasoned). **Forced colours**, Chromium and Firefox emulated: each cap keeps a 1 px edge and the thicker foot (screenshot).

**Who listens** (the control). P beside `<button>Print <kbd>P</kbd></button>` runs nothing, with or without `aria-keyshortcuts="P"`; a click does.

**Platforms. Read:** [Google Docs](https://support.google.com/docs/answer/179738) lists `Ctrl + p` for Windows and `⌘ + p` for Mac; [VS Code](https://code.visualstudio.com/docs/getstarted/userinterface) writes `⇧⌘P`, with `Ctrl+Shift+P` in brackets for Windows and Linux. Neither practical-pig nor tabularius draws per platform. The BelType studio does, through `formatChord`, one string such as `⌘↵` for one `kbd`.

## What surprised me

- The candidate is **not simpler**: two margin rules more.
- Mending the copy does not change the name: the spaces round the plus stay.
- A chord in one `kbd`, as practical-pig writes it, has no copying fault.
- Against the copying mend: nobody is known to copy a chord. And nobody is known to hide a key, though `hidden` should work.

## What I could not settle

- **Unknown:** whether anyone copies the shortcuts.
- **Not tried:** restoring the 5 px between wrapped lines without moving a one-line chord.
- **Unknown:** installed browsers, real contrast themes, screen readers.

I would take `hidden` for certain. The copying mend is worth it only if the kit is willing to say: write a chord with no spaces, as every example already does.
