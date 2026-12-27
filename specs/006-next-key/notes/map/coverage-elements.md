# Coverage: every element, against the map

## The answer

Of the kit's 42 element documents, three have no task behind them: avatar, divider and tag. Count is close to that: it appears only where it gets in the way. The larger gap is on HTML's side. The map has no row about looking at a picture, a figure or a table's caption, none about sound or video, and none about embedding another page. This note runs past a scout's 700 words because the brief asks for every element.

## What I saw

All **read**: the [map](../../map.md), the four accounts ([reading](../../map/reading.md), [answers](../../map/answers.md), [working](../../map/working.md), [telling](../../map/telling.md)), the files in `src/components` and `dev`, and HTML's [element index](https://html.spec.whatwg.org/multipage/indices.html#elements-3). "Needs it" is my judgement (**reasoned**): the person in the row is served by the element, or the row's fault is in it. A sentence in quotation marks names a row.

### The kit

Every document in `src/components`. "Page" means `dev/<name>.html`, which every element has except spinner and splitter.

| Element | A row that needs it |
| --- | --- |
| avatar | **No task found.** Reading names it as untried, and in a doubt about lists without bullets |
| breadcrumb | reading, "Where does this page sit?" |
| button | working, "Print these." "No, discard these."; telling, "I pressed Save. Did it take?" |
| calendar | answers, "A Thursday, about three weeks from now." Requested; no tool uses it |
| callout | telling, "It says it could not save."; working, "Which of these two paragraphs do I keep?" |
| card | reading, "I need the picture and the line under it" |
| chips | answers, "Quince, medlar, and one you do not know."; working, "Take the declaration off." |
| choice (checkbox, radio, switch) | answers, "Remind me." |
| choices (rows) | answers, "Hard, clearance or duplicates?" |
| combobox | answers, "I may type a variety you have never stocked." |
| count | No row asks how many there are. Only as a fault: in the name of a choice row ("Hard, clearance or duplicates?") and on the wrong side beside a foreign name (telling, "A name in another script, with a count after it.") |
| dialog | telling, "Delete the notebook, for all of us." |
| disclosure | reading, "I only want the Spanish one." |
| divider | **No task found.** The demo has two `hr`; no row mentions a thematic break |
| drawer | telling, "Let me see this one while I go on filtering", which mostly prefers an `aside` |
| empty | reading, the group "Why is there nothing here?" It has its own small table and no row in the map's form |
| field | answers, "One and a half kilos." and many more |
| icon | telling, "The icons did not load.", "My icon is enormous.", "Which button is this?" |
| kbd | telling, "Show the shortcut beside the command." |
| link | reading, "Which of these am I in?" |
| listbox | answers, "Let me see the list and take one." |
| log | telling, "What went on this morning?" |
| menu | working, "Print. Or rather, let me see the other ways." |
| meter | answers, "How full is the pantry?" |
| pagination | reading, "Is there one before it?" |
| popover | telling, "What was that word again?" |
| progress | answers, "How far has it got?" |
| properties | working, "It is bold, but I never said so." |
| segmented | answers, "List or grid?" |
| shell | working, "I made the window smaller and my field went away." |
| skeleton | telling, "Something is coming here." The row's least answer is nothing, or a sentence |
| slider | answers, "About there." |
| spinner | telling, "Has it stopped?" |
| splitter | working, "A little wider." |
| status | reading, "Which of these had run out?" |
| table | working, "Which ones did I choose?" (the group) |
| tabs | reading, "Show me the pantry.", "See the recipe." |
| tag | **No task found.** The "tag input" in answers is chips. Studio and demo use the tag, so it has a use that no sentence states |
| toast | telling, "Did it save?" |
| toolbar | working, "There are too many buttons to fit." |
| tooltip | telling, "Which button is this?" |
| tree | working, "What sits beside it? Don't move me." |

The six other pages in `dev`:

| Page | A row that needs it |
| --- | --- |
| demo, studio | Specimens that many rows observe; no task of their own |
| index | No row. It is the way into the other pages |
| shadow | telling, "Our tool sits inside another page." |
| type | reading, "Does it survive a narrow screen and a sheet of paper?" (the text styles) |
| density | **No task found.** Nobody says "I want more on the screen". Telling mentions the default density only, for target size |

### HTML's elements

Used by a row, or by the markup a row proposes:

