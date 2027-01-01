# Empty state

A place that has nothing in it yet, or nothing to show, with words that say why and what to do next: `<section class="empty">`, or a `<div class="empty">`.

**When not.** While a list is still being read, nobody knows that it is empty: write a sentence that says it is being read, with [skeletons](./skeleton.md) for a longer wait. In a pane, one quiet line is often enough: a plain `<p>` with no class, since the class draws nothing on a `<p>`.

In plain HTML, with what was tried: [a list that is late, empty or failed](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/late-empty-or-failed.md).

```html
<section class="empty" aria-labelledby="none">
  <insufferable-icon name="inbox"></insufferable-icon>
  <h2 id="none">No recipes yet</h2>
  <p>Write down the first one.</p>
  <p><a href="/recipes/new">New recipe</a></p>
</section>
```

Say which nothing it is. All four look alike, and the wrong sentence tells people that their work is gone:

| What happened | The heading | The words | The action |
| --- | --- | --- | --- |
| Nothing has been made | No recipes yet | Write down the first one. | New recipe |
| The search or the filter found nothing | No recipe matches “marmalade” | | Show all recipes |
| This person may not see them | You cannot see these recipes | Ada keeps this notebook. Ask them for access. | Write to Ada |
| The reading failed | We could not load the recipes | There may be some. | Try again |

- **An icon, a heading, words and the action that fills the place,** each of them optional, centred in a dashed hairline (`ins.empty`). The words are quieter, the heading in the text colour. Its children are spaced by its gap and keep no margin of their own.
- **The dashed line says the place is waiting,** where the card's solid one says it holds something.
- **A place that stands for a region** is named by its heading, `aria-labelledby`.
- **The words are the app's.** The element ships none; they are short: a heading of a few words, one line of explanation, one action. The heading is of whatever level the page needs, `h1` to `h6`.
- **An action that leads somewhere is a link,** and works before any script. One that needs the script is a `<button type="button">`.
- **Put in later, it is not announced.** The app writes the heading's words into a `role="status"` that was in the page from the start, outside this box. When the box takes the place of a list that held the focus, the app moves the focus to the field that adds, else to the list's own heading, which takes it only with `tabindex="-1"`.
- **It measures its own width.** It is a container (`container-type: inline-size`), and below 20rem, as a pane of 280 px is, its icon, its heading and its words take the sizes of a pane (`ins.empty.narrow`), where above it they take those of a page. The same markup serves both. It takes the width of what holds it, and a popover that holds one takes its own greatest width. Its words wrap wherever they must (`overflow-wrap: anywhere`), the action's label wraps within the box and the action never runs past its edge, and a paragraph that holds buttons wraps them among themselves.

Not built: sizes chosen by a class; the width decides. Its padding does not change with the width, since a box cannot query itself for its own padding.
