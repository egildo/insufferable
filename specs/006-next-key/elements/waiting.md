# Waiting: progress, spinner, meter, skeleton

Four drawings that say “work goes on” or “this much”. They say it by the colour of a ground, by movement, or by both, and each of those can be taken away: by less motion, by forced colours, by a browser that paints over ours. What remains must still be true. Today a wait can look like a finished job, and the words that would save it are missing from our examples.

The answer is the same for all four. **The words tell and the drawing helps.** So the documents ask for the sentence, and the sheets see to it that the drawing never says something else. No token changes, no script, and no markup an app has written needs to change.

**The edits are written out** in [`waiting.patch`](./waiting.patch), made against `cda1976`. In a fresh copy of the kit the build and all 108 tests passed with it (**observed**). There are three pieces of work, which share no file:

| Piece | Files |
| --- | --- |
| Progress and spinner, one worker: they share a sheet | `progress.css`, `progress.md`, `spinner.md`, `dev/progress.html`, one line of `dev/index.html` |
| Meter | `meter.css`, `meter.md` |
| Skeleton | `skeleton.md`, the comment of `skeleton.css`, `dev/skeleton.html` |

**One probe holds the proofs**, [`element-waiting-lead.mjs`](../probes/element-waiting-lead.mjs). As it stands it compares the sheet of today with the rules in the sketches. After building, run it from `probes/` as `KIT=../../../dist/insufferable.css node element-waiting-lead.mjs`, which holds the built sheet to the plan. It passes on the sheet built from the patch as it now stands, and on today's it fails, as it should. A worker who builds one piece adds `PART=progress` or `PART=meter`, which judges that piece's lines alone; each passed on a sheet with only its own piece built. The words added to the skeleton's document after the trials have their own probe, [`tried-waiting.mjs`](../probes/tried-waiting.mjs). “All three” below means Chromium 153, Firefox 155 and WebKit 26.6 under Playwright, not installed browsers. The scouts' own probes read today's sheet and pages. Once the plan is built, those of the four elements will say `FAILS` or stop, and that is no reason to mend anything.

## Forced colours, without naming a colour

The progress bar and the meter need the same cure, so it is explained once. In forced colours the system drops every ground and gradient, and these two are nothing else. The bar can step out of the mode, take the colour of the text round it, and draw everything with that:

```css
@media (forced-colors: active) {
  progress:not(.spinner) {
    forced-color-adjust: none;
    forced-color-adjust: preserve-parent-color;
    border: 1px solid;
    background-color: initial;
    color: inherit;

    &::-webkit-progress-value { background-color: currentColor; }
    &::-moz-progress-bar { background-color: currentColor; }
  }
}
```

- **Both lines are needed.** With `none` alone Chromium takes the *page's* text colour: on a page with red text the bar came out red. [The second word](https://drafts.csswg.org/css-color-adjust-1/#valdef-forced-color-adjust-preserve-parent-color) asks for the forced one. Firefox does not know that word, keeps the first line, and is right with it (**observed**, with that red page as the control). A Chromium that does not know the word would show the page's colour, still drawn.
- **It keeps our rule.** No system colour is named, and the rules test passes. So this does not wait for the author's answer on [states in forced colours](../map.md#for-the-author).
- **The edge is a border, not an outline.** The plan for the focus ring clears every outline that is not in focus, and would clear this one.

