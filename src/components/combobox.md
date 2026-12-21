# Combobox

A text field with suggestions under it, for a value the person may also write themselves: `<insufferable-combobox>` holding an `<input>` that names a `<datalist>`. An editable combobox with list autocomplete, as the WAI-ARIA Authoring Practices describe it (https://www.w3.org/WAI/ARIA/apg/patterns/combobox/).

```html
<insufferable-combobox results="{n} results" empty="No matches">
  <label>Variety <input list="variety" name="variety"></label>
  <datalist id="variety"><option value="Champion"><option value="Vranja"></datalist>
</insufferable-combobox>
```

- **To pick one from a fixed list, use a `<select>`:** the platform draws and keeps it, and the field's customizable look (`appearance: base-select`) already styles it. The combobox is for the other case, a value that is free.
- **Without script it is the platform's own datalist.** With script, the element reads the options, takes the `list` attribute off the field, and draws its own list: a popover under the field, as wide as the field, on the menu's raised surface (`ins.combobox`), flipping above when there is no room. It puts the attribute back if the element is removed.
- **Focus stays in the field.** The option a key has reached is `aria-selected` and the field's `aria-activedescendant`; it takes the accent (`ins.comboboxOption`), and the option under the pointer the fill. The element writes `role="combobox"`, `aria-autocomplete="list"`, `aria-expanded`, `aria-controls`, `aria-activedescendant`, and `autocomplete="off"` so the browser's own list does not cover this one.
- **A long option stays in the list.** The list is at most as wide as the room from the field to the window's edge (`max-inline-size`), so a long option never widens the page. An option is one line, cut short with an ellipsis where the list ends; the active one, which a key has reached, wraps, so that it is read whole without script. The popover stays reachable under zoom: it flips above the field when there is no room below, and scrolls past the measure.
- **The keyboard.** Down and Up open the list and move the active option, wrapping and passing over a disabled one; Alt with an arrow opens or closes it without moving; Enter chooses the active option, and is the form's when there is none; Escape closes the list, then empties the field; Tab closes it and moves on; Home, End and the caret are the field's. The rules are pure functions in `keys.ts`, tested.
- **Filtering.** The element narrows the datalist by what is typed, in any case and with or without accents (`matches`, tested), over the option's text and its value. An app that narrows the options itself, from a server, says `filter="none"` and rewrites the datalist; the element follows, also while the list is open.
- **Events out are the platform's.** `input` while the person types; when an option is chosen, `input` then `change`, with the value in the field's `.value`. The element keeps no state: the field's value is the value, and the app owns the rest. It speaks as an input does, as the splitter does, since a command could not carry a value.
- **The words are the app's.** `results` is the phrase announced as the list changes, `{n}` for the number; `empty` is the line shown when nothing matches. The element ships no words, so an app in another language is never half in English. With none, nothing is announced and an empty list is not shown, which is a gap an app should not leave. One phrase has one form: a language with plural forms sets the attribute as the count changes.
- **Not built:** option groups and rich options (a datalist cannot hold them), multi-select and a tag input (compose chips beside the field, in the app), creating an option, a strict mode that refuses a value that is not listed, and virtual scrolling. Whether the platform will grow an editable combobox of its own is open (Open UI's explainer, https://open-ui.org/components/combobox.explainer); when it does, this element becomes a stylesheet.
