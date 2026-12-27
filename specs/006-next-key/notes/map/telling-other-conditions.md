# The same tool under other conditions

## The answer

Meaning and operation are lost. Worst are the button styles inside a shadow root in Firefox, focus and many states in forced colours, a tall dialog header at 400% zoom, and repeated ids when a tab or node is added before others. Nothing is lost at 200% zoom, at a 32px root font, or from icon-only controls' names.

Probe: [telling-other-conditions.mjs](../../probes/telling-other-conditions.mjs). Numbers: [measures](./telling-other-conditions-measures.md). Engines: Playwright Chromium 153, Firefox 155, WebKit 26.6. Emulation is not the device.

## What I saw

Worst first.

1. **observed** In Firefox, with the kit in a shadow root, no plain button rule applies. A pressed toggle and an unpressed one have the same ground, and a busy button shows no ring. Chromium and WebKit are right. **reasoned** The `@scope (:root, :host)` around the button rules does not match there.
2. **observed** In forced colours, keyboard focus is lost. Firefox draws no difference on button, link, field, slider, tab or tree row. Chromium changes only the ring's colour, black to very dark blue, and nothing on the tree row. The ring exists at rest, transparent, and forced colours paint it. **read** [Outline colour is forced](https://www.w3.org/TR/css-color-adjust-1/#forced-colors-properties); only backgrounds keep transparency.
3. **observed** In forced colours, both engines draw these the same as their opposite: selected tab, pressed toggle, chosen segment, switch, current page, today, the combobox's current option, invalid field, `aria-disabled` button, callout kinds, and status `ok`, `off` and `new`. Chromium also loses the pill tab, the chosen day, the meter's good or bad, the slider's thumb and the whole progress bar.
4. **observed** A busy button is blank in forced Firefox. In Chromium the ring is one even circle, and bare words show through it.
5. **observed** At 320 by 256, the long-titled dialog's header (312px) is taller than the dialog (218px). Only Close and Done can ever be reached; the nine paragraphs never show.
6. **observed** A tab added before the others gets an id already in use. The Apple panel is then named "Quince", and the Alpha tree node "Zero".
7. **observed** Two copies under two prefixes both make `ins-tabs-1`, and the second copy's tabs do nothing. The same kit twice under one prefix does not collide.
8. **observed** By touch, the splitter moves by drag and a tap does nothing. It is 13px wide. **read** [WCAG](https://www.w3.org/TR/WCAG22/#dragging-movements) asks for a one-pointer way without dragging. The slider takes a tap. The tooltip did not open on a tap in Chromium or WebKit.
9. **observed** With fonts blocked, Bold, Italic and Code are identical boxes, and so are both sort directions.
10. **observed** With fonts or without, private-use characters are in the names of parent tree nodes and sort buttons.
11. **observed** With less motion, the indeterminate progress bar still sweeps. **reasoned** `progress:indeterminate` in the reduce rule is weaker than `progress:not(.spinner):indeterminate`. `manual.md` says all animations stand still.
12. **observed** Under 24px at the default density: sort buttons (16px high), checkboxes (16px), chip remove (22px). Spacing spares all but one sort button, "Kg". Compact, some stacked checkbox, radio and switch labels (20px) fail too.
13. **observed** Small cuts: text spacing clips the foot of icon glyphs; narrow trees cut names with an ellipsis; long button labels do not wrap and run past 320px.

**Kept in forced colours** (**observed**): checkbox, checked table row, list box choice, the selected tree node's faint bar, disabled button, current breadcrumb, and the `ok`, `warn` and `danger` shapes.

**In WebKit** (**observed**) the CSS module import of `dev/shadow.html` is refused. With the sheet fetched instead, the styles match.

## What surprised me

- Forced colours can be measured, against `decisions.md`. WebKit's emulation changes no colour and is left out.
- The transparent ring that shows focus in ordinary colours hides it in forced ones.

## What I could not settle

- What Windows contrast themes paint. Firefox's emulation left the slider, meter and progress in author colours.
- Whether installed Firefox has the `@scope` fault.
- What a screen reader says for the private-use characters.
- Long press and a real finger.
- WebKit counted two icon faces with the fetched sheet. Perhaps the probe's doing.
