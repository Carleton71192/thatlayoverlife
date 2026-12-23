// Page-side helpers (installed with page.evaluate(PF)). After the tagcheck helper, with: tilt and rule-match per card, and one keyed list of every element box.
// show(): the six are laid out by the page's OWN render() (the other cards are taken out of the track, the "All" chip is clicked,
// then the others are put back hidden at the end, which is where render() leaves hidden cards).
module.exports = function PF() {
  const r2 = n => Math.round(n * 100) / 100;
  const sec = document.querySelector('[data-h3-shelf]'), track = sec.querySelector('[data-h3-track]');
  const chipsBox = document.querySelector('[data-h3-chips]');
  const T = window.__tc = {};
  const rectOf = e => { const r = e.getBoundingClientRect(); return [r2(r.left + scrollX), r2(r.top + scrollY), r2(r.width), r2(r.height)]; };
  T.slugs = () => [...track.querySelectorAll('.h3-card')].map(c => c.getAttribute('data-slug'));
  T.show = (slugs) => {
    const all = [...track.querySelectorAll('.h3-card')];
    const keep = slugs.map(s => all.find(c => c.getAttribute('data-slug') === s)).filter(Boolean);
    const rest = all.filter(c => keep.indexOf(c) < 0);
    rest.forEach(c => c.remove());
    chipsBox.querySelector('[data-p=""]').click();           // the page's own render()
    rest.forEach(c => { c.hidden = true; track.appendChild(c); });
    if (sec.__tot) sec.__tot();
    window.dispatchEvent(new Event('resize'));
    return keep.length;
  };
  T.toShelf = () => { window.scrollTo(0, sec.getBoundingClientRect().top + scrollY); };
  T.freeze = () => { const fw = document.querySelector('[data-h3-fw]'); if (fw) fw.textContent = 'wedding invitation'; };
  function lines(tag) {
    const tn = [...tag.childNodes].find(n => n.nodeType === 3); if (!tn) return { lines: [], maxRight: 0, minLeft: 0, bottom: 0 };
    const s = tn.data, out = []; let cur = null, maxRight = -1e9, bottom = -1e9, minLeft = 1e9;
    for (let i = 0; i < s.length; i++) {
      const rg = document.createRange(); rg.setStart(tn, i); rg.setEnd(tn, i + 1);
      const rs = rg.getClientRects(); if (!rs.length) { if (cur) cur.t += s[i]; continue; }
      const r = rs[0];
      if (r.width === 0 && /\s/.test(s[i])) { if (cur) cur.t += s[i]; continue; }
      const top = Math.round(r.top);
      if (!cur || Math.abs(top - cur.top) > 3) { cur = { top, t: '' }; out.push(cur); }
      cur.t += s[i]; maxRight = Math.max(maxRight, r.right); bottom = Math.max(bottom, r.bottom); minLeft = Math.min(minLeft, r.left);
    }
    return { lines: out.map(l => l.t), maxRight, minLeft, bottom };
  }
  const TAGRULE = '.h3-shelf:not(.is-pinned) .h3-card-tag';
  T.measure = () => {
    T.freeze();
    const out = { pinned: sec.classList.contains('is-pinned'), secH: r2(sec.getBoundingClientRect().height), secInlineH: sec.style.height, trackScrollW: track.scrollWidth, trackClientW: track.clientWidth, trackScrollLeft: track.scrollLeft,
      trackTransform: track.style.transform, docH: document.documentElement.scrollHeight, docW: document.documentElement.scrollWidth, bodyW: document.body.scrollWidth, innerW: innerWidth,
      hold: getComputedStyle(document.documentElement).getPropertyValue('--tll-lib-hold') + '|' + getComputedStyle(sec).getPropertyValue('--tll-lib-hold'),
      shown: (sec.querySelector('[data-h3-shown]') || {}).textContent, hint: (sec.querySelector('[data-h3-hint]') || {}).textContent, cards: [] };
    const foot = sec.querySelector('.h3-shelf-foot'); out.foot = foot ? rectOf(foot) : null;
    const vis = [...track.querySelectorAll('.h3-card')].filter(c => !c.hidden);
    // pass 1: natural boxes (as drawn, tilt included)
    const nat = vis.map(c => {
      const q = s => c.querySelector(s); const ph = q('.h3-card-ph'), tag = q('.h3-card-tag'), st = q('.tll-mg-card-stamp'), meta = q('.h3-card-meta'), title = q('.h3-card-title'), by = q('.h3-card-by');
      const o = { card: rectOf(c), by: by ? rectOf(by) : null, ph: rectOf(ph), img: ph.querySelector('img') ? rectOf(ph.querySelector('img')) : null, stamp: st ? rectOf(st) : null, title: title ? rectOf(title) : null, meta: meta ? rectOf(meta) : null, tag: rectOf(tag) };
      // the minutes line: bottom of its text (baseline proxy: same font and size on every card), and how many lines it takes
      let mb = null, ml = 0; if (meta) { const rg = document.createRange(); rg.selectNodeContents(meta); const rs = [...rg.getClientRects()].filter(b => b.width > 0); if (rs.length) { mb = r2(rs[rs.length - 1].bottom + scrollY); ml = new Set(rs.map(b => Math.round(b.top))).size; } }
      o.metaTextBottom = mb; o.metaLines = ml; o.metaText = meta ? meta.textContent.replace(/\s+/g, ' ').trim() : '';
      o.tilt = { card: getComputedStyle(c).transform, ph: getComputedStyle(ph).transform, stamp: st ? getComputedStyle(st).transform : null, rotate: getComputedStyle(ph).rotate, cardRotate: getComputedStyle(c).rotate };
      o.others = [...c.querySelectorAll('*')].filter(e => !e.classList.contains('h3-card-tag')).map(e => rectOf(e).join(',')).join(';');
      return o;
    });
    // pass 2: flat geometry inside each photo (tilt and stamp turn switched off for the measurement only)
    const flat = document.createElement('style'); flat.textContent = '.h3-card .h3-card-ph,.h3-card-ph .tll-mg-card-stamp{transform:none!important}'; document.head.appendChild(flat);
    vis.forEach((c, i) => {
      const q = s => c.querySelector(s); const ph = q('.h3-card-ph'), tag = q('.h3-card-tag'), st = q('.tll-mg-card-stamp');
      const pr = ph.getBoundingClientRect(), tr = tag.getBoundingClientRect(), ct = getComputedStyle(tag);
      const L = lines(tag);
      const padR = parseFloat(ct.paddingRight), padB = parseFloat(ct.paddingBottom);
      const o = { i: i + 1, slug: c.getAttribute('data-slug'), text: tag.textContent, chars: tag.textContent.length,
        cardW: r2(c.getBoundingClientRect().width), ph: [r2(pr.width), r2(pr.height)],
        tag: { x: r2(tr.left - pr.left), y: r2(tr.top - pr.top), w: r2(tr.width), h: r2(tr.height), right: r2(tr.right - pr.left), bottom: r2(tr.bottom - pr.top),
          fontSize: ct.fontSize, lineHeight: ct.lineHeight, letterSpacing: ct.letterSpacing, fontFamily: ct.fontFamily, maxWidth: ct.maxWidth, whiteSpace: ct.whiteSpace, padding: ct.padding, textOverflow: ct.textOverflow, overflow: ct.overflow, overflowWrap: ct.overflowWrap, color: ct.color, bg: ct.backgroundColor,
          ruleMatches: tag.matches(TAGRULE),
          scrollW: tag.scrollWidth, clientW: tag.clientWidth, scrollH: tag.scrollHeight, clientH: tag.clientHeight,
          lines: L.lines, textRight: r2(L.maxRight - pr.left), textBottom: r2(L.bottom - pr.top), contentRight: r2(tr.right - pr.left - padR), contentBottom: r2(tr.bottom - pr.top - padB) } };
      o.tag.cutX = tag.scrollWidth > tag.clientWidth; o.tag.cutY = tag.scrollHeight > tag.clientHeight;
      o.tag.outsidePhoto = o.tag.bottom > pr.height + 0.01 || o.tag.right > pr.width + 0.01;
      if (st) {
        const sr = st.getBoundingClientRect(), cs = getComputedStyle(st);
        o.stamp = { x: r2(sr.left - pr.left), y: r2(sr.top - pr.top), w: r2(sr.width), h: r2(sr.height), radius: cs.borderRadius, z: cs.zIndex, bg: cs.backgroundColor, text: st.textContent.replace(/\s+/g, ' ').trim(), htmlLen: st.innerHTML.length };
        o.gap = r2(o.stamp.x - o.tag.right);
        const vOverlap = o.tag.y < o.stamp.y + o.stamp.h && o.stamp.y < o.tag.bottom;
        o.boxOverlap = o.gap < 0 && vOverlap;
      }
      o.nat = nat[i];
      out.cards.push(o);
    });
    flat.remove();
    return out;
  };
  // every element box in document space. Not listed: script, style and the like (no box), and what the jump link draft adds (reported apart).
  T.boxes = () => {
    T.freeze();
    const skip = /^(SCRIPT|STYLE|NOSCRIPT|IFRAME|LINK|META|TEMPLATE|BR|WBR)$/; const list = [], jump = [];
    const cls = e => String(e.className && e.className.baseVal != null ? e.className.baseVal : e.className || '').trim();
    const d = e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (cls(e) ? '.' + cls(e).split(/\s+/).slice(0, 3).join('.') : '');
    for (const e of document.body.querySelectorAll('*')) {
      if (skip.test(e.tagName)) continue;
      const b = e.getBoundingClientRect(); const row = [d(e), r2(b.left + scrollX), r2(b.top + scrollY), r2(b.width), r2(b.height)];
      if (e.closest('.tll-jump')) { jump.push(row.concat([getComputedStyle(e).display, e.textContent])); continue; }
      const card = e.closest('.h3-card');
      if (e.classList.contains('h3-card-tag')) row.push('tag:' + (card ? card.getAttribute('data-slug') : ''));
      else if (sec.contains(e)) row.push(card ? 'card' : 'shelf'); else row.push('');
      list.push(row);
    }
    return { scrollY: Math.round(scrollY), n: list.length, list, jump };
  };
  T.links = () => [...document.querySelectorAll('a[href="#tll-shelf"]')].map(a => { const b = a.getBoundingClientRect(); return { where: a.closest('.h3-shelf-foot') ? 'foot' : a.closest('.h3-ey') ? 'count' : 'other', shown: b.width > 0 && b.height > 0 && getComputedStyle(a).visibility !== 'hidden', rect: rectOf(a), text: a.textContent }; });
  T.info = () => {
    const cv = document.createElement('canvas').getContext('2d'); cv.font = '12px "JetBrains Mono"';
    return { cards: track.querySelectorAll('.h3-card').length, stamps: track.querySelectorAll('.tll-mg-card-stamp').length,
      storiesReads: window.__storiesReads, jbCheck: document.fonts.check('12px "JetBrains Mono"'), tenM: cv.measureText('MMMMMMMMMM').width,
      tagStyle: !!document.getElementById('tll-home-tag-v1'), jumpStyle: !!document.getElementById('tll-home-jump-v1'), jumpScript: !!document.getElementById('tll-home-jump-js-v1'), jumpNodes: document.querySelectorAll('.tll-jump').length,
      styleOrder: [...document.querySelectorAll('style[id^="tll-home-"],script[id^="tll-home-"]')].map(e => e.id),
      innerW: innerWidth, innerH: innerHeight, dpr: devicePixelRatio,
      dupIds: (() => { const m = {}; document.querySelectorAll('[id]').forEach(e => { m[e.id] = (m[e.id] || 0) + 1; }); return Object.keys(m).filter(k => m[k] > 1); })() };
  };
};
