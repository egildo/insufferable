/**
 * The reach of the frame of the development pages, `dev/page.css`. A rule of the frame that names a child of the body
 * reaches only what the frame's script marked as its own, `.frame`, so a page's own header and sections stay the kit's;
 * and a margin of the frame's classes sits in a layer, so that the kit's layered rules, a card's children kept at no
 * margin among them, outrank it. An unlayered rule would beat every layer of the kit.
 *
 * As in the other tests, the check runs first on a sheet made to break it, then on the frame as it stands.
 */

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import postcss from 'postcss';

/** The rules of a sheet that reach past what the frame marked, each named by its selector. */
const overreach = (css: string) => {
  const out: string[] = [];
  postcss.parse(css).walkRules((rule) => {
    for (const selector of rule.selectors) {
      if (/\bbody\s*>/.test(selector) && !selector.includes('.frame')) out.push(`${selector} reaches a page's own element`);
      const layered = rule.parent?.type === 'atrule' && (rule.parent as postcss.AtRule).name === 'layer';
      if (/\.(row|stack)\b/.test(selector) && !layered && rule.nodes.some((node) => node.type === 'decl' && node.prop.startsWith('margin'))) {
        out.push(`${selector} sets a margin outside a layer`);
      }
    }
  });
  return out;
};

test('the frame reaches only what it marked, and its margins give way to the kit', () => {
  assert.deepEqual(overreach('body > header { gap: 0 } body > section { margin: 0 } .row, .stack { margin-block: 0 }'), [
    "body > header reaches a page's own element",
    "body > section reaches a page's own element",
    '.row sets a margin outside a layer',
    '.stack sets a margin outside a layer',
  ]);
  assert.deepEqual(overreach('body > header.frame { gap: 0 } @layer ins.base.frame { .row { margin-block: 0 } }'), []);
  assert.deepEqual(overreach(readFileSync('dev/page.css', 'utf8')), []);
  assert.match(readFileSync('dev/page.js', 'utf8'), /header\.className = 'frame'/, "page.js no longer marks the frame's header");
});
