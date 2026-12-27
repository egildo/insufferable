export const meta = {
  name: 'next-key-elements',
  description: 'Phase 2: one plan per element against the recipes, each change reproduced by a stranger, then the shared decisions and their order',
  phases: [
    { title: 'Count', detail: 'what the kit holds, by name, counted twice', model: 'claude-sonnet-5-6' },
    { title: 'Briefs', detail: 'the lead of each family', model: 'claude-opus-5-6' },
    { title: 'Scouts', detail: 'one for each element', model: 'claude-sonnet-5-6' },
    { title: 'Plans', detail: 'the lead writes, and repairs', model: 'claude-opus-5-6' },
    { title: 'Strangers', detail: 'each proposed change reproduced', model: 'claude-sonnet-5-6' },
    { title: 'Review', detail: 'fresh readers, two families each', model: 'claude-opus-5-6' },
    { title: 'Decisions', detail: 'three interests, one integrator', model: 'claude-opus-5-6' },
    { title: 'Phase', detail: 'the phase read whole', model: 'claude-opus-5-6' },
  ],
}

const ROOT = '/Volumes/dev/Codeberg/insufferable'
const HERE = `${ROOT}/specs/006-next-key`
const OPUS = 'claude-opus-5-6'
const SONNET = 'claude-sonnet-5-6'
const seat = (name) => `You work in ${ROOT}, on the study in specs/006-next-key, now in its second phase. Your seat: ${name}. Read specs/006-next-key/orchestration.md first and work by it, then specs/006-next-key/README.md for what phase 1 found, and your element's lines in specs/006-next-key/map/elements.md and in specs/006-next-key/map.md, "The elements, one by one".\n\n`
const REPLY = { type: 'object', properties: { answer: { type: 'string' }, files: { type: 'array', items: { type: 'string' } }, unsettled: { type: 'array', items: { type: 'string' } } }, required: ['answer', 'files', 'unsettled'] }
const BRIEFS = { type: 'object', properties: { briefs: { type: 'array', items: { type: 'object', properties: { slug: { type: 'string' }, brief: { type: 'string' } }, required: ['slug', 'brief'] } }, reasoning: { type: 'string' } }, required: ['briefs', 'reasoning'] }
const PLANS = { type: 'object', properties: { summary: { type: 'string' }, plans: { type: 'array', items: { type: 'object', properties: { element: { type: 'string' }, disposition: { type: 'string', enum: ['keep', 'change', 'compose', 'app', 'defer', 'waiting'] }, why: { type: 'string' }, change: { type: 'string', description: 'the change in a sentence, or empty' }, files: { type: 'array', items: { type: 'string' } }, needs: { type: 'array', items: { type: 'string' }, description: 'decisions or other plans it waits on' } }, required: ['element', 'disposition', 'why', 'change', 'files', 'needs'] } }, forTheAuthor: { type: 'array', items: { type: 'string' } }, shared: { type: 'array', items: { type: 'string' }, description: 'findings that touch another family, a recipe or a shared file' } }, required: ['summary', 'plans', 'forTheAuthor', 'shared'] }
const FINDINGS = { type: 'object', properties: { sound: { type: 'string' }, findings: { type: 'array', items: { type: 'object', properties: { rank: { type: 'string', enum: ['must', 'should', 'could'] }, where: { type: 'string' }, wrong: { type: 'string' }, evidence: { type: 'string' }, repair: { type: 'string' } }, required: ['rank', 'where', 'wrong', 'evidence', 'repair'] } } }, required: ['sound', 'findings'] }

