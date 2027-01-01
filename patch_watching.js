(function(){
  if (window.__watchV3) return;
  window.__watchV3 = 1;

  var css = ''
    + '#animeTab .wgrid{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:8px!important;margin-bottom:12px!important}'
    + '#animeTab .wgrid .card{padding:10px 8px!important}'
    + '#animeTab .wgrid .num{font-size:20px!important;line-height:1.15!important}'
    + '#animeTab .wgrid .lbl{font-size:9px!important;letter-spacing:0!important;white-space:nowrap!important}'
    + '.chk.watching{background:#0ea5e9!important;border-color:#38bdf8!important;color:#fff!important}'
    + '.chk .ui-ic{width:15px!important;height:15px!important;display:block!important;margin:0!important}'
    + '.fbtn .ui-ic{width:13px!important;height:13px!important;margin-right:4px!important;vertical-align:-2px!important;display:inline-block!important}'
    + '.watch-badge{background:rgba(14,165,233,.18)!important;border:1px solid rgba(56,189,248,.45)!important;color:#7dd3fc!important;font-family:inherit!important;font-size:11px!important;padding:2px 8px!important;border-radius:8px!important}';
  var st = document.createElement('style');
  st.id = 'watchCssV3';
  st.textContent = css + ' #animeListContainer *:has(.chk){position:relative!important}';
  document.head.appendChild(st);

  function $(id) { return document.getElementById(id); }

  var EYE = '<svg class="ui-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';
  var CHK = '<svg class="ui-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';

  var watchOnly = false;

  function ens() {
    if (typeof animes === 'undefined' || !Array.isArray(animes)) return;
    for (var i = 0; i < animes.length; i++) {
      var a = animes[i];
      if (a.watching == null) a.watching = false;
      if (a.watched) a.watching = false;
    }
  }

  function setupUI() {
    var grid = document.querySelector('#animeTab .grid3, #animeTab .wgrid');
    if (grid && !$('statWatching')) {
      grid.classList.add('wgrid');
      grid.style.display = 'grid';
      grid.style.gridTemplateColumns = 'repeat(4,minmax(0,1fr))';
      grid.style.gap = '8px';
      var c1 = grid.children[1];
      var wc = document.createElement('div');
      wc.id = 'wCard';
      wc.className = 'card';
      wc.style.borderColor = 'rgba(56,189,248,.28)';
      wc.innerHTML = '<span class="lbl" style="color:#38bdf8">Assistindo</span><span id="statWatching" class="num" style="color:#38bdf8">0</span>';
      if (c1) grid.insertBefore(wc, c1); else grid.appendChild(wc);
    }

    var filters = document.querySelector('#animeTab .filters');
    if (filters && !$('watchingFilterBtn')) {
      var wb = document.createElement('button');
      wb.type = 'button';
      wb.id = 'watchingFilterBtn';
      wb.className = 'fbtn';
      wb.innerHTML = EYE + '<span>Assistindo</span>';
      if (filters.children[1]) filters.insertBefore(wb, filters.children[1]);
      else filters.appendChild(wb);
    }
  }

  function updateStats() {
    ens();
    if (typeof animes === 'undefined') return;
    var total = animes.length;
    var w = 0, d = 0;
    for (var i = 0; i < animes.length; i++) {
      var a = animes[i];
      if (a.watched) d++;
      else if (a.watching) w++;
    }
    var p = total - w - d;
    if ($('statTotal')) $('statTotal').textContent = total;
    if ($('statWatching')) $('statWatching').textContent = w;
    if ($('statWatched')) $('statWatched').textContent = d;
    if ($('statPending')) $('statPending').textContent = p;
    var pct = total ? Math.round(d / total * 100) : 0;
    if ($('progressText')) $('progressText').textContent = pct + '%';
    if ($('progressBar')) $('progressBar').style.width = pct + '%';
  }

  function decorate() {
    ens();
    if (typeof animes === 'undefined') return;
    var cont = $('animeListContainer');
    if (!cont) return;

    var showOnlyWatch = watchOnly;
    if (!showOnlyWatch && typeof filter !== 'undefined' && filter === 'watching') {
      showOnlyWatch = true;
    }

    var visible = 0;
    var items = cont.querySelectorAll('li.item');
    for (var i = 0; i < items.length; i++) {
      var li = items[i];
      var id = 0;
      var btn = li.querySelector('[data-id]');
      if (btn) id = Number(btn.dataset.id);
      if (!id && li.getAttribute('data-anime-id')) id = Number(li.getAttribute('data-anime-id'));
      var a = null;
      for (var j = 0; j < animes.length; j++) {
        if (animes[j].id === id) { a = animes[j]; break; }
      }
      if (!a) continue;

      var isW = !!a.watched;
      var isG = !!a.watching && !a.watched;

      if (showOnlyWatch && !isG) {
        li.style.display = 'none';
        continue;
      } else {
        li.style.display = '';
        visible++;
      }

      var chk = li.querySelector('.chk');
      if (chk) {
        if (isW) {
          chk.className = 'chk on';
          chk.innerHTML = CHK;
          chk.style.background = '';
          chk.style.borderColor = '';
          chk.style.color = '';
          chk.title = 'Assistido';
        } else if (isG) {
          chk.className = 'chk watching';
          chk.innerHTML = EYE;
          chk.style.background = '#0ea5e9';
          chk.style.borderColor = '#38bdf8';
          chk.style.color = '#fff';
          chk.title = 'Assistindo';
        } else {
          chk.className = 'chk';
          chk.innerHTML = '';
          chk.style.background = '';
          chk.style.borderColor = '';
          chk.style.color = '';
          chk.title = 'Pendente';
        }
      }

      var title = li.querySelector('.title');
      if (title) title.classList.toggle('on', isW);

      var tags = li.querySelector('.tags');
      if (tags) {
        var old = tags.querySelector('.watch-badge');
        if (old) old.parentNode.removeChild(old);
        if (isG) {
          var pill = document.createElement('span');
          pill.className = 'pill watch-badge';
          pill.textContent = 'Assistindo';
          var first = tags.children[0];
          if (first && first.nextSibling) tags.insertBefore(pill, first.nextSibling);
          else tags.appendChild(pill);
        }
      }
    }

    var secs = cont.querySelectorAll('section');
    for (var s = 0; s < secs.length; s++) {
      var any = false;
      var lis = secs[s].querySelectorAll('li.item');
      for (var k = 0; k < lis.length; k++) {
        if (lis[k].style.display !== 'none') { any = true; break; }
      }
      secs[s].style.display = any ? '' : 'none';
    }

    var emp = $('emptyState');
    if (emp) {
      if (visible === 0) emp.classList.remove('hidden');
      else emp.classList.add('hidden');
    }
  }

  document.addEventListener('click', function(e){
    var b = e.target.closest && e.target.closest('#animeListContainer [data-action="toggle"]');
    if (!b) return;
    e.stopImmediatePropagation();
    e.preventDefault();
    var id = Number(b.dataset.id);
    var a = null;
    if (typeof animes !== 'undefined') {
      for (var i = 0; i < animes.length; i++) {
        if (animes[i].id === id) { a = animes[i]; break; }
      }
    }
    if (!a) return;
    ens();
    if (a.watched) {
      a.watched = false;
      a.watching = false;
      if (typeof toast === 'function') toast('Pendente');
    } else if (a.watching) {
      a.watching = false;
      a.watched = true;
      if (!a.finishYear) a.finishYear = String(new Date().getFullYear());
      if (typeof toast === 'function') toast('Assistido');
    } else {
      a.watching = true;
      a.watched = false;
      if (typeof toast === 'function') toast('Assistindo');
    }
    if (typeof save === 'function') save();
    if (typeof render === 'function') render();
  }, true);

  document.addEventListener('click', function(e){
    var wb = e.target.closest && e.target.closest('#watchingFilterBtn');
    if (wb) {
      e.stopImmediatePropagation();
      e.preventDefault();
      watchOnly = !watchOnly;
      try { filter = 'all'; } catch (err) {}
      var btns = document.querySelectorAll('#animeTab .fbtn');
      for (var i = 0; i < btns.length; i++) {
        btns[i].classList.toggle('on', btns[i] === wb ? watchOnly : false);
      }
      if (!watchOnly) {
        var allBtn = document.querySelector('#animeTab .fbtn[data-filter="all"]');
        if (allBtn) allBtn.classList.add('on');
      }
      if (typeof render === 'function') render();
      return;
    }
    var fb = e.target.closest && e.target.closest('#animeTab .fbtn');
    if (fb) watchOnly = false;
  }, true);

  function init() {
    ens();
    setupUI();
    if (typeof window.render === 'function' && !window.__watchWrapped) {
      window.__watchWrapped = true;
      var orig = window.render;
      window.render = function() {
        orig();
        updateStats();
        decorate();
      };
    }
    updateStats();
    decorate();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
  setTimeout(init, 400);
})();
(function(){
  if(window.__topoUI)return; window.__topoUI=1;
  var css=''
    +'#animeTab .topo-wrap{display:flex!important;flex-direction:column!important;gap:8px!important;width:100%!important;margin-bottom:10px!important}'
    +'#animeTab .topo-wrap input[placeholder="Pesquisar..."]{width:100%!important;flex:none!important;border-color:rgba(56,189,248,.25)!important;box-shadow:inset 0 0 10px rgba(56,189,248,.06)!important}'
    +'#animeTab .topo-wrap .filters{display:flex!important;grid-template-columns:none!important;gap:8px!important;overflow-x:auto!important;padding:2px 2px 6px!important;background:transparent!important;border:0!important;width:100%!important;scrollbar-width:none!important}'
    +'#animeTab .topo-wrap .filters::-webkit-scrollbar{display:none!important}'
    +'#animeTab .fbtn{flex:0 0 auto!important;display:inline-flex!important;align-items:center!important;gap:6px!important;white-space:nowrap!important;border-radius:99px!important;padding:8px 13px!important;background:rgba(16,20,30,.85)!important;border:1px solid rgba(148,163,184,.16)!important;color:#94a3b8!important;font-size:12px!important;font-weight:600!important}'
    +'#animeTab .fbtn.on{background:linear-gradient(135deg,#5b5bf6,#4f46e5)!important;border-color:#818cf8!important;color:#fff!important;box-shadow:0 0 14px rgba(99,102,241,.55)!important}'
    +'#watchingFilterBtn{border-color:rgba(56,189,248,.35)!important;color:#7dd3fc!important;box-shadow:0 0 10px rgba(56,189,248,.15)!important}'
    +'#watchingFilterBtn svg{stroke:#38bdf8!important;filter:drop-shadow(0 0 4px rgba(56,189,248,.9))!important;animation:hudP 2.4s infinite!important}'
    +'@keyframes hudP{0%,100%{filter:drop-shadow(0 0 3px rgba(56,189,248,.7))}50%{filter:drop-shadow(0 0 8px #38bdf8)}}'
    +'#animeTab .fbtn svg{width:14px!important;height:14px!important;fill:none!important;stroke:currentColor!important;stroke-width:1.8!important;flex-shrink:0!important}';
  var s=document.createElement('style'); s.id='topoUiCss'; s.textContent=css; document.head.appendChild(s);

  var IC={
    all:'<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
    eye:'<svg viewBox="0 0 24 24"><path d="M2 12c2.5-4.5 6.5-7 10-7s7.5 2.5 10 7c-2.5 4.5-6.5 7-10 7s-7.5-2.5-10-7z"/><circle cx="12" cy="12" r="3.2"/><circle cx="12" cy="12" r="1" fill="#38bdf8" stroke="none"/><path d="M4.5 12h2M17.5 12h2"/></svg>',
    chk:'<svg viewBox="0 0 24 24"><path d="M4 12l5 5L20 6"/></svg>',
    clk:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l2.5 2.5"/></svg>',
    star:'<svg viewBox="0 0 24 24"><path d="M12 3l2.6 5.3 5.9.8-4.3 4.1 1 5.8L12 16.3 6.8 19l1-5.8L3.5 9.1l5.9-.8L12 3z"/></svg>',
    flg:'<svg viewBox="0 0 24 24"><path d="M5 21V4h9l-1 3h6l-1.5 5H18l-1 3H7v6"/></svg>',
    cal:'<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 10h17"/></svg>'
  };

  function apply(){
    var inp=document.querySelector('#animeTab input[placeholder="Pesquisar..."], input[placeholder="Pesquisar..."]');
    var box=document.querySelector('#animeTab .filters, .filters');
    if(!inp||!box)return;
    if(!box.parentNode.classList.contains('topo-wrap')){
      var w=document.createElement('div'); w.className='topo-wrap';
      box.parentNode.insertBefore(w, inp.parentNode===box.parentNode?inp:box);
      w.appendChild(inp); w.appendChild(box);
    }
    var map={all:IC.all,watching:IC.eye,watched:IC.chk,pending:IC.clk,fav:IC.star,finished:IC.flg,upcoming:IC.cal};
    var btns=box.querySelectorAll('.fbtn');
    for(var i=0;i<btns.length;i++){
      var b=btns[i];
      if(b.id==='watchingFilterBtn'){ b.innerHTML=IC.eye+'<span>Assistindo</span>'; }
      else{
        var f=b.dataset.filter||'all';
        if(map[f]) b.innerHTML=map[f]+'<span>'+b.textContent.trim()+'</span>';
      }
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply);
  apply(); setTimeout(apply,500); setTimeout(apply,1000);
})();
(function(){
  if(window.__topoUIManga)return; window.__topoUIManga=1;
  var css=''
    +'.topo-wrap{display:flex!important;flex-direction:column!important;gap:8px!important;width:100%!important;margin-bottom:10px!important}'
    +'.topo-wrap input[placeholder="Pesquisar..."],.topo-wrap input[type="search"]{width:100%!important;flex:none!important;border-color:rgba(56,189,248,.25)!important;box-shadow:inset 0 0 10px rgba(56,189,248,.06)!important}'
    +'.topo-wrap .filters{display:flex!important;grid-template-columns:none!important;gap:8px!important;overflow-x:auto!important;padding:2px 2px 6px!important;background:transparent!important;border:0!important;width:100%!important;scrollbar-width:none!important}'
    +'.topo-wrap .filters::-webkit-scrollbar{display:none!important}'
    +'.topo-wrap .fbtn,.topo-wrap .filters button{flex:0 0 auto!important;display:inline-flex!important;align-items:center!important;gap:6px!important;white-space:nowrap!important;border-radius:99px!important;padding:8px 13px!important;background:rgba(16,20,30,.85)!important;border:1px solid rgba(148,163,184,.16)!important;color:#94a3b8!important;font-size:12px!important;font-weight:600!important}'
    +'.topo-wrap .fbtn.on,.topo-wrap .filters button.on{background:linear-gradient(135deg,#5b5bf6,#4f46e5)!important;border-color:#818cf8!important;color:#fff!important;box-shadow:0 0 14px rgba(99,102,241,.55)!important}'
    +'.topo-wrap .fbtn svg,.topo-wrap .filters button svg{width:14px!important;height:14px!important;fill:none!important;stroke:currentColor!important;stroke-width:1.8!important;flex-shrink:0!important}'
    +'.topo-wrap .fbtn[data-filter="watching"],.topo-wrap .fbtn[data-filter="reading"],.topo-wrap .fbtn[data-filter="lendo"],.topo-wrap .fbtn.reading,.topo-wrap .fbtn.watching,.topo-wrap .fbtn.lendo{border-color:rgba(56,189,248,.35)!important;color:#7dd3fc!important;box-shadow:0 0 10px rgba(56,189,248,.15)!important}'
    +'.topo-wrap .fbtn[data-filter="watching"] svg,.topo-wrap .fbtn[data-filter="reading"] svg,.topo-wrap .fbtn[data-filter="lendo"] svg,.topo-wrap .fbtn.reading svg,.topo-wrap .fbtn.watching svg,.topo-wrap .fbtn.lendo svg{stroke:#38bdf8!important;filter:drop-shadow(0 0 4px rgba(56,189,248,.9))!important}';
  var s=document.createElement('style'); s.id='topoUiMangaCss'; s.textContent=css; document.head.appendChild(s);

  var IC={
    all:'<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
    eye:'<svg viewBox="0 0 24 24"><path d="M2 12c2.5-4.5 6.5-7 10-7s7.5 2.5 10 7c-2.5 4.5-6.5 7-10 7s-7.5-2.5-10-7z"/><circle cx="12" cy="12" r="3.2"/><circle cx="12" cy="12" r="1" fill="#38bdf8" stroke="none"/><path d="M4.5 12h2M17.5 12h2"/></svg>',
    chk:'<svg viewBox="0 0 24 24"><path d="M4 12l5 5L20 6"/></svg>',
    clk:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l2.5 2.5"/></svg>',
    star:'<svg viewBox="0 0 24 24"><path d="M12 3l2.6 5.3 5.9.8-4.3 4.1 1 5.8L12 16.3 6.8 19l1-5.8L3.5 9.1l5.9-.8L12 3z"/></svg>',
    flg:'<svg viewBox="0 0 24 24"><path d="M5 21V4h9l-1 3h6l-1.5 5H18l-1 3H7v6"/></svg>',
    cal:'<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 10h17"/></svg>'
  };

  function apply(){
    var boxes=document.querySelectorAll('.filters');
    for(var k=0;k<boxes.length;k++){
      var box=boxes[k];
      if(box.closest('#animeTab')||box.parentNode.classList.contains('topo-wrap'))continue;
      var panel=box.parentNode;
      var inp=panel.querySelector('input[placeholder="Pesquisar..."], input[type="search"]');
      var w=document.createElement('div'); w.className='topo-wrap';
      panel.insertBefore(w,box);
      if(inp) w.appendChild(inp);
      w.appendChild(box);
      var map={all:IC.all,todos:IC.all,watching:IC.eye,reading:IC.eye,assistindo:IC.eye,lendo:IC.eye,watched:IC.chk,read:IC.chk,assistidos:IC.chk,lidos:IC.chk,lido:IC.chk,pending:IC.clk,pendente:IC.clk,pendentes:IC.clk,fav:IC.star,favorite:IC.star,favorito:IC.star,favoritos:IC.star,finished:IC.flg,finalizado:IC.flg,finalizados:IC.flg,upcoming:IC.cal,embreve:IC.cal};
      var btns=box.querySelectorAll('.fbtn,button');
      for(var i=0;i<btns.length;i++){
        var b=btns[i];
        var txt=b.textContent.trim();
        var key=(b.dataset.filter||txt).toLowerCase().replace(/[^a-z]/g,'');
        if(!b.querySelector('svg')){
          var ic=map[key]||IC.all;
          b.innerHTML=ic+'<span>'+txt+'</span>';
        }
      }
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply);
  apply(); setTimeout(apply,600); setTimeout(apply,1500);
  document.addEventListener('click',function(){setTimeout(apply,120);},true);
})();
(function(){
  if(window.__fixHeaderIconSafe)return; window.__fixHeaderIconSafe=1;

  var s=document.createElement('style');
  s.textContent=''
    +'.chk:not(#animeListContainer .chk),'
    +'.ui-ic:not(#animeListContainer .ui-ic):not(.fbtn .ui-ic):not(.filters .ui-ic):not(button .ui-ic)'
    +'{display:none!important;visibility:hidden!important;width:0!important;height:0!important;margin:0!important;padding:0!important;border:0!important;overflow:hidden!important}';
  document.head.appendChild(s);

  function limpar(){
    document.querySelectorAll('.chk,.ui-ic').forEach(function(el){
      if(!el.closest('#animeListContainer') && !el.closest('.fbtn') && !el.closest('.filters') && !el.closest('button')){
        el.remove();
      }
    });
  }

  limpar();
  setTimeout(limpar,300);
  setTimeout(limpar,1000);
  document.addEventListener('click',function(){setTimeout(limpar,150);},true);
})();
