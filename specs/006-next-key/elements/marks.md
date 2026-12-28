# Marks: divider, avatar, tag, count

Four small styles over native elements. None has a script, a keyboard or a focus of its own, so each can fail in two ways only: it is not where the reader looks for it, or it says something else to a person who listens. The map kept all four because no task had met them. Tried on ordinary pages, all four want something, and most of it is prose. Two get a rule in the stylesheet: the divider and the count. No markup in the author's apps needs to change.

**The edits are written out** in [`marks.patch`](./marks.patch), made against `cda1976`. It was applied to a copy of the kit, where the build and all 108 tests passed (**observed**, Node's own runner). Each section names its part of the patch, and those parts share no file, so the four can be built apart and in any order. Two workers then tried them from this page alone ([divider and avatar](../notes/elements/marks-tried-1.md), [tag and count](../notes/elements/marks-tried-2.md)); what they found is corrected here and in the patch. Of the other families' patches one collides, that of the [news](./news.md), and only with the count: see its edits. If a hunk no longer applies, the section says what it must achieve.

**One probe holds the proofs**, [`element-marks.mjs`](../probes/element-marks.mjs). As it stands it compares the sheet of today with the planned one. After building, run `pnpm build`, then `node specs/006-next-key/probes/element-marks.mjs --built`, which holds the built sheet to the plan. On today's sheet that command fails, as it should. “All three” below means Chromium 153, Firefox 155 and WebKit 26.6 under Playwright, not installed browsers.

**What is not here.** An avatar, a group of avatars and a tag ignore the `hidden` attribute, because the display we give them outranks the browser's. An empty hidden tag leaves a dash 18 px wide (**observed**, all three, [probe](../probes/element-tag.mjs)). Much of the kit has the same fault, and [one shared rule](./shared.md#hidden) should mend these three. Only if that is refused does each sheet need its own: `small.tag[hidden]` in `tag.css`, and `.avatar[hidden]`, `ul.avatars[hidden]` and `ul.avatars > li[hidden]` in `avatar.css`, each with `display: none`.

## Divider

**Change.** A bare `hr` disappears in a grid or a column, and two in a row leave the room of two. Ready.

### Case and evidence

“The recipe ends here, and the notes begin.” The writer puts an `hr` between them, inside a column with a gap. Nothing is drawn.

```html
<div style="display: grid"><p>Peel the quinces.</p><hr><p>The paste keeps for a year.</p></div>
```

The line has no length in a grid or a flex column, whatever their alignment (**observed**, all three). The browser centres an `hr` with automatic side margins, and there such margins take all the room (**reasoned**, from [the rendering section](https://html.spec.whatwg.org/multipage/rendering.html#the-hr-element-2) of HTML). We have mended it three times without going to the cause: in the menu, in the demo and in the starter app, whose pages both carry `hr { inline-size: 100%; }`.

The document also says that a divider straight after another “takes no room”. It takes 21 px, because only its upper margin is cleared. If the first of the two is hidden, no line is drawn at all. Chromium's tree gives two separators for the pair.

### Before and after

[See both](../sketches/divider.html). In [`divider.css`](../../../src/components/divider.css), the `hr` rule gains three declarations, and the second rule is replaced:

```css
hr {
  margin-inline: 0;
  align-self: stretch;
  justify-self: stretch;
  /* the rest as it is */
}

hr:not([hidden]) + hr {
  display: none;
}
```

The markup stays the same. The token group `ins.divider.adjoined` goes, since nothing reads it any more, and with it two custom properties, `--ins-divider-adjoined-border-block-start-width` and `--ins-divider-adjoined-margin-block-start`. No app of the author's sets them.

**Considered.** `inline-size: 100%` breaks the upright line that practical-pig draws in its toolbar. `margin-inline: 0` alone does nothing in the demo's own grid, whose items keep to the start ([the scout's table](../notes/elements/divider.md)).

**Who pays.** Two uses of the automatic margins go with them.

- An app that gave an `hr` a short length finds it at the start of the line, no longer in the middle. It writes `margin-inline: auto` to have it back.
- In a flex row or a toolbar with room to spare, a bare `hr` is invisible and yet pushes what follows to the far end. It will push no longer: in a row of 400 px the next button starts at 37 px where it started at 363 (**observed**, all three). The app writes `margin-inline-start: auto` on that button, which says what is meant.

A text search of the author's repositories that use the kit found neither. The only `hr` in a row is practical-pig's upright one, which sets its own margins.

**What stays with the app.**

- A part that is only `hidden` still stands between two dividers, and both are drawn. The document will say to hide the line with the part. A selector could cover one hidden neighbour, but not the several hidden items of a menu, and half a rule is harder to remember than none.
- An upright line in a toolbar. One app draws it, in one place, with a rule of four declarations. The document will quote that rule. A second app would be the moment to take it into the toolbar.

### Edits, in order

`git apply --include='*divider*' --include=dev/demo.html --include=examples/app/index.html specs/006-next-key/elements/marks.patch`

1. `dev/divider.html`: a column under *Composition*, which shows the fault before the rule is written.
2. `src/components/divider.css` and `tokens/divider.tokens.json`, together.
3. `dev/demo.html` and `examples/app/index.html`: their own `hr` rule goes.
4. `src/components/divider.md`: *Default* and *Not built*.
5. By hand, a line in `CHANGELOG.md` under *Unreleased*:

> **A divider is drawn in a grid and in a column.** It had no length there, and two in a row left the room of two. The browser's auto margins are cleared, so a short `hr` starts at the start, and a bare one in a row no longer pushes what follows to the far end: write `margin-inline: auto` on the one, `margin-inline-start: auto` on what follows the other. Removed: `--ins-divider-adjoined-border-block-start-width` and `--ins-divider-adjoined-margin-block-start`.

Leave alone the drawing, which does not name the adjoined part, and [`menu.css`](../../../src/components/menu.css). The margin it clears will be cleared already; whoever next edits the menu can drop it.

### Proof and exit

The probe expects a whole line in eight containers. It expects one line, in the room of one, for two and three dividers together and for a hidden first. It expects one separator in Chromium's tree, and a bare `hr` that no longer pushes in a row. The controls are the upright line, still 1 by 24 px, and the menu, still whole with 11 px of room. Stop when `--built` and `pnpm test` pass and `dev/demo.html` still shows its line across the pantry. To back out, revert the change; nothing else rests on it.

Not tried: real paper, a real contrast theme, a screen reader.

## Avatar

**Change, in the documents alone.** Our examples name a person twice, and leave two others without a name. Ready.

### Case and evidence

“Who else is editing this?” The answer is a name with a circle beside it, or a row of circles. None of the author's other repositories uses the avatar, so this mends what the next page will copy.

- **Beside a written name**, `aria-label` or `alt` with the same name gives “Paola Esempio Paola Esempio” (**observed**, Chromium's tree). [`avatar.md`](../../../src/components/avatar.md) shows no other way to write it.
- **The manual** writes `role="img" aria-label=""`. In an option that comes out clean. In a list item the letters stay, and its example is a plain list until the script arrives. An image [is owed a name](https://www.w3.org/TR/wai-aria-1.2/#img), so the form is not valid either (**read**).
- **The group** on the page is labelled “Editors: Paola Esempio, Giulio Rossi, Anna Verdi and 2 more”, and then names the three again. The two behind “+2” are named nowhere, and their item is empty (**observed**, Chromium's tree). The avatars on `dev/index.html` have a label that repeats their three names in the same way.

### Before and after

HTML has the answer for pictures: one that repeats the words beside it [takes an empty `alt`](https://html.spec.whatwg.org/multipage/images.html#a-graphical-representation-of-some-of-the-surrounding-text). For initials the equivalent is `aria-hidden="true"`.

```html
<p><span class="avatar" aria-hidden="true">PE</span> Paola Esempio</p>

<ul class="avatars" aria-label="Editors">
  <li><span class="avatar" role="img" aria-label="Paola Esempio">PE</span></li>
  <li><img class="avatar" alt="Giulio Rossi" src="giulio.jpg"></li>
  <li><span class="avatar" role="img" aria-label="Anna Verdi and Marta Bianchi">+2</span></li>
</ul>
```

The list says what the group is, and each item says who. An app that does not know the other two writes “2 more”. Alone, an avatar is written as before. Nothing changes on screen, so there is no sketch.

**Considered and left.**

- *A picture that does not load.* `<object data="giulio.jpg">GR</object>` inside a named circle falls back to the initials without script, in all three. It gives up `srcset` and lazy loading, and nobody has yet had a picture fail. The document keeps its present sentence.
- *Wide letters.* “WMW” is 35 px across in a circle of 34, and in a group the next avatar covers the ends of “WM”. Initials of two letters are the ordinary case.

### Edits

`git apply --include='*avatar*' --include=manual.md --include=dev/index.html specs/006-next-key/elements/marks.patch`

`src/components/avatar.md`, `dev/avatar.html`, the group's label in `dev/index.html`, three lines in `manual.md`, and the comment at the head of `src/components/avatar.css`. No rule and no token changes.

### Proof and exit

The probe reads Chromium's tree: the shipped group with its unnamed pair, then the planned one, in which every item has a name; and the button that says the name twice, then once. It tests this markup, not the pages, so also search `manual.md`, `dev` and `src` for `aria-label=""` and for `Editors:`. Nothing should remain of either. Stop there.

Unknown: what a screen reader says. WebKit's [source](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/accessibility/AccessibilityNodeObject.cpp#L425) suggests that a list without markers is no longer announced as a list. That touches every such list in the kit, not only this one.

## Tag

**Change, in the documents alone.** The tag is right where it is used, and three sentences about it are not. Ready. Its `hidden` waits on the shared rule.

### Case and evidence

“What kind of thing is this?” One quiet word beside the name. In the author's apps and on our pages it does that. It keeps its contrast on every ground they put it on, except for the moment in which a plain button is held down (3.86 in light, 4.01 in dark). Forced colours keep its outline in Chromium and Firefox.

- **“Spoken as written”** is untrue. Chromium's tree holds “STRING” where the source says “String”, and text copied from WebKit is pasted in capitals. Chromium and Firefox paste it as written (**observed**). A [WebKit report](https://bugs.webkit.org/show_bug.cgi?id=165088) says that VoiceOver reads the capitals (**read**).
- **“The fill for its ground”**, on the page, describes the pill the tag was before 0.5.5. It is an outline now.
- **“A longer one stays on one line beside its name”** is half true. It stays whole, and goes under the name when there is no room.

The contrast table also leaves out a checked row, where the grey is at 4.79 in light and 6.43 in dark. On a solid or a pressed button it falls to between 3.41 and 1.24, so the document will say that a tag goes neither in a solid button nor in a toggle, which is pressed sooner or later. No app puts one there. It will also give the two figures for a button held down.

**Considered.** Drawing the capitals another way, so that the text stays as written. `font-variant-caps` would do it, but a browser that finds no small capitals in the font draws reduced ones, and 11 px leaves no room for that (**reasoned**). Nobody has yet been heard to suffer from the capitals. If VoiceOver spells a short tag letter by letter, as it might “IFC”, take this up again.

### Edits

`git apply --include='*tag*' specs/006-next-key/elements/marks.patch`

`src/components/tag.md`, `dev/tag.html`, and the comment at the head of `src/components/tag.css`. No rule and no token changes, and nothing to see, so there is no sketch.

Do not add the checked row to the contrast gate in `src/color.ts` as part of this. In the copy it made two of the theme tests fail: a yellow brand puts the same grey at 4.26 in dark. The document marks the row as not gated, and says why. The tree draws that same grey on its selected row, so the question is a real one, but it belongs to the theme. [The theme contract](../theme.md) now answers it, and task 7.2 corrects this row of the document.

### Proof and exit

Stop when `pnpm test` passes and “spoken as written” is found nowhere in `src` or `dev`. What the capitals do is held by the scout's [probe](../probes/element-tag.mjs), which must pass unchanged.

## Count

**Change.** After a name in the other writing direction the number is drawn before the name, and a pane's heading does not know that it holds a count. Ready.

### Case and evidence

“How many are in here?” The number stands after the name, where the eye expects it. In a left-to-right page, a tab called “سفرجل” draws its 37 on the left, before the name and beside whatever stands there.

It happens where name and number share a line of text: a tab, a pill tab, a legend, a pane's heading. A button, a summary, a label and a tree row put the number in a box of its own, and are right already; the tree row, once its script has run (**observed**, all three). The same happens to a Latin name in a right-to-left page.

The heading has a second fault. [`shell.md`](../../../src/components/shell.md) puts a count in a pane's heading, and practical-pig does so twice, but the count's selector stops at controls. There the number keeps the heading's weight and its uneven figures, beside tabs in which it does not.

### Before and after

[See both](../sketches/count.html). In [`count.css`](../../../src/components/count.css), one more selector and one more declaration:

```css
:is(button, summary, label, legend, insufferable-tree li > span) > data,
header > :is(h1, h2, h3, h4, h5, h6) > data {
  unicode-bidi: isolate;
  font-variant-numeric: tabular-nums;
  @apply --ins-count;
}
```

`isolate` keeps the number out of the direction of the words before it. Keep the two selectors apart: inside one `:is()` they would share the weight of the heavier. Do not write `.pane` here, although it is what we mean. The standard's test takes every class in a basic element's sheet for a variant, and refuses it (**observed** in the copy).

**Who pays.** Two things change for pages that are right today.

A foreign name that ends in a full stop, such as “سفرجل.” in a left-to-right page, trades one fault for another. Without a count its stop is drawn at the wrong side, everywhere. In a tab, a legend or a heading the count of today happens to hold the stop in place, and is itself on the wrong side. With the rule the count is right and the stop is wrong, as it already is in a button (**observed**, all three). `<bdi>` around the name puts both right. The rule is still worth having, because every foreign name gains by it and only those with a mark at the end lose.

Practical-pig's two headings show their number in the regular weight, as its tabs do. So does a number in the heading of any `<header>`, a dialog's or a page's. A heading such as “Harvest `<data value="2026">2026</data>`” would have a lighter year, and would have to say otherwise.

**Considered.** `<bdi>` around the name and no rule, as the map proposed. It puts the number right too, but every writer would have to remember it for every foreign name. With the rule, the document asks for it in two cases: a foreign name that ends in a full stop, and any name that the page did not write, since nobody knows how it will end.

**What the document gains besides.** Each was observed in all three.

- Leave a space before the number, or a tab is named “Messages3”.
- With nothing to count, leave the element out. An empty one still takes the gap in a button, a summary and a label, 8 px, and in a tree row, 5 px. Zero is a number, and is drawn.
- An icon button's `aria-label` replaces what is inside, so the number goes into the label.
- Nothing announces a count that changes. News that somebody waits for is a sentence in a `role="status"`.

### Edits, in order

`git apply --include='*count*' --include=specs.md --include=guide.md specs/006-next-key/elements/marks.patch`

1. `dev/count.html`: a legend with an Arabic name, and a pane's heading. Both look wrong until the rule is written.
2. `src/components/count.css`.
3. `src/components/count.md`, the sentences in `specs.md` and `guide.md`, and the description in `tokens/count.tokens.json`.
4. By hand, a line in `CHANGELOG.md`:

> **A count stays after its name, whichever way the name runs.** In a tab, a legend and a pane's heading it was drawn before a name in the other direction. A foreign name that ends in a full stop now needs a `<bdi>` there. A `data` in a heading that is a child of a `<header>` is a count too: regular weight, tabular figures.

The patch of the [news](./news.md) rewrites the same line of `guide.md`, and `git apply` refuses the whole command if one file fails. If the news went first, leave out `--include=guide.md` and add “or a pane's heading” to the list in that line by hand.

Leave alone `shell.css`, `tabs.css` and `tree.css`: none of them gives the number a weight or a direction.

### Proof and exit

The probe puts a foreign name in a tab, a pill tab, a legend, a pane's heading and a button, in both directions, and expects the number after the name in each. The controls are a name in the page's own direction, which must not move, and a `data` in a sentence, which must stay as the browser has it. It then ends a foreign name in a full stop, and expects the stop and the count both right only with a `<bdi>`. Stop when `--built` and `pnpm test` pass, and the numbers in the pane heads of `dev/shell.html` are lighter than the names before them. To back out, revert the change.

Unknown: what a screen reader says when the count of a focused tab changes its name.
