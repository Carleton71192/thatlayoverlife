// Expat opt-in (29 Nov 2026, reports/evidence/expat-optin-2026-11-29/). The /edit-profile line under Expat tells a member
// whether the expats map can place them. Its home base check (script tll-ep-js-x0 in the after copy of embed 4080e4be) must
// agree with the Worker's own reading (src/expats-map.js uses bylineCountries(place)[0] from src/site-stats.js), or the page
// would say "You are on the expats map" for someone the map leaves out, or the other way round.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { bylineCountries } from '../src/site-stats.js';
import { buildExpats } from '../src/expats-map.js';

const DIR = new URL('../reports/evidence/expat-optin-2026-11-29/edit-profile-dirs-4080e4be/', import.meta.url);
const after = readFileSync(new URL('after.html', DIR), 'utf8');
const before = readFileSync(new URL('before.html', DIR), 'utf8');

function script(id) {
  const m = new RegExp(`<script id="${id}">([\\s\\S]*?)</script>`).exec(after);
  if (!m) throw new Error(`no ${id}`);
  return m[1];
}
function homeOk() {
  const win = {};
  new Function('window', script('tll-ep-js-x0'))(win);
  return win.tllHomeOk;
}

const SAMPLES = [
  'Lisbon, Portugal', 'Lisbon', 'Prague, Czech Republic', 'Prague, Czechia', 'Istanbul, Turkey', 'Istanbul, Türkiye',
  'Austin, Texas', 'Austin, Texas, USA', 'London, England', 'London, UK', 'Mexico City', 'Mexico City, Mexico', 'Viet Nam',
  'Ho Chi Minh City', 'DK', 'Copenhagen', 'Copenhagen, Denmark', 'Dubai', 'São Paulo, Brazil', 'Florence, Italy',
  'Denmark and Sweden', 'Berlin / Germany', '', '   ', 'Chiang Mai, Thailand', 'Bogotá, Colombia', 'Oregon',
];

describe('expat opt-in: home base check on /edit-profile', () => {
  it('agrees with the Worker on every sample', () => {
    const ok = homeOk();
    for (const s of SAMPLES) expect([s, ok(s)]).toEqual([s, Boolean(bylineCountries(s)[0])]);
  });

  it('agrees with the expats map list itself', () => {
    const ok = homeOk();
    const PUBLIC = 'a6fcbaf1151c3a0c53d2f575bd540c73';
    for (const s of SAMPLES) {
      const listed = buildExpats([{ fieldData: { slug: 't', name: 'T', visibility: PUBLIC, 'list-expats': true, 'home-base': s } }]).expats.length === 1;
      expect([s, ok(s)]).toEqual([s, listed]);
    }
  });

  it('keeps the field and the switch as they were', () => {
    for (const html of [before, after]) expect(html).toContain('data-ep-list="list-expats"');
    const ms = (html) => (html.match(/data-ms-[a-z-]*(="[^"]*")?/g) || []).sort();
    expect(ms(after)).toEqual(ms(before));
    expect(after).toContain('id="ep-expat"');
    expect(after).toContain('<b>Expat: I live there</b>');
  });

  it('keeps each new inline script under 2,000 characters and the block under 50,000', () => {
    for (const id of ['tll-ep-js-x0', 'tll-ep-js-x', 'tll-ep-js-x2']) expect(script(id).length).toBeLessThan(2000);
    expect(after.length).toBeLessThan(50000);
  });

  it('adds no em dash, exclamation mark or banned word', () => {
    const count = (html, re) => (html.replace(/<!--[\s\S]*?-->/g, '').toLowerCase().match(re) || []).length;
    for (const re of [/\u2014/g, /[a-z.]! /g, /ship|ledger|filed|the shelf|currently in|real names|no filler|bleisure/g]) {
      expect(count(after, re)).toBeLessThanOrEqual(count(before, re));
    }
  });
});

describe('expat opt-in: the other page code blocks', () => {
  const EV = new URL('../reports/evidence/expat-optin-2026-11-29/', import.meta.url);
  const read = (b, f) => readFileSync(new URL(`${b}/${f}`, EV), 'utf8');
  const blocks = ['edit-profile-dirs-4080e4be', 'edit-profile-footer', 'for-expats-head', 'for-expats-footer', 'account-footer'];

  it('keeps every block under 50,000 characters and every new script under 2,000', () => {
    for (const b of blocks) {
      const a = read(b, 'after.html'), old = read(b, 'before.html');
      expect(a.trim().length).toBeLessThan(50000);
      const ids = (h) => [...h.matchAll(/<script id="([^"]+)">([\s\S]*?)<\/script>/g)].map((m) => [m[1], m[2].length]);
      const had = new Set(ids(old).map((x) => x[0]));
      for (const [id, n] of ids(a)) if (!had.has(id)) expect([id, n < 2000]).toEqual([id, true]);
    }
  });

  it('removes only the dead directory editor from the /edit-profile footer', () => {
    const old = read('edit-profile-footer', 'before.html'), a = read('edit-profile-footer', 'after.html');
    expect(old).toContain('<script id="tll-edit-dir-v1-js">');
    expect(old).toContain(`var root=document.querySelector('[data-tll-edit="dir-app"]'); if(!root) return;`);
    expect(a).not.toContain('tll-edit-dir-v1-js');
    expect(old.startsWith(a.trim())).toBe(true);
  });

  it('points every new link at the switch and keeps form names and fields', () => {
    expect(read('for-expats-footer', 'after.html')).toContain('/edit-profile#ep-expat');
    expect(read('account-footer', 'after.html')).toContain('/edit-profile#ep-expat');
    for (const b of blocks) {
      const ms = (h) => (h.match(/data-ms-[a-z-]*|data-name="[^"]*"|name="[^"]*"/g) || []).sort();
      expect([b, ms(read(b, 'after.html'))]).toEqual([b, ms(read(b, 'before.html')).filter((x) => b !== 'edit-profile-footer' || read(b, 'after.html').includes(x))]);
    }
  });

  it('reads the fields /edit-profile writes on /account', () => {
    const a = read('account-footer', 'after.html');
    for (const f of ["cf.visibility", "cf['list-expats']", "cf['list-creators']", "cf['list-press']"]) expect(a).toContain(f);
    expect(a).not.toContain("cf['is-expat']");
  });
});
