(function(){
  var SEGS=[['all','Todo'],['sangay','Sangay'],['erupciones','Erupciones'],['rayos','Rayos'],['lunas','Lunas'],['cielos','Cielos'],['aereas','Aéreas'],['montanas','Montañas'],['agua','Agua'],['selva','Selva'],['videos','Videos']];
  var DESC={all:'Archivo completo · fotografía y video',sangay:'Serie principal · el volcán en todas sus luces',erupciones:'Actividad eruptiva · lava, ceniza y resplandor nocturno',rayos:'Tormentas eléctricas · descargas y destellos en las nubes',lunas:'Lunas llenas de 2024 y la Luna entre nubes',cielos:'Amaneceres, atardeceres, estrellas y nubes',aereas:'Fotografía y video con dron',montanas:'Chimborazo, páramos, cumbres y formaciones de roca',agua:'Ríos, cascadas y lagunas',selva:'Selva amazónica · dosel, ríos y niebla',videos:'Video · clips en bucle, sin sonido'};
  var descEl=document.getElementById('segDesc');
  function setDesc(f){ if(descEl) descEl.textContent=DESC[f]||''; }
  var PAGE=24;
  var DATA=window.GALERIA||[];
  function match(it,f){ if(f==='all') return true; if(f==='videos') return it.t==='video'; return (it.c||[]).indexOf(f)>=0; }

  // ---- Sangay destacado
  var band=document.getElementById('sangayBand');
  var bandItems=(window.SANGAY_BANDA||[]);
  bandItems.forEach(function(it,k){
    var fig=document.createElement('figure');
    fig.className='lb-item'+(k===0?' sb-main':'');
    fig.tabIndex=0;
    if(it.t==='video'){
      var v=document.createElement('video');
      v.muted=true; v.loop=true; v.playsInline=true; v.setAttribute('playsinline',''); v.setAttribute('muted',''); v.preload='none';
      v.poster=it.p; v.dataset.src=it.src; v.setAttribute('aria-label',it.cap);
      fig.appendChild(v);
      var b=document.createElement('span'); b.className='vid-badge'; b.textContent='Video'; fig.appendChild(b);
    } else {
      var im=document.createElement('img'); im.src=it.src; im.alt=it.cap; im.loading='lazy'; fig.appendChild(im);
    }
    var fc=document.createElement('figcaption'); fc.textContent=it.cap; fig.appendChild(fc);
    fig.addEventListener('click',function(){ open(bandItems,k); });
    fig.addEventListener('keydown',function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); open(bandItems,k);} });
    band.appendChild(fig);
  });

  // ---- Filtros
  var filters=document.getElementById('filters');
  var counts={};
  SEGS.forEach(function(s){ counts[s[0]]=DATA.filter(function(it){return match(it,s[0]);}).length; });
  SEGS.forEach(function(s){
    if(s[0]!=='all' && !counts[s[0]]) return;
    var b=document.createElement('button');
    b.className='filter'+(s[0]==='all'?' active':''); b.dataset.filter=s[0]; b.type='button'; b.setAttribute('role','tab');
    b.innerHTML=s[1]+'<span class="fc">'+counts[s[0]]+'</span>';
    if(s[0]==='videos'){ var sep=document.createElement('span'); sep.className='filter-sep'; sep.setAttribute('aria-hidden','true'); filters.appendChild(sep); }
    filters.appendChild(b);
  });
  setDesc('all');

  // ---- Galería infinita
  var gallery=document.getElementById('gallery');
  var more=document.getElementById('loadMore');
  var countEl=document.getElementById('galCount');
  var sentinel=document.getElementById('galSentinel');
  var filter='all', shown=0, current=[];

  // videos: cargar y reproducir solo cuando son visibles
  var vio=('IntersectionObserver' in window)? new IntersectionObserver(function(es){
    es.forEach(function(e){
      var v=e.target;
      if(e.isIntersecting){ if(v.dataset.src){ v.src=v.dataset.src; delete v.dataset.src; } var p=v.play(); if(p&&p.catch) p.catch(function(){}); }
      else if(!v.paused){ v.pause(); }
    });
  },{rootMargin:'200px 0px',threshold:0.15}) : null;
  function watchVideos(root){
    [].slice.call(root.querySelectorAll('video[data-src], video')).forEach(function(v){
      if(v.dataset.watched) return; v.dataset.watched=1;
      if(vio) vio.observe(v); else { if(v.dataset.src){ v.src=v.dataset.src; delete v.dataset.src; } v.play().catch(function(){}); }
    });
  }
  watchVideos(band);

  function makeFig(it,idx){
    var fig=document.createElement('figure');
    fig.tabIndex=0; fig.dataset.idx=idx;
    if(it.t==='video'){
      var v=document.createElement('video');
      v.muted=true; v.loop=true; v.playsInline=true; v.setAttribute('playsinline',''); v.setAttribute('muted',''); v.preload='none';
      v.poster=it.p; v.dataset.src=it.src; v.setAttribute('aria-label',it.cap);
      if(it.w&&it.h){ v.width=it.w; v.height=it.h; }
      fig.appendChild(v);
      var b=document.createElement('span'); b.className='vid-badge'; b.textContent='Video'; fig.appendChild(b);
    } else {
      var im=document.createElement('img'); im.src=it.src; im.alt=it.cap; im.loading='lazy'; im.decoding='async';
      if(it.w&&it.h){ im.width=it.w; im.height=it.h; }
      fig.appendChild(im);
    }
    var fc=document.createElement('figcaption'); fc.textContent=it.cap; fig.appendChild(fc);
    fig.addEventListener('click',function(){ open(current, current.indexOf(it)); });
    fig.addEventListener('keydown',function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); open(current, current.indexOf(it));} });
    return fig;
  }
  function updateMore(){
    var done=shown>=current.length;
    more.hidden=done;
    countEl.textContent=Math.min(shown,current.length)+' de '+current.length+(filter==='all'?'':' · '+SEGS.filter(function(s){return s[0]===filter;})[0][1]);
  }
  function append(){
    if(shown>=current.length) { updateMore(); return; }
    var frag=document.createDocumentFragment();
    var end=Math.min(current.length, shown+PAGE);
    for(var k=shown;k<end;k++) frag.appendChild(makeFig(current[k],k));
    gallery.appendChild(frag);
    shown=end;
    watchVideos(gallery);
    updateMore();
  }
  function reset(f){
    filter=f; current=DATA.filter(function(it){return match(it,f);});
    gallery.innerHTML=''; shown=0; append();
  }
  filters.addEventListener('click',function(e){
    var btn=e.target.closest('.filter'); if(!btn) return;
    [].slice.call(filters.querySelectorAll('.filter')).forEach(function(b){ b.classList.toggle('active',b===btn); b.setAttribute('aria-selected',b===btn?'true':'false'); });
    reset(btn.dataset.filter);
    setDesc(btn.dataset.filter);
  });
  more.addEventListener('click',function(){ append(); });
  if('IntersectionObserver' in window){
    var gio=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ append(); } }); },{rootMargin:'900px 0px'});
    gio.observe(sentinel);
  }
  // enlaces "ver segmento"
  document.querySelectorAll('[data-goto]').forEach(function(a){
    a.addEventListener('click',function(){
      var f=a.dataset.goto; var btn=filters.querySelector('[data-filter="'+f+'"]'); if(btn) btn.click();
    });
  });
  reset('all');

  // ---- Lunas: tira horizontal
  (function(){
    var strip=document.getElementById('lvStrip'); if(!strip) return;
    function step(){ var li=strip.querySelector('li'); return li? (li.getBoundingClientRect().width+20)*2 : 400; }
    var p=document.getElementById('lvPrev'), n=document.getElementById('lvNext');
    if(p) p.addEventListener('click',function(){ strip.scrollBy({left:-step(),behavior:'smooth'}); });
    if(n) n.addEventListener('click',function(){ strip.scrollBy({left:step(),behavior:'smooth'}); });
    strip.addEventListener('keydown',function(e){ if(e.key==='ArrowRight'){ strip.scrollBy({left:step()/2,behavior:'smooth'}); } if(e.key==='ArrowLeft'){ strip.scrollBy({left:-step()/2,behavior:'smooth'}); } });
  })();

  // ---- Lightbox (fotos, videos y lunas)
  var lb=document.getElementById('lightbox'), img=document.getElementById('lbImg'), vid=document.getElementById('lbVideo'), cap=document.getElementById('lbCap');
  var ctl=document.getElementById('lbControls'), bPlay=document.getElementById('lbPlay'), bMute=document.getElementById('lbMute');
  var list=[], i=0;
  function stopVideo(){ try{ vid.pause(); }catch(e){} vid.removeAttribute('src'); vid.load(); }
  function render(){
    var it=list[i];
    stopVideo();
    if(it.t==='video'){
      img.hidden=true; vid.hidden=false; ctl.hidden=false;
      vid.poster=it.p||''; vid.src=it.src; vid.muted=true; bMute.textContent='🔇'; bMute.setAttribute('aria-label','Activar sonido');
      var p=vid.play(); if(p&&p.catch) p.catch(function(){});
      bPlay.textContent='❚❚';
    } else {
      vid.hidden=true; ctl.hidden=true; img.hidden=false;
      img.src=it.src; img.alt=it.alt||it.cap;
    }
    cap.textContent=it.cap||it.caption||'';
  }
  function open(l,n){ list=l; i=Math.max(0,n); render(); lb.hidden=false; document.body.style.overflow='hidden'; }
  function show(n){ i=(n+list.length)%list.length; render(); }
  function close(){ stopVideo(); lb.hidden=true; document.body.style.overflow=''; }
  bPlay.addEventListener('click',function(e){ e.stopPropagation(); if(vid.paused){ vid.play(); bPlay.textContent='❚❚'; bPlay.setAttribute('aria-label','Pausar'); } else { vid.pause(); bPlay.textContent='▶'; bPlay.setAttribute('aria-label','Reproducir'); } });
  bMute.addEventListener('click',function(e){ e.stopPropagation(); vid.muted=!vid.muted; bMute.textContent=vid.muted?'🔇':'🔊'; bMute.setAttribute('aria-label',vid.muted?'Activar sonido':'Silenciar'); });
  vid.addEventListener('click',function(e){ e.stopPropagation(); bPlay.click(); });
  // lunas
  var lunas=[].slice.call(document.querySelectorAll('#lunas .lb-item')).map(function(f){ var im=f.querySelector('img'); return {el:f, src:im.getAttribute('src'), alt:im.alt, cap:'Luna llena · '+f.dataset.caption}; });
  lunas.forEach(function(L,k){
    L.el.tabIndex=0;
    L.el.addEventListener('click',function(){ open(lunas,k); });
    L.el.addEventListener('keydown',function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); open(lunas,k);} });
  });
  document.getElementById('lbClose').addEventListener('click',close);
  document.getElementById('lbPrev').addEventListener('click',function(e){e.stopPropagation();show(i-1);});
  document.getElementById('lbNext').addEventListener('click',function(e){e.stopPropagation();show(i+1);});
  lb.addEventListener('click',function(e){ if(e.target===lb || e.target.tagName==='FIGURE') close(); });
  document.addEventListener('keydown',function(e){ if(lb.hidden) return; if(e.key==='Escape') close(); if(e.key==='ArrowLeft') show(i-1); if(e.key==='ArrowRight') show(i+1); });
  var tx=null;
  lb.addEventListener('touchstart',function(e){ tx=e.changedTouches[0].clientX; },{passive:true});
  lb.addEventListener('touchend',function(e){ if(tx===null) return; var dx=e.changedTouches[0].clientX-tx; if(Math.abs(dx)>50) show(dx<0?i+1:i-1); tx=null; },{passive:true});

  // ---- Nav
  var nav=document.getElementById('nav');
  window.addEventListener('scroll',function(){ nav.classList.toggle('scrolled',window.scrollY>40); },{passive:true});
  var toggle=document.getElementById('navToggle');
  toggle.addEventListener('click',function(){ var o=nav.classList.toggle('open'); toggle.setAttribute('aria-expanded',o); });
  document.querySelectorAll('#navLinks a').forEach(function(a){ a.addEventListener('click',function(){ nav.classList.remove('open'); }); });
  document.getElementById('year').textContent=new Date().getFullYear();

  // ---- Portada: fondo a pantalla completa con fundido lento (rota siempre, también con movimiento reducido)
  (function(){
    var root=document.getElementById('heroSlides');
    if(!root) return;
    var slides=[].slice.call(root.querySelectorAll('.hero-slide'));
    var cur=0, DELAY=5500;
    function load(i){ var im=slides[i]; if(im && im.getAttribute('data-src')){ im.src=im.getAttribute('data-src'); im.removeAttribute('data-src'); } }
    function go(n){ n=n%slides.length; load(n); load((n+1)%slides.length); slides.forEach(function(s,k){ s.classList.toggle('is-active',k===n); }); cur=n; }
    load(1);
    if(slides.length<2) return;
    setInterval(function(){ if(!document.hidden) go(cur+1); }, DELAY);
  })();
})();
