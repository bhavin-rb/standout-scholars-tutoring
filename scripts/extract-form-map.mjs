#!/usr/bin/env node
/**
 * extract-form-map.mjs
 * ---------------------------------------------------------------------------
 * Given a published Google Form URL, print the FORM_ID and the exact
 * `entry.<id>` keys to POST to /formResponse, mapped to each question label.
 *
 * Usage:
 *   node scripts/extract-form-map.mjs <formUrl>
 *   node scripts/extract-form-map.mjs <formUrl> --json
 *   node scripts/extract-form-map.mjs --file saved-form.html
 *
 * The form URL looks like:
 *   https://docs.google.com/forms/d/e/1FAIpQLSf...abc/viewform
 *                       ^^^^^^^^^^^^^^^^ the FORM_ID
 *
 * ---------------------------------------------------------------------------
 * HOW GOOGLE FORMS ADDRESSES FIELDS (verified against a live public form)
 * ---------------------------------------------------------------------------
 * Each question in the rendered form page carries a descriptor on its wrapper
 * element:
 *
 *   <div jsmodel="CP1oW" data-params="%.@.[<questionId>,"<label>",null,<type>,
 *        [[<subId>, ...options...]], ...]">
 *
 *   - `questionId` is the id of the question itself. It is NOT the POST key.
 *   - `subId` (the first number inside the payload array) IS the POST key:
 *       entry.<subId>
 *   - `type` is the question type:
 *       0 short answer   1 paragraph    2 radio     3 dropdown
 *       4 checkbox       5 file upload  7 scale     9 date     10 time
 *
 *   Date questions split into entry.<subId>_day / _month / _year
 *   (plus _hour / _minute when "include time" is on).
 *   Time questions split into entry.<subId>_hour / _minute.
 *   Radio and dropdown questions post as entry.<subId> = "<option label>"
 *   (the option labels must match the app's values character for character).
 *
 * This script reads those descriptors directly out of the page HTML - no
 * browser required.
 */

import { readFile } from 'node:fs/promises';
import process from 'node:process';

const args = process.argv.slice(2);
const asJson = args.includes('--json');
const fileIdx = args.indexOf('--file');
const positional = args.filter((a, i) => !a.startsWith('--') && i !== fileIdx);

const TYPE_NAMES = {
  0: 'short answer',
  1: 'paragraph',
  2: 'radio',
  3: 'dropdown',
  4: 'checkbox',
  5: 'file upload',
  6: 'video',
  7: 'linear scale',
  9: 'date',
  10: 'time',
};

/**
 * The ten questions this app posts, in the order they appear on the form.
 * The script matches the live question labels against these so the printed
 * block can be pasted straight into src/lib/googleForm.ts.
 */
const SEMANTIC_FIELDS = [
  { key: 'lessonType', match: /lesson type/i },
  { key: 'name', match: /(full name|your name|^name$)/i },
  { key: 'email', match: /email/i },
  { key: 'whatsapp', match: /whatsapp|what'?s app/i },
  { key: 'subject', match: /^subject/i },
  { key: 'level', match: /education level|level of study/i },
  { key: 'help', match: /help with today|what would you like/i },
  { key: 'notes', match: /additional notes/i },
  { key: 'date', match: /preferred date/i },
  { key: 'time', match: /preferred time/i },
];

// ---------------------------------------------------------------- helpers

function extractFormId(url) {
  const m = url.match(/\/forms\/d\/e\/([A-Za-z0-9_-]+)/);
  return m ? m[1] : null;
}

/**
 * Pull every question descriptor out of the page.
 * The descriptors live in `data-params="%.@.[...]"` attributes; the payload
 * is JSON-ish, so we decode it by walking the balanced brackets and
 * un-escaping the HTML entities Google uses (&quot; &#39; &amp;).
 */
function parseDescriptors(html) {
  const out = [];
  const re = /data-params="%\.\@\.\[([\s\S]*?)"/g;
  let m;

  while ((m = re.exec(html)) !== null) {
    // Un-escape first: Google writes the descriptor with &quot; / &#39; / &amp;.
    const raw = unescapeHtml(m[1]);

    const labelMatch = raw.match(/^\d+,"((?:[^"\\]|\\.)*)"/);
    if (!labelMatch) continue;
    const label = labelMatch[1];

    // The type is the 4th element.
    const typeMatch = raw.match(/^\d+,"(?:[^"\\]|\\.)*",null,(\d+)/);
    const type = typeMatch ? Number(typeMatch[1]) : null;

    // The payload starts right after the type; the sub id is its first number.
    const typeEnd = typeMatch ? raw.indexOf(typeMatch[0]) + typeMatch[0].length : 0;
    const payloadStart = raw.indexOf(',[', typeEnd);
    let subId = null;
    let options = [];

    if (payloadStart !== -1) {
      const payload = raw.slice(payloadStart + 1);
      const subMatch = payload.match(/^\[\[(\d+)/);
      if (subMatch) subId = subMatch[1];

      // For radio/dropdown/checkbox the option labels are the strings inside
      // the payload. The sub id itself is a number, so it is not picked up.
      const optRe = /\["((?:[^"\\]|\\.)*)"/g;
      let om;
      while ((om = optRe.exec(payload)) !== null) {
        options.push(om[1]);
      }
      options = options.filter((o) => o.length > 0 && o.length < 120);
    }

    if (subId && !out.some((q) => q.subId === subId)) {
      out.push({ label, type, subId, options });
    }
  }
  return out;
}

