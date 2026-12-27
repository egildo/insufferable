export const meta = {
  name: 'next-key-map',
  description: 'Phase 1, first pass: the map of what people come to do, with scouts, leads, an integrator, checks and a review',
  phases: [
    { title: 'Walks', detail: 'four real tasks, followed in browsers', model: 'claude-sonnet-5-6' },
    { title: 'Briefs', detail: 'four leads divide the reading', model: 'claude-opus-5-6' },
    { title: 'Scouts', detail: 'one note per brief', model: 'claude-sonnet-5-6' },
    { title: 'Accounts', detail: 'each lead judges its notes and writes', model: 'claude-opus-5-6' },
    { title: 'Map', detail: 'one account, checked for coverage and for excess', model: 'claude-opus-5-6' },
    { title: 'Review', detail: 'a fresh reader, then the repairs', model: 'claude-opus-5-6' },
  ],
}

const ROOT = '/Volumes/dev/Codeberg/insufferable'
const HERE = `${ROOT}/specs/006-next-key`
const OPUS = 'claude-opus-5-6'
const SONNET = 'claude-sonnet-5-6'
const seat = (name) => `You work in ${ROOT}, on the study in specs/006-next-key. Your seat: ${name}. Read specs/006-next-key/orchestration.md first and work by it.\n\n`

const REPLY = { type: 'object', properties: { answer: { type: 'string' }, files: { type: 'array', items: { type: 'string' } }, unsettled: { type: 'array', items: { type: 'string' } } }, required: ['answer', 'files', 'unsettled'] }
const BRIEFS = { type: 'object', properties: { briefs: { type: 'array', items: { type: 'object', properties: { slug: { type: 'string', description: 'short, lower case, hyphens' }, brief: { type: 'string', description: 'the whole brief, complete in itself' } }, required: ['slug', 'brief'] } }, reasoning: { type: 'string' } }, required: ['briefs', 'reasoning'] }
const ACCOUNT = { type: 'object', properties: { summary: { type: 'string' }, disputes: { type: 'array', items: { type: 'string' } }, recipes: { type: 'array', items: { type: 'string' } }, followUps: BRIEFS.properties.briefs }, required: ['summary', 'disputes', 'recipes', 'followUps'] }
const FINDINGS = { type: 'object', properties: { sound: { type: 'string' }, findings: { type: 'array', items: { type: 'object', properties: { rank: { type: 'string', enum: ['must', 'should', 'could'] }, where: { type: 'string' }, wrong: { type: 'string' }, evidence: { type: 'string' }, repair: { type: 'string' } }, required: ['rank', 'where', 'wrong', 'evidence', 'repair'] } } }, required: ['sound', 'findings'] }
const RECIPES = { type: 'object', properties: { summary: { type: 'string' }, declined: { type: 'array', items: { type: 'string' } }, recipes: { type: 'array', items: { type: 'object', properties: { slug: { type: 'string' }, name: { type: 'string', description: 'the task in ordinary language' }, question: { type: 'string', description: 'what the recipe decides, in one sentence' }, scope: { type: 'string', description: 'the interactions it covers, its near misses, and what belongs to a neighbouring recipe' }, evidence: { type: 'string', description: 'the rows, notes and disputes its writer must start from, with paths' }, weight: { type: 'string', enum: ['full', 'short'] } }, required: ['slug', 'name', 'question', 'scope', 'evidence', 'weight'] } } }, required: ['summary', 'declined', 'recipes'] }

const WALKS = [
  ['notebook', `Keep a notebook. Follow the Quince walkthrough (specs/005-quince-notebook/plan.md, "Try one task all the way through") in specs/005-quince-notebook/study.html, then repeat what you can on dev/demo.html. Weigh a selection, change it, correct a quantity, add a batch, sort, cancel, return to a note. For each step say which work was done by the study's own code, by the platform and by the kit, and what a second app would have to write again.`],
  ['document', `Edit a document. Use dev/studio.html and specs/002-token-refinement/studio-values.md. Find a paragraph, explore its siblings without selecting, change a declaration, remove the declaration, meet a conflict, inspect a log. Mark each place where the page only illustrates the operation. Write what the app would have to do with the document, the selection, undo and save, and which distinctions (omitted and empty, inherited and set here) the controls keep or lose.`],
  ['ledger', `Work a ledger. Begin at dev/table.html, the samples #worked and #ledger. Compare two amounts, follow a link, choose rows, sort, lose a row to a filter, and try to change a value in a cell you make editable in a probe of your own. Keep a plain reading table beside it. Separate what the kit does today from what extends it. Trace focus, checked state and announced order at each step.`],
  ['stranger', `Two short walks that test our habits. First, a settings page with a failed save and a search with no matches: write the ordinary HTML for both, with no kit, and use them from the keyboard; note every moment where plain HTML left the person without an answer, and every moment where it was enough. Then examples/app/index.html, the app with its own prefix: do not build it; read its source, its config and scripts/, and list what an author copying from the kit's documents would get wrong about names, ids and wiring.`],
]

