# Data model: The basic components, presented and documented

## The groups

The index's navigation, and the scope of each lane. A name is the stylesheet's.

| Group | Elements |
|---|---|
| Basic, 22 | button, link, field, choice, listbox, segmented, disclosure, dialog, popover, tooltip, table, divider, callout, tag, count, chips, status, tabs, toolbar, menu, icon, kbd |
| Structure, 5 | shell (the splitter in it), tree, properties, choices, log |
| Occasional, 13 | avatar, breadcrumb, calendar, card, combobox, drawer, empty, meter, pagination, progress (the spinner in it), skeleton, slider, toast |

Other pages, outside the groups: the index, the demo, the type specimen, the studio benchmark, the shadow proof.

## An element's files

| File | Today | After |
|---|---|---|
| `tokens/<element>.tokens.json` | 40 | 41, with `kbd` |
| `src/components/<element>.css` | 39 | 40 |
| `src/components/<element>.ts` | the custom elements | unchanged |
| `src/components/<element>.component.kdl` | 53 files | 55, with count and `kbd`; the field's extended |
| `src/components/<element>.md` | none | one per section of the Elements chapter |
| `dev/<element>.html` | 36 of 39 | 40 of 40 |

## Where a name differs

The specification's heading, the stylesheet and the page do not always share a name. The document takes the
stylesheet's name; its heading keeps the words.

| Heading | Files |
|---|---|
| Checkbox, radio, switch | `choice` |
| Segmented control | `segmented` |
| Choice rows | `choices` |
| Property rows | `properties` |
| Empty state | `empty` |
| Log | `log`, with no page today |
| Splitter | inside `shell` |
| Spinner | inside `progress` |

The splitter and the spinner each have a section and no stylesheet of their name. Their documents are
`splitter.md` and `spinner.md`; their page is the page of the stylesheet they live in.

## What moves out of `specs.md`

The 41 sections of the Elements chapter. Each heading stays, with one line that says what the element is and a
link to its document, so every anchor holds. Two links inside the chapter, to the building of an app's stylesheet
and to the count, become links across files.

## The figures to correct

Twelve, on nine lines of the chapter: the icon's size, the button's height, the dialog's width and its two
variants, the tag's and the dock's type size, the shell's two widths, the side pane's two bounds, the drawer's
width. Each becomes its token's name, with the value after it.

## The pages that name the themed demo

The index, the guide, the specification and the manual, one line each. The archive names it twice and is left.

## What the keycap reads

| Key | Role |
|---|---|
| type | `typography.caption` |
| text | `color.text.1` |
| ground | `color.fill` |
| edge, all round | `color.line` at `border.1` |
| edge, below | the same colour at `border.2` |
| corner | `radius.1` |
| padding, inline | `space.1` |
| least width | `size.icon`, so that a single letter is a square |

Proposed; the lane fixes it under the contrast gate and by eye beside the studio's three.
