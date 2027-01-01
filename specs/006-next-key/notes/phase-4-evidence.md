# Phase 4: evidence and handover

[The consolidation](../../../docs/next/4-consolidation.md), done on 31 December 2026: whole tasks tried on the finished kit by readers who wrote none of it, what broke mended where it belongs, and each fact given one home.

## How it was done

**One sweep.** Nine agents, each with one ground: the Quince notebook and the worked table; the studio; forms and dialogs; a clean app that installs the package; the samples of seventeen documents, then of the other twenty-five; the risky conditions; the documents against each other; the upgrade from 0.5.5. They reported and changed nothing. The integrator judged each finding, wrote the mend, and saw a check fail before it and hold after.

**The ground of every row below,** unless the row says otherwise: revision `b89b7c7`, the kit as wave 8 left it, built; Chromium 153.0.8010.12, Firefox 155.0 and WebKit 26.6 as Playwright ships them, on macOS; light, left to right, a mouse and a keyboard driven by script. WebKit is not an installed Safari.

**To repeat one:** `pnpm build`, then `node specs/006-next-key/probes/<script>`. A script marked † was the agent's own and is not kept; its steps are in the row.

## The evidence

### What people do

| Task | Steps | Expected | Observed | Disposition | Script |
| --- | --- | --- | --- | --- | --- |
| The Quince study | From 5 kg chosen, select all; try 9 kg, then 1.5; sort three ways; cancel and close; go back to the note | 12 kg; 9 refused; 13.5 kg in store and 12 still chosen; the note whole | So, at 900 px. The refused field keeps its name and takes the focus. The checks travel with their rows. The note keeps its trailing spaces | Holds | [quince-study](../probes/phase-4-quince-study.mjs) |
| The demo's Add form | Correct a refused weight, press Enter | A row is added | The page reloaded, and the work on it was gone | Mended: the page's script answers the form | [demo-add](../probes/phase-4-demo-add.mjs) |
| The worked table | Sort with a row chosen; walk the header; remove the focused row, the last, all; replace, disable, redraw; the same with the focus outside | The focus goes to the next row and is never taken from another task | So, in 81 lines | Holds | [quince-worked](../probes/phase-4-quince-worked.mjs) |
| Things in the table's cells | A menu, a confirm dialog, a combobox, a new page of rows; a table in a dialog | One owner for each key; the focus returns | So. A dialog opened again lands on the first cell and not on the remembered one, in Chromium and WebKit: they do it without the kit | Holds; the browser's own | [quince-compose](../probes/phase-4-quince-compose.mjs) |
| The studio | Follow the chosen paragraph while exploring its sibling; answer the conflict both ways; narrow the panes; close one, open another, return | Focus apart from choice; the conflict told with its field; the values kept | So, at 1280 and 390 px. In Chromium the field's description reads the conflict and its two answers | Holds | [studio](../probes/phase-4-studio.mjs), [narrow](../probes/phase-4-studio-narrow.mjs) |
| What the studio page says of itself | Press what it calls inert | Nothing happens | The Styles pane's close button works | Mended: the page's words | read |
| An app like the studio, redrawn while a person works | Draw the tree and the log again under the hand, while typing, while dragging | Choice, tab stop, typed word and open list stay | So | Holds | [studio-journey](../probes/phase-4-studio-journey.mjs) |
| A dialog's tasks | Submit by Enter, be refused, correct, cancel, Escape; lose the opener; a menu that opens a dialog, a menu in one, a confirm over one; a field with suggestions; a calendar in a popover | Each Escape closes one thing; the focus returns | So, in 129 lines. With the opener gone the focus is on nothing: `dialog.md` gives that to the app | Holds | [dialogs-flows](../probes/phase-4-dialogs-flows.mjs), [dialogs-pages](../probes/phase-4-dialogs-pages.mjs) |
| A long dialog or drawer, by Tab | Shift+Tab up from the footer; Enter with an empty field high up; Tab down to the last field | The field and its ring are seen whole | A header of two lines covered the field, wholly in Chromium; the footer cut the last ring by 4 to 15 px. As old as 0.5.5 | Mended: room above and below | [dialogs-ring](../probes/phase-4-dialogs-ring.mjs), [dialogs-sweep](../probes/phase-4-dialogs-sweep.mjs) |
| A list with a key's option, as the fonts land | Open a combobox's list by Up before the page's fonts have arrived | The option reached stays in sight | WebKit put the list back to its start. The wave 8 check met it once in some eight runs, and once here | Mended: the list looks again when the fonts are ready | [elements-meet-lead](../probes/elements-meet-lead.mjs) `list` |

