# Skeleton

What stands where content will be while it loads: `<div class="skeleton" aria-hidden="true">`.

**When not.** For a short wait, draw none. Where older content still answers the question, keep it and say that it is old. Where the length of the words cannot be guessed, the page moves in spite of the bars, so a sentence alone is simpler. For a button that waits, put `aria-busy="true"` on the [button](./button.md).

In plain HTML, with what was tried: [a list that is late, empty or failed](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/late-empty-or-failed.md).

```html
<p role="status">Reading Paola's card…</p>
<article class="card" aria-busy="true" aria-label="Paola Esempio">
  <div class="skeleton circle" aria-hidden="true"></div>
  <div class="skeleton" aria-hidden="true"></div>
  <div class="skeleton" aria-hidden="true" style="inline-size: 70%"></div>
</article>
```

- **A quiet bar,** as wide as the space it is given, in the line colour, `size.box` (16 px) tall, standing in a box of one line of text, `1lh`: the box takes the line height of the font it is in, and the bar is drawn in the middle of it, so that a heading's skeleton, given the heading's font, and a paragraph's, in the page's, fill the height the words will, and nothing below them moves when they arrive. On `dev/skeleton.html` the card measures 133.2 px before and after, on a window wide enough for each line of words to stay one line; `class="circle"` is a round one the size of an avatar. The app gives a bar the width of the line it stands for, and the font of the line it stands for when that is not the page's.
- **It is decoration.** It is hidden from assistive technology; the region that loads says so with `aria-busy="true"`, and the app takes that off, with the skeletons, when the reading ends. The element keeps no state.
- **The sentence says it.** Skeletons tell a person who listens nothing. In forced colours, which paint no ground, each is an empty outline. The sentence stands outside the region, since assistive technology may hold back what changes inside a busy one. When the reading ends it changes, “Paola's card, as of now”, and does not go: an emptied line moves the page as much as it held.
- **When the reading fails,** the skeletons and `aria-busy` go too. Left on, the bars go on pulsing as if something were coming. The sentence says what failed, and a button beside it tries again.
- **Let the script that reads write them.** The example is the page while it waits. Skeletons, `aria-busy` and a sentence written in the HTML stay for ever if the script does not arrive. In the HTML, leave the `role="status"` empty, and let the script add the rest.
- **It pulses** once in `motion.sweep` (1597 ms), the opacity down to half and back; where motion is reduced, it stands still.
- **Not built:** a shimmer that travels, which is a gradient animated per element and costs more than a pulse does.
