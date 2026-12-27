# The count, by name

The kit has 42 element names. A name here is an element's document in `src/components`. 40 of them have a stylesheet of their own; the splitter and the spinner are the two that do not. The map's table and the three reading tables of [phase 2](../../../docs/next/2-elements.md) hold the same 42, so no name is left without an investigator.

All figures are **observed**: [`probes/count.mjs`](../probes/count.mjs), Node 25.6.1, on files that do not differ from `cda1976`. It reads and writes nothing, and fails if a count, a gap or one of the three lists of names changes. Run it with `node specs/006-next-key/probes/count.mjs`.

## The table

*Drawings* are the FigCraft component files in `src/components`. *Imported* means imported by `src/index.css`. *Exports* are the paths in `package.json`: `components/` is `./components/<name>.js`, *short* is `./<name>.js`. *Standard* is what [`standard.test.ts`](../../../test/standard.test.ts) holds: *full* for the basic elements, *page* for a page that exists and writes no colour by hand. *Own tests* names a test file in `test/` that calls a function the element's module imports, or reads the element's file.

| Element | Sheet | Document | Registered | Drawings | Page | Imported | Token groups | Exports | Standard | Own tests |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| avatar | yes | yes | — | avatar | own | yes | avatar | — | page | — |
| breadcrumb | yes | yes | — | breadcrumb | own | yes | breadcrumb | — | page | — |
| button | yes | yes | — | button, iconbutton | own | yes | button | — | full | — |
| calendar | yes | yes | yes | calendar, calendarday | own | yes | calendar | components/ | page | dates (addDays, addMonths, clamp, isDate, isMonth, lastDay, monthGrid, moveDay, weekOrder) |
| callout | yes | yes | — | callout | own | yes | callout | — | full | — |
| card | yes | yes | — | card | own | yes | card | — | page | — |
| chips | yes | yes | — | chip | own | yes | chips | — | full | — |
| choice | yes | yes | — | checkbox, switch | own | yes | choice, checkbox, switch | — | full | — |
| choices | yes | yes | — | choicerow | own | yes | choices | — | page | — |
| combobox | yes | yes | yes | combobox, comboboxoption | own | yes | combobox | components/ | page | keys (comboboxAction, matches) |
| count | yes | yes | — | count | own | yes | count | — | full | — |
| dialog | yes | yes | — | dialog | own | yes | dialog | — | full | build |
| disclosure | yes | yes | — | disclosure | own | yes | disclosure | — | full | — |
| divider | yes | yes | — | divider | own | yes | divider | — | full | — |
| drawer | yes | yes | — | drawer | own | yes | drawer | — | page | — |
| empty | yes | yes | — | empty | own | yes | empty | — | page | — |
| field | yes | yes | — | field | own | yes | label, field | — | full | — |
| icon | yes | yes | yes | — | own | yes | icon | components/ + short | full | icons |
| kbd | yes | yes | — | kbd | own | yes | kbd | — | full | — |
| link | yes | yes | — | link | own | yes | link | — | full | — |
| listbox | yes | yes | — | listbox, listboxoption | own | yes | listbox | — | full | — |
| log | yes | yes | — | logline | own | yes | log | — | page | — |
| menu | yes | yes | yes | menu, menuitem | own | yes | menu | components/ + short | full | keys (nextIndex) |
| meter | yes | yes | — | meter | own | yes | meter | — | page | — |
| pagination | yes | yes | — | pagination | own | yes | pagination | — | page | — |
| popover | yes | yes | — | popover | own | yes | popover | — | full | — |
| progress | yes | yes | — | progress | own | yes | progress | — | page | — |
| properties | yes | yes | — | propertyrow | own | yes | properties | — | page | — |
| segmented | yes | yes | — | segmented, segmentedoption | own | yes | segmented | — | full | — |
| shell | yes | yes | yes | dock, dockbutton, groupheader, pane, paneoverlay | own | yes | shell, pane, dock, splitter | components/ + short | page | — |
| skeleton | yes | yes | — | skeleton | own | yes | skeleton | — | page | — |
| slider | yes | yes | — | slider | own | yes | slider | — | page | — |
| spinner | — | yes | — | — | on progress | — | spinner | — | — | — |
| splitter | — | yes | yes | splitter | on shell | — | (in shell) | components/ + short | — | keys (splitterValue) |
| status | yes | yes | — | status | own | yes | status | — | full | — |
| table | yes | yes | yes | table, tablecell | own | yes | table | components/ | full | keys (gridMove) |
| tabs | yes | yes | yes | pilltab, pilltabs, tab, tabs | own | yes | tabs | components/ + short | full | keys (nextIndex) |
| tag | yes | yes | — | tag | own | yes | tag | — | full | — |
| toast | yes | yes | — | toast | own | yes | toast | — | page | — |
| toolbar | yes | yes | yes | toolbar | own | yes | toolbar | components/ + short | full | keys (nextIndex) |
| tooltip | yes | yes | yes | tooltip | own | yes | tooltip | components/ | full | — |
| tree | yes | yes | yes | treerow | own | yes | tree | components/ + short | page | keys (treeAction, typeAhead) |

