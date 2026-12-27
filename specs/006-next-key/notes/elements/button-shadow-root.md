# button in a shadow root

## The answer

Yes to both. The ruling's prepared selector, `button:where(:not(:is(…) *))`, draws the buttons in a root in all three engines and changed no button on the pages compared. It is worth making now: the kit's own `dev/studio.html` and `dev/shadow.html` show the fault in Firefox, and Mozilla's bug is open and unfixed.

## What I saw

Probe: [`element-button-shadow-root.mjs`](../../probes/element-button-shadow-root.mjs). Chromium 153.0.8010.12, Firefox 155.0, WebKit 26.6, all Playwright's own builds, not installed browsers.

- **observed** As shipped, Firefox draws all seven buttons in the root as the browser's own, pressed and busy included.
- **observed** The cause is narrower than we had it. Firefox accepts `@scope (:host)` and `(:root, :host)`. Add a limit, `to (i)`, and nothing matches, in any order of the roots.
- **observed** `(:root, :host > *)` misses a button that is a direct child of the root, in all three engines: the rule does not match the scoping root itself. Rejected.
- **observed** Two candidates make the seven equal to the same markup in a document, in three engines, with and without reduced motion: **a**, no scope; **c**, the scope kept without its limit, plus the same `:where(:not(…))`. A tab, menu item, sort button and calendar day stay undrawn.
- **observed** On the fourteen plain pages of the brief, a and c changed no computed style of any button or its `::after`, as loaded, hovered, or with pressed, `aria-disabled`, busy, solid, plain or hidden written on all. A broken sheet was caught. One Firefox reading of the button page was once missed by the hover; a rerun of that page matched.
- **observed** `dev/studio.html` is not a plain document: its chrome is in a shadow root, and Firefox draws its 17 buttons unstyled today. `dev/shadow.html` reports 530 differences in Firefox as shipped, none with a or c.
- **read** [css-cascade-6](https://drafts.csswg.org/css-cascade-6/#scope-effects): `:scope` may match the featureless host when it is the root. [Identifying roots and limits](https://drafts.csswg.org/css-cascade-6/#scope-limits): an element is in scope if it descends from the root and not from a limit. [css-shadow-1](https://drafts.csswg.org/css-shadow-1/#host-selector): only the `:host` pseudo-classes match the host.
- **reasoned** Firefox is wrong. The root is the host, the limits are ordinary elements inside the tree, and nothing in the text ties a limit to the kind of root.
- **read** [Bug 2023867](https://bugzilla.mozilla.org/show_bug.cgi?id=2023867), filed against Firefox 148: its test case is `@scope (:host) to (.element)`. Status NEW, priority P3.
- **read** Web Platform Tests: [`scope-shadow`](https://wpt.fyi/results/css/css-cascade/scope-shadow.html) passes 9 of 9 in Firefox 162.0.1, Chrome and Safari, but has no limit. None of the 67 `scope*` files in `css-cascade` pairs a `:host` root with `to`.
- **unknown** Whether Firefox 162 or 164 still fails. Bug [1979910](https://bugzilla.mozilla.org/show_bug.cgi?id=1979910) (164) reworked matching on the featureless host, for `:has`; running the matrix in a Nightly would settle it.
- **observed** `button.css` holds the only `@scope`. The `:root, :host` rules elsewhere are ordinary selectors.

## The replaced lines, candidate a

In `src/components/button.css`, `L` stands for `insufferable-tabs, insufferable-menu, th[aria-sort], insufferable-calendar td`; write it out.

Delete `@scope (:root, :host) to (L) {` and its closing brace. Then:

```css
button:where(:not(:is(L) *)) {                                  /* was: button { */
button:where(:not(:is(L) *))[aria-label]:has(> insufferable-icon) {
button:where(:not(:is(L) *))[aria-busy='true'] {
@media (prefers-reduced-motion: reduce) {
  button:where(:not(:is(L) *))[aria-busy='true']::after {
```

Nested `&` rules stay. The comment in `button.css` and the sentence in `button.md` name `@scope` and need the same change.

Candidate c is the same four selectors inside `@scope (:root, :host) {`.

## What surprised me

- `:host` as a root was never the trouble; the limit is.
- `dev/shadow.html` would pass candidate **b**, which misses direct children: its index wraps every button. A check for a button directly in the root is worth adding.
- a loses the scope's nearness (a scoped rule wins a tie of weight). No button on these pages depended on it. An app's own rules in `ins.components` of equal weight could; c keeps it.

I recommend **a**: it deletes, and asks less of the browser. Choose c if nearness matters to you.

## What I could not settle

Installed Firefox; Firefox after 155; hover states inside the root (the root comparison is at rest); keyboard focus, `:active` and forced colours were not compared.
