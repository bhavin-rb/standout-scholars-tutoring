#!/usr/bin/env node
/**
 * smoke.mjs — end-to-end smoke test for the Standout Scholars site.
 *
 * Drives a real headless Chrome over the DevTools Protocol:
 *   1. loads the landing page and checks the key content is present
 *   2. loads the booking page and checks the form rendered
 *   3. fills every field, picks a date and a time slot, and submits
 *   4. checks the confirmation panel appeared with the submitted values
 *   5. fails if the browser logged any error or uncaught exception
 *
 * Usage:
 *   node scripts/smoke.mjs [baseUrl]
 *
 * The site must already be running (npm run preview).
 */

import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const BASE_URL = process.argv[2] ?? 'http://127.0.0.1:4173';
const PORT = 9333;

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
const notes = [];

function check(label, condition, detail = '') {
  const ok = Boolean(condition);
  console.log(`${ok ? '  PASS' : '  FAIL'}  ${label}${detail && !ok ? ` — ${detail}` : ''}`);
  if (!ok) failures.push(label);
  return ok;
}

// --------------------------------------------------------------- CDP client

class Cdp {
  constructor(url) {
    this.socket = new WebSocket(url);
    this.nextId = 1;
    this.pending = new Map();
    this.errors = [];
    this.handlers = new Map();
  }

  /** Register a handler for a CDP event, e.g. 'Fetch.requestPaused'. */
  on(method, handler) {
    this.handlers.set(method, handler);
  }

  async connect() {
    await new Promise((resolve, reject) => {
      this.socket.addEventListener('open', resolve, { once: true });
      this.socket.addEventListener('error', reject, { once: true });
    });
    this.socket.addEventListener('message', (event) => {
      const message = JSON.parse(event.data);
      if (message.id && this.pending.has(message.id)) {
        const { resolve, reject } = this.pending.get(message.id);
        this.pending.delete(message.id);
        if (message.error) reject(new Error(JSON.stringify(message.error)));
        else resolve(message.result);
        return;
      }
      this.handleEvent(message);
    });
  }

  handleEvent(message) {
    const handler = this.handlers.get(message.method);
    if (handler) handler(message.params);
    if (message.method === 'Runtime.exceptionThrown') {
      const details = message.params.exceptionDetails;
      this.errors.push(
        `uncaught: ${details.exception?.description ?? details.text}`,
      );
    }
    if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') {
      const text = message.params.args.map((a) => a.value ?? a.description ?? '').join(' ');
      this.errors.push(`console.error: ${text}`);
    }
    if (message.method === 'Log.entryAdded' && message.params.entry.level === 'error') {
      this.errors.push(`log: ${message.params.entry.text}`);
    }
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

