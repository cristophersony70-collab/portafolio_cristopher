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
})();
