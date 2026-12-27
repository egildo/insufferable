# One and a half: trial

## The answer

Plain HTML holds the recipe: text for a measure, a number field for a count, a range for a rough amount, two fields for two ends. Installed Chrome on an Italian Mac takes “1,5” as one and a half, but still turns “1.234,5” into 1.2345 and “2 kg” into 2, so the measure stays in a text field. A script is needed for the bounds of that field, for showing the figure as read, and for the figure beside a slider.

[Specimen](../../recipes/one-and-a-half.html), [trial](../../probes/recipe-one-and-a-half-trial.mjs), [installed Chrome](../../probes/recipe-one-and-a-half-chrome.mjs).

## What I saw

Engines: Chromium 153, Firefox 155, WebKit 26.6 under Playwright; Google Chrome 159 installed, headless, throwaway profile, macOS 26.6.2 in Italian.

Typed in a number field (**observed**; page `it` or `en` made no difference in either column):

| Typed | Installed Chrome, Italian | Bundled Chromium, English |
| --- | --- | --- |
| 1,5 | 1.5 | **15** |
| 1,500 | 1.500 | 1500 |
| 1.234,5 | **1.2345** | **1.2345** |
| 2 kg | **2** | **2** |

- **observed** None of these reports bad input.
- **reasoned** Chromium follows the browser's language, not the page's. The step that could be wrong: the two differ in version and build as well as language.
- **observed** The text field keeps and sends “1,5”, and refuses “1.234,5”, “2 kg” and “ 1,5 ” with spaces around it. Enter sends “1,5”; 25 is stopped by the script. Same in the three engines.
- **observed** “1.234” passes as one and a bit. The echo reads “1,234 kg” because the page is Italian. **reasoned** On an English page the echo repeats “1.234” and warns nobody.
- **observed** Clear (`reset`) does not clear a `setCustomValidity` message: the emptied field stays refused. The script must listen for `reset`.
- **observed** Without script: 25 passes; after End on the slider the form sends 3000 while the figure still says 1200.
- **observed** By keyboard and pointer (arrows, End, click and drag on the track) the slider and its figure agree. An arrow adds one jar.
- **observed** (Playwright's snapshot) The unit in the label is in the field's name. In the fieldset, each name carries its own “mm”; the legend names only the group.
- **read** `min` and `max` do not apply to text, and [`pattern`](https://html.spec.whatwg.org/multipage/input.html#the-pattern-attribute) is a whole-value match. HTML offers nothing that reads a comma as a number.
- **read** A number field is for where [arrows make sense](https://html.spec.whatwg.org/multipage/input.html#when-number-is-not-appropriate); a range is where the exact value is [not important](https://html.spec.whatwg.org/multipage/input.html#range-state-(type=range)). Localised entry is [encouraged, non-normative](https://html.spec.whatwg.org/multipage/input.html#input-impl-notes).
- **read** [`inputmode="decimal"`](https://html.spec.whatwg.org/multipage/interaction.html#attr-inputmode-keyword-decimal) *should* show the locale's separator on a virtual keyboard.
- **read** A [`label`](https://html.spec.whatwg.org/multipage/forms.html#the-label-element) may hold no second labelable element, and `output` is one. So the figure sits outside the label, tied by `for`.
- **read** ARIA in HTML: the native [range](https://www.w3.org/TR/html-aria/#el-input-range) is a slider and authors *should not* add `aria-valuemin` or `aria-valuemax`; [`output`](https://www.w3.org/TR/html-aria/#el-output) is a status. The Practices [slider pattern](https://www.w3.org/WAI/ARIA/apg/patterns/slider/) warns that touch screen readers may fail to move one; it does not say whether the native range is included.
- **read** practical-pig `app/pick.html` `moveLine` replaces the first comma and calls `Number`; its Tolerance is a number field.

## What surprised me

- The map's worst case, 15, is an English browser. An Italian one is safe for “1,5” and still unsafe for thousands and units.
- The map asked what Italian Chrome does. Its condition for number fields (“1,5” taken rightly) is met for Chrome, but “1.234,5” argues against relying on it.
- A count has the same trap at thousands: **reasoned** an Italian “1.500” jars becomes 1.5, refused only by `step="1"`.

## What I could not settle

- **Installed Safari: unknown.** Driving it needs Remote Automation switched on. Typing “1,5” and “1.234,5” into a number field there settles it.
- **Chrome with English menus on this Mac: unknown.** `--lang=en-US` did not change its language. A headed Chrome with its language set to English settles it.
- Real keys from a physical keyboard, the iPhone decimal keypad, and whether the two `output`s talk over the slider and the typing with a screen reader: all need devices. The slider's figure is a live status updated at every step.
