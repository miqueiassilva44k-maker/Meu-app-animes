(function(){
if(window.__extLoaded)return;
window.__extLoaded=1;
function addExt(title){
var go=document.getElementById('xGo');
if(!go||!go.parentNode)return;
var row=document.getElementById('xExtRow');
if(!row){
row=document.createElement('div');
row.id='xExtRow';
row.style.cssText='display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;align-items:center';
row.insertAdjacentHTML('beforeend','<span style="font-size:11px;color:#94a3b8;width:100%">Buscar em sites externos:</span>');
go.parentNode.parentNode.insertBefore(row,go.parentNode.nextSibling);
}
var q=encodeURIComponent(title||'');
row.querySelectorAll('a').forEach(function(a){a.remove()});
row.insertAdjacentHTML('beforeend',
'<a class="btn btn-sm btn-o" style="text-decoration:none" target="_blank" rel="noopener" href="https://comic.naver.com/search?keyword='+q+'">Naver</a>'+
'<a class="btn btn-sm btn-o" style="text-decoration:none" target="_blank" rel="noopener" href="https://www.anime-planet.com/manga/all?name='+q+'">Anime-Planet</a>'+
'<a class="btn btn-sm btn-o" style="text-decoration:none" target="_blank" rel="noopener" href="https://comick.io/search?q='+q+'">Comick</a>'+
'<a class="btn btn-sm btn-o" style="text-decoration:none" target="_blank" rel="noopener" href="https://www.mangaupdates.com/series.html?search='+q+'">MangaUpdates</a>'
);
}
var orig=window.XOpen;
window.XOpen=function(k,id){
if(typeof orig==='function')orig(k,id);
var list=(k==='anime'?(typeof animes!=='undefined'?animes:[]):(typeof mangas!=='undefined'?mangas:[]));
var it=list.find(function(x){return x.id===id});
var title=it?(it.alias||it.title||''):'';
setTimeout(function(){addExt(title)},60);
};
})();
