# What stands round the combobox's list

## The answer

Yes. A clear outline on the current option only shows as a box in forced colours and not at all otherwise, with no system colour named. Round the list, a readonly field can be changed, a moved element stops following its list, Firefox drops disabled options, and the `empty` line blocks the button under it.

[Probe](../../probes/element-combobox-marks.mjs): Playwright Chromium 153, Firefox 155, WebKit 26.6; forced colours emulated in the first two.

## What I saw

### The current option

- **read** Forced colours [replace `outline-color` and `border-color`](https://www.w3.org/TR/css-color-adjust-1/#forced-colors-properties); only background colours keep their transparency.
- **observed** Shipped: current and not current differ by 0 pixels, in both engines.

Candidates as style elements. Pixels changed, device scale 2:

| | [(a) outline](./combobox-marks-a.png) | [(b) bar](./combobox-marks-b.png) |
| --- | --- | --- |
| Forced, current against not, Chromium / Firefox | 9456 / 11671 | 348 / 335 |
| At rest, against shipped | 0 | 0 |
| Ordinary light and dark, against shipped | 0 | 0 |

**observed** Neither moves anything; both hold under the pointer, wrapped and right to left. Control: a clear outline at rest paints every option. I can tell (a) at a glance; (b) is a thin sliver, bent by the rounded corner.

(a), **reasoned** from [the rules](../../../002-token-refinement/contracts/rules.md), not built: in `ins.combobox.option`, `outlineColor: {ins.color.clear}`, `outlineWidth: {ins.ring.width}`, `outlineOffset: {ins.ring.inset}`; in the stylesheet, inside `& > li`:

```css
&[aria-selected=true] { outline-style: solid; }
```

### Disabled options

- **read** [`options` holds every `option`](https://html.spec.whatwg.org/multipage/form-elements.html#the-datalist-element); a disabled or empty-value one is not a *suggestion*.
- **observed** Of one enabled and two disabled, Firefox's `datalist.options` holds 1, the others 3. Chromium and WebKit announce 3.
- **observed** A lone message (tabularius: "Reading the record"): Firefox shows the `empty` line instead. The others announce "1".
- **observed** These two changes draw all of them in the three engines and count only the enabled:

```js
this.#datalist?.querySelectorAll('option') ?? []                        // in #read
this.#announce(this.#shown.filter((i) => !this.#choices[i].disabled).length);
```

A message is then not announced.

### A held field

- **observed** `readonly`, all three: with `filter="none"`, Down then Enter turns "Vranja" into "Champion". With either filter, Escape twice empties it.
- **read** HTML asks for suggestions [only while the person may edit the value](https://html.spec.whatwg.org/multipage/input.html#the-list-attribute).
- **observed** Bare datalist: WebKit writes "Champion" into a readonly field too. Chromium and Firefox show nothing to the probe, even on the free control: **unknown**.
- **observed** This guard holds the value, and Enter is the form's again:

```js
if (event.target !== input || !input || input.readOnly) return;          // in #onKeydown
```

### A moved element

- **observed** After `parent.append(combobox)`, a rewritten datalist no longer redraws the open list, inside or outside the element, in all three. Outside, typing does not catch up either; inside, it does at the next letter. One line in `disconnectedCallback`, after the observers disconnect, cures both:

```js
this.#datalist = null;
```

### A removed element

- **observed** Left on the field: `role="combobox"`, `aria-autocomplete="list"`, `aria-haspopup="listbox"`, `aria-controls` (to a list that is gone), `aria-expanded="false"`, `autocomplete="off"`. `list` is restored. An author's `autocomplete="address-level2"` is lost.
- **reasoned** A person would only lose address autofill. I know no app that removes the element and keeps the field. The cleaning:

```js
// in #setup, before the role is written
if (input.getAttribute('role') !== 'combobox') this.#was = input.getAttribute('autocomplete');
// in disconnectedCallback
for (const name of ['role', 'aria-autocomplete', 'aria-haspopup', 'aria-controls', 'aria-expanded']) this.#input?.removeAttribute(name);
if (this.#was == null) this.#input?.removeAttribute('autocomplete'); else this.#input?.setAttribute('autocomplete', this.#was);
```

### The `empty` line

- **observed** All three: it covers six of nine sampled points of the button, centre included. Three clicks send nothing, so it is not one lost click. A click elsewhere or Tab closes the list; Enter in the field sends.
- **observed** With a hint under the field and no `empty`, three clicks send three times.

## What surprised me

- Escape, not only Enter, changes a readonly field.
- WebKit's own datalist ignores `readonly`.

## What I could not settle

- What a real Windows theme paints. Firefox's dark forced palette did not emulate.
- Whether (a), looking like a focus ring, misleads beside the field's ring.
- Whether installed Safari writes into a readonly field.
