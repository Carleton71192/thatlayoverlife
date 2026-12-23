// usage: node measure.cjs <variant> [snippet file]   -> out/measure-<variant>.json
// Every library card is shown in turn, six at a time, exactly as the page's own render() lays a set out
// (the six moved to the front of the track, numbered 01 to 06, the rest hidden), in data-slug order.
const L = require('./lib.cjs'); const fs = require('fs'), path = require('path');
const variant = process.argv[2] || 'before';
const extra = process.argv[3] ? fs.readFileSync(process.argv[3], 'utf8') : '';
const only = process.argv[4] ? process.argv[4].split(',') : null;
const VIEWS = [
  { id: '320', w: 320, h: 568 }, { id: '360', w: 360, h: 740 }, { id: '375', w: 375, h: 667 }, { id: '390', w: 390, h: 844 },
  { id: '414', w: 414, h: 896 }, { id: '430', w: 430, h: 932 }, { id: '768', w: 768, h: 1024 },
  { id: '1440x900', w: 1440, h: 900, mobile: false }, { id: '1280x720', w: 1280, h: 720, mobile: false },
  // extra, not asked for: other desktop windows
  { id: '1280x900', w: 1280, h: 900, mobile: false, bonus: true }, { id: '1024x768', w: 1024, h: 768, mobile: false, bonus: true }, { id: '1920x1080', w: 1920, h: 1080, mobile: false, bonus: true },
].filter(v => !only || only.includes(v.id));

function pageFns() {
  const r2 = n => Math.round(n * 100) / 100;
  const sec = document.querySelector('[data-h3-shelf]'), track = sec.querySelector('[data-h3-track]');
  const rect = e => { const r = e.getBoundingClientRect(); return [r2(r.left + scrollX), r2(r.top + scrollY), r2(r.width), r2(r.height)]; };
  window.__all = () => [...track.querySelectorAll('.h3-card')].sort((a, b) => (a.getAttribute('data-slug') || '').localeCompare(b.getAttribute('data-slug') || ''));
  window.__show = (slugs) => {
    const all = [...track.querySelectorAll('.h3-card')], list = slugs.map(s => all.find(c => c.getAttribute('data-slug') === s));
    all.forEach(c => { track.appendChild(c); c.hidden = list.indexOf(c) < 0; });
    list.forEach((c, i) => { track.insertBefore(c, track.children[i] || null); c.querySelector('.h3-card-tag').textContent = ('0' + (i + 1)).slice(-2) + ' \u00b7 ' + (c.getAttribute('data-loc') || ''); });
    if (!sec.classList.contains('is-pinned')) track.scrollLeft = 0;
    window.dispatchEvent(new Event('resize'));
  };
  window.__measure = () => {
    const out = { pinned: sec.classList.contains('is-pinned'), secH: r2(sec.getBoundingClientRect().height), trackScrollW: track.scrollWidth, docH: document.documentElement.scrollHeight, cards: [] };
    [...track.querySelectorAll('.h3-card')].filter(c => !c.hidden).forEach((c, i) => {
      const ph = c.querySelector('.h3-card-ph'), tag = c.querySelector('.h3-card-tag'), st = c.querySelector('.tll-mg-card-stamp'), meta = c.querySelector('.h3-card-meta'), title = c.querySelector('.h3-card-title'), by = c.querySelector('.h3-card-by');
      const cp = getComputedStyle(ph), ct = getComputedStyle(tag), cs = st ? getComputedStyle(st) : null;
      const phW = parseFloat(cp.width), tl = parseFloat(ct.left), tt = parseFloat(ct.top), tw = parseFloat(ct.width), th = parseFloat(ct.height), lh = parseFloat(ct.lineHeight);
      const o = { i: i + 1, slug: c.getAttribute('data-slug'), loc: c.getAttribute('data-loc') || '', text: tag.textContent, chars: tag.textContent.length,
        cardW: r2(parseFloat(getComputedStyle(c).width)), phW: r2(phW), phH: r2(parseFloat(cp.height)), tilt: cp.transform,
        tag: { left: tl, top: tt, w: r2(tw), h: r2(th), right: r2(tl + tw), bottom: r2(tt + th), lines: Math.round((th - 12) / lh), fontSize: ct.fontSize, maxWidth: ct.maxWidth, whiteSpace: ct.whiteSpace, cut: tag.scrollWidth > tag.clientWidth || tag.scrollHeight > tag.clientHeight, scrollW: tag.scrollWidth, clientW: tag.clientWidth } };
      if (st) { const sw = parseFloat(cs.width), sh = parseFloat(cs.height), sr = parseFloat(cs.right), stp = parseFloat(cs.top), sl = phW - sr - sw;
        o.stamp = { left: r2(sl), top: stp, w: sw, h: sh, right: sr, transform: cs.transform, text: st.textContent.replace(/\s+/g, ' ').trim().slice(0, 80) };
        o.gap = r2(sl - (tl + tw));                         // layout boxes in the photo's own coordinates; under 0 = the boxes overlap
        const cx = sl + sw / 2, cy = stp + sh / 2, rad = sw / 2, nx = Math.max(tl, Math.min(cx, tl + tw)), ny = Math.max(tt, Math.min(cy, tt + th));
        o.discGap = r2(Math.hypot(cx - nx, cy - ny) - rad);   // tag box to the round stamp itself (a rotated circle is the same circle)
      }
      // where things sit on the page (document coordinates, 0.01px)
      o.rects = { card: rect(c), by: by ? rect(by) : null, ph: rect(ph), img: rect(ph.querySelector('img')), stamp: st ? rect(st) : null, title: rect(title), meta: rect(meta), tag: rect(tag) };
      o.metaBottom = o.rects.meta[1] + o.rects.meta[3];
      o.others = [...c.querySelectorAll('*')].filter(e => !e.classList.contains('h3-card-tag')).map(e => rect(e).join(',')).join(';');
      out.cards.push(o);
    });
    // everything in the library section other than the tags, and every element of the page outside the cards
    out.shelfOthers = [...sec.querySelectorAll('*')].filter(e => !e.classList.contains('h3-card-tag') && !(e.closest('.h3-card') && e.closest('.h3-card').hidden)).map(e => rect(e).join(',')).join(';');
    return out;
  };
  window.__pageRects = (withTags) => [...document.body.querySelectorAll('*')].filter(e => withTags || !e.classList.contains('h3-card-tag')).map(e => e.tagName + ':' + rect(e).join(',')).join(';');
}

