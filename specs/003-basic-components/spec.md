# Feature Specification: The basic components, presented and documented

**Feature Branch**: `003-basic-components`

**Created**: 2026-12-18

**Status**: Draft

**Input**: User description: "batch 0, then refine all the tokens, then perfect the presentation and documentation of the basic components, then a swarm of Sonnet agents completes the give-back, then the import." This feature is the third step. Its five rulings were put to the author on 18 December 2026, each with a proposed answer, and ruled: "All as proposed".

## Context

The BelType studio is giving its interface back to insufferable. The agents of the give-back will copy what they
find: the way an element's page shows it and the way its document describes it become the pattern for everything
they add. So the basic components are brought to one standard first.

"Basic" means an element almost every screen uses, or one the studio's chrome already draws in its own way.
Twenty-one today: button, link, field, checkbox with radio and switch, listbox, segmented control, disclosure,
dialog, popover, tooltip, table, divider, callout, tag, count, chips and status, which are native markup; and tabs,
toolbar, menu and icon, which are custom elements.

An audit of 18 December 2026 graded each one's page and document. What it found:

- **No page shows an element whole.** Thirty-seven pages repeat their own frame inline. Only one has a scheme switch, none
  lays the states out as a matrix, none shows the markup to copy, three show right to left, and none tries a long
  label. The event log is drawn three ways, two of which ignore the scheme.
- **The index is a list in the order things were built:** some forty links in one paragraph, no groups, no link from a
  section to its page or back.
- **Two pages are one page.** The themed demo is the demo copied with twelve lines added, so the two will drift.
- **The documents promise what is not there.** "Every element has a demo page": count, log and meter have none. A
  "Not built" list at the end of every section: thirteen sections have none. Twelve figures in the specification are
  from before the dimensions were retuned.
- **The sections have no common shape.** The custom elements state what they write, read and send; the native ones
  are free prose. None states focus, right to left and contrast in the same place.
- **Every element's prose sits in one specification of over a thousand lines,** which every batch of the give-back
  would edit at once. The October ruling on the datasheets chose this on purpose: "Its prose is the element's
  section of specs.md. No `.md` per element: one source."
- **`kbd` is only set in the monospace face.** The studio draws a key as a keycap, in its palette and its list of
  shortcuts, and the kit has no look, page or tokens for one.
- **The studio benchmark page predates the shadow root** the studio's chrome will live in, and its scheme toggle
  does nothing.

### The rulings, 18 December 2026

1. **The scope is the 21 existing elements, plus `kbd`.** The app bar, the command palette and the diff view go to
   the give-back, each beside the studio piece that proves it.
2. **`kbd` is the native element, styled by its name,** as `details` is. It needs no script, so principles 4 and 5
   answer it.
3. **A page forces no state.** A state that is an attribute, selected, pressed, disabled, invalid, is written as it
   is. Hover, press and focus are shown live, by the reader's own pointer and keys. A second stylesheet with the
   pseudo-classes rewritten as classes, as Storybook does, is a copy that can drift.
4. **An element's document is a file of its own, beside its code,** so that in the give-back each agent owns its
   file. This reverses the October ruling on the datasheets, "No `.md` per element: one source", and principle 10,
   which names the place. When it was put to the author he was told that the October ruling expected it; that was
   wrong, the audit's error repeated unchecked. Put to him again with the true premise, he ruled the same day:
   "Yes, reverse it."
5. **The demo and the themed demo are one page,** with the theme as a switch.

### Ruled at the plan's gate, 18 December 2026

The plan put four items to the author, and he passed them as proposed: "Go, write tasks". Where one differs from
a requirement below, it is the ruling that holds.

1. The keycap: a line all round, a heavier edge below, the interface face; a chord as a `kbd` holding one `kbd` per
   key.
2. The icon's drawing stays generated on each sync; FR-015 had asked for a file.
3. The eighteen structure and occasional pages take the frame and are not brought to the eight sections.
4. `dev/theme.html` is removed.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - An element's page shows it whole (Priority: P1)

A developer or a designer opens an element's page and sees, in one fixed order: the element alone; its variants;
its states that are attributes, each variant against each state; a long label; right to left; the element inside
others; the commands and events the page's root hears; and the markup to copy, taken from the page itself. Switches
at the top set the scheme, the direction and the theme, and light and dark are also shown side by side. Every page
has the same frame, written once.