  close() {
    try {
      this.socket.close();
    } catch {
      /* ignore */
    }
  }
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function findChrome() {
  for (const candidate of CHROME_CANDIDATES) {
    if (candidate.includes('\\') || candidate.includes('/')) {
      if (existsSync(candidate)) return candidate;
    }
  }
  return null;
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

async function goto(cdp, url) {
  await cdp.send('Page.navigate', { url });
  await sleep(1200);
}

// -------------------------------------------------------------------- test

async function main() {
  const chrome = await findChrome();
  if (!chrome) {
    console.error('No Chrome/Chromium binary found.');
    process.exit(1);
  }

  const profile = mkdtempSync(join(tmpdir(), 'ss-smoke-'));
  const child = spawn(
    chrome,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--no-first-run',
      '--disable-extensions',
      `--remote-debugging-port=${PORT}`,
      `--user-data-dir=${profile}`,
      'about:blank',
    ],
    { stdio: 'ignore' },
  );

  let cdp;
  try {
    const wsUrl = await waitForTarget();
    cdp = new Cdp(wsUrl);
    await cdp.connect();
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Log.enable');

    console.log(`\nLanding page  ${BASE_URL}/`);
    await goto(cdp, `${BASE_URL}/`);
    const homeText = await cdp.evaluate('document.body.innerText');
    check('hero headline rendered', homeText.includes('taught one-to-one'));
    check('brand lockup image present', await cdp.evaluate(
      '!!document.querySelector(\'img[src="/brand/logo-white.png"]\')',
    ));
    check('subjects section rendered', homeText.includes('Kinematics'));
    check('schedule section rendered', homeText.includes('Monday to Friday'));
    check('price rendered', homeText.includes('25,000'));
    check('free test class offered', homeText.includes('Free test class'));
    check('faq rendered', homeText.includes('reschedule'));
    check('nav links present', homeText.includes('How it works'));
    check('tutor section rendered', homeText.includes('Mathematics & Physics only'));
    check('tutor contact shown', homeText.includes('bhavin1234@gmail.com'));

    // Structured data and the canonical link.
    const seo = await cdp.evaluate(`
      (() => {
        const script = document.querySelector('script[type="application/ld+json"]');
        const canonical = document.querySelector('link[rel="canonical"]');
        let types = [];
        try {
          const data = JSON.parse(script.textContent);
          types = data['@graph'].map((node) => node['@type']);
        } catch (e) {
          types = ['PARSE_ERROR'];
        }
        return { types, canonical: canonical ? canonical.href : null };
      })()
    `);
    check('json-ld parses', !seo.types.includes('PARSE_ERROR'), JSON.stringify(seo.types));
    check('json-ld has the tutor', seo.types.includes('Person'));
    check('json-ld has the service', seo.types.includes('TutoringService'));
    check('json-ld has the website', seo.types.includes('WebSite'));
    check('canonical link present', Boolean(seo.canonical), seo.canonical ?? 'missing');

    // Anchor navigation must scroll to the section, not sit at the top.
    await cdp.evaluate(`
      (() => {
        const link = [...document.querySelectorAll('nav a')].find((a) => a.textContent.trim() === 'Schedule');
        link.click();
        return true;
      })()
    `);
    await sleep(1200);
    const scrolled = await cdp.evaluate('window.scrollY');
    check('nav anchor scrolls to the section', scrolled > 200, `scrollY=${scrolled}`);
    const scheduleVisible = await cdp.evaluate(`
      (() => {
        const el = document.getElementById('schedule');
        if (!el) return false;
        const box = el.getBoundingClientRect();
        return box.top < window.innerHeight && box.bottom > 0;
      })()
    `);
    check('schedule section in view after anchor click', scheduleVisible);
    await cdp.evaluate('window.scrollTo(0, 0)');
    await sleep(300);

    console.log(`\nBooking page  ${BASE_URL}/book`);
    await goto(cdp, `${BASE_URL}/book`);
    const bookText = await cdp.evaluate('document.body.innerText');
    check('form heading rendered', bookText.includes('Tell me what you are stuck on'));
    check('lesson type field', bookText.includes('Free Test Class'));
    check('help textarea', bookText.includes('What would you like help with today?'));
    check('date picker', bookText.includes('Preferred date'));
    check('slot picker', bookText.includes('Preferred time slot'));

    // Intercept the Google Form POST so the test never writes to the real
    // Sheet, and so the exact payload can be asserted.
    const captured = { postData: null, url: null };
    cdp.on('Fetch.requestPaused', async (params) => {
      captured.postData = params.request.postData ?? '';
      captured.url = params.request.url;
      await cdp.send('Fetch.fulfillRequest', {
        requestId: params.requestId,
        responseCode: 204,
        responseHeaders: [{ name: 'Access-Control-Allow-Origin', value: '*' }],
        body: '',
      });
    });
    await cdp.send('Fetch.enable', {
      patterns: [{ urlPattern: '*formResponse*', requestStage: 'Request' }],
    });

    /** Fill every field, pick a date and a slot, and submit. */
    const runBooking = async (lessonType) => {
      captured.postData = null;
      await goto(cdp, `${BASE_URL}/book`);

      await cdp.evaluate(`
        (() => {
          const setValue = (el, value) => {
            const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
            Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, value);
            el.dispatchEvent(new Event('input', { bubbles: true }));
          };
          const radio = [...document.querySelectorAll('input[name="lessonType"]')]
            .find((el) => el.value === ${JSON.stringify(lessonType)});
          radio.click();

          setValue(document.getElementById('name'), 'Amina Juma');
          setValue(document.getElementById('email'), 'amina@example.com');
          setValue(document.getElementById('whatsapp'), '+255 769 065 649');

          const select = (id, value) => {
            const el = document.getElementById(id);
            Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(el, value);
            el.dispatchEvent(new Event('change', { bubbles: true }));
          };
          select('subject', 'Mathematics');
          select('level', 'Secondary School');

          setValue(document.getElementById('help'), 'I cannot solve quadratic equations with no real roots.');
          setValue(document.getElementById('notes'), 'Preparing for the June exam.');
          return true;
        })()
      `);
      await sleep(200);

      const filled = await cdp.evaluate(`
        ({
          name: document.getElementById('name').value,
          subject: document.getElementById('subject').value,
          level: document.getElementById('level').value,
          radio: document.querySelector('input[name="lessonType"]:checked')?.value ?? null,
        })
      `);
      check(`text field bound to React state (${lessonType})`, filled.name === 'Amina Juma', JSON.stringify(filled));
      check(`select bound to React state (${lessonType})`, filled.subject === 'Mathematics');
      check(`radio bound to React state (${lessonType})`, filled.radio === lessonType);

      // Pick a date that has open slots (today may have none left).
            const picked = await cdp.evaluate(`
        (() => {
          const sleepSync = (ms) => { const start = Date.now(); while (Date.now() - start < ms) {} };
          const dateButtons = [...document.querySelectorAll('[aria-label="Choose a date"] button')];
          for (let i = 0; i < dateButtons.length; i += 1) {
            dateButtons[i].click();
            sleepSync(4000);
            const buttons = [...document.querySelectorAll('[aria-label="Choose a date"] button')];
            if (!buttons[i]) continue;
            buttons[i].click();
            sleepSync(2000);
            const slots = document.querySelectorAll('[role="radiogroup"] [role="radio"]:not([disabled])');
            if (slots.length > 0) return { ok: true, date: buttons[i].textContent.trim(), slots: slots.length };
          }
          const any = document.querySelector('[role="radiogroup"] [role="radio"]:not([disabled])');
          if (any) { any.click(); return { ok: true, forced: true }; }
          const slots = document.querySelectorAll('[role="radiogroup"] [role="radio"]:not([disabled])');
          if (slots.length === 0) return { ok: false, reason: 'no open slots in window' };
          return { ok: true, slots: slots.length };
        })()
      `);
      check(`date chips rendered (${lessonType})`, picked.ok, JSON.stringify(picked));
      await sleep(250);

      const slotPicked = await cdp.evaluate(`
        (() => {
          let slot = document.querySelector('[role="radiogroup"] [role="radio"]:not([disabled])');
          if (!slot) {
            const all = [...document.querySelectorAll('[role="radiogroup"] [role="radio"]')];
            slot = all.find((r) => !r.disabled && r.getAttribute('aria-disabled') !== 'true');
          }
          if (!slot) return { ok: false };
          slot.click();
          return { ok: true, slot: (slot.textContent || '').trim() };
        })()
      `);
      check(`time slot buttons rendered (${lessonType})`, slotPicked.ok, JSON.stringify(slotPicked));
      await sleep(200);
: buttons[i].textContent.trim(), slots: slots.length };
          }
          const slots = document.querySelectorAll('[role="radiogroup"] [role="radio"]:not([disabled])');
          if (slots.length === 0) return { ok: false, reason: 'no open slots in window' };
          return { ok: true, slots: slots.length };
        })()
      `);
      check(`date chips rendered (${lessonType})`, picked.ok, JSON.stringify(picked));
      await sleep(250);

      const slotPicked = await cdp.evaluate(`
        (() => {
          const slot = document.querySelector('[role="radiogroup"] [role="radio"]:not([disabled])');
          if (!slot) return { ok: false };
          slot.click();
          return { ok: true, slot: slot.textContent.trim() };
        })()
      `);
      check(`time slot buttons rendered (${lessonType})`, slotPicked.ok, JSON.stringify(slotPicked));
      await sleep(200);

      await cdp.evaluate(`
        (() => {
          const button = [...document.querySelectorAll('button[type="submit"]')][0];
          button.click();
          return true;
        })()
      `);
      await sleep(1500);

      return new URLSearchParams(captured.postData ?? '');
    };

    const sent = await runBooking('Regular Lesson');

    const after = await cdp.evaluate('document.body.innerText');
    check('confirmation panel shown', after.includes('Request sent'));
    check('confirmation echoes the name', after.includes('Amina Juma'));
    check('confirmation echoes the topic', after.includes('quadratic equations'));
    check('calendar download offered', after.includes('Add to calendar'));
    check(
      'form replaced by confirmation',
      !(await cdp.evaluate('!!document.getElementById("name")')),
    );

    // --- the payload that reaches Google Forms ------------------------------
    console.log('\nGoogle Form payload');
    const FORM_ID = '1FAIpQLScmWbspvyvJIgm0IxKiRZQhtnGNfAeUNodqV0WzTqrhS-016Q';
    check('posted to the right form', (captured.url ?? '').includes(FORM_ID), captured.url ?? '');
    check('lesson type passed through', sent.get('entry.2035250607') === 'Regular Lesson', sent.get('entry.2035250607') ?? 'missing');
    check('name sent', sent.get('entry.219048607') === 'Amina Juma');
    check('email sent', sent.get('entry.2067441251') === 'amina@example.com');
    check('whatsapp sent', sent.get('entry.740257594') === '+255 769 065 649');
    check('subject sent', sent.get('entry.1364134923') === 'Mathematics');
    check('level sent', sent.get('entry.1857536288') === 'Secondary School');
    check('help text sent', (sent.get('entry.6770215') ?? '').includes('quadratic equations'));
    check('notes sent', (sent.get('entry.522638361') ?? '').includes('June exam'));
    check('date sent in readable form', /at \d{1,2}:\d{2} (AM|PM)$/.test(sent.get('entry.1227370187') ?? ''), sent.get('entry.1227370187') ?? 'missing');
    check('no empty entries posted', [...sent.entries()].every(([, v]) => v.trim().length > 0));

    // The free test class label differs from the form's radio option.
    const freeSent = await runBooking('Free Test Class');
    check('free class maps to the form option', freeSent.get('entry.2035250607') === 'Free Class', freeSent.get('entry.2035250607') ?? 'missing');

    await cdp.send('Fetch.disable');


    console.log('\nBrowser console');
    const realErrors = cdp.errors.filter(
      (e) => !/favicon|ERR_|Failed to load resource/i.test(e),
    );
    check('no console errors or exceptions', realErrors.length === 0, realErrors.join(' | '));
    if (realErrors.length) notes.push(...realErrors);

    // --- responsive: nothing may overflow horizontally ---------------------
    console.log('\nResponsive overflow');
    for (const viewport of [
      { width: 390, height: 844, label: 'mobile 390' },
      { width: 768, height: 1024, label: 'tablet 768' },
      { width: 1440, height: 900, label: 'desktop 1440' },
    ]) {
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: viewport.width,
        height: viewport.height,
        deviceScaleFactor: 1,
        mobile: viewport.width < 768,
      });
      for (const page of ['/', '/book']) {
        await goto(cdp, `${BASE_URL}${page}`);
        const overflow = await cdp.evaluate(
          'document.documentElement.scrollWidth - document.documentElement.clientWidth',
        );
        check(`${viewport.label} ${page} has no horizontal overflow`, overflow <= 1, `overflow=${overflow}px`);
      }
    }
    await cdp.send('Emulation.clearDeviceMetricsOverride');

    // --- mobile menu opens -------------------------------------------------
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height: 844,
      deviceScaleFactor: 1,
      mobile: true,
    });
    await goto(cdp, `${BASE_URL}/`);
    await cdp.evaluate(`
      (() => {
        document.querySelector('button[aria-label="Open menu"]').click();
        return true;
      })()
    `);
    await sleep(400);
    const menuOpen = await cdp.evaluate(`
      (() => {
        const menu = document.getElementById('mobile-menu');
        return !!menu && menu.offsetHeight > 0 && document.body.style.overflow === 'hidden';
      })()
    `);
    check('mobile menu opens and locks the page', menuOpen);
    await cdp.send('Emulation.clearDeviceMetricsOverride');

    console.log('');
    if (failures.length) {
      console.log(`SMOKE TEST FAILED — ${failures.length} check(s) failed:`);
      for (const failure of failures) console.log(`  - ${failure}`);
      process.exitCode = 1;
    } else {
      console.log('SMOKE TEST PASSED — all checks green.');
    }
  } finally {
    cdp?.close();
    child.kill();
    await sleep(400);
    try {
      rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    } catch {
      /* Chrome may still hold a lock on its crashpad files — harmless. */
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
