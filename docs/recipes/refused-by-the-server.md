# Refused by the server

*It said no. What does the page show now? Also searched as: server-side validation, error summary, 422.*

**Send the form back filled in, list what was wrong at the top, and put the focus on that list with `autofocus`.** It is a new page, so all the person needs must be written into it.

## Which focus

| The focus goes to | What the person gets | The price |
| --- | --- | --- |
| A list at the top | How many problems, each with a link. Room for a problem that belongs to no field | One more step to the field |
| The first refused field | The place to type | The other problems may go unnoticed, and a problem with no field has no place |

Take the list, even for one problem, so that one rule covers every refusal, as [GOV.UK's error summary](https://design-system.service.gov.uk/components/error-summary/) does. The [WAI forms tutorial](https://www.w3.org/WAI/tutorials/forms/notifications/) recommends such a list too, and on the same page the focus on the first wrong field.

## The HTML

This is the page that comes back, whole. It needs no script.

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Not saved: New batch</title>
<style>input, select, textarea { scroll-margin-block-start: 3em }</style>
<div role="group" aria-labelledby="problems" tabindex="-1" autofocus>
  <h2 id="problems">Not saved: 4 problems</h2>
  <ul>
    <li>The notebook is closed for stocktaking until six.</li>
    <li><a href="#name">“Orchard row 3” is already in the notebook. Choose another name.</a></li>
    <li><a href="#crates">Give 6 crates or fewer. There is no room for 8.</a></li>
    <li><a href="#jar">There are no large jars left. Choose small.</a></li>
  </ul>
</div>
<h1>New batch</h1>
<form method="post" action="/batches">
  <p>
    <label for="name">Name</label><br>
    <input id="name" name="name" value="Orchard row 3" required aria-invalid="true" aria-describedby="name-why"><br>
    <strong id="name-why">“Orchard row 3” is already in the notebook. Choose another name.</strong>
  </p>
  <p>
    <label for="crates">Crates</label><br>
    <input id="crates" name="crates" type="number" min="1" max="8" value="8" required aria-invalid="true" aria-describedby="crates-why"><br>
    <strong id="crates-why">Give 6 crates or fewer. There is no room for 8.</strong>
  </p>
  <fieldset role="radiogroup" aria-invalid="true" aria-describedby="jar-why">
    <legend>Jar</legend>
    <label><input id="jar" name="jar" type="radio" value="small"> Small</label>
    <label><input name="jar" type="radio" value="large" checked> Large</label><br>
    <strong id="jar-why">There are no large jars left. Choose small.</strong>
  </fieldset>
  <button>Add</button>
</form>
```

The line of style keeps the label on screen when a link takes the focus to its field.

- **The title starts with the news.** GOV.UK [starts it with “Error: ”](https://design-system.service.gov.uk/patterns/validation/), so that screen readers say it early.
- **Each reason is said twice**, in the list and under its field, in the same words. Quote the answer, or say what was wrong with it: the words stay true while the person types another.
- **A problem with no field** gets no link and marks no field. Put it first. If nothing the person can change would help, say what will, and when. Keep the form in view: the answers are their work. Keep the button if a later try can work, and leave it out if none ever can. A failed sign-in is such a problem too: GOV.UK [says not to tell](https://design-system.service.gov.uk/patterns/passwords/) whether the user name or the password was wrong.
- **`aria-invalid` marks the field**, and `aria-describedby` ties the reason to it. A hint's `id` goes first there. Radio buttons are one question, so both go on their `fieldset`, which takes `role="radiogroup"`. The link leads to the first button.
- **Every answer comes back**, except a password and a file: see [what a refused form keeps](./what-a-refused-form-keeps.md).
- **Give the form an `action`.** A link leaves `#name` in the address. A form with no `action` sends it along, and when the `#` there names something on the page, the browser [skips `autofocus`](https://html.spec.whatwg.org/multipage/interaction.html#the-autofocus-attribute). So does a reload after a link.

We expect Safari's Tab to pass over the links unless Option is held, as in Playwright's WebKit.

## What a script adds

This is about the server's reasons. For the browser's, see [errors under the field](./errors-under-the-field.md).

The mark and the reason stay while the person types a new answer. This takes both away, and puts them back if the refused answer returns, by typing or by a reset. It finds each reason by the field's `id` with `-why` after it. It looks again at `pageshow`, because [Back puts answers in late](./what-a-form-does.md#back-puts-answers-in-late). And it selects the answer a link leads to, as Tab does. Otherwise typing goes before the refused answer, and in Playwright's WebKit nowhere:

```html
<script>
for (const field of document.querySelectorAll('input:not([type=checkbox], [type=radio])[aria-invalid=true], textarea[aria-invalid=true]')) {
  const why = document.getElementById(`${field.id}-why`), words = why.textContent
  const sent = Object.assign(field.cloneNode(), { value: field.defaultValue }).value // as a field reads it
  const judge = () => { // refused only while it holds the refused answer
    const same = field.value === sent
    why.textContent = same ? words : ''
    field.setAttribute('aria-invalid', same)
  }
  field.addEventListener('input', judge)
  field.form?.addEventListener('reset', () => setTimeout(judge)) // the values change after this event
  addEventListener('pageshow', judge) // after Back
}
for (const link of document.querySelectorAll('[aria-labelledby=problems] a')) link.addEventListener('click', () => {
  setTimeout(() => document.querySelector(link.hash).select?.()) // once the browser has moved the focus
})
</script>
```

A checkbox, a radio button or a `select` keeps its mark until the next send.

Do not hold a server's reason with `setCustomValidity`: unless something clears it, the corrected form is never sent. Use it for a rule the page can judge at each change, such as two passwords that must match.

## What the server does

| What happened | It answers |
| --- | --- |
| Refused | [`422`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/422), with the page above as its body |
| Saved | [`303`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Redirections) to another page, so that a [reload](./what-a-refused-form-keeps.md#back-and-reload) does not send again |
| Saved, and sent again | The same `303`, not a refusal |

**Watch for the second press.** On a slow server, a second press was told “already in the notebook”, of the person's own batch. Give the form [a hidden key](./sent-twice.md#an-addition-needs-a-key).

The server [checks everything again](./what-a-form-does.md#the-server-checks-everything-again). The browser shows a `422` like any page. A library that sends forms for you may not: [htmx 2 ignores it](https://htmx.org/docs/#response-handling) unless told otherwise, [htmx 4 shows it](https://four.htmx.org/docs), and [Turbo expects it](https://turbo.hotwired.dev/handbook/drive).

Escape everything you write back, and build the list from the same problems as the fields:

```js
const escape = (text) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)
const list = (problems) => `<div role="group" aria-labelledby="problems" tabindex="-1" autofocus>
  <h2 id="problems">Not saved: ${problems.length} ${problems.length === 1 ? 'problem' : 'problems'}</h2>
  <ul>${problems.map(({ field, words }) => `<li>${field ? `<a href="#${field}">${escape(words)}</a>` : escape(words)}</li>`).join('')}</ul>
</div>`
```

## The mistake

```html wrong
<p class="error">That name is already in the notebook.</p>
<form method="post" action="/batches">
  <label>Name <input name="name" required></label>
  <button>Add</button>
</form>
```

The answer is gone. The focus is nowhere, the title is as before, and nothing ties the words to the field.

## Tested

| | |
| --- | --- |
| Tried, 1 January 2027 | The blocks above as printed, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6 on macOS |
| Not tried | A screen reader, so what is said aloud is what we expect; an installed browser; a phone |
| To run it again, or cite it | [The check](../../specs/007-recipes/probes/refused-by-the-server.mjs), and [how](./how-it-was-tried.md) |

## With insufferable

The same markup: the [field](../../src/components/field.md) turns the edge red for `aria-invalid="true"`. The list and the reasons are your own.
