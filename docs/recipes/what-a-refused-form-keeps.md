# What a refused form keeps

*Do I have to type it all again? Also searched as: repopulate a form, old input, keep an uploaded file, resubmission on reload.*

**Send every answer back in its field, except a password and a file.** One wrong answer should not cost the person the others.

## Which answers come back

| The answer | Send it back as |
| --- | --- |
| Text | `value="…"`, escaped |
| A number or a date | `value="…"`. The field drops what it cannot read, so quote that in the reason |
| A `textarea` | Its content, after one extra line break, which the browser drops |
| A checkbox, a radio button or an option | `checked` or `selected` |
| A password | Nothing. GOV.UK [says not to keep one after a failed sign-in](https://design-system.service.gov.uk/patterns/passwords/) |
| A file | Nothing: HTML cannot fill a file field. Ask again, or keep the upload, as below |

## The HTML

This is a piece of the page, with a kept photo. The list of problems and the marks are in [refused by the server](./refused-by-the-server.md).

```html
<form method="post" action="/batches" enctype="multipart/form-data">
  <p><label>Name <input name="name" value="Orchard row &#34;3&#34;"></label></p>
  <p>
    <label for="crates">Crates</label>
    <input id="crates" name="crates" type="number" value="eight" aria-invalid="true" aria-describedby="crates-why">
    <strong id="crates-why">“eight” is not a figure. Write it in digits.</strong>
  </p>
  <p><label>Notes <textarea name="notes">
Picked after rain.
Two crates bruised.</textarea></label></p>
  <p><label><input name="windfall" type="checkbox" checked> Windfall</label></p>
  <p><label>Shelf <select name="shelf"><option>Top</option><option selected>Middle</option></select></label></p>
  <fieldset>
    <legend>Photo</legend>
    <p>orchard.jpg is kept.</p>
    <input name="kept" type="hidden" value="8f3a91c2">
    <p><label>Use another instead <input id="photo" name="photo" type="file" accept="image/*"></label></p>
    <p><label><input name="drop" type="checkbox"> Remove the photo</label></p>
  </fieldset>
  <button>Add</button>
</form>
```

It needs no script and no stylesheet. The field for crates comes back empty, because “eight” is not a number. The words beside it say what was typed.

**Keep the upload** when choosing the file again costs something, as with a large file or a picture just taken. **Ask for it again** when it is small and quick to find. The file arrives with its name, so say which:

```html
<p><label>Photo <input name="photo" type="file" accept="image/*"></label> <strong>Choose orchard.jpg again.</strong></p>
```

## What the server does

A kept upload is a promise. The server stores the file under a name nobody can guess, notes whose it is (the signed-in person, or the session), and deletes what is never claimed after a day or so. On each send, take the first line that fits:

| What arrives | The photo is |
| --- | --- |
| A new file that you accept | The new one |
| A new file that you refuse | The kept one, if its name passes below. Refuse the form and say why |
| `drop` ticked | None |
| A `kept` name that you hold for this person | That one |
| A `kept` name already saved | The one you saved: the form has come [twice](./refused-by-the-server.md#what-the-server-does) |
| A `kept` name that you do not hold: too old, or somebody else's | None. Refuse the form and ask for the photo again |
| Neither. An untouched file field still arrives, empty | None |

If the form is refused, draw the fieldset from that result: the kept photo's name in words and in `kept`, or else a plain file field. Leave `required` off the file field while a photo is kept. The name travels in the form, so two tabs can hold two photos. Do not delete an upload the moment another replaces it, since a second tab may still name it.

We expect a request over your server's size limit to be turned away before your code reads any answer. Set the limit well above the largest file you accept. A reload stores one more copy of a new file, so count on several for each person.

Escape every answer you write back, the file's name among them:

```js
const escape = (text) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)
const notes = (text) => `<textarea name="notes">\n${escape(text)}</textarea>`
```

### Back and reload

- **Back** shows the form with the typed answers. Do not count on an empty password: where Chromium had kept the page alive for Back, it was still filled in.
- **Reload** sends the refused form again. Installed browsers [may ask first](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Redirections).
- **Do not add `Cache-Control: no-store`** without a reason. With it, going Back and then Forward gave an error page in Chromium and Firefox.
- **WebKit may send a refused form again** when Back or Forward lands on its page. If the world has changed, it can now be saved.

## The mistake

```html wrong
<label>Password <input name="password" type="password" value="plum"></label>
```

The dots hide it from the eye. Anything that can read the page can read the password, and so can a copy of the page that somebody saved.

## Tested

| | |
| --- | --- |
| Tried, 1 January 2027 | The blocks above as printed, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6 on macOS. Back to a page kept alive, in Chromium alone |
| Not tried | A server that keeps uploads, so the table of photos is advice; an installed browser, and its question before a reload; a phone |
| To run it again, or cite it | [The check](../../specs/007-recipes/probes/what-a-refused-form-keeps.mjs), and [how](./how-it-was-tried.md) |

## With insufferable

The same markup, drawn by the [field](../../src/components/field.md).
