# Segmented control

A native radio group drawn as joined segments, for taking one of a few short choices that are all in sight: `<fieldset class="segmented">` holding `<label>`s, each holding its `<input type="radio">`. It is plain HTML, with no element or script of ours.

**When not.** To swap one passage of the page for another: that is [tabs](./tabs.md), though one list drawn another way, as below, belongs here. To go to an address, write a [link](./link.md). Where each choice needs a line of explanation, use [choice rows](./choices.md).

In plain HTML, with what was tried: [link, tab or radio button](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/link-tab-or-radio.md) and [radio buttons, select, checkbox or switch](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/radio-select-checkbox-or-switch.md).

```html
<fieldset class="segmented">
  <legend>View</legend>
  <label><input type="radio" name="view" value="list" checked> List</label>
  <label><input type="radio" name="view" value="grid"> Grid</label>
</fieldset>
```

One segment is `checked` in the markup: a control left empty and refused shows nothing, and a reset returns to that one. Where the segments do not say by themselves what is asked, write the question beside the control and name the group by it, with `aria-labelledby`.

Its page is [`dev/segmented.html`](../../dev/segmented.html), which links back here.

## Writes

None. The platform keeps the choice; the stylesheet draws it.

## Reads

- **The class `segmented` on a `fieldset`,** its own and no other. **The selector** is the stylesheet's own; `segmented` is not a value of the variant axis, which would make the token group `ins.segmented` a part of `ins`.
- **Each label is a segment;** its circle is hidden and stays focusable. The checked one is `:has(> input:checked)`; a disabled one is `:has(> input:disabled)`, which a `disabled` fieldset gives each of its inputs.
- **The legend names the group and is hidden,** since a fieldset's border breaks around a visible one. A label shown beside the control is the page's.
- **The platform's own states:** `:hover`, `:active`, and `:focus-visible` on the checked input.
- **The tokens:** the group `ins.segmented`, in `tokens/segmented.tokens.json`, and nothing outside it. Each of its tokens is an alias of a role or a scale.

## Sends

Nothing of its own. **The platform does the rest:** one choice, the arrows move it, one tab stop, the form's value, and `change` for an app that wants to know.

## Default

The group is one edge of `color.lineStrong` at `border.1` (1 px), with corners of `radius.1` (8 px), no padding and no gap: the segments touch, and the group clips them to its corners. A segment's words are in the label style, `typography.label`, in `color.text.1` on no ground, with `space.2` (8 px) across the line and `space.3` (13 px) along it. The group grows with its words, up to the width of its box; with no room, the segments that do not fit take the next row, and one longer than the group wraps its words; in a table cell they keep one row, and it is the table that grows. In a flex row, long words beside the group take their share of the width first, and the group may take a second row though the page has room; a header of a few short segments keeps one row with `flex-shrink: 0` on the group. The segments of a row stay as tall as the tallest; the radio buttons keep their place, so the arrows still move the choice. The legend's containing block is the group, so that where a scrolling box holds it, the hidden legend does not widen the page.

## States

- **Checked**, a segment takes the accent's ground and the text on it, `color.accent` and `color.onAccent`: the group's one strong mark.
- **Under the pointer** a segment shows the fill, `color.fill`, and the checked one the strong accent, `color.accentStrong`.
- **Held down** (`:active`) a segment takes the deep fill, `color.fillDeep`, as a button does, and the checked one the deep accent, `color.accentDeep`.
- **Disabled**, a segment keeps no ground and greys its words, `color.text.disabled`; a checked one that is disabled, as in a disabled fieldset, keeps the line's grey ground, `color.line`, so the choice still shows.
- **In forced colours** no ground is painted, so each segment shows its radio button, and the platform's dot marks the choice. A disabled group greys the radio buttons and not the words.

## Keyboard

The platform's radio group: one tab stop, on the checked segment, and the arrows move the choice, skipping a disabled segment.

## Focus

**Focus is drawn around the group,** while the checked segment says which: when the checked input has focus from the keyboard, `:has(input:focus-visible)`, the group takes an outline of `ring.width` (2 px) in `ring.color`, the accent, `ring.outset` (2 px) outside its edge. The outline is always there and clear at rest.

## Right to left

Nothing of its own. The group is an inline flex row, so the first segment sits on the right.

## Contrast

The pairs it forms, in light and in dark, measured with `contrast` from `src/color.ts` on the colours the built stylesheet resolves. A segment at rest has no ground, so its words stand on the page's surface. Those marked as gated are in the contrast gate, `src/color.ts`, which refuses a theme that breaks them.

| Pair | Owes | Light | Dark | |
|---|---|---|---|---|
| `text.1` on `surface`, a segment at rest | 4.5 | 16.92 | 14.88 | gated |
| `text.1` on `fill`, under the pointer | 4.5 | 15.93 | 11.81 | gated |
| `text.1` on `fillDeep`, held down | 4.5 | 13.17 | 8.85 | gated |
| `lineStrong` on `surface`, the group's edge | 3 | 3.49 | 4.84 | gated |
| `onAccent` on `accent`, checked | 4.5 | 7.89 | 8.37 | gated |
| `onAccent` on `accentStrong`, checked under the pointer | 4.5 | 10.71 | 10.80 | gated |
| `onAccent` on `accentDeep`, checked and held down | 4.5 | 13.67 | 13.41 | gated |
| `accent` on `surface`, the focus ring | 3 | 7.70 | 8.37 | gated, at 4.5 |

The disabled text owes nothing: WCAG exempts an inactive control.

## Without script

The same. The group, its choice and its keys are the platform's.

## Not built

Sizes. A visible legend: the group's name is hidden, and a label shown beside it is the page's. A single word longer than the group: it is not broken, and the group clips it. A refused look: a segmented control starts with a choice.
