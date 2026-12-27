# What the next key means

*On a design system for people who like to read the source.*

In the [studio](../../dev/studio.html) there is a paragraph called Paola Esempio. To its left the tree says what sort of thing it is. To its right, on the same line, is the selector `.name`. It is a useful little portrait of the ambition of this project. A person working on a document can go looking for a paragraph, recognise it by its words, and discover how the author singled it out for the stylesheet. All three are reasonable ways of finding the same thing.

Suppose I mean to change the paragraph after it. I put the focus in the tree and press Down. Has the caret in my document moved?

That was settled in [October](../../decisions.md#the-tree). Choosing a node can move a caret. Looking for the node must therefore be possible without choosing each of the nodes on the way. Down moves focus. Enter chooses. That distinction is important enough to cost us two marks on the same row, a selection which survives a visit to another pane, a keyboard, and a rather careful account of which text in the row counts for type-ahead. Type the first letter of a paragraph's name and it would be exasperating to have the search start at the word “Paragraph”.

A person can learn quite a lot about insufferable by asking what happened to that caret. Almost none of it can be learned by inspecting a picture of the tree.

## The second question to put to the letter

[The page that is already finished](../essays/the-page-that-is-already-finished.md) found a good first question in Jason Knight's work. Write the letter you could have sent in place of the screen. It uncovers an astonishing amount of HTML. Even the chronology of a print log falls out of the telling. One event followed another. Keep the order, the times and what happened. A reader who wants to know why the printer stopped can read back.

The next question I would put to the writer is **what may I do next, and what have I committed myself to by doing it?**

In the notebook, arrows along the tabs can show me the recipe at once. I lose nothing by seeing it. In the studio the same experiment performed in the tree could lose my place. In a field with suggestions I may wish to read the third suggestion while keeping what I typed. In the pantry I may cross a dozen rows without adding a single kilogram to the pan. In each case there is a plausible design with a bright blue rectangle that moves down one place. The meaning of the rectangle would have to be established afresh each time.

People already know much of the answer. They expect to be able to leave a field with Tab, edit its text with the familiar keys of their system, dismiss a menu, return from a question to the work it interrupted, and find their choice still there when they return. Some of these habits were learned in another application thirty years ago. A library of our size could spend the rest of its life rediscovering them badly.

This is why the [Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/) belongs so close to the beginning of the work. It records much of the agreement between strangers that makes an unfamiliar tool usable. It also exposes choices. The [tabs pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/) asks how long it takes to bring a panel forward. A delay on every arrow makes the whole strip expensive to cross. The answer depends on where the contents come from. A drawing of tabs will never tell us.

A recipe ought to preserve the reason for such a choice. “Automatic activation” fits in a catalogue. “I can move across these four panels as quickly as I can read their names because all four are here already” tells the next engineer when to decline it.

## What semantic editing asks of the editor

There are two authors in the studio. One writes the application. The other, sitting in front of it, writes a document. I take the kinship between their tools to be deliberate. Both should be able to change a fact near the place where it is expressed and to discover the consequences by reading outwards.

Consider a property in the inspector. Its name is a label. Its value has an editor. The unit may have an editor of its own. There is a question prior to both editors, easy to miss in a mock-up. Shall this declaration be written at all? A declaration with the value zero and an absent declaration can yield very different pages. The [mark in the row](../../decisions.md#the-rows) is a real checkbox. That is a considerable piece of design. A dot in a drawing has become an answer to a question about the document.

This gives us a practical way to review semantic editing. Make a change, look at the document it would produce, undo the change, and ask which distinction had to survive the round trip. Omitted and empty. Default and explicitly set to the default. Inherited and specified here. Provisional text and an accepted suggestion. A value the user entered and a formatted value one might print. If the distinction matters to the document, the editor has to let the person express it and recognise it again. The app knows what to write and how to undo it. The kit can give the app controls that leave the distinction intact.

It would be easy to ruin that property row in the name of semantics. Replace each `div.property` with a `section`, invent a heading for each one and give the heading to the section as its name. Now try to find the inspector in a list of landmarks. Or wrap the entire row in a label and ask whether clicking the unit should declare the property. There is already a `fieldset` with a `legend`. The neutral row has an exact job. It lends the same columns to several independent controls and gives a conflict between two edits somewhere to appear.

The objection to an anonymous `div` is strongest when one cannot tell which of six such boxes to edit. It is answered first by removing a box, then by looking for the appropriate element, then by recognising an honest group. Sometimes a relationship is an adequate name. Sometimes a word such as `property` is worth putting in the source. It allows a colleague to ask where the property ends. I would much sooner explain the subgrid than defend forty gratuitous landmarks.

## The subject of a selector

There is a nice mistake in the history of the [property stylesheet](../../src/components/properties.css). When a row had no unit, the value could have the unit's column. The tempting way to recognise that value was to ask whether a reset button followed it. In a row *with* a unit the unit satisfied that condition. The [Ultramarine account](../../decisions.md#ultramarine) records the correction. Begin at the label, find the value beside it, then ask what follows the value.

There is architectural information in that selector. It says that a unit is optional, a reset has a position, and the control whose value we are editing is the one the name introduces. A utility on the field telling it how many columns to span would require every author of a row to perform the inference again. The next time the inspector gained a column every one of those authors would have to reconsider it.

There is a price. Insert an explanation between the name and the value. The `for` and `id` can still agree perfectly, yet the selector loses its subject. We have made adjacency part of the interface. That can be an excellent bargain if a person copying the example can discover it. The test of a clever selector is to describe, in the vocabulary of the document, one change it should survive and one change which would make its premise false. Then make both changes.

The same applies to the absence of a selector. Read the [ordinary button's scope](../../src/components/button.css). It ends at a strip of tabs, a menu, a sortable heading and the calendar's day cells. A decision about which headings advertise sorting can change the padding on a button. Whoever edits the table has to know that. A list of CSS dependencies gathered by searching for the string “table” would miss it.

This is one reason to write recipes together before sending people off to improve components separately. The public interface of a light DOM library includes the relationships on which the stylesheet relies. A type checker will let us break all of them.

## The table which acquired another checkbox

The [Quince study](../../specs/005-quince-notebook/plan.md#evidence-from-the-study-session) records an especially good experiment. Put a second checkbox in a later cell of a stock row. Press Select all.

Imagine the second box means “Discard at the end of the week”. The result of that experiment has moved well beyond poor styling.

In this revision [the element](../../src/components/table.ts) collects enabled checkboxes in the body. The [token spelling for the tint](../../tokens/table.tokens.json) and [the rule for the bar](../../src/components/table.css) look in the first cell. Each piece makes sense on the specimen that suggested it. Together they describe two different collections of fruit. A disabled box can also be checked. It might deserve a mark while being outside the set the bulk operation can change. Even the attractive remedy “use the same selector everywhere” would need thought.

The missing sentence is about membership. Which box, if any, speaks for this row of *this table*? From that answer follow several different operations. Show the choice. Count the choices that can be changed. Change those choices. Listen to a change in one of them. Leave a table inside a cell alone. Tell the app what happened. A rule about membership can be stated once in English and checked in all those places, including in the output of a token compiler.

Now recall why the same table recently [acquired a grid](../../decisions.md#a-table-that-is-worked). Somebody had enough records to make Tab a poor way to travel. The rows and headers were valuable before that request and remain valuable if the module fails to load. The role arrives with the keyboard. In a cell containing a text field there is a further negotiation over who owns Left. A person correcting the third digit of a weight has a very strong claim.

This is a better account of minimalism than a ceiling on lines of script. We owe the user everything implied by the role we offered. We can often save a great deal of work by offering the right role to begin with. Once the person is editing the weight, an ingenious way of saving twenty lines at the expense of the caret is a bad trade.

## The time at which a statement is true

Source and running document are both interesting. Between them there is a period of indeterminate length during which I may already have typed something. On a fast machine it can be hard to catch. On a failed import it lasts for the whole visit.

The [combobox](../../src/components/combobox.ts) begins with a field and a datalist. The field receives my typing, has a name in a form, and can survive the arrival of the better list. This suggests a higher ambition than a screenshot of the fallback. Start typing before the element is defined. Let it arrive. Continue the word. Submit. Was there one field throughout? Was there one answer? Did the caret stay in the word? Try the same exercise with the application replacing the suggestions as the answers to two searches arrive out of order.

Here the division of labour matters. The element can keep the editable field alive and stop pointing at options that have disappeared. Only the application knows which search result is obsolete. A general store in the kit would obscure that distinction. So would a blanket promise that every application works without script. A shared document can still be read when its collaborative editor is unavailable. The application must say what further work is unavailable. It would be particularly cruel to let someone finish an afternoon's editing before disclosing that saving never arrived.

The [first tabs experiment](../../decisions.md#the-first-element-tabs) goes one step further. The app can refuse a selection. The focus gets as far as Lichen while Star stays selected. That interval, too, has a meaning. Observing only a successful click would suggest that the selected tab, the tab with focus and the panel in front were one fact. Denial discloses the architecture. Every proposal to make an element simpler should have to survive a refusal.

## What Toghen has to do with any of this

Take the thin line under an ordinary selected tab. Follow it backwards. The [stylesheet](../../src/components/tabs.css) says where a tab is and how the line is drawn. The [group for the tab](../../tokens/tabs.tokens.json) says which edge changes and names the accent. The [vocabulary](../../tokens/vocabulary.tokens.json) says how selection is recognised. The [resolver](../../tokens/insufferable.resolver.json) supplies two contexts for the colour roles. The app can choose different colours. The writer of the HTML only has to know which tab is selected.

Follow it forwards instead. Cancel a choice and the selection attribute stays where it was. The line stays too. Change the scheme while the choice is refused. The colour can change and the line still belongs to the right tab. It is a tiny example of two perfectly independent edits which can safely be made in either order. That independence is worth protecting all the way from a command to a drawing in FigCraft.

There are limits to the analogy between a token and a word in the document. The token can tell us what selected text should read against. It cannot determine whether selecting follows focus. A role called accent can travel through aliases to a thousand instances, including a ring laid against a surface its designer never imagined. The alias travels automatically. The evidence that the ring can be seen does not. A theme has obligations to the situations in which its values will be used.

Consider the decision to print the main action in ink and reserve ultramarine for selection, focus, links and pressed controls. In the pantry I can read at a glance both what I have included and what I can do with it. In the studio I can move focus away from the tree and still find my paragraph again. The table keeps its quieter selection even with focus inside it, because the checkbox must remain legible. Exact uniformity of fills would work against the very distinction the colour is there to make. A real theme has to explain why these three cases belong together.

## What deserves to grow

The expensive thing to repeat is the reasoning. It should be possible to discover in one place why a list of destinations, an action menu, a group of radios and a row of tabs can look much alike and behave so differently. It should be possible to discover that the library already supplies everything needed for three of one's proposed additions. An answer consisting of six lines of excellent HTML may be one of the more valuable things this design system publishes.

There is also a point at which restraint becomes a way of sending an unsolved problem to every application. If every author has to decide how to keep a focused row in view under a sticky heading, or how to leave a composite whose child consumes the arrows, we have saved very little. Repetition of the same difficult decision in two otherwise unrelated tools is excellent evidence for taking it into the kit. A single consequential failure in one real tool is worth investigating immediately.

The next round should be lavish with this kind of knowledge and economical with the vocabulary a page has to learn. Let someone who has never heard of insufferable open a file from an app that uses it. They should be able to find the declaration, follow its label, work out what a checkbox will change and make a reasonable prediction about the next key. Let them then open the app with another theme, move the focus, cancel an edit and come back tomorrow with a longer name for the paragraph.

If the name is the only thing they have to edit, we will have done rather well.