const LEADS = [
  ['reading', 'Read, cite, compare, print; Find a place and get back; Scan a collection; Reveal or compare passages'],
  ['answers', 'Answer a question; Choose among known answers; Find or enter a value; Work with quantity and time'],
  ['working', 'Issue or repeat a command; Read and operate on records; Work in several places; Edit meaning and recover it'],
  ['telling', 'Ask, explain or interrupt; Know what happened; Use a tool in a different environment; and the tools behind all the tasks (words and plurals, unique ids, dates and keys, icons, contrast, specimens), from the paragraph after the table'],
]

phase('Walks')
const walks = parallel(WALKS.map(([slug, task]) => () => agent(
  `${seat('scout')}Your brief, a walk through a real tool:\n${task}\n\nUse the browser helper with real key presses and clicks, in Chromium first, then repeat the steps that mattered in Firefox and WebKit. A walk may take 1,000 words. Write ${HERE}/notes/walks/${slug}.md; name your probes ${HERE}/probes/walk-${slug}*.mjs.`,
  { label: `walk:${slug}`, phase: 'Walks', model: SONNET, schema: REPLY })))

const accounts = await pipeline(LEADS,
  ([slug, rows]) => agent(
    `${seat('lead')}Your family is "${slug}". It holds these rows of the table in docs/next/1-map.md, under "Divide the reading": ${rows}.\n\nThis call is only the briefing. Read docs/next/1-map.md whole, docs/next/what-the-next-key-means.md, the principles in specs.md, manual.md section 5, and the documents of the elements your rows touch (src/components/*.md, their "Not built" above all). Check decisions.md for what was already considered and refused, so that no scout is sent to rediscover it. Then write four to six briefs. Together they cover every question in the last column of your rows, the plain HTML for the jobs no widget catalogue lists, and the current counterexamples to old assumptions. Four scouts are already walking whole tasks (a notebook, a document editor, a ledger, a settings page with an app of its own prefix), so do not send anyone there. Each brief's note goes to ${HERE}/notes/map/${slug}-<slug of the brief>.md; say so in the brief, and give probe files the same name in ${HERE}/probes/.`,
    { label: `brief:${slug}`, phase: 'Briefs', model: OPUS, schema: BRIEFS }),
  async (plan, [slug]) => {
    const notes = await parallel(plan.briefs.map((b) => () => agent(`${seat('scout')}Your brief, from the lead of "${slug}":\n${b.brief}`, { label: `${slug}:${b.slug}`, phase: 'Scouts', model: SONNET, schema: REPLY })))
    return { plan, notes: plan.briefs.map((b, i) => ({ slug: b.slug, note: notes[i] ?? 'the scout failed; its question is still open' })) }
  },
  async (got, [slug, rows]) => {
    const walked = (await walks).map((w, i) => ({ walk: WALKS[i][0], note: w ?? 'failed' }))
    const write = (extra) => agent(
      `${seat('lead')}Your family is "${slug}": ${rows}. You briefed scouts and their notes are back. What you had in mind when you briefed them: ${got.plan.reasoning}\n\nTheir replies: ${JSON.stringify(got.notes)}\n\nFour walks through whole tasks, in ${HERE}/notes/walks/: ${JSON.stringify(walked)}\n${extra}\nRead the notes themselves, and docs/next/1-map.md for the form of the work ("Make the map useful"). Write ${HERE}/map/${slug}.md: the rows of your family, grouped by the decision they share, each group opened by the few sentences of judgement that make the grouping worth having. Keep the alternative that looks similar and the observation that separates them. Give failures that lose work, exclude a way of operating or misstate a choice their priority. Judge the element catalogue by the tasks, never the reverse. Return in "recipes" the interactions that deserve one, in the person's words, and in "disputes" what your scouts, the walks or the plan disagree on.`,
      { label: `account:${slug}`, phase: 'Accounts', model: OPUS, schema: ACCOUNT })
    const first = await write(`If an answer your account rests on is missing, return up to three followUps, complete briefs in the same form (notes to ${HERE}/notes/map/${slug}-<slug>.md), and still write the account as far as it goes. Otherwise return none.`)
    if (!first?.followUps.length) return first
    const more = await parallel(first.followUps.slice(0, 3).map((b) => () => agent(`${seat('scout')}Your brief, from the lead of "${slug}":\n${b.brief}`, { label: `${slug}:${b.slug}`, phase: 'Scouts', model: SONNET, schema: REPLY })))
    return write(`You already wrote the account once and sent scouts back for more: ${JSON.stringify(more)}. Correct the file where they change it, and return no followUps.`)
  })

