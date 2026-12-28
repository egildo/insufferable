// The frame of every development page, read with `page.css`. A page holds only its sections; this module
// writes what every page shares around them, so that no page repeats it. Without it a page still shows its
// sections, and loses the header, the headings, the log and the markup.

const root = document.documentElement;

// The header, from the page's title: "insufferable · button" links the first part to the index and heads the
// page with the rest. The index's own title has no second part, and it is not linked to itself. The three switches
// are native selects, so the frame is a use of the kit too. A page that names its document with `<link rel="help">`
// gets a link to it here. The header is marked as the frame's, so that its rules leave a page's own header alone.
const [kit, name] = document.title.split(' · ');
const help = document.querySelector('link[rel=help]');
const header = document.createElement('header');
header.className = 'frame';
const links = [name && `<a href="index.html">${kit}</a>`, help && `<a href="${help.getAttribute('href')}">its document</a>`].filter(Boolean);
header.innerHTML = `
  ${links.length ? `<div>${links.join(' · ')}</div>` : ''}
  <h1>${name ?? kit}</h1>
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
// spelled out. A section that has a name already is the page's own region, named by the page or by another element,
// as a tab names its panel, and takes no heading from the frame.
for (const section of document.querySelectorAll('body > section[id]:not([aria-label], [aria-labelledby])')) {
  const heading = document.createElement('h2');
  const words = section.id === 'rtl' ? 'right to left' : section.id.replaceAll('-', ' ');
  heading.textContent = words[0].toUpperCase() + words.slice(1);
  heading.id = `${section.id}-heading`;
  section.prepend(heading);
}

// A state table wider than the page's column scrolls sideways in a box of its own, so that it never runs past the
// page. While it is wider, the box is a region named by the section's heading and takes focus, so that a keyboard
// scrolls it too (WCAG 2.1.1; Adrian Roselli's pattern of a scrolling table). A table that fits is left without the
// role and the tab stop, since there is nothing to scroll. The kit's `<insufferable-table>` scrolls too, but gives
// neither name nor focus, and stretches the table to the box's width.
for (const table of document.querySelectorAll('body > section#states > table')) {
  const box = document.createElement('div');
  box.className = 'scroll';
  table.before(box);
  box.append(table);
  // The box narrows with the window and the table widens with what it holds: either may make it wider than the box.
  const observer = new ResizeObserver(() => {
    const wide = box.scrollWidth > box.clientWidth;
    for (const [attribute, value] of [['role', 'region'], ['aria-labelledby', 'states-heading'], ['tabindex', '0']]) {
      if (wide) box.setAttribute(attribute, value);
      else box.removeAttribute(attribute);
    }
  });
  observer.observe(box);
  observer.observe(table);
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
  element.getRootNode().getElementById?.(element.getAttribute('aria-labelledby'))?.textContent.trim() ??
  element.textContent.trim();

document.addEventListener('command', (event) => {
  log(`command ${event.command} from "${named(event.source)}" to #${event.target.id}`);
}, { capture: true });

// Under every sample, its markup as this page's own file has it: what a reader is meant to copy. What an element
// writes once it runs, a name or a `commandfor` among it, belongs to this one element, and would point a copy at it.
// A sample is the file's own, in the file's order, so no script may add, take out or move one before this runs.
const written = fetch(location.href).then((page) => page.text())
  .then((text) => new DOMParser().parseFromString(text, 'text/html').querySelectorAll('[data-sample]'))
  .catch(() => []);
for (const [index, sample] of document.querySelectorAll('[data-sample]').entries()) {
  const details = document.createElement('details');
  details.innerHTML = '<summary>Markup</summary><pre><code></code></pre>';
  const code = details.querySelector('code');
  written.then((samples) => {
    if (!samples[index]) return details.remove();
    const lines = samples[index].outerHTML.replaceAll(' data-sample=""', '').split('\n');
    const indent = lines.at(-1).match(/^\s*/)[0];
    code.textContent = lines.map((line) => (line.startsWith(indent) ? line.slice(indent.length) : line)).join('\n');
  });
  sample.after(details);
}
