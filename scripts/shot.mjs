#!/usr/bin/env node
/**
 * shot.mjs — capture screenshots of the running site with headless Chrome.
 *
 * Usage:
 *   node scripts/shot.mjs <baseUrl> <outputDir> [route...]
 *
 * Routes may be paths ("/book") or "#anchor" targets, in which case the page
 * is scrolled to that element before the capture.
 *
 * Each shot is written as "<route>.png" inside <outputDir>.
 */

import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const BASE_URL = process.argv[2] ?? 'http://127.0.0.1:4173';
const OUT_DIR = process.argv[3] ?? 'screenshots';
const ROUTES = process.argv.slice(4).length ? process.argv.slice(4) : ['/'];
const PORT = 9334;

const CHROME_CANDIDATES = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
];

const VIEWPORTS = [
  { width: 1440, height: 900, label: 'desktop', mobile: false },
  { width: 390, height: 844, label: 'mobile', mobile: true },
];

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

async function main() {
  const chrome = findChrome();
  if (!chrome) {
    console.error('No Chrome/Chromium binary found.');
    process.exit(1);
  }

  mkdirSync(OUT_DIR, { recursive: true });

  const profile = mkdtempSync(join(tmpdir(), 'ss-shot-'));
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

    for (const route of ROUTES) {
      const [path, anchor] = route.split('#');
      for (const viewport of VIEWPORTS) {
        await cdp.send('Emulation.setDeviceMetricsOverride', {
          width: viewport.width,
          height: viewport.height,
          deviceScaleFactor: 1,
          mobile: viewport.mobile,
        });
        await cdp.send('Page.navigate', { url: `${BASE_URL}${path || '/'}` });
        await sleep(1800);
        if (anchor) {
          await cdp.send('Runtime.evaluate', {
            expression: `document.getElementById(${JSON.stringify(anchor)})?.scrollIntoView()`,
          });
          await sleep(700);
        }
        const shot = await cdp.send('Page.captureScreenshot', { format: 'png' });
        const name = `${(path || '/').replace(/[^\w]+/g, '_') || 'root'}${
          anchor ? `-${anchor}` : ''
        }-${viewport.label}.png`;
        const { writeFileSync } = await import('node:fs');
        writeFileSync(join(OUT_DIR, name), Buffer.from(shot.data, 'base64'));
        console.log(`saved ${join(OUT_DIR, name)}`);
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
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
