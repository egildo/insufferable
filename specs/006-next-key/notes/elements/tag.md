# Tag: scout's note

## The answer

The tag stays a quiet word where it is used today, but a hidden tag is still drawn, and its capitals reach Chromium's accessibility tree, so "spoken as written" is untrue. Sorting, type-ahead and names need no change.

## What I saw

[`element-tag.mjs`](../../probes/element-tag.mjs). All three: Chromium 153.0.8010.12, Firefox 155.0 and WebKit 26.6 under Playwright.

**Hidden**

- **observed** (all three) A hidden tag is drawn: with a word 58 by 19 px, empty 18 by 2 px (a stray dash). Button and menu item are `none` in their plain places.
- **observed** Practical-pig's inspector head (`pick.html` 388, 1836), on our stylesheet, shows that dash when nothing is picked. **reasoned** Its 0.5.1 tag is filled, so an upgrade brings the dash.
- **observed** (all three) The tag is far from alone (list below).
- **read** Workarounds: `practical-pig/app/pick.html` 92, 143, 183, 195, 199, 215; `welcome.html` 13; `BelType/studio-app/src/chrome/studio.css` 13, 130; `tabularius/src/inspect/page.css` 405.

**Capitals**

| | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| `textContent` | String | String | String |
| `innerText` | STRING | STRING | STRING |
| selection as text | STRING | String | STRING |
| accessibility tree | STRING (**observed**) | transformed (**read**, **reasoned**) | VoiceOver reads it transformed (**read**) |
| copied text | STRING (**reasoned**) | String (**observed** as drag data) | STRING (**read**) |

- **observed** Without the class every reading is "String". `window.find`, standing in for find-in-page, matches.
- **read** [CSS Text](https://drafts.csswg.org/css-text-3/#text-transform-property) says the transform "must not affect the content of a plain text copy & paste". Sources: WebKit bugs [43202](https://bugs.webkit.org/show_bug.cgi?id=43202) (copy) and [165088](https://bugs.webkit.org/show_bug.cgi?id=165088) (VoiceOver), both open; Firefox on [copy](https://bugzilla.mozilla.org/show_bug.cgi?id=35148) and on its [tree](https://bugzilla.mozilla.org/show_bug.cgi?id=1541668), whose fix names only other transforms.

**In a name**

- **observed** (all three, Playwright's computation) "Quince paste Draft". **observed** (Chromium's tree) "Quince paste DRAFT", "Champion RIPE", "SECTION Intro". Spaces appear even unwritten.
- **observed** (all three) Type "p" in a tree and it finds Paola, not Paragraph. Without the class it finds the Paragraph. Not so if tag and name share a wrapper in the row.
- **observed** (all three) A sorted column takes the tag into the key: Champion Belle comes before "Champion Ripe", and "New Bereczki" sorts under N. With the name in `<data value>`, the name alone decides. **read** No app I read sorts a column with a tag: tabularius's tables have no `aria-sort`.

**Grounds** (all three, words only; light / dark)

| Ground | Ratio |
| --- | --- |
| surface, card, hovered or checked row, callouts, unfocused selected tree row, disabled button | 4.67 to 6.73 |
| focused selected tree row (takes the row's ink) | 7.89 / 8.37 |
| plain button held down | **3.86 / 4.01** |
| solid button | **3.41 / 2.21** |
| pressed button | **1.55 / 1.24** |

No app I read puts a tag in a solid or pressed button. In plain buttons (`welcome.html` 46, `pick.html` 2079), the held state passes.

**Long and narrow** (all three, **observed**)

- 19 px in a line of 24 to 25. Five words drop below the name at 320 px and become a tall outline in 120 px; the page does not overflow.
- "IfcBuildingElementProxy", about 192 px, does not break: a 180 px pane scrolls sideways, a 240 px one does not.
- Forced colours, emulated, keep words and outline in Chromium and Firefox. WebKit: **unknown**.

## The documents

- `dev/tag.html`, "The fill for its ground": false. It is an outline on a clear ground.
- "Spoken as written" (`tag.md`, `dev/tag.html`, `tag.css`): untrue in Chromium's tree and WebKit's VoiceOver.
- `dev/tag.html`, "stays on one line beside its name": it stays whole, but moves below.

## The boundary

- **Status mark**: a state told by shape. `pick.html` 1573 has a `small.status` and a tag with the same word.
- **Chip**: a value the person can take away, with its own button (`dev/chips.html`). Tabularius's `code.chip` git tags (`app.js` 1676) have none.
- **Count**: a number of things, in `<data value>` (`pick.html` 391, "In the IFC").
- **Button**: does something when pressed (`welcome.html` 46, Forget beside "gone").

## What surprised me

- **observed** Much of the kit ignores `hidden`, even `button` in some places.
- **reasoned** Clipboard and tree would differ only in Firefox.

## What I could not settle

- **unknown** What screen readers say; try VoiceOver.
- **unknown** The real clipboard in Chromium and WebKit: the probe leaves yours alone. One paste by hand would settle it.

## Survivors of `hidden`

**observed** (all three, same count) The markup of every `dev/` page, without script, each element given `hidden` in turn; popovers and dialogs opened. Computed `display` stays other than `none` for:

| Component | Stays drawn |
| --- | --- |
| avatar | `img.avatar`, `span.avatar`, `ul.avatars`, its `li` |
| breadcrumb | `ol.breadcrumb`, its `li` |
| button | `button` only inside `ul.pagination`, `li > button` cards, a sort header and calendar days (plain `button` is `none`) |
| calendar | `insufferable-calendar`, its `header`, its day `button` |
| callout | `[role=note]`, `[role=alert]` |
| card, empty, skeleton | `.card`, `.empty`, `.skeleton`, the empty's `p.row` |
| chips | `ul.chips`, its `li` |
| choice, field | `label` (also in choices and segmented) |
| choices, properties, segmented | the `fieldset`, `.property`, the notice's inner `div` |
| combobox, table, tabs, toolbar, tree, shell | the custom element itself |
| dialog, drawer, popover | only while open: `dialog`, `div[popover]`, `section[popover]`, `insufferable-menu`; also their `header`, `footer`, `form` |
| disclosure | `details`, `summary` |
| icon | `insufferable-icon` |
| kbd | `kbd` |
| log | `ol.log`, its `li` |
| meter, progress | `meter`, `progress`, `progress.spinner` |
| pagination | `ul.pagination`, `li > a`, `li > button` |
| pane | `header`, `hgroup` inside a pane |
| status | `small.status` |
| tag | `small.tag` |
| toast | `.toasts`, `.toast` |

Not on the list, so hidden is hidden: plain `button`, menu item, the pane itself, `hr`, inputs, text links, counts. Rows drawn by script (tree rows, combobox options) were not tried.
