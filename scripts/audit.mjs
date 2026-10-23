#!/usr/bin/env node
/**
 * audit.mjs — accessibility and contrast audit.
 *
 * Drives headless Chrome over the DevTools Protocol and checks:
 *   1. colour contrast of every visible text node against its effective
 *      background (WCAG 2.1 AA: 4.5:1 body, 3:1 large text)
 *   2. images without an alt attribute
 *   3. form controls without an accessible name
 *   4. buttons and links without an accessible name
 *   5. heading order (no skipped levels)
 *   6. landmarks and the document language
 *   7. tap-target size on touch viewports
 *   8. images that failed to load
 *
 * Usage:
 *   node scripts/audit.mjs [baseUrl]
 *
 * The site must already be running (npm run preview).
 */

import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const BASE_URL = process.argv[2] ?? 'http://127.0.0.1:4173';
const PORT = 9335;

const CHROME_CANDIDATES = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
];

const failures = [];

function check(label, condition, detail = '') {
  const ok = Boolean(condition);
  console.log(`  ${ok ? 'PASS' : 'FAIL'}  ${label}${!ok && detail ? ` — ${detail}` : ''}`);
  if (!ok) failures.push(label);
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function findChrome() {
  for (const candidate of CHROME_CANDIDATES) {
    if (candidate.includes('\\') || candidate.includes('/')) {
      if (existsSync(candidate)) return candidate;
    }
  }
  return null;
}

class Cdp {
  constructor(url) {
    this.url = url;
    this.nextId = 1;
    this.pending = new Map();
  }

  connect() {
    return new Promise((resolve, reject) => {
      this.socket = new WebSocket(this.url);
      this.socket.addEventListener('open', () => resolve());
      this.socket.addEventListener('error', reject);
      this.socket.addEventListener('message', (event) => {
        const message = JSON.parse(event.data);
        const entry = this.pending.get(message.id);
        if (!entry) return;
        this.pending.delete(message.id);
        if (message.error) entry.reject(new Error(message.error.message));
        else entry.resolve(message.result);
      });
    });
  }

  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.socket.send(JSON.stringify({ id, method, params }));
    });
  }

  async evaluate(expression) {
    const result = await this.send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (result.exceptionDetails) {
      throw new Error(result.exceptionDetails.exception?.description ?? 'evaluate failed');
    }
    return result.result.value;
  }
}

async function waitForTarget() {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      const response = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      const targets = await response.json();
      const page = targets.find((t) => t.type === 'page');
      if (page?.webSocketDebuggerUrl) return page.webSocketDebuggerUrl;
    } catch {
      /* not up yet */
    }
    await sleep(250);
  }
  throw new Error('Chrome DevTools endpoint never came up');
}

/**
 * Runs in the page. Walks every visible text node, resolves the effective
 * background colour by climbing the ancestor chain, and computes the WCAG
 * contrast ratio.
 */
