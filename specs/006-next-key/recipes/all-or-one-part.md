# Show me all of it, or let me open the part I want

“How does the Spanish paste differ from the Portuguese?” She needs two passages. “I am making the Spanish one.” He needs one, and the others are in his way. The page rarely knows which of them has come, so one fact decides: **does what you chose still work for the reader who needs two?**

| Who comes | What to give | What it costs |
| --- | --- | --- |
| Most need most of it, or read it in order | Everything on the page, under headings, with links to them at the top | A long scroll |
| They compare a few facts | A table of those facts | The method does not fit in it |
| Most want one part, some want two | Separate folds, `details` without a `name` | A press for each part, and one line of CSS for paper |
| Each wants exactly one, and the parts are short | The same. Folds sharing a `name` save a little height | Two can never be open. Opening one closes what somebody was reading |
| They change the view of a tool, and nobody will link to it, search it or print it | Tabs | Everything in the next table |

The near miss is a closed fold and a tab panel that is not in front. Both show a title and hide a passage. A link into the fold opens it. A link into the panel changes the address and shows nothing.

If the words lead somewhere with an address of its own, they are links: see [A place, an answer or a view](./place-answer-or-view.md). If the passage helps someone fill in a field, see [Explain this while I keep typing](./explain-while-i-type.md).

## What each one keeps

The same three recipes were arranged five ways on [one page](./all-or-one-part.html). The distance is between the Portuguese and the Spanish sugar, in a window 700 px high.

| | A link reaches Spain | Find | On paper | Without script | Portugal and Spain together |
| --- | --- | --- | --- | --- | --- |
| Everything on the page | yes | yes (reasoned) | all | the same | 478 px apart in a wide window; 718 on a phone, so one is out of sight |
| Separate folds | yes | yes (read) | the open ones; all, with the rule below | the same | 286 px, 406 on a phone, with Italy closed between them |
| Folds sharing a `name` | yes, and it closes yours | yes (read) | the open one; all, with the rule | the same | never |
| Tabs | no | no (reasoned) | the selected one | all of it shows, and the link works | never |
| Table | not tried | yes (reasoned) | all | the same | 82 px, 106 on a phone |

Separate folds beat the open page on distance only because a closed Italy is short. Two long passages will not fit in one window in any arrangement here. That is what the table is for.

## The document

The figures are in a table, for the reader who compares. The methods are in folds, for the one who cooks.

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Quince paste, three ways</title>
<style>
  details :target { scroll-margin-block-start: 8rem }
  @media print { details::details-content { content-visibility: visible } }
</style>
<main>
  <h1>Quince paste, three ways</h1>
  <p>With a sheep's cheese, make <a href="#spain">the Spanish one</a>.</p>

  <table>
    <caption>For each kilogram of pulp</caption>
    <thead><tr><th scope="col">Country</th><th scope="col">Sugar</th><th scope="col">Time</th></tr></thead>
    <tbody>
      <tr><th scope="row">Portugal</th><td>900 g</td><td>1 h 30 min</td></tr>
      <tr><th scope="row">Italy</th><td>700 g</td><td>2 h</td></tr>
      <tr><th scope="row">Spain</th><td>800 g</td><td>1 h</td></tr>
    </tbody>
  </table>

  <h2>The method</h2>
  <details>
    <summary>Portugal</summary>
    <div id="portugal">
      <p>Cook the quinces whole, then peel them. Stir the pulp into a thick syrup.</p>
    </div>
  </details>
  <details>
    <summary>Italy</summary>
    <div id="italy">
      <p>Simmer the quarters with lemon. Weigh the pulp before you add the sugar.</p>
    </div>
  </details>
  <details>
    <summary>Spain</summary>
    <div id="spain">
      <p>Peel first. Cook with one glass of water, blend, then add the sugar.</p>
    </div>
  </details>