const FAMILIES = [
  ['actions', ['link', 'button', 'icon', 'kbd'], ''],
  ['answers', ['field', 'choice', 'segmented', 'choices'], ''],
  ['values', ['listbox', 'combobox', 'slider', 'calendar'], ''],
  ['places', ['breadcrumb', 'pagination', 'disclosure', 'tabs'], ''],
  ['records', ['table', 'card', 'empty', 'chips'], 'The table needs three scouts, one each for membership ("Which box selects the row?" in docs/next/2-elements.md, whose plan you must carry to completion), sort capability against current order, and the grid with its choices that still await a ruling (decisions.md, "A table that is worked"). Keep the three diffs separable.'],
  ['marks', ['divider', 'avatar', 'tag', 'count'], ''],
  ['panes', ['shell', 'splitter', 'tree', 'properties'], ''],
  ['overlays', ['toolbar', 'menu', 'popover', 'dialog', 'drawer', 'tooltip'], ''],
  ['news', ['callout', 'status', 'toast', 'log'], ''],
  ['waiting', ['progress', 'spinner', 'meter', 'skeleton'], ''],
  ['shared', ['base and prose (src/base.css, type.md if any)', 'words, ids and commands (src/commands.ts, the strings elements need, unique ids)', 'keyboard and dates (src/keys.ts, src/dates.ts)', 'the moment of upgrade across all modules (src/elements.ts and every component module)', 'the standard and its tests, the frame, the starter'], 'These are not elements. They are what several elements share, and the gaps of the map that no existing file would claim. Read every row of map/ whose disposition is new, compose or defer, and give each gap a section: a native or composed counterproposal first, then an owner and the evidence for any new behaviour.'],
]

phase('Count')
const counted = parallel([
  () => agent(`${seat('scout')}Your brief: "Count the work again" in docs/next/2-elements.md. Count by name, not by total: component sheets, element documents, registered names, component drawings, pages, imports, resolver groups, package exports, tests that cover each. One table, a line for each element, a column for each kind, with the differences explained under it. Do it with a small script you save as ${HERE}/probes/count.mjs, so that anyone can repeat it. Write ${HERE}/elements/count.md.`, { label: 'count', phase: 'Count', model: SONNET, schema: REPLY }),
  () => agent(`${seat('scout')}Your brief: find, for each stylesheet in src/components/, every other file that its look or behaviour depends on: exclusions in the scope of another sheet (button.css ends its reach at tabs, menus, sort headings and calendar days), token spellings, shared helpers, modules that query its markup, drawings that share a name. A search for the element's name misses the selectors that matter, so read the @scope rules and the :has() and :not() lists. The use: two workers must never hold two ends of one dependency. Write ${HERE}/elements/dependencies.md, one table and the five couplings most likely to surprise a worker.`, { label: 'dependencies', phase: 'Count', model: SONNET, schema: REPLY }),
])