const PAGE_AUDIT = `(() => {
  const parse = (value) => {
    if (!value || value === 'transparent') return null;
    // rgb() / rgba()
    let match = value.match(/rgba?\\(([^)]+)\\)/);
    if (match) {
      const parts = match[1].split(/[,\\s\\/]+/).filter(Boolean).map(Number);
      return { r: parts[0], g: parts[1], b: parts[2], a: parts.length > 3 ? parts[3] : 1 };
    }
    // color(srgb r g b / a) — how Chrome serialises color-mix()
    match = value.match(/color\\(srgb\\s+([^)]+)\\)/);
    if (match) {
      const parts = match[1].split(/[\\s\\/]+/).filter(Boolean).map(Number);
      return {
        r: parts[0] * 255,
        g: parts[1] * 255,
        b: parts[2] * 255,
        a: parts.length > 3 ? parts[3] : 1,
      };
    }
    return null;
  };

  const over = (fg, bg) => ({
    r: fg.r * fg.a + bg.r * (1 - fg.a),
    g: fg.g * fg.a + bg.g * (1 - fg.a),
    b: fg.b * fg.a + bg.b * (1 - fg.a),
    a: 1,
  });

  const blend = (fg, bg) => ({
    r: fg.r * fg.a + bg.r * (1 - fg.a),
    g: fg.g * fg.a + bg.g * (1 - fg.a),
    b: fg.b * fg.a + bg.b * (1 - fg.a),
    a: 1,
  });

  const luminance = ({ r, g, b }) => {
    const channel = (c) => {
      const s = c / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
  };

  const ratio = (a, b) => {
    const l1 = luminance(a);
    const l2 = luminance(b);
    const [hi, lo] = l1 > l2 ? [l1, l2] : [l2, l1];
    return (hi + 0.05) / (lo + 0.05);
  };

  const effectiveBackground = (el) => {
    let node = el;
    let acc = null;
    while (node && node !== document.documentElement.parentNode) {
      const style = getComputedStyle(node);
      const bg = parse(style.backgroundColor);
      const bgImage = style.backgroundImage;
      const hasImage = bgImage && bgImage !== 'none';
      if (bg && bg.a > 0) {
        acc = acc ? blend(acc, { r: bg.r, g: bg.g, b: bg.b, a: bg.a }) : { r: bg.r, g: bg.g, b: bg.b, a: bg.a };
        if (acc.a >= 0.999) return acc;
        // A gradient or image means the true background is unknowable from
        // computed styles — stop climbing and report what we have.
        if (hasImage) return acc;
      }
      if (hasImage) return acc ?? { r: 255, g: 255, b: 255, a: 1 };
      node = node.parentElement;
    }
    return acc ?? { r: 255, g: 255, b: 255, a: 1 };
  };

  const results = { contrast: [], noAlt: [], noName: [], headings: [], tapTargets: [], brokenImages: [] };

  const visible = (el) => {
    const style = getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') return false;
    if (Number(style.opacity) === 0) return false;
    const box = el.getBoundingClientRect();
    return box.width > 0 && box.height > 0;
  };

  // --- contrast -----------------------------------------------------------
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const seen = new Set();
  let node;
  while ((node = walker.nextNode())) {
    const text = node.textContent.trim();
    if (!text) continue;
    const el = node.parentElement;
    if (!el || seen.has(el)) continue;
    seen.add(el);
    if (!visible(el)) continue;
    if (el.closest('script, style, noscript')) continue;
    // Decorative content is removed from the accessibility tree, so the
    // contrast rules do not apply to it.
    if (el.closest('[aria-hidden="true"]')) continue;

    const style = getComputedStyle(el);
    const fg = parse(style.color);
    if (!fg) continue;

    let bg = effectiveBackground(el);
    if (fg.a < 1) fg = over(fg, bg);

    const size = parseFloat(style.fontSize);
    const weight = Number(style.fontWeight) || 400;
    const large = size >= 24 || (size >= 18.66 && weight >= 700);
    const required = large ? 3 : 4.5;
    const value = ratio(fg, bg);

    if (value < required) {
      results.contrast.push({
        text: text.slice(0, 60),
        ratio: Math.round(value * 100) / 100,
        required,
        color: style.color,
        background: 'rgb(' + Math.round(bg.r) + ', ' + Math.round(bg.g) + ', ' + Math.round(bg.b) + ')',
        fontSize: size,
        weight,
        tag: el.tagName,
        cls: (el.className && String(el.className).slice(0, 70)) || '',
      });
    }
  }

  // --- images -------------------------------------------------------------
  for (const img of document.images) {
    if (!img.hasAttribute('alt')) {
      results.noAlt.push({ src: img.getAttribute('src'), cls: String(img.className || '') });
    }
    if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) {
      results.brokenImages.push(img.getAttribute('src'));
    }
  }

  // --- accessible names ---------------------------------------------------
  const name = (el) => {
    const aria = el.getAttribute('aria-label');
    if (aria && aria.trim()) return aria.trim();
    const labelledby = el.getAttribute('aria-labelledby');
    if (labelledby) {
      const target = document.getElementById(labelledby);
      if (target && target.textContent.trim()) return target.textContent.trim();
    }
    if (el.id) {
      const label = document.querySelector('label[for="' + CSS.escape(el.id) + '"]');
      if (label && label.textContent.trim()) return label.textContent.trim();
    }
    const wrapping = el.closest('label');
    if (wrapping && wrapping.textContent.trim()) return wrapping.textContent.trim();
    if (el.title && el.title.trim()) return el.title.trim();
    if (el.tagName === 'INPUT' && el.type === 'submit' && el.value) return el.value;
    return (el.textContent || '').trim();
  };

  for (const el of document.querySelectorAll('input, select, textarea')) {
    if (!visible(el) && el.type !== 'hidden') continue;
    if (!name(el)) results.noName.push({ tag: el.tagName, id: el.id, type: el.type });
  }
  for (const el of document.querySelectorAll('button, a[href]')) {
    if (!visible(el)) continue;
    if (!name(el)) results.noName.push({ tag: el.tagName, cls: String(el.className || '').slice(0, 60) });
  }

  // --- heading order ------------------------------------------------------
  let previous = 0;
  for (const h of document.querySelectorAll('h1, h2, h3, h4, h5, h6')) {
    if (!visible(h)) continue;
    const level = Number(h.tagName[1]);
    if (previous && level > previous + 1) {
      results.headings.push({ from: previous, to: level, text: h.textContent.trim().slice(0, 50) });
    }
    previous = level;
  }

  // --- tap targets --------------------------------------------------------
  const hidden = (el) => {
    const style = getComputedStyle(el);
    const box = el.getBoundingClientRect();
    // The sr-only pattern: clipped to 1px and positioned off the flow.
    if (box.width <= 2 && box.height <= 2) return true;
    if (style.clipPath && style.clipPath !== 'none' && box.width <= 2) return true;
    if (style.clip && style.clip !== 'auto' && box.width <= 2) return true;
    return false;
  };

  for (const el of document.querySelectorAll('button, a[href], input, select')) {
    if (!visible(el)) continue;
    if (hidden(el)) continue;
    // A radio or checkbox is targeted through its label, so measure that.
    const target =
      el.tagName === 'INPUT' && (el.type === 'radio' || el.type === 'checkbox')
        ? el.closest('label') ?? el
        : el;
    const box = target.getBoundingClientRect();
    if (box.height < 24 || box.width < 24) {
      results.tapTargets.push({
        tag: el.tagName,
        text: (el.textContent || el.value || el.id || '').trim().slice(0, 40),
        w: Math.round(box.width),
        h: Math.round(box.height),
      });
    }
  }

  return results;
})()`;