**Why this priority**: It is what "presentation" means, and it is the pattern the give-back copies.

**Independent Test**: Open the page of any of the 22: the sections are there in the fixed order, the three switches
work, the markup shown is the markup drawn, and a link leads back to the index.

**Acceptance Scenarios**:

1. **Given** the page of a basic element, **When** it is opened, **Then** it shows anatomy, variants, the state
   matrix, long text, right to left, composition, the event log and the markup, in that order, and omits a section
   only where the element has nothing to show in it, saying so.
2. **Given** the scheme switch, **When** it is set to light, dark or the system's, **Then** the whole page follows,
   the event log included; and the anatomy is also drawn twice, light beside dark.
3. **Given** the direction switch set to right to left, **When** the page is drawn, **Then** every element mirrors
   and none is clipped.
4. **Given** the theme switch, **When** it is set to the second theme, **Then** the page takes that theme's accent
   and corners, as the themed demo does today.
5. **Given** the state matrix, **When** it is read, **Then** it has a row for each class variant and a column for
   each attribute state the element's document names, combinations such as selected and disabled among them, and no
   class or attribute on the page exists only to fake a state.
6. **Given** the markup section, **When** the element on the page is changed, **Then** the markup shown changes
   with it, since it is read from the live page.
7. **Given** an element that sends a command, **When** it is used, **Then** the log names the command and its
   source, in one look on every page.

---

### User Story 2 - An element's document has one shape, beside its code (Priority: P1)

A developer looking for what an element does opens the file beside its stylesheet and script. Every such file has
the same headings in the same order: what it is and its markup; what it writes, reads and sends and its default,
"none" said and not left out; its states, each with its selector; keyboard; focus; right to left; contrast, with the
measured pairs; without script; and what is not built. The specification keeps the principles, the contract and the
tokens, and an entry per element that leads to its file.

**Why this priority**: It is what "documentation" means, and it takes the give-back's agents off one shared file.

**Independent Test**: For each of the 22, the file exists beside the code and has every heading. Every link that
pointed at an element's section in the specification still arrives.

**Acceptance Scenarios**:

1. **Given** principle 10, **When** the feature starts, **Then** its new wording is ruled and written before any
   section moves.
2. **Given** any element the specification describes today, **When** the feature is done, **Then** its text is in
   a file of its own beside its code, and the specification's entry for it is a line and a link under the heading
   it had.
3. **Given** the 22 basic elements, **When** their files are read, **Then** each has every heading of the template,
   in order, and none is empty: where there is nothing, it says "none".
4. **Given** the other elements, **When** their files are read, **Then** each holds its section as it was, and a
   "Not built" list.
5. **Given** a figure in an element's document that a token decides, **When** it is compared with the tokens,
   **Then** it agrees, or the document names the token and gives no figure.
6. **Given** the earlier rulings in the archive, which are never edited, **When** a link in one of them to an
   element's section is followed, **Then** it reaches the entry that leads to the file.

---

### User Story 3 - A key is drawn as a keycap (Priority: P2)

An app writes a shortcut as `<kbd>⌘</kbd><kbd>K</kbd>` and it reads as keys, in both schemes, beside text of any
size, with no class and no script.

**Why this priority**: The studio's palette and shortcut list need it, and it is the one element this feature adds.

**Independent Test**: A page with single keys, a chord, a key in a sentence, in a menu item and in a tooltip: each
reads as a key, in light and dark.

**Acceptance Scenarios**:

1. **Given** a `kbd` in running text, **When** it is drawn, **Then** it has a keycap's edge and ground, sits on the
   line without moving it, and its text and edge hold their contrast in both schemes.
2. **Given** a chord of several `kbd`, **When** it is drawn at the end of a menu item, **Then** the keys read as
   one chord and the item keeps its height.
3. **Given** the element, **When** its tokens, page, document and component file are looked for, **Then** each
   exists, as for any basic element.

---

### User Story 4 - The index is a map (Priority: P2)

A reader arriving at the demo index finds the elements in three groups, basic, structure and occasional; each
section leads to its element's page and each page leads back. There is one demo page, themed by a switch. Every
styled element has a page, as the documents say.

