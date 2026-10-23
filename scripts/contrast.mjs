#!/usr/bin/env node
/**
 * contrast.mjs — WCAG contrast calculator for the brand palette.
 *
 * Usage:
 *   node scripts/contrast.mjs
 *
 * Reads the tokens straight out of `src/index.css` so the numbers can never
 * drift from what the site actually renders, then prints the ratio of every
 * foreground/background pair the design system relies on, against the WCAG
 * 2.1 AA thresholds (4.5:1 body text, 3:1 large text and UI boundaries).
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const hex = (value) => ({
  r: parseInt(value.slice(1, 3), 16),
  g: parseInt(value.slice(3, 5), 16),
  b: parseInt(value.slice(5, 7), 16),
});

const luminance = ({ r, g, b }) => {
  const channel = (value) => {
    const s = value / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
};

const contrast = (a, b) => {
  const l1 = luminance(a);
  const l2 = luminance(b);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
};

const css = fs.readFileSync(path.join(ROOT, 'src', 'index.css'), 'utf8');

/** Pull `--color-<name>: #hex;` out of the `@theme` block. */
const tokens = {};
for (const match of css.matchAll(/--color-([a-z0-9-]+):\s*(#[0-9a-f]{6})\s*;/gi)) {
  tokens[match[1]] = match[2];
}

const missing = ['surface', 'teal', 'blue', 'ink', 'ink-muted', 'brand-deep'].filter(
  (name) => !tokens[name],
);
if (missing.length) {
  console.error(`Could not read these tokens from src/index.css: ${missing.join(', ')}`);
  process.exit(1);
}

const WHITE = hex('#FFFFFF');
const SURFACE = hex(tokens.surface);
/** `bg-surface-muted/25` over the page surface. */
const MUTED_SECTION = {
  r: 0.25 * 190 + 0.75 * 247,
  g: 0.25 * 216 + 0.75 * 249,
  b: 0.25 * 212 + 0.75 * 249,
};
const BRAND_DEEP = hex(tokens['brand-deep']);

/** Colours that are used to carry text. */
const FOREGROUNDS = [
  ['blue (action)', tokens.blue],
  ['ink', tokens.ink],
  ['ink-soft', tokens['ink-soft']],
  ['ink-accent', tokens['ink-accent']],
  ['ink-muted', tokens['ink-muted']],
];

/** Colours that are used as a background. */
const BACKGROUNDS = [
  ['surface', tokens.surface],
  ['white', '#FFFFFF'],
  ['muted section', null],
  ['teal', tokens.teal],
  ['brand-deep', tokens['brand-deep']],
  ['blue', tokens.blue],
];

const surfaces = [
  ['surface', SURFACE],
  ['white', WHITE],
  ['muted section', MUTED_SECTION],
];

const rows = [];
for (const [name, value] of FOREGROUNDS) {
  const colour = hex(value);
  rows.push({
    colour: `${name} ${value}`,
    'on surface': contrast(colour, SURFACE).toFixed(2),
    'on white': contrast(colour, WHITE).toFixed(2),
    'on muted section': contrast(colour, MUTED_SECTION).toFixed(2),
    'white on it': contrast(WHITE, colour).toFixed(2),
    'ink on it': contrast(hex(tokens.ink), colour).toFixed(2),
    'brand-deep on it': contrast(BRAND_DEEP, colour).toFixed(2),
  });
}

console.table(rows);

/** What text is allowed on each background surface. */
const onBackground = [];
for (const [name, value] of BACKGROUNDS) {
  const background = value === null ? MUTED_SECTION : hex(value);
  const options = [
    ['ink', hex(tokens.ink)],
    ['brand-deep', BRAND_DEEP],
    ['white', WHITE],
  ].map(([label, colour]) => `${label} ${contrast(colour, background).toFixed(2)}:1`);

  onBackground.push({
    background: name === 'muted section' ? 'muted section' : `${name} ${value ?? ''}`,
    'text options': options.join('   '),
    'best': options
      .map((option) => {
        const [label, ratio] = option.split(' ');
        return { label, ratio: parseFloat(ratio) };
      })
      .sort((a, b) => b.ratio - a.ratio)[0].label,
  });
}

console.log('\nText options per background surface:\n');
console.table(onBackground);

const fails = [];
for (const [name, value] of FOREGROUNDS) {
  const colour = hex(value);
  for (const [surface, surfaceHex] of surfaces) {
    const ratio = contrast(colour, surfaceHex);
    if (ratio < 4.5) fails.push(`${name} on ${surface}: ${ratio.toFixed(2)}:1`);
  }
}

/** Surfaces that no allowed foreground can sit on at AA. */
for (const [name, value] of BACKGROUNDS) {
  const background = value === null ? MUTED_SECTION : hex(value);
  const best = Math.max(
    contrast(hex(tokens.ink), background),
    contrast(BRAND_DEEP, background),
    contrast(WHITE, background),
  );
  if (best < 4.5) fails.push(`no AA text on ${name}: best ${best.toFixed(2)}:1`);
}

console.log(
  fails.length ? `\nBelow 4.5:1:\n  ${fails.join('\n  ')}` : '\nAll foregrounds pass 4.5:1.',
);