## The differences

| Kind | Count | Why it is not 42 |
| --- | --- | --- |
| Stylesheets, all imported | 40 | The splitter is drawn by `shell.css`. The spinner is drawn by `progress.css`, and by `button.css` in a busy button |
| Documents | 42 | |
| Registered names | 11 | Only elements with a module. The same 11 have a `components/` export |
| Drawing files | 55 | 40 names have one or more, and 15 files are extra parts |
| Pages | 46 | 40 element pages and six others: index, demo, type, studio, shadow, density |
| Element token files | 41 | 40 names with a sheet, and the spinner. The splitter's group is in the shell's file |
| Package exports | 29 | 11 `components/`, 7 short, 11 that belong to no element |
| Element headings in `specs.md` | 40 | One heading serves progress, spinner and meter. The chapter's other two, the shipped icons and motion, name no element |

**Splitter and spinner are not alike.** The splitter is a registered element with its own module, exports and drawing; it shares the shell's sheet, page and token file. The spinner is a class on `progress`, with its own token file and no sheet, module or drawing. A plan that edits the spinner touches `progress.css`, `button.css` and `spinner.tokens.json`.

**The 15 extra drawings** are: one each for button (`iconbutton`), calendar, combobox, listbox, menu, segmented and table; three for tabs; four for the shell, which has five files and none named `shell`; one for choice, which has `checkbox` and `switch` and none named `choice`. The icon has no file in `src/components`: `scripts/figcraft.mjs` writes it to `figcraft/out`, so the library sync reads 56. The spinner has no drawing.

**Token files and groups.** The resolver's base set has 46 files: 41 for elements and five shared (vocabulary, palette, scales, type, page). The 41 hold 47 groups under `ins`, because choice holds `choice`, `checkbox` and `switch`, field holds `label` and `field`, and the shell holds `shell`, `pane`, `dock` and `splitter`.

**Four modules have no short export**: calendar, combobox, table and tooltip.

## What the tests cover

Some tests sweep whatever is there, so they are not in the table: every token file is in the resolver and every sheet is imported (`tokens.test.ts`); the token and stylesheet rules (`rules.test.ts`); registered names match what the modules define (`elements.test.ts`); every built script has an export (`exports.test.ts`).

The 22 basic elements have the full standard. The other 20 names are the 13 occasional, the 5 structural, and the splitter and spinner; 18 of them have the page checks, and the last two have none under their own name.

32 names have no own test. Among the 11 modules, only the shell and the tooltip are among them. An own test here mostly means a pure function (where an arrow key goes, what day follows), not the element in a page. No file in `test/` opens a browser. The dialog's one test reads its stylesheet, and the icon's runs its module against a stand-in.

## What surprised me

- [The phase-2 text](../../../docs/next/2-elements.md#count-the-work-again) says the special document and page checks cover 22 basics. **read**: the document and shape checks do, but the check that every sheet has a page covers all 40, and the colour check reads every page that stands on the shared frame.
- A *keep* or *change* for most occasional and structural elements has no existing test to extend. Its plan has to bring its own (**reasoned**: the step that could fail is that a probe elsewhere in the repository already counts as the check).

## What I could not settle

- Whether the four missing short exports are meant. A ruling, or the history of `package.json`, would settle it.
- Whether each drawing still matches its stylesheet. The count is by file and by the token group it reads; nothing was opened in FigCraft.
- The older counts in [the token recount](../../002-token-refinement/recount.md) are of 0.2.0 and of token groups before they were nested; I did not reconcile its 74 top-level groups with today's 47.