**Why this priority**: It is how a reader finds the pages of the first story.

**Independent Test**: From the index, reach every element's page in one step and return in one; no page is
reachable only by typing its address.

**Acceptance Scenarios**:

1. **Given** the index, **When** it is opened, **Then** its navigation is grouped as basic, structure and
   occasional, and each element's section links to its page.
2. **Given** the demo and the themed demo, **When** the feature is done, **Then** one page remains and the theme is
   its switch, and nothing links to the page that went.
3. **Given** count, log and meter, **When** the pages are listed, **Then** each has one.

---

### User Story 5 - The standard is held by tests (Priority: P2)

An agent of the give-back adds an element. If it has no page, no document, a document without its headings, or a
page with a colour written by hand, the test run fails and says which.

**Why this priority**: A standard nobody checks lasts one batch.

**Independent Test**: Remove a heading from one document, add a hex colour to one page, delete one page: each fails
the run by name.

**Acceptance Scenarios**:

1. **Given** a basic element with no page, or no document, or a document missing a heading of the template,
   **When** the test run runs, **Then** it fails naming the element and what is missing.
2. **Given** a page that writes a colour as a literal, **When** the run runs, **Then** it fails naming the page.
3. **Given** a document that gives a figure a token decides, and the figure disagrees, **When** the run runs,
   **Then** it fails naming both.
4. **Given** a class variant in an element's tokens with no row in its page's state matrix, **When** the run runs,
   **Then** it fails naming the variant.

---

### User Story 6 - The drawings and the guides are complete (Priority: P3)

A designer finds every basic element in the FigCraft library with every variant and state its tokens define. A
reader of the manual and the guide finds toolbar, divider, tag, count and status there, where today they are
absent or passed over.

**Why this priority**: It completes the set and blocks nothing.

**Independent Test**: A dry run of the FigCraft sync lists a component for each of the 22; the manual's element
chapter names each of the five.

**Acceptance Scenarios**:

1. **Given** icon, count and `kbd`, **When** the component files are listed, **Then** each has one; and the
   field's draws the select and the textarea.
2. **Given** a dry run of the sync, **When** it is read, **Then** it reports what it would add and change, and the
   report is in the ruling's record.
3. **Given** the manual and the guide, **When** they are read, **Then** toolbar, divider, tag, count and status are
   each covered, and the small errors the audit listed are corrected.

---

### User Story 7 - The studio benchmark stands in a shadow root (Priority: P3)

Whoever judges a batch of the give-back opens one page that draws a studio from the kit's parts, inside one shadow
root as the studio will be, and reads beside each block which piece of the studio it replaces.

**Why this priority**: It is the give-back's measure, and nothing in this feature waits on it.

**Independent Test**: The page draws inside one shadow root, its scheme toggle changes the scheme, and each block
names the studio piece it stands for.

**Acceptance Scenarios**:

1. **Given** the benchmark page, **When** it is opened, **Then** the kit's parts are drawn inside one shadow root
   that adopts the stylesheet, with the fonts linked in the document.
2. **Given** its scheme toggle, **When** it is pressed, **Then** the scheme changes.
3. **Given** its own style block, **When** it is read, **Then** it holds only layout, and each thing the parts could
   not do is named as work for the give-back.

### Edge Cases

- An element with no variants, or no states: its page says so in that section and the test accepts it.
- An element with no markup of its own to copy, as the icon font: the markup section shows how it is written.
- Hover, press and focus are not in the matrix. The page says, once, that they are shown live.
- A state that needs script to be reached, as an open menu: the page opens it by the element's own command, never
  by a class.
- A section that moves leaves a heading behind, so that an old link's anchor still exists.
- The documents ship in the package, since they sit beside the code; the plan confirms that the package's size and
  its export map are not disturbed.
- The token descriptions and the component files depend on the token names, which the feature before this one
  changes: those two parts wait for it; the pages and the documents do not.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: One frame, written once, MUST give every element page its header, its three switches (scheme,
  direction, theme), its link to the index, its event log and its markup section.
