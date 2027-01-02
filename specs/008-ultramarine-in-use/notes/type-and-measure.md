# Type, rhythm, density and geometry

Read on 1 January 2027, from `dist/` as built. The probes are `probes/type-and-measure-*.mjs`. Pictures are in the scratch folder `/private/tmp/claude-501/s/282306715132/scratchpad/p5/type-and-measure`. Six findings, the ones that matter most first.

## 1. A form on the stylesheet alone: each label sits on the field above it

- **Task:** write a small form as `field.md` shows it, with nothing but the kit's sheet, and read which label belongs to which box.
- **Evidence:** `type-and-measure-bare.mjs`, three engines, `bare-form.png`. A label's words are 5 px above their own field and 0 px below the field before. So “Weight in kilograms” reads as a caption under “Champion”. The textarea touches the buttons. Every page of ours writes its own cure: 8 px in `dev/page.css:45`, 12 px in `examples/app/index.html:19`, 13 px from the dialog's own gap. At 8 px against 5 px the demo's grouping is still weak.
- **Whose:** the recipe's words (`src/components/field.md`, the markup example), and the starter's habit. `manual.md` rules that vertical rhythm is the page's, and I would keep that.
- **Change:** say in `field.md` that the space between fields is the page's, give the rule `form { display: grid; gap: var(--ins-space-3); justify-items: start; }`, and use `space.3` for forms in `dev/`. Tried: 13 px between fields against 5 px inside them, and the form reads at a glance. In that grid, two buttons stack, so the recipe needs a row for its actions.
- **Harm:** as words, none. As a kit margin on labels it would add to every grid or flex gap (demo 8 + 13, app 12 + 13). I did not try a kit rule.
- **Weight:** slows somebody.

## 2. An ordinary long word in a heading makes a phone page scroll sideways

- **Task:** read a settings or records page in German or Italian on a phone, at the normal text size.
- **Evidence:** `type-and-measure-words.mjs`, three engines, a 390 px page with 16 px padding. `h1` “Benachrichtigungen” is 452 px wide and the page 468 px. “Datenschutzerklärung” gives 512, “Acknowledgements” 451, “Amministrazione” 402. `words-kit.png` shows the title cut off. The evidence of Phase 4 lists “one long word” as a limit. These are not freak words, so I reopen it.
- **Whose:** the kit's sheet, `src/base.css:30`, with the 47 px display size. The notebook page already steps its own `h1` down below 36rem.
- **Change:** `:is(h1, h2, h3, h4, h5, h6) { overflow-wrap: break-word; hyphens: auto; }`. Tried (`words-cure.png`): 390 px pages in all three engines, “Datenschutzer-/klärung”. Hyphens need the right `lang`.
- **Harm:** `type-and-measure-wrap.mjs`, Chromium: the headings of the notebook, the app, the type page and the demo keep their heights at 390 px. `overflow-wrap: anywhere` was also tried and rejected, since it crushed the headings in the type page's table. `break-word` alone does not mend a title in a flex row with a button (page still 402 px). Not looked at: whether `hyphens` splits an English title where a whole word would have moved down, beyond these pages.
- **Weight:** slows somebody.

## 3. The inspector's “Type” heading is glued to the list above it

- **Task:** in the studio, see where “Extend with” ends and the property rows begin.
- **Evidence:** `type-and-measure-space.mjs`, 1440 × 920, Chromium: the list box's foot and the legend's box meet at 0 px. The other two groups of the same pane, “Rules” and “Amend”, have 13 px above. In `studio-inspector.png` “Type” reads as the list's footnote.
- **Whose:** one element's own rule, `src/components/properties.css:25` (`margin: 0`).
- **Change:** `* + fieldset.properties { margin-block-start: var(--ins-space-3); }`. Tried with `views.mjs`: 13 px, and the three groups now look alike.
- **Harm:** in a flex or grid column that already has a gap, the two add (13 + 13). A `dialog` still resets it. I did not try the dialog or `dev/properties.html`, where the fieldset is the first thing in its form and the rule does not match it.
- **Weight:** looks wrong.

## 4. A bare fieldset wears the browser's groove box

