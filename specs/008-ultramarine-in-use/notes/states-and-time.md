# State, craft, time and resilience

Read on 1 January 2027, on revision `86111da` with `dist/` as built. Chromium 153 unless another engine is named. Pictures are in `/private/tmp/claude-501/s/282306715132/scratchpad/p5/states-and-time/`, and the scripts are `../probes/states-and-time-*`. The folders named below are under the scratch folder.

## Findings, the ones that matter most first

### 1. A chosen day that holds the focus looks like a slightly bigger chosen day

- **Task:** move through a month with the arrows and see where you are when you come back to the chosen day.
- **Evidence:** `dev/calendar.html`, both schemes, with today chosen and another day chosen. The ring is the accent, 2 px, offset 0, on an accent fill: computed `outline-color` equals `background-color`. At 1x the only cue is 2 px of growth on each side. Pictures `cal/*-now-*`. Script `states-and-time-calendar.mjs`.
- **Whose:** the calendar's own token, `tokens/calendar.tokens.json` (the day's `outlineColor` and `outlineOffset`, lines 81 to 103), and `src/components/calendar.css:65`.
- **Change:** on a chosen day, draw the ring inside the fill in the text on the accent, as the focused tree row does: `insufferable-calendar [aria-selected=true] > button:focus-visible { outline-color: var(--ins-color-on-accent); outline-offset: -4px }`. Tried: a clear ring in both schemes. `-4px` is twice `ring.inset`, so it needs a `calc` or a step of its own. At `-2px` I expect the white ring to meet the page and read as a smaller fill (not tried).
- **Could harm:** today chosen already has a thin ring inside its fill. With the focus it shows a thicker ring further out: different, but a closer difference than on another day. The other candidate, offset 2 px outside, is clearer but reaches into the neighbours, which the four mends ruled out.
- **Weight:** slows somebody.

### 2. A closing drawer rearranges itself before it leaves

- **Task:** close a drawer with Escape or its button and keep your place.
- **Evidence:** `dev/drawer.html`, 900 wide. In the first frames of closing, the title of "Filters" drops from 34 to 90 px (77 px when held at 80 ms at height 600), the footer goes from 186 to 446 px, the "Show the recipes" button stretches into a tall black block, the field stretches, and the close cross leaves its place. "Notes on the left" drops from 34 to 168 px. Then it slides. Pictures `dr/now-filters.png`, `dr/now-notes.png`. Scripts `states-and-time-motion.mjs`, `states-and-time-drawer.mjs`. The long drawer does not move, since its content fills it. Firefox and WebKit remove the drawer at once, so nothing shows there.
- **Whose:** a rule of the element's sheet, `src/components/drawer.css:64-66`: `align-content: start` is under `&[open]`, which is gone while `display: grid` is still held by the transition.
- **Change:** move `align-content: start` out of `&[open]` onto `dialog.drawer`. Tried: title and footer stay exactly where they were (34 and 186 before and while leaving).
- **Could harm:** nothing found. `align-content` has no effect on a closed drawer, which is not drawn. The long drawer and the start drawer measured the same.
- **Weight:** looks wrong. It happens at every close in Chromium.

### 3. A field whose app is still looking says "No matches" (behaviour)

- **Task:** type in a combobox whose options come from a server.
- **Evidence:** `dev/combobox.html`, "City, narrowed by the app". After the first letter the list says "No matches" until the answer lands (150 ms here, as long as the server takes in an app), then seven results arrive. Picture `dr/city-waiting.png`. Script `states-and-time-drawer.mjs`.
- **Whose:** the words. `src/components/combobox.md` (the Filtering bullet, line 21) tells an app with `filter="none"` to set `empty`, and `dev/combobox.html` sets it to "No matches" once and for all. The element cannot know that an answer is coming.
- **Change:** say that the app writes its waiting words into `empty` while it asks ("Looking…"), and its "nothing" words when the answer is empty, and do that on the page. Tried on the page: the list said "Looking…" while waiting.
- **Could harm:** an app that filters its own datalist at once needs nothing. I did not check what a screen reader hears.
- **Weight:** slows somebody.