</main>
```

**The `id` goes inside the fold, after the `summary`.** On the `details`, on the `summary` or on a heading in the `summary`, the link arrives and opens nothing, and no error says so. This is [the standard's rule](https://html.spec.whatwg.org/multipage/interaction.html#ancestor-revealing-algorithm): a target opens the folds it lies in, and none of those three lies in the part that folds. The `div` is there only to carry the `id`; a paragraph could carry it as well.

**The first line of CSS keeps the title in view.** A link brings its target to the top of the window, so the word “Spain”, just above, is cut off. The margin must be taller than the summary. With a longer title, which wrapped at 320 px, `3rem` failed and `8rem` held. A title of more than three lines may need more.

**The second line puts closed folds on paper.** Nobody can press a sheet of paper. The kit has this line and the one above, so a page with its stylesheet needs neither. For a quiz, whose answers must stay hidden, give that fold `class="answers"` and add an exception:

```css
@media print { .answers:not([open])::details-content { display: none } }
```

A script that opens the folds before printing is the lesser answer. The plain one lost the passage that was already open in a group sharing a `name`.

**Keep the folds apart.** Do not give them one `name`, and do not nest folds that share one: the standard [forbids the nesting](https://html.spec.whatwg.org/multipage/interactive-elements.html#the-details-element), and a link then opens only the outer fold.

## What happens

There is no script. The browser writes `open` on the `details`, and nobody else needs to.

| She does | It happens |
| --- | --- |
| Follows the link, or arrives with `#spain` in the address | Spain opens, its title in view. The next Tab starts from the passage |
| Closes Spain, then follows the same link | It opens again |
| Opens Portugal too | Both stay open |
| Goes Back after the link | She returns to the top, where the link is. Spain stays open |
| Reloads | The folds she opened close again. The one named in the address opens in Firefox and WebKit. In Chromium it may stay closed, and the link opens it |
| Prints | All three methods. The screen is unchanged. The small arrows still say closed |

Chromium's reload is uneven. The same page opened Spain on some reloads and not on others, and never when the page stood at its top. I would leave it: the title is there to press.

With a shared `name`, the title she presses moves up by the height of what closes above it. After a passage of 1,200 px it left the window every time. After three lines it left when pressed near the top.

## When it must be a panel

This is the exception, for an app whose tabs are right and which still has a link into one. The kit's [tabs](../../../src/components/tabs.md) do not follow the address. The app can, with the script below. The rest is the markup it works on.

```html
<p>See <a href="#jar">how to keep it in a jar</a>.</p>

<insufferable-tabs aria-label="Where to keep it">
  <button type="button" aria-controls="in-paper">In paper</button>
  <button type="button" aria-controls="in-a-jar">In a jar</button>
</insufferable-tabs>
<div id="in-paper"><p>Wrap each block in baking paper.</p></div>
<div id="in-a-jar"><p id="jar">Pour it hot into a wide jar.</p></div>

<style>
  @media print { [role=tabpanel][hidden] { display: block !important } }
</style>
<script type="module">
import '/node_modules/insufferable/dist/components/tabs.js' // where your site serves it

const reveal = () => {
  let id
  try { id = decodeURIComponent(location.hash.slice(1)) } catch { return } // a broken address, such as #%E0
  const target = document.getElementById(id)
  const behind = [...document.querySelectorAll('[role=tabpanel][hidden]')].filter((panel) => panel.contains(target))
  if (!behind.length) return
  for (const panel of behind) document.querySelector(`[role=tab][aria-controls="${CSS.escape(panel.id)}"]`)?.click()
  target.scrollIntoView()
}
reveal()
navigation.addEventListener('currententrychange', reveal)
</script>
```

The element writes the roles, the selection and `hidden` itself, so leave them out. The script opens every panel the passage lies in, since a panel may stand inside another.

