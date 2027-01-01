(function(){
if(window.__modUI)return;window.__modUI=1;
var I={
tv:'<svg class="ui-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="15" rx="2"/><polyline points="17 2 12 7 7 2"/></svg>',
books:'<svg class="ui-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
refresh:'<svg class="ui-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/></svg>',
trash:'<svg class="ui-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>',
sparkles:'<svg class="ui-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/><path d="M19 3v4M21 5h-4"/></svg>',
star:'<svg class="ui-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
starFill:'<svg class="ui-ic" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
check:'<svg class="ui-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
eye:'<svg class="ui-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
cal:'<svg class="ui-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
flag:'<svg class="ui-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>',
clock:'<svg class="ui-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
user:'<svg class="ui-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
layers:'<svg class="ui-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
split:'<svg class="ui-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="3"/><circle cx="18" cy="18" r="3"/><line x1="6" y1="9" x2="6" y2="21"/><line x1="18" y1="3" x2="18" y2="15"/></svg>',
film:'<svg class="ui-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="2.18"/><line x1="7" y1="2" x2="7" y2="22"/><line x1="17" y1="2" x2="17" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="2" y1="7" x2="7" y2="7"/><line x1="2" y1="17" x2="7" y2="17"/><line x1="17" y1="17" x2="22" y2="17"/><line x1="17" y1="7" x2="22" y2="7"/></svg>',
globe:'<svg class="ui-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
disc:'<svg class="ui-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="2"/></svg>',
save:'<svg class="ui-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>',
folder:'<svg class="ui-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>',
search:'<svg class="ui-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
edit:'<svg class="ui-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>',
grid:'<svg class="ui-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>',
list:'<svg class="ui-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>',
x:'<svg class="ui-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>'
};
if(!document.getElementById('modStyle')){
var st=document.createElement('style');st.id='modStyle';
st.textContent='.ui-ic{width:14px;height:14px;display:inline-block;vertical-align:-2px;flex-shrink:0}.icon-btn .ui-ic{width:15px;height:15px;vertical-align:middle}.btn .ui-ic,.tab .ui-ic,.fbtn .ui-ic{width:14px;height:14px;margin-right:5px;vertical-align:-2px}.pill .ui-ic,.mtag .ui-ic,.xb .ui-ic,.mpub .ui-ic,.mst .ui-ic{width:12px;height:12px;margin-right:3px;vertical-align:-1.5px}.mstar .ui-ic{width:16px;height:16px}.mstar.on{color:#fbbf24}.mflag{font-family:Inter,system-ui,sans-serif!important;font-weight:800!important;letter-spacing:.04em!important;font-size:8px!important;padding:2px 5px!important}.ui-spin{display:inline-flex;animation:mspin .9s linear infinite}@keyframes mspin{to{transform:rotate(360deg)}}';
document.head.appendChild(st);
}
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function emoToSvg(em){
if(em.indexOf('👤')!==-1)return I.user;
if(em.indexOf('🏁')!==-1)return I.flag;
if(em.indexOf('📅')!==-1||em.indexOf('📆')!==-1)return I.cal;
if(em.indexOf('⏳')!==-1||em.indexOf('⌛')!==-1||em.indexOf('⏰')!==-1)return '<span class="ui-spin">'+I.refresh+'</span>';
if(em.indexOf('📚')!==-1)return I.layers;
if(em.indexOf('🔀')!==-1)return I.split;
if(em.indexOf('✨')!==-1||em.indexOf('⭐')!==-1)return I.sparkles;
if(em.indexOf('📺')!==-1)return I.tv;
if(em.indexOf('🎬')!==-1)return I.film;
if(em.indexOf('🌐')!==-1)return I.globe;
if(em.indexOf('💿')!==-1)return I.disc;
if(em.indexOf('✓')!==-1)return I.check;
if(em.indexOf('👁')!==-1)return I.eye;
if(em.indexOf('🔄')!==-1||em.indexOf('🔁')!==-1)return I.refresh;
if(em.indexOf('🗑')!==-1)return I.trash;
if(em.indexOf('🔍')!==-1)return I.search;
if(em.indexOf('✎')!==-1||em.indexOf('✏')!==-1)return I.edit;
if(em.indexOf('★')!==-1)return I.starFill;
if(em.indexOf('☆')!==-1)return I.star;
if(em.indexOf('💾')!==-1)return I.save;
if(em.indexOf('📂')!==-1)return I.folder;
if(em.indexOf('🔳')!==-1)return I.grid;
if(em.indexOf('☰')!==-1)return I.list;
if(em.indexOf('✕')!==-1||em.indexOf('×')!==-1)return I.x;
return '';
}
function modEl(el){
if(!el||el.querySelector('svg.ui-ic'))return;
if(el.classList.contains('mflag')){
var ft=el.textContent.toUpperCase();
if(ft.indexOf('KR')!==-1||ft.indexOf('MANHWA')!==-1)el.textContent='KR';
else if(ft.indexOf('CN')!==-1||ft.indexOf('MANHUA')!==-1)el.textContent='CN';
else if(ft.indexOf('JP')!==-1||ft.indexOf('MANG')!==-1)el.textContent='JP';
return;
}
var t=el.textContent.trim();
if(!t)return;
var m=t.match(/^([\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{1F1E6}-\u{1F1FF}]+)\s*(.*)$/u);
if(m){
var svg=emoToSvg(m[1]);
if(svg){el.innerHTML=svg+' '+esc(m[2]);return}
}
if(t==='🔄')el.innerHTML=I.refresh;
else if(t==='🗑')el.innerHTML=I.trash;
else if(t==='✨')el.innerHTML=I.sparkles;
else if(t==='🔍')el.innerHTML=I.search;
else if(t==='✎'||t==='✏')el.innerHTML=I.edit;
else if(t==='★')el.innerHTML=I.starFill;
else if(t==='☆')el.innerHTML=I.star;
else if(t==='⏳')el.innerHTML='<span class="ui-spin">'+I.refresh+'</span>';
else if(t==='✕'||t==='×')el.innerHTML=I.x;
}
function modern(){
document.querySelectorAll('#tabAnimes').forEach(function(b){if(!b.querySelector('svg.ui-ic'))b.innerHTML=I.tv+'<span>Animes</span>'});
document.querySelectorAll('#tabMangas').forEach(function(b){if(!b.querySelector('svg.ui-ic'))b.innerHTML=I.books+'<span>Mangás & Manhwas</span>'});
var ua=document.getElementById('updateAllBtn');
if(ua&&ua.textContent.indexOf('Atualizar')!==-1&&!ua.querySelector('svg.ui-ic'))ua.innerHTML=I.refresh+' Atualizar todos';
var ex=document.getElementById('exportBtn');
if(ex&&!ex.querySelector('svg.ui-ic'))ex.innerHTML=I.save+' Fazer backup';
var im=document.getElementById('importBtn');
if(im&&!im.querySelector('svg.ui-ic'))im.innerHTML=I.folder+' Restaurar backup';
var wb=document.getElementById('watchingFilterBtn');
if(wb&&!wb.querySelector('svg.ui-ic'))wb.innerHTML=I.eye+' Assistindo';
['aVG','mViewGrid'].forEach(function(id){var b=document.getElementById(id);if(b&&!b.querySelector('svg.ui-ic'))b.innerHTML=I.grid+' Grade'});
['aVL','mViewList'].forEach(function(id){var b=document.getElementById(id);if(b&&!b.querySelector('svg.ui-ic'))b.innerHTML=I.list+' Lista'});
document.querySelectorAll('#mOrigin option, #mOriginFilter option').forEach(function(o){
if(o.value==='KR')o.textContent='Manhwa (KR)';
else if(o.value==='CN')o.textContent='Manhua (CN)';
else if(o.value==='JP')o.textContent='Mangá (JP)';
});
document.querySelectorAll('.icon-btn,.mstar,.star,.mtag,.pill,.xb,.mpub,.mst,.mflag,.msub').forEach(modEl);
document.querySelectorAll('.chk').forEach(function(c){
if(c.querySelector('svg.ui-ic'))return;
var t=c.textContent.trim();
if(t==='✓')c.innerHTML=I.check;
else if(t==='👁')c.innerHTML=I.eye;
});
document.querySelectorAll('button').forEach(function(b){
if(b.querySelector('svg.ui-ic'))return;
var t=b.textContent.trim();
if(t==='✕'||t==='×')b.innerHTML=I.x;
});
}
window.modernUI=modern;
if(typeof window.render==='function'&&!window.__mR){
window.__mR=1;var oR=window.render;
window.render=function(){oR();modern()};
}
if(typeof window.renderManga==='function'&&!window.__mRM){
window.__mRM=1;var oRM=window.renderManga;
window.renderManga=function(){oRM();modern()};
}
document.addEventListener('click',function(){
setTimeout(function(){modern()},120);
},false);
setTimeout(modern,250);
})();
