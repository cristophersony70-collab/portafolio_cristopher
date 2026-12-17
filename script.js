(function(){
  var CATNAMES={naturaleza:'Naturaleza',sangay:'Sangay',lunas:'Lunas 2024',aereas:'Aéreas',agua:'Agua',cielos:'Cielos',montanas:'Montañas'};
  var ORDER=['sangay','naturaleza','lunas','aereas','agua','cielos','montanas'];
  var gallery=document.getElementById('gallery');
  var sources=[].slice.call(document.querySelectorAll('main .lb-item'));
  var seen={};
  var items=[];
  ORDER.forEach(function(cat){
    sources.forEach(function(f){
      if(f.dataset.cat!==cat)return;
      var im=f.querySelector('img');
      if(seen[im.getAttribute('src')])return;
      seen[im.getAttribute('src')]=1;
      items.push({src:im.getAttribute('src'),alt:im.alt,caption:f.dataset.caption||im.alt,cat:cat});
    });
  });
  items.forEach(function(it){
    var fig=document.createElement('figure');
    fig.dataset.cat=it.cat;
    fig.dataset.caption=it.caption;
    var img=document.createElement('img');
    img.src=it.src; img.alt=it.alt; img.loading='lazy';
    fig.appendChild(img);
    gallery.appendChild(fig);
  });
  var figs=[].slice.call(gallery.querySelectorAll('figure'));
  var filter='all';
  function visible(){return figs.filter(function(f){return !f.hidden;});}
  document.querySelectorAll('#filters .filter').forEach(function(btn){
    btn.addEventListener('click',function(){
      document.querySelectorAll('#filters .filter').forEach(function(b){b.classList.remove('active');});
      btn.classList.add('active');
      filter=btn.dataset.filter;
      figs.forEach(function(f){f.hidden=!(filter==='all'||f.dataset.cat===filter);});
    });
  });

  var lb=document.getElementById('lightbox'), img=document.getElementById('lbImg'), cap=document.getElementById('lbCap');
  var list=[], i=0;
  function render(){
    var it=list[i];
    img.src=it.src; img.alt=it.alt;
    cap.textContent=it.caption;
  }
  function open(l,n){list=l;i=n;render();lb.hidden=false;document.body.style.overflow='hidden';}
  function show(n){i=(n+list.length)%list.length;render();}
  function close(){lb.hidden=true;document.body.style.overflow='';}
  figs.forEach(function(f){
    f.addEventListener('click',function(){
      var vis=visible();
      open(vis.map(function(g){var im=g.querySelector('img');return {src:im.getAttribute('src'),alt:im.alt,caption:g.dataset.caption};}),vis.indexOf(f));
    });
  });
  sources.forEach(function(f){
    f.addEventListener('click',function(){
      var group=sources.filter(function(g){return g.dataset.cat===f.dataset.cat;});
      var uniq=[],keys={};
      group.forEach(function(g){var im=g.querySelector('img');var s=im.getAttribute('src');if(!keys[s]){keys[s]=1;uniq.push(g);}});
      open(uniq.map(function(g){var im=g.querySelector('img');return {src:im.getAttribute('src'),alt:im.alt,caption:g.dataset.caption||im.alt};}),uniq.indexOf(f));
    });
  });
  document.getElementById('lbClose').addEventListener('click',close);
  document.getElementById('lbPrev').addEventListener('click',function(e){e.stopPropagation();show(i-1);});
  document.getElementById('lbNext').addEventListener('click',function(e){e.stopPropagation();show(i+1);});
  lb.addEventListener('click',function(e){if(e.target===lb)close();});
  document.addEventListener('keydown',function(e){if(lb.hidden)return;if(e.key==='Escape')close();if(e.key==='ArrowLeft')show(i-1);if(e.key==='ArrowRight')show(i+1);});

  var nav=document.getElementById('nav');
  window.addEventListener('scroll',function(){nav.classList.toggle('scrolled',window.scrollY>40);},{passive:true});
  var toggle=document.getElementById('navToggle');
  toggle.addEventListener('click',function(){var o=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',o);});
  document.querySelectorAll('#navLinks a').forEach(function(a){a.addEventListener('click',function(){nav.classList.remove('open');});});
  document.getElementById('year').textContent=new Date().getFullYear();

  // Carrusel destacado de la portada
  (function(){
    var root=document.getElementById('featured');
    if(!root) return;
    var slides=[].slice.call(root.querySelectorAll('.featured-slide'));
    var dots=[].slice.call(root.querySelectorAll('.featured-dot'));
    var reduce=window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var cur=0, timer=null, paused=false, DELAY=4500;
    function load(i){
      var im=slides[i] && slides[i].querySelector('img[data-src]');
      if(im){ im.src=im.getAttribute('data-src'); im.removeAttribute('data-src'); }
    }
    function go(n){
      n=(n+slides.length)%slides.length;
      load(n); load((n+1)%slides.length);
      slides.forEach(function(s,k){ s.classList.toggle('is-active',k===n); s.setAttribute('aria-hidden',k===n?'false':'true'); });
      dots.forEach(function(d,k){ d.classList.toggle('is-active',k===n); d.setAttribute('aria-selected',k===n?'true':'false'); });
      cur=n;
    }
    function stop(){ if(timer){ clearInterval(timer); timer=null; } }
    function start(){ stop(); if(reduce||paused||document.hidden) return; timer=setInterval(function(){ go(cur+1); }, DELAY); }
    dots.forEach(function(d,k){ d.addEventListener('click',function(){ go(k); start(); }); });
    var prev=root.querySelector('.featured-arrow.prev'), next=root.querySelector('.featured-arrow.next');
    if(prev) prev.addEventListener('click',function(){ go(cur-1); start(); });
    if(next) next.addEventListener('click',function(){ go(cur+1); start(); });
    root.addEventListener('mouseenter',function(){ paused=true; stop(); });
    root.addEventListener('mouseleave',function(){ paused=false; start(); });
    root.addEventListener('focusin',function(){ paused=true; stop(); });
    root.addEventListener('focusout',function(e){ if(!root.contains(e.relatedTarget)){ paused=false; start(); } });
    root.addEventListener('keydown',function(e){ if(e.key==='ArrowLeft'){ go(cur-1); start(); } if(e.key==='ArrowRight'){ go(cur+1); start(); } });
    document.addEventListener('visibilitychange',function(){ if(document.hidden) stop(); else start(); });
    // precarga diferida del resto de diapositivas
    var preloadRest=function(){ slides.forEach(function(_,k){ load(k); }); };
    if('requestIdleCallback' in window) requestIdleCallback(preloadRest,{timeout:4000}); else setTimeout(preloadRest,2500);
    load(1);
    start();
  })();
// Portada: fondo a pantalla completa con fundido lento
  (function(){
    var root=document.getElementById('heroSlides');
    if(!root) return;
    var slides=[].slice.call(root.querySelectorAll('.hero-slide'));
    var reduce=window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var cur=0, DELAY=6500;
    function load(i){ var im=slides[i]; if(im && im.getAttribute('data-src')){ im.src=im.getAttribute('data-src'); im.removeAttribute('data-src'); } }
    function go(n){ n=n%slides.length; load(n); load((n+1)%slides.length); slides.forEach(function(s,k){ s.classList.toggle('is-active',k===n); }); cur=n; }
    load(1);
    if(reduce || slides.length<2) return;
    var t=setInterval(function(){ if(!document.hidden) go(cur+1); }, DELAY);
  })();
})();
