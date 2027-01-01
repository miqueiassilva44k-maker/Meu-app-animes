(function(){
if(window.__watchPatch)return;window.__watchPatch=1;
var $=function(i){return document.getElementById(i)};
var IC_EYE='<svg class="ui-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';
var IC_CHK='<svg class="ui-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';
if(!$('watchStyle')){
var st=document.createElement('style');st.id='watchStyle';
st.textContent='#animeTab .wgrid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin-bottom:12px}#animeTab .wgrid .card{padding:10px 8px}#animeTab .wgrid .num{font-size:20px}#animeTab .wgrid .lbl{font-size:9px;letter-spacing:0}#animeTab .filters{grid-template-columns:repeat(4,minmax(0,1fr))}.chk.watching{background:#0ea5e9;border-color:#38bdf8;color:#fff}.chk .ui-ic{width:15px;height:15px}.watch-badge{background:rgba(14,165,233,.18)!important;border:1px solid rgba(56,189,248,.45)!important;color:#7dd3fc!important;font-family:Inter,sans-serif!important}';
document.head.appendChild(st);
}
function ens(){
if(typeof animes==='undefined'||!Array.isArray(animes))return;
animes.forEach(function(a){
if(a.watching==null)a.watching=false;
if(a.watched)a.watching=false;
});
}
ens();
var grid=document.querySelector('#animeTab .grid3');
if(grid&&!$('statWatching')){
grid.classList.remove('grid3');
grid.classList.add('wgrid');
var c0=grid.children[0],c1=grid.children[1];
if(c0&&c1){
var wc=document.createElement('div');
wc.className='card';
wc.style.borderColor='rgba(56,189,248,.28)';
wc.innerHTML='<span class="lbl" style="color:#38bdf8">Assistindo</span><span id="statWatching" class="num" style="color:#38bdf8">0</span>';
grid.insertBefore(wc,c1);
}
}
var filters=document.querySelector('#animeTab .filters');
if(filters&&!$('watchingFilterBtn')){
var wb=document.createElement('button');
wb.type='button';wb.id='watchingFilterBtn';wb.className='fbtn';
wb.innerHTML=IC_EYE+' Assistindo';
filters.insertBefore(wb,filters.children[1]);
}
var watchOnly=false;
function decorate(){
if(typeof animes==='undefined')return;
ens();
var total=animes.length;
var w=animes.filter(function(a){return a.watching&&!a.watched}).length;
var d=animes.filter(function(a){return a.watched}).length;
var p=animes.filter(function(a){return !a.watched&&!a.watching}).length;
if($('statTotal'))$('statTotal').textContent=total;
if($('statWatching'))$('statWatching').textContent=w;
if($('statWatched'))$('statWatched').textContent=d;
if($('statPending'))$('statPending').textContent=p;
var pct=total?Math.round(d/total*100):0;
if($('progressText'))$('progressText').textContent=pct+'%';
if($('progressBar'))$('progressBar').style.width=pct+'%';
var c=$('animeListContainer');if(!c)return;
var activeBtn=c.parentNode.querySelector('#animeTab .fbtn.on, .fbtn.on');
var activeFilter=activeBtn?(activeBtn.dataset.filter||(activeBtn.id==='watchingFilterBtn'?'watching':'')):'all';
var visCount=0;
c.querySelectorAll('li.item').forEach(function(li){
var id=Number(li.getAttribute('data-anime-id'));
if(!id){
var b=li.querySelector('[data-id]');if(b)id=Number(b.dataset.id);
if(!id)return;li.setAttribute('data-anime-id',String(id));
}
var a=animes.find(function(x){return x.id===id});if(!a)return;
var isW=!!a.watched, isG=!!a.watching&&!a.watched;
var show=true;
if(watchOnly||activeFilter==='watching')show=isG;
else if(activeFilter==='pending')show=!isW&&!isG;
li.style.display=show?'':'none';
if(show)visCount++;
var chk=li.querySelector('.chk');
if(chk){
if(isW){chk.className='chk on';chk.innerHTML=IC_CHK;chk.title='Assistido'}
else if(isG){chk.className='chk watching';chk.innerHTML=IC_EYE;chk.title='Assistindo'}
else{chk.className='chk';chk.innerHTML='';chk.title='Pendente'}
}
var title=li.querySelector('.title');
if(title)title.classList.toggle('on',isW);
var tags=li.querySelector('.tags');
if(tags){
var old=tags.querySelector('.watch-badge');if(old)old.remove();
if(isG){
var pill=document.createElement('span');
pill.className='pill watch-badge';
pill.textContent='Assistindo';
var first=tags.children[0];
tags.insertBefore(pill,first?first.nextSibling:null);
}
}
});
c.querySelectorAll('section').forEach(function(sec){
var any=false;
sec.querySelectorAll('li.item').forEach(function(li){if(li.style.display!=='none')any=true});
sec.style.display=any?'':'none';
});
var emp=$('emptyState');
if(emp){
if(visCount===0){
emp.classList.remove('hidden');
emp.innerHTML='<b>Nenhum anime nesta visualização</b><p style="margin:4px 0 0;font-size:13px">Mude o filtro ou pesquise outro termo.</p>';
}else{
emp.classList.add('hidden');
}
}
}
window.decorateWatching=decorate;
document.addEventListener('click',function(e){
var b=e.target.closest&&e.target.closest('#animeListContainer [data-action="toggle"]');
if(!b)return;
e.stopImmediatePropagation();e.preventDefault();
var id=Number(b.dataset.id);
var a=(typeof animes!=='undefined'?animes:[]).find(function(x){return x.id===id});
if(!a)return;
ens();
if(a.watched){
a.watched=false;a.watching=false;
if(typeof toast==='function')toast('Pendente');
}else if(a.watching){
a.watching=false;a.watched=true;
if(!a.finishYear)a.finishYear=String(new Date().getFullYear());
if(typeof toast==='function')toast('Assistido');
}else{
a.watching=true;a.watched=false;
if(typeof toast==='function')toast('Assistindo');
}
if(typeof save==='function')save();
if(typeof render==='function')render();
},true);
document.addEventListener('click',function(e){
var wb=e.target.closest&&e.target.closest('#watchingFilterBtn');
if(wb){
e.stopImmediatePropagation();e.preventDefault();
if(watchOnly){
watchOnly=false;
var all=document.querySelector('#animeTab .fbtn[data-filter="all"]');
if(all)all.click();
}else{
watchOnly=true;
document.querySelectorAll('#animeTab .fbtn').forEach(function(x){x.classList.toggle('on',x===wb)});
if(typeof render==='function')render();
}
return;
}
var nb=e.target.closest&&e.target.closest('#animeTab .fbtn');
if(nb)watchOnly=false;
},true);
if(typeof window.render==='function'&&!window.__wR){
window.__wR=1;
var oR=window.render;
window.render=function(){oR();decorate()};
}
decorate();
})();
