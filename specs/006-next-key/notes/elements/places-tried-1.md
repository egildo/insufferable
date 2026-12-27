# Places, tried: breadcrumb, pagination, a link into a disclosure

## The answer

All three repairs work. Three things around them do not: the breadcrumb's unchanged history holds only on exactly the written address, its exit cannot pass as worded, and pagination's forced-colours exit line needs the tabs' work.

## What I saw

All **observed**, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6. Probes: [breadcrumb](../../probes/tried-places-breadcrumb.mjs), [pagination](../../probes/tried-places-pagination.mjs), [disclosure](../../probes/tried-places-disclosure.mjs). All exit 0.

**Breadcrumb**

- `href="#"`: the address gains `#`, one step is added. Reproduced.
- Own address, reader on exactly it: the page loads again, no step added. A parent link still adds one (control).
- A `span` is drawn like the link.
- [`element-breadcrumb.mjs`](../../probes/element-breadcrumb.mjs) still holds in a copy with the patch applied.

**Pagination** (override in the page, then again on a copy built from [`places-ready.patch`](places-ready.patch): same numbers; 108 tests pass)

| Button and link | Before | After |
| --- | --- | --- |
| Current page at rest, pointed, pressed, light | 7.89, 1.09, 1.32 | 7.89 throughout |
| Same, dark | 8.37, 1.26, 1.68 | 8.37 throughout |
| Button with arrow: width, icon | 34, 18 | 37, 21 (as the link) |
| Current and unavailable | no ground | grey ground, text 1.96 light, 2.03 dark, pointer changes nothing |

- The old Previous (`href` plus `aria-disabled`) is followed. The new one is not, Tab skips it, and it is exposed as a disabled link named "Previous page".
- Forced colours, emulated, Chromium and Firefox: the current page is underlined, at rest and pointed.
- `disabled` on the pressed button drops the focus; `aria-disabled` keeps it.
- Controls and neighbours: another page still takes a ground under the pointer; a lone icon button, a plain link and a four-figure page are unchanged.

**Disclosure**

- Without the rule the title is above the window (-48 px). With it, 80 px. Also at 320 px, at 200% text, both together (5 px), and on opening the address directly.
- Known limit: in a 250 px window at 200%, the passage is pushed out (256 px).
- An `id` on the details, the summary or a heading in it opens nothing, as the document says.
- Fold in a fold: both titles in view. A target outside a fold is unmoved. A count in a summary is unchanged (the neighbour).
- The `invalid` lines work. Without the last one, only WebKit fails to focus.

## What surprised me

- **The breadcrumb's own address adds a step, and reloads, when the reader is on `?scale=2`, on `#method`, or on the address with a trailing slash**. A query is lost. A copied trail needs the reader's real address, or a `span`.
- **The breadcrumb's exit, "no `href="#"` in the two files", fails on the plan's own patch**: the new sentence in `breadcrumb.md` says "Never `href="#"`". Say "no link has `href="#"`".
- **Pagination's exit names "the page under forced colours", but the family probe judges pill and page in one line.** With pagination and disclosure applied and tabs not, `BUILT=1` fails it (`none, none, underline, none`): the pill is the missing one. Split the line, or say pagination's exit waits for tabs.
- **The disclosure repair works only if the `id` is at or near the start of the fold.** On the second paragraph the title stands at 40 px; on the sixth, at -120. The document says only "after the summary".
- "Drawn exactly as before" is not quite so for the unreachable link: `cursor` goes from `pointer` to `auto` in Chromium and Firefox. The change is arguably right.
- Firefox gives no pressed ground to Space held. The pointer press does, in all three.
- In forced colours the unreachable link takes the plain text colour, like a button page. Nothing marks it unavailable.

## What I had to guess

- That "its own address" means the path alone, as in the example.
- The sketch's rules went in `ins.components` without its `@scope`. The built copy agreed.

## What I could not settle

- Installed browsers, a real contrast theme, a screen reader.
