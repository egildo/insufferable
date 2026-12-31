# The page that is already finished

## An essay on Jason Knight's way of building components, and what a lean design system can take from it

> Written on 26 December 2026 by Claude, at Egildo's request, from Knight's articles as they could be read that day. It is an essay and not a rule: its five proposals for insufferable are not approved, and the rules stay in [specs.md](../../specs.md).

Jason Knight has written about web development for more than ten years, first on a site of their own and then on Medium. The tone is a long shout. Frameworks, fashionable standards and people who use too many classes are insulted in nearly every piece. Under the shouting there is a method, and it is a good one. It is older than most of the frameworks it attacks, and stricter than most of what replaced it.

This essay tries to extract that method, put it in order, and test it on several components. It then says where it fails. The last section turns to insufferable.

One thing must be said first, because it limits everything below. Most of Knight's Medium articles are for paying members, and I read only the opening paragraphs that Medium shows to everyone. The method here rests on four kinds of source: the articles from Knight's old site, which I read whole in the Internet Archive; the free Medium pieces, mostly long replies to other authors; the openings of the members' articles; and the source code of several demos that Knight published openly. The appendix says which is which. Where I write that Knight says something, one of those sources says it. Where I write "I", or say that something follows, the reasoning is mine.

## A component is a passage of a document

Most teaching about components begins with a picture. Here is a card, a modal, a row of tabs; now build a box that behaves like the picture. The box is then filled with content.

