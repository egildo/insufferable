# Icon, scout's note

## The answer

With the script, no private character stays in a button's or link's name. Without it the name is `U+eae5 Messages`; `content: "\eae5" / ""` in the generated rule removes that with the same pixels. A `hidden` icon is drawn, though no page I searched hides one. Both repairs are one line each; the rest is the document.

## What I saw

**Observed** with [the probe](../../probes/element-icon.mjs): Chromium 153.0.8010.12, Firefox 155.0, WebKit 26.6. "CDP" is Chromium's own tree. Firefox and WebKit names are **Playwright's**, computed from the page's styles.

**Names.** A blocked font changed no name.

| Case | No script | Script | No script, empty spoken text |
| --- | --- | --- | --- |
| button or link, icon and word | `U+eae5 Messages` | `Messages` | `Messages` |
| button, icon and `aria-label` | `Messages` | `Messages` | `Messages` |
| lone icon labelled Favourite, CDP | generic "Favourite", with text `U+eabe` | image "Favourite" | generic "Favourite" |

Playwright gives the unscripted labelled icon no name. With the empty spoken text and the script it is `img "Favourite"`.

**The rules tried,** one for each icon used, as unlayered overrides:

```css
insufferable-icon[name='mail']::before { content: "\eae5" / ""; }
insufferable-icon[hidden] { display: none }
```

All three engines kept the declaration; six icons drew the same pixels (control: another glyph differs). The script is then needed for making a labelled icon an image with its name, and warning of an unknown name. Its `aria-hidden` no longer keeps the character out of names, except in a browser that refuses the slash.

**Older browsers.** **Read** in [MDN's compatibility data](https://github.com/mdn/browser-compat-data/blob/main/css/properties/content.json): the slash needs Chrome 77, Firefox 128, Safari 17.4. **Reasoned:** an older one drops the whole declaration, and the icon with it. Writing `content: "\eae5"; content: "\eae5" / "";` avoids that. Not run in an old browser.

**`hidden`.** As built, a hidden icon keeps its 21 px and is drawn, `block` inside a button and `inline-block` outside. With the rule it is gone. `button.css` and `menu.css` have this rule for buttons and items, not icons. `git grep` in tabularius, practical-pig and studio-app found nobody hiding an icon by `hidden`, nor did the kit's `src`, `dev`, `scripts` or `examples`. tabularius hides one with `visibility`, which works. practical-pig's page records the same trap on a button.

**Without the font.** The buttons for Bold, Italic and Code become three identical squares (Firefox: tiny hex codes), and "Messages" keeps a square before it. The four buttons do not move. Sort headings show a square for either direction, and narrow by about 4 px in Chromium and WebKit: that mark is the table's, with no fixed square.

**Late font,** delayed five seconds:

| | 1 s | 4 s | 6.5 s |
| --- | --- | --- | --- |
| Chromium, Firefox | nothing where the icon goes | squares or hex codes | drawn |
| WebKit | nothing | nothing | drawn |

So an icon button is first an empty frame.

**Said twice.** `aria-label="Search"` on the icon beside the word Search gives the button "Search Search", with or without the script and the empty spoken text (CDP). The page's fault, and one line for the document: label the icon or write the word, not both.

**Another prefix.** In `examples/app`, `quince-icon` draws and `insufferable-icon` does not. For an unlisted name the console says `<quince-icon name="heart">: not one of the icons insufferable ships (src/icons.ts)`. The app has no `src/icons.ts`, and its `icons.js` says not to edit it. The file to open is `insufferable.config.json`, key `"icons"`, then build again.

## What surprised me

- Firefox logs a font warning on the app's `quince-icons.woff2`: `usFirstCharIndex 45 > usLastCharIndex 0`. The app's own mark still draws. For whoever has the build.
- Against the brief: the harm is narrow, since the character reaches a name only while the script is absent or late.

## What I could not settle

- What any screen reader says for these.
- The trees of Firefox and WebKit themselves. Installed Safari's wait for a late font.
- Whether apps outside those three hide icons with `hidden`.