### 4. In the studio, the notice under a field paints over the field's ring

- **Task:** reach "importo", which is in conflict, and correct it.
- **Evidence:** `dev/studio.html` and `dev/properties.html`, both schemes. The gap from the field to the notice is 0 px, so the notice's ground covers the bottom of the ring on the field and on the reset button. Chromium and Firefox; WebKit on the studio's field. Pictures `cur/*-now-notice.png`. Scripts `states-and-time-rings.mjs`, `states-and-time-cures.mjs`.
- **Whose:** a rule of the element's sheet, `src/components/properties.css:119`.
- **Change:** `fieldset.properties > div.property > :is([role=note], [role=alert]) { margin-block-start: 5px }` (`space.1`). Tried: the ring is whole in both schemes.
- **Could harm:** a row with a notice is 5 px taller. A row without one is unchanged.
- **Weight:** looks wrong.

### 5. A solid button held down looks exactly as it did at rest

- **Task:** press "Save" with a finger, or watch a press.
- **Evidence:** rest `rgb(28,26,24)`, pointer over `rgb(66,64,62)`, held `rgb(28,26,24)`. In dark `240,237,234`, `208,206,203`, `240,237,234`. Three engines. With no hover, as on touch, nothing changes at all. Pictures `ptr.png`, `ptrd.png`. Script `states-and-time-held.mjs`.
- **Whose:** the button's own token, `tokens/button.tokens.json:94-102`, and the sentence in `src/components/button.md:60`. It is meant: "so the press reads as a step away from the hover".
- **Change:** the solid `active` ground and edge read `color.inkStrong`, as hover does. Tried by a rule: held is then the strong ink in three engines and both schemes.
- **Could harm:** with a mouse, the press no longer changes anything after hover. That is the trade. A third ink step would give both, at the price of a new role.
- **Weight:** looks wrong.

### 6. In forced colours a skeleton is an empty box

- **Task:** see that a card is still loading.
- **Evidence:** `dev/skeleton.html`, forced colours emulated: the three bars are gone, only the card's edge remains. The status line above still says so. Pictures `sk/skeleton-forced-now.png`, `-cure.png`. Script `states-and-time-skeleton.mjs`.
- **Whose:** the element's sheet, `src/components/skeleton.css`, which has no forced-colours rule.
- **Change:** `@media (forced-colors: active) { :is(div, span).skeleton { background-color: GrayText } }`. Tried: the bars are drawn. `button.css` already names `GrayText`.
- **Could harm:** the bars are strong in that theme. The circle follows the same rule (not looked at).
- **Weight:** looks wrong.

### 7. In Chromium a select has a solid black triangle, unlike every other mark

- **Task:** read a form or an inspector as one hand's work.
- **Evidence:** every `select` in `dev/` in Chromium: a filled ▼ in the text colour, beside thin chevrons in the tree and calendar, a 2 px drawn chevron in the disclosure, and thin sort marks. Firefox and WebKit draw a chevron. Pictures `g/glyphs-light.png`, `m/`. Script `states-and-time-marks.mjs`.
- **Whose:** a rule of the sheet, `src/components/field.css:55-60`, which takes `base-select` and leaves the browser's arrow.
- **Change:** `select::picker-icon { content: '\ea5f' / ''; font-family: var(--ins-font-family-icon); color: var(--ins-color-text-2); line-height: 1; block-size: auto; align-self: center }`. Tried: right in Chromium. The select grows about 2 px wider.
- **Could harm:** in WebKit, which also has `base-select`, the same rule sets the chevron high in the box. So the rule needs more work or must miss WebKit. Firefox is untouched.
- **Weight:** taste.

### 8. The tree's bar covers the left side of the focus ring

