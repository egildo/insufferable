# Research: The basic components, presented and documented

Measured on 18 December 2026 at the release commit of 0.2.0, by one read-only agent, and checked by the integrator
where a finding changes a ruling. No tracked file changed.

## The October ruling says the opposite of what the author was told

- **Finding**: the ruling on the FigCraft datasheets, 28 October 2026, reads: "Its prose is the element's section
  of specs.md. No `.md` per element: one source." Principle 10 names the place: "its prose the element's section
  here". The audit this feature began from said the October ruling expected a file per element. It does not.
- **Decision**: put to the author again with the true premise, the ruling stands: "Yes, reverse it." An element's
  document is a file beside its code.
- **What "one source" was against**: two texts for one element, the specification's section and a second file
  that repeats it. A section that moves to a file is still one text. The move changes the place and keeps the
  rule; the new entry in `decisions.md` says so, and the October entry is not edited.

## The document's place, as it was weighed

- **Beside the code**, `src/components/<element>.md`:
  - each lane of this feature, and each agent of the give-back, owns its files and opens no shared one;
  - the document ships in the package, since `src/` ships whole: an app's own agent can read how the element is
    written, offline. Forty-two small files beside 103; the packed size is measured at the integration;
  - no test or build pattern breaks: each reads `src/components` by suffix, `.css`, `.ts`, `.component.kdl`;
  - `specs.md` keeps each heading with a line and a link, so every anchor holds. The archive links three element
    anchors, tabs, disclosure and icon; the manual links none.
- **In the specification**, as October ruled:
  - the template is applied under each of the 41 headings;
  - the lanes that write documents cannot run at once, since they write one file. They become one lane, or the
    integrator's own pass. The same holds for every batch of the give-back;
  - nothing else in this plan changes: the pages, the keycap, the tests, the drawings.
- **A third place**, a `docs/` folder, was weighed and rejected: it keeps the lanes apart but puts the document
  away from the code it describes, and gains nothing over the first.

## One frame, two files

- **Decision**: `dev/page.css` and `dev/page.js`. A page links both and holds only its sections.
- **What the script does**: writes the header from the page's title, with a link to the index; three switches,
  scheme, direction and theme, which set `color-scheme`, `dir` and a theme attribute on the root element; the event
  log, one, drawn from the tokens; and under each sample, its markup, read from the live sample.
- **Rationale**: 37 pages repeat one body rule, 18 a row rule in six variants, 10 an event log coloured three ways.
  A custom element for the header was weighed and rejected: the frame is a page's furniture, and two files are
  less than an element.
- **Without script** a page still shows its sections; it loses the switches, the log and the markup.
- **The duplicate id on the tabs page** goes with the frame: the frame owns the log, and no page writes one. Its
  effect today was not checked in a browser.
- **The theme** is the themed demo's block, five accent pairs and two radii, moved into the frame's stylesheet
  under the theme attribute. It is the one place in `dev/` where a colour is a literal, because an app's theme is
  one; the colour test reads the pages and not the frame.

## Light and dark side by side, with nothing forced

- **Decision**: the anatomy is drawn twice, in two boxes that set `color-scheme: light` and `color-scheme: dark`.
- **Rationale**: the tokens are unregistered custom properties holding `light-dark()`, so each use resolves against
  the scheme of the element it is used on. The built sheet has no `@property`. This is the platform's own switch,
  and no state or stylesheet is imitated.
- **To prove on the first page**: that an inherited colour, the text's, follows the box and not the page.
- **Proved on the button's page, 19 December 2026, and it does not by itself**: a `color` is resolved where it is
  set and inherited already resolved, so text in a dark box on a light page keeps the page's dark colour. The box
  therefore sets its own text colour from the token, beside its ground and its edge, and what it holds follows it.
  With that, the two boxes read the same at every position of the scheme switch.

## The state matrix

- **Decision**: a table. Variants down, the attribute states across: disabled, selected, pressed, current,
  invalid, open, as the element has them. Each cell is the element as an app writes it. One line above says that
  hover, press and focus are the reader's to try.