const planned = await pipeline(FAMILIES,
  ([slug, elements, note]) => agent(`${seat('lead')}Your family is "${slug}": ${elements.join('; ')}. ${note}\n\nThis call is only the briefing. Begin with ${HERE}/map/elements.md: what the recipes found in each element, with the probe that shows it. Then read the recipes that touch your elements (recipes/README.md leads to them), your elements' leads in docs/next/2-elements.md, their documents, code, tokens and drawings, and what decisions.md already settled about them. Then write one brief for each element (a scout of its own; add one only where an element holds two separate questions). The first question is always whether anything should change. State the experiment, the result expected if the element is right, and the one that would show it wrong. Notes go to ${HERE}/notes/elements/<element>.md, probes to ${HERE}/probes/element-<element>*.mjs.`, { label: `brief:${slug}`, phase: 'Briefs', model: OPUS, schema: BRIEFS }),
  async (plan, [slug]) => {
    const notes = await parallel(plan.briefs.map((b) => () => agent(`${seat('scout')}Your brief, from the lead of "${slug}":\n${b.brief}`, { label: `${slug}:${b.slug}`, phase: 'Scouts', model: SONNET, schema: REPLY })))
    return { plan, notes: plan.briefs.map((b, i) => ({ slug: b.slug, note: notes[i] ?? 'the scout failed; its question is still open' })) }
  },
  (got, [slug, elements, note]) => agent(`${seat('lead')}Your family is "${slug}": ${elements.join('; ')}. ${note}\nYou briefed scouts with this in mind: ${got.plan.reasoning}\nTheir replies: ${JSON.stringify(got.notes)}\n\nRead the notes in ${HERE}/notes/elements/ and open the code behind every fault you accept. Write ${HERE}/elements/${slug}.md: a short opening on what the family shares, then a section for each element in the form orchestration.md gives. Prefer the smallest change at the layer that owns the fault: the document, then the tokens, then the sheet, then the module. A plan for a change must be complete enough that a worker with no other context builds it without guessing and knows when to stop. Where the difference can be seen, make the sketch yourself at ${HERE}/sketches/<element>.html: before and after, the same content, on the kit's stylesheet, the proposed rules in one style element that a worker can lift.`, { label: `plan:${slug}`, phase: 'Plans', model: OPUS, schema: PLANS }),
  async (first, [slug]) => {
    const changes = first.plans.filter((p) => p.disposition === 'change' || p.disposition === 'waiting')
    if (!changes.length) return first
    const half = Math.ceil(changes.length / (changes.length > 3 ? 2 : 1))
    const parts = [changes.slice(0, half), changes.slice(half)].filter((p) => p.length)
    const tried = await parallel(parts.map((part, i) => () => agent(`${seat('scout')}You are the worker who will be handed these plans from ${HERE}/elements/${slug}.md: ${part.map((p) => p.element).join(', ')}. For each: reproduce the failing case exactly as written, in the three engines; apply the proposed change as an override inside your own probe page (a style element, a patched copy of the module served from your probe, never the shipped files); check that it repairs the case, that the negative control still holds, and that one neighbour named in ${HERE}/elements/dependencies.md (if written) is unharmed. Report what you had to guess. A proposal that does not work is the most useful thing you can bring back. Your note: ${HERE}/notes/elements/${slug}-tried-${i + 1}.md; probes ${HERE}/probes/tried-${slug}-*.mjs.`, { label: `try:${slug} ${i + 1}`, phase: 'Strangers', model: SONNET, schema: REPLY })))
    return agent(`${seat('lead')}You own ${HERE}/elements/${slug}.md and its sketches. Workers tried your proposed changes: ${JSON.stringify(tried)}. Verify what they found and correct the plans; downgrade a change that did not earn itself. Your earlier report: ${JSON.stringify(first)}. Return the report as it stands now.`, { label: `repair:${slug}`, phase: 'Plans', model: OPUS, schema: PLANS }).then((again) => again ?? first)
  })

const count = await counted
const report = FAMILIES.map(([slug, elements], i) => ({ family: slug, elements, ...(planned[i] ?? { summary: 'NOT WRITTEN: an agent failed' }) }))
const missing = report.filter((r) => !r.plans).map((r) => r.family)
if (missing.length) log(`Not written: ${missing.join(', ')}`)

phase('Review')
const pairs = []
for (let i = 0; i < report.length; i += 2) pairs.push(report.slice(i, i + 2))
const reviewed = await pipeline(pairs,
  (pair, _, i) => agent(`${seat('reviewer')}Review these families of plans: ${pair.map((p) => `${HERE}/elements/${p.family}.md`).join(' and ')}, with their sketches. Their leads report: ${JSON.stringify(pair)}. Judge against docs/next/2-elements.md, the eleven principles and the element contract in specs.md, and the recipes. For each change, ask whether a worker could build it tomorrow, whether something smaller would do, and what existing markup it breaks. For each "keep", try once to show it is wrong. Rerun a sample of the probes. Write ${HERE}/reviews/4-elements-${i + 1}.md, findings by rank, and return them.`, { label: `review:${pair.map((p) => p.family).join(' + ')}`, phase: 'Review', model: OPUS, schema: FINDINGS }),
  (review, pair, i) => agent(`${seat('lead')}You take over these families for their repair: ${pair.map((p) => `${HERE}/elements/${p.family}.md`).join(' and ')}, with their sketches. The review, also in ${HERE}/reviews/4-elements-${i + 1}.md: ${JSON.stringify(review)}. Verify each finding first. Repair every "must", and every "should" you agree with. Add to the review file "What was done", one line a finding, with reasons where you declined. Return one report covering both families as they stand now. The leads' reports: ${JSON.stringify(pair)}`, { label: `repair:${pair.map((p) => p.family).join(' + ')}`, phase: 'Review', model: OPUS, schema: PLANS }))