Listening for `hashchange` is the obvious way, and it has a hole: the same link followed twice does nothing the second time, because the address has not changed. [`currententrychange`](https://developer.mozilla.org/en-US/docs/Web/API/Navigation/currententrychange_event) is sent both times. It needs Chrome 102, Firefox 147 or Safari 26.2.

Five limits remain.

- **The reader's own choice is not in the address.** She follows the link, chooses another tab and reloads: the linked passage is back in front. In Firefox and WebKit a reload also scrolls to it from wherever she was.
- **An app that rewrites its address must drop the fragment.** If it calls `history.replaceState` and keeps `#jar`, the lines bring the jar back over the tab she has just chosen. [An address has one place](./README.md#writing-the-address) after the `#`.
- **A strip that [remembers its tab](./place-answer-or-view.md#with-the-kit-tabs-and-an-address-that-remembers) undoes this.** With both scripts the passage shows, but the address becomes the tab's, and a copy of it no longer names the passage (observed). Give a strip one of the two, or let the app join them in one listener.
- **An app that cancels `--select` decides for itself.** That is [the command](../../../src/components/tabs.md#sends) a tab sends when it is chosen. Once it is cancelled, nothing is shown until the app shows it. Such an app should read the address on its own.
- **Find and comparing are still lost.**

**The late script.** Until the tabs' script arrives, every panel shows. Someone reading the third one then sees it vanish. With the focus in it, the strip keeps it in front, unless the markup marks another tab. Marking the third tab only moves the loss to whoever reads the first. `blocking="render"` on the script hides the page until it comes: Chromium had painted nothing after 11 seconds, WebKit painted without it after about five, and Firefox 155 ignores the attribute. A second script could keep the passage in place, at the price of overruling the tab the author marked. Writing `hidden` on the other panels by hand avoids the jump, but if the script never comes, nobody can reach them. I would use none of these. A passage long enough to be reading when the script arrives should not be a panel.

## The proof

| What | Where it was seen |
| --- | --- |
| The page, the quiz and the panel, taken from this file, each beside a version that fails; the reloads | [Probe](../probes/recipe-all-or-one-part-lead.mjs) |
| The keyboard, right to left, large text, a fold in a fold and a fold in a panel | [Probe](../probes/recipe-all-or-one-part-break.mjs), by a stranger |
| The five arrangements: links, distances, paper, no script | [Probe](../probes/recipe-all-or-one-part-specimen.mjs), on [the specimen](./all-or-one-part.html) |
| Five places for the `id`, the margin, nesting, the title that jumps | [Probe](../probes/recipe-all-or-one-part-fold.mjs) |
| Closed folds on paper, by rule and by script | [Probe](../probes/recipe-all-or-one-part-fold-paper.mjs) |
| The late script | [Probe](../probes/recipe-all-or-one-part-late.mjs) |

All were observed in Playwright's Chromium 153, Firefox 155 and WebKit 26.6. “On paper” means print media there, and also a PDF from Chromium in the specimen's and the paper probe. The print rule needs [Chrome 131, Firefox 143 or Safari 18.4](https://github.com/mdn/browser-compat-data/blob/main/css/selectors/details-content.json) (read). An older browser prints closed folds closed, as today.

A longer title, or the kit's stylesheet, leaves the page of folds intact. Moving the `id` up to the `details` breaks it.

**What others say** (read). The standard asks authors to consider whether a group that closes its other members [frustrates people who want several](https://html.spec.whatwg.org/multipage/interactive-elements.html#the-details-element). GOV.UK says [not to use tabs](https://design-system.service.gov.uk/components/tabs/#when-not-to-use-this-component) for comparing or for reading in order, and to test the content without them first. It does allow [an accordion](https://design-system.service.gov.uk/components/accordion/#when-to-use-this-component) for comparing, and its sections stay open together. So I count separate folds as safe for a reader who needs two (reasoned). No study was found that measured it.

**Unknown.**

- **Reload in installed Chrome.** Follow the link, press the reload button several times, and see whether Spain opens.
- **Find.** The standard says that Find [should look inside closed folds](https://html.spec.whatwg.org/multipage/interaction.html#interaction-with-details-and-hidden=until-found) and open the one it lands in. [MDN's data](https://github.com/mdn/browser-compat-data/blob/main/html/elements/details.json) gives Chrome 97, Firefox 148 and Safari 26.2. No probe can press it. On the specimen, search for “paiolo”, which is in a separate fold; “chinois”, in a fold sharing a `name`; and “spurtle”, in a panel. The first two should open.
- **Paper from installed Safari and Firefox.** Print the specimen and look for the same words. The first two should be there.
- **What a screen reader says** for a heading inside a `summary`. The page above uses plain words, so the three countries are not in its list of headings.

## The view

Leave it on the page until it is too long. Put the facts people compare in a table. Then fold the rest, separately, with the `id` inside. The reader pays a press for each part. In return, a wrong guess about the reader costs her a second press.

Keep a shared `name` for short parts that exclude each other, and tabs for the views of a tool. Tabs cost the reader the link, Find, paper and comparison, and the app can buy back only the link and paper.

Three things would change my mind. If Find does not open folds in the installed browsers, long text that people search should stay unfolded. If readers miss closed folds, as [Baymard's testers](https://baymard.com/blog/avoid-horizontal-tabs) missed tabs, more should be left open. And a tool whose tabs are right, with links into them from several places, would reopen whether the element should follow the address.
