/* tll-hotspots-layer-v1 (2026-12-15)
   The 36 biodiversity hotspots as a layer on /the-map, for every reader.
   Boundaries: Conservation International, Biodiversity Hotspots 2016.1 (CC BY-SA 4.0), simplified for the web.
   Draws into the map SVG the shared world map script builds, with the same Equal Earth projection, and checks
   the fit against a real country path first: if the map ever changes projection, the layer stays off instead
   of drawing in the wrong place. Off by default; ?layer=hotspots opens with it on. Skipped in embed mode.
   Story links are live stories set inside each hotspot, matched against the boundaries on 15 Dec 2026. */
(function(){
  if(!/^\/the-map\/?$/.test(location.pathname)) return;
  if(/[?&]embed=1/.test(location.search)) return;
  if(window.__tllHotspots) return; window.__tllHotspots=1;

  var SRC=(document.currentScript&&document.currentScript.src)||'';
  var DATA=SRC?SRC.replace(/[^\/?#]+([?#].*)?$/,'hotspots-2016.topojson'):'';
  var INK='#0F6B5C', SVGNS='http://www.w3.org/2000/svg';

  /* id: [display name, region, [story slugs]] */
  var H={
    'atlantic-forest':['Atlantic Forest','South America',['rio-carnaval-2023-o-brasil-e-lindo-maravilhoso','sao-paulo-world-cup-2022-ilhabela','sao-paulo-first-nfl-game-brazil','paraguay-poor-monday']],
    'california-floristic-province':['California Floristic Province','North America',[]],
    'cape-floristic-region':['Cape Floristic Region','Africa',[]],
    'caribbean-islands':['Caribbean Islands','North America',['aruba-curacao-dushi-detour']],
    'caucasus':['Caucasus','Europe and Asia',[]],
    'cerrado':['Cerrado','South America',[]],
    'chilean-winter-rainfall-and-valdivian-forests':['Chilean Winter Rainfall and Valdivian Forests','South America',['chile-santiago-chilean-kazakh-wedding']],
    'coastal-forests-of-eastern-africa':['Coastal Forests of Eastern Africa','Africa',[]],
    'east-melanesian-islands':['East Melanesian Islands','Oceania',[]],
    'eastern-afromontane':['Eastern Afromontane','Africa',['kilimanjaro-someone-was-already-awake']],
    'forests-of-east-australia':['Forests of East Australia','Oceania',[]],
    'guinean-forests-of-west-africa':['Guinean Forests of West Africa','Africa',[]],
    'himalaya':['Himalaya','Asia',['nepal-everest-base-camp-dal-bhat-power']],
    'horn-of-africa':['Horn of Africa','Africa',[]],
    'indo-burma':['Indo-Burma','Asia',['vietnam-year-of-the-dragon','vietnam-thailand-noodle-week','vietnam-weekends-monkeys-in-sweaters','vietnam-ninja-duckies','laos-slowest-race-in-vientiane','angkor-wat-most-indiana-jones-thing','phuket-singapore-eat-drank-relax-be-happy']],
    'irano-anatolian':['Irano-Anatolian','Europe and Asia',[]],
    'japan':['Japan','Asia',[]],
    'madagascar-and-the-indian-ocean-islands':['Madagascar and the Indian Ocean Islands','Africa',[]],
    'madrean-pine-oak-woodlands':['Madrean Pine-Oak Woodlands','North America',[]],
    'maputaland-pondoland-albany':['Maputaland-Pondoland-Albany','Africa',['eswatini-lesotho-how-many-goats-small-car']],
    'mediterranean-basin':['Mediterranean Basin','Europe and Africa',['croatia-te-amo-velho-birthday-week','lisbon-sun-sails-city-built-to-stand-back-up','la-tomatina-bunol-i-wore-white','morocco-toubkal-peaks-mules-uno-vengeance','unmatchable-pompeii-how-i-designed-my-perfect-day-in-the-roman-city','spain-madrid-wedding-ibiza','montenegro-budva-switchback-roads','torrevieja-street-food-market-2026-rocking-out-with-some-great-food']],
    'mesoamerica':['Mesoamerica','North America',['costa-rica-the-layover-was-the-vacation','el-salvador-ice-cream-over-a-lake-of-acid','mexico-holy-mole-teotihuacan-cenotes-pink-lagoons']],
    'mountains-of-central-asia':['Mountains of Central Asia','Asia',[]],
    'mountains-of-southwest-china':['Mountains of Southwest China','Asia',[]],
    'new-caledonia':['New Caledonia','Oceania',[]],
    'new-zealand':['New Zealand','Oceania',['new-zealand-is-oceania-too']],
    'north-american-coastal-plain':['North American Coastal Plain','North America',[]],
    'philippines':['Philippines','Asia',[]],
    'polynesia-micronesia':['Polynesia-Micronesia','Oceania',[]],
    'southwest-australia':['Southwest Australia','Oceania',[]],
    'succulent-karoo':['Succulent Karoo','Africa',[]],
    'sundaland':['Sundaland','Asia',['bali-extended-layover-edition','kuala-lumpur-fomo-is-real','phuket-singapore-eat-drank-relax-be-happy']],
    'tropical-andes':['Tropical Andes','South America',['colombia-definitely-not-columbia']],
    'tumbes-choco-magdalena':['Tumbes-Chocó-Magdalena','South America',[]],
    'wallacea':['Wallacea','Asia',[]],
    'western-ghats-and-sri-lanka':['Western Ghats and Sri Lanka','Asia',[]]
  };
  var T={
    'rio-carnaval-2023-o-brasil-e-lindo-maravilhoso':'O Brasil É Lindo Maravilhoso',
    'sao-paulo-world-cup-2022-ilhabela':'Cerveja, Bandeira, Batuque e Torcida',
    'sao-paulo-first-nfl-game-brazil':'Friday Night Lights, São Paulo Edition',
    'paraguay-poor-monday':'Poor Monday',
    'aruba-curacao-dushi-detour':'A Delightful "Dushi" Detour to Aruba and Curaçao',
    'chile-santiago-chilean-kazakh-wedding':'Si la amistad es un tesoro',
    'kilimanjaro-someone-was-already-awake':'Someone Was Already Awake',
    'nepal-everest-base-camp-dal-bhat-power':'Dal Bhat Power, 24 Hour',
    'vietnam-year-of-the-dragon':'The Year of the Dragon',
    'vietnam-thailand-noodle-week':'Noodle Week',
    'vietnam-weekends-monkeys-in-sweaters':'Monkeys in Sweaters',
    'vietnam-ninja-duckies':'Ninja Duckies',
    'laos-slowest-race-in-vientiane':'The Slowest Race in Vientiane',
    'angkor-wat-most-indiana-jones-thing':'The Most Indiana Jones Thing I Have Ever Done',
    'phuket-singapore-eat-drank-relax-be-happy':'Eat, Drank, Relax, Be Happy',
    'eswatini-lesotho-how-many-goats-small-car':'How Many Goats Can Fit in a Small Car?',
    'croatia-te-amo-velho-birthday-week':'Te Amo, Velho: A Birthday Week in Croatia',
    'lisbon-sun-sails-city-built-to-stand-back-up':'Sun, Sails, and a City Built to Stand Back Up',
    'la-tomatina-bunol-i-wore-white':"I Wore White to the World's Biggest Food Fight",
    'morocco-toubkal-peaks-mules-uno-vengeance':'Moroccan Adventure: Peaks, Sugared Up Mules, & UNO Vengeance',
    'unmatchable-pompeii-how-i-designed-my-perfect-day-in-the-roman-city':'Unmatchable Pompeii',
    'spain-madrid-wedding-ibiza':'Spain: A Wedding and an Adventure',
    'montenegro-budva-switchback-roads':'The annual retreat',
    'torrevieja-street-food-market-2026-rocking-out-with-some-great-food':'Torrevieja Street Food Market 2026',
    'costa-rica-the-layover-was-the-vacation':'The Layover Was the Vacation',
    'el-salvador-ice-cream-over-a-lake-of-acid':'Ice Cream Over a Lake of Acid',
    'mexico-holy-mole-teotihuacan-cenotes-pink-lagoons':'Holy Mole',
    'new-zealand-is-oceania-too':'New Zealand Is Oceania, Too',
    'bali-extended-layover-edition':'Bali, Indonesia: Extended Layover Edition',
    'kuala-lumpur-fomo-is-real':"FOMO Is Real, Y'all",
    'colombia-definitely-not-columbia':'Farewell, Colombia (Definitely Not Columbia)'
  };

  var CSS=''+
  '#tllHs{max-width:760px;margin:18px auto 0;padding:0 16px;font-family:"IBM Plex Sans Condensed","IBM Plex Sans",system-ui,sans-serif;color:#0D0F1A;text-align:center}'+
  '#tllHsBtn{display:inline-flex;align-items:center;gap:10px;background:#fff;color:#0D0F1A;border:1.5px solid '+INK+';border-radius:999px;padding:10px 18px;font:600 15px/1.1 "IBM Plex Sans Condensed","IBM Plex Sans",system-ui,sans-serif;cursor:pointer;transition:background .15s,color .15s,transform .1s}'+
  '#tllHsBtn:hover{background:#EEF6F3}#tllHsBtn:active{transform:scale(.97)}'+
  '#tllHsBtn[aria-pressed=true]{background:'+INK+';color:#fff}'+
  '#tllHsBtn svg{flex:none}'+
  '#tllHsBtn:focus-visible,#tllHs .tll-hs-chip:focus-visible{outline:2px solid #F0507A;outline-offset:2px}'+
  '#tllHsInfo{display:none;margin-top:14px;text-align:left}'+
  '#tllHs.on #tllHsInfo{display:block}'+
  '#tllHs .tll-hs-eyebrow{font:500 11px/1.3 "JetBrains Mono",ui-monospace,monospace;letter-spacing:.08em;text-transform:uppercase;color:'+INK+';margin:0 0 6px}'+
  '#tllHs p{margin:0 0 10px;font-size:15px;line-height:1.45}'+
  '#tllHsCard{border:1px solid rgba(13,15,26,.14);border-radius:12px;background:#fff;padding:14px 16px;margin:12px 0}'+
  '#tllHsCard[hidden]{display:none}'+
  '#tllHsCard h3{font:800 22px/1.15 "Playfair Display",Georgia,serif;margin:0 0 4px}'+
  '#tllHsCard ul{margin:8px 0 0;padding-left:18px}#tllHsCard li{margin:3px 0;font-size:15px}'+
  '#tllHsCard a{color:#0D0F1A;text-decoration:underline;text-decoration-color:#F0507A;text-underline-offset:3px}'+
  '#tllHs .tll-hs-chips{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 0;padding:0;list-style:none}'+
  '#tllHs .tll-hs-chip{border:1px solid rgba(13,15,26,.18);background:#FBF7F0;border-radius:999px;padding:5px 10px;font:500 13px/1.2 "IBM Plex Sans Condensed","IBM Plex Sans",system-ui,sans-serif;color:#0D0F1A;cursor:pointer}'+
  '#tllHs .tll-hs-chip[data-has]{border-color:'+INK+'}'+
  '#tllHs .tll-hs-chip[aria-pressed=true]{background:'+INK+';color:#fff;border-color:'+INK+'}'+
  '#tllHs .tll-hs-credit{font-size:12px;color:#5c5c66;margin-top:10px}'+
  '#tllHs .tll-hs-credit a{color:inherit}'+
  'path.tll-hs{fill:url(#tllHsHatch);stroke:'+INK+';stroke-width:.7;stroke-opacity:.85;cursor:pointer;transition:fill-opacity .15s}'+
  'path.tll-hs:hover,path.tll-hs.sel{stroke-width:1.6;fill:rgba(15,107,92,.28)}'+
  '#tll-hotspots{display:none}#tll-hotspots.on{display:inline}'+
  '@media (prefers-reduced-motion:reduce){#tllHsBtn,path.tll-hs{transition:none}}';

  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}

  function ready(){
    var c=document.getElementById('tll-map-canvas');
    var svg=c&&c.querySelector('svg');
    return (window.d3&&window.topojson&&svg&&svg.querySelector('path.country'))?{c:c,svg:svg}:null;
  }

  function fits(svg,proj){
    /* Same projection as the shared map? Redraw one country and compare. */
    var p=svg.querySelector('path.country'); if(!p||!p.__data__) return false;
    var mine=window.d3.geoPath(proj)(p.__data__)||'', theirs=p.getAttribute('d')||'';
    return mine.slice(0,60)===theirs.slice(0,60);
  }

  function build(env,topo){
    var d3=window.d3, svg=env.svg, vb=svg.viewBox&&svg.viewBox.baseVal;
    if(!vb||!vb.width) return;
    var proj=d3.geoEqualEarth().fitSize([vb.width,vb.height],{type:'Sphere'});
    if(!fits(svg,proj)){ if(window.console) console.warn('TLL hotspots: map projection changed, layer left off.'); return; }
    var path=d3.geoPath(proj);
    var feats=window.topojson.feature(topo,topo.objects[Object.keys(topo.objects)[0]]).features
      .filter(function(f){return H[f.properties.id];})
      .sort(function(a,b){return H[a.properties.id][0].localeCompare(H[b.properties.id][0]);});
    var N=feats.length;

    var st=document.createElement('style'); st.id='tll-hotspots-css'; st.textContent=CSS; document.head.appendChild(st);

    var defs=svg.querySelector('defs')||svg.insertBefore(document.createElementNS(SVGNS,'defs'),svg.firstChild);
    defs.insertAdjacentHTML('beforeend','<pattern id="tllHsHatch" patternUnits="userSpaceOnUse" width="4" height="4" patternTransform="rotate(45)"><rect width="4" height="4" fill="rgba(15,107,92,.10)"/><line x1="0" y1="0" x2="0" y2="4" stroke="'+INK+'" stroke-width="1.3" stroke-opacity=".75"/></pattern>');

    var g=document.createElementNS(SVGNS,'g'); g.id='tll-hotspots'; g.setAttribute('aria-hidden','true');
    var pins=svg.querySelector('#tll-pins');
    if(pins&&pins.parentNode) pins.parentNode.insertBefore(g,pins); else svg.appendChild(g);
    var byId={};
    feats.forEach(function(f){
      var el=document.createElementNS(SVGNS,'path');
      el.setAttribute('class','tll-hs'); el.setAttribute('d',path(f)||''); el.setAttribute('data-hs',f.properties.id);
      g.appendChild(el); byId[f.properties.id]=el;
    });

    /* Panel under the map: the toggle, a short explainer, the card for the picked hotspot, and all of them as chips
       (tiny islands are hard to tap, and screen readers get the whole list). */
    var host=document.getElementById('tllLegend'); host=host?host.parentNode:env.c.parentNode;
    var box=document.createElement('div'); box.id='tllHs';
    var chips=feats.map(function(f){var id=f.properties.id,n=H[id][2].length;
      return '<li><button type="button" class="tll-hs-chip" data-hs="'+id+'"'+(n?' data-has':'')+' aria-pressed="false">'+esc(H[id][0])+(n?' ('+n+')':'')+'</button></li>';}).join('');
    box.innerHTML=
      '<button type="button" id="tllHsBtn" aria-pressed="false" aria-controls="tllHsInfo">'+
        '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 15C3 8 8 3 15 3c0 7-5 12-12 12Z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3 15 11 7" stroke="currentColor" stroke-width="1.6"/></svg>'+
        '<span>Show the '+N+' biodiversity hotspots</span></button>'+
      '<div id="tllHsInfo">'+
        '<p class="tll-hs-eyebrow">Biodiversity hotspots</p>'+
        '<p>The '+N+' places on Earth with the most plants found nowhere else, and the most wild habitat already gone. Hatched means hotspot. Tap one to see our stories from inside it.</p>'+
        '<div id="tllHsCard" hidden aria-live="polite"></div>'+
        '<ul class="tll-hs-chips">'+chips+'</ul>'+
        '<p class="tll-hs-credit">Boundaries: <a href="https://zenodo.org/records/3261807" target="_blank" rel="noopener">Conservation International, Biodiversity Hotspots 2016.1</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>, simplified for this map.</p>'+
      '</div>';
    host.appendChild(box);

    var btn=box.querySelector('#tllHsBtn'), card=box.querySelector('#tllHsCard'), label=btn.querySelector('span');
    var tip=document.querySelector('.tll-map-tip-pub');
    if(!tip){tip=document.createElement('div');tip.className='tll-map-tip-pub';document.body.appendChild(tip);}
    var sel=null;

    function setOn(on){
      g.classList.toggle('on',on); box.classList.toggle('on',on);
      btn.setAttribute('aria-pressed',on?'true':'false');
      label.textContent=on?'Hide the hotspots':'Show the '+N+' biodiversity hotspots';
      if(!on){pick(null);tip.style.opacity='0';}
    }
    function pick(id){
      if(sel&&byId[sel]) byId[sel].classList.remove('sel');
      [].forEach.call(box.querySelectorAll('.tll-hs-chip'),function(b){b.setAttribute('aria-pressed',b.getAttribute('data-hs')===id?'true':'false');});
      sel=id;
      if(!id){card.hidden=true;card.innerHTML='';return;}
      var h=H[id]; byId[id].classList.add('sel'); byId[id].parentNode.appendChild(byId[id]);
      var s=h[2];
      card.innerHTML='<p class="tll-hs-eyebrow">'+esc(h[1])+'</p><h3>'+esc(h[0])+'</h3>'+
        (s.length?'<p>'+(s.length===1?'One story':s.length+' stories')+' from inside this one:</p><ul>'+
          s.map(function(k){return '<li><a href="/stories/'+k+'">'+esc(T[k]||k)+'</a></li>';}).join('')+'</ul>'
        :'<p>No stories from here yet. Been? We want the story.</p>');
      card.hidden=false;
    }

    btn.addEventListener('click',function(){setOn(btn.getAttribute('aria-pressed')!=='true');});
    box.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.tll-hs-chip');if(b)pick(b.getAttribute('data-hs'));});
    g.addEventListener('click',function(e){var p=e.target.closest&&e.target.closest('path.tll-hs');if(!p)return;e.stopPropagation();pick(p.getAttribute('data-hs'));});
    g.addEventListener('mousemove',function(e){var p=e.target.closest&&e.target.closest('path.tll-hs');if(!p)return;var h=H[p.getAttribute('data-hs')],n=h[2].length;
      tip.textContent=h[0]+(n?' · '+n+(n===1?' story':' stories'):'');tip.style.left=(e.clientX+14)+'px';tip.style.top=(e.clientY-8)+'px';tip.style.opacity='1';});
    g.addEventListener('mouseleave',function(){tip.style.opacity='0';});

    if(/[?&]layer=hotspots/.test(location.search)) setOn(true);
  }

  var tries=0, iv=setInterval(function(){
    var env=ready();
    if(!env){ if(++tries>100) clearInterval(iv); return; }
    clearInterval(iv);
    if(!DATA) return;
    fetch(DATA).then(function(r){return r.json();}).then(function(topo){build(env,topo);})
      .catch(function(err){ if(window.console) console.warn('TLL hotspots:',err); });
  },300);
})();