### What is copied

| Task | Steps | Expected | Observed | Disposition | Script |
| --- | --- | --- | --- | --- | --- |
| The smallest sample of each of 42 documents | Cut out by script, put in a plain page with its own module; then twice with ids of their own; then at 320 px | It draws, is named, moves alone | So, for all but the three below | Holds | [late](../probes/phase-4-samples-a-late.mjs), [scripts](../probes/phase-4-samples-a-scripts.mjs), [manual](../probes/phase-4-samples-b-manual.mjs) |
| The splitter's sample | Paste it, press Home and End | The pane takes its two widths | Outside a shell the pane was squeezed to 28 px | Mended: the sample stands in a shell, the document says what an app gives elsewhere, and the splitter leaves alone a pane with no two widths | [copied](../probes/phase-4-copied.mjs), [splitter-late](../probes/phase-4-splitter-late.mjs) |
| The manual's list box, built by following it | Click the second option; Shift+Tab back | The tab stop follows the choice | It stayed on the first | Mended: the sample's observer watches the options | [copied](../probes/phase-4-copied.mjs) |
| The log's script | Let the font land after the lines | It rests at its end | One line short in Chromium | Mended: the script watches the lines grow too | [copied](../probes/phase-4-copied.mjs) |
| The module two seconds late, or never | Type and press keys meanwhile | What was typed, and the focus, stay; without it the page is still a page | So. In Firefox and WebKit a hint is not shown to a control that had the focus before its script came | Holds; the hint is left, since none is essential | [late](../probes/phase-4-samples-a-late.mjs) |
| No stylesheet | Read the page | In order, and readable | So. Buttons that hold only an icon show nothing, and keep their names | Holds | † |
| Names of tokens, properties and classes | Build with each name a document gives; compare every other with the sheets | It exists | Five documents named token groups that do not, and one that used them stopped the build | Mended, in `breadcrumb.md`, `combobox.md`, `meter.md`, `pagination.md` and `progress.md` | † |
| The contrast tables | Compute the hundred rows again | The same figures | The same, to 0.015 | Holds | † |

### The clean app

| Task | Steps | Expected | Observed | Disposition | Script |
| --- | --- | --- | --- | --- | --- |
| Install, start, build | The packed kit in an empty folder with pnpm; the README's page; `init`, `build`, `init` again; twenty-four wrong configs | It works as the README says; each refusal names the key or the file | So, but for the two below. Types compile, strict, in both module styles | Holds | † |
| A bad value in the app's token file | `{ins.radius.9}`, or `banana` | The build says which file | It named the token alone, or a line of the kit's own sheet | Mended in `scripts/build.mjs` | [the test](../../../test/config.test.ts) |
| From a brand's theme to an own resolver | Copy the generated resolver | It builds | It stopped at a colour of the generated palette | Mended: the guide says how to carry the theme over | † |
| A dark panel on a light page | The guide's one line | A dark panel | No ground, and light labels on white | Mended: the guide's line gives the ground and the text | † |
| A prefix, commands, icons, a shadow root | The example app rebuilt from the package | Its names and ids, a cancelled command changes nothing, no style leaks | So | Holds | † |

### The limits