function unescapeHtml(s) {
  return s
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

/** Build the list of concrete POST keys for a question. */
function keysFor(q) {
  if (q.type === 9) {
    return [`entry.${q.subId}_day`, `entry.${q.subId}_month`, `entry.${q.subId}_year`];
  }
  if (q.type === 10) {
    return [`entry.${q.subId}_hour`, `entry.${q.subId}_minute`];
  }
  return [`entry.${q.subId}`];
}

// ------------------------------------------------------------------ main

async function main() {
  let html;
  let source;
  let formId = null;

  if (fileIdx !== -1) {
    const path = positional[0];
    if (!path) {
      console.error('Usage: node scripts/extract-form-map.mjs --file <saved-form.html>');
      process.exit(1);
    }
    html = await readFile(path, 'utf8');
    source = path;
  } else {
    const url = positional[0];
    if (!url) {
      console.error(
        'Usage: node scripts/extract-form-map.mjs <formUrl>\n' +
          '   or: node scripts/extract-form-map.mjs --file <saved-form.html>',
      );
      process.exit(1);
    }
    const res = await fetch(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    });
    if (!res.ok) {
      console.error(`Fetch failed: HTTP ${res.status} ${res.statusText}`);
      console.error('Check the URL is the published form link (not the editor URL).');
      process.exit(1);
    }
    html = await res.text();
    source = url;
    formId = extractFormId(url);
  }

  const questions = parseDescriptors(html);

  if (!questions.length) {
    console.error('No question descriptors found in the page.');
    console.error('Possible causes:');
    console.error('  - the form is not published / not publicly reachable');
    console.error('  - the page structure changed - use the DevTools method in PLAN.md 6.3.2(b)');
    process.exit(1);
  }

  if (asJson) {
    console.log(
      JSON.stringify(
        {
          formId,
          questions: questions.map((q) => ({
            label: q.label,
            type: TYPE_NAMES[q.type] ?? q.type,
            subId: q.subId,
            keys: keysFor(q),
            options: q.options,
          })),
        },
        null,
        2,
      ),
    );
    return;
  }

  console.log(`Source      : ${source}`);
  console.log(`FORM_ID     : ${formId ?? '(not found - is this the right URL?)'}`);
  if (formId) {
    console.log(`POST to     : https://docs.google.com/forms/d/e/${formId}/formResponse`);
  }
  console.log(`Questions   : ${questions.length}`);
  console.log('');

  for (const [i, q] of questions.entries()) {
    console.log(`  ${String(i + 1).padStart(2, ' ')}. ${keysFor(q).join(', ')}`);
    console.log(`      ${q.label}   (${TYPE_NAMES[q.type] ?? 'type ' + q.type})`);
    if (q.options.length) {
      console.log(`      options: ${q.options.map((o) => JSON.stringify(o)).join('  ')}`);
    }
  }

  console.log('');
  console.log('--- paste into src/lib/googleForm.ts ---');
  console.log('');

  // Match each question to a semantic key where the label is recognisable.
  const resolved = new Map();
  const unmatched = [];
  for (const question of questions) {
    const field = SEMANTIC_FIELDS.find(
      (candidate) => !resolved.has(candidate.key) && candidate.match.test(question.label),
    );
    if (field) resolved.set(field.key, question);
    else unmatched.push(question);
  }

  console.log(`export const FORM_ID = '${formId ?? ''}';`);
  console.log('export const FORM_FIELD_IDS = {');
  for (const field of SEMANTIC_FIELDS) {
    const question = resolved.get(field.key);
    const key = question ? keysFor(question)[0] : '';
    const comment = question ? `  // ${question.label}` : `  // TODO - match "${field.key}" by hand`;
    console.log(`  ${field.key}: '${key}',${comment}`);
  }
  console.log('} as const;');
  console.log('');

  if (unmatched.length) {
    console.log('Unmatched questions (map these by hand if they are needed):');
    for (const question of unmatched) {
      console.log(`  ${keysFor(question)[0]}  ${question.label}`);
    }
    console.log('');
  }

  console.log('Reminder: for radio/dropdown questions the posted VALUE must match an');
  console.log('option label exactly. For date questions post _day/_month/_year.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