Knight begins at the other end. In [the old series on progressive enhancement](https://web.archive.org/web/20151221155755/http://www.cutcodedown.com:80/article/progressive_enhancement), the first step is to write the content in a plain text editor, in an order that makes sense, as if HTML did not exist. Only then is it marked up. [The Medium series of 2022](https://medium.com/codex/progressive-enhancement-accessible-web-design-on-a-silver-platter-241ab262284b) opens with the same advice. Progressive enhancement is the standard name for this: start from something that works everywhere, then add improvements that can each be missing.

The order that follows is always the same:

1. The content, as plain text.
2. The markup, which says what each part of the text is.
3. The layout, and with it any neutral wrappers and hooks the layout needs.
4. Colour, type and decoration.
5. Script, which improves what already works.

[In one reply](https://deathshadow.medium.com/the-thing-is-such-design-patterns-should-come-naturally-from-content-dictating-semantics-content-70b1639fdb59) Knight compresses this into a chain of command. Content decides semantics, that is, which elements are used. Content and semantics together decide layout. Another reply [adds the limits of the device and the user](https://deathshadow.medium.com/youre-missing-a-great-number-of-the-reasons-bootcrap-failwind-and-their-ilk-are-so-d634edbc5fdb) to what decides the layout. The complaint about component libraries is [that they reverse the chain](https://medium.com/codex/more-tailwind-to-vanilla-component-rewrites-1-of-who-knows-how-many-36e1ff5b6bd6): the look decides the markup, and the content is poured in last.

What does this do to the idea of a component? A dialog, in this view, is not a kind of thing. It is a section of the page which, on some screens, is shown in front of the rest. Tabs are several sections with headings, shown one at a time. A menu is a list of links, folded when there is no room. Knight says it bluntly of the dialog: [it is a matter of presentation](https://deathshadow.medium.com/to-me-a-dialog-is-a-presentational-concept-and-as-such-has-zero-business-being-any-of-htmls-e27a708b50), and the section exists whether or not anything opens.

I think that is the central idea, and an architect will recognise it. A plan is not the building's façade cut horizontally. The rooms and their relations come first, and an elevation is one view of them. Knight's markup is the plan. The screen, the printer and the screen reader each draw their own elevation from it.

## The first question

So the first question is not what the component looks like, nor which element fits it. It is this: **if I could only send this as a typed letter, what would the letter say?**

The question sounds naive, but it does three jobs at once.

It finds the real content. A row of tabs in a letter becomes three headed passages. The word "tabs" vanishes, and so does the instruction to click. What is left must be in the HTML.

It finds the order. In a letter there is no left and right column, only before and after. That order is what a screen reader follows, what the Tab key follows, and what a narrow phone shows.

It finds the impostors. In a letter there is no "Close" button, no arrow, no "Show more". These things belong to one way of showing the letter. They are not wrong, but they have to justify themselves, and we will see that they enter later and by a different door.

The second question is what each part of the letter is. Here Knight's rule is one of exhaustion: [`div` and `span` come only after the meaningful elements are used up](https://deathshadow.medium.com/div-and-span-should-only-be-used-once-youve-expended-what-the-tags-with-meanings-semantic-tags-3d8f99c28f48), because those two say nothing. A choice must be made [by meaning and not by the default look](https://deathshadow.medium.com/you-have-done-an-excellent-job-of-showing-how-you-basically-know-nothing-whatsoever-about-html-56f840959b12). A label beside a field [is not a paragraph](https://deathshadow.medium.com/input-and-label-are-not-grammatical-paragraphs-37f4ef8a0ab8), so `<p>` is the wrong wrapper for it. An `<hr>` is a change of topic, not a line.

One sentence of Knight's carries the whole position: ["HTML is for saying what things are"](https://deathshadow.medium.com/the-key-to-classes-is-to-only-use-them-when-something-is-different-from-its-siblings-55118d9072fa). The rest of the method is a refusal to let anything else into it without a reason.

## What has to be earned

At this point there is a page that works. It is ugly, and it is finished. Everything after it must earn its place, and the four candidates have different prices.

**A class** is earned by difference or by grouping. Knight is often read as an enemy of classes, and [denies it](https://deathshadow.medium.com/im-not-anti-class-i-m-anti-presentational-class-and-or-classes-for-nothing-516d5c857d44). The [short version of the rules](https://deathshadow.medium.com/1-its-not-so-much-about-not-using-classes-4066b50b1471) is this. A class says what a thing is, or why it might be styled, never what it looks like. It goes on the parent that groups a structure. If every child of one parent carries the same class, none of them should, since the parent already says it. So `.card-title` on a heading inside `.card` is a wasted word: the stylesheet can say `.card > h3`.

The HTML specification agrees with the main half of this. It [encourages values that describe the nature of the content](https://html.spec.whatwg.org/multipage/dom.html#classes) rather than its presentation.

**A wrapper** is earned by layout, and only when layout begins. In [the third part of the Medium series](https://medium.com/codex/progressive-enhancement-part-3-getting-a-solid-baseline-before-layout-d6dfd1c87ae5), the neutral `div`s arrive after the semantic markup is complete. So each wrapper must answer a question: which rule needs you? Since grid and `gap`, many have no answer.

**An ARIA attribute** is, for Knight, almost never earned. ARIA is the W3C vocabulary that tells assistive technology the role, name and state of something. Knight holds that [roles mostly repair a wrong choice of element](https://deathshadow.medium.com/aria-roles-are-mostly-mostly-bullshit-e7c5e67a4658), and that the right element would need no repair. [The harsher pieces](https://deathshadow.medium.com/wai-aria-as-a-whole-is-bullshit-9e788b40adb1) reject the whole vocabulary.

Half of that is official doctrine. The first rule in the W3C's [Using ARIA](https://www.w3.org/TR/using-aria/) is to use a native element when it already has the meaning you want. The other half is wrong, and I will come back to it. A fairer price is this: ARIA is earned when the meaning is real and HTML has no word for it. `aria-expanded`, `aria-sort` and `aria-current` say things that no element says.

**Script** is earned last. Knight's test for it is [that it should enhance a page that already works](https://medium.com/codex/accessibility-101-good-client-side-javascript-should-enhance-an-already-working-page-not-be-the-bf92741d2310). There is a second and sharper test, which I find the most useful of all: [a control that only works with script has no place in the HTML](https://medium.com/codex/building-a-better-javascript-dom-builder-part-1-4bf7b3639e5b). Script should create it. A button that does nothing is [worse than no button](https://deathshadow.medium.com/pretty-much-what-i-expect-from-svelte-and-sadly-thats-not-a-good-thing-1108c0ac914d), because a person using a screen reader finds it, is told it is a button, presses it, and nothing happens.

This is the other door I mentioned. The "Close", the "Show more" and the sort arrow are born with the ability they announce. In one of the replies Knight rewrites another author's "see more" list this way: [the markup is only the list](https://deathshadow.medium.com/a-decided-improvement-but-still-has-the-issue-that-your-anchors-are-in-the-markup-making-no-165587a4b451), with one class marking the last item always shown. Script adds the link and the closed state together. Without script, the reader has a whole list and no dead link.

## Where state lives

State is the part of a component that changes: open or closed, chosen or not, sorted by which column. Knight does not, in what I read, lay out a theory of state. But the demos have a consistent habit, and a theory follows from it. **State belongs in something the platform already remembers.**

There are five such places, and I would try them in this order:

| The state is | It can live in | Because |
|---|---|---|
| Which place in the document we are at | the address, as `#id` | it can be linked, and Back undoes it |
| A person's answer | a real `input` | the form sends it, and the keyboard works |
| Open or closed | `<details open>`, `<dialog open>`, an open popover | the browser opens, closes and announces it |
| A fact with no element of its own | an ARIA attribute on the thing itself | it is announced and can be styled |
| Anything else | script | nothing better was found |

The first two rows are Knight's habits. The third is mostly newer than the demos. The fourth is mine, and Knight would object to it. The important thing is what is absent: a class such as `is-open`, which only the stylesheet can hear. A state that is visible but not announced is a state that half the audience does not know about.

## The test by subtraction

There is one test, and it is cheap. Take things away and see what is left.

- **Without CSS**, does the page read in the right order, with headings that make sense as an outline? Knight calls [looking at the unstyled page](https://deathshadow.medium.com/looking-at-the-page-without-style-is-a-very-important-aspect-as-assuming-you-have-semantic-f16edd7db858) very important, on the ground that the markup is what a screen reader has to work with. That overstates it, as we will see, but the test finds real faults.
- **Without script**, is everything still reachable, and is there no control that lies?
- **On paper**, is anything missing? Knight has [a piece on designing for print](https://medium.com/codex/designing-for-print-html-illiteracy-part-3-of-2-8b358c8b74d5), and the case is a good one, since paper has no clicks at all.
- **With large text**, does it hold? Knight insists on [the `em`](https://levelup.gitconnected.com/accessible-fonts-please-stop-using-px-for-screen-f0df20efcf8c), a unit that follows the reader's font size, for this reason.

Not everything can pass. Knight grants this for real applications: [games, maps and calculators need script](https://medium.com/codex/please-tell-users-when-your-application-isnt-for-them-84e62c5da850), and then the honest thing is to say so to the person who arrives without it. An application in a closed environment, [such as Electron](https://deathshadow.medium.com/how-is-a-lack-of-scripting-off-graceful-degradation-on-the-client-side-accessible-1241ef885ac9), is excused as well. The rule is to do without script what can be done without it, and [to enhance afterwards](https://deathshadow.medium.com/you-actually-chose-an-excellent-example-of-what-i-mean-when-i-say-that-dialog-and-things-like-it-85e320d74b78).

## The method at work

The examples below are my own. I ran the menu, the field, the sort and the tabs, as well as the dialog and the stars further down, in one browser, Chrome.

### A menu that folds

The letter says: these are the parts of the site. That is a list of links in a `<nav>`. On a narrow screen we want it folded behind a button.

Knight has solved this in several ways over the years. The old [mobile menu](https://web.archive.org/web/20160106100616/http://www.cutcodedown.com:80/tutorial/mobileMenu) hides a checkbox and lets CSS look at whether it is checked. The later [hamburger menu](https://medium.com/codex/building-a-more-accessible-and-simpler-hamburger-menu-f6d681a7e671) opens when a button or the menu has focus. By 2021 Knight [preferred the address](https://deathshadow.medium.com/re-checkbox-instead-of-a-button-thats-not-semantics-that-s-accessibility-and-efficiency-adb33b2ab445): a link to `#menu`, and the CSS `:target` selector, which matches the element that the address names.

All three avoid script, and all three existed because the browser had no menu to offer. It has one now. A popover is an element the browser shows above the page on request, closes with Escape, and reports as expanded on its button.

```html
<button popovertarget="site-menu">Menu</button>
<nav id="site-menu" popover aria-label="Site">
  <ul>
    <li><a href="/">Home</a></li>
    <li><a href="/varieties">Varieties</a></li>
  </ul>
</nav>
```

```css
@media (width >= 40em) {
  button[popovertarget="site-menu"] { display: none; }
  #site-menu { display: block; position: static; }
}
```

There is no class and no script. On a wide screen the same list is simply on the page. The [Popover API](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API) has worked in all the main browsers since January 2025.

For a passage that folds inside the text, the answer is `<details>` with a `<summary>`. Several that share a `name` keep at most one open, which is the accordion that so many libraries sell. Knight's [collapsible sections](https://levelup.gitconnected.com/collapsible-sections-with-or-without-javascript-3fd871955a9d) set out to do that with and without script.

### A dialog

The letter says: do you want to delete this quince? Two answers are possible.

Knight's version is the most characteristic of the whole work. In [the old tutorial](https://web.archive.org/web/20170307200338/http://www.cutcodedown.com:80/tutorial/modalDialogs) and [its later relative](https://levelup.gitconnected.com/modal-dialog-driven-websites-without-javascript-16e858615780), the dialog is a section at the end of the page with an `id`. A link to that `id` opens it, `:target` draws it in front, and a link to `#` closes it. Without CSS it is a jump to a section. It is linkable, and the Back button closes it.

It is also not a dialog. As it stands without script, the page behind stays reachable by keyboard and by screen reader, Escape does nothing, and closing does not bring focus back to where it was. For a section worth linking to, such as a contact form, that may be acceptable. For a question that must be answered, it is not.

```html
<button type="button" commandfor="remove" command="show-modal">Delete…</button>

<dialog id="remove" aria-labelledby="remove-title">
  <form method="dialog">
    <h2 id="remove-title">Delete this quince?</h2>
    <button value="cancel" autofocus>Keep it</button>
    <button value="delete">Delete it</button>
  </form>
</dialog>
```

This opens, takes focus, makes the page behind inert, closes with Escape, and reports which button was pressed, all without a line of script. `command` and `commandfor` are the [Invoker Commands](https://developer.mozilla.org/en-US/docs/Web/API/Invoker_Commands_API), available in all the main browsers since December 2025. Knight's [main complaint about `<dialog>`](https://medium.com/codex/dialog-or-at-least-how-people-use-it-is-dumbass-566cdc5c4e5b) was that it needed script to open. That was fair when it was written. It is not true any more.

### A form field

The letter says: your email address, twice. Here Knight is at their best and least controversial. [A form is a form](https://medium.com/codex/stop-making-incomplete-inaccessible-forms-6b8e38a690ff): a `<fieldset>` groups the fields, a `<label>` names each one, and a placeholder [is not a label](https://web.archive.org/web/20160313201943/http://www.cutcodedown.com:80/tutorial/forms_part1).

Knight often wraps the input in its label, which saves an `id` and a `for`. The more interesting idea concerns errors. Instead of building a red paragraph with its own logic, [script should give the message to the browser](https://medium.com/codex/scripted-input-matching-with-native-error-reporting-8287dd7ac40a), which already knows how to refuse a form.

```html
<fieldset>
  <legend>Where we write to you</legend>
  <label>Email <input type="email" name="email" required></label>
  <label>Email again <input type="email" name="again" required></label>
</fieldset>
```

```js
const { email, again } = document.querySelector('form').elements;
const check = () => again.setCustomValidity(
  again.value === email.value ? '' : 'The two addresses differ.');
email.addEventListener('input', check);
again.addEventListener('input', check);
```

Script contributes one sentence. The type, the requirement, the refusal and the focus on the first wrong field belong to the platform, and they stay when the script does not arrive. The weakness is that the browser's bubble disappears and cannot be styled. A long form deserves a lasting message beside the field as well, tied to it with `aria-describedby`. That is an attribute I consider earned.

### A table that sorts

The letter contains a table, since a table is something one can type. [Knight's rules](https://medium.com/codex/ffs-would-you-clowns-learn-to-write-html-tables-properly-48801df59833) are the classical ones: a `<caption>` that names it, `<thead>` and `<tbody>`, and `<th scope>` on whatever heads a row or a column. If it has rows and columns that mean something, it is a table, and no arrangement of `div`s is.

Sorting is an extra. In [the sorting articles](https://levelup.gitconnected.com/javascript-table-sorting-part-1-of-2-start-out-simple-1df3e0be8d4e) script attaches itself to a table that is complete without it. The markup says only that a column can be sorted, and how.

```html
<th scope="col" data-sort="number">Kilograms</th>
```

```js
for (const th of document.querySelectorAll('th[data-sort]')) {
  const button = document.createElement('button');
  button.type = 'button';
  button.append(...th.childNodes);
  th.append(button);
  button.addEventListener('click', () => sort(th));
}
```

The function `sort`, not shown, reorders the rows and writes `aria-sort` on the heading. The button is made by the script that serves it, so the two cannot be separated. The state is written where a screen reader looks for it, and the arrow can be drawn from the same attribute: `th[aria-sort="ascending"] button::after`. One fact, one place, two audiences.

### A list of cards

The letter contains several short passages, each with a heading. So the cards are a list or a group of `<article>`s, and "card" is a word for their border.

This is where Knight's economy is most visible. In [a long reply about a card](https://deathshadow.medium.com/your-first-example-of-vanilla-code-is-still-bloated-trash-because-you-are-sharting-classes-at-2f83017da3ba), one class on the outer element is enough. The rest is reached by relation: the first child, the paragraph after the heading, the last link. When the level of the heading cannot be known in advance, the stylesheet can name the first child instead of the element.

```html
<section class="varieties" aria-labelledby="v">
  <h2 id="v">Varieties</h2>
  <article>
    <h3><a href="/vranja">Vranja</a></h3>
    <p>Large, pear-shaped, strongly scented.</p>
  </article>
</section>
```

```css
.varieties > article { border: 1px solid; padding: 1em; }
.varieties > article > :first-child { margin-block-start: 0; }
```

The saving is real, but it has a limit. These selectors know the exact shape of the content. If someone puts a badge before the heading, the first child is now the badge. Within a small system with one author this is a fair trade. In a large organisation, the class on every part is the price of not having to ask who else edits the page.

### Tabs, which HTML does not have

Here there is no native element, so the method has to work alone. The letter says: apple, a paragraph; pear, a paragraph. That is, headed sections.

```html
<div class="fruit">
  <section id="apple"><h3>Apple</h3><p>An apple.</p></section>
  <section id="pear"><h3>Pear</h3><p>A pear.</p></section>
</div>
```

This is complete. It prints, it can be searched, and each section can be linked. The tabs do not exist yet, because nothing can yet switch.

[Knight's demo of tabs](https://levelup.gitconnected.com/tabbed-interfaces-without-javascript-661bab1eaec8) goes one step further without script. Radio buttons, hidden in the markup, hold the choice, and CSS shows the section that corresponds to the checked one. Remove the CSS and four headed sections remain. The idea is lovely, and the result is poor for some people. In [the published demo](https://web.archive.org/web/20201125141724/https://cutcodedown.com/for_others/medium_articles/tabsWithoutJS/tabs.html), the labels carry `aria-hidden="true"`, while CSS brings the radios inside them back as focusable controls outside the visible area. W3C guidance forbids exactly this: a control that can receive focus but is hidden from the screen reader.

So let script make the tabs, and let it read them from the headings:

```js
const sections = document.querySelectorAll('.fruit > section');
const tabs = document.createElement('insufferable-tabs');
tabs.setAttribute('aria-label', 'Fruit');

for (const section of sections) {
  const tab = document.createElement('button');
  tab.textContent = section.querySelector('h3').textContent;
  tab.setAttribute('aria-controls', section.id);
  tabs.append(tab);
}
sections[0].before(tabs);
```

I used the kit's own element, and it did the rest: the roles, the selection, the arrow keys, the hidden panels. The [ARIA tabs pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/) is fully honoured, and so is Knight's order of work. The two are supposed to be enemies. They are the first and last stages of the same process.

## What is wonky, and why it works

By wonky I mean a solution that looks like a mistake until one sees what it is standing on. Knight has five moves of this kind, and all five share a secret: they use something for a job it can honestly do, but that no one thought to ask of it.

**The address as a switch.** With `:target`, opening something is going somewhere. The state is in the URL, so it can be sent to a friend, and [Back closes the menu](https://deathshadow.medium.com/what-makes-the-site-title-part-of-the-menu-primary-navigation-8841d11b5f43), which is a natural thing to try on a phone. It even moves the reader: following a link to an `id` makes the browser [continue keyboard navigation from there](https://html.spec.whatwg.org/multipage/browsing-the-web.html#scrolling-to-a-fragment). A page with sections already is a set of places.

**The real control under the painted one.** Knight's [styled checkboxes](https://medium.com/codex/styled-checkboxes-and-radio-buttons-with-no-js-and-no-extra-markup-e08a9ceda0e8) do not hide the checkbox behind a drawing. They remove the browser's drawing with `appearance: none` and paint the input itself. One element is the state, the control, the focus target and the picture. Nothing can come out of step because there are not two things.

**Selecting by relation.** The stylesheet asks who stands beside whom. Knight's rating stars are [a form of radio buttons first](https://levelup.gitconnected.com/working-selectable-rating-stars-without-javascript-first-then-enhance-it-with-scripting-f9d61876c850), and light up by sibling selectors. There was a cost: the old selectors could look only forwards, so [the demo](https://web.archive.org/web/20201204052307/https://cutcodedown.com/for_others/medium_articles/ratingStars/ratingStars.JSEnhancement.html) lists the stars backwards, five to zero, and turns them round on screen. The document was bent to suit the drawing. Today `:has()` looks both ways, and the order can stay natural:

```css
.stars label:has(> :checked),
.stars label:has(~ label > :checked) { color: goldenrod; }
```

The second line reads: any label with a checked one somewhere after it. That is wonky at its best, a sentence about stars that happens to be a selector.

**Punctuation for the absent stylesheet.** Knight leaves marks in the markup that make sense when read plainly and that CSS hides on screen. A change of subject without a heading gets an `<hr>`, and [the screen stylesheet hides every one](https://web.archive.org/web/20160420123842/http://www.cutcodedown.com:80/article/progressive_enhancement_part3), since the layout shows the change by other means. An unstyled form [keeps its line breaks](https://deathshadow.medium.com/that-is-a-corner-case-of-semantic-markup-thats-a-bit-counterintuitive-c337c8d343bd) so that the fields do not run together. It is the typographer's habit of making the manuscript readable before setting it.

**The control that script brings with it.** It is odd to see a table without its sort buttons in the source. But the source then never promises what it cannot keep. The [video facade](https://medium.com/codex/improving-my-html-video-facades-264216223a63) is the prettiest case: the HTML holds an ordinary link to the video, with its title. Script turns the link into a player. Whoever has no script goes to the video, which is what they wanted.

The elegance in all five is the same as in a good vault. The form that carries the load is the form that is seen, and there is no second structure behind it.

## Where Knight is wrong, dated or only loud

The method survives criticism better than its author's applications of it.

**Interaction is not only presentation.** This is the deep mistake, and the others come from it. Knight reasons that opening and closing happen on a screen, so people who do not use a screen need not hear of them. But most people who use a screen reader use the same browser, with the same stylesheet and script, and share the page with everyone else. A dialog in front of the page is a fact for them too: it says that a question must be answered first. Name, state and focus are meaning. Once this is granted, `aria-expanded` is as semantic as `<h2>`.

**A screen stylesheet does reach a screen reader.** Knight advises putting [`media="screen"`](https://deathshadow.medium.com/generally-speaking-if-you-have-proper-semantic-markup-you-really-shouldnt-need-to-style-for-1baabac2b600) on the stylesheet so that speech and braille users do not receive it. The current specification says that [`screen` matches every device that is not a printer](https://www.w3.org/TR/mediaqueries-4/#media-types), and that the old `speech` type matches nothing. Content hidden with `display: none` [is hidden from screen readers](https://webaim.org/techniques/css/invisiblecontent/). So the unstyled page is a good test of structure, but it is not what a blind person hears. The `media` attribute remains useful, for paper.

**Hiding a control off the edge of the screen** follows from the same belief. The tabs demo leaves its radios there, and Knight [recommends the technique](https://deathshadow.medium.com/a-decided-improvement-but-still-has-the-issue-that-your-anchors-are-in-the-markup-making-no-165587a4b451) so that content is not ignored. For text it can be right. For something that takes focus it means that a sighted keyboard user tabs into nothing. A newer answer exists for text: [`hidden="until-found"`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/hidden) hides a passage but lets the browser's search and links open it. It has been in all the main browsers since December 2025.

**The refusal of ARIA goes too far.** Knight proposes [`title` in place of `aria-label`](https://deathshadow.medium.com/the-key-to-aria-roles-like-aria-label-is-that-they-are-a-way-of-throwing-mroe-code-at-trying-to-2b74ca43978e). The HTML specification [discourages relying on `title`](https://html.spec.whatwg.org/multipage/dom.html#the-title-attribute), because it is often available only to a mouse. Knight also considers [`role="switch"` on a checkbox](https://deathshadow.medium.com/see-to-me-thats-just-stupid-as-it-s-still-a-checkbox-8725d51b30bf) to be about looks. The Authoring Practices [treat it as a difference in meaning](https://www.w3.org/WAI/ARIA/apg/patterns/switch/): a switch is on or off, a checkbox is checked or not, and the words announced change with it.

**Some rules about headings are personal.** Knight wants [the site's name as the only `<h1>`](https://deathshadow.medium.com/your-semantic-html-correct-way-isnt-the-proper-semantics-eca1a1b75389), with every page a subsection of it. The logic is coherent. Current practice, including [MDN's advice](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/Heading_Elements), is that the `<h1>` describes the page's own content, and I would follow that.

**Some opinions have aged, and some have changed.** On the old site Knight [rejected `nav` and its companions](https://web.archive.org/web/20151220013138/http://www.cutcodedown.com:80/article/whats_wrong_with_HTML_5) as redundant. The later replies use `nav` and `section` freely, and accept [headers and footers inside them](https://deathshadow.medium.com/exactly-that-sections-articles-div-any-of-them-can-have-headers-and-footers-thats-the-point-965b95b65a2b). The [workaround for animating to automatic height](https://medium.com/codex/overcoming-css-not-calculating-auto-height-for-transitions-f98a7e062f07) is still partly needed, since the CSS property that solves it, [`interpolate-size`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/interpolate-size), is not in every browser. The [dislike of CSS nesting](https://medium.com/codex/why-i-think-css-nesting-is-utter-garbage-8e8eecbaee5e) is a matter of taste.

**The absolute claim about script is too strong.** Knight writes [that React and its relatives are not accessible](https://levelup.gitconnected.com/react-and-its-ilk-are-not-accessible-d46b46c34d37), and treats a page that fails without script as a failure of accessibility. WCAG, the W3C's accessibility standard, does not say so. It allows a technology to be relied on if assistive technology supports it. The better argument is robustness: script sometimes does not arrive, and the page should survive that.

**And some of it is merely loud.** The insults are not decoration one can skip; they change the argument. They present a trade-off as a sign of stupidity, so the reader never learns the other side. Component libraries exist because forty people must change the same page without meeting. In what I read, Knight does not answer that. Yet they also warn against [turning "avoid" into "never"](https://medium.com/codex/stop-turning-avoid-because-or-when-appropriate-into-never-use-the-alternative-fa42e72d02d2). That is the best advice in the collection for reading the rest.

## The method, stated once

Put together and corrected, it comes to seven steps.

1. Write what the component says as if in a letter.
2. Give each part the element that names it. Use `div` only when no name fits.
3. Check whether the platform already has the behaviour: `details`, `dialog`, popover, a type of input, a command. In Knight's time this step was often empty. Now it is the most productive one.
4. Lay it out. Add a wrapper or a class only when a rule needs it, and put the class on the parent.
5. Put each state where the platform remembers it and assistive technology can hear it.
6. Let script add what is missing, including the controls that depend on it.
7. Subtract: no CSS, no script, paper, large text, keyboard only, screen reader.

Steps 1, 2, 4 and 6 are Knight's. Step 3 is Knight's instinct with better tools. Step 5 and the end of step 7 are the correction.

## What this means for insufferable

I read [`specs.md`](../../specs.md), parts of [`manual.md`](../../manual.md), and the pages of several elements, without changing anything. What follows are proposals only.

### Where it already agrees

The kinship is close, and mostly in the principles of `specs.md`. Principle 4 takes a native element first, and lets a custom element only wrap markup that works without script. Principle 5 styles by element name and leaves the page's HTML bare. Principle 3 makes the selectors the states themselves, never a state class, which is the table of states above in one line. Principle 8 keeps everything in the light DOM, the ordinary tree of the page, where the page's own markup stays visible.

Knight has said they are [not against the idea of web components](https://deathshadow.medium.com/im-not-adverse-to-the-idea-of-web-components-but-i-have-yet-to-see-an-implementation-that-wasn-t-785ed233a4a3), only against every implementation they had seen, and that what they would want is closer to a store of sound semantic structures with plain code for their layout. That is close to a description of this kit.

The document standard also asks each basic element for a section on what happens without script. And [`combobox.md`](../../src/components/combobox.md) is the model for the rest: it starts as an input with a `<datalist>`, the browser's own suggestions, and script replaces them with something better.

### Where they conflict, and the kit is right

Principle 7 writes ARIA as attributes, and the reference for behaviour is the W3C's Authoring Practices. Knight would throw both out. Keep them. Keep also `role="switch"` in [`choice.md`](../../src/components/choice.md), `<dialog>` in [`dialog.md`](../../src/components/dialog.md), and nesting where it helps. Do not take the checkbox and `:target` devices; popover, dialog and commands do the same work without their harm.

### Where they conflict, and Knight has a point

By its own principle 4, the kit has a few exceptions that it describes honestly but does not resolve. Without script, the tabs show buttons that do nothing. The table's sort buttons do nothing either. The calendar shows nothing at all. The manual's worked example, in section 6, calls its unscripted listbox a list of people, but its options are `div`s, and in the letter that is a run of lines and not a list.

### Five ideas worth taking

**1. No control before it can act.** This is the one I would take first. It touches [`tabs.md`](../../src/components/tabs.md), [`table.md`](../../src/components/table.md) and principle 4 in `specs.md`. The light version is one rule in the stylesheet that keeps the strip of tabs hidden until the element has written its `role`:

```css
insufferable-tabs:not([role]) { display: none; }
```

The cost is a small jump in the layout when script arrives, which can be avoided by reserving the height. For the table, the sort buttons could be made by `insufferable-table` from an attribute on the `<th>`, as in the example above. That is a change of contract, so it needs a decision and not only a patch. One sentence added to principle 4 would cover both: a control that needs script is not shown before the script is there.

**2. Panels that are passages.** In `tabs.md` the example panels are `div`s with a few words each. Written as sections with headings, they would read as a document without script. It costs nothing but the example, though the heading then repeats the tab's name on screen, and the page must decide whether to hide it. As a second step, [`tabs.ts`](../../src/components/tabs.ts) could hide panels with `hidden="until-found"` and select the tab when the browser finds text inside. Searching a page and not finding a word that is there is a small betrayal, and this repairs it. It needs testing beyond Chrome.

**3. A calendar that begins as a date field.** [`calendar.md`](../../src/components/calendar.md) already sends forms to `<input type="date">`. The element could wrap one, as the combobox wraps its input, and draw the month in its place. If that does not suit a calendar used for looking at dates and not for entering one, then principle 4 should name the exception.

**4. The letter test, written down.** One line in section 10 of `manual.md`, where the work is checked: turn off the stylesheet and read the page aloud; then print it. If it proves useful, it can move into the document standard in `specs.md`, but that also touches [`test/standard.test.ts`](../../test/standard.test.ts), so I would begin with the manual. I found no print rule in the sources, and a hidden tab panel or a closed disclosure is a place where paper might lose content. I have not tested what is actually printed.

**5. Two sentences of guidance.** In [`card.md`](../../src/components/card.md), `dialog.md` and [`empty.md`](../../src/components/empty.md), say that the level of the heading belongs to the page, since the examples might be copied with their `<h2>`. In `choice.md`, say when to prefer a switch to a checkbox: for something that is on or off, and usually takes effect at once.

I would not take more. The kit had most of Knight's ideas before this essay. Its danger is the ordinary one for a system that grows: the next element is drawn first and explained afterwards. The letter protects against that. If the component cannot be written as a letter, perhaps it has nothing to say yet.

---

## Appendix: what was read

Read on 26 December 2026. “In full” means the whole text. “In part” means only the opening that Medium shows to people who are not members, usually two to five paragraphs. I did not sign in, and used no copies of the paid text. The demo links inside the Medium articles point to cutcodedown.com, a domain that has lapsed and now shows a betting site; use the archived links below instead.

| Source | Found | Read in full | Read in part | Not opened |
|---|---|---|---|---|
| Medium, stories listed on the profile | 249 | 22 | 197 | 30 |
| Medium, found only through the sitemap, mostly replies | 2293 | 61 | 0 | 2232 |
| The old site, through the Internet Archive | 25 | 23 | 2 | not counted |
| Demo source files, through the Internet Archive | 10 | 9 | 1 | not counted |

So 280 Medium pages by Knight were opened: 83 in full, of which 2 turned out not to be about the web, and 197 in part. Every story on the profile whose title suggested web development was opened. The 30 others were judged by their titles alone. The replies were chosen by title too, for words such as dialog, class, ARIA, label and semantics; the 2,232 unopened ones may hold more on the same themes. One further page opened, “Death to DIV: Creating a better HTML”, is by Travis Weston and is not counted. Of the old site I list what I read; I did not make a complete inventory of it, and I did not reach elementalsjs.com, which held Knight’s script library.

### Medium, read in full (81)

- [A document consists of multiple PAGES. Think on that.](https://deathshadow.medium.com/a-document-consists-of-multiple-pages-think-on-that-f08456284b57)
- [“Poor Man’s” CMS From The Ground Up — Part 1, Planning And Defines](https://medium.com/codex/poor-mans-cms-from-the-ground-up-part-1-planning-and-defines-387e0eafc107)
- [I find CSS nesting on pretty much any real project to be HARDER to work with because you spend more…](https://deathshadow.medium.com/i-find-css-nesting-on-pretty-much-any-real-project-to-be-harder-to-work-with-because-you-spend-more-f74da00fd3fc)
- [This is a poster child for what I mean when I talk about \"SPA for nothing\" alongside how the users…](https://deathshadow.medium.com/this-is-a-poster-child-for-what-i-mean-when-i-talk-about-spa-for-nothing-alongside-how-the-users-a9c4f712e9ef)
- [See, I have absolutely ZERO clue what you even mean by \"CSS classes\".](https://deathshadow.medium.com/see-i-have-absolutely-zero-clue-what-you-even-mean-by-css-classes-7d03163a035d)
- [You have done an excellent job of showing how you basically know nothing whatsoever about HTML.](https://deathshadow.medium.com/you-have-done-an-excellent-job-of-showing-how-you-basically-know-nothing-whatsoever-about-html-56f840959b12)
- [You're missing a great number of the reasons Bootcrap, Failwind, and their ilk are so…](https://deathshadow.medium.com/youre-missing-a-great-number-of-the-reasons-bootcrap-failwind-and-their-ilk-are-so-d634edbc5fdb)
- [Fixing A Strange PHP Gzip Issue](https://medium.com/codex/fixing-a-strange-php-gzip-issue-6d761cbebe84)
- [The results don't surpreise me, because you card stacked the demo by using the slow push method…](https://deathshadow.medium.com/the-results-dont-surpreise-me-because-you-card-stacked-the-demo-by-using-the-slow-push-method-1e30c30aebea)
- [BULLCOOKIES!](https://deathshadow.medium.com/bullcookies-a42ea0ee7efd)
- [I've generally found React to cause more problems than it solves, as I've said in my series on the…](https://deathshadow.medium.com/ive-generally-found-react-to-cause-more-problems-than-it-solves-as-i-ve-said-in-my-series-on-the-5a076132c744)
- [Now, just a word of warning, you've got a lot of problems I'm about to explain to you.](https://deathshadow.medium.com/now-just-a-word-of-warning-youve-got-a-lot-of-problems-i-m-about-to-explain-to-you-402d7563d61e)
- [It's always kind of pathetically tragic when articles like this get posted, given the blatant…](https://deathshadow.medium.com/its-always-kind-of-pathetically-tragic-when-articles-like-this-get-posted-given-the-blatant-d814e47a6344)
- [Honestly most all of your examples reek of everything wrong with people half-understanding…](https://deathshadow.medium.com/honestly-most-all-of-your-examples-reek-of-everything-wrong-with-people-half-understanding-632173401c5c)
- [Honestly, you sound like a lot of educators I've talked to the past ten years who have been packed…](https://deathshadow.medium.com/honestly-you-sound-like-a-lot-of-educators-ive-talked-to-the-past-ten-years-who-have-been-packed-608beaadc68c)
- [Pretty much what I expect from Svelte, and sadly that's not a good thing.](https://deathshadow.medium.com/pretty-much-what-i-expect-from-svelte-and-sadly-thats-not-a-good-thing-1108c0ac914d)
- [You mean leverage all the techniques I outlined in my article warning about the propaganda?](https://deathshadow.medium.com/you-mean-leverage-all-the-techniques-i-outlined-in-my-article-warning-about-the-propaganda-81ea98ba1f93)
- [If you thought that was deflection, you've proven mine. Again, comprehension, try it.](https://deathshadow.medium.com/if-you-thought-that-was-deflection-youve-proven-mine-again-comprehension-try-it-f4d4b3cef102)
- [As a full stack developer I agree 100%...](https://deathshadow.medium.com/as-a-full-stack-developer-i-agree-100-e52d84bcf25b)
- [3) The what now?](https://deathshadow.medium.com/3-the-what-now-92f264f1fb9)
- [I'm not adverse to the idea of web components, but I have yet to see an implementation that wasn't…](https://deathshadow.medium.com/im-not-adverse-to-the-idea-of-web-components-but-i-have-yet-to-see-an-implementation-that-wasn-t-785ed233a4a3)
- [I think the entire concept of "components" is nonsense, at BEST redundant to semantic markup, at…](https://deathshadow.medium.com/i-think-the-entire-concept-of-components-is-nonsense-at-best-redundant-to-semantic-markup-at-1617a0548af)
- [This article really doesn't say anything to make me think this "component" nonsense is worth much.](https://deathshadow.medium.com/this-article-really-doesnt-say-anything-to-make-me-think-this-component-nonsense-is-worth-much-2991cebd2745)
- [Why do you think they like components, hate semantic markup, and loathe the idea of the separation of…](https://deathshadow.medium.com/why-do-you-think-they-like-components-hate-semantic-markup-and-loathe-the-idea-of-the-separation-32f67a531309)
- [HTML for modal. \<section class="modal" id="alert"\>](https://deathshadow.medium.com/html-for-modal-cda0566d11c0)
- [For something scripting-only in an application, I could see that.](https://deathshadow.medium.com/for-something-scripting-only-in-an-application-i-could-see-that-b97ba361dc61)
- [Breaks its purpose on the CSS side, since it’s meant to sibling selector to \<render\> or \<dialogs\> Can’t do…](https://deathshadow.medium.com/breaks-its-purpose-on-the-css-side-since-its-meant-to-sibling-selector-to-render-or-dialogs-da5d9fd399aa)
- [Playing with it and frankly whilst DOM-JON would/could be used to build the table, State would play…](https://deathshadow.medium.com/playing-with-it-and-frankly-whilst-dom-jon-would-could-be-used-to-build-the-table-state-would-play-4421b2218a0f)
- [Meanwhile I'm sitting here going "why are these DIV.card](https://deathshadow.medium.com/meanwhile-im-sitting-here-going-why-are-these-div-card-11e3a789ef08)
- [As or non-screen media users disabled buttons basically don't exist, that should be the usage scenario for…](https://deathshadow.medium.com/as-or-non-screen-media-users-disabled-buttons-basically-dont-exist-that-should-be-the-usage-fc6cc188c09a)
- [See to me that's just stupid, as it's still a checkbox. There is no grammatical/structural reason to call…](https://deathshadow.medium.com/see-to-me-thats-just-stupid-as-it-s-still-a-checkbox-8725d51b30bf)
- [Exactly that. Sections, Articles, DIV, any of them can have headers and footers. That's the POINT.](https://deathshadow.medium.com/exactly-that-sections-articles-div-any-of-them-can-have-headers-and-footers-thats-the-point-965b95b65a2b)
- [See inside section and article they make perfect sense to me, since ... well take these reply boxes. Name,…](https://deathshadow.medium.com/see-inside-section-and-article-they-make-perfect-sense-to-me-since-63073559ba28)
- [See, when people even SAY “controlled component” I glaze over in response to the marketspeak-like…](https://deathshadow.medium.com/see-when-people-even-say-controlled-component-i-glaze-over-in-response-to-the-marketspeak-like-ca4744eff35e)
- [I have absolutely no idea what you're even talking about in regards to type="select". The valid values…](https://deathshadow.medium.com/i-have-absolutely-no-idea-what-youre-even-talking-about-in-regards-to-type-select-d56634ede344)
- [IF by "screen reader only styling" you mean the underlying semantic markup since speech has no…](https://deathshadow.medium.com/if-by-screen-reader-only-styling-you-mean-the-underlying-semantic-markup-since-speech-has-no-6f6b7cba9d72)
- [The first code block in that section should start with the \<main\> tag right after the sentence "Next the…](https://deathshadow.medium.com/the-first-code-block-in-that-section-should-start-with-the-main-tag-right-after-the-sentence-a69d4712719a)
- [The general lack of smeantics on what are quite obviously lists of selections is a bad start, but it's…](https://deathshadow.medium.com/the-general-lack-of-smeantics-on-what-are-quite-obviously-lists-of-selections-is-a-bad-start-but-359a0c32e3e3)
- [See, I find nesting harder to work with, because it’s harder to see the full selector being applied!](https://deathshadow.medium.com/see-i-find-nesting-harder-to-work-with-because-its-harder-to-see-the-full-selector-being-applied-44c8f9949e26)
- [The switch to full width long before needed is kinda junk, as is all the useless code-bloat ARIA…](https://deathshadow.medium.com/the-switch-to-full-width-long-before-needed-is-kinda-junk-as-is-all-the-useless-code-bloat-aria-4bab476a64b3)
- [Your first example of vanilla code is still bloated trash, because you are sharting classes at…](https://deathshadow.medium.com/your-first-example-of-vanilla-code-is-still-bloated-trash-because-you-are-sharting-classes-at-2f83017da3ba)
- [First let me just say it's nice to see someone actually trying to form a table properly for a…](https://deathshadow.medium.com/first-let-me-just-say-its-nice-to-see-someone-actually-trying-to-form-a-table-properly-for-a-e0e95c9cfb30)
- [You REALLY Shouldn’t Use the Array.reduce Method!](https://deathshadow.medium.com/you-really-shouldnt-use-the-array-reduce-method-ee6d8859790)
- [DIV and SPAN should only be used once you've expended what the tags with meanings -- semantic tags…](https://deathshadow.medium.com/div-and-span-should-only-be-used-once-youve-expended-what-the-tags-with-meanings-semantic-tags-3d8f99c28f48)
- [As an accessibility and efficiency consultant, React -- and other GARBAGE frameworks like it -- are…](https://deathshadow.medium.com/as-an-accessibility-and-efficiency-consultant-react-and-other-garbage-frameworks-like-it-are-c8b464cdfd79)
- [To me a dialog is a presentational concept, and as such has ZERO business being ANY OF HTML'S…](https://deathshadow.medium.com/to-me-a-dialog-is-a-presentational-concept-and-as-such-has-zero-business-being-any-of-htmls-e27a708b50)
- [You actually chose an excellent example of what I mean when I say that dialog and things like it…](https://deathshadow.medium.com/you-actually-chose-an-excellent-example-of-what-i-mean-when-i-say-that-dialog-and-things-like-it-85e320d74b78)
- [That popup should be seizing focus. to the point of suspending the page underneath. As such tab/space…](https://deathshadow.medium.com/that-popup-should-be-seizing-focus-a0bf6615b9b5)
- [You want to take your "modal" game to the next level, maybe not pissing together broken non-graceful…](https://deathshadow.medium.com/you-want-to-take-your-modal-game-to-the-next-level-maybe-not-pissing-together-broken-483f260a8691)
- [RE: checkbox instead of a button, that’s not semantics, that’s accessibility and efficiency.](https://deathshadow.medium.com/re-checkbox-instead-of-a-button-thats-not-semantics-that-s-accessibility-and-efficiency-adb33b2ab445)
- [Looking at the page without style is a very important aspect as -- assuming you have semantic…](https://deathshadow.medium.com/looking-at-the-page-without-style-is-a-very-important-aspect-as-assuming-you-have-semantic-f16edd7db858)
- [The key to classes is to only use them when something is different from its siblings.](https://deathshadow.medium.com/the-key-to-classes-is-to-only-use-them-when-something-is-different-from-its-siblings-55118d9072fa)
- [It's not so much about not using classes.](https://deathshadow.medium.com/1-its-not-so-much-about-not-using-classes-4066b50b1471)
- [I’m not anti-class. I’m anti PRESENTATIONAL class and/or classes for nothing.](https://deathshadow.medium.com/im-not-anti-class-i-m-anti-presentational-class-and-or-classes-for-nothing-516d5c857d44)
- [Where the BLAZES did you even get the idea that you "have" to have a CSS rule for a class? Seriously,…](https://deathshadow.medium.com/where-the-blazes-did-you-even-get-the-idea-that-you-have-to-have-a-css-rule-for-a-class-62301e4bcc48)
- [INPUT and LABEL are not grammatical paragraphs. As such \<p\> is completely the wrong tag to even have in…](https://deathshadow.medium.com/input-and-label-are-not-grammatical-paragraphs-37f4ef8a0ab8)
- [1) I think "nested" menus are utter inaccessible shite. Thus I would never have LI inside LI inside NAV.…](https://deathshadow.medium.com/1-i-think-nested-menus-are-utter-inaccessible-shite-378178a589a)
- [\<menu\> was deprecated in HTML 4 Strict for being redundant to UL.](https://deathshadow.medium.com/menu-was-deprecated-in-html-4-strict-for-being-redundant-to-ul-365d5f3e4c99)
- [WAI-ARIA as a whole is bullshit. Pointless bandwidth wasting nonsense that does not a single blasted thing…](https://deathshadow.medium.com/wai-aria-as-a-whole-is-bullshit-9e788b40adb1)
- [The key to aria roles like aria-label is that they are a way of throwing mroe code at trying to…](https://deathshadow.medium.com/the-key-to-aria-roles-like-aria-label-is-that-they-are-a-way-of-throwing-mroe-code-at-trying-to-2b74ca43978e)
- [Aria roles are mostly -- MOSTLY -- bullshit.](https://deathshadow.medium.com/aria-roles-are-mostly-mostly-bullshit-e7c5e67a4658)
- [1) If it's going to be a button for some sort of action, use a flipping \<button\> or \<a\>nchor so that the…](https://deathshadow.medium.com/1-if-its-going-to-be-a-button-for-some-sort-of-action-use-a-flipping-button-or-a-nchor-so-9dbe9bbd36c0)
- [The thing is such “design patterns” should come naturally from content dictating semantics, content…](https://deathshadow.medium.com/the-thing-is-such-design-patterns-should-come-naturally-from-content-dictating-semantics-content-70b1639fdb59)
- [How is a lack of scripting off graceful degradation on the client side "Accessible"? Sure, if you're…](https://deathshadow.medium.com/how-is-a-lack-of-scripting-off-graceful-degradation-on-the-client-side-accessible-1241ef885ac9)
- [A decided improvement, but still has the issue that your anchors are in the markup, making no…](https://deathshadow.medium.com/a-decided-improvement-but-still-has-the-issue-that-your-anchors-are-in-the-markup-making-no-165587a4b451)
- [If yuou have to say a \<button\> is a button or an \<img\> is an image using classes or id's, you've failed to…](https://deathshadow.medium.com/if-yuou-have-to-say-a-button-is-a-button-or-an-img-is-an-image-using-classes-or-ids-you-ve-c4773168992c)
- [That is a corner case of semantic markup that’s a bit… counterintuitive.](https://deathshadow.medium.com/that-is-a-corner-case-of-semantic-markup-thats-a-bit-counterintuitive-c337c8d343bd)
- [Your label example is broken. The "for" attribute points at ID's, not names!](https://deathshadow.medium.com/your-label-example-is-broken-the-for-attribute-points-at-ids-not-names-dd76638f7d8a)
- [Why are you using DIV to do FIELDSET's job, DIV to do LABEL's job, DIV for nothing... and maybe if you…](https://deathshadow.medium.com/why-are-you-using-div-to-do-fieldsets-job-div-to-do-label-s-job-div-for-nothing-7bae4e5bb772)
- [That they don't even know "placeholder is not a label" means they know nothing about HTML. The shit-show…](https://deathshadow.medium.com/that-they-dont-even-know-placeholder-is-not-a-label-means-they-know-nothing-about-html-de5efe70d5d1)
- [That you do the aria-bs version before using the proper markup -- a label -- illustrates just how stupid…](https://deathshadow.medium.com/that-you-do-the-aria-bs-version-before-using-the-proper-markup-a-label-illustrates-just-how-857f30b17c08)
- [Shame you're wasting so much JavaScript on doing a checkbox's job. :D…](https://deathshadow.medium.com/shame-youre-wasting-so-much-javascript-on-doing-a-checkbox-s-job-d-cf895b9d7052)
- [That's an awful lot of JS for nothing, given you have zero keyboard navigation, zero scripting off…](https://deathshadow.medium.com/thats-an-awful-lot-of-js-for-nothing-given-you-have-zero-keyboard-navigation-zero-scripting-off-e25b8a8011d5)
- [Generally speaking if you have proper semantic markup, you really shouldn't need to style for non-visual…](https://deathshadow.medium.com/generally-speaking-if-you-have-proper-semantic-markup-you-really-shouldnt-need-to-style-for-1baabac2b600)
- [Honestly this "classes is for style" NONSENSE is typical of failing to grasp the point of HTML, as…](https://deathshadow.medium.com/honestly-this-classes-is-for-style-nonsense-is-typical-of-failing-to-grasp-the-point-of-html-as-bbc810b18b7a)
- [1) You've got perfectly good classes, so why piss on the markup with data attributes?](https://deathshadow.medium.com/1-youve-got-perfectly-good-classes-so-why-piss-on-the-markup-with-data-attributes-ed819c4e5ae3)
- [What makes the site title part of the menu / primary navigation?](https://deathshadow.medium.com/what-makes-the-site-title-part-of-the-menu-primary-navigation-8841d11b5f43)
- [What the blazes is "the CSS component library" -- you make it sound like there's just one official…](https://deathshadow.medium.com/what-the-blazes-is-the-css-component-library-you-make-it-sound-like-theres-just-one-official-84e60adc7d8b)
- [Interesting take on it, but sadly far too much of what you are doing — even modals and their…](https://deathshadow.medium.com/interesting-take-on-it-but-sadly-far-too-much-of-what-you-are-doing-even-modals-and-their-d90a690383aa)
- [Or you could kick the framework garbage to the curb, brother using proper semantics, use an actual…](https://deathshadow.medium.com/or-you-could-kick-the-framework-garbage-to-the-curb-brother-using-proper-semantics-use-an-actual-736ec4551fb8)
- [Your "semantic HTML (correct way)" isn't the proper semantics.](https://deathshadow.medium.com/your-semantic-html-correct-way-isnt-the-proper-semantics-eca1a1b75389)

### Medium, read in full, not about the web (2)

- [Sorry, but I've never been much of a fan of gibberish halfwitted fairy tales.](https://deathshadow.medium.com/sorry-but-ive-never-been-much-of-a-fan-of-gibberish-halfwitted-fairy-tales-b27dd8342d2d)
- [Sorry to say but no.](https://deathshadow.medium.com/sorry-to-say-but-no-c6608b82d57)

### Medium, for members, opening only (197)

- [esting Website Speed And Quality](https://medium.com/codex/testing-website-speed-and-quality-e37622bd5889)
- [Better JS DOM BuildingWith DOM-JON — Part 3 : The State Object](https://medium.com/codex/better-js-dom-buildingwith-dom-jon-part-3-the-state-object-7f3ec5fc2b7a)
- [Building A Better JavaScript DOM Builder : Part 2 Extending System Objects](https://medium.com/codex/building-a-better-javascript-dom-builder-part-2-extending-system-objects-ec159349c864)
- [Building A Better JavaScript DOM Builder : Part 1](https://medium.com/codex/building-a-better-javascript-dom-builder-part-1-4bf7b3639e5b)
- [Overusing Preload And SrcSet ? Pathetic Desperation By Inept Developers?](https://medium.com/codex/overusing-preload-and-srcset-pathetic-desperation-by-inept-developers-9c07464ab882)
- [Failwind UI And The SPA Clown Shoes (HTML Illiteracy Part 4)](https://medium.com/codex/failwind-ui-and-the-spa-clown-shoes-html-illiteracy-part-4-6af61f164530)
- [Designing For Print (HTML Illiteracy Part 3 of 2)](https://medium.com/codex/designing-for-print-html-illiteracy-part-3-of-2-8b358c8b74d5)
- [HTML Illiteracy (Part 2 of 2) Styling And Failwind Stupid](https://medium.com/codex/html-illiteracy-part-2-of-2-styling-and-failwind-stupid-f4867d13595a)
- [HTML Illiteracy, Is It REALLY So Blasted Hard? (Part 1 of 2)](https://medium.com/codex/html-illiteracy-is-it-really-so-blasted-hard-part-1-of-2-e28335857bbf)
- [Four Things HTML / CSS “Framework Stupid” Developers Don’t Seem To Understand](https://medium.com/codex/four-things-html-css-framework-stupid-developers-dont-seem-to-understand-85da79bf5485)
- [Website Copyright Notices, You’re Doing It All Wrong](https://medium.com/codex/website-copyright-notices-youre-doing-it-all-wrong-d4d3cd54503f)
- [HTMX, The “Framework Stupid” Gets Dialed Up To Eleven!](https://medium.com/codex/htmx-the-framework-stupid-gets-dialed-up-to-eleven-2e18f7f2152a)
- [Document Fragment Vs. Live DOM : Placebo? Lies? Half-Truths? Let’s Test!](https://medium.com/codex/document-fragment-vs-live-dom-placebo-lies-half-truths-lets-test-a940a8623d0b)
- [\<DIALOG\> — Or At Least How People Use It — Is DUMBASS!](https://medium.com/codex/dialog-or-at-least-how-people-use-it-is-dumbass-566cdc5c4e5b)
- [Smart Code Commenting : Consistency Is Key](https://medium.com/codex/smart-code-commenting-consistency-is-key-f10152334f94)
- [“Beginners Won’t Understand It” Is A Lame Excuse Not To Do Something!](https://deathshadow.medium.com/beginners-wont-understand-it-is-a-lame-excuse-not-to-do-something-1bc682002f7b)
- [Another Client, Another Garbage “Framework” Template (Part 2 of 2) : The Style And Media](https://deathshadow.medium.com/another-client-another-garbage-framework-template-part-2-of-2-the-style-and-media-9dfea55abd62)
- [Another Client, Another Garbage “Framework” Template In Need Of Fixing. (Part 1 of 2)](https://medium.com/codex/another-client-another-garbage-framework-template-in-need-of-fixing-part-1-of-2-941cda0fa9b1)
- [Better Understanding Colourspaces](https://medium.com/codex/better-understanding-colourspaces-20a2e6095c17)
- [Light/Dark Template Toggles? Amateur Hour!](https://medium.com/codex/light-dark-template-toggles-amateur-hour-77ebd26c9771)
- [ENOUGH With The PHP Hate](https://medium.com/codex/enough-with-the-php-hate-2cd07b70f1b0)
- [HTML 5 \<dialog\> : More Proof Of What Modern “Web Standards” Bodies Actually Are](https://medium.com/codex/html-5-dialog-more-proof-of-what-modern-web-standards-bodies-actually-are-42035f9c5815)
- [TypeScript : A Task Complexity Mismatch](https://medium.com/codex/typescript-a-task-complexity-mismatch-7e71b44d713f)
- [Using HTML And CSS Properly — Part 3 of 3 — Example Site Style And Behavior](https://medium.com/codex/using-html-and-css-properly-part-3-of-3-example-site-style-and-behavior-532d1021797d)
- [Are JavaScript Minification Tools Getting Too “Try Hard?”](https://medium.com/codex/are-javascript-minification-tools-getting-too-try-hard-8edbe87f8b7)
- [Using HTML And CSS Properly — Part 2 of 3 — Example Site Markup](https://medium.com/codex/using-html-and-css-properly-part-2-of-3-example-site-markup-f1fb7b374bc2)
- [What I Mean By Using HTML And CSS Properly — Part 1 of 3](https://medium.com/codex/what-i-mean-by-using-html-and-css-properly-part-1-of-3-44804722e33a)
- [The Difference Between HTML Attributes and JavaScript Object Properties Matters!](https://medium.com/codex/the-difference-between-html-attributes-and-javascript-object-properties-matters-cbd88be3cfe3)
- [Why I Think “CSS Nesting” Is Utter Garbage!](https://medium.com/codex/why-i-think-css-nesting-is-utter-garbage-8e8eecbaee5e)
- [ZindaCSS: Poster Child For What I’m Always Saying…](https://medium.com/codex/zindacss-poster-child-for-what-im-always-saying-d7e9650e81d0)
- [The Dangers Of Using VW/VH For Font-Size.](https://medium.com/codex/the-dangers-of-using-vw-vh-for-font-size-39466a05bc02)
- [Not All JavaScript Array Iterators Are Equal… Or Are They?](https://medium.com/codex/not-all-javascript-array-iterators-are-equal-or-are-they-4cf99eed00bc)
- [Improving My HTML Video Facades](https://medium.com/codex/improving-my-html-video-facades-264216223a63)
- [Maybe That Code Isn’t “Clever”, Maybe You Aren’t!](https://medium.com/codex/maybe-that-code-isnt-clever-maybe-you-aren-t-46d8ff144039)
- [Utility Classes And Atomic CSS. Predatory Propaganda Deflection!](https://medium.com/codex/utility-classes-and-atomic-css-predatory-propaganda-deflection-808f31c3b0dc)
- [Better Explaining The Reason For Video Facades](https://medium.com/codex/better-explaining-the-reason-for-video-facades-f774d9795c03)
- [Accessible HTML Video “Facades”](https://medium.com/codex/accessible-html-video-facades-8ca0e15f4c1a)
- [A Medium Page Rewrite Challenge : Part 2, The Markup](https://medium.com/codex/a-medium-page-rewrite-challenge-part-2-the-markup-f655ca7c2af8)
- [My Response To A Medium Page Rewrite Challenge : Part 1](https://medium.com/codex/my-response-to-a-medium-page-rewrite-challenge-part-1-b9e55707206a)
- [Part Of Why I Think Angular Is Junk](https://medium.com/codex/part-of-why-i-think-angular-is-junk-5832d191e9a8)
- [Improper HTML: Bad Examples Makes For Bad Developers](https://medium.com/codex/improper-html-bad-examples-makes-for-bad-developers-13b223174ce)
- [New Client’s Website Had Some Interesting “Problems”](https://deathshadow.medium.com/new-clients-website-had-some-interesting-problems-faaba7755e08)
- [Adam Wathan (Part 2): The Ignorance On Full Display](https://medium.com/codex/adam-wathan-part-2-the-ignorance-on-full-display-6ad82e8c5065)
- [Adam Wathan (Part 1): Deluded, Predator, Or An Outright Fraud?](https://medium.com/codex/adam-wathan-part-1-deluded-predator-or-an-outright-fraud-d704e97fcf3f)
- [“Poor Man’s” CMS From The Ground Up — Part 3, Spit And Polish](https://medium.com/codex/poor-mans-cms-from-the-ground-up-part-3-spit-and-polish-5c8a02a3df05)
- [An Open Letter To Domino’s](https://medium.com/codex/an-open-letter-to-dominos-1bd085967b14)
- [“Poor Man’s” CMS From The Ground Up — Part 2, Outer Markup And Templates](https://medium.com/codex/poor-mans-cms-from-the-ground-up-part-2-outer-markup-and-templates-b8ac9a1f21e5)
- [How Going Back To 16 Bit Assembly Is Changing My Web Development](https://medium.com/codex/how-going-back-to-16-bit-assembly-is-changing-my-web-development-ca6d6b3f5bd7)
- [Understanding CSS Position:Sticky](https://medium.com/codex/understanding-css-position-sticky-6d2b24c0af87)
- [“I Made This In CSS” Good For A Laugh](https://medium.com/codex/i-made-this-in-css-good-for-a-laugh-9294a47af764)
- [HTTP Parallelism, Push, “Preload”, And Why Markup Bloat Is The Enemy](https://medium.com/codex/http-parallelism-push-preload-and-why-markup-bloat-is-the-enemy-ec043ed0733e)
- [HTML Empty / Void / “Self Closing” Tags. We’re All Idiots.](https://medium.com/codex/html-empty-void-self-closing-tags-were-all-idiots-b859d8508d47)
- [CSS Reduces The Need For Images — Part 5, Modal Driven Help](https://medium.com/codex/css-reduces-the-need-for-images-part-5-modal-driven-help-1ed7b41b580e)
- [HTML Attribute Value Quotes Are Optional Again?](https://medium.com/codex/html-attribute-value-quotes-are-optional-again-9c619c52e991)
- [CSS Reduces The Need For Images — Part 4, The Actual Application Script](https://medium.com/codex/css-reduces-the-need-for-images-part-4-the-actual-application-script-127f3eeb492a)
- [CSS Reduces The Need For Images — Part 3, Let’s Script It](https://medium.com/codex/css-reduces-the-need-for-images-part-3-lets-script-it-5a466ae5930a)
- [How CSS Is Reducing The Need For Images— Part 2, Eye Candy](https://medium.com/codex/how-css-is-reducing-the-need-for-images-part-2-eye-candy-bd5ee628e849)
- [How CSS Is Reducing The Need For Images — Let’s Style A Calculator](https://medium.com/codex/how-css-is-reducing-the-need-for-images-lets-style-a-calculator-ccf9332e56e)
- [CSS Has Supported Native “Mixins” For A DECADE!?!](https://medium.com/codex/css-has-supported-native-mixins-for-a-decade-e6c77fe28751)
- [The True Power Of CSS Columns](https://medium.com/codex/the-true-power-of-css-columns-2e620ad66282)
- [Light/Dark Templates With Scripting Off Graceful Degradation](https://medium.com/codex/light-dark-templates-with-scripting-off-graceful-degradation-2aa9c24fda2)
- [FFS Would You Clowns Learn To Write HTML Tables Properly!!!](https://medium.com/codex/ffs-would-you-clowns-learn-to-write-html-tables-properly-48801df59833)
- [Let’s Make A Better “Light / Dark” Toggle](https://medium.com/codex/lets-make-a-better-light-dark-toggle-760499a8bc82)
- [Please Tell Users When Your Application “Isn’t For Them”](https://medium.com/codex/please-tell-users-when-your-application-isnt-for-them-84e62c5da850)
- [So \<HGROUP\> Is Back In HTML 5, And Dumb As Ever!](https://medium.com/codex/so-hgroup-is-back-in-html-5-and-dumb-as-ever-c81e00f6320d)
- [Scripted \<INPUT\> Matching With Native Error Reporting](https://medium.com/codex/scripted-input-matching-with-native-error-reporting-8287dd7ac40a)
- [JavaScript’s “NaN” Is Dumbass!](https://medium.com/codex/javascripts-nan-is-dumbass-661a3a8e8d1a)
- [Responsive HTML/CSS Image Gallery Using “Columns”, No Extra Markup Needed!](https://medium.com/codex/responsive-html-css-image-gallery-using-columns-no-extra-markup-needed-f289236b2f17)
- [The Power Of Zero/False/Null/Empty On Success.](https://medium.com/codex/the-power-of-zero-false-null-empty-on-success-4eef779df748)
- [Let’s Talk HTML \<meta\> And \<link\>](https://medium.com/codex/lets-talk-html-meta-and-link-27fef51eeedf)
- [Aria Roles Are Placebo Code Bloat Garbage, Round 2](https://medium.com/codex/aria-roles-are-placebo-code-bloat-garbage-round-2-b6bd5fcba8b)
- [Modernizing My DOM Table Sort JavaScript](https://medium.com/codex/modernizing-my-dom-table-sort-javascript-d14f2034eafe)
- [Medium’s JavaScript Bloat, Gibberish Semantics, And Accessibility Failings](https://medium.com/codex/mediums-javascript-bloat-gibberish-semantics-and-accessibility-failings-130c9c657206)
- [Craigslist Is Not The Simple Design People Think It Still Is.](https://medium.com/codex/craigslist-is-not-the-simple-design-people-think-it-still-is-639d5ea2e0aa)
- [Windi CSS, Will The “Framework Stupid” Never End?](https://medium.com/codex/windi-css-will-the-framework-stupid-never-end-a44e0040e41)
- [New Features Don’t Mean Stop Using Old Ones Completely!](https://medium.com/codex/new-features-dont-mean-stop-using-old-ones-completely-eb0ec94e291a)
- [“MEDIA” The HTML Attribute Nobody Seems To Want To Use](https://medium.com/codex/media-the-html-attribute-nobody-seems-to-want-to-use-30766bf14beb)
- [Vuetify, More Proof Framework Are Ignorant Of HTML Basics.](https://medium.com/codex/vuetify-more-proof-framework-are-ignorant-of-html-basics-763253ee0a9c)
- [The /FAIL/ Of Tailwind, The Go-To For The Ignorant](https://medium.com/codex/the-fail-of-tailwind-the-go-to-for-the-ignorant-7b0aaea405bb)
- [Let’s Talk About Font Legibility: Shapes, Kerning, and Colours.](https://medium.com/codex/lets-talk-about-font-legibility-shapes-kerning-and-colours-ef9313896f0a)
- [Where, When, And When NOT To Use SVG!](https://medium.com/codex/where-when-and-when-not-to-use-svg-150d5a5d7592)
- [I Only Ever Seem To Have Two Types Of Coding Errors Now](https://medium.com/codex/i-only-ever-seem-to-have-two-types-of-coding-errors-now-6cd2bbb976ec)
- [Creating Custom Icon Webfonts](https://medium.com/codex/creating-custom-icon-webfonts-478a934c7ddf)
- [Styled Checkboxes And Radio Buttons With No JS and No Extra Markup!](https://medium.com/codex/styled-checkboxes-and-radio-buttons-with-no-js-and-no-extra-markup-e08a9ceda0e8)
- [Tailwind UI’s A Scam Part 2, Let’s Rewrite A Template!](https://medium.com/codex/tailwind-uis-a-scam-part-2-let-s-rewrite-a-template-28645a19c50c)
- [TailwindUI, And Here’s The Real Failwind Scam](https://medium.com/codex/tailwindui-and-heres-the-real-failwind-scam-b74357371ca5)
- [Bulma, Even More Ignorant Incompetent Framework Bullshit!](https://medium.com/codex/bulma-even-more-ignorant-incompetent-framework-bullshit-2e4557996655)
- [Bootcrap 5.2, Further Exploring The HTML Illiteracy Of Framework Developers.](https://medium.com/codex/bootcrap-5-2-further-exploring-the-html-illiteracy-of-framework-developers-5c114de05fb5)
- [Why Are Front-End Framework Makers Illiterate And Utterly Ignorant Of HTML And CSS?](https://medium.com/codex/why-are-front-end-framework-makers-illiterate-and-utterly-ignorant-of-html-and-css-5d4ba515163c)
- [The Problem With “Code Smells?”](https://medium.com/codex/the-problem-with-code-smells-8c801915c2f3)
- [Broken Website Development And Management Mindsets](https://medium.com/codex/broken-website-development-and-management-mindsets-3b8c903a4515)
- [Goodbye Internet Explorer](https://medium.com/codex/goodbye-internet-explorer-1e668a2a8e5e)
- [Even Better Styled HTML/CSS Checkboxes](https://medium.com/codex/even-better-styled-html-css-checkboxes-7e9345b5bffd)
- [Stop Putting Style, Scripts, BASE64 Images And SVG In Your Markup!](https://medium.com/codex/stop-putting-style-scripts-base64-images-and-svg-in-your-markup-c2728413eb3a)
- [Are ARIA-Roles Ignorant Code-Bloat Manure?](https://medium.com/codex/are-aria-roles-ignorant-code-bloat-manure-97b3ad747a9f)
- [Why I Walked Away From Three Possible Contracts In A Row](https://medium.com/codex/why-i-walked-away-from-three-possible-contracts-in-a-row-16a5ec28d3ef)
- [Stop Looking For Alternatives If You’ve Not Explored What Already Is!](https://medium.com/codex/stop-looking-for-alternatives-if-youve-not-explored-what-already-is-9a0497724098)
- [What Was So “Wrong” With HTML 3.2](https://medium.com/codex/what-was-so-wrong-with-html-3-2-6fb208df8681)
- [PHP Is Not “Dying” You Clickbait Wankers!](https://medium.com/codex/php-is-not-dying-you-clickbait-wankers-52aff2c46e6f)
- [This “Two Dozen Favicons” Rubbish Is Getting Out Of Control](https://medium.com/codex/this-two-dozen-favicons-rubbish-is-getting-out-of-control-ba611467784e)
- [Learning JS Modules & Classes Part 4 : Refactoring, Cleanup, Bouncy-Balls, Time Scaling.](https://medium.com/codex/learning-js-modules-classes-part-4-refactoring-cleanup-bouncy-balls-time-scaling-466945ad8784)
- [JavaScript Classes Are NOT Just “Syntactic Sugar”](https://medium.com/codex/javascript-classes-are-not-just-syntactic-sugar-2361c0e35d2)
- [Learning JS Modules & Classes Part 3 : Creating Our Canvas Render Lists](https://medium.com/codex/learning-js-modules-classes-part-3-creating-our-canvas-render-lists-a1c29b9b8046)
- [Learning JS Classes and Modules Part 2 : Feature Detection](https://medium.com/codex/learning-js-classes-and-modules-part-2-feature-detection-8e11b645bcb0)
- [Learning JavaScript Classes, Modules, And Other Modernizations](https://medium.com/codex/learning-javascript-classes-modules-and-other-modernizations-369c4ecaec04)
- [Why The EU’s GDPR Is So Dumbass](https://medium.com/codex/why-the-eus-gdpr-is-so-dumbass-6f8ecd99ef9f)
- [Those Are NOT “Utility Classes” — Even More Failwind Stupidity!](https://medium.com/codex/those-are-not-utility-classes-even-more-failwind-stupidity-1361754e41c9)
- [Using FormData And Enhancing Forms With JavaScript](https://medium.com/codex/using-formdata-and-enhancing-forms-with-javascript-eddc377e83d5)
- [Flowbite? More Like Totally Bites. More Inanity From Failwind’s Bargain Basement!](https://medium.com/codex/flowbite-more-like-totally-bites-more-inanity-failwinds-bargain-basement-7d4defba4ce1)
- [SSMPL Part III, Body / Content](https://medium.com/codex/ssmpl-part-iii-body-content-4ac284627d21)
- [SSMPL Part II — Making The Outer Markup Structure Of My Pipedream](https://medium.com/codex/ssmpl-part-ii-making-the-outer-markup-structure-of-my-pipedream-232a9905ccc3)
- [SSMPL : A Wishful Thinking HTML Replacement Proposal.](https://medium.com/codex/ssmpl-a-wishful-thinking-html-replacement-proposal-1e11e8d86bf6)
- [Progressive Enhancement Part 5, Media Queries and Finishing Touches](https://medium.com/codex/progressive-enhancement-part-5-media-queries-and-finishing-touches-d0661b5a5b)
- [Progressive Enhancement Part 4, Desktop Layout FIRST](https://medium.com/codex/progressive-enhancement-part-4-desktop-layout-first-125f546eaa41)
- [Progressive Enhancement Part 3, Getting A Solid Baseline Before Layout.](https://medium.com/codex/progressive-enhancement-part-3-getting-a-solid-baseline-before-layout-d6dfd1c87ae5)
- [Progressive Enhancement Part 2, Semantic Markup](https://medium.com/codex/progressive-enhancement-part-2-semantic-markup-e61dcea0ec25)
- [Progressive Enhancement: Accessible Web Design On A Silver Platter](https://medium.com/codex/progressive-enhancement-accessible-web-design-on-a-silver-platter-241ab262284b)
- [Building A More Accessible And Simpler “Hamburger” Menu](https://medium.com/codex/building-a-more-accessible-and-simpler-hamburger-menu-f6d681a7e671)
- [JavaScript “For” Loop Techniques You Might Not Know](https://medium.com/codex/javascript-for-loop-techniques-you-might-not-know-cd543bc9931c)
- [InnerHTML vs. DOM Speed: I Was Wrong, And Right?](https://medium.com/codex/innerhtml-vs-dom-speed-i-was-wrong-and-right-41d0e06f2b3b)
- [Material UI: Framework Stupidity That Keeps On Giving](https://medium.com/codex/material-ui-framework-stupidity-that-keeps-on-giving-504830a98ad4)
- [Pay Attention To What JS Methods Return!](https://medium.com/codex/pay-attention-to-what-js-methods-return-501a9c93ff81)
- [We No Longer Need IIFE? Let/Const To The Rescue!](https://medium.com/codex/we-no-longer-need-iife-let-const-to-the-rescue-d08a5f37a1af)
- [“Semantic UI” Doesn’t Even Use Semantic Markup!](https://medium.com/codex/semantic-ui-doesnt-even-use-semantic-markup-7d311da1530e)
- [How Abbreviations, Acronyms, and Jargon Oft Ruin Accessibility!](https://medium.com/codex/how-abbreviations-acronyms-and-jargon-oft-ruin-accessibility-a0c85075dde)
- [Responsive Layouts Without Media Queries!](https://medium.com/codex/responsive-layouts-without-media-queries-5d7fd989be72)
- [Pure.CSS? More Like Pure Junk](https://medium.com/codex/pure-css-more-like-pure-junk-1ec2d26a1122)
- [Tailwind to Vanilla #2 — Two Shining Examples](https://medium.com/codex/tailwind-to-vanilla-2-two-shining-examples-262b640e044d)
- [More Tailwind To Vanilla Component Rewrites — #1 Of Who Knows How Many](https://medium.com/codex/more-tailwind-to-vanilla-component-rewrites-1-of-who-knows-how-many-36e1ff5b6bd6)
- [Stop Fighting The Reason CSS Exists With These Dumbass “Frameworks”](https://medium.com/codex/stop-fighting-the-reason-css-exists-with-these-dumbass-frameworks-91732f5993c7)
- [Web Accessibility Made Easy](https://medium.com/codex/web-accessibility-made-easy-c4f80490300b)
- [JavaScript Method Chaining — It’s All So STUPID!](https://medium.com/codex/javascript-method-chaining-its-all-so-stupid-4236e5c64370)
- [Thinking In React — SOMEBODY’s Not Thinking](https://medium.com/codex/thinking-in-react-somebodys-not-thinking-17a08b7ddc01)
- [Convincing People That Web Accessibility Matters](https://medium.com/codex/convincing-people-that-web-accessibility-matters-3e1b5925cd91)
- [What I’ve Learned In Over Four Decades Of Programming](https://medium.com/codex/what-ive-learned-in-over-four-decades-of-programming-58034aca4868)
- [From The Bootstrap Garbage Bin: “Sticky Footer” and “Pricing”](https://medium.com/codex/from-the-bootstrap-garbage-bin-sticky-footer-and-pricing-15291dea6a78)
- [Technical Debt: Let’s Talk Actual Causes](https://medium.com/codex/technical-debt-lets-talk-actual-causes-ac5d3b814d9)
- [Bootstrap’s Garbage Bin Overflows! CSS For A Vanilla Rewrite Of Their “Blog” Template.](https://medium.com/codex/bootstraps-garbage-bin-overflows-css-for-a-vanilla-rewrite-of-their-blog-template-43d818ca38d1)
- [Bootstrap’s Garbage Bin Overflows! Rewriting Their Blog Template As Vanilla Code](https://medium.com/codex/bootstraps-garbage-bin-overflows-rewriting-their-blog-template-as-vanilla-code-22539acaa68e)
- [Why I Think React Is Junk, Part III](https://medium.com/codex/why-i-think-react-is-junk-part-iii-a69d0985e230)
- [WEBP, AVIF, and JPEG XL, Better Image Formats For Websites](https://medium.com/codex/webp-avif-and-jpeg-xl-better-image-formats-for-websites-31df8e48c507)
- [Single Page Apps: Placebo Junk?](https://medium.com/codex/single-page-apps-placebo-junk-30c5f57bc5a5)
- [Marketing Execs Vs. The Web: Stop Fighting Battles You Already Won!](https://medium.com/codex/marketing-execs-vs-the-web-stop-fighting-battles-you-already-won-170e4ce5f6bc)
- [Web Accessibility And Images](https://medium.com/codex/web-accessibility-and-images-aa6ec2ad6eb1)
- [Web Design Isn’t Just Art](https://medium.com/codex/web-design-isnt-just-art-ee7bd9a8420b)
- [So You Want To Make Your Website Faster?](https://medium.com/codex/so-you-want-to-make-your-website-faster-d2a00db39097)
- [The Biggest Problem With HTML? Developers, DEVELOPERS, developers!](https://medium.com/codex/the-biggest-problem-with-html-developers-developers-developers-f5aa177f0391)
- [Let’s Document The “Non-Tailwind Starter Kit Rewrite” 2 of 2: CSS](https://medium.com/codex/lets-document-the-non-tailwind-starter-kit-rewrite-2-of-2-css-5d600e9ede24)
- [Let’s Document The “Non-Tailwind Starter Kit Rewrite” 1 of 2: The Markup](https://medium.com/codex/lets-document-the-non-tailwind-starter-kit-rewrite-1-of-2-the-markup-584d141b7462)
- [More Tailwind Junk: The “Starter Kit”](https://medium.com/codex/more-tailwind-junk-the-starter-kit-6bf4a77a50f4)
- [I Think React Is Junk, Round Two](https://medium.com/codex/i-think-react-is-junk-round-two-5cb80c5d82b3)
- [LESS / SASS / SCSS Are Junk Too](https://medium.com/codex/less-sass-scss-are-junk-too-bda0541251c2)
- [The 7 Propaganda Techniques And How They Sucker Web Developers.](https://medium.com/codex/the-7-propaganda-techniques-and-how-they-sucker-web-developers-cd03333b2f0b)
- [Tailwind: The New King](https://medium.com/codex/tailwind-the-new-king-6a9908097da8)
- [Part Of Why I Think React Is Junk](https://medium.com/codex/part-of-why-i-think-react-is-junk-e4db95e15ef4)
- [CSS Character Styling Using Background-Clip](https://levelup.gitconnected.com/css-character-styling-using-background-clip-a1c512ad6d20)
- [HTML / CSS / JavaScript Password Show And Hide](https://medium.com/codex/html-css-javascript-password-show-and-hide-7c3e3a473baf)
- [Making HTML 5 Numeric Inputs Only Accept Integers](https://medium.com/codex/making-html-5-numeric-inputs-only-accept-integers-d3d117973d56)
- [React And Its Ilk Are NOT “Accessible”](https://levelup.gitconnected.com/react-and-its-ilk-are-not-accessible-d46b46c34d37)
- [Why Presentational Classes for HTML/CSS Are Ignorant Garbage](https://medium.com/codex/why-presentational-classes-for-html-css-are-ignorant-garbage-bcfdb02ec397)
- [Overcoming CSS Not Calculating Auto-Height For Transitions](https://medium.com/codex/overcoming-css-not-calculating-auto-height-for-transitions-f98a7e062f07)
- [Semantic Markup Probably Doesn’t Mean What You Think!](https://levelup.gitconnected.com/semantic-markup-probably-doesnt-mean-what-you-think-9e44d2439b18)
- [BEM is DUMB. Don’t Use Mostly Borked](https://levelup.gitconnected.com/bem-is-dumb-dont-use-mostly-borked-8fa859423ee5)
- [JavaScript Table Sorting (Part 2 of 2) — Enhancement!](https://levelup.gitconnected.com/javascript-table-sorting-part-2-of-2-enhancement-18fe607842b6)
- [JavaScript Table Sorting (Part 1 of 2) — Start Out Simple](https://levelup.gitconnected.com/javascript-table-sorting-part-1-of-2-start-out-simple-1df3e0be8d4e)
- [PHP Array Functions and C Syntax Loop Methods Few People Even Know.](https://levelup.gitconnected.com/php-array-functions-and-c-syntax-loop-methods-few-people-even-know-33c198782a55)
- [HTML/CSS “Analog Clock” With Minimal Javascript](https://levelup.gitconnected.com/html-css-analog-clock-with-minimal-javascript-9dcf9a16e079)
- [HTML 5 and the W3C, Going to Hell in a Handbasket](https://deathshadow.medium.com/html-5-and-the-w3c-going-to-hell-in-a-handbasket-6a9f9fda7226)
- [The “Live DOM” Is Not “Slow”, “Bad”, Or “Wrong”. Web Developers Are.](https://levelup.gitconnected.com/the-live-dom-is-not-slow-bad-or-wrong-web-developers-are-2bf86c3b9e2e)
- [Accessible Fonts: Please, STOP Using PX For Screen!](https://levelup.gitconnected.com/accessible-fonts-please-stop-using-px-for-screen-f0df20efcf8c)
- [HTTP 2 Push: Fact? Fiction? Placebo?](https://levelup.gitconnected.com/http-2-push-fact-fiction-placebo-746cee7e3bdf)
- [Stop Making Incomplete Inaccessible Forms!](https://medium.com/codex/stop-making-incomplete-inaccessible-forms-6b8e38a690ff)
- [CSS Layouts — Using Flex-Wrap To Get Off The Grid](https://levelup.gitconnected.com/css-layouts-using-flex-wrap-to-get-off-the-grid-d7d6d279cfc9)
- [Stop arguing over the use of loops and side effects in your code](https://javascript.plainenglish.io/bad-loops-too-many-function-concerns-and-side-effects-just-more-obtuse-addle-minded-1acc3062c7c0)
- [“The CSS Universal Selector Is Slow And Should Be Avoided” — Yet Another Lie!](https://levelup.gitconnected.com/the-css-universal-selector-is-slow-and-should-be-avoided-yet-another-lie-eb4d15f4c320)
- [Automatic Conversion To Local Time Client-Side With JavaScript](https://levelup.gitconnected.com/automatic-conversion-to-local-time-client-side-with-javascript-1b7c27e8b6f2)
- [Styled Checkboxes and Radio Buttons Using Minimal HTML and No JavaScript](https://levelup.gitconnected.com/styled-checkboxes-and-radio-buttons-using-minimal-html-and-no-javascript-6ec6697ed23c)
- [Animated Submit/Loading Buttons With Minimal Markup](https://levelup.gitconnected.com/animated-submit-loading-buttons-with-minimal-markup-3f7d4f255527)
- [“Responsive” Font-Size Using Vanilla CSS](https://levelup.gitconnected.com/responsive-font-size-using-vanilla-css-51f81fe999db)
- [“Don’t Reinvent the Wheel” and Other Web Developer Cop-outs](https://medium.com/codex/dont-reinvent-the-wheel-and-other-web-developer-cop-outs-ed9dc4d6c9e3)
- [Enhancing HTML 5 Lazy Loading With CSS and Minimal JavaScript.](https://levelup.gitconnected.com/enhancing-html-5-lazy-loading-with-css-and-minimal-javascript-afe274088f0b)
- [Collapsible Sections With or Without JavaScript](https://levelup.gitconnected.com/collapsible-sections-with-or-without-javascript-3fd871955a9d)
- [Working Selectable “Rating Stars” Without JavaScript FIRST, Then Enhance It With Scripting.](https://levelup.gitconnected.com/working-selectable-rating-stars-without-javascript-first-then-enhance-it-with-scripting-f9d61876c850)
- [“Putting Above the Fold CSS in the Markup Makes Your Page Load Faster” — At BEST a Half Truth!](https://levelup.gitconnected.com/putting-above-the-fold-css-in-the-markup-makes-your-page-load-faster-at-best-a-half-truth-4103f9150128)
- [Scalable “Styled” Checkboxes Using Just CSS. It’s Called EM, Use ‘Em!](https://levelup.gitconnected.com/scalable-styled-checkboxes-using-just-css-its-called-em-use-em-db21bae5f216)
- [Day/Night Colour Switching Using CSS3 Variables and Minimal Vanilla JavaScript](https://levelup.gitconnected.com/day-night-colour-switching-using-css3-variables-and-minimal-vanilla-javascript-a54fa36c550f)
- [“CSS Selectors/Combinators are Slow, Classes are Fast” — They’re Lying To You!](https://levelup.gitconnected.com/css-selectors-combinators-are-slow-classes-are-fast-theyre-lying-to-you-827ff7d15203)
- [Modal Dialog Driven Websites Without JavaScript](https://levelup.gitconnected.com/modal-dialog-driven-websites-without-javascript-16e858615780)
- [Tabbed Interfaces Without JavaScript](https://levelup.gitconnected.com/tabbed-interfaces-without-javascript-661bab1eaec8)
- [Bootcrap 5, and the Derp Goes On…](https://deathshadow.medium.com/bootcrap-5-and-the-derp-goes-on-e2d8be2c5c1e)
- [Closure — You Keep On Using That Word](https://deathshadow.medium.com/closure-you-keep-on-using-that-word-348039c2fa22)
- [News Flash — You’ve Probably Been Using HTML Wrong.](https://levelup.gitconnected.com/news-flash-youve-probably-been-using-html-wrong-2dfb62755280)
- [Accessibility 101 — Good Client-side JavaScript Should ENHANCE an Already Working Page, NOT Be the…](https://medium.com/codex/accessibility-101-good-client-side-javascript-should-enhance-an-already-working-page-not-be-the-bf92741d2310)
- [Base64 is NOT a modern 64 bit technique, it’s a 6 bit (64 value) compatibility translation for…](https://deathshadow.medium.com/base64-is-not-a-modern-64-bit-technique-its-a-6-bit-64-value-compatibility-translation-for-4e65450aa823)
- [Stop turning “avoid because” or “when appropriate” into “never use the alternative”](https://medium.com/codex/stop-turning-avoid-because-or-when-appropriate-into-never-use-the-alternative-fa42e72d02d2)
- [HTML / CSS “frameworks” — Monuments to Ignorance, Incompetence, and Ineptitude.](https://medium.com/swlh/html-css-frameworks-monuments-to-ignorance-incompetence-and-ineptitude-4c1db2571de9)
- [Stop using Array.forEach for everything! “for/of”, USE IT!](https://deathshadow.medium.com/stop-using-array-foreach-for-everything-for-of-use-it-c481434e3f3)

### The old site, read in full (23)

- [Minimalist Semantic Markup](https://web.archive.org/web/20151221155750/http://www.cutcodedown.com:80/article/minimalist_semantic_markup)
- [Progressive Enhancement, introduction](https://web.archive.org/web/20151221155755/http://www.cutcodedown.com:80/article/progressive_enhancement)
- [Progressive Enhancement, part 1](https://web.archive.org/web/20160418160053/http://www.cutcodedown.com:80/article/progressive_enhancement_part1)
- [Progressive Enhancement, part 2](https://web.archive.org/web/20160420123758/http://www.cutcodedown.com:80/article/progressive_enhancement_part2)
- [Progressive Enhancement, part 3](https://web.archive.org/web/20160420123842/http://www.cutcodedown.com:80/article/progressive_enhancement_part3)
- [Progressive Enhancement, part 4](https://web.archive.org/web/20160421195110/http://www.cutcodedown.com:80/article/progressive_enhancement_part4)
- [What’s wrong with HTML 5](https://web.archive.org/web/20151220013138/http://www.cutcodedown.com:80/article/whats_wrong_with_HTML_5)
- [What’s wrong with your website, index](https://web.archive.org/web/20151221155805/http://www.cutcodedown.com:80/article/whats_wrong_with_YOUR_website_index)
- [What’s wrong with your website, part 1](https://web.archive.org/web/20160104185653/http://www.cutcodedown.com:80/article/whats_wrong_with_YOUR_website_part1)
- [What’s wrong with your website, part 2](https://web.archive.org/web/20160104171951/http://www.cutcodedown.com:80/article/whats_wrong_with_YOUR_website_part2)
- [What’s wrong with your website, part 3](https://web.archive.org/web/20160104185720/http://www.cutcodedown.com:80/article/whats_wrong_with_YOUR_website_part3)
- [What’s wrong with your website, part 4](https://web.archive.org/web/20151227021119/http://www.cutcodedown.com:80/article/whats_wrong_with_YOUR_website_part4)
- [HTML, CSS and JS frameworks](https://web.archive.org/web/20151222064550/http://www.cutcodedown.com:80/article/HTML_CSS_and_JS_frameworks)
- [IE 8 and earlier](https://web.archive.org/web/20151222064555/http://www.cutcodedown.com:80/article/IE8_and_earlier)
- [Tutorial: modal dialogs](https://web.archive.org/web/20170307200338/http://www.cutcodedown.com:80/tutorial/modalDialogs)
- [Tutorial: mobile menu](https://web.archive.org/web/20160106100616/http://www.cutcodedown.com:80/tutorial/mobileMenu)
- [Tutorial: forms, part 1](https://web.archive.org/web/20160313201943/http://www.cutcodedown.com:80/tutorial/forms_part1)
- [Tutorial: rating stars](https://web.archive.org/web/20160104165948/http://www.cutcodedown.com:80/tutorial/ratingStars)
- [Minimalist, explained (blog)](https://web.archive.org/web/20160821091753/http://www.cutcodedown.com:80/blog/20151218.minimalist_explained)
- [Modal dialogs without JavaScript (blog)](https://web.archive.org/web/20191113143929/http://www.cutcodedown.com:80/blog/20170302.modal_dialogs_without_javascript)
- [The hidden attribute, finally (blog)](https://web.archive.org/web/20210508223047/http://www.cutcodedown.com:80/blog/20181226.The_Hidden_Attribute_-_Finally)
- [TFOOT and TBODY (blog)](https://web.archive.org/web/20210922194301/http://www.cutcodedown.com:80/blog/20190117.TFOOT_and_TBODY_-_W3C_goes_full_Pakled)
- [ARIA roles, why do these exist (blog)](https://web.archive.org/web/20190818195637/http://www.cutcodedown.com:80/blog/20190812.ARIA_Roles_-_Why_do_these_exist)

### The old site, read in part (2)

- [Tools of the trade](https://web.archive.org/web/20151221155800/http://www.cutcodedown.com:80/article/tools_of_the_trade): about the first 6,000 characters
- [CSS tile sheets](https://web.archive.org/web/20160313201915/http://www.cutcodedown.com:80/tutorial/css_tile_sheets): nearly all

### Demo source files (10)

All read whole except the last.

- [Modal site, HTML](https://web.archive.org/web/20201125135506/https://cutcodedown.com/for_others/medium_articles/modalSite/modalSite.html)
- [Tabs without script, HTML](https://web.archive.org/web/20201125141724/https://cutcodedown.com/for_others/medium_articles/tabsWithoutJS/tabs.html)
- [Tabs without script, CSS](https://web.archive.org/web/20231005035821/https://cutcodedown.com/for_others/medium_articles/tabsWithoutJS/tabs.screen.css)
- [Rating stars](https://web.archive.org/web/20201204052307/https://cutcodedown.com/for_others/medium_articles/ratingStars/ratingStars.JSEnhancement.html)
- [Mobile menu](https://web.archive.org/web/20231005035925/https://cutcodedown.com/for_others/medium_articles/mobileMenuActiveButton/menu.html)
- [Product cards](https://web.archive.org/web/20230227085947/https://cutcodedown.com/for_others/medium_articles/productCards/rewrite.html)
- [Pricing](https://web.archive.org/web/20231005035853/https://cutcodedown.com/for_others/medium_articles/purePrices/pricing.html)
- [Video facade script](https://web.archive.org/web/20231005035829/https://cutcodedown.com/for_others/medium_articles/videoFacades/facade.js)
- [Switches](https://web.archive.org/web/20201203111725/https://cutcodedown.com/for_others/medium_articles/checkboxes/switches.html)
- [Table sort (the head of the table only)](https://web.archive.org/web/20231005043123/https://cutcodedown.com/for_others/medium_articles/tableSort/robust/tableSort.html)

### On the profile, not opened (30)

Skipped because the title is not about web development, or does not say.

- [Rabbit R1: If Theranos Was A Division Of Fisher Price](https://medium.com/p/6784a54d7590)
- [STOP Saying “Respect” When You Mean “Civility”, “Geniality”, Or Worse “STFU”](https://medium.com/p/13b8f86a8b3d)
- [YouTube vs. Adblock : Futility Evolved](https://medium.com/p/63a411cb4cf0)
- [Intel’s Ongoing Marketing Stupidity : They Are Afraid, And Panicking.](https://medium.com/p/7177417e20a3)
- [Astigmata : My Monospace Programming Font](https://medium.com/p/b28ccfa9b025)
- [Was Agile Bullshit All Along? Almost Yes.](https://medium.com/p/16219619a58b)
- [Project Managers Do Us All A Favor And MANAGE!](https://medium.com/p/966747bcd71)
- [My Take On The “Unity” Fiasco](https://medium.com/p/2ffc2969e7e)
- [How Content “Theft” Isn’t Always Bad!](https://medium.com/p/209e7ce2d689)
- [One Simple Change In Windows Could Have Prevented The Linus Media Group Hack!](https://medium.com/p/8fcd20ee91d1)
- [America’s Unhealthy Obsession With Arbitrary Societal Norms](https://medium.com/p/21198197db67)
- [Understanding American Conservatives](https://medium.com/p/4143e667df6b)
- [I Think I’m Done Freelance Consulting](https://medium.com/p/ec9c81fbb218)
- [Let Me Tell You Something About Apple.](https://medium.com/p/3a240bba53fc)
- [“Strange New Worlds” Pissing Off Conservatives? GOOD!](https://medium.com/p/65f67453d5f7)
- [In America it's a legitimate problem, as the number of ghost guns goes up, particularly in pistols.](https://medium.com/p/e8e90442a00b)
- [It's by no means off at an angle from the topic.](https://medium.com/p/f12ba83ae743)
- [Why Most Liberals Fail At Fighting America’s Firearm Fetish](https://medium.com/p/b3a4cef982b0)
- [Manipulative Language, Historical Lies, Popularist Fictions… More Critical Thinking Is Required.](https://medium.com/p/8befd3c18a2f)
- [Facts Can Be Used To Lie — A Lesson In Critical Thinking](https://medium.com/p/a961fe2f949c)
- [Let’s Talk About “Professionalism”](https://medium.com/p/9c94b0089a9c)
- [You get ONE clap for using James from Metalligreed (I mean FFS, he sets himself on FIRE and Axel…](https://medium.com/p/a2e6a3c41c96)
- [Tired Of People Getting Offended By Things They Don’t Even Understand!](https://medium.com/p/cf8e1fac2ab3)
- [Is Agile Bullshit? ALMOST. It’s A People Problem!](https://medium.com/p/1a8014e58800)
- [Misadventures In Buying And Customizing An E-Bike](https://medium.com/p/4876b66e3172)
- [Sadly, I think in this article you are being painfully naive about human nature.](https://medium.com/p/4b0b9469c20d)
- [— edit / addendum— And laugh being the joker I was responding to banned me from replying or…](https://medium.com/p/a41a4603a9b1)
- [Stop Contradicting, Start Refuting.](https://medium.com/p/bef7b463c1ae)
- [Why Intel’s 2021 Computex Keynote Feels Like Gibberish](https://medium.com/p/a8ce29e18c9)
- [About Those “Rights” Conservatives Are Screaming About](https://medium.com/p/9f9e66b6150b)
