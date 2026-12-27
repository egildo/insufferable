# The maker's tools

## The answer

Only one gap a paragraph cannot mend: the combobox cannot be given a plural in time unless the app filters the options a second time. Direction and shortcuts need an example and a paragraph each. A colour pair or an icon of one's own can be wrong with nothing saying so.

## What I saw

"Observed" means the [probe](../../probes/telling-makers-tools.mjs), in Playwright's Chromium 153, Firefox 155 and WebKit 26.6 on macOS, with the same result in all three unless said.

### Plurals

- **Observed.** With one form in `results`, Polish reads "1 wyników" and "2 wyników". English reads "1 results". The control, "5 results", is right.
- **Observed.** A listener on `document` hears `input` after the phrase is written. It can read the count off the element's list, but its form is used one keystroke late: "1 wyniki", then "2 wynik".
- **Observed.** A listener on the field runs before the element. It is in time, but must filter again with `matches` from `keys.js`: six lines, three only to repeat the element's work. A form reset sends no `input`, so the next opening said "5 wyniki".
- **Observed.** A trick: the late listener changes an attribute on the `datalist`, the element draws again, and the status line gets the wrong phrase, then the right one.
- **Observed.** With no match the status line is emptied, so there is no phrase for zero. With no `results` at all, nothing is written and the console is silent, though the manual says an element missing a word warns once.
- **Read.** `{n}` is replaced by `String(total)` ([combobox.ts](../../../../src/components/combobox.ts)), so an Arabic page gets Western digits. The manual never names `Intl.PluralRules`.

### Direction

- **Observed.** "Champion (2)" in an Arabic page, and "سفرجل (2)" in an English one, are drawn correctly with no markup in a toast sentence, a chip, a table cell, a tree row's name and a combobox option.
- **Observed.** A tab with a count is wrong without `bdi`: the count is drawn on the wrong side of the name. `<bdi>` round the name mends it. `dir="auto"` on the tab does not.
- **Observed.** A plain button and a tree row with a count are right without it. So is one string such as "name: 3" wrong without it.
- **Observed.** The control, a Latin name in an English page, is the same with and without.
- **Read.** W3C's [inline bidi article](https://www.w3.org/International/articles/inline-bidi-markup/) says to wrap text of unknown direction in [`bdi`](https://html.spec.whatwg.org/multipage/text-level-semantics.html#the-bdi-element). `src/` and `dev/` have no `bdi` and no `dir="auto"`.

### Short labels at 320 px

- **Observed.** German and Finnish never widened the page. The toolbar wrapped to two rows and the dialog's footer to three, with nothing cut.
- **Observed.** The segmented control clipped its third choice, "Monatsansicht" by 23 px and "Kuukausinäkymä" by 28 px. Its document admits clipping only for one over-long word.
- **Observed.** The calendar did not change: its buttons are icons, and the app's words are their names.

No translator checked the translations.

### Keyboard labels

- **Observed.** A menu item's name includes its `kbd`: "Print ⌘P", "Save Ctrl + S". With `aria-hidden` on the `kbd` and `aria-keyshortcuts` on the button, Chromium gives the name "Copy link" and the shortcut "Meta+L" apart.
- **Observed.** Pressing Meta+L or Control+S did nothing. `navigator.platform` said "MacIntel" in all three; `navigator.userAgentData` exists only in Chromium.
- **Read.** [`aria-keyshortcuts`](https://www.w3.org/TR/wai-aria/#aria-keyshortcuts) only declares a shortcut; "Authors MUST handle scripted keyboard events" for it. The kit joins none of the three: the app chooses, writes and listens. [`dev/menu.html`](../../../../dev/menu.html) writes ⌘ for every reader.

## The other errands

Read from the source. "Run" marks what I also tried with `node`.

| Errand | Where the author finds it | Copy as it stands? | Fails out loud when wrong? |
|---|---|---|---|
| Add a word an element needs | Manual sections 5 and 8; the element's document | Yes, the markup | Calendar warns once. Combobox is silent (observed) |
| Make an id | Manual section 6, a counter inside the example element | Yes, inside an element | No |
| Walk a list by keyboard | `keys.js`; manual section 6 | Yes | No: `nextIndex('Down', …)` returns -1, as for any other key (run) |
| Compute a date | `dates.js` is exported; only `calendar.md` mentions `dates.ts`, and shows no import | No example. No "today" function | No: `addDays('nonsense', 1)` returns "nonsense". Formatting an ISO date without `timeZone: 'UTC'` shows the day before in New York (run) |
| Hear a command, a refusal, a reset | Manual section 4; `commands.js` | Yes for hearing and cancelling. No reset example | No. A reset is a plain button or the form's own, not a command |
| Add an icon of one's own | Guide, "Your icons"; manual section 6 | Yes | An unknown name stops the build. A typo in markup warns only with the icon script. A filled SVG on a 512 grid makes a glyph about 21 em wide, silently (run) |
| Check a pair `color.ts` does not list | Manual section 10 says to; `color.js` exports `contrast` | No example | No: `failures()` ignores an app's roles, here at 1.16:1 (run). The build gates only the listed pairs |
| Follow a colour override by hand | Guide, step 1, and "what you should keep" | Yes | No. The config's `light` and `dark` files are not measured either: the gate runs inside theme generation, before they are composed ([config.mjs](../../../../scripts/config.mjs), [theme.mjs](../../../../scripts/theme.mjs)) |
| Draw a specimen page | `insufferable init` writes a starter; `dev/` is not in the package | The starter only | No |
| Draw a component for FigCraft | `src/components/*.component.kdl`; the format is Toghen's | As a model; no script for an app's files | The format says it refuses mistakes; not run |

`package.json`'s `files` leaves out `manual.md` and `guide.md`.

## What surprised me

- The brackets held. The count after a tab's name is what breaks.
- Neither surprising result happened: no listener is in time without filtering twice, and nothing catches an app's wrong pair.

## What I could not settle

- What a screen reader says when the status line changes twice at once, or whether it reads `aria-keyshortcuts`.
- What a Windows browser reports: every engine ran on macOS.
- Whether an app's `light` override with a bad pair really builds. One scratch build would settle it.