async function main() {
  const chrome = findChrome();
  if (!chrome) {
    console.error('No Chrome/Chromium binary found.');
    process.exit(1);
  }

  const profile = mkdtempSync(join(tmpdir(), 'ss-audit-'));
  const child = spawn(
    chrome,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--no-first-run',
      '--disable-extensions',
      '--hide-scrollbars',
      `--remote-debugging-port=${PORT}`,
      `--user-data-dir=${profile}`,
      'about:blank',
    ],
    { stdio: 'ignore' },
  );

  let cdp;
  try {
    cdp = new Cdp(await waitForTarget());
    await cdp.connect();
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');

    for (const route of ['/', '/book']) {
      for (const viewport of [
        { width: 1440, height: 900, label: 'desktop' },
        { width: 390, height: 844, label: 'mobile' },
      ]) {
        console.log(`\nAudit  ${BASE_URL}${route}  (${viewport.label} ${viewport.width}px)`);
        await cdp.send('Emulation.setDeviceMetricsOverride', {
          width: viewport.width,
          height: viewport.height,
          deviceScaleFactor: 1,
          mobile: viewport.width < 768,
        });
        await cdp.send('Page.navigate', { url: `${BASE_URL}${route}` });
        await sleep(1800);

        const report = await cdp.evaluate(PAGE_AUDIT);

        check(
          'no contrast failures (WCAG AA)',
          report.contrast.length === 0,
          report.contrast.length
            ? `${report.contrast.length} failing: ` +
                report.contrast
                  .map(
                    (c) =>
                      `${c.ratio}:1 (need ${c.required}) "${c.text}" ${c.color} on ${c.background} .${c.cls}`,
                  )
                  .join(' | ')
            : '',
        );
        check(
          'every image has an alt attribute',
          report.noAlt.length === 0,
          JSON.stringify(report.noAlt),
        );
        check(
          'no broken images',
          report.brokenImages.length === 0,
          JSON.stringify(report.brokenImages),
        );
        check(
          'every control has an accessible name',
          report.noName.length === 0,
          JSON.stringify(report.noName),
        );
        check(
          'heading levels are not skipped',
          report.headings.length === 0,
          JSON.stringify(report.headings),
        );
        check(
          'interactive targets are at least 24px',
          report.tapTargets.length === 0,
          JSON.stringify(report.tapTargets),
        );

        const page = await cdp.evaluate(`({
        lang: document.documentElement.lang,
        title: document.title,
        h1: [...document.querySelectorAll('h1')].map((h) => h.textContent.trim()),
        main: !!document.querySelector('main'),
        nav: !!document.querySelector('nav'),
        footer: !!document.querySelector('footer'),
        skipLink: !!document.querySelector('a[href="#main"]'),
      })`);
        check('document language is set', page.lang === 'en', page.lang);
        check('exactly one h1', page.h1.length === 1, JSON.stringify(page.h1));
        check('title present', Boolean(page.title), page.title);
        check('main landmark present', page.main);
        check('nav landmark present', page.nav);
        check('footer landmark present', page.footer);
        check('skip link present', page.skipLink);
      }
    }
  } finally {
    cdp?.close?.();
    child.kill();
    try {
      rmSync(profile, { recursive: true, force: true, maxRetries: 3, retryDelay: 200 });
    } catch {
      /* Chrome may still hold a lock on the profile */
    }
  }

  console.log(
    failures.length
      ? `\nAUDIT FAILED — ${failures.length} check(s) failed.`
      : '\nAUDIT PASSED — all checks green.',
  );
  process.exit(failures.length ? 1 : 0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