phase('Decisions')
const plans = reviewed.map((r, i) => r ?? { failed: 'repair', leads: pairs[i] })
const common = `The plans of phase 2, as repaired: ${JSON.stringify(plans)}\n\nThe questions phase 1 left for the author are in ${HERE}/map.md, "For the author": twelve, with a recommendation each, and the choices that stand unless he objects. The five suggestions are in docs/essays/the-page-that-is-already-finished.md, "Five ideas worth taking", and in docs/next/2-elements.md, "Decisions for the integrator". The grid's unsettled choices are in decisions.md, "A table that is worked".\n\n`
const interests = await parallel([
  ['the source', 'You read for the person who opens the source of a page built with this kit and must understand it: the document, its names, the platform\'s own answer, how little there is to learn. You have read Jason Knight and agree with half of him.'],
  ['the application', 'You read for the person who builds two unlike tools on this kit, a dense editor and a small notebook, and will upgrade both on the day this ships: migration, control, refusal, late data, what they would have to write twice.'],
  ['the hand', 'You read for the person at the keyboard, with a screen reader, at 400% zoom, in German or Arabic, on a phone in a kitchen, in forced colours: lost work, lost focus, untrue statements, and which of these plans matter to them at all.'],
].map(([who, stance]) => () => agent(`${seat('reviewer')}${common}${stance}\n\nRead the plans and sketches themselves. Return as findings the decisions that must be taken before anyone builds: "where" is the decision in a sentence, "wrong" what goes wrong if it is left to each worker, "evidence" what in the folder bears on it, "repair" your recommendation and its price; rank must, should, could. Include what you would strike from the plans altogether. Write no file.`, { label: `interest:${who}`, phase: 'Decisions', model: OPUS, schema: FINDINGS })))

const join = (extra, label) => agent(`${seat('integrator')}${common}What the count and the dependencies found: ${JSON.stringify(count)}\nFamilies not written: ${JSON.stringify(missing)}\nThree readers with different interests on what must be decided: ${JSON.stringify(interests)}\n\nYou own, and write:\n1. ${HERE}/decisions.md: the decisions for the author, in the order he should take them, each in the form orchestration.md gives, each with your recommendation. Every one of the five suggestions gets adopt, amend, decline or investigate, with the reason; so does each unsettled choice of the grid. Where the three readers disagreed, show the disagreement. Join questions that are one question. Say first, in a paragraph, which two or three decide the rest.\n2. ${HERE}/tasks.md: the approved-if-ruled work in dependency order, in waves, for phase 3: for each task its plan, exact files, the decision it waits on, what may run beside it. No two tasks of a wave hold the same file or two ends of one dependency. Name the pilot tasks.\n3. ${HERE}/elements/README.md: every element with its disposition in one table, the rules several plans share written once, the gaps and their owners.\n4. ${HERE}/README.md: bring the front page up to date with phase 2 (under 1,100 words in all). It should tell the author what was learned, what to rule on first and how to start phase 3.\nCorrect the plans, the recipes and the map where they now contradict each other.\n${extra}`, { label, phase: 'Decisions', model: OPUS, schema: REPLY })
const joined = await join('', 'join')

phase('Phase')
const whole = await agent(`${seat('reviewer')}Review phase 2 whole, as the author will meet it: begin at ${HERE}/README.md and follow it through decisions.md, tasks.md, elements/README.md, every family of plans and the sketches. Exit conditions: docs/next/README.md (row 2) and docs/next/2-elements.md. Ask whether the author could rule on each decision from its page alone, whether phase 3 could hand out its first wave the same day, and whether the whole is as small as it can honestly be. Look for changes nobody needs, conclusions stronger than their evidence, two plans that would collide, pieces that contradict a recipe or a principle in specs.md, and inflated or bureaucratic prose. Write ${HERE}/reviews/5-phase-2.md, findings by rank, and return them.`, { label: 'review:phase 2', phase: 'Phase', model: OPUS, schema: FINDINGS })
const final = await join(`\nYou did this once: ${JSON.stringify(joined)}. This is the repair. The review of the whole phase, also in ${HERE}/reviews/5-phase-2.md: ${JSON.stringify(whole)}. Verify each finding, repair every "must" and each "should" you agree with, in any file of the phase, and add "What was done" to the review file, one line a finding, with reasons where you declined.`, 'repair:phase 2')
return { missing, final: final ?? joined, whole }
