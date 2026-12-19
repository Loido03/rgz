import test from 'node:test';
import assert from 'node:assert/strict';
import {
  hasUnsupportedColorFunction,
  replaceUnsupportedColorFunctions,
} from './pdfColorSanitizer';

test('detects oklch, oklab, lab, lch, color(), and color-mix() accurately', () => {
  assert.equal(hasUnsupportedColorFunction('oklch(0.869 0.022 252.894)'), true);
  assert.equal(hasUnsupportedColorFunction('oklab(0.5 0.1 -0.1 / 0.5)'), true);
  assert.equal(hasUnsupportedColorFunction('lab(50% 40 59.5)'), true);
  assert.equal(hasUnsupportedColorFunction('lch(52.2% 72.2 50)'), true);
  assert.equal(hasUnsupportedColorFunction('color(srgb 0.2 0.4 0.6)'), true);
  assert.equal(hasUnsupportedColorFunction('color-mix(in oklab, red 50%, blue)'), true);
  assert.equal(hasUnsupportedColorFunction('OKLCH(90% 0.01 250)'), true);

  // Must not trigger false positives on standard CSS colors or property names
  assert.equal(hasUnsupportedColorFunction('rgb(203, 213, 225)'), false);
  assert.equal(hasUnsupportedColorFunction('rgba(0, 0, 0, 0.1)'), false);
  assert.equal(hasUnsupportedColorFunction('#ffffff'), false);
  assert.equal(hasUnsupportedColorFunction('background-color: #fff;'), false);
  assert.equal(hasUnsupportedColorFunction('var(--color-slate-300)'), false);
});

test('replaces Tailwind v4 :root oklch variables in stylesheet text', () => {
  const css = `
    :root {
      --color-slate-300: oklch(86.9% 0.022 252.894);
      --color-blue-700: oklch(48.8% 0.243 264.376);
      --color-white: #ffffff;
    }
  `;

  const replaced = replaceUnsupportedColorFunctions(css, (expr) => {
    if (expr.includes('86.9%')) return 'rgb(203, 213, 225)';
    if (expr.includes('48.8%')) return 'rgb(29, 78, 216)';
    return 'rgb(0, 0, 0)';
  });

  assert.equal(hasUnsupportedColorFunction(replaced), false);
  assert.match(replaced, /--color-slate-300:\s*rgb\(203, 213, 225\);/);
  assert.match(replaced, /--color-blue-700:\s*rgb\(29, 78, 216\);/);
  assert.match(replaced, /--color-white:\s*#ffffff;/);
});

test('handles nested parentheses in color-mix and compound box-shadow values', () => {
  const shadow =
    '0 4px 6px -1px color-mix(in oklab, oklch(0.2 0.01 250) 10%, transparent), 0 2px 4px -2px oklab(0 0 0 / 0.1)';

  const calls: string[] = [];
  const replaced = replaceUnsupportedColorFunctions(shadow, (expr) => {
    calls.push(expr);
    return 'rgba(0, 0, 0, 0.1)';
  });

  assert.equal(calls.length, 2);
  assert.equal(calls[0], 'color-mix(in oklab, oklch(0.2 0.01 250) 10%, transparent)');
  assert.equal(calls[1], 'oklab(0 0 0 / 0.1)');
  assert.equal(
    replaced,
    '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)'
  );
  assert.equal(hasUnsupportedColorFunction(replaced), false);
});

test('skipWithVar preserves var()-dependent color-mix in raw CSS while resolving static oklch', () => {
  const css = `
    :root { --c: oklch(0.7 0.1 200); }
    .box { background: color-mix(in oklab, var(--c) 50%, transparent); border-color: oklch(0.8 0.02 250); }
  `;

  const replaced = replaceUnsupportedColorFunctions(
    css,
    () => 'rgb(128, 128, 128)',
    { skipWithVar: true }
  );

  assert.match(replaced, /--c:\s*rgb\(128, 128, 128\)/);
  assert.match(replaced, /border-color:\s*rgb\(128, 128, 128\)/);
  assert.match(replaced, /color-mix\(in oklab, var\(--c\) 50%, transparent\)/);
});

test('does not touch custom function names sharing a suffix like my-color()', () => {
  const css = 'background: my-color(1, 2, 3); filter: custom-lab(50%);';
  const replaced = replaceUnsupportedColorFunctions(css, () => 'rgb(0, 0, 0)');
  assert.equal(replaced, css);
});