| Elements | Row |
| --- | --- |
| `a` | reading, "Which of these forty was it?" |
| `abbr` | reading, "Where does this link go?" (an aside) |
| `article`, `section` | reading, the card rows and the empty states |
| `aside`, `main`, `nav` | telling, the inspector; reading, "Take me to the navigation." |
| `bdi` | telling, "A name in another script" |
| `blockquote`, `q` | reading, "I want to quote this." |
| `body`, `html`, `head`, `div`, `span`, `p` | Plumbing under every row |
| `button`, `input`, `select`, `option`, `optgroup`, `textarea`, `label`, `form`, `fieldset`, `legend`, `datalist` | answers and working throughout |
| `code`, `pre` | reading, the long line; answers, "Give me the text to paste elsewhere." |
| `data` | The count's markup; see count above |
| `del`, `ins` | working, "What did she change in it?" |
| `details`, `summary` | reading, the folds |
| `dialog` | telling, "Delete the notebook" |
| `dl`, `dt`, `dd` | answers, "This value is the file's." |
| `figure` | reading, "Print this for the kitchen.", only as a thing that must not split |
| `h1` to `h6` | reading, the print and fixed-header rows |
| `header` | telling, "I never see the question." |
| `kbd` | telling, the shortcut row |
| `li`, `ol`, `ul` | reading, collections and the breadcrumb |
| `mark`, `small` | reading, "Which of these had run out?" |
| `meter`, `progress`, `output` | answers, "Is this a question at all?" |
| `script`, `style`, `link`, `meta` | No row asks for them; every page needs them. Rows turn on what happens before the script |
| `sup` | reading, "Left alone", not a row |
| `table`, `tbody`, `tr`, `td`, `th` | working, the table rows |
| `time` | telling, "These figures are from ten o'clock." |
| `title` | reading, "Open that recipe."; answers, "The server says no." |
| autonomous custom elements | Every kit element with a script |

No task found. The job each exists for:

| Elements | Job | Should the map care? |
| --- | --- | --- |
| `img`, `picture`, `source`, `figcaption`, `svg` | Show a picture or drawing, with words for those who cannot see it | **Yes.** A card row says "the picture" and names no markup. No row covers a missing image, its words, its size or its print |
| `caption`, `thead`, `tfoot`, `colgroup`, `col` | Name a table, its head, its totals and its columns | **Yes for `caption` and `tfoot`**: "what is this table?" and "what do they add up to?" are tool questions. The kit's table example has a caption |
| `audio`, `video`, `track` | Play sound or film, with subtitles | Only if a tool of the author's plays anything. Unknown |
| `iframe`, `embed`, `object` | Put another document in the page | Perhaps: a preview of a PDF or a printed page is a likely tool job. No row |
| `canvas` | Draw pixels by script | No row; an app's own |
| `area`, `map` | Clickable regions of one image | No |
| `address`, `footer`, `hgroup`, `search` | Contacts; the foot of a page or section; a heading with its subtitle; a region of search controls | `search` has a near row, "Find quince.", which uses a `form` alone |
| `hr` | A change of subject | See divider |
| `b`, `i`, `u`, `s`, `em`, `strong`, `cite`, `dfn`, `var`, `samp`, `sub` | Marks inside a sentence: keyword, another voice, emphasis, a title, a definition, a variable, program output, a subscript | No. The base's matter |
| `br`, `wbr` | A line break that is part of the text; a place where a word may break | `wbr` is a near answer to the long address |
| `ruby`, `rt`, `rp`, `bdo` | Pronunciation beside East Asian text; forcing a writing direction | No |
| `menu` | A list of commands (not the kit's menu) | No |
| `selectedcontent` | Shows the chosen option inside a customisable select | Answers discusses that select and not this |
| `template`, `slot`, `noscript`, `base`, `math` | Inert markup to copy; a hole in a shadow tree; words when script is off; the base of addresses; mathematics | No. `noscript` is what the map's "before the script" rows do without |

## What surprised me

- **The accounts disagree on some verdicts** (**read**). Telling says status and disclosure earn their place as they are; reading asks both for a paper correction. Telling says the same of dialog and callout, while its own rows ask a repair of each (the long title and the header's button; the callout kinds in forced colours).
- **Three kinds of thing are judged only by their failures.** Count, icon and, mostly, skeleton have rows about what goes wrong and none about wanting them.
- **Against the brief:** "no task found" is not "remove". Avatar, tag and divider are small styles over native elements, so keeping them costs little. Density is a setting, not an element.

## What I could not settle

- Whether any of the author's tools shows pictures, video or an embedded document in a way that would make a row. A walk through those tools would settle it.
- Whether avatar and tag have a job in an app outside this repository. I did not search the neighbours.
- I read the accounts, not the scouts' notes or walks, so a task may sit there that never became a row.
