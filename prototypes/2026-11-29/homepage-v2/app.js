/* Homepage, simpler (29 Nov 2026, v2). Vanilla JS, no dependencies.
   The library grid with country search, the sample map, and a newsletter form that never sends. */
(function () {
  var SITE = 'https://www.thatlayover.life';
  var ALL = window.TLL_STORIES || [];
  /* Six picks from the live library, each with its published cover photo (copied locally for the mock-up). */
  var FEATURED = [
    { slug: 'sort-sol-black-sun-denmark', img: 'img/denmark.jpg', alt: 'Starlings over the marsh at dusk' },
    { slug: 'pantanal-glimmers-in-the-wild', img: 'img/brazil.jpg', alt: 'A jaguar swimming the Cuiabá river' },
    { slug: 'antarctica-marathon', img: 'img/antarctica.jpg', alt: 'The marathon start line, with a penguin' },
    { slug: 'mexico-holy-mole-teotihuacan-cenotes-pink-lagoons', img: 'img/mexico.jpg', alt: 'The Pyramid of the Moon at Teotihuacán' },
    { slug: 'balkans-ev-road-trip-twelve-countries', img: 'img/balkans.jpg', alt: 'A yellow building in Bulgaria behind wisteria' },
    { slug: 'spain-madrid-wedding-ibiza', img: 'img/spain.jpg', alt: 'Sunset through the fringe of a beach bar in Ibiza' }
  ];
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

  function card(s, i, pic) {
    var a = AUTHORS[s.slug] || (s.founder ? { name: 'Nancy Carleton', av: 'img/av-nancy.jpg' } : { name: 'A TLL traveler', av: '' });
    var tilt = i % 2 ? 'sm:rotate-[1deg]' : 'sm:-rotate-[1deg]';
    var cover = pic
      ? '<img src="' + pic.img + '" alt="' + esc(pic.alt) + '" loading="lazy" class="aspect-[4/3] w-full object-cover">'
      : '<div class="aspect-[4/3] w-full bg-night grid place-items-center p-6" aria-hidden="true"><span class="font-head italic text-4xl text-white text-center">' + esc(country(s.place)) + '</span></div>';
    var av = a.av ? '<img src="' + a.av + '" alt="" class="h-12 w-12 rounded-full object-cover border-2 border-rose">'
      : '<span class="grid h-12 w-12 place-items-center rounded-full bg-teal-d font-mono text-sm font-bold text-white" aria-hidden="true">TLL</span>';
    return '<li>' +
      '<a href="' + SITE + '/stories/' + esc(s.slug) + '" class="group block no-underline text-night">' +
        '<div class="relative bg-paper p-3 shadow-[0_10px_30px_rgba(10,11,20,.16)] transition-transform group-hover:rotate-0 ' + tilt + '">' + cover +
          '<span class="tag absolute left-6 top-6">' + String(i + 1).padStart(2, '0') + ' · ' + esc(country(s.place)) + '</span>' +
        '</div>' +
        '<h3 class="mt-6 text-[28px] leading-[1.12] group-hover:underline underline-offset-4 decoration-2">' + esc(s.title) + '</h3>' +
        '<div class="mt-4 flex items-center gap-3">' + av +
          '<span class="text-lg"><b>' + esc(a.name) + '</b><br>' + (s.min ? s.min + ' min read' : '') + '</span>' +
        '</div>' +
      '</a></li>';
  }

  var grid = document.getElementById('grid'), status = document.getElementById('status'), empty = document.getElementById('empty'),
    emptyQ = document.getElementById('empty-q'), input = document.getElementById('q'), pills = [].slice.call(document.querySelectorAll('#pills .pill'));

  function render(raw) {
    var q = fold(raw), html = '', n;
    if (!q) {
      html = FEATURED.map(function (f, i) { var s = bySlug(f.slug); return s ? card(s, i, f) : ''; }).join('');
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
  document.getElementById('search').addEventListener('submit', function (e) { e.preventDefault(); clearTimeout(t); render(input.value); });
  pills.forEach(function (p) { p.addEventListener('click', function () { input.value = p.dataset.q; render(p.dataset.q); }); });
  render('');

  /* Sample map: countries named in the places of published stories (the live /stories page, 28 Nov 2026). */
  var IN_STORIES = ['Italy', 'Spain', 'United States of America', 'Luxembourg', 'Brazil', 'Turkey', 'France', 'Thailand', 'Mexico', 'Malaysia',
    'Laos', 'India', 'Vietnam', 'Cambodia', 'Egypt', 'Uruguay', 'Portugal', 'Croatia', 'Bosnia and Herz.', 'Costa Rica', 'Netherlands',
    'Colombia', 'Chile', 'Indonesia', 'Qatar', 'El Salvador', 'Morocco', 'Paraguay', 'eSwatini', 'Lesotho', 'South Africa', 'Tanzania',
    'Denmark', 'Argentina', 'Montenegro', 'Ghana', 'Zimbabwe', 'Zambia', 'Botswana', 'Nepal', 'New Zealand'];
  var svg = document.getElementById('world');
  fetch('world.json').then(function (r) { return r.json(); }).then(function (w) {
    var on = 0, out = '';
    Object.keys(w).forEach(function (k) {
      var hit = IN_STORIES.indexOf(k) >= 0; if (hit) on++;
      out += '<path d="' + w[k] + '" fill="' + (hit ? '#F0507A' : '#2b2e45') + '" stroke="#0A0B14" stroke-width=".6"><title>' + esc(k) + '</title></path>';
    });
    svg.innerHTML = out;
    document.getElementById('map-count').textContent = on;
  }).catch(function () { svg.parentNode.style.display = 'none'; });

  /* The Layover Letter: this mock-up never sends anything. */
  var form = document.getElementById('letter'), msg = document.getElementById('letter-msg'), email = document.getElementById('email');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!email.value || !email.checkValidity()) { msg.textContent = 'Please type your email address, for example name@example.com.'; email.focus(); return; }
    msg.textContent = 'This is a preview, so nothing was sent. On the live site, this signs you up.';
  });
})();
