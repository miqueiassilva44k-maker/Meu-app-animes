(function(){
if(window.__patchUI)return;window.__patchUI=1;

/* 1) Corrige status de mangás quando a data de término já passou */
function fixMangaStatus(m){
if(!m||!m.pubEnd)return;
if(m.pubStatus!=='RELEASING')return;
var p=String(m.pubEnd).split('/');
var y=p.length===3?parseInt(p[2],10):(p.length===2?parseInt(p[1],10):parseInt(p[0],10));
var nowY=new Date().getFullYear();
if(y&&y<nowY){m.pubStatus='FINISHED';return}
if(y===nowY&&p.length===3){
var dt=new Date(parseInt(p[2],10),parseInt(p[1],10)-1,parseInt(p[0],10));
if(dt<new Date())m.pubStatus='FINISHED';
}
}
if(typeof mangas!=='undefined'&&Array.isArray(mangas)){
mangas.forEach(fixMangaStatus);
if(typeof saveMangas==='function')saveMangas();
}
if(typeof window.mApply==='function'&&!window.__patchApply){
window.__patchApply=1;
var oA=window.mApply;
window.mApply=function(m,c,maxTotal){
if(c&&c.pubEnd&&c.pubStatus==='RELEASING'){
var p=String(c.pubEnd).split('/');
var y=p.length===3?parseInt(p[2],10):(p.length===2?parseInt(p[1],10):parseInt(p[0],10));
var nowY=new Date().getFullYear();
if(y&&y<nowY)c.pubStatus='FINISHED';
else if(y===nowY&&p.length===3){
var dt=new Date(parseInt(p[2],10),parseInt(p[1],10)-1,parseInt(p[0],10));
if(dt<new Date())c.pubStatus='FINISHED';
}
}
oA(m,c,maxTotal);
};
}

/* 2) Botão ✕ para limpar as barras de pesquisa */
function wrapSearch(inp){
if(!inp||inp.dataset.clearWrapped)return;
inp.dataset.clearWrapped='1';
var p=document.createElement('div');
p.style.cssText='position:relative;display:flex;align-items:center;flex:1;min-width:180px';
inp.parentNode.insertBefore(p,inp);
p.appendChild(inp);
inp.style.paddingRight='34px';
inp.style.width='100%';
var b=document.createElement('button');
b.type='button';b.textContent='✕';
b.style.cssText='position:absolute;right:8px;top:50%;transform:translateY(-50%);background:transparent;border:0;color:#94a3b8;font-size:14px;cursor:pointer;padding:4px;display:none';
p.appendChild(b);
function upd(){b.style.display=inp.value?'block':'none'}
inp.addEventListener('input',upd);
b.addEventListener('click',function(){
inp.value='';
inp.dispatchEvent(new Event('input',{bubbles:true}));
inp.focus();upd();
});
upd();
}
function initSearch(){
wrapSearch(document.getElementById('searchInput'));
wrapSearch(document.getElementById('mSearchInput'));
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initSearch);
else initSearch();
setTimeout(initSearch,1000);
})();
