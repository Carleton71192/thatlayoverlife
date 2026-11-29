/* Homepage, simpler (29 Nov 2026, v2). Vanilla JS, no dependencies.
   The library grid with country search, the sample map, and a newsletter form that never sends. */
(function () {
  var SITE = 'https://www.thatlayover.life';
  var ALL = window.TLL_STORIES || [];
  /* Six picks from the live library, each with its published cover photo (copied locally for the mock-up) and its
     published date (live rail data-date, 28 Nov 2026). The live order is kept: stories with a photo first, other writers
     before Nancy, newest first within each group. In the build the pool is the whole Stories CMS. */
  var FEATURED = [
    { slug: 'spain-madrid-wedding-ibiza', img: 'img/spain.jpg', date: '2024-09-27' },
    { slug: 'mexico-holy-mole-teotihuacan-cenotes-pink-lagoons', img: 'img/mexico.jpg', date: '2026-10-12' },
    { slug: 'pantanal-glimmers-in-the-wild', img: 'img/brazil.jpg', date: '2026-10-09' },
    { slug: 'sort-sol-black-sun-denmark', img: 'img/denmark.jpg', date: '2026-09-29' },
    { slug: 'antarctica-marathon', img: 'img/antarctica.jpg', date: '2026-09-23' },
    { slug: 'balkans-ev-road-trip-twelve-countries', img: 'img/balkans.jpg', date: '2026-09-19' }
  ];
  /* Rotation, as on live (26 Oct 2026, Nancy: "The homepage library is not rotating"): on the All view each group
     starts at a different story on every visit, so the first cards change while the order rules hold. */
  var SEED = Math.random();
  function isNancy(f) { var s = bySlug(f.slug); return !AUTHORS[f.slug] && !!(s && s.founder); }
  function turn(x) { if (x.length < 2) return x; var k = Math.floor(SEED * x.length); return x.slice(k).concat(x.slice(0, k)); }
  function picks() {
    var sorted = FEATURED.slice().sort(function (a, b) { return b.date.localeCompare(a.date); });
    return turn(sorted.filter(function (f) { return !isNancy(f); })).concat(turn(sorted.filter(isNancy)));
  }
  var AUTHORS = { 'spain-madrid-wedding-ibiza': { name: 'Chesney Lish', av: 'img/av-chesney.jpg' } };
  var MAX = 9;
  var ALIASES = {
    balkans: ['croatia', 'bosnia', 'montenegro', 'kosovo', 'serbia', 'albania', 'north macedonia', 'bulgaria'],
    'united states': ['oregon', 'maine', 'texas', 'arizona', 'louisiana', 'usa'], usa: ['oregon', 'maine', 'texas', 'arizona', 'louisiana'],
    turkey: ['turkiye'], holland: ['netherlands']
  };

  function fold(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim(); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function country(place) { var p = place.split(','); return p[p.length - 1].trim(); }
  function bySlug(slug) { return ALL.filter(function (s) { return s.slug === slug; })[0]; }
  function matches(s, q) { var place = fold(s.place); return [q].concat(ALIASES[q] || []).some(function (t) { return place.indexOf(t) >= 0; }); }

  /* hide: true on the 4th to 6th library cards, which phones skip (See all the stories sits right under the first three). */
  function card(s, i, pic, hide) {
    /* Bylines: Nancy and Chesney only. Other writers' names come from the CMS in the build, so the mock-up shows the read time alone. */
    var a = AUTHORS[s.slug] || (s.founder ? { name: 'Nancy Carleton', av: 'img/av-nancy.jpg' } : null);
    var tilt = i % 2 ? 'sm:rotate-[1deg]' : 'sm:-rotate-[1deg]';
    var cover = pic
      ? '<img src="' + pic.img + '" alt="" loading="lazy" decoding="async" class="aspect-[4/3] w-full object-cover">'
      : '<div class="aspect-[4/3] w-full bg-night grid place-items-center p-6" aria-hidden="true"><span class="font-head italic text-4xl text-white text-center">' + esc(country(s.place)) + '</span></div>';
    var min = s.min ? s.min + ' min read' : '';
    var by = a
      ? '<div class="mt-4 flex items-center gap-3"><img src="' + a.av + '" alt="" loading="lazy" decoding="async" class="h-12 w-12 rounded-full object-cover border-2 border-rose">' +
        '<span class="text-lg"><b>' + esc(a.name) + '</b><br>' + min + '</span></div>'
      : (min ? '<p class="mt-4 text-lg">' + min + '</p>' : '');
    return '<li' + (hide ? ' class="hidden sm:block"' : '') + '>' +
      '<a href="' + SITE + '/stories/' + esc(s.slug) + '" class="group block no-underline text-night">' +
        '<div class="relative bg-paper p-3 shadow-[0_10px_30px_rgba(10,11,20,.16)] transition-transform group-hover:rotate-0 ' + tilt + '">' + cover +
          '<span class="tag absolute left-6 top-6">' + esc(country(s.place)) + '</span>' +
        '</div>' +
        '<h3 class="mt-6 text-[28px] leading-[1.12] group-hover:underline underline-offset-4 decoration-2">' + esc(s.title) + '</h3>' + by +
      '</a></li>';
  }

  var grid = document.getElementById('grid'), status = document.getElementById('status'), empty = document.getElementById('empty'),
    emptyQ = document.getElementById('empty-q'), input = document.getElementById('q'), pills = [].slice.call(document.querySelectorAll('#pills .pill'));

  function render(raw) {
    var q = fold(raw), html = '', n;
    if (!q) {
      html = picks().map(function (f, i) { var s = bySlug(f.slug); return s ? card(s, i, f, i >= 3) : ''; }).join('');
      status.textContent = 'The library · newest picks';
      n = FEATURED.length;
    } else {
      var list = ALL.filter(function (s) { return matches(s, q); });
      n = list.length;
      html = list.slice(0, MAX).map(function (s, i) {
        var f = FEATURED.filter(function (x) { return x.slug === s.slug; })[0];
        return card(s, i, f);
      }).join('');
      status.textContent = n ? (n === 1 ? '1 story' : n + ' stories') + ' for ' + raw.trim() + (n > MAX ? ' · showing ' + MAX : '') : 'No matches';
    }
    grid.innerHTML = html;
    empty.classList.toggle('hidden', n > 0);
    if (!n) emptyQ.textContent = raw.trim();
    pills.forEach(function (p) { p.setAttribute('aria-pressed', String(fold(p.dataset.q) === q)); });
  }
  var t = null;
  input.addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { render(input.value); }, 120); });
  var phone = window.matchMedia('(max-width: 639px)'), still = window.matchMedia('(prefers-reduced-motion: reduce)');
  document.getElementById('search').addEventListener('submit', function (e) {
    e.preventDefault(); clearTimeout(t); render(input.value);
    /* Phones: close the keyboard and bring the answer into view. */
    if (phone.matches) { input.blur(); status.scrollIntoView({ block: 'start', behavior: still.matches ? 'auto' : 'smooth' }); }
  });
  pills.forEach(function (p) { p.addEventListener('click', function () { input.value = p.dataset.q; render(p.dataset.q); }); });
  render('');

  /* Sample passport: the editor's own map, as visitors see it on live (rose for lived or stayed, teal for layovers).
     owner-map.json is drawn from map-2.0/data/owner-record.json; the build reads the same owner record. No count is shown.
     Both files load only when the map band nears view. */
  var svg = document.getElementById('world'), drawn = false;
  function drawMap() {
    if (drawn) return; drawn = true;
    Promise.all([fetch('world.json'), fetch('owner-map.json')]).then(function (r) { return Promise.all(r.map(function (x) { return x.json(); })); }).then(function (d) {
      var w = d[0], st = d[1].states || {}, out = '';
      Object.keys(w).forEach(function (k) {
        var fill = st[k] === 'been' ? '#F0507A' : st[k] === 'layover' ? '#00C9C8' : '#2b2e45';
        out += '<path d="' + w[k] + '" fill="' + fill + '" stroke="#0A0B14" stroke-width=".6"><title>' + esc(k) + '</title></path>';
      });
      svg.innerHTML = out;
    }).catch(function () { svg.parentNode.style.display = 'none'; });
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); drawMap(); } }, { rootMargin: '600px 0px' });
    io.observe(svg);
  } else drawMap();

  /* The Layover Letter: this mock-up never sends anything. */
  var form = document.getElementById('letter'), msg = document.getElementById('letter-msg'), email = document.getElementById('email');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!email.value || !email.checkValidity()) { email.setAttribute('aria-invalid', 'true'); msg.textContent = 'Please type your email address, for example name@example.com.'; email.focus(); return; }
    email.removeAttribute('aria-invalid');
    msg.textContent = 'This is a preview, so nothing was sent. On the live site, this signs you up.';
  });
})();
