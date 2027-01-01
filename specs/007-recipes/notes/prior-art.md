# How others arrange such pages

Read on the web by one agent on 1 January 2027; some pages were summarised or cut off, and none was checked again.

## GOV.UK Design System: Details (component)

<https://design-system.service.gov.uk/components/details/>

- Starts from: A component name, followed by one line on what it does for the reader
- Order of the page: Name and one-line purpose; Live example with HTML and Nunjucks tabs; When to use; When not to use; How it differs from accordion and tabs; How it works, with a link text rule; Research on this component; Recent changes; How to help or get help
- Evidence: A research section: some users avoid opening it because they fear leaving the page, and some voice tools may struggle with it. An iOS announcement fix is recorded. No table of browsers or screen readers that I saw.
- Licence: Page content: Open Government Licence v3.0 unless stated otherwise (page footer). Toolkit code: MIT (https://raw.githubusercontent.com/alphagov/govuk-frontend/main/LICENSE.txt).
- Worth taking: A short example first, then 'when not to use', a plain choice between neighbouring elements, and a research section that admits what is unsure. Dated changes on the page itself.
- Weak: Example first means a hurried reader may copy before reaching the warnings. Research is anecdotal, with no dates or setups in what I read.

## GOV.UK Design System: Question pages and Dates (patterns)

<https://design-system.service.gov.uk/patterns/question-pages/>

- Starts from: A task the service has: asking a question, or asking users for a date (https://design-system.service.gov.uk/patterns/dates/)
- Order of the page: Task name and one-line aim; Example with code tabs; When to use; How it works, split by situation (for dates: memorable, from a document, approximate, relative); Research on this pattern, including open questions; How to help
- Evidence: Question pages cites a team that removed a progress indicator with no effect on completion. Dates says more research is needed on typing months as numbers.
- Licence: Open Government Licence v3.0 for content; toolkit code MIT.
- Worth taking: Organise by what the person must get done, split by the real variants of the case, and say openly what is not yet known.
- Weak: Neither page read has a distinct 'when not to use' section; the limits are scattered as 'do not' sentences. Written for government services, so the advice assumes that setting.

## WAI-ARIA Authoring Practices Guide: Disclosure pattern and FAQ example

<https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/>

- Starts from: A widget pattern name
- Order of the page: Pattern page: About; Links to examples; Keyboard interaction; Roles, states and properties; Example page (https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-faq/): a 'read this first' warning; About and live example; Accessibility features; Keyboard support; Attribute table; Assistive technology support; JavaScript, CSS and HTML source
- Evidence: The example warns it is not meant for production and must be tested with assistive technology. The front matter says scripts and styles target current Chrome, Firefox and Safari, and that mobile and touch support is not yet marked (https://www.w3.org/WAI/ARIA/apg/practices/read-me-first/). The support section showed no named results in the text I fetched; they may load by script, so I cannot say there are none.
- Licence: W3C permissive rules unless noted (footer); WAI material terms at https://www.w3.org/WAI/about/using-wai-material/, which do not spell out a separate code licence. HTML is copied by opening it in CodePen.
- Worth taking: A keyboard table and an attribute table that a reader can check their own work against, and a blunt statement of what the example is not.
- Weak: The pattern page has no 'when not to use' and never steers readers to native details/summary in what I read. The example is a script-driven version of something HTML can often do itself (that last clause is my inference).

## W3C WAI Forms Tutorial: User notification

<https://www.w3.org/WAI/tutorials/forms/notifications/>

- Starts from: A task: tell people what happened when they sent a form
- Order of the page: Overview of the aim; Overall feedback: heading, page title, dialog, list of errors; In-line feedback: after submit, while typing, on leaving a field; Examples with labelled code; Related WCAG material; Help improve
- Evidence: No testing record on the page; it explains what aria-live settings are expected to do.
- Licence: Same W3C footer as above.
- Worth taking: Several techniques for one task, each with a note on when it suits, such as not checking dates on every keystroke.
- Weak: No statement of what was tested or in what.

## Inclusive Components (Heydon Pickering): Collapsible sections and Menus

<https://inclusive-components.design/collapsible-sections/>

- Starts from: A component name, then the problem in it (the site calls itself a blog trying to be a pattern library)
- Order of the page: A problem stated in prose; Markup built up step by step, with reasons; Styling, including high contrast; A small script and progressive enhancement; A web component version; Conclusion and checklist
- Evidence: Notes in the text on how particular screen readers and old browsers behave; no test matrix or versions. The article is dated 2017.
- Licence: No licence for text or code found on the article, the home page or the menus article. Treat as all rights reserved (inference).
- Worth taking: The reasoning comes before each piece of code, and each article ends in a short checklist. The menus article says clearly that ARIA menu roles are not for site navigation (https://inclusive-components.design/menus-menu-buttons/).
- Weak: Long to scan, no dates of retesting, some support claims now old, and reuse terms unclear. The collapsible sections article does not say when not to use the thing.

## HTMHell

<https://www.htmhell.dev/34-a-button-is-not-a-link/>

- Starts from: A mistake found in real sites
- Order of the page: Title that states the mistake; Bad code; Issues and how to fix them; Good code; Resources
- Evidence: None named: claims about screen reader behaviour come with no setup or test.
- Licence: The repository licence is MIT (https://raw.githubusercontent.com/matuzo/HTMHell/main/LICENSE). The entry page itself states none, and I did not check whether it covers the article words.
- Worth taking: Bad and good code side by side under a title a person would recognise. Very short.
- Weak: No index by task or element seen on the home page (entries listed by number), and no test record.

## Adrian Roselli: Under-Engineered Responsive Tables

<https://adrianroselli.com/2020/11/under-engineered-responsive-tables.html>

- Starts from: A problem: make a data table fit a narrow screen with the least code
- Order of the page: The claim: a bare minimum; HTML, with a short lead-in; CSS, with a short lead-in; A usability extra; Embedded live example; Licence; Dated updates (2020 to October 2026)
- Evidence: Says users did better with this than with a reflowing table. Comments and updates name Chrome with JAWS and Firefox with NVDA, and a TalkBack fault in Chrome. Safari and VoiceOver results were not stated.
- Licence: Code: CC BY-SA 4.0, stated on the post. No licence for the words found on the post.
- Worth taking: The best model here for a living page: small recipe, known faults, and dated updates when browsers or rulings change the advice.
- Weak: Evidence is spread between body, comments and updates, with no single summary of what was and was not tested.

## The Component Gallery: Accordion

<https://component.gallery/components/accordion/>

- Starts from: A component name and its other names
- Order of the page: Name and aliases; Intro and contents; Filterable examples from many design systems, tagged; Description, markup approaches, interactivity, styling, usage; Further reading
- Evidence: None of its own seen.
- Licence: None stated on the component or about pages.
- Worth taking: List the other names for the same thing, so people find the page whatever word they use.
- Weak: Points elsewhere for code, and reuse terms are not stated.

## Open UI: Accordion research

<https://open-ui.org/components/accordion.research/>

- Starts from: A component name, compared across libraries
- Order of the page: Definition; How libraries differ on one-open-at-a-time; Names used
- Evidence: A survey of other systems, dated June 2026; no browser or assistive technology testing on the page.
- Licence: None stated on the page; I could not open a licence file at the address I tried.
- Worth taking: The aim of the group (parts, states, behaviour) and its research on what things are called (https://open-ui.org/).
- Weak: Too thin to use as a how-to.

## GitHub Primer: ActionMenu

<https://primer.style/product/components/action-menu/guidelines/>

- Starts from: A component name
- Order of the page: Overview: React examples and props (https://primer.style/product/components/action-menu/); Guidelines: anatomy and content dos and don'ts; Accessibility: built-in features, keyboard, what the implementer must do, how to test (https://primer.style/product/components/action-menu/accessibility/)
- Evidence: Test criteria for the adopter and a stated limit (the inactive state is not exposed to software). No browsers or screen readers named in the text fetched, which was truncated.
- Licence: The primer/design repository is MIT (https://raw.githubusercontent.com/primer/design/main/LICENSE). The pages read showed no licence.
- Worth taking: Separating what the component does for you from what you must still do, and naming a limit plainly.
- Weak: Split over three pages, and useless to someone without React.

## HTML for People (Blake Watson)

<https://htmlforpeople.com/zero-to-internet-your-first-website/>

- Starts from: What a person wants: to get a first website on the internet
- Order of the page: Goal as the chapter title; Numbered steps: folder, file, preview, publish; Side notes for particular systems; Up next
- Evidence: Only the reader's own check by opening the file. No accessibility testing statement on the page.
- Licence: CC BY-NC-SA 4.0 (page footer), so no commercial reuse.
- Worth taking: Goal first, the reader sees a result early, plain words.
- Weak: A beginner's book, not a pattern reference; the non-commercial term limits reuse.

## What nobody was seen to offer

- All points here are my inference from only the pages listed above, not from a survey of the field.
- A single short block per pattern saying: tested in this browser and screen reader, this version, on this date, with this result, and these not tested.
- A plain statement of whether the copied HTML works with no stylesheet and no script, and what is lost without each.
- One licence line next to the code that covers both the code and the words; most give one or neither.
- An index that starts from what a person wants to do and leads to native HTML first. GOV.UK patterns and WAI tutorials come closest, each within its own field.
- The native element, the reason it is not enough, and the enhanced version shown together as steps.
- The mistake to avoid and the right pattern on the same page, with the same evidence standard for both (HTMHell has the pair but no evidence).

## Licences

May one copy? GOV.UK: yes, content under the Open Government Licence v3.0 and toolkit code under MIT (https://raw.githubusercontent.com/alphagov/govuk-frontend/main/LICENSE.txt). W3C: permissive terms with attribution; standards documents may not be modified, and code terms are not spelled out on the WAI page (https://www.w3.org/WAI/about/using-wai-material/). Roselli: code CC BY-SA 4.0 (share alike); words not stated. HTMHell: MIT repository. Primer design repository: MIT. HTML for People: CC BY-NC-SA 4.0. Inclusive Components, Component Gallery, Open UI: none found on the pages read, so do not copy without asking (inference). For a kit that wants others to copy (my suggestion, not legal advice): state on each page one licence for the code and one for the words, permissive for both, and do not paste in share-alike or non-commercial text or code.

## Hosting on Codeberg

Codeberg Pages now runs on git-pages, free software made on Codeberg (https://docs.codeberg.org/codeberg-pages/). The old v2 server was announced for shut-off on 31 December 2026, so as of today (1 January 2027) it should be gone; I did not check the live service (https://blog.codeberg.org/migrate-your-site-to-the-new-git-pages-backed-codeberg-pages-now-were-sunsetting-codeberg-pages-v2.html). The main docs page still calls v2 usable by existing users, so it lags the announcement, and it says the new docs are unfinished. git-pages.org marks itself as work in progress.
Set-up: nothing is fetched automatically any more. Use either a git-pages webhook (public repository, a branch named pages; a user or organisation site lives in a repository named pages) or a Forgejo Actions step with the git-pages action, which uploads the build folder (https://docs.codeberg.org/codeberg-pages/forgejo-actions/). The migration guide recommends uploading files directly (https://docs.codeberg.org/codeberg-pages/migrating-from-pages-v2/). Custom domains need DNS records plus an authorisation TXT record (https://docs.codeberg.org/codeberg-pages/using-custom-domain/).
Features: 404.html, _redirects, and _headers with a fixed list of allowed headers (https://docs.codeberg.org/codeberg-pages/advanced-usage/).
Limits: webhook deploys do not serve Git LFS files; raw.codeberg.page is gone; no automatic path to path.html (pretty-urls option instead); splat redirects are simple only; a deleted repository leaves its deployed site up until removed with git-pages-cli. I found no Codeberg figure for site size or bandwidth. The git-pages README speaks of sites up to several gigabytes (https://codeberg.org/git-pages/git-pages). Codeberg is meant for free and open-source work, and asks you to request resources beyond about 750 MiB of Git storage (https://docs.codeberg.org/getting-started/faq/). I found no uptime promise in the pages read.
