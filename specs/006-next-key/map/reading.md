# Reading

What a person does with a page before changing anything on it: read it to the end, print it, follow a reference and return, see where they are, pick one thing out of forty, hold two passages side by side. Almost everything here has a native answer. The faults are few, and most sit in an example the kit publishes or in a line the base stylesheet does not have.

The rows are grouped by the question that decides them.

**How to read the rows.** The words in italics, the dispositions, the browsers and the author's tools are explained once, on [the map](../map.md#how-to-read-a-row). Paper here is Chromium only, printed to PDF with backgrounds off, the default.

The notes behind the rows: [prose and paper](../notes/map/reading-prose-and-paper.md), [travel and return](../notes/map/reading-travel-and-return.md), [marks of place](../notes/map/reading-marks-of-place.md), [page or view](../notes/map/reading-page-or-view.md), [a collection](../notes/map/reading-scan-a-collection.md), [folds and comparison](../notes/map/reading-folds-and-comparison.md), and the four [walks](../notes/walks/).

## What comes first

These lose something the person was reading, shut out a way of operating, or say something false.

| Failure | What goes wrong | Where |
| --- | --- | --- |
| Loses the passage | A link to a passage inside a closed tab panel changes the address and shows nothing. The next Tab starts after the hidden passage. [The demo](../../../dev/demo.html) has such a link, and so has the example app, which is a copy of it | [Passages](#does-anyone-need-more-than-one-of-these) |
| Loses the passage | A long line of code is cut off on paper, and shrinks the rest of the document with it | [The page itself](#does-it-survive-a-narrow-screen-and-a-sheet-of-paper) |
| Loses the passage | Closed folds and unselected panels are missing from paper | [Passages](#does-anyone-need-more-than-one-of-these) |
| Shuts out | At 320 px the same line makes the whole page scroll sideways | [The page itself](#does-it-survive-a-narrow-screen-and-a-sheet-of-paper) |
| Misstates | The published “Previous page” is grey and called disabled, and it still works as a link | [Marks of place](#where-am-i-among-these) |
| Misstates | In a plain `nav` the current page looks like every other link | [Marks of place](#where-am-i-among-these) |
| Misstates | On a grey printer the marks for *ok* and *off* are both rings | [The page itself](#does-it-survive-a-narrow-screen-and-a-sheet-of-paper) |
| Misstates | What `dev/card.html` calls a list of rules is `div`s and articles. The same markup gave Chromium's tree no list and no count | [Collections](#is-there-a-second-thing-to-do-with-each-one) |

## Does it survive a narrow screen and a sheet of paper?

The browser's own margins and the kit's type make ordinary prose readable, and the walk through every text element found most of them enough. The question worth settling is which corrections belong in the base layer. I propose this test: **a rule belongs in the base when any page using that element would lose words or meaning without it.** What only makes a page nicer, or suits one kind of document, is the page's.

By that test two rules go in: one for long lines, and one that keeps the ground of `mark` on paper. What makes a sheet handsome stays out.

| A person says | Evidence | The least that serves, and its limit | The kit today, and who owns the rest | Disposition |
| --- | --- | --- | --- | --- |
| “I'm reading this on my phone and the whole page slides about.” A long command, or a long address | *Hypothetical* as a complaint; the width was measured on [a probe](../probes/reading-lead.mjs) | One inherited rule, `overflow-wrap: break-word` on the body, and `white-space: pre-wrap` on `pre`. Both cases return to 320 px, and a table's first column keeps its 100 px. `anywhere` shrinks that column to 61, 61 and 43. The limit is code aligned in columns, which wrapping breaks | [`base.css`](../../../src/base.css) sets the font of code only, and makes it larger than the browser does, 16 px for 13, so the line grows | Repair, in the base |
| “Print this for the kitchen.” | *Requested*: the plan's print question. The BelType studio prints books, by its own rules | With `pre` wrapping, the text prints at its proper size and no command loses its end. That much is a loss mended. A heading left at the foot of a sheet, a split figure and a split row were all seen, and each held with one break rule; nothing is lost without them | The built stylesheet has no print rule | Nothing more in the base. The three break rules go to a print example in the manual |
| “Which of these had run out?” asked of the paper | *Hypothetical* | The word, written beside the mark, as [Status](../../../src/components/status.md) already advises. `print-color-adjust: exact` brings back the four shapes and the ground of a `mark` | The fills go. A dot becomes a ring, a triangle breaks up | The word is the answer: a sentence in `status.md`. Keep the ground of `mark` on paper, since there the ground is the whole meaning: repair, in the base |
| “I work in dark, and the printout is pale grey.” | *Specimen*: the theme button in [the studio benchmark](../../../dev/studio.html) sets `color-scheme` itself. The print was tried on a specimen | The app sets its scheme only for the screen. A system preference for dark printed light, so only an app's own switch is affected. The text measured 2.8:1 on white | The kit cannot outrank the app's rule, and should not | App, with a sentence in the guide |
| “Where does this link go?” asked of the paper | *Hypothetical* | The writer prints the address where it matters. The PDF keeps the link; the sheet does not. The same goes for the expansion of an `abbr` | Nothing, and rightly: addresses after every link would ruin a tool's page | App. It is the page's choice |
| “I want to quote this.” | *Hypothetical* | Select and copy. The selected text of a `blockquote` and a `pre` came out exact. A `q` lost its quotation marks in Chromium and WebKit, with the kit or without | Nothing to do | Native |

**The near miss.** The other cure for the long line is to let `pre` scroll by itself, `overflow-x: auto`. It keeps columns aligned, and most sites do it. The observation that separates them: in WebKit, Tab passed over the scrolling line, and the arrow keys never reached its end. In Chromium and Firefox the line took focus and scrolled. So a scrolling line needs `tabindex="0"` from the writer, and it still needs to wrap on paper. Wrapping asks nothing of anyone. A page with aligned code opts out for that block.

**What it costs.** The reader sees a command over two lines and may wonder if it is two commands. The kit takes on its first print rules, one for `mark` and one for folds, in a layer any app can override. I recommend it. An app that shows mostly source code would change my mind about the default for `pre`.

**Left alone.** The one uneven line made by a `sup` is about 3 px and happens in every browser. Line length stays the page's, as [ruled](../../../decisions.md).

**Read next:** no recipe. The rules go to the plan for the base layer, and what the page decides is a paragraph of the manual. Folds on paper are in [Show me all of it, or let me open the part I want](../recipes/all-or-one-part.md).

## Does anyone need more than one of these?

Folding is the usual cure for length, and each kind of fold takes something away. The scout set five arrangements against six needs. Only one keeps all six: leaving everything on the page.

| Arrangement | A link reaches it | Find reaches it | On paper | Without script | Two compared |
| --- | --- | --- | --- | --- | --- |
| Everything on the page | yes | yes (reasoned) | all | the same | side by side when wide, far apart on a phone |
| Independent `details` | yes, if the `id` is inside | yes in current browsers (read) | only the open ones | the same | both open, one under the other |
| `details` sharing a `name` | yes, and closes yours | the same | only the open one | the same | no |
| Tabs | no | no (reasoned) | only the selected one | everything shows | no |
| Carousel | not tried | not tried | not tried | not tried | no (reasoned) |

So the deciding question comes before any choice of element: **will any reader need two of these passages, or the whole?** If so, show them, or fold them apart, so that two can stand open together. If each reader truly wants one, independent folds still cost the least. Tabs are left with a narrower job than their looks suggest: views of a tool that nobody will link to, search or print.

| A person says | Evidence | The least that serves, and its limit | The kit today, and who owns the rest | Disposition |
| --- | --- | --- | --- | --- |
| “How does the Spanish recipe differ from the Portuguese?” | *Hypothetical* | If the difference is sugar, time and yield, a table: it fits a phone, and the figures sit together. The same lines in three stacked passages stood 700 px apart at 390 px | [Table](../../../src/components/table.md), for reading, without the grid | Native |
| “I only want the Spanish one.” | *Specimen*: a fold in the demo | `details`, with the `id` on something inside. An `id` on the `details` itself is the silent trap: the link arrives and opens nothing | [Disclosure](../../../src/components/disclosure.md) does not mention it | Compose, and say it in the document |
| “Keep only one open.” | *Requested*: the disclosure's document offers groups | A shared `name`. Opening the second from the end of the first moved it up 493 px, in one case off the screen | The platform's. The document gives no warning | Native, for short passages |
| “I printed it, and half is missing.” | *Requested*: the plan asks what survives paper | One print rule opens every fold. Paper cannot be clicked, so a closed fold there is a loss | Nothing | Repair, on the disclosure |
| “See the recipe.” A link to a panel that is not in front | *Specimen*: [the demo](../../../dev/demo.html) and its copy. No tool was found with a link into a closed panel | A passage that someone will link to does not belong in a panel. Put it on the page, or in a fold. An app whose tabs *are* places keeps the address itself: tabularius and practical-pig cancel the element's `--select` and let the address choose | [Tabs](../../../src/components/tabs.md) hides the panel and says nothing | Repair the demo and its copy, and say it in `tabs.md` |
| “I was reading the third part and it vanished.” | *Requested*: the plan's experiment. It happens when the script is slow | A passage that is long to read should not be a panel | The script arrives, selects the first tab and hides what was being read | Repair the document. [Three cures](../recipes/all-or-one-part.md#when-it-must-be-a-panel) were tried and none is worth its price |
| “Show me the next picture.” A carousel | *Hypothetical* | A list that simply shows them. Two studies of promotions found later slides go unseen (read) | Not built | Defer, until a real task appears |

**Links into tabs.** Suppose the tabs are right and must still be linked into. The obvious cure is the platform's `hidden="until-found"`, which lets Find and links open what is hidden. The element erases it at present. I put it on a panel, and it is a poor bargain: the hidden panel keeps its padding and border, 42 px of empty box, and because panels take focus it becomes an invisible stop for Tab.

A smaller cure worked in all three engines: when the page loads, and when somebody follows a link, look for the target and bring its panel forward. The first ten lines, in [the probe](../probes/reading-lead.mjs), did nothing the second time the same link was followed. [The recipe's script](../recipes/all-or-one-part.md#when-it-must-be-a-panel) listens to another event and closes that hole; it also opens panels inside panels. Neither helps Find.

I first wanted to give this to the element, because two of our pages needed it. They are one page and its copy, and the row on Pantry takes the tabs out of it. After that nobody needs the feature. The script belongs in the recipe, where it now is. A tool whose tabs are right, and which must be linked into, would reopen the question.

**The near miss.** A closed fold and a hidden panel look like the same economy. A link into the first opens it, in every engine. A link into the second goes nowhere. On paper they fail alike, and I still treat them differently: a fold is part of the document, so the kit should print it; a panel may be a whole other screen, so the page decides.

**Read next:** [Show me all of it, or let me open the part I want](../recipes/all-or-one-part.md).

## Should someone else see this from the address?

If a person opening the address afresh must see that thing, it is a page, with a link to it. If it is already in the document and a reload may forget it, it is a view. This is reasoned, but the probe shows what follows. A real page brings its title, its scroll on Back, Forward and reload, and the new tab on a modified click, for no code at all. Replacing the content by script broke Back, the title and the new tab, and repairing those took 28 lines.

| A person says | Evidence | The least that serves, and its limit | The kit today, and who owns the rest | Disposition |
| --- | --- | --- | --- | --- |
| “Open that recipe. Now back to the list, where I was.” | *Hypothetical* | A link to a page. Back restores title and scroll. It restores the keyboard's place too, when the browser has kept the page alive: Chromium and Firefox returned to the link itself. A page built again starts at the top | No router, as ruled. Nothing here argues for one | Native |
| “Our app never reloads.” | *In use*: tabularius and practical-pig keep the view in the address by script (read) | `navigation.intercept()` gets address, scroll and new tab right. The title and the place of focus remain the app's | Nothing | App, with an example |
| “Show me the pantry.” | *Specimen*: the demo's tabs, Recipes, Pantry, Notes | As places, three links in a `nav`. As tabs, reload returns to Recipes and `#pantry` opens Recipes | The words name places; the element offers views | Repair the demo |
| “Find quince.” | *Specimen*: [the stranger's walk](../notes/walks/stranger.md) through a search | A form with `method="get"`. Enter submits it, and the results have an address. The server writes how many into the title and the page | [Field](../../../src/components/field.md) draws it | Native |
| “How many are left?” while the list narrows as I type | *In use*: tabularius says in a note that it is hiding rows, with “Show every row” beside it | A `role="status"` already in the page, filled with the count. Without it nothing in the document says that anything changed | The combobox does it for its own list. For a page's list the app writes it | App |

**The near miss.** The demo's tabs had something in their favour: what was typed in a panel survived changing panels, and nothing loaded. That is the reason to keep a view a view. It suits the parts of one task better than the parts of a notebook.

**Where focus should go after a swap** is a real choice with thin evidence. One small study from 2019 (read) had screen reader users preferring the heading to a reset to the top. Its own recommendation for everybody was a small skip link in each view. I would focus the new heading going forward and return to the followed link going back, which is what a browser does with a page it has kept.

**What would change my mind.** I had counted one cost of real pages, the keyboard's place lost on Back. It came from the test, in which the browser may not keep the last page alive. [Allowed to](../recipes/place-answer-or-view.md#back-and-the-keyboard), Chromium and Firefox keep the place. If installed Safari loses it, the cost returns.

**Read next:** [A place, an answer or a view](../recipes/place-answer-or-view.md).

## How do I get back?

A link to an `id` is a good way out. The page scrolls, and the next Tab starts from the target. The way back is where the work is, because a person has two places: what they were looking at, and where the keyboard was. Within one page, Back restored the first and lost the second. A written link back does the reverse: the keyboard returns to the note mark, but the mark lands at the top edge of the window. So a long document offers both.

| A person says | Evidence | The least that serves, and its limit | The kit today, and who owns the rest | Disposition |
| --- | --- | --- | --- | --- |
| “What does that little 1 say? Now where was I?” | *Hypothetical*: the plan's reader of a long document | A link to the note and a link from it. A note cited twice needs two links back, each named: one alone returned the second reader to the first mark | Nothing needed | Native |
| “Just tell me here.” A note that opens in place | *Hypothetical* | A `popover`. Scroll and focus stay, Escape returns. It is missing from paper, and its button looks like a button | [Popover](../../../src/components/popover.md) | Compose, for a definition. Not for a source |
| “Take me straight to the results.” | *Hypothetical* | A skip link. In Firefox a target that begins with a link needs `tabindex="-1"`, or Tab passes over that first link | No document of ours mentions a skip link, though a shell puts a dock and a pane before the work | Compose, where many controls stand first. Not on the shell's page, where it [saved one press](../recipes/keep-this-beside-me.md#from-pane-to-pane) and a plain link overwrites what tabularius and practical-pig keep after the `#` |
| “The heading I asked for is under the bar.” | *Hypothetical*: the kit ships no fixed header | `scroll-padding-top` on whatever scrolls, the height of the bar. Without it a focused link was wholly covered too, which WCAG [does not allow](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html). `scroll-margin-top` on headings cured only the first | Only the writer of the bar knows its height. In a shell the rule goes on `main.pane` | App, with a line in the shell's document |
| “Back doesn't take me back.” In a pane that scrolls by itself | *In use* as a layout: three of the author's tools are shells. Tried on a specimen, for a jump within the document | None from the platform: no engine restored the pane, though HTML says a browser [should](https://html.spec.whatwg.org/multipage/browsing-the-web.html#restore-scroll-position-data). A written link back works | The shell's panes scroll inside | App. Record the limit in the shell's document |
| “Which part of this did they send me to?” | *Hypothetical* | The heading at the top of the window. `:target` can mark it, but keeps marking it after the reader has moved on | Nothing drawn | Defer |

**The near miss.** `:target` and “current” look like one idea. The first names the section that was linked. The second claims to know where the person is. Drawing the first in the style of the second would be false as soon as they scroll.

**Read next:** no recipe. Notes, returns and the skip link are a paragraph of the manual, and the bar is a line in the shell's document. What Back does to the keyboard is in [A place, an answer or a view](../recipes/place-answer-or-view.md).

## Where am I among these?

A mark of place is a statement, and a person acts on it. It has to be visible wherever the page makes it, and it has to be true.

| A person says | Evidence | The least that serves, and its limit | The kit today, and who owns the rest | Disposition |
| --- | --- | --- | --- | --- |
| “I'm on the first page. Is there one before it?” | *Specimen*: the [pagination's](../../../src/components/pagination.md) own example | Remove the `href`. With `role="link"`, `aria-disabled="true"` and its name it stays grey, keeps its room in the row, and does nothing when clicked | The example keeps the `href`. Click, Enter and modified click all follow it. ARIA in HTML [advises against this](https://www.w3.org/TR/html-aria/#el-a) and for removing the `href` | Repair the example |
| “Which of these am I in?” In a site's menu | *Requested*: the plan's own recipe for a place, and the essay's site menu | `aria-current="page"` on the link, drawn | Drawn in the breadcrumb and the pagination only. In a plain `nav` it cannot be seen | Repair, on the link |
| “I'm at the address. What comes after?” | *Hypothetical* | An `ol` with `aria-current="step"` and the words | Not drawn on any of the four hosts tried | [The current link](#where-am-i-among-these) again, where steps are links. Otherwise app |
| “Where does this page sit?” | *Specimen*: the [breadcrumb](../../../src/components/breadcrumb.md) | A `nav` and an `ol` of links | Good. But its last link is `href="#"`: pressed, it jumps to the top and changes the address. It should be the page's own address | Repair the example |
| “Next recipe, please.” | *Hypothetical* | Two links with the words in them, “Previous: Membrillo”. Titles alone do not say which is which, and typed arrows pointed the wrong way with Arabic titles | Nothing needed | Native |
| “What is on this site?” On a phone | *Requested*: the essay's folded menu | Leave a short list on the page and let it wrap. If it must fold, a `popover` or `details` works without script | See below | Compose, and repair the essay |
| “Take me to the navigation.” | *Specimen*: the demo | A `nav` for links and nothing else. Where a page has two, each has its own name, or a list of landmarks says “navigation” twice | The demo's `nav` named Notebook holds three buttons and no links, beside tabs of the same name | Repair the demo |

**The current link.** I recommend that [the link](../../../src/components/link.md) draw `aria-current` itself, as the breadcrumb does: text colour, a heavier weight, no underline. A rule of that shape, written by a page, worked in all three engines. The attribute is already required for those who listen, so the page writes nothing new. The price is that the pagination and the breadcrumb must go on winning over it, which a test can hold.

**The previous page.** Leaving the item out is simpler still and equally honest. The observation that separates them is the row's shape: without the item every number moves when page two opens, under a finger that may be about to press again. Where a server writes a short list of pages, leave it out.

**The folded menu.** After a link to another page the menu goes with the page. After a link within the page the popover stayed open over the text, and so did the fold. So the folded form suits a site's menu and suits a table of contents badly. The essay also promises that on a wide screen “the same list is simply on the page”; with its published CSS the list keeps the popover's box, narrow, centred and bordered. [One rule](../recipes/place-answer-or-view.md#where-am-i-and-is-there-more) undoes it.

**Read next:** [A place, an answer or a view](../recipes/place-answer-or-view.md), whose first part is the mark of place.

## Is there a second thing to do with each one?

A card invites the question “should the whole card be a link?”. The task answers it. If each item has a second action, a Share or a Remove, only its title can be the link, because HTML does not allow a button [inside a link](https://html.spec.whatwg.org/multipage/text-level-semantics.html#the-a-element). If it has none, the whole item may be a link, and the price is paid by readers: the link's name becomes everything in the card run together, and its words cannot be selected.

| A person says | Evidence | The least that serves, and its limit | The kit today, and who owns the rest | Disposition |
| --- | --- | --- | --- | --- |
| “Which of these forty was it?” | *Hypothetical* | A `ul` of links. It is counted, the names are short, there are forty stops. For names alone it beats every card | Nothing needed | Native |
| “I need the picture and the line under it to recognise it.” | *Hypothetical* | A list of cards, the title a link | `li.card` is not drawn. `ul` > `li` > `article.card` is drawn and counted, but the cards do not join | Repair when `card.css` is open anyway: below |
| “Share this one.” | *Specimen*: the card's page has Open and Share | The title is the link and the button stands beside it. Forty buttons called Share are identical by name; `aria-labelledby` can join the button's word to the title already on the page | The app writes the ids | Compose |
| “Let me click anywhere on it.” | *Hypothetical* | The title's link stretched over the card, buttons raised above it. The name stays short. Selecting words is lost, and a button left unraised loses its click to the link | [Card](../../../src/components/card.md) leaves it to the app | App. I would not publish it as the usual form |
| “There are two called Quince paste.” | *Hypothetical* | Something that differs, in view, in the same item: the author, the date | Nothing | App |
| “The name is cut off.” | *Hypothetical* | Let it wrap. 89 characters took four lines at 320 px. An ellipsis left 30% of the name, and neither focus nor a tap revealed the rest | The card wraps by default | Native. Do not cut a name that is needed to choose |
| “Which have I opened already?” | *Hypothetical* | The browser's visited colour | Ruled out for links. No failure was seen | Defer |

**The card in a list.** The plainest markup for a collection, `li.card`, is the one the stylesheet ignores. I added `li` to the selector on a scratch copy: the cards were drawn, joined into one list, and Chromium still counted them, in one element fewer than today. The scout found another route, ARIA list roles on `div`s. It works, and it rebuilds by hand what `ul` says already. I recommend the first, with `dev/card.html` as its example. It can wait: today's markup, an article inside each `li`, is drawn and counted, and only the joining is missing.

One caution. WebKit [drops the list on purpose](https://bugs.webkit.org/show_bug.cgi?id=170179) when its bullets are removed, unless it sits in a `nav` or says `role="list"` (read, not heard). It touches the cards, and probably [the avatars](../../../src/components/avatar.md), which nobody tried.

**The feed pattern** is for a list that loads more while it is being read. Forty recipes already on the page are not that. It stays out.

**Read next:** no recipe. What in an item is the link is a paragraph in `card.md`.

## Why is there nothing here?

Four situations look the same, and the only useful thing about each is what to do next.

| A person sees nothing because… | What they can do | When it is known |
| --- | --- | --- |
| nothing has been made yet | make the first one | as the page loads |
| nothing matches | clear the search, keeping the words they typed | after asking |
| they may not see it | ask someone for access | as the page loads |
| it did not load | try again | after a wait |

The last two must never say “No recipes yet”, because there may be recipes. [Empty](../../../src/components/empty.md) draws all four well, and its document shows only the first, whose “New recipe” suits none of the others. In an app that must work without script, the action is a link with an address, because a `button` alone does nothing. The app chooses the sentence, and for the two that arrive late it must also announce them. The search walk shows the cost of silence: an empty list, the same title, and no answer. Evidence: *in use* in tabularius, where a place not yet read says so, because an empty one “would read as ‘there is none’”; *specimen* for no matches; *hypothetical* for the one you may not see. Disposition: compose, with the four sentences side by side in the element's document. The announcement belongs to [the family of telling](./telling.md#what-do-i-lose-if-i-never-see-this).

**Read next:** [Is this what I asked for?](../recipes/what-i-asked-for.md)

## Where the sources disagree

| Question | One side | The other | My reading |
| --- | --- | --- | --- |
| Is Pantry a place or a view? | The demo: a tab | The scout on pages: the word names a place, and reload loses it. The plan shows all three forms | A place. The demo should use tabs for something else |
| Should a fold open on paper? | The scout on prose: mend only what every page needs | The scout on folds: folded text is lost unless the page adds a rule | Yes, in the kit. For tab panels, the page decides |
| Do page breaks belong in the base? | The scout on prose, and my first answer: yes | The review: nothing is lost by a split figure, so the test excludes them | They go to an example |
| How should a list of cards be written? | The scout: today's card is enough, or ARIA roles on `div`s | My trial: `li.card`, if the selector allows it | Allow it, when the file is open |
| How should a hidden panel be found? | The plan and the scout's page script: `until-found` | My trial: an empty box and a stray stop for Tab | Do not put there what someone will look for. Failing that, the recipe's script in the app |
| Where does focus go after a link into a hidden panel? | The walk: to the top of the page | My trial: the body has focus, but the next Tab goes on after the panel | Both describe it. The keyboard's place is after the panel |
| Is `tabindex="-1"` on a skip target old advice? | My own suspicion: yes | The probe: Firefox needs it when the target begins with a link | It stays |
| Is a disabled link without `href` allowed a name? | The scout: no | The same specification: any role may be given, and `link` takes a name | Yes, with `role="link"` |

## My own checks

I ran four of the scouts' probes again, on marks of place, collections, prose and paper, and the follow-up on folds. They agreed with the notes.

My own trials are [one probe file](../probes/reading-lead.mjs): the long lines at 320 px, the panel that stays findable, tabs that follow the address, the card that is a list item, and the previous page without its `href`. Each runs first as the kit is shipped. Two things were seen by hand and are not in it. In WebKit, Alt and Tab pass over a line of code that scrolls by itself. On paper, at 15 mm margins, the long command cut its own end and shrank the words above it by a third; wrapped, it did neither. Panels nested in panels were tried later, with the recipe.

## Still unknown

- Find itself. No tool here can press it. Someone should search for a word in a closed fold in Safari, Chrome and Firefox.
- Paper from Firefox and Safari, and from Chrome's own print window.
- What a screen reader says for `aria-current`, for a jump that leaves focus on the body, for the number of items in a list without bullets, and for a heading inside a `summary`.
- Whether installed Safari keeps the keyboard's place on Back, and whether a pane's scroll returns after leaving the document.
- Whether Chromium goes Back to the linked section instead of the place left, when the address has a `#`. It was seen in one run.
- A finger: selecting a long line, and the long press on a stretched link.

An hour at a Mac with the three browsers and VoiceOver would answer most of these.
