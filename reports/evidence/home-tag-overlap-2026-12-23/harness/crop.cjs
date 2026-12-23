// usage: node crop.cjs <outPrefix> <width> <height> <slug,slug,...> <label=file> ...   (label "before" with file "-" = live page)
const L = require('./lib.cjs'); const fs = require('fs'), path = require('path');
const [prefix, W, H, slugArg, ...vars] = process.argv.slice(2);
const slugs = slugArg.split(',');
(async () => {
  const shots = {}, meta = {};
  for (const v of vars) {
    const [label, file] = v.split('=');
    const extra = file && file !== '-' ? fs.readFileSync(file, 'utf8') : '';
    const x = await L.open({ w: +W, h: +H, dsf: 2, block: true, extra, mobile: +W < 800 });
    const pg = x.pg;
    await pg.evaluate(() => document.fonts.ready);
    await pg.evaluate(() => { const s = document.querySelector('[data-h3-shelf]'); window.scrollTo(0, s.getBoundingClientRect().top + scrollY); });
    await pg.waitForTimeout(1200);
    await pg.evaluate((slugs) => {
      const sec = document.querySelector('[data-h3-shelf]'), track = sec.querySelector('[data-h3-track]');
      const all = [...track.querySelectorAll('.h3-card')], list = slugs.map(s => all.find(c => c.getAttribute('data-slug') === s));
      all.forEach(c => { track.appendChild(c); c.hidden = list.indexOf(c) < 0; });
      list.forEach((c, i) => { track.insertBefore(c, track.children[i] || null); c.querySelector('.h3-card-tag').textContent = ('0' + (i + 1)).slice(-2) + ' \u00b7 ' + (c.getAttribute('data-loc') || ''); });
      track.scrollLeft = 0; window.dispatchEvent(new Event('resize'));
      const st = document.createElement('style'); st.textContent = '*{scroll-snap-type:none!important;scroll-behavior:auto!important}.tll-qlog-fab,[class*="qlog"]{visibility:hidden!important}'; document.head.appendChild(st);
    }, slugs);
    await pg.waitForTimeout(400);
    await pg.evaluate(() => { const s = document.querySelector('[data-h3-track]'); window.scrollTo(0, s.getBoundingClientRect().top + scrollY - 70); });
    await pg.waitForTimeout(200);
    shots[label] = []; meta[label] = [];
    for (let i = 0; i < slugs.length; i++) {
      const r = await pg.evaluate((i) => { const t = document.querySelector('[data-h3-track]'), c = [...t.querySelectorAll('.h3-card')].filter(c => !c.hidden)[i]; t.scrollLeft = c.offsetLeft - t.offsetLeft - 8; const b = c.getBoundingClientRect(), tg = c.querySelector('.h3-card-tag');
        return { x: b.left, y: b.top, w: b.width, h: b.height, text: tg.textContent, tagH: tg.offsetHeight, tagW: tg.offsetWidth, vw: innerWidth }; }, i);
      await pg.waitForTimeout(150);
      const r2 = await pg.evaluate((i) => { const t = document.querySelector('[data-h3-track]'), c = [...t.querySelectorAll('.h3-card')].filter(c => !c.hidden)[i]; const b = c.getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height }; }, i);
      const pad = 6, clip = { x: Math.max(0, r2.x - pad), y: Math.max(0, r2.y - pad), width: Math.min(r.vw - Math.max(0, r2.x - pad), r2.w + 2 * pad), height: Math.min(r2.h + 2 * pad, +H - Math.max(0, r2.y - pad)) };
      const buf = await pg.screenshot({ clip, type: 'png' });
      shots[label].push(buf); meta[label].push(Object.assign(r, { clip }));
    }
    await x.c.close();
  }
  // compose: one row per card, one column per variant
  const b = await L.launch(); const c = await b.newContext({ viewport: { width: 1200, height: 800 }, deviceScaleFactor: 2 }); const pg = await c.newPage();
  for (let i = 0; i < slugs.length; i++) {
    const cells = vars.map(v => { const label = v.split('=')[0]; const m = meta[label][i]; const cap = { before: 'Before (live today)', after: 'After (with the fix)' }[label] || label; return `<figure><figcaption>${cap}</figcaption><img src="data:image/png;base64,${shots[label][i].toString('base64')}" width="${m.clip.width}" height="${m.clip.height}"></figure>`; }).join('');
    await pg.setContent(`<body style="margin:0;background:#f7f1e8"><div id="r" style="display:inline-flex;gap:16px;padding:14px;background:#f7f1e8;font:600 13px/1.2 system-ui,sans-serif;color:#0A0B14">${cells}<p style="position:absolute;left:14px;bottom:4px;margin:0;font:400 11px/1.2 system-ui,sans-serif;color:#555">${W}px wide phone, 2x. The gray block stands in for the story photo (offline render).</p></div><style>#r{position:relative;padding-bottom:26px!important}figure{margin:0}figcaption{margin:0 0 8px;letter-spacing:.04em}img{display:block}</style></body>`);
    const f = `${prefix}-${W}-${i + 1}-${slugs[i].slice(0, 40)}.jpg`;
    await pg.locator('#r').screenshot({ path: f, type: 'jpeg', quality: 88 });
    console.log(f, JSON.stringify(vars.map(v => { const m = meta[v.split('=')[0]][i]; return [v.split('=')[0], m.text, m.tagW + 'x' + m.tagH]; })));
  }
  await c.close(); await L.shutdown();
  fs.writeFileSync(prefix + '-' + W + '-shas.json', JSON.stringify(Object.fromEntries(Object.entries(shots).map(([k, a]) => [k, a.map(b => require('crypto').createHash('sha1').update(b).digest('hex'))]))));
})();
