(function(){
if(window.__acLoaded)return;window.__acLoaded=1;
var CK='anime_covers_v1',VK='animes_view_v1';
var cc={};try{cc=JSON.parse(localStorage.getItem(CK)||'{}')||{}}catch(e){}
function nT(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()}
function E(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function saveCC(){try{localStorage.setItem(CK,JSON.stringify(cc))}catch(e){}}
function saveA(){
if(typeof save==='function'){try{save()}catch(e){}}
else if(typeof animes!=='undefined'){try{localStorage.setItem('animes_lista_v3',JSON.stringify(animes))}catch(e){}}
}
function gCover(a){
if(!a)return'';
return a.cover||cc['a'+a.anilistId]||cc['m'+a.malId]||cc[nT(a.title)]||'';
}
function sCover(a,url){
if(!a||!url)return;
a.cover=url;
if(a.anilistId)cc['a'+a.anilistId]=url;
if(a.malId)cc['m'+a.malId]=url;
cc[nT(a.title)]=url;
saveCC();
}
if(!document.getElementById('acStyle')){
var st=document.createElement('style');st.id='acStyle';
st.textContent='.acover{position:relative;width:44px;height:62px;border-radius:8px;overflow:hidden;flex-shrink:0;background:#1b1d25;margin-top:2px}.acover img{width:100%;height:100%;object-fit:cover;display:block}.afb{position:absolute;inset:0;display:none;align-items:center;justify-content:center;text-align:center;padding:2px;font-size:8px;font-weight:700;color:#cbd5e1;background:linear-gradient(135deg,#312e81,#121318);word-break:break-word;line-height:1.1}#animeListContainer.anime-grid{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}#animeListContainer.anime-grid section{display:contents}#animeListContainer.anime-grid .grp-head{display:none}#animeListContainer.anime-grid ul.list{display:contents}#animeListContainer.anime-grid li.item{position:relative;display:flex;flex-direction:column;align-items:stretch;padding:0;overflow:hidden;border-radius:14px;gap:0;margin:0}#animeListContainer.anime-grid .acover{width:100%;height:auto;aspect-ratio:2/3;border-radius:0;margin:0}#animeListContainer.anime-grid .body{padding:9px 10px 4px}#animeListContainer.anime-grid .chk{position:absolute;top:8px;left:8px;z-index:3;background:rgba(0,0,0,.65);margin:0}#animeListContainer.anime-grid .chk.on{background:#10b981}#animeListContainer.anime-grid .acts{padding:2px 8px 9px;justify-content:flex-end}#animeListContainer.anime-grid .mtag{font-size:9px}@media(min-width:640px){#animeListContainer.anime-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}';
document.head.appendChild(st);
}
var view='list';try{var sv=localStorage.getItem(VK);if(sv==='grid'||sv==='list')view=sv}catch(e){}
function applyView(){
var c=document.getElementById('animeListContainer');if(!c)return;
c.classList.toggle('anime-grid',view==='grid');
var bg=document.getElementById('aViewGrid'),bl=document.getElementById('aViewList');
if(bg&&bl){
bg.className='btn btn-sm '+(view==='grid'?'btn-b':'btn-o');
bl.className='btn btn-sm '+(view==='list'?'btn-b':'btn-o');
}
}
function setView(v){view=v;try{localStorage.setItem(VK,v)}catch(e){}applyView()}
var c0=document.getElementById('animeListContainer');
if(c0&&!document.getElementById('animeViewRow')){
var row=document.createElement('div');row.id='animeViewRow';
row.style.cssText='display:flex;justify-content:flex-end;gap:6px;margin-bottom:10px';
row.innerHTML='<button id="aViewGrid" class="btn btn-sm btn-o" type="button">🔳 Grade</button><button id="aViewList" class="btn btn-sm btn-b" type="button">☰ Lista</button>';
c0.parentNode.insertBefore(row,c0);
document.getElementById('aViewGrid').onclick=function(){setView('grid')};
document.getElementById('aViewList').onclick=function(){setView('list')};
}
function decA(){
var c=document.getElementById('animeListContainer');if(!c||typeof animes==='undefined')return;
var isGrid=view==='grid';
c.querySelectorAll('li.item').forEach(function(li){
var b=li.querySelector('[data-id]');
if(!b)return;
var id=Number(b.dataset.id);
var a=animes.find(function(x){return x.id===id});if(!a)return;
if(!li.dataset.animeId)li.dataset.animeId=String(a.id);
var cv=li.querySelector('.acover');
if(!cv){
cv=document.createElement('div');cv.className='acover';
li.insertBefore(cv,li.firstChild);
}
var url=gCover(a);
if(cv.dataset.u!==url){
cv.dataset.u=url;
var ttl=E((a.title||'?').slice(0,isGrid?14:13));
cv.innerHTML=(url?'<img src="'+E(url)+'" loading="lazy" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\'"/>':'')+
'<div class="afb" style="'+(url?'display:none':'display:flex')+'">'+ttl+'</div>';
}
});
}
window.decAnimeCovers=decA;
async function fFetch(u,o,ms){
var c=new AbortController(),to=setTimeout(function(){try{c.abort()}catch(e){}},ms||4500);
try{return await fetch(u,Object.assign({signal:c.signal},o||{}))}catch(e){return null}finally{clearTimeout(to)}
}
function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
var busy=false;
async function fetchBatchCovers(){
if(busy||typeof animes==='undefined'||!navigator.onLine)return;
busy=true;
try{
var need=animes.filter(function(a){return !gCover(a)&&a.anilistId});
for(var i=0;i<need.length;i+=50){
var ch=need.slice(i,i+50);
var ids=ch.map(function(a){return Number(a.anilistId)}).filter(function(n){return !isNaN(n)});
if(!ids.length)continue;
var gql='query($ids:[Int]){Page(perPage:50){media(id_in:$ids,type:ANIME){id coverImage{large medium}}}}';
var r=await fFetch('https://graphql.anilist.co',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:gql,variables:{ids:ids}})},6000);
if(r&&r.ok){
var j=await r.json();
var arr=(j&&j.data&&j.data.Page&&j.data.Page.media)||[];
arr.forEach(function(m){
var u=m.coverImage&&(m.coverImage.large||m.coverImage.medium);if(!u)return;
ch.filter(function(a){return Number(a.anilistId)===Number(m.id)}).forEach(function(a){sCover(a,u)});
});
saveA();decA();
}
await sleep(200);
}
var rem=animes.filter(function(a){return !gCover(a)}).slice(0,60);
for(var k=0;k<rem.length;k++){
var a=rem[k];
try{
var u2='';
if(a.malId){
var r2=await fFetch('https://api.jikan.moe/v4/anime/'+a.malId,{},4000);
if(r2&&r2.ok){var j2=await r2.json();u2=j2&&j2.data&&j2.data.images&&j2.data.images.jpg&&j2.data.images.jpg.image_url}
}
if(!u2&&a.title){
var r3=await fFetch('https://api.jikan.moe/v4/anime?q='+encodeURIComponent(a.alias||a.title)+'&limit=1',{},4000);
if(r3&&r3.ok){var j3=await r3.json();u2=j3&&j3.data&&j3.data[0]&&j3.data[0].images&&j3.data[0].images.jpg&&j3.data[0].images.jpg.image_url}
}
if(u2){sCover(a,u2);saveA();decA()}
}catch(e){}
await sleep(350);
}
}finally{busy=false}
}
async function fetchOneCover(a){
if(!a||gCover(a))return;
try{
var u='';
if(a.anilistId){
var gql='query($id:Int){Media(id:$id,type:ANIME){coverImage{large medium}}}';
var r=await fFetch('https://graphql.anilist.co',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:gql,variables:{id:Number(a.anilistId)}})},4000);
if(r&&r.ok){var j=await r.json();var m=j&&j.data&&j.data.Media;u=m&&m.coverImage&&(m.coverImage.large||m.coverImage.medium)}
}
if(!u&&a.malId){
var r2=await fFetch('https://api.jikan.moe/v4/anime/'+a.malId,{},4000);
if(r2&&r2.ok){var j2=await r2.json();u=j2&&j2.data&&j2.data.images&&j2.data.images.jpg&&j2.data.images.jpg.image_url}
}
if(!u&&(a.alias||a.title)){
var r3=await fFetch('https://api.jikan.moe/v4/anime?q='+encodeURIComponent(a.alias||a.title)+'&limit=1',{},4000);
if(r3&&r3.ok){var j3=await r3.json();u=j3&&j3.data&&j3.data[0]&&j3.data[0].images&&j3.data[0].images.jpg&&j3.data[0].images.jpg.image_url}
}
if(u){sCover(a,u);saveA()}
}catch(e){}
}
if(window.fetchMeta&&!window.__acWrap){
window.__acWrap=1;
var oFM=window.fetchMeta;
window.fetchMeta=async function(id,manual){
await oFM(id,manual);
try{
var a=(typeof animes!=='undefined'?animes:[]).find(function(x){return x.id===id});
if(a&&!gCover(a)){await fetchOneCover(a);decA()}
}catch(e){}
};
}
if(c0&&!window.__acObs){
window.__acObs=1;
try{
var mo=new MutationObserver(function(){decA()});
mo.observe(c0,{childList:true});
}catch(e){}
}
document.addEventListener('click',function(e){
if(e.target&&e.target.id==='tabAnimes'){
setTimeout(function(){applyView();decA();fetchBatchCovers()},120);
}
});
applyView();decA();setTimeout(fetchBatchCovers,800);
})();
