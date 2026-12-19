/**
 * Pure utilities for detecting and converting modern CSS color functions
 * (oklch, oklab, lab, lch, color, color-mix) that html2canvas v1.4.1 cannot parse.
 */

const UNSUPPORTED_FN_PATTERN = /(^|[^a-zA-Z0-9_-])(oklch|oklab|lab|lch|color-mix|color)\s*\(/i;

const UNSUPPORTED_FN_NAMES = new Set([
  'oklch',
  'oklab',
  'lab',
  'lch',
  'color',
  'color-mix',
]);

function isIdentChar(ch: string | undefined): boolean {
  if (!ch) return false;
  return /[a-zA-Z0-9_-]/.test(ch);
}

/**
 * Fast check whether a CSS value or stylesheet string contains any color function
 * unsupported by html2canvas v1.4.1.
 */
export function hasUnsupportedColorFunction(input: string): boolean {
  if (!input) return false;
  return UNSUPPORTED_FN_PATTERN.test(input);
}

export interface ReplaceColorOptions {
  /**
   * When true, skip replacing expressions whose arguments contain `var(...)`.
   * Useful when sanitizing raw CSS stylesheets before custom properties resolve.
   */
  skipWithVar?: boolean;
}

/**
 * Replaces every balanced occurrence of unsupported CSS color functions
 * (`oklch(...)`, `oklab(...)`, `lab(...)`, `lch(...)`, `color(...)`, `color-mix(...)`)
 * in a CSS value or stylesheet text using the provided resolver callback.
 */
export function replaceUnsupportedColorFunctions(
  input: string,
  resolver: (colorExpr: string) => string,
  options: ReplaceColorOptions = {}
): string {
  if (!input || !hasUnsupportedColorFunction(input)) {
    return input;
  }

  const { skipWithVar = false } = options;
  let result = '';
  let i = 0;
  const len = input.length;

  while (i < len) {
    // Only consider the start of an identifier token
    if (!isIdentChar(input[i]) || isIdentChar(input[i - 1])) {
      result += input[i];
      i++;
      continue;
    }

    // Read identifier name
    let nameEnd = i;
    while (nameEnd < len && isIdentChar(input[nameEnd])) {
      nameEnd++;
    }
    const fnName = input.slice(i, nameEnd);
    const fnLower = fnName.toLowerCase();

    // Check optional whitespace followed by '('
    let parenStart = nameEnd;
    while (parenStart < len && /\s/.test(input[parenStart])) {
      parenStart++;
    }

    if (UNSUPPORTED_FN_NAMES.has(fnLower) && input[parenStart] === '(') {
      // Find matching closing parenthesis
      let depth = 0;
      let cursor = parenStart;
      while (cursor < len) {
        const ch = input[cursor];
        if (ch === '(') depth++;
        else if (ch === ')') {
          depth--;
          if (depth === 0) {
            cursor++;
            break;
          }
        }
        cursor++;
      }

      // If unbalanced, emit as-is and advance
      if (depth !== 0) {
        result += input.slice(i, nameEnd);
        i = nameEnd;
        continue;
      }

      const fullExpr = input.slice(i, cursor);
      if (skipWithVar && /\bvar\s*\(/i.test(fullExpr)) {
        // Still sanitize any nested concrete color functions inside if desired,
        // or preserve the whole var-dependent expression for computed-style resolution.
        result += fullExpr;
      } else {
        result += resolver(fullExpr);
      }
      i = cursor;
      continue;
    }

    result += fnName;
    i = nameEnd;
  }

  return result;
}

/**
 * Creates a browser-side CSS color resolver backed by a 1x1 2D canvas.
 * Chromium natively renders oklch/oklab/lab/lch/color/color-mix to sRGB pixels,
 * producing html2canvas-safe rgb()/rgba() strings.
 */
export function createCanvasColorResolver(doc: Document = document): (expr: string) => string {
  const cache = new Map<string, string>();
  const canvas = doc.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });

  return (expr: string): string => {
    const trimmed = expr.trim();
    const cached = cache.get(trimmed);
    if (cached !== undefined) return cached;

    if (!ctx) {
      cache.set(trimmed, 'rgba(0, 0, 0, 0)');
      return 'rgba(0, 0, 0, 0)';
    }

    // Validate with CSS.supports when available so non-color expressions aren't corrupted
    if (typeof CSS !== 'undefined' && typeof CSS.supports === 'function') {
      if (!CSS.supports('color', trimmed)) {
        cache.set(trimmed, trimmed);
        return trimmed;
      }
    }

    try {
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = 'rgba(0, 0, 0, 0)';
      ctx.fillStyle = trimmed;
      ctx.fillRect(0, 0, 1, 1);
      const data = ctx.getImageData(0, 0, 1, 1).data;
      const r = data[0];
      const g = data[1];
      const b = data[2];
      const a = data[3];

      let resolved: string;
      if (a === 0) {
        resolved = 'rgba(0, 0, 0, 0)';
      } else if (a === 255) {
        resolved = `rgb(${r}, ${g}, ${b})`;
      } else {
        resolved = `rgba(${r}, ${g}, ${b}, ${Number((a / 255).toFixed(4))})`;
      }

      cache.set(trimmed, resolved);
      return resolved;
    } catch {
      cache.set(trimmed, 'rgba(0, 0, 0, 0)');
      return 'rgba(0, 0, 0, 0)';
    }
  };
}

/**
 * CSS properties inspected by html2canvas that may contain color values.
 */