- **Task:** see the ring round the chosen row of a focused tree.
- **Evidence:** `dev/tree.html`, `dev/studio.html`, `dev/index.html`, three engines: 100 % of the ring's left side is not on the screen. The accent bar sits over the light inner ring. Pictures `cur/*-now-treebar.png`. Scripts `states-and-time-rings.mjs`, `states-and-time-cures.mjs`.
- **Whose:** a rule of the element's sheet, `src/components/tree.css:57`.
- **Change:** `li[role=treeitem][aria-selected=true]:focus-visible > span::after { display: none }`. Tried: a whole ring; the full accent already says the row is chosen.
- **Could harm:** in forced colours the focused chosen row would then show its ring and no bar (not looked at).
- **Weight:** looks wrong.

### 9. A pane that scrolls takes the browser's ring, not the kit's

- **Task:** Tab through the studio.
- **Evidence:** `dev/studio.html`: when `div.cards` (Chromium, WebKit, Firefox) or `main.pane` (Firefox) takes the focus, it gets the browser's own `outline: auto`, thin blue, flush against the words. Pictures `sp/chromium-8.png`, `sp/firefox-5.png`. Script `states-and-time-splitter.mjs`.
- **Whose:** a missing rule for the scrolling regions, in `src/components/shell.css` and `card.css`.
- **Change:** give them the ring's colour and width, inset (`ring.inset`) on `:focus-visible`. Not tried.
- **Could harm:** an inset ring can be covered by a child's ground that reaches the edge, such as a sticky head.
- **Weight:** taste.

### 10. A tab wider than its strip shows its end, not its start (behaviour)

- **Task:** read the tab you have just reached in a narrow pane.
- **Evidence:** `dev/tabs.html`, the long-text pill strip: strip 199 px, tab 255 px, and after focus the tab starts 56 px before the strip ("ipes saved for the whole kitchen"). Three engines. Script `states-and-time-cures.mjs`.
- **Whose:** behaviour, `src/components/tabs.ts:154-155`.
- **Change:** never scroll past the tab's start: `this.scrollLeft += Math.min(box.right - strip.right, box.left - strip.left)`. Not tried; right to left needs the mirror of it.
- **Could harm:** only a tab wider than its strip takes a different path.
- **Weight:** slows somebody, rarely.

## What is good and must not be lost

- The focused and unfocused tree row are unmistakable, in both schemes. The checked table row keeps its tint and bar with the box in focus.
- `disabled` and `aria-disabled` look the same, and a busy button keeps its width in every variant.
- A pressed toggle with the focus shows the fill, a gap and the ring.
- A skeleton turns into its content without moving a pixel (card 133 px before and after, at 900 and 390).
- A popover and a menu by each corner of a 390 px window appear in one step, in place and inside the window, in Chromium and WebKit.
- A toast arrives in about 200 ms and moves 8 px, and the sheet takes the movement away under reduced motion (read in the sheet, not measured).
- In forced colours the refused field has a dashed edge, the pressed toggle a second edge, the chosen day a thicker border.

## Seen and not listed

- **Icon font blocked:** the close cross, calendar arrows, tree chevrons and sort marks become empty boxes. An open and a closed tree node then look alike. The disclosure, drawn in CSS, survives. Picture `f/nofonts-light.png`.
- **In forced colours** a busy button's bare words show under the ring. Already recorded in the four mends.
- **A refused radio group** in the recipe "errors under the field" draws square red outlines that crowd the next answer's words. Picture `er/errors-1.png`. One for whoever reads spacing.
- **Rings cut on the state tables** of `dev/` are cut by the page's own scrolling box, and rings at the window's edge by the browser's scroll. Neither is the kit's sheet.

## What I did not check

- A real contrast theme, a screen reader, touch, a phone, installed Safari or Firefox.
- The terracotta theme, the compact density beyond the ring walk, the notebook and the example app.
- The ring walk ran in Chromium at 1000 and 390 wide; Firefox and WebKit only on properties, studio and tree. Dialogs, popovers and menus that are closed were not walked. `shadow.html` was left out.
- At 3x the states were looked at in both schemes by sample, not every crop one by one.
- Motion was measured by element places per frame and a few held frames, not by video.
- Dialog closing and a fold opening have no transition in the sheet; I did not measure them.
- Late results in a list box or table. Only the combobox.
