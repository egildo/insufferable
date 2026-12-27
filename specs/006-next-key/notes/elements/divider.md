# Divider: scout's note

## The answer

"Keep, nothing to change" does not hold. A bare `hr` has no length in an ordinary grid or flex column, two lines remain where the part between is only hidden, and a pair that does draw one line still takes 21 px more than one; block flow and the menu come out whole.

## What I saw

Probe: [`element-divider.mjs`](../../probes/element-divider.mjs). "All three" means Chromium 153.0.8010.12, Firefox 155.0 and WebKit 26.6 under Playwright.

**Where it stands.** **observed** (all three) Length in a 400 px container, then with each rule added unlayered.

| Container | today | `margin-inline: 0` | `inline-size: 100%` | margin 0 and both `self: stretch` |
| --- | --- | --- | --- | --- |
| block flow, menu | whole | whole | whole | whole |
| grid; flex column | 0 | whole | whole | whole |
| grid `justify-items: start`; column `align-items: start` | 0 | 0 | whole | whole |
| flex row, not wrapping | 0 | 0 | 378–379, squeezes the text | 0 |
| flex row, wrapping; `insufferable-toolbar` | 0 | 0 | whole, on a row of its own | 0 |
| toolbar with practical-pig's upright rule | 1×24 | 1×24 | **broken**: about 186 px wide, no height, toolbar in three rows | 1×24 |

**What stood between is gone.** **observed** (all three; block flow and grid, the line's length forced so it could be counted)

| Between the two `hr` | Lines | Room from text to text, block / grid |
| --- | --- | --- |
| one `hr` only | 1 | 43 / 75 |
| part removed, or a comment and white space | 1 | 64 / 96 |
| part `hidden` or `display: none` | 2 | 65 / 118 |
| first `hr` itself `hidden` | 0 | 37 / 53 |

In a menu, two `hr` side by side draw one line but take 21 px where one takes 11. With every item between two `hr` hidden, two lines remain. With the first or last group hidden, a line stands at the top or foot of the menu.

**In a `select`.** **observed** Closed, the `hr` has no box and the rule changes nothing visible (all three). With `size="6"`, the rule reaches it and changes the picture in Chromium and Firefox: a paler 1 px line with 21 px of room. WebKit draws none, with or without the rule. Nor does Chromium without a stylesheet.

**Without the stylesheet, on paper, forced colours.** **observed** There is a line in every mode: all three for no stylesheet and print media, Chromium and Firefox for forced colours. Chromium's tree gives `separator`, in prose and in the menu.

## Meaning, and three things to tell apart

- **read** [HTML, the `hr` element](https://html.spec.whatwg.org/multipage/grouping-content.html#the-hr-element): a paragraph-level change of topic, or a separator between options of a `select`. Sections with headings need none.
- **read** [HTML rendering](https://html.spec.whatwg.org/multipage/rendering.html#the-hr-element-2): the browser should give `margin-block: 0.5em` and `margin-inline: auto`. **reasoned** The auto margins make it shrink in grid and flex, and the kit clears them only in the menu.

| What it is | Markup |
| --- | --- |
| a change of topic in prose | `<hr>` |
| a separator between groups of commands, in a menu or toolbar | `<hr>`, across in a menu, upright in a toolbar |
| a hairline between rows | no element: a `border` |

The upright kind is **in use** in one place found: `practical-pig/app/pick.html`, two `hr` in one toolbar, drawn by the app's own rule. A text search of `Codeberg` and `GitLab` found no other.

## What surprised me

- The demo's and the starter's `hr { inline-size: 100%; }` is needed: `margin-inline: 0` alone does not mend their `justify-items: start`.
- One rule does mend that grid and leaves the upright toolbar divider alone: margin 0 with both `self: stretch`. It still draws nothing in a toolbar lacking the app's rule.
- `divider.md` says an adjoined divider "takes no room". It takes 21 px, because only its start margin is cleared. In block flow the browser's `overflow: hidden` on `hr` also keeps its two margins from collapsing (**reasoned**).
- `hr + hr` reads the document, so a hidden part is still "between".

## What I could not settle

- Installed browsers, a real contrast theme, real paper and a screen reader were not tried.
- Whether real apps hide parts between dividers was not looked for.
- A column with `align-items: center`, and multi-column grids, were not run.
