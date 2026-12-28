# What a theme can change, and what still holds

The contract for the first task of phase 3, [as the order asks](../../docs/next/3-theme.md#before-the-first-parallel-change). It covers colours only, because that is where a build could succeed and leave words nobody can read. The patch is in the kit since 28 December, and [the two questions it raised](./decisions.md#two-about-the-theme) were ruled the same day, as recommended. The look of the default belongs to phase 5.

A few words first. A **role** is a colour named by its job: `accent` marks what is chosen, `text.2` is the quieter text, `surface` is the page. A **tint** is the faint ground of a chosen row, `accentTint`. The **palette** holds each hue in twelve **steps**, from 25, nearly white, to 950, nearly black, and a role points at a step. A **resolver** is the file that says which token files are read, and in what order.

## The two faults

**The build measured too early.** The generator measures the colours it makes. The app's own files come after, and nobody measured again. A `light` file that gave the text the colour of the page built without a word, at 1 to 1 ([the experiment](../../docs/next/3-theme.md#a-contrast-check-with-a-surprising-result)).

**The list of pairs was short.** `src/color.ts` names which colour stands on which. I painted every role a colour of its own and walked the 46 pages of `dev/`, at rest, under the pointer and pressed, in light and in dark ([probe](./probes/theme-pairs.mjs)). Words meet a ground in 27 ways. Six were not measured for words:

| Words | On | Where | Light | Dark |
| --- | --- | --- | --- | --- |
| `text.2` | `accentTint` | the quieter line of a checked choice; a tag or code in a selected row | 4.79 | 6.43 |
| `accentDeep` | `accentTint` | the letters of an avatar | 12.88 | 12.80 |
| `onAccent` | `accentStrong` | a pressed button under the pointer | 10.71 | 10.80 |
| `onAccent` | `accentDeep` | the same, held down | 13.67 | 13.41 |
| `accent` | `raised` | a link on a card; it was measured as a ring, at 3 | 7.83 | 6.64 |
| `accentStrong` | `raised` | the same link under the pointer | 10.63 | 8.57 |

All six hold in our own colours. Only the first can be broken by a brand: a very pale one, in dark. The yellow of our own test gives 4.26, where words need 4.5. A brand given as a hue alone is safe: of 24 around the circle, none fails. A brand pinned to an exact pale colour is not. At a lightness of 0.90 or more it fails whatever its hue (24 of 24 tried), at 0.85 for some (5 of 12), and at 0.80 for none.

## What the build promises, by how the app sets its colours

| The app | Colours measured | If a pair falls short | Before the patch |
| --- | --- | --- | --- |
| Sets a role in its own CSS | None | Nothing is said, and whoever writes the colour checks it | The same |
| Has a `theme` in its config | The generated ones, then all of them again at the end | The generator moves the brand along its ramp and says so. If that is not enough, the build stops | The generated ones only |
| Adds `tokens`, `light` or `dark` files | The colours as they end up | The build stops before the stylesheet. Nothing is moved | None |
| Names its own `resolver` | The same | The same | None |

**The guarantee ends** in four places. The app's own CSS comes after the build. A token of one element, `ins.tag.color`, can be pointed at a role that never stood on that ground. A colour of the app's own group has no pair we know. And a ratio says nothing of a ring that is cut off, of forced colours, or of a word laid over a picture.

## Four examples

**A generated theme.** `{ "theme": { "brand": { "hue": 250, "lock": "#0a6fb8" }, "neutral": { "hue": 80, "chroma": 0.005 } } }` builds, and nothing moves.

**A pale brand.** The same with `"hue": 95, "lock": "#ffe066"` builds and says two things:

```
light: the accent moved 2 steps darker to hold its contrast
dark: the accent's tint moved 1 step darker to hold the contrast of the words on it
```

**An override that fails.** With `"light": ["override.json"]`, where the file points `ins.color.text.1` at `ins.color.surface`, the build stops. This is the first of its ten lines:

```
The colours do not hold their contrast:
  light: text.1 #fcfbf9 (override.json) on surface #fcfbf9: 1.00, owes 4.5
```

The brackets name a file only when the app wrote that colour, or the palette step it points at. Of two files that set the role to different colours, the one that counts in that scheme is named; if the colour is the same, both are. A file read by a fragment, `tokens.json#/group`, may be named without cause, or left out.

**A resolver of its own** goes through the same measure, and its message has the same form. A test holds this case, the override, a changed palette step, a see-through colour, and an `oklch` colour that passes.

## The patch

[`theme-measured.patch`](./elements/theme-measured.patch) is [task 0.4](./tasks.md#04-the-colours-an-app-ends-with). It adds the six pairs, lets the dark tint go one step darker, and measures the final colours in `scripts/check.mjs`. It also changes the guide, the manual and the specs. [`theme-words.patch`](./elements/theme-words.patch) is [task 7.2](./tasks.md#72-the-contrast-tables): the elements' tables then say *gated* where it is true. On the way, three figures in the menu's table turned out to be those of the old blue, and are corrected.

[The icon's patch](./notes/elements/icon.patch) was remade, because it changes the line after the new one.

**Tried.** The three real apps were built on copies, with their own files: practical-pig, giufa and the BelType studio. All three pass, and no colour in them moves. The new tests were seen to fail with each safeguard taken out.

**Light and dark are all there is, for now.** A resolver that also switches density, say, passes this check and then stops with *Cannot read properties of null*: `scripts/build.mjs` asks for a scheme called `light`, and finds one called `light/normal`. A third scheme is refused in clearer words. Both were so before this patch, and no app of ours has such a file. The first message deserves better words, on the day somebody needs it.

A colour outside sRGB, the range every screen can show, is measured as the nearest one inside it.

## For whoever adds a colour

Put the pair in `src/color.ts`, with what it owes, before drawing it. Then run `node specs/006-next-key/probes/theme-pairs.mjs`: it fails on any pair of words and ground that the list does not hold, on the pages of `dev/`. A state that no page shows is not seen, so show it on the element's page. The probe reads words only. Marks, edges and rings are still put in the list by hand. Until [task 4.6](./tasks.md#46-breadcrumb-pagination-disclosure) is in, the probe stays red on two lines that are the pagination's: `on-accent` on `fill` and on `fill-deep`.
