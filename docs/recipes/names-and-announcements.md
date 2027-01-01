# Names and announcements

*It just says “button”. Also searched as: accessible name, aria-label, aria-describedby, aria-live, role alert, screen reader.*

**Give each control one name that tells it from the others. Put news in words, with a quiet place for them on the page from the start.**

The browser hands names and roles to assistive technology, such as a screen reader, as a tree. What this page says about names was read by a testing tool and from Chromium's tree. Nobody listened.

## Name it once

**Take the name from words on the page where you can, and make it say which one.** Buttons that all show “×” are all called “×”. `aria-label` replaces what is inside, so it names each:

```html
<ul>
  <li>windfall <button type="button" aria-label="Remove windfall">×</button></li>
  <li>ripe <button type="button" aria-label="Remove ripe">×</button></li>
</ul>
```

Where words are in view, [start the name with them](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html). And name a thing once. This button is called “Search Search”:

```html wrong
<button type="button"><svg role="img" aria-label="Search" width="16" height="16"><circle cx="8" cy="8" r="5"/></svg> Search</button>
```

With `aria-hidden="true"` on the drawing, in place of the role and the label, it is called “Search”.

## A hint describes, it does not name

**Put the hint beside the label, and tie it with `aria-describedby`.** The name says what the field is. The description adds to it.

```html
<label for="kg">Fruit, kg</label>
<input id="kg" name="kg" aria-describedby="kg-hint">
<small id="kg-hint">From 0.1 to 20.</small>
```

Move the hint inside the `label` and it becomes part of the name. Do not point `aria-describedby` at words inside a closed `details`: in Chromium 153 the description was empty.

## A drawing is not an announcement

**A dot that turns red, a spinner or a number in plain text that changes does not announce itself.** News is a sentence in a live region: a part of the page whose changes are read out. A drawing that only repeats the sentence can be hidden with `aria-hidden="true"`.

A progress bar still needs a name. Words that only stand beside it do not give one, so wrap both in a `label`:

```html
<label>Printing <progress></progress></label>
```

## The place for news is there first

**Put an empty `role="status"` in the page from the start, then write the words into it.** WCAG's technique asks for the role to be there [before the message](https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA22).

```html
<p id="said" role="status"></p>
<button type="button" id="save">Save</button>
<script>
document.getElementById('save').addEventListener('click', () => {
  document.getElementById('said').textContent = 'Saved: Quince, 2 kg.'
})
</script>
```

A region with `hidden` on it is not in the tree, so it is not there yet.

## When to interrupt

**Interrupt only for bad news about the person's own press: it was refused, or nobody knows what became of it.** `role="alert"` interrupts. A `status` waits its turn. ARIA says [not to interrupt](https://www.w3.org/TR/wai-aria-1.2/#aria-live) unless it is imperative.

An alert is the exception to [the place that is there first](#the-place-for-news-is-there-first). Add it with its words. One that is on the page as it loads [is not announced](https://www.w3.org/WAI/ARIA/apg/patterns/alert/).

```html
<form id="batch">
  <button type="button" id="save">Save</button>
</form>
<script>
document.getElementById('save').addEventListener('click', () => {
  const form = document.getElementById('batch')
  form.querySelector('[role=alert]')?.remove()
  form.insertAdjacentHTML('beforeend', '<p role="alert">Not saved: the notebook is full.</p>')
})
</script>
```

Each refusal takes the old message out and adds a new one. When the press works, take it out too.

## A list without bullets

**If you take the bullets off a list and the count matters, write `role="list"`.** WebKit may not announce a list with no markers as a list, [on purpose](https://bugs.webkit.org/show_bug.cgi?id=170179). Inside a `nav` it [stays a list](https://bugs.webkit.org/show_bug.cgi?id=193382) without the role.

```html
<ul role="list" style="list-style: none">
  <li>for jelly</li>
  <li>windfall</li>
</ul>
```

## Never colour alone

**Say it in words, or in a shape, as well as in colour.** Some people do not see the [difference](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html), and a Windows contrast theme replaces your colours with its own.

```html
<p style="color: #b00">Not saved: the notebook is full.</p>
```

Without “Not saved”, only the red would tell this from news that all is well.

## Tested

| | |
| --- | --- |
| Tried, 1 January 2027 | The samples in Playwright's Chromium 153, Firefox 155 and WebKit 26.6 on macOS, with no stylesheet. Names and roles as the tool works them out, alike in all three. The buttons' and the progress bar's names, and the descriptions, in Chromium's own tree. Forced colours, as a contrast theme sets them, imitated in Chromium and Firefox |
| Not tried | A screen reader, so nothing here about what is spoken. WebKit's own tree, and so the list. A real contrast theme |
| To run it again, or cite it | [The check](../../specs/007-recipes/probes/names-and-announcements.mjs), and [how](./how-it-was-tried.md) |