const kept = LEADS.map(([slug], i) => ({ family: slug, account: accounts[i] ?? 'failed: read the notes instead' }))
log(`Accounts written: ${accounts.filter(Boolean).length} of ${LEADS.length}`)

phase('Map')
const integrate = (extra, label) => agent(
  `${seat('integrator')}Four leads wrote the families of the map, in ${HERE}/map/. What they returned: ${JSON.stringify(kept)}\n\nWrite and own ${HERE}/map.md, the one page a person reads to know what people come to do and what this kit should do about it. It opens with what the map found, argued, in under 600 words: the assumptions of the old survey (decisions.md, "The missing common components, first slice" and the sections after it) that have met a real counterexample, the three or four decisions most rows share, and what the kit should decline. Then the index of decisions, each linking to its rows in the families, with priorities. Then the disputes. The rows stay in the family files, which you may edit to reconcile names, merge overlaps and correct errors.\n\nThen choose the recipes for the next pass, starting from docs/next/1-recipes.md and corrected by the map: one for each genuinely different interaction, split where the obligations differ, joined where they do not. Expect between fourteen and twenty. Mark as short the ones whose native answer is nearly the whole story. "Return to the interrupted work" and its like, needed by several, may be recipes of their own.\n${extra}`,
  { label, phase: 'Map', model: OPUS, schema: RECIPES })
const draft = await integrate('', 'integrate')

const checks = await parallel([
  () => agent(`${seat('scout')}Your brief: account for every pattern in the APG index, https://www.w3.org/WAI/ARIA/apg/patterns/, and every practice page beside it, against ${HERE}/map.md and ${HERE}/map/. For each: the row that answers it, a deliberate omission with its reason, or "missing". One table, one line each, no pattern skipped. Write ${HERE}/notes/map/coverage-apg.md. Return the missing ones.`, { label: 'check:apg', phase: 'Map', model: SONNET, schema: REPLY }),
  () => agent(`${seat('scout')}Your brief: account for every current element of the kit (every document in src/components/, every page in dev/) and for every element in the HTML index, https://html.spec.whatwg.org/multipage/indices.html#elements-3, against ${HERE}/map.md and ${HERE}/map/. For each: the row that needs it, or "no task found". For HTML elements that no row uses, say in a few words what job they exist for; group the obvious ones. Name the kit elements nobody's task needs: that is as useful as a gap. Write ${HERE}/notes/map/coverage-elements.md.`, { label: 'check:elements', phase: 'Map', model: SONNET, schema: REPLY }),
  () => agent(`${seat('reviewer')}You are the reader who tries to get by with less. Read ${HERE}/map.md and ${HERE}/map/. For every row that proposes a repair or something new, and for every recipe in this list, try the lesser answer in earnest: plain HTML, an existing composition, a sentence in the manual, or nothing. Say where it holds and strike the row down to it; say where it fails and what it failed at. Also name rows that are the same decision twice. The recipes: ${JSON.stringify(draft?.recipes)}`, { label: 'check:less', phase: 'Map', model: OPUS, schema: FINDINGS }),
])

phase('Review')
const review = await agent(
  `${seat('reviewer')}Review the first pass of phase 1, the map: ${HERE}/map.md, ${HERE}/map/ and, by sample, ${HERE}/notes/ and ${HERE}/probes/. The exit conditions are in docs/next/1-map.md. Three checks have run beside you; judge them too: ${JSON.stringify(checks)}. The proposed recipes: ${JSON.stringify(draft?.recipes)}. Write your review to ${HERE}/reviews/1-map.md, findings by rank, and return the findings.`,
  { label: 'review:map', phase: 'Review', model: OPUS, schema: FINDINGS })
const final = await integrate(`\nYou wrote the page once; this is the repair. The checks: ${JSON.stringify(checks)}. The review, also in ${HERE}/reviews/1-map.md: ${JSON.stringify(review)}. Verify each finding before acting on it. Repair every "must" and every "should" you agree with; add to the review file a last section, "What was done", one line for each finding, with the reason where you declined. Your first list of recipes was: ${JSON.stringify(draft?.recipes)}. Return the final list.`, 'repair:map')
return { recipes: (final ?? draft), review, checks: checks.map((c) => c?.answer ?? c?.sound), disputes: kept.map((k) => k.account?.disputes) }
