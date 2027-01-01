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
  st.textContent = css;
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