export const COLOR_CSS_PROPERTIES: ReadonlyArray<{
  jsProp: keyof CSSStyleDeclaration;
  cssProp: string;
}> = [
  { jsProp: 'color', cssProp: 'color' },
  { jsProp: 'backgroundColor', cssProp: 'background-color' },
  { jsProp: 'borderTopColor', cssProp: 'border-top-color' },
  { jsProp: 'borderRightColor', cssProp: 'border-right-color' },
  { jsProp: 'borderBottomColor', cssProp: 'border-bottom-color' },
  { jsProp: 'borderLeftColor', cssProp: 'border-left-color' },
  { jsProp: 'outlineColor', cssProp: 'outline-color' },
  { jsProp: 'textDecorationColor', cssProp: 'text-decoration-color' },
  { jsProp: 'columnRuleColor', cssProp: 'column-rule-color' },
  { jsProp: 'caretColor', cssProp: 'caret-color' },
  { jsProp: 'boxShadow', cssProp: 'box-shadow' },
  { jsProp: 'textShadow', cssProp: 'text-shadow' },
  { jsProp: 'backgroundImage', cssProp: 'background-image' },
  { jsProp: 'fill', cssProp: 'fill' },
  { jsProp: 'stroke', cssProp: 'stroke' },
  { jsProp: 'stopColor', cssProp: 'stop-color' },
  { jsProp: 'floodColor', cssProp: 'flood-color' },
  { jsProp: 'lightingColor', cssProp: 'lighting-color' },
];

/**
 * Sanitizes a cloned document and target page element inside html2canvas's
 * `onclone` hook so no `oklch`/`oklab`/`lab`/`lch`/`color`/`color-mix`
 * functions remain in stylesheets or computed element styles.
 */
export function sanitizeClonedDocumentForHtml2Canvas(
  clonedDoc: Document,
  clonedEl: HTMLElement,
  resolveColor: (expr: string) => string
): void {
  // 1. Rewrite inline <style> tags (dev Vite Tailwind v4 styles)
  const styleTags = Array.from(clonedDoc.querySelectorAll('style'));
  for (const styleTag of styleTags) {
    const cssText = styleTag.textContent;
    if (cssText && hasUnsupportedColorFunction(cssText)) {
      styleTag.textContent = replaceUnsupportedColorFunctions(cssText, resolveColor, {
        skipWithVar: true,
      });
    }
  }

  // 2. Rewrite same-origin <link rel="stylesheet"> tags (production build CSS)
  const linkTags = Array.from(
    clonedDoc.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')
  );
  for (const linkTag of linkTags) {
    try {
      const sheet = linkTag.sheet;
      if (!sheet || !sheet.cssRules) continue;
      let combined = '';
      for (let i = 0; i < sheet.cssRules.length; i++) {
        combined += sheet.cssRules[i].cssText + '\n';
      }
      if (hasUnsupportedColorFunction(combined)) {
        const sanitized = replaceUnsupportedColorFunctions(combined, resolveColor, {
          skipWithVar: true,
        });
        const replacementStyle = clonedDoc.createElement('style');
        replacementStyle.textContent = sanitized;
        linkTag.parentNode?.insertBefore(replacementStyle, linkTag.nextSibling);
        linkTag.remove();
      }
    } catch {
      // Cross-origin stylesheet (e.g., Google Fonts) — safe to ignore
    }
  }

  // 3. Ensure document root and body have safe sRGB base styles
  for (const rootEl of [clonedDoc.documentElement, clonedDoc.body]) {
    if (!rootEl) continue;
    rootEl.style.setProperty('background-color', '#ffffff', 'important');
    rootEl.style.setProperty('color', '#000000', 'important');
    rootEl.style.setProperty('border-color', 'transparent', 'important');
    rootEl.style.setProperty('outline-color', 'transparent', 'important');
    rootEl.style.setProperty('box-shadow', 'none', 'important');
  }

  // 4. Clean screen-only preview border & shadow on the A4 page element itself
  clonedEl.style.setProperty('box-shadow', 'none', 'important');
  clonedEl.style.setProperty('border-color', 'transparent', 'important');
  clonedEl.style.setProperty('margin', '0', 'important');

  // 5. Walk ancestors + clonedEl + all descendants and normalize any remaining
  //    computed styles containing unsupported color functions (e.g. color-mix with var())
  const clonedWin = clonedDoc.defaultView;
  if (!clonedWin) return;

  const elementsToCheck: Element[] = [];
  let parent: Element | null = clonedEl.parentElement;
  while (parent && parent !== clonedDoc.body && parent !== clonedDoc.documentElement) {
    elementsToCheck.push(parent);
    parent = parent.parentElement;
  }
  elementsToCheck.push(clonedEl);
  clonedEl.querySelectorAll('*').forEach((child) => elementsToCheck.push(child));

  for (const el of elementsToCheck) {
    const styleTarget = (el as HTMLElement | SVGElement).style;
    if (!styleTarget) continue;
    const computed = clonedWin.getComputedStyle(el);

    for (const { jsProp, cssProp } of COLOR_CSS_PROPERTIES) {
      const value = computed[jsProp];
      if (typeof value === 'string' && hasUnsupportedColorFunction(value)) {
        const sanitizedVal = replaceUnsupportedColorFunctions(value, resolveColor);
        styleTarget.setProperty(cssProp, sanitizedVal, 'important');
      }
    }
  }
}
