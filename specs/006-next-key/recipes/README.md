# Which recipe do I need?

> This is the study, kept as it was. The recipes to copy from are in [docs/recipes](../../../docs/recipes/README.md).

Begin with what the person says. Each recipe opens with the one fact that decides, shows a small document that works, and says what breaks it. *Short* means that the native answer is nearly the whole story.

## Is it here, or must I go there?

| A person says | Recipe | Choose it, and not its near miss |
| --- | --- | --- |
| “Look at the pantry.” | [A place, an answer or a view](./place-answer-or-view.md) | Somebody who opens the address afresh must see the same thing: a link, though it may look like a tab |
| “I only want the Spanish one.” | [Show me all of it, or let me open the part I want](./all-or-one-part.md) | It is one document, and the question is whether to fold it. A link reaches into a closed fold, and not into a tab's panel |
| “Let me see this one while I go on with the list.” | [Keep this beside me, then put it away](./keep-this-beside-me.md) | The person needs the page while using the panel. If they set something and leave, a drawer may cover it |
| “What sits next to it? Don't move me.” | [Let me look around before I choose](./look-before-choosing.md) · *short* | Arriving at a line costs something. If it costs nothing, the choice may follow the arrows, as in tabs |

## What may I answer?

| A person says | Recipe | Choose it, and not its near miss |
| --- | --- | --- |
| “Bake it or stew it?” | [Which of these?](./which-of-these.md) · *short* | The answers are yours to list. If a word you have never heard is also an answer, take the next one |
| “Medlar.” | [I may type one you have never stocked](./one-you-never-stocked.md) | The person writes, and the list only helps. Also for several words, for a file half remembered, and for a list that comes late |
| “1,5” | [One and a half, the way I write it](./one-and-a-half.md) · *short* | A comma can turn up in the figure. If it cannot, and the count is small, a number field serves |
| “The 12th.” “Which Saturday is free?” | [The day I know, or the day I am looking for](./the-day.md) · *short* | She holds the date and types it, or has only a condition and needs to read the days |
| “It is bold, and I never said so.” | [Is this written here, and may I change it?](./whose-value.md) | The value may be someone else's, or need not be said at all. An empty answer is not an absent one |
| “It will not go. Why?” | [It said no. Let me see why, and fix it](./refused-and-corrected.md) | The answer is wrong. If the press got no answer at all, see *I pressed it* |

## What can I do to these?

| A person says | Recipe | Choose it, and not its near miss |
| --- | --- | --- |
| “All of these. Delete.” | [All of these, and only these](./all-of-these.md) | It settles which records an act takes. How the keys move among them is the next one |
| “Tick, tick, open that one.” | [Read it, work down it, or write in it](./read-work-or-write.md) | It settles who owns the arrow keys: the page, the table or the field |
| “Can I copy it? Can I delete it?” | [What else can I do with this?](./what-else.md) | Commands behind a button make a menu. Places behind a button remain a list of links |

## Did it work?

| A person says | Recipe | Choose it, and not its near miss |
| --- | --- | --- |
| “I pressed it. Are there two now?” | [I pressed it. Did it take?](./did-it-take.md) | From the press to the answer: once or twice, refused or not known |
| “I asked for Bruno and got Ada.” “Why is there nothing here?” | [Is this what I asked for?](./what-i-asked-for.md) · *short* | A list was asked for, and nothing was changed. None, not loaded and out of date are three sentences |
| “Did it save?” “Since when is it nine euros?” | [Tell me what happened, for as long as it matters](./tell-me-what-happened.md) | The answer has come, and the question is where the words live and when they go |
| “How many may I still put in?” | [Explain this while I keep typing](./explain-while-i-type.md) · *short* | The words were true before anything happened. News belongs to the one above |

## Can I get back?

| A person says | Recipe | Choose it, and not its near miss |
| --- | --- | --- |
| “Yes, that one. Now the next.” | [Put me back where I was](./put-me-back.md) | The *place* went: a row, a question, a message. It is about the focus |
| “No, not the jelly.” | [Take it away, and let me have it back](./let-me-have-it-back.md) | The *thing* went. It is about who still holds it, and whether to ask first |

## What several of them share