**Considered.** Clear borders on the track and the value change the ordinary drawing. Clear outlines leave a value of 100 hard to read. `CanvasText` works for the value, but breaks the rule, and none of the three shows the light of a bar that waits ([the scout's table](../notes/elements/progress.md)).

**Who pays.** An app that colours the parts with rules of its own, rather than through our custom properties, will see its colours in forced mode, where the system used to drop them. None was found.

## Progress

**Change.** In Firefox a bar that waits is drawn full, in every engine it moves for a person who asked it not to, and in Chromium's forced colours there is no bar at all. Ready.

### Case and evidence

“How far has it got?” Practical-pig counts the pairs it has tested. The BelType studio counts the steps of a print.

- **Waiting looks finished.** In Firefox `<progress>` and `<progress value="100" max="100">` are the same picture. Without a value Firefox stretches the done part over the track, and we paint it.
- **Less motion is ignored.** The rule that should stop the light, `progress:indeterminate`, weighs less than the one that starts it. The document says that the light stands still.
- **Forced colours, Chromium.** 0, 20, 80, 100 and waiting are all blank. A bar without the kit tells them apart, so the fault is ours.
- **It has no name in use.** Both tools put the figure beside the bar, as loose text. In Chromium's tree that bar has a value and no name.

The first three are **observed** in the lead's probe, the name in [the scout's](../probes/element-progress.mjs). The two apps are **read**.

### Before and after

[See both](../sketches/progress.html), from a server. Two boxes imitate less motion and forced colours. In [`progress.css`](../../../src/components/progress.css), besides the block above:

```css
/* inside progress:not(.spinner), in its &:indeterminate */
&::-moz-progress-bar {
  background: none;
}

/* in place of the selector progress:indeterminate */
@media (prefers-reduced-motion: reduce) {
  progress:not(.spinner):indeterminate,
  progress.spinner {
    animation: none;
    background-position: 50% 0;
  }
}
```

Write both selectors. With the first alone the spinner turns again (**observed**). The second also stills a spinner that was given a value by mistake, which today turns whatever the person asked.

The example gains its figure: `<label>Upload, 40% <progress value="40" max="100"></progress></label>`. The document gains what a page has to know:

- No `value` means that nobody knows; `value="0"` means nothing yet.
- It needs a `label`, or `aria-labelledby`.
- A change of value is not promised to be spoken. ARIA's [live regions](https://www.w3.org/TR/wai-aria-1.2/#live_region_roles) do not include a progress bar (**read**).
- It cannot say that work failed, so the app takes the bar away and a sentence says so.

**For the apps.** Practical-pig and the studio wrap the bar and its figure in a `label`, or point at the figure with `aria-labelledby`. That is their work, and nothing here waits for it.

### Edits, in order

`git apply --include='*progress*' --include='*spinner*' --include=dev/index.html specs/006-next-key/elements/waiting.patch`

1. `src/components/progress.css`: the rules above, and the spinner's below.
2. `src/components/progress.md` and `spinner.md`.
3. `dev/progress.html`: the meters go, since they have a page of their own, and the ring inside a disabled button goes, since the document forbids it. In `dev/index.html`, the spinner's line.
4. By hand, a line in `CHANGELOG.md` under *Unreleased*.

Leave alone the tokens, the drawing, and `button.css`, which borrows the turning from this sheet: `ins-spin` keeps its name.

### Proof and exit

The probe compares pictures of a bar waiting, at 0, 20, 40, 80 and 100, and of no bar: no two may be alike, in light, in dark, with less motion and in forced colours. The controls are ordinary motion, in which bar, ring and busy button all still move, and Chromium and WebKit in ordinary colours, where no pixel may change. Stop when it passes with `KIT` and `PART=progress`, and `pnpm test` with it. To back out, revert the change; the button's ring does not rest on it.

Not known: what a screen reader says of any of this, and what a real contrast theme paints. A light that stands in the middle of the track might be read as “half done”. It does not start at the left, as a value does, but a person should look.

**Tried:** a second agent built from the plan's words and from the patch, and saw each case fail and then pass in all three; rebuilt and rerun since. **Not tried:** a screen reader, a real contrast theme, an installed browser.

## Spinner

**Change.** Its document says that the words beside it name it, and they do not; and the ring loses its shape in two places. Ready, with the progress bar.

### Case and evidence

“Is it still going?” Practical-pig puts a ring and “Opening the model” over its drawing.

- **The name.** Loose words beside the ring leave it without one. `aria-label` with the same words puts them in the tree twice, as practical-pig does (**observed**, Chromium's tree, and Playwright's reading in the others).
- **The shape.** In a flex row whose words need more room, the ring is 8 px wide and 16 high in Chromium and WebKit. Practical-pig's is such a row (**reasoned**: it narrows once the words are longer than the space).
- **Forced colours.** Its two colours become one. An even circle turns, and nobody can see that it does (**observed**, Chromium and Firefox).

### Before and after

[See both](../sketches/spinner.html). Two declarations in `progress.css`:

```css
progress.spinner {
  flex: none;
  /* the rest as it is */
}

@media (forced-colors: active) {
  progress.spinner {
    border-block-end-style: none;
  }
}
```

And one form in the document, in place of two sentences that were wrong:

```html
<p><progress class="spinner" aria-hidden="true"></progress> Reading the pantry</p>
```

The ring is decoration, as the skeleton is, and the words say what is waited for. With less motion a ring that works and a ring that is stuck are the same picture, so the document no longer shows one alone. Where the words come as news, they are in a `role="status"` that was already on the page.

**Considered.** `aria-labelledby` on the words keeps the ring in the tree, and the words are there twice. It is worth going back to if somebody who listens misses the ring. That is the price: a person meets a sentence, no longer an object called a progress bar.

**Who pays.** Nobody has to. A ring with an `aria-label` works as before.

### Edits, proof and exit

They are the progress bar's, done in the same change. The probe expects a ring 16 px wide in the tight row, and in forced colours a picture that changes with half a turn, where today's does not. In Firefox's emulation the ring takes the browser's own grey, `#8f8f9d`, in both; that is left as it is.

The busy button draws its own ring, in `button.css`, and it needs the same missing side. That belongs to the button's plan.

**Tried:** with the progress bar, by the same second agent and again since: the name, the tight row, the forced ring and less motion. **Not tried:** as for the progress bar.

## Meter

**Change.** In Firefox our three colours are hidden under the browser's, and in Chromium's forced colours an empty meter is nothing. Ready.

### Case and evidence

“How full is the pantry?” The notebook answers with a meter, and the figure in words.

- Firefox paints gradients of its own on the track and on the value, and we clear neither. Ours lie underneath, in light and in dark (**observed** in pixels; **read** in [Firefox's sheet](https://raw.githubusercontent.com/mozilla-firefox/firefox/main/layout/style/res/forms.css)).
- Those gradients are also all that Firefox draws in forced colours. Cleared alone, the meter vanishes there (**observed**, [the scout's probe](../probes/element-meter.mjs)). The two rules go in together.
- In Chromium's forced colours the length survives and the track does not, so 0 is blank.
- Our example says that the number is written beside the meter, and does not write it.

### Before and after

[See both](../sketches/meter.html); in ordinary colours, only Firefox differs. In [`meter.css`](../../../src/components/meter.css), `background-image: none` on `meter`, and on `meter::-moz-meter-bar` in a rule before the three that colour it. Then the block of forced colours: the same five declarations on `meter`, and `background-color: currentColor` on each engine's three parts, under the selectors that the sheet already uses. The three parts look alike there. The length and the words carry the meaning, as the document always said.

In the document, the example becomes `Disk used, 72 of 100 GB`, and three facts are added:

- The element has no unit, and draws 12 of 10 as 10 of 10.
- Without `low`, `high` and `optimum` a full disk is drawn as good. Without `optimum` alone, the platform takes [the middle of the range](https://html.spec.whatwg.org/multipage/form-elements.html#the-meter-element) and so guesses which end is good (**read**).
- A value exactly on the edge of the best part is the best in Chromium and WebKit and the middle in Firefox (**observed**). The standard does not settle it, and the words do.

The paragraph on measuring and adjusting stood word for word here and in `progress.md`. It stays there, where this document already sends the reader.

**Who pays.** Whoever has grown used to Firefox's brighter green and red will see ours, which are darker.

### Edits, proof and exit

`git apply --include='*meter*' specs/006-next-key/elements/waiting.patch`, then a line in `CHANGELOG.md`. The page and the tokens stay. Do not take `background-image: none` without the block of forced colours.

The probe compares the three parts and the track with swatches of the tokens, in light and in dark: today Firefox matches none of them, and must match all. In forced colours it expects 0, 24, 72, 93 and no meter to be five pictures. The control is Chromium and WebKit, which keep every ordinary pixel. Run it with `KIT` and `PART=meter`. Stop there, with `pnpm test`. To back out, revert the change.

**Tried:** a second agent built from the patch and saw each case fail and then pass, forced colours in Chromium and Firefox only; rebuilt and rerun since. **Not tried:** a real contrast theme, a screen reader, an installed browser.

## Skeleton

**Change, in the documents alone.** It keeps a page still, which a sentence alone does not; but it says nothing, and our document stops at success. Ready.

### Case and evidence

“Something is coming here.” The sentence and the bars were tried on the same card, 600 px wide. What follows the card moved 0 px with skeletons, and 65 with a sentence in their place (**observed**, all three, [probe](../probes/element-skeleton.mjs)). So the element earns its place, in a narrow case: a long wait, nothing older to show, and words whose length can be guessed. When the words were twice as long, on a phone's width, the page moved 97 px in spite of the bars.

- **It says nothing**, to a person who listens, and in forced colours it is not drawn (**observed**, Chromium and Firefox). So a sentence has to stand anyway.
- **Where the sentence stands matters.** ARIA lets assistive technology [ignore changes inside a busy region](https://www.w3.org/TR/wai-aria-1.2/#aria-busy) until it is no longer busy (**read**: a *may*). So it stands outside.
- **It must change, not go.** In its own line above the card, a sentence replaced by another keeps the page still. Emptied, it moves it 40 px (**observed**, all three, the lead's probe).
- **Failure.** The document takes the bars away “when the content is there”. If it never is, they go on pulsing.

### Before and after

```html
<p role="status">Reading Paola's card…</p>
<article class="card" aria-busy="true" aria-label="Paola Esempio">
  <div class="skeleton" aria-hidden="true"></div>
  <div class="skeleton" aria-hidden="true" style="inline-size: 70%"></div>
</article>
```

When the reading ends, well or badly, the app takes away `aria-busy` and the bars, and the sentence changes: “Paola's card, as of now”, or what failed, with a button that tries again. This is the form of [the recipe](../recipes/what-i-asked-for.md#with-the-kit).

The markup above is the page while it waits. An app lets the script that reads write the bars, `aria-busy` and the sentence, into an empty card and an empty `role="status"`: written in the HTML, they stay for ever if the script does not arrive. The price is that what follows moves once, as the wait appears (138 px on the probe's card). The document also says when to do without. On the page, the card can now fail, and it has a name while it waits; today its `aria-labelledby` points at nothing.

**Considered and left.**

- *An outline in forced colours.* The bars come back as empty boxes, the picture of a form nobody can fill. With the sentence beside them nothing is lost (**reasoned**).
- *A table of nothing but skeletons*, whose bars have no width. With its headings, which are known before the rows, it is right.

### Edits, proof and exit

`git apply --include='*skeleton*' specs/006-next-key/elements/waiting.patch`

`src/components/skeleton.md`, `dev/skeleton.html`, and the comment at the head of `skeleton.css`. No rule changes, so there is no sketch. On the page, press each of the three buttons. On a wide window the card must measure 133.2 px before and after a good reading (at 320 px it grows to 157.2, since the lines wrap); after a bad one no bar is left and the sentence says so. A button pressed from the keyboard keeps the focus. All of this was seen in all three. Stop there, with `pnpm test`.

The page removes the failed card and does not write `hidden` on it, because a card ignores `hidden` today and leaves an empty box 44 px high. When the shared rule for `hidden` is built, either will do.

**Tried:** a second agent worked the patched page in all three; the advice about the script, written after that, was tried since. **Not tried:** a screen reader, a real contrast theme, an installed browser.

Unknown: whether a screen reader really holds back what changes in a busy region. An hour with VoiceOver would settle it, and until then the sentence is safe where it is.
