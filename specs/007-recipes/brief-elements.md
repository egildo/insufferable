# The brief for the element pages

For somebody who has read nothing else. The 42 pages are `src/components/<element>.md`. People reach one from a list, by a name they know, and often it is the wrong name: they open the menu's page to make a site's navigation. So every page now says at its top when not to use the element, and where to go instead.

## How every page opens

In this order, a blank line between, each part one line of Markdown. `node --test --test-name-pattern='^9' test/standard.test.ts` holds it.

1. `# The name`, as it is.
2. **What it is**, one paragraph: the HTML it is made of, and what it is for, in the words of somebody who does not know the name. Most pages have a good one. Keep it, and add what it is for where that is missing. It begins with a word or with `` `<``.
3. **When not**, one paragraph that begins `**When not.** `, sixty words at most after those two.
4. **The recipes**, one line that begins `In plain HTML, with what was tried: `, if there are any.
5. The first sample, and the rest of the page as it is.

## The paragraph “When not”

**Name the situation in which people reach for this by mistake, and what to write then.** One to three sentences. A model, from the tabs:

> **When not.** For a passage that somebody will link to, search or print: that is a heading or a [disclosure](./disclosure.md). A place with an address of its own is a [link](./link.md). One answer out of a few, in a form, is a group of radio buttons, which the [segmented control](./segmented.md) draws.

- **The real mistake, not every mistake.** One near miss or two, three at most. What do people confuse it with, looking only at a picture of it?
- **Every “not this” has its “but this”**, with a link to the page beside it, `./popover.md`. Where the other thing is plain HTML with no page here, name the element in backticks.
- **True in every case, or hedged with the fact that decides.** “For three choices, use radio buttons” is false where there is no room. “Where the choices should be seen side by side” decides.
- **Take it from somewhere.** In this order: the page itself, which often says it lower down; the recipe; [the manual](../../manual.md), section 5; a standard. Your report gives the source of each. Invent no rule. If nothing competes with the element, say what people do badly with it instead: an icon beside a word that says the same, a card round every section.
- **Said once.** If the page says it lower down, move it up and take it out below, with any fact it carried kept in its place. Do not leave two versions.
- **The neighbours agree.** If the popover sends people to the dialog for what must be answered, the dialog sends them to the popover for what may be left.

## The line of recipes

It is on 21 pages already, somewhere lower: move it up, whole. Then look through [the index](../../docs/recipes/README.md) for a recipe that answers what somebody on this page is likely to ask, and add it: the button's page has no line, and [sent twice](../../docs/recipes/sent-twice.md) is about a button. Open a recipe before you link to it, and link only where the reader would be glad of it: four at most on a page that has none now. Keep the address in the form the others have, `https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/<page>.md`, since the package ships these pages and not the recipes. The link's words are the recipe's title, its first letter small.

## And while you are there

- **Where a recipe and the page disagree, one is wrong.** The recipes were tried in three engines on 1 January 2027, with a check each; the page is about our element, which may truly differ. Look at the element's code, its `.ts` and `.css`. Mend the page if it is the page. If it is the recipe or the code, touch nothing and report it with both places.
- **A sentence that only makes sense to whoever built the kit**, in the part you touch, gets its plain words. Leave the rest of the page alone: no rewriting, no new sections, and no heading, since another test holds them.
- Do not touch the line `Its page is [`dev/…`]…`, which a test needs.

## The words

Short sentences, one idea each. British spelling. No em dashes, no “I”. Say what the person is trying to do, not what the component offers. Explain a technical word in a clause, or do without it.

## For the checker

Read the paragraphs of all the pages together, before anything else. For each, **try to find the case in which somebody follows it and ends up worse off**, or in which its “but this” is itself wrong by that page's own paragraph. Then check: the fact that decides is really the one in the recipe; the link goes where its words say; two neighbours do not send the person back and forth; the sentence moved up is gone below, and nothing it carried was lost (`git diff` shows). Mend what is wrong, in the same few words.
