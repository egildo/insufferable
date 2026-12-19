// The frame of every development page, read with `page.css`. A page holds only its sections; this module
// writes what every page shares around them, so that no page repeats it. Without it a page still shows its
// sections, and loses the header, the headings, the log and the markup.

const root = document.documentElement;

// The header, from the page's title: "insufferable · button" links the first part to the index and heads the
// page with the rest. The three switches are native selects, so the frame is a use of the kit too. A page that
// names its document with `<link rel="help">` gets a link to it here.
const [kit, name = kit] = document.title.split(' · ');
const help = document.querySelector('link[rel=help]');
const header = document.createElement('header');
header.innerHTML = `
  <div>
    <a href="index.html">${kit}</a>${help ? ` · <a href="${help.getAttribute('href')}">its document</a>` : ''}
    <h1>${name}</h1>
  </div>
  <div class="row">
    <label>Scheme <select name="scheme"><option value="">The system's</option><option value="light">Light</option><option value="dark">Dark</option></select></label>
    <label>Direction <select name="dir"><option value="ltr">Left to right</option><option value="rtl">Right to left</option></select></label>
    <label>Theme <select name="theme"><option value="">The kit's</option><option value="themed">Themed</option></select></label>
  </div>`;
document.body.prepend(header);

// Each switch sets one thing on the root: the scheme is `color-scheme`, as an app's own switch sets it; the
// direction is `dir`; the theme is an attribute that `page.css` reads.
header.addEventListener('change', ({ target: { name, value } }) => {
  if (name === 'scheme') root.style.colorScheme = value;
  if (name === 'dir') root.dir = value;
  if (name === 'theme') root.toggleAttribute('data-themed', value === 'themed');
});

// A heading for each section, from its id: "long-text" is "Long text". The one id that is an abbreviation is
// spelled out.
for (const section of document.querySelectorAll('body > section[id]')) {
  const heading = document.createElement('h2');
  const words = section.id === 'rtl' ? 'right to left' : section.id.replaceAll('-', ' ');
  heading.textContent = words[0].toUpperCase() + words.slice(1);
  section.prepend(heading);
}

// The one event log, the kit's own, at the end of the events section, or of the page if it has none. A page
// writes to it with `log(text)` and keeps no log of its own; every command is written here, by its name, its
// source and its target, so a command reads the same on every page.
const list = document.createElement('ol');
list.className = 'log';
(document.getElementById('events') ?? document.body).append(list);

export function log(text) {
  const time = new Date().toTimeString().slice(0, 8);
  const line = document.createElement('li');
  // The line's own direction is its text's, so an English line stays whole when the page is right to left.
  line.innerHTML = `<time datetime="${time}">${time}</time> <span dir="auto"></span>`;
  line.lastChild.textContent = text;
  list.append(line);
}

// What a command's source is called: its label, else the text of the element that labels it, as a tree's node
// is named, else its own text. A node's own text would be its whole subtree's.
const named = (element) =>
  element.getAttribute('aria-label') ??
  element.getRootNode().getElementById(element.getAttribute('aria-labelledby'))?.textContent.trim() ??
  element.textContent.trim();

document.addEventListener('command', (event) => {
  log(`command ${event.command} from "${named(event.source)}" to #${event.target.id}`);
}, { capture: true });

// Under every sample, its markup, read from the element as it stands, so a change to it shows at once. What an
// element writes on itself once it runs, an icon's `aria-hidden` among it, is shown as well: it is the page.
for (const sample of document.querySelectorAll('[data-sample]')) {
  const details = document.createElement('details');
  details.innerHTML = '<summary>Markup</summary><pre><code></code></pre>';
  const code = details.querySelector('code');
  const draw = () => {
    const lines = sample.outerHTML.replaceAll(' data-sample=""', '').split('\n');
    const indent = lines.at(-1).match(/^\s*/)[0];
    code.textContent = lines.map((line) => (line.startsWith(indent) ? line.slice(indent.length) : line)).join('\n');
  };
  draw();
  new MutationObserver(draw).observe(sample, { attributes: true, childList: true, subtree: true, characterData: true });
  sample.after(details);
}