- **Task:** ask one question with radio buttons, as `docs/recipes/errors-under-the-field.md:35` writes it.
- **Evidence:** `bare-form.png`: a 2 px grooved grey box with the legend set into it, in body type. Nothing else in the house looks like it, and the legend is larger than the labels of the fields around it (16 px against 13 px).
- **Whose:** the kit's sheet. `src/base.css` has no rule for `fieldset`.
- **Change:** take the border away: `:where(fieldset) { margin: 0; padding: 0; border: 0; min-inline-size: 0; } :where(fieldset > legend) { padding: 0; font: var(--ins-typography-label); margin-block-end: var(--ins-space-1); }`. Tried (`cured/bare-form.png`): the question reads as one more field.
- **Harm:** `type-and-measure-fieldsets.mjs`: segmented does not change. The kit's `choices` fieldsets become 3 or 4 px shorter, and bare ones on `dev/choice.html` about 20 px shorter. I did not look at those pictures.
- **Weight:** looks wrong.

## 5. Two radio buttons side by side: the second circle leans to the first word

- **Task:** see which circle is “Loft” in “◉ Cellar ○ Loft”.
- **Evidence:** `type-and-measure-words.mjs`: 3.3 to 4.2 px from “Small” to the next circle, 8 px from that circle to its own word, three engines. The only space is the one between the tags.
- **Whose:** `src/components/choice.css:19`, which gives a choice's label no space to its neighbour.
- **Change:** `:where(fieldset:not([class]) > label:has(> input:is([type=checkbox], [type=radio]))) { margin-inline-end: var(--ins-space-3); }`. Tried (`type-and-measure-radios.mjs`, Chromium): 16.4 px.
- **Harm:** found. The conflict notice in a property row is also a bare fieldset, with its own gap, and its answers move 13 px further apart. A version to land must leave `.property` out. I did not try that.
- **Weight:** slows somebody.

## 6. When Archivo lands, paragraphs lose a line and the page jumps

- **Task:** start reading a page on a slow line.
- **Evidence:** `type-and-measure-fonts.mjs`, faces blocked and then present. In the consumer app a paragraph is 72 px without Archivo and 48 px with it, and what is below moves 24 px (Chromium and Firefox). The same sentence measures 947 px in Archivo, 984 to 990 in `system-ui`, 966 in Arial.
- **Whose:** the shared family `ins.font.family.sans` (`tokens/type.tokens.json`) and the faces that `scripts/build.mjs:39` writes in.
- **Change:** a stand-in face second in the stack: `@font-face { font-family: 'Archivo Stand-in'; src: local('Arial'); size-adjust: 98%; }`. Tried in Chromium on the app (`type-and-measure-fallback.mjs`): every paragraph and list item keeps its height with the face blocked. One last line box differs by 0.6 px.
- **Harm:** a machine with no Arial falls to `system-ui`, as today. An app with its own sans never reads it. The Figma sync reads the family list, and I did not check that a second name is harmless there. The serif headings also narrow or widen (Firefox moved the type page by up to 46 px), and I made no stand-in for them.
- **Weight:** looks wrong.

## Seen, and not put forward

- With the icon font blocked, every icon is the same empty square, so Close, Search and Settings look alike (`nofont-index-app.png`). The names still work. I know no small cure. `icon.md` could say it.
- A bare page's paragraph runs to 1264 px, about 120 characters a line. That is ruled the page's.
- In a grid with a gap, a heading's 34 px adds to the gap and to a divider's margins: 109 px above “Add a variety” in the app. It is long, and it hurts nobody.
- With the reader's text at 32 px, the consumer app is 524 px wide on a 390 px phone, from its unwrapped table and its 94 px title. The notebook is 17 px over. Both come mostly from the page's own layout, and finding 2 covers the title.
- The sort buttons are 59 × 16 px. They are spaced enough for WCAG 2.5.8.

## Good, and not to be lost

- In a row of button, field, select, choice, tag, count and status, every box shares one centre line with `align-items: center`, in both densities and all three engines. In compact, button and field differ by half a pixel.
- The dialog's rhythm, 5 px inside a field and 13 px between, is the measure the rest should follow. It holds at double text size.
- The studio at double text size closes its side panes and stays readable, with no sideways scroll.
- Serif for the two top headings against the sans below reads clearly. Accents, italics, and the Arabic and Hebrew runs sit well in an English line. Numeric columns line up.
- The compact override shrinks text and controls and leaves the rem alone.

## Not checked

- A real screen, printer, phone, screen reader or installed Safari.
- Doubled text in Firefox and WebKit: the setting was driven in Chromium only.
- The font swap in WebKit: its run showed no change, which I take to be its cache, not proof.
- A tall form, sticky heads in a long dialog and the last item of a scrolling strip: Phase 4 and the Ultramarine round measured these, and I did not repeat them.
- Dark scheme and the themed `dev/` pages for any of these changes. They are all geometry.