- **FR-002**: Each page of the 22 basic elements MUST show, in this order: anatomy, variants, the state matrix,
  long text, right to left, composition, events, markup; a section with nothing to show MUST say so.
- **FR-003**: The state matrix MUST show only states that are attributes, written as the app would write them; no
  class, attribute or stylesheet MAY exist to imitate hover, press or focus.
- **FR-004**: The markup section MUST be read from the live page.
- **FR-005**: The anatomy MUST also be drawn in light and in dark side by side.
- **FR-006**: The index MUST group its navigation as basic, structure and occasional; each section MUST link to its
  page and each page to the index.
- **FR-007**: The demo and the themed demo MUST become one page with the theme as a switch.
- **FR-008**: Every styled element MUST have a page; count, log and meter gain theirs.
- **FR-009**: Principle 10 MUST be reworded, by the author's ruling, before any section moves. The wording
  proposed: "…then a datasheet per element in the library's own look, its prose the element's own document, a file
  beside its code."
- **FR-010**: Every element's section MUST move to a file beside its code; the specification MUST keep, under the
  heading each had, a line and a link.
- **FR-011**: The documents of the 22 MUST follow one template, in order: definition and markup; writes; reads;
  sends; default; states; keyboard; focus; right to left; contrast; without script; not built. An empty heading
  MUST say "none".
- **FR-012**: Every figure in a document that a token decides MUST agree with the tokens or be replaced by the
  token's name; the twelve stale figures the inventory listed MUST go.
- **FR-013**: `kbd` MUST be styled by its element name, with tokens of its own, a page, a document and a component
  file, and MUST hold its contrast in both schemes.
- **FR-014**: The test run MUST fail, by name, for: a basic element with no page or no document; a document
  missing a template heading; a page with a colour literal; a figure that disagrees with its token; a class variant
  with no matrix row.
- **FR-015**: Icon, count and `kbd` MUST gain component files, and the field's MUST draw the select and the
  textarea; a dry run of the FigCraft sync MUST be reported.
- **FR-016**: The manual and the guide MUST cover toolbar, divider, tag, count and status, and the errors the audit
  listed in them MUST be corrected.
- **FR-017**: The studio benchmark page MUST draw inside one shadow root, with a scheme toggle that works, and
  MUST name for each block the studio piece it replaces.
- **FR-018**: `specs.md`, `manual.md`, `guide.md`, `README.md` and `decisions.md` MUST say where an element's
  document and page are, and no document MAY promise what the tests do not hold.

### Key Entities

- **The page frame**: the shared stylesheet and script of the demo pages, and the fixed order of sections.
- **The document template**: the headings every basic element's document has, in order.
- **An element's document**: one file beside the element's stylesheet, script and component file.
- **The state matrix**: variants down, attribute states across, read from what the element's document names.
- **The groups**: basic (the 22), structure (shell, splitter, tree, property rows, choice rows, log) and occasional
  (the rest).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: All 22 basic elements have a page with every section of the frame: none of 21 today.
- **SC-002**: All 22 have a document with every heading of the template, "Not built" among them: thirteen sections
  lack it today.
- **SC-003**: No page repeats the frame's styles inline: 37 do today.
- **SC-004**: Every element is one step from the index and one step back.
- **SC-005**: No figure in a document disagrees with the tokens: twelve do today.
- **SC-006**: Each guardrail is proved by breaking it once: the run fails by name.
- **SC-007**: An agent adding an element in the give-back edits no file that another agent's element needs, the
  index's one line apart.
- **SC-008**: `pnpm build`, `pnpm typecheck` and `pnpm test` pass.

## Assumptions

- The token refinement is done first. The pages and the documents can be written beside it; the token descriptions
  and the component files follow it.
- A reader has a pointer and a keyboard: hover, press and focus are theirs to try. A screen reader pass, forced
  colours and reduced motion are named in each document where known and are not checked by this feature.
- The pages are checked in Chrome, as the kit is. Firefox and Safari are not.
- The FigCraft sync itself, which writes the library, is run once by the integrator of the token refinement or of
  this feature, never by two at once; this feature needs only the dry run.
- The app bar, the command palette, the diff view and the other new elements are the give-back's.
- The structure and occasional elements get their documents moved and a "Not built" list, and are brought to the
  full template when the give-back reaches them.
