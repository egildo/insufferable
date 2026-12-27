# Avatar: scout's note

## The answer

Something should change. Alone the avatar is named once, but beside a written name our main markup (`aria-label` or `alt` with the full name) says the person twice, the shipped group never names its last two, and `hidden` hides neither avatar nor group. The manual's `aria-label=""` gives a clean name inside a button, link and option, but the letters stay in a list item, which is also what its page is before the script.

## What I saw

Probe: [`element-avatar.mjs`](../../probes/element-avatar.mjs). "All three": Chromium 153.0.8010.12, Firefox 155.0, WebKit 26.6 under Playwright. "Tree" is Chromium's own; for Firefox and WebKit there is only Playwright's `ariaSnapshot`. No screen reader.

**Alone** (observed): initials with `role="img"` and `aria-label`, and a picture with `alt`, are one named image. Without a role the snapshot reads "PE"; Chromium keeps the name on a generic box, the letters inside. A picture without `alt` is a nameless image.

**Beside the written name** (observed; computed names in Chromium, the snapshot agrees):

| Avatar | Button, link, option | List item |
| --- | --- | --- |
| `aria-label` or `alt` = the name | name twice | name twice |
| `role="img" aria-label=""` (manual) | once | "PE", then the name |
| no role, no label | "PE Paola Esempio" | "PE", then the name |
| `aria-hidden="true"`, or `alt=""` | once | once |

**The group** (observed, `dev/avatar.html`): a list of four items named "Editors: Paola Esempio, Giulio Rossi, Anna Verdi and 2 more". The fourth is an empty item. Each listed person is named twice (list and item); the other two are named nowhere. A last item labelled "and 2 more", or written so, is not empty.

| `avatar.md` claims | Result |
| --- | --- |
| "Named once." | In its own example the list's label repeats every item. |
| "the list's `aria-label` names them all" | The shipped page says "and 2 more". |

**WebKit and the list** (read): without markers, outside `nav` and without `role="list"`, WebKit's [current source](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/accessibility/AccessibilityNodeObject.cpp#L425) makes a `ul` a group. That covers `ul.avatars`. It is deliberate ([bug 170179](https://bugs.webkit.org/show_bug.cgi?id=170179)).

**Missing picture** (observed, all three). With a name in `alt`: Chromium draws its broken mark and "Paola", Firefox the cut name, WebKit a question mark. With `alt=""`: a mark, an empty circle, and nothing at all (0×0) in WebKit.

| Least repair | Works without script | Cost |
| --- | --- | --- |
| `<object data="…">PE</object>` inside a named `span.avatar`, centred by two rules | yes, all three | no `alt`, `srcset` or lazy loading; `object-fit` on the loaded picture untried |
| `<img alt="">` laid over the initials | only Firefox | Chromium and WebKit paint their mark over the letters |
| one capturing `error` listener | no | must be in place before the picture fails; added later, it misses |

**Drawing** (observed):
- `hidden` leaves `span.avatar`, `img.avatar`, `ul.avatars` and its `li` displayed, in all three: the kit's `display` outranks it. `button.css` and `menu.css` already guard against this.
- "WMW" is 35 px in a 34 px circle, at root 16 and 32 px. One, two, three "PEV" and Chinese letters fit a lone circle, also with text spacing.
- In the group the next circle covers the ends of "PEV", "WM" and "WMW" (screenshot).
- Right to left mirrors, with the same 8 px overlap.
- Forced colours (Chromium, Firefox): a lone circle vanishes and the letters remain; in the group the ring draws every circle.
- Printing: Chromium's PDF without backgrounds, from a dark screen, has dark, legible letters.

**Use** (observed by search): none of the author's other repositories uses it. Lazeby's `.avatar` is its own, in mock pages.

## What surprised me

- The manual is cleaner than [accname 2F–2G](https://www.w3.org/TR/accname-1.2/#step2F) suggests: an empty `aria-label` is [skipped](https://www.w3.org/TR/accname-1.2/#step2D), so I expected the letters in the button's name. Chromium's tree does not put them there, nor does the snapshot. ARIA also [requires a name for `img`](https://www.w3.org/TR/wai-aria-1.2/#img), so the manual's form is not valid.
- HTML already answers the case: a picture repeating nearby text [takes `alt=""`](https://html.spec.whatwg.org/multipage/images.html#a-graphical-representation-of-some-of-the-surrounding-text). For initials the equivalent is `aria-hidden="true"`, which was clean everywhere (reasoned). `avatar.md` shows no such case.

## What I could not settle

- What a screen reader says for a nameless image holding "PE", or for the letters under a named one.
- Whether Safari really drops the list; hearing it with VoiceOver would settle it.
- Paper from Safari or Firefox without backgrounds. Firefox's print emulation switches to light colours; the others keep dark ones.
