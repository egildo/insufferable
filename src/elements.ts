/**
 * The system's elements, by the name that follows the prefix: `insufferable-tabs` is `tabs`. The system's own
 * prefix is declared once, in its resolver (`$extensions["dev.insufferable"].prefix`); the build renames the
 * elements from this list when an app chooses another, so a name is never guessed from the text around it.
 * And, in `freeId`, the one way an element makes up an `id`.
 */
export const elements = ['calendar', 'combobox', 'icon', 'menu', 'shell', 'splitter', 'table', 'tabs', 'toolbar', 'tooltip', 'tree'] as const;

/** A prefix a custom element name can start with: lower case, starting with a letter. */
export const validPrefix = (prefix: string) => /^[a-z][a-z0-9]*$/.test(prefix);

/**
 * Writes the elements of `text` under another prefix: every `from-tabs` that is a whole name becomes `to-tabs`,
 * so neither `--ins-icon-button` nor `from-tabs-extra` is touched.
 */
export function withPrefix(text: string, to: string, from: string) {
  const names = new RegExp(`(?<![\\w-])${from}-(${elements.join('|')})(?![\\w-])`, 'g');
  return text.replace(names, `${to}-$1`);
}

let count = 0;

/**
 * A name for an element that has none: `stem-n`. The number is never given twice, so a part taken out and put back
 * still has its own, and is passed over where the tree has the name already, as in markup an app saved and restored.
 * The root is asked only if it can be: an element that wakes after it was taken out has a plain element for one.
 */
export function freeId(element: Element, stem: string) {
  const root = element.getRootNode() as Node & Partial<NonElementParentNode>;
  let id: string;
  do id = `${stem}-${++count}`; while (root.getElementById?.(id));
  return id;
}
