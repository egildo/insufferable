# Segmented: does anything need more than a sentence?

## The answer

Yes, for width: even short English words clip, five of them in a narrow pane. `flex-wrap: wrap` on the group cured every case measured and left “List | Grid” untouched in three engines. The hidden question needs words in the document, and forced colours need a mark.

## What I saw

Observations come from [element-segmented.mjs](../../probes/element-segmented.mjs): Playwright Chromium 153, Firefox 155, WebKit 26.6. German and Finnish are unchecked by a translator.

### Long words

- **observed** At 320 px, Monatsansicht shows as “Monatsansi”, 29 px past the edge. It can be pressed and reached by arrow, and its name is whole in the tree.
- **observed** In a 240 px pane none of its letters show.
- **observed** Five words (Names, Lines, CSV, Refs, Ids) fit 296 px. At 207 px “Refs” is half gone and “Ids” is wholly outside. **reasoned** Those are the kit's side pane at rest and smallest. practical-pig was not run.

| Override | German, Finnish | Five words, 207 px | “List \| Grid” | Price or limit |
| --- | --- | --- | --- | --- |
| nothing | clipped | clipped | same | |
| `hyphens: auto` | two lines, whole | clipped | same | needs `lang` and a dictionary; also splits “grow-er” in the kit's example |
| `break-word`, segments shrink | words spill | words spill | same | cannot break inside a flex label |
| the same, label as a block | broken without hyphen | letters stacked | same | crushes “Grower” beside a long sentence |
| `flex-wrap: wrap` | third word on a second row | second row, whole | same | rows are ragged and unseparated; long-text examples stack |
| wrap, rows filled | whole | whole | **wider** | fails |
| `fieldset.choices` | whole | whole (at 240) | n/a | rows, 178 to 284 px tall |

- **observed** `overflow-wrap: anywhere` breaks “List” into letters, so the control can fail.
- **observed** Right to left is alike. With no `lang`, `hyphens` does nothing. All three hyphenated Finnish here, on macOS.
- **reasoned** A word wider than the group would still clip.

### The hidden question

| Use | Legend | Visible | Can a stranger tell? (**reasoned**, my reading) |
| --- | --- | --- | --- |
| tabularius | What the tree shows | Record, Shadow | No. Nothing nearby says it; hover titles do, for a pointer |
| practical-pig | Format | Names, Lines, CSV… | Yes: “Hand back” above, the shaped text below |
| kit | View; Show; Sort | List, Grid; All, Ripe; By… | Yes |

- **read** [segmented.md](../../../../src/components/segmented.md) says only that a visible label is the page's. The `aria-labelledby` markup is on the [page](../../../../dev/segmented.html) alone.
- **observed** With the page's markup the group is named “View”, once. The words also appear twice as plain text: the `span` and the hidden legend. Without the attribute the legend names the group. No case gave a missing name.
- **observed** Clicking the visible words does nothing.

### Forced colours (emulated, Chromium and Firefox)

| Variant | Pixels that mark the choice | Look |
| --- | --- | --- |
| as shipped | 0 | nothing tells the chosen segment, or the focus |
| `ring` rule only | 0 | focus shows, choice does not |
| plus 3 px underline | 63 | slight, clear, unlike the ring |
| plus inside edge, `outline: 2px solid currentColor; outline-offset: -4px` | 268 | strong and apart from the ring, but a box round “List” reads like a focus at rest |

- **observed** In the components layer the `ring` rule erases the edge, except while focused.
- **observed** A disabled group looks like a live one.

### Around a form

- **observed** Reset loses a choice set by script without `checked`: nothing is sent. practical-pig's group is in no form.
- **observed** With nothing chosen, nothing is sent. Tab and Shift+Tab both land on the first segment and choose nothing (Chromium, Firefox).
- **observed** After submit and Back, a choice written in the markup returns. A script-built one did in Chromium only.

## What surprised me

- “Keep the words short” is not enough: the number of segments clips too.
- The state table alone is too weak a control.
- The shipped forced-colours mark is not “nearly alike” but identical.

## What I could not settle

- Whether a screen reader says “View” two or three times.
- What a real Windows contrast theme paints.
- Safari: Playwright's WebKit skipped the radios on plain Tab.
- Hyphenation on Windows or Linux.
- Whether a wrapped bar still reads as one control (`SHOTS=` remakes the pictures).
