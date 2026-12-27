# Listbox

## The answer

Yes: at `cda1976` a long option still widens the page in Firefox and WebKit, not in Chromium. Two changes inside `listbox.css` stop it in all three, and no rule on the label is needed. Separately, one key can still reduce a set of several to one choice, and `listbox.md` and its page do not say so.

```css
select:is([multiple], [size]:not([size='1'])) {
  box-sizing: content-box;
  max-inline-size: calc(100% - 2 * t(insufferable.ins.field.paddingInline));
  max-inline-size: stretch;
  min-inline-size: 0;
}
```

## What I saw

Probe: [`element-listbox.mjs`](../../probes/element-listbox.mjs). All observed: Playwright's Chromium 153, Firefox 155, WebKit 26.6, macOS.

Page scroll width of `dev/listbox.html`, the same left to right and right to left:

| Window | Chromium | Firefox | WebKit | Repaired |
| --- | --- | --- | --- | --- |
| 320 | 320 | 333 | 579 | 320 |
| 390 | 390 | 403 | 579 | 390 |

One label and one select at 320: Firefox 338 whether the label wraps the select or points to it with `for`; WebKit 574 wrapped, 320 with `for`.

Each engine has its own cause.

- Firefox has no `stretch`, so `100%` applies and the padding and edge, 26 px, come on top. Removing them cures it. Removing the label's grid does not.
- WebKit has `stretch`, but the label's grid track grows to the longest option (566 px). Removing the grid cures it. Removing padding and edge does not.

| Trial, smallest first | Firefox | WebKit |
| --- | --- | --- |
| `calc` alone | cured | still wide round a wrapping label |
| `min-inline-size: 0` alone | still wide | cured |
| both | cured | cured |

Both together held for a wrapping label, `label for`, a flex column, a flex row and a `fieldset`. Without the repair the width check fails in Firefox and WebKit.

Repaired, `size` 3 and 5 keep their height and whole rows. A short list keeps its width (compared to 0.1 px). The outer focus ring stays inside the window. No input, select or textarea moved on `field.html`, `slider.html` or `demo.html` at 390 and 1280.

**Several.** Rerunning [`answers-one-several-or-mixed.mjs`](../../probes/answers-one-several-or-mixed.mjs) gave phase 1's result. With three chosen, one ArrowDown or typed letter leaves one in Firefox and WebKit, and in Chromium without the kit's stylesheet. A plain click does the same where it could be driven. With the stylesheet, Chromium keeps the three and a click toggles.

**Checkboxes instead.** Six in a `fieldset` that scrolls, three ticked: ArrowDown and a letter left `m=A&m=C&m=E`; a click on B sent `m=A&m=B&m=C&m=E`. All three engines.

**Specimens where a set can be lost by copying**, all on `dev/listbox.html`:

- `variants`, "Several"
- `composition`, the basket form
- `events`, "Several"

**Sentences in `listbox.md`**

| Heading | Sentence, in short | What is true |
| --- | --- | --- |
| Writes | The platform keeps the choice | A set does not survive one key or a plain click, except in Chromium with this stylesheet |
| Sends | several "with Shift and the platform's modifier" | In that Chromium a plain click or Space toggles, no modifier |
| Default | A long option "no longer widens the page" | It does in Firefox and WebKit |
| Keyboard | "the arrows move the choice" | In that Chromium they move focus only; elsewhere a plain arrow or letter replaces the whole set, which is not said |
| Without script | The keys are the platform's, "the same" | Without script, yes; but Chromium's keys change with the stylesheet |

**On `dev/listbox.html`**

- `variants` says several are "chosen with Shift and the platform's modifier": same correction as Sends, and nothing about losing the set.
- `long-text` says the list is "no wider than the box it stands in": untrue in Firefox and WebKit.
- `composition` and `events` are silent about losing the set.

## What surprised me

Subtracting the padding and edge does nothing for WebKit's wrapped label.

The repair also removes Chromium's own 24 px minimum width on this select. No measured width changed.

In WebKit the last row runs 1 px into the bottom padding, shipped and repaired alike, so "exactly `size` rows" is 1 px short of exact.

## What I could not settle

- unknown: installed browsers, a real phone and its own picker, and whether a touch keeps a set.
- unknown: a plain click on an option in WebKit with the stylesheet; Playwright could not drive it.
- unknown: a list inside a table cell or an app's own grid.
