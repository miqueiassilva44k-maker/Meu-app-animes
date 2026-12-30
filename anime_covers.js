(function(){
if(window.__ac)return;window.__ac=1;
var CK='anime_covers_v1',VK='animes_view_v1',view='list';
var cc={};try{cc=JSON.parse(localStorage.getItem(CK)||'{}')||{}}catch(e){}
try{var s=localStorage.getItem(VK);if(s==='grid'||s==='list')view=s}catch(e){}
var $=function(i){return document.getElementById(i)};
function nt(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()}
function E(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function svC(){try{localStorage.setItem(CK,JSON.stringify(cc))}catch(e){}}
function svA(){if(typeof save==='function')save();else if(typeof animes!=='undefined')try{localStorage.setItem('animes_lista_v3',JSON.stringify(animes))}catch(e){}}
function gc(a){return a&&(a.cover||(a.anilistId&&cc['a'+a.anilistId])||(a.malId&&cc['m'+a.malId])||cc[nt(a.title)])||''}
function sc(a,u){if(!a||!u)return;a.cover=u;if(a.anilistId)cc['a'+a.anilistId]=u;if(a.malId)cc['m'+a.malId]=u;cc[nt(a.title)]=u;svC()}
if(!$('acStyle')){
var st=document.createElement('style');st.id='acStyle';
st.textContent='.acover{position:relative;width:44px;height:62px;border-radius:8px;overflow:hidden;flex-shrink:0;background:#1b1d25;margin-top:2px}.acover img{width:100%;height:100%;object-fit:cover;display:block}.afb{position:absolute;inset:0;display:none;align-items:center;justify-content:center;text-align:center;padding:2px;font-size:8px;font-weight:700;color:#cbd5e1;background:#1e1b4b;word-break:break-word}#animeListContainer.ag{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}#animeListContainer.ag section{display:contents}#animeListContainer.ag .grp-head{display:none}#animeListContainer.ag ul.list{display:contents}#animeListContainer.ag li.item{display:flex;flex-direction:column;padding:0;overflow:hidden;border-radius:14px;gap:0}#animeListContainer.ag .acover{width:100%;height:auto;aspect-ratio:2/3;border-radius:0;margin:0}#animeListContainer.ag .body{padding:9px 10px 4px}#animeListContainer.ag .chk{position:absolute;top:8px;left:8px;z-index:3;margin:0}#animeListContainer.ag .acts{padding:2px 8px 9px;justify-content:flex-end}@media(min-width:640px){#animeListContainer.ag{grid-template-columns:repeat(4,minmax(0,1fr))}}';
document.head.appendChild(st);
}
function appV(){
var c=$('animeListContainer');if(!c)return;
c.classList.toggle('ag',view==='grid');
var g=$('aVG'),l=$('aVL');
if(g&&l){g.className='btn btn-sm '+(view==='grid'?'btn-b':'btn-o');l.className='btn btn-sm '+(view==='list'?'btn-b':'btn-o')}
}
var c0=$('animeListContainer');
if(c0&&!$('aVR')){
var r=document.createElement('div');r.id='aVR';r.style.cssText='display:flex;justify-content:flex-end;gap:6px;margin-bottom:10px';
r.innerHTML='<button id="aVG" class="btn btn-sm btn-o" type="button">🔳 Grade</button><button id="aVL" class="btn btn-sm btn-b" type="button">☰ Lista</button>';
c0.parentNode.insertBefore(r,c0);
$('aVG').onclick=function(){view='grid';try{localStorage.setItem(VK,'grid')}catch(e){}appV()};
$('aVL').onclick=function(){view='list';try{localStorage.setItem(VK,'list')}catch(e){}appV()};
}
function dec(){
var c=$('animeListContainer');if(!c||typeof animes==='undefined')return;
c.querySelectorAll('li.item').forEach(function(li){
var b=li.querySelector('[data-id]');if(!b)return;
var a=animes.find(function(x){return x.id===Number(b.dataset.id)});if(!a)return;
var cv=li.querySelector('.acover');
if(!cv){cv=document.createElement('div');cv.className='acover';li.insertBefore(cv,li.firstChild)}
var u=gc(a);
if(cv.dataset.u!==u){
cv.dataset.u=u;
cv.innerHTML=(u?'<img src="'+E(u)+'" loading="lazy" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\'"/>':'')+'<div class="afb" style="'+(u?'display:none':'display:flex')+'">'+E((a.title||'?').slice(0,12))+'</div>';
}
});
}
window.XDecC=dec;
async function fe(u,o,ms){
var c=new AbortController(),t=setTimeout(function(){try{c.abort()}catch(e){}},ms||4500);
try{return await fetch(u,Object.assign({signal:c.signal},o||{}))}catch(e){return null}finally{clearTimeout(t)}
}
async function batch(){
if(typeof animes==='undefined'||!navigator.onLine)return;
var need=animes.filter(function(a){return !gc(a)&&a.anilistId});
for(var i=0;i<need.length;i+=50){
var ch=need.slice(i,i+50),ids=ch.map(function(a){return Number(a.anilistId)}).filter(Boolean);
if(!ids.length)continue;
var gql='query($ids:[Int]){Page(perPage:50){media(id_in:$ids,type:ANIME){id coverImage{large medium}}}}';
var r=await fe('https://graphql.anilist.co',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:gql,variables:{ids:ids}})},6000);
if(r&&r.ok){
var j=await r.json(),arr=(j.data&&j.data.Page&&j.data.Page.media)||[];
arr.forEach(function(m){
var u=m.coverImage&&(m.coverImage.large||m.coverImage.medium);if(!u)return;
ch.filter(function(a){return Number(a.anilistId)===Number(m.id)}).forEach(function(a){sc(a,u)});
});
svA();dec();
}
await new Promise(function(x){setTimeout(x,200)});
}
}
if(typeof window.fetchMeta==='function'&&!window.__acw){
window.__acw=1;
var o=window.fetchMeta;
window.fetchMeta=async function(id,man){
await o(id,man);
try{
var a=(typeof animes!=='undefined'?animes:[]).find(function(x){return x.id===id});
if(a&&!gc(a)&&a.anilistId){
var gql='query($id:Int){Media(id:$id,type:ANIME){coverImage{large medium}}}';
var r=await fe('https://graphql.anilist.co',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:gql,variables:{id:Number(a.anilistId)}})},4000);
if(r&&r.ok){var j=await r.json(),m=j&&j.data&&j.data.Media,u=m&&m.coverImage&&(m.coverImage.large||m.coverImage.medium);if(u){sc(a,u);svA();dec()}}
}
}catch(e){}
};
}
if(typeof window.render==='function'&&!window.__acRW){
window.__acRW=1;
var oR=window.render;
window.render=function(){oR();appV();dec()};
}
document.addEventListener('click',function(e){
if(e.target&&e.target.id==='tabAnimes'){setTimeout(function(){appV();dec();batch()},120)}
});
appV();dec();setTimeout(batch,700);
})();
