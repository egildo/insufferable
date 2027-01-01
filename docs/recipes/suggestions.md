# Suggestions in a text field

*I may type one you have never heard of. Also searched as: datalist, autocomplete, combobox, creatable select.*

**If a word that is not listed is still an answer, use a text field with a `datalist`. If it is not, start with a `select`.** A `datalist` only suggests: the field takes any word.

## Which one

| You want | Write |
| --- | --- |
| Suggestions, and any word | [A field with a `datalist`](#the-html) |
| Only listed words, from a short list | [A `select`](#only-listed-words) |
| Only listed words, from a long list where people know the middle of a name | [A `datalist` and a rule](#what-a-script-adds) |
| Several words | [A `textarea`, or several fields](#several-words) |

## The HTML

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>New batch</title>
<form method="post" action="/batches">
  <label for="variety">Variety</label>
  <input id="variety" name="variety" list="stock" maxlength="40" required aria-describedby="free">
  <datalist id="stock">
    <option value="Champion"><option value="Vranja"><option value="Pèsca">
  </datalist>
  <small id="free">A name we have never stocked is welcome.</small>
  <button>Add the batch</button>
</form>
```

It needs no script and no stylesheet. The word is sent as it stands in the field, listed or not. Leaving the field sends nothing.

### Only listed words

A piece. The empty first choice makes `required` ask for a real one.

```html
<label>Variety
  <select name="variety" required>
    <option value="">Choose one</option>
    <option>Champion</option>
    <option>Vranja</option>
  </select>
</label>
```

### Several words

A `textarea` takes one word to a line and needs no script. It takes no `list`. If each word needs suggestions, repeat the field under one name, each with its own label.

```html
<label>Varieties, one to a line <textarea name="varieties" rows="4"></textarea></label>

<label>First variety <input name="variety" list="stock"></label>
<label>Second variety <input name="variety" list="stock"></label>
<datalist id="stock"><option value="Champion"><option value="Vranja"></datalist>
```

### What the browser's own list does

| You | Firefox 155 | WebKit 26.6 |
| --- | --- | --- |
| Type “ja” | Offers “Vranja” | The same |
| Type “esca”, no accent | Does not offer “Pèsca” | The same |
| Press Down, Enter | Puts the word in the field, sends nothing | The same |
| Press Enter on a word you typed in full | Sends the form | The first Enter sends nothing, the next one sends |
| Press Down, Tab | Takes the word reached | Keeps what you typed |
| Press Escape in a `dialog` | Closes the list, then the dialog | Closes the dialog at once |
| Choose a word: the field fires | `input` at once, `change` on leaving | `input` and `change` at once |

These are Playwright's builds. Its Chromium 153 would not let the test reach the list.

The list cannot refuse a word, or say how many it holds. [MDN warns](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/datalist#accessibility) that its text does not grow with zoom, that it can hardly be styled, for a contrast theme either, and that some screen readers do not announce it.

## What a script adds

Only the long strict list wants one. It refuses the sending and leaves the word where it is. It refuses “monti” too, hence the hint.

```html
<form method="post" action="/deliveries">
  <label>Grower <input id="grower" name="grower" list="growers" required aria-describedby="exact"></label>
  <datalist id="growers"><option value="Alberi"><option value="F.lli Neri (Alba)"><option value="Monti"></datalist>
  <small id="exact">Write the name exactly as the list has it.</small>
  <button>Save</button>
</form>
<script>
{
  const grower = document.getElementById('grower')
  const judge = () => {
    const listed = [...grower.list.options].some((option) => option.value === grower.value)
    grower.setCustomValidity(!grower.value || listed ? '' : 'Choose a grower from the list.')
  }
  grower.addEventListener('input', judge)
  grower.form.addEventListener('reset', () => setTimeout(judge)) // the value changes after this event
  addEventListener('pageshow', () => setTimeout(judge)) // after Back, the browser may put a word in
}
</script>
```

Without the script any word is sent, so the server checks too.

## What the server does

| What arrives | It answers |
| --- | --- |
| Nothing, spaces, or more than 40 characters | [The form again, refused](./refused-by-the-server.md) |
| A listed word | Saves it |
| A listed word spelt another way: “champion”, “Pesca” | Asks, with the page below |
| The person's “keep mine” | Saves the new word |
| A new word | Saves it |
| A word not listed, where only listed ones will do: `!stock.includes(word)` | [Refused](./refused-by-the-server.md) |

Only the server can see that “champion” and “Champion” are one thing. Let it ask, and not correct in silence: in some languages an accent makes another word. This catches case and accents, not letters such as “ø” or “ł”, which do not split.

```js
const tidy = (word) => word.normalize('NFC').replace(/\s+/g, ' ').trim()
const plain = (word) => word.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
function judge(sent, stock) { // sent is a URLSearchParams; stock holds tidied words
  const word = tidy(sent.get('keep') ?? sent.get('variety') ?? '')
  if (!word || word.length > 40) return { refuse: word }
  const like = stock.find((one) => plain(one) === plain(word))
  if (sent.has('keep') || !like || stock.includes(word)) return { save: word }
  return { ask: word, like }
}
const lines = (text) => text.split('\n').map(tidy).filter(Boolean)
const each = (sent, stock) => lines([...sent.getAll('variety'), sent.get('varieties') ?? ''].join('\n'))
  .map((word) => sent.getAll('keep').includes(word) ? { save: word } : judge(new URLSearchParams({ variety: word }), stock))
```

`judge` reads one word. `each` judges several, from either field above. Ask about them on one page: carry each word in a hidden field, respelt if the person chose so, and send each kept word again as `keep`.

The page that asks answers with status `422`, since nothing is saved yet. [Escape](./refused-by-the-server.md#what-the-server-does) both words, and carry any other answers in hidden fields.

```html
<form method="post" action="/batches">
  <p>We have “Pèsca”. You wrote “pesca”.</p>
  <button name="variety" value="Pèsca">Use “Pèsca”</button>
  <button name="keep" value="pesca">Keep “pesca” as a new one</button>
</form>
```

## The mistake

A number as the value, and the name beside it:

```html wrong
<label>Variety <input name="variety" list="numbered"></label>
<datalist id="numbered"><option value="17">Champion</option><option value="18">Vranja</option></datalist>
```

In Firefox 155 and WebKit 26.6, choosing puts “17” in the field, and that is what the person reads and what is sent. Keep the name as the value, and let the server find the number.

## Tested

| | |
| --- | --- |
| Tried, 1 January 2027 | The blocks above as printed, with the function running a small server, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6 on macOS. The browser's list in Firefox and WebKit only, by keyboard |
| Not tried | The list in Chromium or by pointer, an installed browser, a phone, a screen reader, an input method |
| To run it again, or cite it | [The check](../../specs/007-recipes/probes/suggestions.mjs), and [how](./how-it-was-tried.md) |

## With insufferable

The same markup inside `<insufferable-combobox>`, which draws its own list and also finds “Pèsca” from “esca”: see [combobox](../../src/components/combobox.md).