Each fact is written here once. Some have a better home inside a recipe, and [the last table](#facts-that-live-in-one-recipe) leads there.

### What was observed, and in what

*Observed* means Playwright's Chromium 153, Firefox 155 and WebKit 26.6 on macOS, in all three alike unless the sentence says otherwise. None is the browser a person has installed. Nobody has listened to a screen reader. *Read* means a standard, a source or a published page. *Reasoned* means neither.

One habit of the test changes results. Playwright switches off the store in which browsers keep the last page alive. So “after Back” in a recipe means a page built again, which is the harder case.

### Enter in a form

Enter in a one-line field, on a checkbox or on a radio button presses the form's [first submit button](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#implicit-submission), wherever the person was looking. **Put the harmless one first.** A Delete in a row above Save is the first one.

With no submit button at all, a form with a single text field is still sent.

### A button says what it is

A `<button>` without a `type` sends its form. If it also has a `command` or a `commandfor`, inside a form it does [neither thing](https://html.spec.whatwg.org/multipage/form-elements.html#the-button-element), and no error says so. With `popovertarget` it sends the form and opens nothing. **Every button that does not send says `type="button"`.** The toolbar, the tabs and the table write it once their script is there; a chip's button has only what the page gives it.

### A form inside a form

HTML drops the inner one, and its button then sends the outer form. Put the small forms and the dialogs outside, and tie each button or field to its own with `form="its-id"`.

### Hidden, held, disabled

| | Sent with the form | Keeps the focus | Watch for |
| --- | --- | --- | --- |
| `hidden` | yes | no | If it is required and empty, the form stops and shows nothing |
| `readonly` | yes | yes | Only for what is typed. A `select`, a box and a colour ignore it |
| `disabled` | no | no | The arrows and Tab pass over it |
| `aria-disabled="true"` | yes | yes | It stops nothing. The handler must refuse. On a radio button the arrows choose it and the form sends it |

So a button a person must find carries `aria-disabled` and its reason in view; a taken day among radio buttons is `disabled`.

### What a script changes in silence

- **A value written by a script sends no `input` and no `change`.** Whoever judges, counts or saves by those events must be told: dispatch the event after the write.
- **Reset sends its event before the values change**, and no `input`. It empties an `output` that a script filled. It leaves behind mixed boxes and whatever a script wrote on the field. Count again in a `setTimeout`.
- **The browser's undo does not survive** a script's write or a reset. [What the page owes then](./let-me-have-it-back.md#undo-belongs-to-whoever-wrote-last).

### Back

When Chromium builds a page again it puts typed answers and ticks back late, after the page's scripts have run. So a script that counts or draws from the fields does it again at `pageshow`. A field a script fills for itself, or a key the server wrote, has `autocomplete="off"`; a person's answer does not.

### Writing the address

| | A step for Back | The page |
| --- | --- | --- |
| `location.hash = …` | one each time | scrolls to a passage of that name |
| `location.replace('#…')` | none | the same |
| `history.replaceState()` | none | does nothing, and sends no event. WebKit throws after a hundred in ten seconds |

An address has one place after the `#`. So one thing on a page can use it: a strip that remembers its tab, a script that follows links into panels, or the state of the app. A plain skip link overwrites it too.

### Copying the code

- **`/node_modules/insufferable/dist/`** stands for wherever your site serves the package. Keep the first slash, or a page further down looks elsewhere.
- **Two recipes on one page** may share an `id`, and `batch` is the usual one. Change it in one of them, wherever it is used.
- **Take off, Remove and Delete** are one act in three recipes. In one app use one pair of words: Remove and Restore, as in the addresses.
- **The braces round a script** keep its names from meeting another's.
- **`onCommit`** tells a choice from a word that was only typed and left. It is printed in [one you have never stocked](./one-you-never-stocked.md#several-words) and in [what else](./what-else.md#the-faster-roads). A change to one belongs in both.
- **The server checks everything again.** A script and an attribute help the person. They protect nothing.

### Facts that live in one recipe

| Fact | Home |
| --- | --- |
| Safari does not focus a button that is clicked | [Put me back](./put-me-back.md#the-button-that-safari-does-not-focus): two cures, of which one is enough |
| A held key is a string of presses | [Take it away](./let-me-have-it-back.md#which-place-has-the-focus), for where the focus may land. [Put me back](./put-me-back.md#which-place) ignores the repeats |
| A popover opens in the middle of the window unless placed | [Explain this](./explain-while-i-type.md#the-page) |
| The page can refuse Escape only so often | [Take it away](./let-me-have-it-back.md#when-closing-itself-must-ask) |
| Two answers that must agree | [It said no](./refused-and-corrected.md#the-document) |
| What a tab in the address can and cannot promise | [A place](./place-answer-or-view.md#with-the-kit-tabs-and-an-address-that-remembers) |

## The voice of a refusal

When the person's own press was refused, or its fate is not known, the words interrupt, with `role="alert"` ([ruled](../../../decisions.md#the-next-key-fifteen-rulings) on 27 December). Every other answer is a `status` and waits its turn. [Tell me what happened](./tell-me-what-happened.md) adds a new alert; [Did it take?](./did-it-take.md) and [Put me back](./put-me-back.md) turn the line they have into one. The words stay in view in all three.

## From the map to the recipes

Every group of [the map](../map.md), and the rows that go somewhere else.

### Reading

| The question | Recipe | Rows that differ |
| --- | --- | --- |
| [Does it survive a narrow screen and a sheet of paper?](../map/reading.md#does-it-survive-a-narrow-screen-and-a-sheet-of-paper) | None. The kit's stylesheet has two rules for it, and the rest is the page's choice | A closed fold on paper is in [Show me all of it](./all-or-one-part.md) |
| [Does anyone need more than one of these?](../map/reading.md#does-anyone-need-more-than-one-of-these) | [Show me all of it](./all-or-one-part.md) | “Show me the next picture”: none, a carousel is deferred |
| [Should someone else see this from the address?](../map/reading.md#should-someone-else-see-this-from-the-address) | [A place, an answer or a view](./place-answer-or-view.md) | “How many are left?”: the count in [All of these](./all-of-these.md) |
| [How do I get back?](../map/reading.md#how-do-i-get-back) | None. A link there and a link back are the whole answer | The keyboard after Back is in [A place](./place-answer-or-view.md#back-and-the-keyboard); the skip link in [Keep this beside me](./keep-this-beside-me.md#from-pane-to-pane) |
| [Where am I among these?](../map/reading.md#where-am-i-among-these) | [A place, an answer or a view](./place-answer-or-view.md#where-am-i-and-is-there-more) | “Next recipe, please”: none, two links with the words in them |
| [Is there a second thing to do with each one?](../map/reading.md#is-there-a-second-thing-to-do-with-each-one) | None. It is one paragraph about which part of a card is the link | |
| [Why is there nothing here?](../map/reading.md#why-is-there-nothing-here) | [Is this what I asked for?](./what-i-asked-for.md) | “They may not see it” is the server's sentence |

### Answers

| The question | Recipe | Rows that differ |
| --- | --- | --- |
| [Is this a question at all?](../map/answers.md#is-this-a-question-at-all) | [Is this written here?](./whose-value.md) | “What do the ticked ones weigh?” and “How full is the pantry?”: none, `output` and `meter` answer. “How far has it got?”: [Did it take?](./did-it-take.md#the-words-for-each-state) |
| [Who says no, and do the words stay?](../map/answers.md#who-says-no-and-do-the-words-stay) | [It said no](./refused-and-corrected.md) | “Put it back as it was”: [Take it away](./let-me-have-it-back.md#undo-belongs-to-whoever-wrote-last) |
| [Do I compare the answers, or reach one I know?](../map/answers.md#do-i-compare-the-answers-or-reach-one-i-know) | [Which of these?](./which-of-these.md) | |
| [What happens to the answers I did not touch?](../map/answers.md#what-happens-to-the-answers-i-did-not-touch) | [Which of these?](./which-of-these.md#the-answers-not-touched) | “All of them” and “Mark these as ripe”: [All of these](./all-of-these.md) |
| [Would a word the list has never heard be an answer?](../map/answers.md#would-a-word-the-list-has-never-heard-be-an-answer) | [One you have never stocked](./one-you-never-stocked.md) | “Wall, star”: the search in [A place](./place-answer-or-view.md#the-document). “Two growers with the same name”: none, only the app can write the difference. “Clear that”: none, a button beside the field |
| [Must the figure be exact?](../map/answers.md#must-the-figure-be-exact) | [One and a half](./one-and-a-half.md) | “One more”: none until a tool has it in a field |
| [Do I hold the date, or am I looking for it?](../map/answers.md#do-i-hold-the-date-or-am-i-looking-for-it) | [The day](./the-day.md) | “From the 3rd to the 9th”: the two dates in [It said no](./refused-and-corrected.md#the-document). “Tuesday at three”, “November” and “Forty minutes”: none, the row is the answer |
| [What can the browser answer for me?](../map/answers.md#what-can-the-browser-answer-for-me) | None. Each row is a native field, named properly. The button for a file goes to the field's document | |

### Working

| The question | Recipe | Rows that differ |
| --- | --- | --- |
| [Which ones did I choose?](../map/working.md#which-ones-did-i-choose) | [All of these](./all-of-these.md) | “Is this still in order of weight?” and “What is this table?”: [Read it, work down it](./read-work-or-write.md#read-it). “I was about to tick 42”: [Put me back](./put-me-back.md#a-list-drawn-again). “Give me these as a file”: none, a submit button |
| [Am I reading this, working it, or writing in it?](../map/working.md#am-i-reading-this-working-it-or-writing-in-it) | [Read it, work down it, or write in it](./read-work-or-write.md) | “What sits beside it?”: [Let me look around](./look-before-choosing.md). “Open Orchard” and “Five thousand”: none, deferred |
| [Did it take, and am I still on the button?](../map/working.md#did-it-take-and-am-i-still-on-the-button) | [Did it take?](./did-it-take.md) | “Undo, undo, undo”: [Put me back](./put-me-back.md#in-a-line-each) |
| [How else can I get at it?](../map/working.md#how-else-can-i-get-at-it) | [What else can I do with this?](./what-else.md) | “There are too many buttons to fit” and “Bold, italic, and the size”: none, the toolbar does both as built |
| [What is left when the place goes?](../map/working.md#what-is-left-when-the-place-goes) | [Keep this beside me](./keep-this-beside-me.md) | “I pressed Space to choose”: [Let me look around](./look-before-choosing.md#when-it-must-be-a-tree). “Two letters open at once”: none, two browser tabs |
| [Who can take it back?](../map/working.md#who-can-take-it-back) | [Take it away](./let-me-have-it-back.md) | “Make these words bold” and “What did she change in it?”: none, they need an editor |
| [Is it written here, or does it come from elsewhere?](../map/working.md#is-it-written-here-or-does-it-come-from-elsewhere) | [Is this written here?](./whose-value.md) | |

### Telling

| The question | Recipe | Rows that differ |
| --- | --- | --- |
| [Can I go on without these words?](../map/telling.md#can-i-go-on-without-these-words) | [Explain this](./explain-while-i-type.md) | “Let me see this one”: [Keep this beside me](./keep-this-beside-me.md) |
| [Can it be taken back?](../map/telling.md#can-it-be-taken-back) | [Take it away](./let-me-have-it-back.md) | “A step at a time”: none, one long page or three pages |
| [Where am I when it is over?](../map/telling.md#where-am-i-when-it-is-over) | [Put me back](./put-me-back.md) | |
| [What do I lose if I never see this?](../map/telling.md#what-do-i-lose-if-i-never-see-this) | [Tell me what happened](./tell-me-what-happened.md) | “Someone changed the amount” goes on in [Take it away](./let-me-have-it-back.md#the-document) |
| [Is it still going, and what can I do if it is not?](../map/telling.md#is-it-still-going-and-what-can-i-do-if-it-is-not) | [Did it take?](./did-it-take.md) | “I changed the question”: [Is this what I asked for?](./what-i-asked-for.md) |
| [Does the meaning survive the way I work?](../map/telling.md#does-the-meaning-survive-the-way-i-work) | None. These are faults of the kit, and go to the elements | Dragging: [Keep this beside me](./keep-this-beside-me.md#width-without-a-drag) |
| [What must I be told, to write the page?](../map/telling.md#what-must-i-be-told-to-write-the-page) | None. Each is an example owed by a document or a repair of the build | “Show the shortcut”: [What else](./what-else.md#the-faster-roads). A name in another script: the last of [what breaks it](./did-it-take.md#what-breaks-it) |