(async () => {
  const res = { variant, extraChars: extra.length, when: new Date().toISOString(), views: {} };
  for (const v of VIEWS) {
    const x = await L.open(Object.assign({}, v, { extra }));
    const pg = x.pg;
    await pg.evaluate(() => document.fonts.ready);
    await pg.evaluate(() => { const s = document.querySelector('[data-h3-shelf]'); window.scrollTo(0, s.getBoundingClientRect().top + scrollY); });
    await pg.waitForTimeout(1200);
    await pg.evaluate(pageFns);
    const info = await pg.evaluate(() => {
      const sec = document.querySelector('[data-h3-shelf]'), track = sec.querySelector('[data-h3-track]');
      const cv = document.createElement('canvas').getContext('2d'); cv.font = '12px "JetBrains Mono"';
      return { cards: track.querySelectorAll('.h3-card').length, stamps: track.querySelectorAll('.tll-mg-card-stamp').length, storiesReads: window.__storiesReads,
        jbCheck: document.fonts.check('12px "JetBrains Mono"'), jbLoaded: [...document.fonts].filter(f => /JetBrains/.test(f.family) && f.status === 'loaded').map(f => f.family + ' ' + f.weight), tenM: cv.measureText('MMMMMMMMMM').width,
        style: !!document.getElementById('tll-home-tag-v1'), innerW: innerWidth, innerH: innerHeight, hold: getComputedStyle(document.documentElement).getPropertyValue('--tll-lib-hold') };
    });
    const asLoaded = await pg.evaluate(() => window.__measure());
    const pageOthers = await pg.evaluate(() => window.__pageRects(false));
    const pageAll = await pg.evaluate(() => window.__pageRects(true));
    const slugs = await pg.evaluate(() => window.__all().map(c => c.getAttribute('data-slug')));
    const batches = [];
    for (let b = 0; b < slugs.length; b += 6) {
      const set = slugs.slice(b, b + 6);
      await pg.evaluate((s) => window.__show(s), set);
      await pg.waitForTimeout(260);
      await pg.evaluate(() => { const s = document.querySelector('[data-h3-shelf]'); window.scrollTo(0, s.getBoundingClientRect().top + scrollY); });
      await pg.waitForTimeout(90);
      batches.push(await pg.evaluate(() => window.__measure()));
    }
    res.views[v.id] = { view: v, info, errs: x.errs, asLoaded, pageOthers, pageAll, batches };
    await x.c.close();
    console.error(variant, v.id, 'cards', info.cards, 'stamps', info.stamps, 'pinned(as loaded)', asLoaded.pinned, 'errs', x.errs.length);
  }
  await L.shutdown();
  res.stats = L.stats;
  const outF = path.join(L.B, 'out', 'measure-' + variant + '.json');
  if (only && fs.existsSync(outF)) { const old = JSON.parse(fs.readFileSync(outF, 'utf8')); Object.assign(old.views, res.views); old.rerun = (old.rerun || []).concat([{ when: res.when, views: only, stats: res.stats }]); res.views = old.views; res.when = old.when; res.rerun = old.rerun; res.stats = old.stats; }
  fs.writeFileSync(path.join(L.B, 'out', 'measure-' + variant + '.json'), JSON.stringify(res));
  console.log(JSON.stringify(L.stats));
})();