| Task | Steps | Expected | Observed | Disposition | Script |
| --- | --- | --- | --- | --- | --- |
| Large text in a narrow dialog | 320 px, the browser's own text size doubled | Title and field can be read | The title stood one letter to a line, and the header covered the field | Mended: the button goes under the title, and the header scrolls | [dialog-large](../probes/phase-4-dialog-large.mjs) |
| Large text in a narrow calendar | The same; press the second figure of 10 | The 10th | The 11th: its button lay over it | Mended: a day is no wider than its cell | [calendar-press](../probes/phase-4-calendar-press.mjs) |
| 400% zoom | 320 by 256; open the menu, the list and the hint of the records page | Each in the window, with its last item | The list and the hint were; the menu and the popover ran out of it | Mended: never taller than the room above or below, and in the lowest windows over the button | [menu-room](../probes/phase-4-menu-room.mjs) |
| Compact and right to left | Three compositions, in Hebrew | Nothing runs out; the arrows point the right way | In the tree, the chevron of an open row pointed up. Every measurement had passed; a picture showed it | Mended | [tree-chevron](../probes/phase-4-tree-chevron.mjs) |
| Dark and terracotta | Contrast of composed states, from the colours behind the words | 4.5 to 1 | So | Holds | † |
| Paper | Print with the browser's grounds off, Chromium alone | A state can be told | Chosen words stood at 2.3 to 1, and a switch, a meter and a progress bar looked the same on and off | Mended: those controls keep their ground on paper | [paper](../probes/phase-4-paper.mjs) |
| Busy and reduced motion | Toolbar, spinner, dialog footer | Nothing moves; the name stays | So | Holds | † |
| Selection in forced colours | Simulated, Chromium and Firefox | What is chosen can be told | So. An open dock button and a shut one look alike; the pane itself tells | Holds | † |
| A late script and typing | Three pages, three widths | The words and the focus stay | So | Holds | † |
| By tap, and without a drag | An emulated touch, Chromium and WebKit; the splitter by arrows and by its document's two buttons | Every task can be done | So. A combobox's list does not open at a tap, only as one types | Holds; [see below](#for-the-author) | † |
| The upgrade from 0.5.5 | Each line of wave 8's list, on both kits | True, and complete | Six lines were wrong or too wide, and two changes were missing | Mended: [the list](../../../CHANGELOG.md#on-upgrading) stands at the head of the changelog | † |

## What attacking the mends found

A repair is new code. One agent, who had seen none of this, attacked the mends of the dialog, the menu and the popover, the splitter, the tree, the calendar, paper and the build's message. Seven findings; what came of them:

- **A menu or a popover could become a sliver.** Kept to the room beside its button, it had 101 px of a window 256 px high, and 28 px by a button nearly as tall as the window. It now never has less than 8rem, and in a window under 20rem high, where neither side may leave it room, it takes the middle of the window and lies over its button. Chromium reads five fallbacks and ignores a sixth without a word: that is why the low window has a list of its own.
- **The dialog's header wrapped where it had no need to.** With a line of text or a second button beside the title, the close button fell to a line of its own at ordinary sizes. Only a header of a title and one button wraps now; every other is laid out as at wave 8, measured in sixteen kinds.
- **The splitter was half mended.** With no two widths its keys still moved its value and sent `change`, and once the widths came the first arrow made the pane jump. Now it answers nothing until there are two, and starts from the pane's own width.
- **The room kept for a sticky header stayed where the header no longer sticks,** on a phone, and in a drawer in a low window. It goes with the header.
- **An app's own height for a popover is cut** to the room beside the button. Said in `popover.md` and in the upgrade list.
- **Not mended:** the build names every file that writes a bad token, also one whose value was good and was overruled. It says “written in”, and both are.
- **Refuted:** a chevron that squashes as a node opens. The kit gives the chevron no transition; the agent had forced one.

**The price of a clear field.** In a long dialog, moving down by Tab now scrolls sooner and further, 143 px where it was 15 at one step, since the room above and below is larger. It is what keeps the field whole under the header.

**Found sound:** the calendar's day at every size, the tree in mixed directions, the splitter at either side, light and dark on paper, the build's message for aliases, types, themes and paths with a space.

**The combobox's list, and a check that lied.** The line that failed once in the first full run was the kit: in WebKit a font that lands while the list is open puts the list back to its start, with no change of size to hear of. The first mend listened for `loadingdone`, which WebKit does not send. The one that stands waits for `document.fonts.ready`.

## Checked at the end

On a built copy of the finished tree, in the three engines:

- **Every wave's check,** twenty-one scripts: 3,060 lines hold, none fails.
- **What Phase 4 leaves,** twenty-one scripts more: 890 lines hold, none fails. None of the forty-two stopped before its end. The new checks of a mend were seen to fail on the kit, or on the documents, as wave 8 left them, or on the mend's own first form; the walks through whole tasks held there too, but for what the table says.
- **The repository:** build, types, 121 tests, every relative link.
- **The author's apps, on copies:** giufà builds and passes its 239 tests; practical-pig's stylesheet and the BelType studio build. None was opened in a browser this time.
- **The FigCraft dry run** ends with no error.

## The drawings and the browser

[phase-4-drawings](../probes/phase-4-drawings.mjs) compares the 374 members of 26 component sets with the same state in Chromium: ground, edge, ring, words, corner, height. It was run on a copy of the library synced with `@toghen/figma` 0.3.3; the library in the repository is untouched.

**Mended in the component files.** The list option's ring; the tree row's ring, its ring and inks on the full accent, and its height, 34 px where the drawing had 28. Every ground, edge, ring and ink now agrees.

**Different on purpose, or by the tool's limits.** The checkbox and the radio are the browser's own, and drawn in our colours. A chosen option and row have square corners at the start, beside their bar, which a drawing cannot bind to one corner. A field, a menu item, a pill tab and a list option are drawn 2 to 4 px taller, because FigCraft counts a stroke inside the frame in its layout. The textarea and the choice row have the height of their sample words.

**For the real sync,** which waits for the author:

- **The kit's own `@toghen/figma` 0.1.22 is not enough.** It draws a paint that should follow a variable at no opacity: the rings of the pagination, the field, the switch, the checkbox, the calendar's day and the tab are missing, and the current page is white on nothing. 0.3.3 draws them. It asks for `@toghen/lib` 0.4.3, where the kit has 0.2.2.
- It takes two runs: `--allow-breaking`, then the same with `--overwrite-drift`. No drift was made by hand, so nothing is lost.
- An instance of an old member of the checkbox, the list option, the switch, the tree row and the dock button loses its variant.

## For the author

- **The commit.** Nothing of this is committed.
- **Whether the FigCraft sync takes the newer Toghen,** as above.
- **A colour role in a `tokens` file is still ignored without a word,** though the guide says so. The build could stop and say where it belongs.
- **A combobox's list does not open at a tap.** The element takes the platform's own list away, so on a phone a person must type to see the choices. The document promises keys alone. A first press could open it.
- **A test that every `ins.` name in a document exists** would have caught the oldest finding here, there since 0.3.0. Not written.

## Limits that stand

- **Text doubled by the page's own CSS, at 320 px,** is not what the browser's setting does: rules that ask the window's width do not see it, so a dialog's header still sticks and the page can scroll 24 px sideways.
- **A dialog's title of more than two lines** can still cover a field reached backwards.
- **By a button nearly as tall as the window,** a menu or a popover of 128 px goes past the window's edge in a scrolled page, in Chromium and WebKit. The page scrolls to it.
- **A menu or a popover opened by a script, with no button and taller than the window,** hangs 3 px out at the foot in WebKit, as before.
- **A menu in a window 256 px high can cut its last item by some 20 px in WebKit when a font lands while it is open.** The next arrow puts it right. The browser's own.
- **Firefox and WebKit let a sticky footer cover up to 10 px of a field reached by Tab.** A bare dialog does the same.
- **One long word that nothing breaks** can still widen a page: an `h1`, a button, a switch's label. In German a settings dialog at 320 px scrolls 58 px.

## Not tried, by anyone

A screen reader. An installed Safari or Firefox. A phone, or a finger. A real contrast theme. A printer, and printing without grounds in Firefox or WebKit. An input method while a script arrives late. A real app built on this kit, beyond building the three copies. The pictures of the second group of samples in Firefox and WebKit were saved and not looked at.

## What it teaches

- **Look at the picture.** The chevron that pointed up and the paper with no switch had passed every measurement.
- **A check that stops early says nothing, and can look like a pass.** The first mend for the fonts seemed to hold because WebKit's part of the run had stopped before it. Read the end of the log, and count the lines.
- **A line that fails once in eight runs is worth asking about, twice.** Wave 8 found one cause of it and this phase the other.
- **The commonest fault of a document is a true sentence with something left out:** the shell round the splitter, the ground of the dark panel, the group under the token.
