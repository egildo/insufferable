# Answers

What happens between a question on a page and the answer that leaves it. A person reads the question, chooses or types, is sometimes refused, and presses Save. The failures that matter here are quiet ones: the form goes, and the answer in it is not the one the person gave.

HTML does most of this work, and the kit was right to leave it there. What the map adds is a list of the moments when the native answer drops, changes or misreports what was said, and a few places where the kit does so itself.

**How to read the rows.** The words in italics, the dispositions, the browsers and the author's tools are explained once, on [the map](../map.md#how-to-read-a-row). *My run* is [a probe of mine](../probes/answers-lead.mjs).

The notes behind the rows: [refused and corrected](../notes/map/answers-refused-and-corrected.md), [answers not typed](../notes/map/answers-answers-not-typed.md), [one, several or mixed](../notes/map/answers-one-several-or-mixed.md), [suggestions in time](../notes/map/answers-suggestions-in-time.md), [how much](../notes/map/answers-how-much.md), [when and how long](../notes/map/answers-when-and-how-long.md).

## What comes first

| Failure | What goes wrong | Where |
| --- | --- | --- |
| Sends another answer | The suggestions are refreshed while one is active. Enter then sends the half-typed word | [Suggestions](#would-a-word-the-list-has-never-heard-be-an-answer) |
| Sends another answer | “1,5” in a number field is sent as 15 by Chromium | [Figures](#must-the-figure-be-exact) |
| Sends another answer | A second question is rewritten and quietly takes its first option | [Untouched answers](#what-happens-to-the-answers-i-did-not-touch) |
| Sends another answer | One arrow in a native list of several leaves a single choice | [Untouched answers](#what-happens-to-the-answers-i-did-not-touch) |
| Sends another answer | A year half typed, “20”, is sent by Chromium as the year 20 | [Dates](#do-i-hold-the-date-or-am-i-looking-for-it) |
| Shuts out | Enter, meant for an input method, takes a suggestion | [Suggestions](#would-a-word-the-list-has-never-heard-be-an-answer) |
| Shuts out | A chip's remove button, copied from the document into a form, does nothing | [Suggestions](#would-a-word-the-list-has-never-heard-be-an-answer) |
| Shuts out | A file field hidden to dress its label cannot be reached from the keyboard. Three of the author's viewers do it | [The browser's answers](#what-can-the-browser-answer-for-me) |
| Loses the place | Leave the calendar and come back: the focus returns to an earlier day | [Dates](#do-i-hold-the-date-or-am-i-looking-for-it) |
| Misstates | “No matches” is shown while the answer is still on its way | [Suggestions](#would-a-word-the-list-has-never-heard-be-an-answer) |
| Misstates | In Firefox a busy progress bar is drawn full, as if the work were done | [Is it a question](#is-this-a-question-at-all) |

## Is this a question at all?

A box with an edge invites typing. Before choosing the box, ask two things: may the person change this value, and must it travel with the form? Only a yes to one of them makes it a field. The rest is text, however much the row beside it is a field.

| A person says | Evidence | The least that serves, and its limit | The kit today, and who owns the rest | Disposition |
| --- | --- | --- | --- | --- |
| “This value is the file's. I can read it and not change it.” | *In use*: practical-pig draws most of its property values this way | Text beside its name, as a `dl` or a table. In a row of fields the app wanted a `label`, so it used `output`, which every engine exposes as a live status. Whether a redraw is then spoken is unknown | [Properties](../../../src/components/properties.md) describes rows of controls and no row that is only read | Repair the document: a row that is read |
| “Hold this while you ask me about it.” | *In use*: practical-pig sets `readonly` on a value only while a question about it is open, and writes the question in the same row | `readonly`. The field stays in the Tab order, its text can be selected, it is sent, and it is not validated | Drawn exactly like a field that can be edited, and mentioned nowhere | Native. A sentence in `field.md`: a held field says why, beside it |
| “Give me the text to paste elsewhere.” | *In use*: the command in the testbench, *What is handed back* in practical-pig, the values in tabularius | A `code` or a `pre` with a Copy button. For a long text, a read-only `textarea` that scrolls. The page must say that it copied: tabularius does, the testbench says nothing | [Button](../../../src/components/button.md). The app owns the clipboard and the word “Copied” | Compose |
| “What do the ticked ones weigh?” | *Specimen*: the notebook's total | `output`. It announces each change politely, so write the unit and do not rewrite it every second. Reset restores it if the app wrote its `value` | Nothing to add | Native |
| “How full is the pantry?” | *Specimen*: the notebook's `meter` | `meter`, when the most is known, with the figure in words beside it. It never says a unit. A value of 12 out of 10 reads as 10 | [Meter](../../../src/components/meter.md). In Firefox its colours lie under the browser's own gradient | Repair |
| “How far has it got?” | *In use*: the BelType studio's print, which knows its steps | `progress`. The waiting itself is in [the family of telling](./telling.md#is-it-still-going-and-what-can-i-do-if-it-is-not) | [Progress](../../../src/components/progress.md). In Firefox a bar without a value is painted full. I looked: with motion reduced, busy and done are the same picture | Repair |
| “That part does not apply to me.” | *Hypothetical* | A `disabled` fieldset: not sent, not asked for. `hidden` alone still sends what it holds and, if a field in it is required and empty, stops the form with nothing to see | Nothing to add | Native, one sentence in the manual |

**The near miss.** Read-only and disabled look like two strengths of the same no. The fact that separates them is the form: a read-only answer is sent and a disabled one is not. The other near miss is `readonly` against plain text. Practical-pig found the line by itself. A value that is never written there is not a field; one that is held for a moment is.

**Should a held field look different?** I first asked for a quieter ground, because the person who types into that field today gets silence. The one tool that holds a field had already answered better. The reason stands under it, with *Go on* and *No*. A ground could only have said that something was wrong.

**What would change my mind.** A form where several fields are held at once and there is no room for words. Then the state should be drawn, from the `readonly` attribute: the `:read-only` pseudo-class also matches boxes, buttons and prose.

**Read next:** [Is this written here, and may I change it?](../recipes/whose-value.md) It joins this question to the one about [where a value comes from](./working.md#is-it-written-here-or-does-it-come-from-elsewhere).

## Who says no, and do the words stay?

The browser refuses well. Without a line of script it stops the form, focuses the first wrong field, keeps everything that was typed, waits until a field is left before it complains, and lets the corrected form go. I would not replace any of it.

It is less good at explaining. Its message is a bubble beside the first field. In Chromium the bubble goes at the first letter typed. How long it stays otherwise is not settled: one run lost it within nine seconds, and a later one still had it after thirty. The other two engines showed none to the camera. The page itself never holds the words. A person who looks away and back finds a red edge and no reason. WCAG's own explanation makes the same point: with native validation the [errors come one at a time](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html#user-agent-native-html-form-validation), and the developer must judge whether that is enough (read).

| A person says | Evidence | The least that serves, and its limit | The kit today, and who owns the rest | Disposition |
| --- | --- | --- | --- | --- |
| “It will not go. What is wrong?” | *Specimen*: the notebook's 9 kg. *In use*: practical-pig and the testbench each write their own message | Native constraints, and the limit in words beside the field before anyone is refused. No reason stays on the page. In two or three fields a complete hint is enough. Where several can fail, [some sixty lines](../recipes/refused-and-corrected.md#the-change) write the reason under each refused field, keep the hint, and take the reason off on repair | The red edge. [Field](../../../src/components/field.md) leaves the words to the app | Compose, with a recipe |
| “I have fixed it. Why is it still red?” | *Specimen*: [the demo](../../../dev/demo.html), 25 kg corrected to 5 | Whoever writes `aria-invalid` takes it away, on that field's next `input`. The demo wrote it into the HTML and has nobody to do it. If the reason goes and the reference stays, the field is still described by it | The demo teaches the fault. The app owns the attribute | Repair the demo |
| “These two do not agree.” | *Hypothetical*: two addresses, two dates, two ends of a range | `setCustomValidity`, checked by one listener on the **form**. A listener on the second field alone keeps a stale message when the first is repaired, and the form stays shut | Nothing to add | Native, in the same recipe. It answers [the two weights](#must-the-figure-be-exact) and [the two dates](#do-i-hold-the-date-or-am-i-looking-for-it) as well |
| “I did not see that one.” A group left empty | *Hypothetical*: the house's segmented controls start with a choice, and then cannot be refused as empty | Radio buttons, which are ringed in red. In a segmented control the rings fall on inputs nobody can see, and after a click Firefox changes not one pixel. Words can stand under the group: they appeared and cleared with an arrow in all three engines (my run) | [Segmented](../../../src/components/segmented.md) has no invalid look, and its document does not say so | Native. A sentence in `segmented.md`: start with a choice, or use radio buttons. Draw it when a tool needs an unanswered one |
| “The server says no.” | *Specimen*: [the stranger's walk](../notes/walks/stranger.md) | The page comes back with the values, the words beside the field, `autofocus` on it and a title that says “Not saved”. The words go while the answer differs from the refused one, and return with it. Everything there is the server's writing | The same red edge | Compose, in the same recipe |
| “Put it back as it was.” | *Specimen*: the notebook empties its form on Cancel | `type="reset"`. It returns to the `value` *attributes*, so it means “the last save” only if the app rewrites them at each save. It leaves `aria-invalid`, custom messages and mixed boxes behind, and the event comes before the values change | Nothing to add. The app clears what it wrote | Leave it out: undo does not bring the answers back. Where a form must be cleared, ask first. A warning in `button.md` |
| “Must I answer this?” | *In use*: the title of an issue in practical-pig; the notebook's weight | `required`, and the word in the label. Mark the fewer of the two kinds, usually “optional” | Nothing drawn, rightly. The words are the app's | Native |

**The near miss.** An error and a hint may stand in the same place. The hint is true before the person answers and after; the error is true of one answer. So the hint is never replaced by the error, and the two are described together, the hint first.

**Should the kit draw the message?** Not yet. A lasting reason is good advice and not a duty: WCAG's explanation finds the browser's own message enough in most combinations of browser and screen reader. Two of the author's tools have already written their own: practical-pig puts the refusal inside the row of the value, the testbench has one line at the foot of its form. They chose different places because they ask different things. What repeats is the bookkeeping: add the reason, keep the hint, clear both the mark and the reference. Publish that as a recipe first. If two tools then copy the script unchanged, it has earned a module: that is [the essay's measure](../../../docs/next/what-the-next-key-means.md#what-deserves-to-grow).

**What would change my mind.** Hearing VoiceOver and NVDA read the browser's bubble in full, at each refusal, and reach it again on return. Then the script is a courtesy for the eye and not a duty.

**Read next:** [It said no. Let me see why, and fix it](../recipes/refused-and-corrected.md). This is [name and correct a field](../../../docs/next/1-recipes.md#name-and-correct-a-field), carried past the first refusal.

## Do I compare the answers, or reach one I know?

A radio group and a dropdown both take one answer. A list of varieties the person knows by heart is an obstacle when it is laid out for comparison; two unfamiliar methods are useless when they are folded away. So count the options last. Ask first whether the person needs to read the alternatives in order to decide.

The native select is better at reaching than its reputation. The twenty-fourth of thirty names took four letters. Among radio buttons letters do nothing, the same name took twenty-three presses, and each press changed the answer on the way.

| A person says | Evidence | The least that serves, and its limit | The kit today, and who owns the rest | Disposition |
| --- | --- | --- | --- | --- |
| “Hard, clearance or duplicates? Tell me what each does.” | *In use*: practical-pig's clash form | Radio buttons in a `fieldset`, with a line of explanation each | [Choices](../../../src/components/choices.md), used as shipped. The row's name swallows the explanation and the count: “By name #a p 4”. Naming it by its title and describing it by the rest worked in Chromium | Compose, as built; repair the example |
| “List or grid?” Two or three words that need no explaining | *In use*: tabularius, practical-pig | The same radio buttons | [Segmented](../../../src/components/segmented.md) | Compose, as built |
| “Bramley. I know it is there.” | *In use*: families and units in the BelType studio, sets in practical-pig | `select`, with `optgroup` when the list has parts | [Field](../../../src/components/field.md) draws it | Native |
| “These rows and those lanes, not the others.” | *In use*: the testbench's checkboxes | A checkbox each. Nothing pressed by accident disturbs the rest | [Choices](../../../src/components/choices.md) says rows of checkboxes are not built. They are: `class="choices"` around checkboxes drew the same rows, tint and all, in the three engines (my run) | Repair the document |
| “Let me see the list and take one.” | *Specimen*: the demo's fruit | `select` with `size` | [Listbox](../../../src/components/listbox.md) | Native |

**The near miss.** Tabs look like a segmented control. The one brings a passage forward and the other sends an answer; the plan has [already said it](../../../docs/next/1-recipes.md#choose-a-place-an-answer-or-a-view), and nothing here disagrees.

**What would change my mind.** For options that hold more than text, the refusal of October stands: the scouts met no real list that needed them. The [BelType studio's extension list](../../../decisions.md#the-listbox) remains the likeliest.

**Read next:** [Which of these?](../recipes/which-of-these.md) It is the part about answers in [choose, switch or press](../../../docs/next/1-recipes.md#choose-switch-or-press).

## What happens to the answers I did not touch?

Every group of choices contains a second question that nobody asks aloud: what becomes of the others? Here the native controls differ most from what they look like.

A native list of several looks like a column of checkboxes and behaves like a selection in a file manager. With three of six chosen, one arrow, one typed letter or one plain click leaves a single choice. That was so in Firefox, in WebKit and in Chromium without the kit's stylesheet. With it, Chromium's customizable list keeps all three. So the same markup protects the answers in one browser and discards them in the others. `CSS.supports` does not tell them apart: WebKit says yes and still loses the choice. This is a good reason not to hang the advice on the customizable select.

| A person says | Evidence | The least that serves, and its limit | The kit today, and who owns the rest | Disposition |
| --- | --- | --- | --- | --- |
| “Autumn, spring and that one.” Several from a list | *Hypothetical* for the native list | Checkboxes, in a box that scrolls if there are many. `select multiple` loses the set to one key | [Listbox](../../../src/components/listbox.md) recommends `multiple` without this warning | Repair the document |
| “All of them.” Or none | *In use*: the testbench has two buttons, *all* and *none*. In a table, [the header's box](./working.md#which-ones-did-i-choose) | Two buttons, when the person starts from everything or nothing. A box above the others when it must also say “some”. It is four lines of script. Its mixed mark sends nothing by itself, and Reset leaves it wrong | The [table](../../../src/components/table.md) does it for its rows. Elsewhere the app does | Compose |
| “Mark these as ripe, and leave the rest as they were.” Five records that disagree | *Hypothetical* | A select or three radio buttons, the first saying “Leave as they are”. A checkbox cannot say it: a mixed box and an unticked one send exactly the same nothing, and after one press it cannot be mixed again. Text has the same trap: a note left alone and a note emptied look the same, so emptying needs a box of its own | Nothing to add. The app reads the empty answer as “do not touch” | Compose, with a recipe |
| “I changed the season. Keep the variety if you still have it.” | *In use*: practical-pig rewrites two selects and puts the old answer back | After the rewrite, set what the person last *chose* and not what the field last held, send an `input` event, and if the value does not hold, say so on an empty first option. Without it the browser takes the first option, valid and wrong, even when the old answer is still in the list | Nothing. The element cannot know that a rewrite is the same question | App, with a recipe |
| “Remind me.” Now, or when I press Save? | *Specimen*: the demo's switch stands in a form with a button | A checkbox if Save sends it. `role="switch"` if it takes effect at once. The switch claims to be on before anyone has agreed: when a refusal came a second later it went back without a word | [Choice](../../../src/components/choice.md) draws both and does not say when. The app says “not saved” beside it | Repair the document |

**The near miss.** “Select all” and “leave as they are” both draw a mixed box. In the first it sums up answers that exist elsewhere on the page. In the second it would have to *be* the answer, and it cannot be sent. One fact settles it: does the mark report, or does it reply?

**The price** of the dependent question falls on the app, and practical-pig paid it well except in one point: when the old set is gone it falls back to “everything” and does not mention it. The person sees it only by looking.

**What would change my mind.** If Firefox and WebKit adopt the behaviour Chromium has under the kit's stylesheet, `multiple` becomes a reasonable answer for a long list.

**Read next:** [Which of these?](../recipes/which-of-these.md) for the group that is rewritten or loses its set, and [All of these, and only these](../recipes/all-of-these.md) for all, none and the records that disagree.

## Would a word the list has never heard be an answer?

This question divides the field with suggestions from the select, and no other question does it as well. The number of options does not, and neither does the shape. If a new word is a real answer, a strict list rejects real fruit. If it is not, a free field accepts misspelt fruit, and the person learns of it later.

There is a third case, and the kit's own users found it. In tabularius the person types part of a file name, picks the file, and goes to it. The typed word is not an answer to anything. The list holds places.

| A person says | Evidence | The least that serves, and its limit | The kit today, and who owns the rest | Disposition |
| --- | --- | --- | --- | --- |
| “I may type a variety you have never stocked.” | *Requested*: it is the ruling behind the element | A labelled field with a `datalist`. How it filters and draws differs by engine, and accents may not match | [Combobox](../../../src/components/combobox.md). It keeps one field, one caret and one value when its script arrives mid-word. Its faults are below | Repair |
| “It must be one of yours.” | *Hypothetical* | A `select`. If people know the middle of a name and not its beginning, a field with a bare `datalist` or the kit's, and `setCustomValidity` checked on `input`. If the page cannot hold the list it cannot judge, and the server refuses | Strict mode was refused in October. The three lines are the app's | Compose, with the three lines written down. Strict mode stays refused |
| “Wait, it is still looking.” | *In use*: tabularius | The app empties the list at each letter, says that it is looking on a line of its own, and drops an answer to an older question. Tabularius does the last by counting its questions. It puts the words in a disabled option, which fails: Firefox leaves it out and the others count it as a result | With `empty` set, “No matches” shows during the wait. Without it, the list does not open when the answer comes. The waiting line is counted as a result (read, `#announce`) | Compose, with a recipe; repair the count |
| “Take me to the file I half remember.” | *In use*: tabularius | A search whose results are links: they open in a new tab, and Back finds them. The combobox is a second road, where those places already have links and people jump all day, as in tabularius. Leaving the field must go nowhere. The element sends the same `change` for a choice as the browser sends for a word that was typed and left, so the app reads `event.isTrusted` to tell them apart | Nothing says “chosen”. The document promises the platform's events and this is the cost | Compose, as tabularius does. Whether a choice deserves its own event is [for the author](../map.md#for-the-author) |
| “Wall, star.” The words themselves are the search | *In use*: practical-pig's find, a bare `datalist` | `type="search"` and Enter. Suggestions only help the spelling | The search with no matches is in [the stranger's walk](../notes/walks/stranger.md) | Native |
| “Quince, medlar, and one you do not know.” | *Requested*: the manual's tag input | A `textarea`, one to a line, which needs no script and is sent. As chips, the `textarea` stays the answer, hidden, and the chips draw its lines. A hidden input in each chip is sent too (my run), but is lost on Back, on a refusal and when the script is late | [Chips](../../../src/components/chips.md), with the faults below | Repair the document |
| “Two growers with the same name.” | *Hypothetical* | Put the difference in the words of the option. Two options with one text look identical, and choosing writes the code into the field | Nothing to add. A field holds one string | App |
| “Clear that.” The last filter goes | *In use*: the find fields of tabularius and practical-pig | Escape or select-and-delete. The platform's cross in a search field is absent in Firefox and never reached by Tab. A button beside the field is, and returns the focus to it | Nothing drawn. Escape in the combobox sends `input` and no `change`, so an app that listens to `change` keeps the old filter | Compose |

**The combobox's faults, by weight.**

- *The refreshed list.* Type “ch”, press Down to Champion, let the app add, rewrite or merely mark an option, press Enter. The form sends “ch”. This is the ordinary life of `filter="none"`, whose whole purpose is a list that changes while one types. The cause is one line: every redraw forgets the active option. Ask the element for two things. When the *app* rewrites the list, keep the active option by its value; if the value is gone, let the next Enter close the list and do nothing else, so that a key aimed at an option never sends a form. When the *person* types on, let the option go, as today. WebKit's bare datalist already lets that first Enter pass without sending anything.
- *Composition.* A person writing Japanese presses Enter to accept the characters, and the element takes it as a choice. In Chromium, with composition driven by its debugging protocol, “mo” became “Momoもも”. [The keys say that they belong to a composition](https://w3c.github.io/uievents/#events-composition-key-events) (read) and the element does not look. One condition repairs it, and the BelType studio already writes it for its own cells (read). What Safari reports on that key needs a real keyboard.
- *Nothing shows which option is current* in forced colours. It is [with the other states](./telling.md#does-the-meaning-survive-the-way-i-work), and it is the worst of them: the person presses Enter on what they cannot see.
- *Escape, once too often.* The second Escape empties the field, whatever is in it. In a dialog a person presses Escape to leave, and the variety they typed is gone while the plain field beside it keeps its words. With nothing to suggest, the first Escape does it. It was [tried in the three engines](../probes/map-escape-and-words.mjs). The Authoring Practices call this clearing [optional](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) (read), and it goes against [what telling asks of a dialog](./telling.md#can-it-be-taken-back). Whether to give it up is [for the author](../map.md#for-the-author).

**One choice, told twice.** After a choice made from typed letters, leaving the field sends `change` again in Chromium and Firefox. I had this among the faults. An app that takes the value and then empties the field hears it once, in every engine (my run), and the two uses that suffer, a chip and a command, empty it anyway. Where the word stays, the second event repeats the same word. So it is a sentence in the manual beside the tag input: take the value, then empty the field.

**The chips' faults.** The document's remove button has no `type`, so inside a form it does nothing. It is one case of [the buttons that are dead in a form](./working.md#did-it-take-and-am-i-still-on-the-button), and the repair is there. Second, no example says where the focus goes when the last chip leaves; the field beside the list is the answer. Third, the demo moves it nowhere.

**The near miss.** Finding a file, filtering a list and entering a variety can share one drawing. Ask what Enter commits the person to: a journey, a view, or a word in a form. The Authoring Practices allow for the first, a [default action on the value](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) (read).

**What would change my mind.** On the departure: a second tool that needs it. One app has found a way through, by a property meant for something else. I would write the recipe now and let the author rule on whether a choice deserves an event of its own.

**Read next:** [I may type one you have never stocked](../recipes/one-you-never-stocked.md). It takes in the departure and the several words, because what separates them is what Enter commits the person to.

## Must the figure be exact?

A slider is for a figure whose exact value [does not matter](https://html.spec.whatwg.org/multipage/input.html#range-state-(type=range)) (read). It can never be left unanswered. It moves an impossible value into range without telling anyone. Those are virtues when a person is cutting a building at about the height of the windows, and vices on an invoice.

For an exact figure the choice is between a number field and a text field, and the scouts' finding is uncomfortable. The comma decides it. An Italian writes one and a half as “1,5”.

| Typed in a number field | Chromium | Firefox, page in English | Firefox, page in Italian | WebKit, on an Italian Mac |
| --- | --- | --- | --- | --- |
| 1,5 | **15**, valid | refused | 1.5 | 1.5 |
| 1.234,5 | **1.2345** | refused | refused | **1.2345** |
| 2 kg | 2 | refused | refused | 2 |

With room for 20 kg, Chromium accepts 15 and sends it (my run). The notebook escapes only because its pantry has room for 8. HTML [encourages](https://html.spec.whatwg.org/multipage/input.html#input-impl-notes) browsers to follow the page's language or the person's (read). Only Firefox was seen to follow the page's. Neither the page's language nor an Italian context changed Chromium. [Installed Chrome 159 set to Italian](../recipes/one-and-a-half.md#the-proof) reads 1,5 as 1.5, and still turns 1.234,5 into 1.2345 and 2.000 into 2. WebKit reads 1,5 as 1.5 in an Italian system and as 15 in an English one. So the advice stands, whatever Safari does.

| A person says | Evidence | The least that serves, and its limit | The kit today, and who owns the rest | Disposition |
| --- | --- | --- | --- | --- |
| “One and a half kilos.” A measure, typed | *In use*: practical-pig's lengths and the BelType studio's are text; practical-pig's tolerance and the notebook's weight are number fields | Text with `inputmode="decimal"` and `pattern="[0-9]+([.,][0-9]{1,2})?"`. Two decimals at most, so that “1.234” is refused instead of guessed. Without a script the browser keeps “1,5” and refuses “1.234,5” and “2 kg”, in the three engines (my run). It fails only at the bounds: 25 passes where the limit is 20 | [Field](../../../src/components/field.md). The kit's own specimens disagree: text in the properties, number in the demo. The server, or one line in the app, reads the comma as a point | Native, and a script for the bounds only |
| “Ten runs.” A count | *In use*: the testbench | `type="number"` with `min` and a `max` below a thousand, since 2.000 reads as 2. The arrows and the refusal are free. In Chromium the wheel changes the field that has the focus | Field | Native |
| “About there.” | *In use*: the height of the cut in practical-pig | `type="range"` with the figure and its unit in an `output` | [Slider](../../../src/components/slider.md). Its unfilled track stands. In WebKit, right to left, the track turns round and the arrows do not | Native |
| “In millimetres.” | *In use*: “Tolerance, mm” in practical-pig | The unit in the label: then it is in the name. Loose text after the field is in neither the name nor the description | Properties puts a unit after the field, for the eye. The app decides whether changing kg to g converts the figure | Native, one sentence in the document |
| “Two hundred to four hundred.” | *Hypothetical*: no specimen was found | Two fields and [one check on the form](#who-says-no-and-do-the-words-stay). Do not bind each to the other with `min` and `max`: `min` also moves the steps, so From 225 makes a correct To of 400 invalid | Two thumbs are not built | Defer, as before |
| “One more.” | *Hypothetical* for a field. Practical-pig steps its cut by ten with a key | The field's own arrows, about 16 by 10 px, are not in the Tab order. Two buttons that call `stepUp()` are bigger; the field then sends no event, so the app says the new figure | Nothing | Compose |

**The near miss.** A count and a measure are both numbers. The fact that separates them is whether a decimal mark can occur. HTML's own test is close to this one: [would arrows make sense](https://html.spec.whatwg.org/multipage/input.html#when-number-is-not-appropriate)? (read).

**The price** of the text field is small and real. Someone must read the comma, on the server or in the app, and must check the bounds. A field that takes thousands has a worse problem, since “1.234” is honestly ambiguous. Take digits only there, and show the person the figure as it was understood.

**What would change my mind.** Browsers that refused “1.234,5” and “2.000”, or read them rightly.

**Two fields settle the range.** They lack only the picture of the span. A two-thumb slider owes two stops, moving bounds and a spoken value for each, and the Practices [warn about touch screen readers](https://www.w3.org/WAI/ARIA/apg/patterns/slider-multithumb/) (read). Without a use, that is a great deal to owe.

**Read next:** [One and a half, the way I write it](../recipes/one-and-a-half.md).

## Do I hold the date, or am I looking for it?

Someone copying the date from a crate already has it. They want to type. Someone choosing a Saturday does not have it yet, and finds it by its neighbours. The date field serves the first. A month serves the second, if it shows what they are choosing between.

Which is where the calendar falls short of its own description. Its document says that it is for a month “to look at and to choose from”. There is nothing on it to look at but the weekdays. “Which Saturday is free?” cannot be answered there: *free* is not on the page. Its real job is narrower: to choose a day by its place in the week, within bounds. None of the author's tools I searched places one on a page.

| A person says | Evidence | The least that serves, and its limit | The kit today, and who owns the rest | Disposition |
| --- | --- | --- | --- | --- |
| “Picked on the 12th of November.” | *Requested*: the notebook's plan asks for the native field | `type="date"`, always with a `min`. Chromium passes through the years 2, 20 and 202 as one types, sends `change` at each, and without `min` submits the year 20. An app that saves on `change` saves the year 2 | [Field](../../../src/components/field.md) draws it | Native, with a warning |
| “Which Saturday is free?” | *Hypothetical* | A group of radio buttons, a Saturday each with its word, the taken ones `disabled`. It shows the answer and takes it, on paper and without script | The [calendar](../../../src/components/calendar.md) cannot carry a word on a day | Compose; defer a marked day |
| “A Thursday, about three weeks from now.” | *Requested*: the ruling of November | The date field's own picker, whose language and first weekday are the browser's | The calendar, or the two composed. It adds the page's language and week. The manual describes the composition and no page shows it | Compose, and show one. The repairs below wait until somebody uses it |
| “From the 3rd to the 9th.” | *Hypothetical* | Two date fields and [one check on the form](#who-says-no-and-do-the-words-stay). A drawn span adds the number of nights, which a sentence can say | A range is not built | Defer, as before |
| “Tuesday at three.” For someone in another country | *Hypothetical* | `datetime-local`, and the name of the place in the label. It [holds no time zone](https://html.spec.whatwg.org/multipage/input.html#local-date-and-time-state-(type=datetime-local)) (read), and accepts an hour that the clocks skipped | Nothing. The app owns whose clock it is | Native |
| “November.” Just the month | *Hypothetical* | A `select` for the month and a field for the year. `type="month"` and `type="week"` are plain text in Firefox and WebKit | Nothing | Native |
| “Forty minutes, twelve gone.” | *Hypothetical*: the recipe's “about forty minutes” is prose | Read: words, in a `time` if a program will want them. Ask: a count with its unit in the label. `type=time` calls forty minutes “12:40 AM”. No markup says *about*; the word does | Nothing to add | Native |

**The calendar's faults.** After an arrow the focus moves and the Tab stop does not, so Tab and Shift+Tab return to the older day, against its document. Pressing *Next month* carries the focus off the button into the days, so a second press chooses a day instead of a third month. A day out of bounds still sends `--select`: the element ignores it, and an app that listens must know to. The heading that should announce the month is replaced at each drawing; whether it is ever heard is unknown. All four are small. I would keep the element, and repair them when it is open or when a tool first places one.

**Before the script.** The essay suggests that the calendar begin as a date field. I would decline. The field already has a picker, and a person who types a date there loses it when the element draws. But the empty box is not a law. **Whatever the author writes inside the element is shown until the element replaces it** (my run). So the letter can be there today, with no change to the code: “We pick on Saturdays until the 21st of December.” The document, which says there is nothing to see, should say this instead.

**The near miss.** An appointment looks like a date with an hour. It is a promise between two clocks, and a grid of hours is a different tool with a keyboard of its own. It is outside this kit until somebody needs it.

**What would change my mind.** One real page where a day must carry a word. Then the marked day is the calendar's true purpose, and everything else about it should be thought through again from there.

**Read next:** [The day I know, or the day I am looking for](../recipes/the-day.md).

## What can the browser answer for me?

The best answer is one that nobody has to give. The browser knows the person's address, the phone knows the code that has just arrived, the disk has the file. For this the author mostly has to name things properly and then stay out of the way.

| A person says | Evidence | The least that serves, and its limit | The kit today, and who owns the rest | Disposition |
| --- | --- | --- | --- | --- |
| “You know my address.” | *Hypothetical* in these tools | The right `type`, and `autocomplete` with its [exact word](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#autofill) (read) | The kit draws no autofilled state. No one could make a browser fill in a test. The combobox replaces the author's `autocomplete` with `off`, so do not put a personal detail in one | Native; repair the combobox's document |
| “Open this file.” | *In use*, five times: practical-pig and the FigCraft panel hide the field behind a button of their own; the three document viewers hide it inside a label | A button with the app's words, which opens a file field that is `hidden`, and an `output` beside it for the name chosen. The button keeps the focus (my run). Without a script, the field itself in its label | Not drawn. Practical-pig says so in its source: “insufferable has no file input” | Compose, with an example in `field.md`. Defer the drawing |
| “Did I type it right?” A password | *In use*: the document viewers ask for a password, without a way to see it | A button that switches the `type`. Keep its name and use `aria-pressed`, or change the name and do without. In Chromium, a button that refuses focus sends the caret to the start | Field and button. The app switches it back before sending | Compose |
| “The code from the message.” | *Hypothetical* | One field: `autocomplete="one-time-code"`, `inputmode="numeric"`. Never six | Field | Native |
| “This blue.” | *In use*: a colour in the BelType studio's amendments, and in the studio benchmark | `type="color"`. It cannot be empty: no colour reads as black, as [the editor's walk](../notes/walks/document.md) found | Not drawn. The app keeps “none” somewhere else: in the BelType studio a control nobody touched writes nothing | Native; the distinction belongs to editing |
| “I have more to say.” | *In use*: a comment in practical-pig; the notebook's note | `textarea` with `field-sizing: content` and a width of its own. `maxlength` cuts a paste without a word, and a cut password then passes | Field | Native |

**The file field should stay undrawn.** I first asked the kit to dress it, because five tools had hidden it. What they were after is in their labels: “Open PDF”, “Open a Word document”, “Open an IDS”. A stylesheet can dress the native [button](https://developer.mozilla.org/en-US/docs/Web/CSS/::file-selector-button) and cannot change its words, which stay the browser's, in the browser's language. A drawn field would have been hidden again.

Three of the five pay a price. The viewers for documents, PDFs and spreadsheets put the field inside a label and set it to `display: none`. The label answers the mouse. Tab passes over it in all three engines (my run, on the same markup), so *Open a Word document* cannot be pressed from the keyboard. A real button does not have this fault. It is a repair for those three repositories.

An app that also accepts a dropped file still needs its own area, with the button as the way in for everyone else.

**What would change my mind.** A tool that shows the native control as it is.

**Read next:** no recipe. The rows give the native answer whole. The file goes to the field's plan as an example, and the rest is a paragraph of the manual.

## Where this family stops

A failed save, waiting and sending twice are in [telling](./telling.md). Rows chosen in a table, and “all of them” when some are filtered away, are with the records. Omitted, inherited and empty are three answers to a question about a declaration, and belong to editing.

## What nobody could find out

| Unknown | What would settle it |
| --- | --- |
| What installed Safari does with “1,5”, “2.000” and a date typed by hand | The author's own Safari, and one page. Chrome is [answered](#must-the-figure-be-exact) |
| Whether installed Firefox and Safari show the browser's message, and for how long | The same |
| What is said when a form is refused, a switch goes back, the calendar turns its page, an `output` is redrawn | VoiceOver, and NVDA on Windows |
| What Enter reports when it ends a composition in Safari | A Japanese keyboard and an installed Safari |
| What an autofilled field looks like in the kit, in both schemes, and refused | A saved address in each installed browser |
| How a date is typed in WebKit: under Playwright the field stayed empty | Safari on a Mac and on a phone |
| Which keyboards a phone brings up | A phone |
| Whether the slider, 16 px tall and restyled, is excused from [the smallest target](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) | A ruling |

## Where the readers disagree

Most disagreements are settled, or left open, in the groups above: number or text for a measure, a list that must be obeyed, the month before its script. Four remain.

- **Is the browser's refusal enough?** Two walks finished their task with it. The scout who watched the page afterwards found no reason left on it. They asked at different moments, and both saw rightly. The words should stay.
- **Can assistive technology reach the bubble?** One reader found nothing in the accessibility tree and another found an alert. I ran it again. Playwright's tree is computed from the document, which never holds the words. Chromium's own tree holds the alert while the bubble lasts. Whether it is spoken is unknown.
- **Does the listbox's document mislead?** A scout says that it is wrong about the arrows in Chromium. Its section on the keyboard does describe them; its section on what it sends does not. What it omits altogether is the graver half: elsewhere one arrow discards the set.
- **Does the combobox speak as an input does?** The ruling says so. Tabularius had to look behind the event to learn whether anything was chosen. That is the first counterexample from a tool, and the author's to rule on.