- **What is a variant, for the test**: a class the element's own stylesheet names, or a subgroup of its tokens that
  the vocabulary reads as a variant. Both are read from files that exist; neither is a list kept by hand.

## The proof of the shadow root reads the index

- **Finding**: `dev/shadow.html` takes the index's inline style element, moves its body into a shadow root, compares
  element counts, and looks up six ids and nine selectors there.
- **Decision**: the index and the proof are changed together, by the integrator, last. The index keeps the ids the
  proof names. The proof loads the frame's stylesheet where it took the inline one, and must pass as it does today.

## The keycap

- **Decision, the form put to the author at this plan's gate**: `kbd` is drawn as a keycap. One line all round, a
  heavier edge below, the small radius, the fill as its ground, and the interface face at the caption size, not
  the monospace face. A chord is written as HTML writes it, a `kbd` that holds one `kbd` per key; the outer one is
  then not drawn.
- **Rationale**: the studio draws a key three ways; what they share is a line, a heavier lower edge, a radius of 4
  or 5 px and 11 px type. A key's legend is set in a sans face on the keyboard itself. HTML's own text for `kbd`
  gives the nested form for a chord. GitHub's keycap is the same shape.
- **Consequence**: `kbd` leaves the rule in `base.css` that sets code, sample and preformatted text in the
  monospace face. Four pages use `kbd` today and change their look.

## Which elements lack a page

- **Finding**: count, log and meter, as the specification says, and `kbd`. The spinner is drawn on the progress
  page and the splitter on the shell's, each inside the stylesheet that holds it.
- **Decision**: four new pages. The test asks a page of every stylesheet in `src/components`, by name, and reads
  the spinner and the splitter from the page of the stylesheet they live in.

## Figures

- **Finding**: twelve figures on nine lines of the Elements chapter are from before the dimensions were retuned,
  not ten. Every figure in px and in ms agrees.
- **Decision**: a document names the token and may give its value after it, in brackets. The test resolves the
  token and compares. A figure with a unit and no token before it fails. A stale comment in the button's component
  file goes too.

## What the guides get wrong today

- The manual names `scripts/color.ts`; the file is `src/color.ts`.
- The manual says "Four things do" over a table of five.
- The drawer's sample in the specification has no header.
- The manual promises a "Not built" list at the end of each section; 13 of the 21 basic have none.
- Five documents say every element has a page.
- Neither guide teaches toolbar, divider, tag, count, status or `kbd`.

## The two demos

- **Finding**: the themed demo is the demo plus four hunks: a title, the theme block, a scheme select and three
  lines of script. The example app's page is the same page under its own prefix.
- **Decision**: `dev/demo.html` takes the frame, and with it the theme and the scheme. `dev/theme.html` is removed,
  on the author's word. The index, the guide, the specification and the manual name it and are corrected; the
  archive names it twice and is left.

## The studio benchmark

- **Finding**: eight blocks inside the shell; a style block of seven rules; a script for three commands. Inert: the
  dark theme button, the pane's close, the chips' remove, the reset buttons, the values panel.
- **Decision**: the page draws in one shadow root, as the proof page does, with the fonts linked in the document.
  The scheme button sets `color-scheme` on the host. Each block names the studio piece it stands for. What stays
  inert is listed on the page.

## The drawings

- **Finding**: 53 component files. None for count or `kbd`; the icon's is generated on each run and not kept; the
  field's draws neither the select nor the textarea. The dry run needs the wrapper the token refinement's plan
  describes.
- **Decision**: this feature adds count's and `kbd`'s, extends the field's, and reports the icon's as it is,
  generated: a kept copy would be a second source. The dry run is reported; the library is written by the token
  refinement's sync or by one after this feature, never by both at once.

## This feature waits for the token refinement

- **Decision**: the lanes start when the token refinement is integrated.
- **Rationale**: a document names tokens by path, the keycap reads roles that feature adds, and the figure test
  resolves paths. Written beside the renames, every document would be written twice.
