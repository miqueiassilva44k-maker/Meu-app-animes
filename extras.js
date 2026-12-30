(function(){
if(!document.getElementById('xStyle')){
var st=document.createElement('style');st.id='xStyle';
st.textContent='.xb{padding:2px 6px;border-radius:6px;font-size:10px;font-weight:600;display:inline-flex;align-items:center;gap:2px}.xb.fy{background:rgba(16,185,129,.18);color:#6ee7b7;border:1px solid rgba(16,185,129,.3)}.xb.ex{background:rgba(168,85,247,.2);color:#d8b4fe;border:1px solid rgba(168,85,247,.35)}';
document.head.appendChild(st);
}
function curY(){return String(new Date().getFullYear())}
function escX(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function cleanT(t){return String(t||'').replace(/\s*\([^)]*\)\s*/g,' ').replace(/\s+/g,' ').trim()}
function nX(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()}
async function xFetch(url,opts,ms){
var c=new AbortController(),to=setTimeout(function(){try{c.abort()}catch(e){}},ms||5000);
try{return await fetch(url,Object.assign({signal:c.signal},opts||{}))}
catch(e){return null}
finally{clearTimeout(to)}
}
function ensure(){
if(typeof animes!=='undefined'&&Array.isArray(animes))animes.forEach(function(a){if(a.finishYear==null)a.finishYear='';if(a.extras==null)a.extras=''});
if(typeof mangas!=='undefined'&&Array.isArray(mangas))mangas.forEach(function(m){if(m.finishYear==null)m.finishYear='';if(m.extras==null)m.extras=''});
}
ensure();

function injectForms(){
var af=document.getElementById('addFormWrapper');
if(af&&!document.getElementById('animeFinishYear')){
var f=af.querySelector('.frow');
if(f){
var i=document.createElement('input');
i.id='animeFinishYear';i.className='inp';i.type='text';i.inputMode='numeric';i.maxLength=4;i.placeholder='Ano que terminou (ex: 2025)';
i.style.marginTop='8px';
f.parentNode.insertBefore(i,f.nextSibling);
}
}
var mf=document.getElementById('mangaFormWrapper');
if(mf&&!document.getElementById('mFinishYear')){
var fm=mf.querySelector('.frow-m');
if(fm){
fm.style.gridTemplateColumns='1fr 1fr 90px';
var i2=document.createElement('input');
i2.id='mFinishYear';i2.className='inp';i2.type='text';i2.inputMode='numeric';i2.maxLength=4;i2.placeholder='Ano fim';
fm.appendChild(i2);
}
}
}
injectForms();

var af2=document.getElementById('addAnimeForm');
if(af2&&!af2.dataset.xWired){
af2.dataset.xWired='1';
af2.addEventListener('submit',function(){
var i=document.getElementById('animeFinishYear');
window.__xAFY=i?i.value.replace(/[^0-9]/g,'').slice(0,4):'';
},true);
af2.addEventListener('submit',function(){
var val=window.__xAFY||'';
setTimeout(function(){
if(typeof animes!=='undefined'&&animes.length){
var a=animes[animes.length-1];
if(val)a.finishYear=val;
if(a.watched&&!a.finishYear)a.finishYear=curY();
if(typeof save==='function')save();
if(typeof render==='function')render();
decAnimes();
}
},40);
});
}

var mf2=document.getElementById('mangaForm');
if(mf2&&!mf2.dataset.xWired){
mf2.dataset.xWired='1';
mf2.addEventListener('submit',function(){
var i=document.getElementById('mFinishYear');
window.__xMFY=i?i.value.replace(/[^0-9]/g,'').slice(0,4):'';
window.__xMEditId=(typeof mEditId!=='undefined'&&mEditId)?mEditId:null;
window.__xMStatus=(document.getElementById('mStatus')||{}).value||'';
},true);
mf2.addEventListener('submit',function(){
var val=window.__xMFY||'',eid=window.__xMEditId,st=window.__xMStatus;
setTimeout(function(){
if(typeof mangas!=='undefined'&&mangas.length){
var m=null;
if(eid)m=mangas.find(function(x){return x.id===eid});
if(!m)m=mangas[mangas.length-1];
if(m){
if(val)m.finishYear=val;
if((st==='LIDO'||m.status==='LIDO')&&!m.finishYear)m.finishYear=curY();
if(typeof saveMangas==='function')saveMangas();
if(typeof renderManga==='function')renderManga();
decMangas();
}
}
window.__xMEditId=null;window.__xMFY='';
},40);
});
}

function decAnimes(){
if(window.__xDec)return;
window.__xDec=true;
try{
ensure();
if(typeof animes==='undefined')return;
var cont=document.getElementById('animeListContainer');if(!cont)return;
cont.querySelectorAll('li.item').forEach(function(li){
var id=Number(li.getAttribute('data-anime-id'));
var a=animes.find(function(x){return x.id===id});if(!a)return;
var body=li.querySelector('.body');if(!body)return;
var meta=body.querySelector('.meta');
if(!meta&&(a.finishYear||a.extras)){meta=document.createElement('div');meta.className='meta';body.appendChild(meta)}
if(meta){
meta.querySelectorAll('.xb').forEach(function(x){x.remove()});
if(a.finishYear)meta.insertAdjacentHTML('beforeend','<span class="xb fy">🏁 '+escX(a.finishYear)+'</span>');
if(a.extras)meta.insertAdjacentHTML('beforeend','<span class="xb ex">✨ '+escX(a.extras)+'</span>');
}
var acts=li.querySelector('.acts');
if(acts&&!acts.querySelector('[data-action="xopen"]')){
var b=document.createElement('button');b.type='button';b.className='icon-btn';b.dataset.action='xopen';b.dataset.id=String(a.id);b.title='Extras / Ano fim';b.textContent='✨';
acts.insertBefore(b,acts.firstChild);
}
});
}finally{setTimeout(function(){window.__xDec=false},60)}
}

function decMangas(){
if(window.__xDec)return;
window.__xDec=true;
try{
ensure();
if(typeof mangas==='undefined')return;
var cont=document.getElementById('mangaListContainer');if(!cont)return;
cont.querySelectorAll('[data-mid]').forEach(function(el){
var id=Number(el.getAttribute('data-mid'));
var m=mangas.find(function(x){return x.id===id});if(!m)return;
var box=el.querySelector('.mbody')||el.querySelector('.body');if(!box)return;
el.querySelectorAll('.xb').forEach(function(x){x.remove()});
var nativeFy=false;
el.querySelectorAll('.mpub,.mtag,.pill,.mst').forEach(function(x){if(x.textContent&&x.textContent.indexOf('🏁')!==-1)nativeFy=true});
if((m.finishYear&&!nativeFy)||m.extras){
var row=el.querySelector('[data-xbadges]');
if(!row){row=document.createElement('div');row.setAttribute('data-xbadges','1');row.style.cssText='display:flex;flex-wrap:wrap;gap:4px;margin-top:2px';box.appendChild(row)}
row.innerHTML='';
if(m.finishYear&&!nativeFy)row.insertAdjacentHTML('beforeend','<span class="xb fy">🏁 '+escX(m.finishYear)+'</span>');
if(m.extras)row.insertAdjacentHTML('beforeend','<span class="xb ex">✨ '+escX(m.extras)+'</span>');
}
var acts=el.querySelector('.macts2')||el.querySelector('.acts');
if(acts&&!acts.querySelector('[data-maction="xopen"]')){
var b=document.createElement('button');b.type='button';b.className='icon-btn';b.dataset.maction='xopen';b.dataset.id=String(m.id);b.title='Extras / Ano fim';b.textContent='✨';
acts.insertBefore(b,acts.firstChild);
}
});
}finally{setTimeout(function(){window.__xDec=false},60)}
}

async function searchAnimeExtras(a){
var base=cleanT(a.title),cands=[];
try{
var q=a.anilistId?'query($id:Int){Media(id:$id,type:ANIME){id format startDate{year} endDate{year} title{romaji english userPreferred} relations{edges{relationType node{id format episodes status startDate{year} title{romaji english userPreferred}}}}}}':'query($s:String){Page(perPage:3){media(search:$s,type:ANIME){id format startDate{year} endDate{year} title{romaji english userPreferred} relations{edges{relationType node{id format episodes status startDate{year} title{romaji english userPreferred}}}}}}}';
var vars=a.anilistId?{id:a.anilistId}:{s:base};
var r=await xFetch('https://graphql.anilist.co',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:q,variables:vars})});
if(r&&r.ok){
var j=await r.json();
var main=a.anilistId?(j&&j.data&&j.data.Media):(j&&j.data&&j.data.Page&&j.data.Page.media&&j.data.Page.media[0]);
if(main&&main.relations&&main.relations.edges){
main.relations.edges.forEach(function(e){
var n=e.node;if(!n||n.id===main.id)return;
if(['SIDE_STORY','SPECIAL','SEQUEL','ALTERNATIVE','SPIN_OFF'].indexOf(e.relationType)===-1)return;
if(n.format==='TV'&&n.episodes>12)return;
var fmt=n.format==='OVA'?'OVA':n.format==='SPECIAL'?'Especial':n.format==='MOVIE'?'Filme':n.format==='ONA'?'ONA':'Extra';
var t=(n.title&&(n.title.userPreferred||n.title.romaji||n.title.english))||'';
var yr=n.startDate&&n.startDate.year||'';
cands.push({label:fmt+': '+t,detail:yr?String(yr):''});
});
}
}
}catch(e){}
try{
var q2='query($s:String){Page(perPage:10){media(search:$s,type:ANIME,format_in:[OVA,SPECIAL,MOVIE,ONA,TV_SHORT]){id format episodes startDate{year} title{romaji english userPreferred}}}}';
var r2=await xFetch('https://graphql.anilist.co',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:q2,variables:{s:base}})},5000);
if(r2&&r2.ok){
var j2=await r2.json();
var arr=(j2&&j2.data&&j2.data.Page&&j2.data.Page.media)||[];
var aYr=parseInt(a.year,10)||0;
arr.forEach(function(m){
if(m.id===a.anilistId)return;
var yr=m.startDate&&m.startDate.year||0;
if(aYr&&yr&&yr<aYr)return;
var t=(m.title&&(m.title.userPreferred||m.title.romaji||m.title.english))||'';
if(nX(t).indexOf(nX(base))===-1)return;
var fmt=m.format==='OVA'?'OVA':m.format==='SPECIAL'?'Especial':m.format==='MOVIE'?'Filme':m.format==='ONA'?'ONA':'Extra';
cands.push({label:fmt+': '+t,detail:yr?String(yr):''});
});
}
}catch(e){}
var seen={},out=[];
cands.forEach(function(c){var k=c.label+'|'+c.detail;if(!seen[k]){seen[k]=1;out.push(c)}});
return out.slice(0,8);
}

async function searchMangaExtras(m){
var base=cleanT(m.alias||m.title),cands=[];
try{
var q='query($s:String){Page(perPage:3){media(search:$s,type:MANGA){id title{romaji english userPreferred} relations{edges{relationType node{id format chapters status startDate{year} title{romaji english userPreferred}}}}}}}';
var r=await xFetch('https://graphql.anilist.co',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:q,variables:{s:base}})});
if(r&&r.ok){
var j=await r.json();
var main=j&&j.data&&j.data.Page&&j.data.Page.media&&j.data.Page.media[0];
if(main&&main.relations&&main.relations.edges){
main.relations.edges.forEach(function(e){
var n=e.node;if(!n)return;
if(['SIDE_STORY','SPECIAL','SEQUEL','SPIN_OFF','ALTERNATIVE'].indexOf(e.relationType)===-1)return;
var lbl=(e.relationType==='SIDE_STORY'?'Side Story':e.relationType==='SPECIAL'?'Especial':e.relationType==='SEQUEL'?'Continuação':'Extra')+': '+((n.title&&(n.title.userPreferred||n.title.romaji||n.title.english))||'');
var det=(n.startDate&&n.startDate.year?n.startDate.year:'')+(n.chapters?' · '+n.chapters+' caps':'');
cands.push({label:lbl,detail:det});
});
}
}
}catch(e){}
try{
var rdx=await xFetch('https://api.mangadex.org/manga?title='+encodeURIComponent(base)+'&limit=1&contentRating[]=safe&contentRating[]=suggestive&contentRating[]=erotica');
if(rdx&&rdx.ok){
var jdx=await rdx.json();
var dm=(jdx.data||[])[0];
if(dm){
var rf=await xFetch('https://api.mangadex.org/manga/'+dm.id+'/feed?limit=100&order[chapter]=asc&contentRating[]=safe&contentRating[]=suggestive&contentRating[]=erotica');
if(rf&&rf.ok){
var jf=await rf.json();
var ex=[];
(jf.data||[]).forEach(function(ch){
var att=ch.attributes||{},numS=String(att.chapter||'').trim(),ttl=String(att.title||'');
var isDec=numS.indexOf('.')!==-1;
var isKw=/(extra|side|epilogue|after|special|omake|bonus|ep[ií]logo|final|sequel|spin|one.?shot)/i.test(ttl);
var numV=parseFloat(numS)||0,tot=parseInt(m.total,10)||0;
var isOver=(tot>0&&numV>tot&&numV<=tot+30);
if(isDec||isKw||(isOver&&(m.pubStatus==='FINISHED'||m.status==='LIDO')))ex.push({num:numS,title:ttl});
});
if(ex.length){
var uniq={},list=[];
ex.forEach(function(x){var k=x.num+'|'+x.title;if(!uniq[k]){uniq[k]=1;list.push(x)}});
var desc=list.slice(0,6).map(function(x){return (x.num?'Cap. '+x.num:'')+(x.title?' ('+x.title+')':'')});
cands.push({label:list.length+(list.length===1?' cap. extra':' caps extras'),detail:desc.join(', ')});
}
}
}
}
}catch(e){}
var seen={},out=[];
cands.forEach(function(c){var k=c.label+'|'+c.detail;if(!seen[k]){seen[k]=1;out.push(c)}});
return out.slice(0,8);
}

function openX(kind,id){
var item=(kind==='anime'?animes:mangas).find(function(x){return x.id===id});
if(!item)return;
var modal=document.getElementById('xModal');
if(!modal){
modal=document.createElement('div');modal.id='xModal';modal.className='modal hidden';
modal.innerHTML='<div class="modal-box" style="max-width:420px;max-height:88vh;overflow:auto">'+
'<div style="display:flex;justify-content:space-between;align-items:center"><h3 id="xTitle" style="margin:0;font-size:15px;color:#fff">Extras & Conclusão</h3><button id="xClose" class="btn btn-sm btn-o" type="button">✕</button></div>'+
'<p id="xSub" style="font-size:12px;color:#94a3b8;margin:4px 0 10px"></p>'+
'<label style="display:block;font-size:12px;color:#cbd5e1;margin-bottom:4px">Ano que finalizou</label>'+
'<input id="xYear" class="inp" type="text" inputmode="numeric" maxlength="4" placeholder="Ex: 2025" style="margin-bottom:10px"/>'+
'<label style="display:block;font-size:12px;color:#cbd5e1;margin-bottom:4px">Extras pós-final (OVAs/Filmes/Epílogo/Side Story)</label>'+
'<input id="xText" class="inp" type="text" placeholder="Ex: OVA 2024; Epílogo" style="margin-bottom:10px"/>'+
'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">'+
'<button id="xSearch" class="btn btn-sm btn-b" type="button">🔍 Buscar extras pós-final</button>'+
'<button id="xSave" class="btn btn-sm btn-g" type="button">Salvar</button>'+
'</div><div id="xRes" style="font-size:12px;color:#94a3b8"></div></div>';
document.body.appendChild(modal);
modal.addEventListener('click',function(e){if(e.target===modal)modal.classList.add('hidden')});
document.getElementById('xClose').onclick=function(){modal.classList.add('hidden')};
}
modal.dataset.kind=kind;modal.dataset.id=String(id);
document.getElementById('xTitle').textContent='✨ '+(kind==='anime'?'Anime':'Obra')+' — '+item.title;
document.getElementById('xSub').textContent=(kind==='anime'?'Status: '+(item.status||'—'):'Status: '+(item.pubStatus||'—'))+' · '+(item.alias?item.alias+' · ':'')+item.title;
document.getElementById('xYear').value=item.finishYear||'';
document.getElementById('xText').value=item.extras||'';
document.getElementById('xRes').innerHTML='';
document.getElementById('xSearch').onclick=async function(){
var b=this;b.disabled=true;b.textContent='⏳ Buscando...';
document.getElementById('xRes').innerHTML='Pesquisando extras na internet...';
try{
var res=kind==='anime'?await searchAnimeExtras(item):await searchMangaExtras(item);
if(res&&res.length){
var str=res.map(function(r){return r.label+(r.detail?' ('+r.detail+')':'')}).join('; ');
document.getElementById('xRes').innerHTML='<div style="margin-bottom:6px;color:#6ee7b7">Encontrados:</div>'+res.map(function(r){return '<div style="padding:4px 0;border-bottom:1px solid #1e293b;color:#e2e8f0">'+escX(r.label)+(r.detail?' <span style="color:#94a3b8">('+escX(r.detail)+')</span>':'')+'</div>'}).join('');
if(!document.getElementById('xText').value)document.getElementById('xText').value=str;
}else{
document.getElementById('xRes').innerHTML='Nenhum extra encontrado. Você pode digitar manualmente acima.';
}
}catch(e){document.getElementById('xRes').innerHTML='Erro ao buscar extras.'}
b.disabled=false;b.textContent='🔍 Buscar extras pós-final';
};
document.getElementById('xSave').onclick=function(){
var y=document.getElementById('xYear').value.replace(/[^0-9]/g,'').slice(0,4),t=document.getElementById('xText').value.trim();
item.finishYear=y;item.extras=t;
if(kind==='anime'){save();if(typeof render==='function')render();decAnimes()}
else{saveMangas();if(typeof renderManga==='function')renderManga();decMangas()}
modal.classList.add('hidden');toast('Salvo');
};
modal.classList.remove('hidden');
}

document.addEventListener('click',function(e){
var el=e.target.closest&&e.target.closest('[data-action="xopen"],[data-maction="xopen"]');
if(!el)return;
var id=Number(el.dataset.id);
var kind=el.dataset.action==='xopen'?'anime':'manga';
e.stopImmediatePropagation();e.preventDefault();
openX(kind,id);
},true);

var alc=document.getElementById('animeListContainer');
if(alc)alc.addEventListener('click',function(e){
var el=e.target.closest&&e.target.closest('[data-action="toggle"]');
if(!el)return;
var id=Number(el.dataset.id);
setTimeout(function(){
if(typeof animes==='undefined')return;
var a=animes.find(function(x){return x.id===id});
if(a&&a.watched&&!a.finishYear){a.finishYear=curY();save();decAnimes()}
},60);
},false);

var mlc=document.getElementById('mangaListContainer');
if(mlc)mlc.addEventListener('click',function(e){
var el=e.target.closest&&e.target.closest('[data-maction="mplus1"]');
if(!el)return;
var id=Number(el.dataset.id);
setTimeout(function(){
if(typeof mangas==='undefined')return;
var m=mangas.find(function(x){return x.id===id});
if(m&&m.status==='LIDO'&&!m.finishYear){m.finishYear=curY();saveMangas();decMangas()}
},60);
},false);

function observeLists(){
var cA=document.getElementById('animeListContainer');
var cM=document.getElementById('mangaListContainer');
if(!window.__xObs){
window.__xObs=true;
try{
var mo=new MutationObserver(function(){
if(window.__xDec)return;
if(cA&&cA.children.length)decAnimes();
if(cM&&cM.children.length)decMangas();
});
if(cA)mo.observe(cA,{childList:true,subtree:true});
if(cM)mo.observe(cM,{childList:true,subtree:true});
}catch(e){}
}
}
observeLists();

if(typeof window.impB==='function'&&!window.__xImpWrapped){
var oImp=window.impB;window.__xImpWrapped=true;
window.impB=function(file){
oImp(file);
setTimeout(function(){
ensure();if(typeof save==='function')save();if(typeof saveMangas==='function')saveMangas();
if(typeof render==='function')render();if(typeof renderManga==='function')renderManga();
decAnimes();decMangas();
},300);
};
}

if(typeof window.fetchMeta==='function'&&!window.__xFM){
var oFM=window.fetchMeta;window.__xFM=true;
window.fetchMeta=async function(id,manual){
await oFM(id,manual);
if(manual&&typeof animes!=='undefined'){
var a=animes.find(function(x){return x.id===id});
if(a&&(a.status==='FINISHED'||a.watched)&&!a.extras){
try{
var res=await searchAnimeExtras(a);
if(res&&res.length){
a.extras=res.slice(0,3).map(function(r){return r.label+(r.detail?' ('+r.detail+')':'')}).join('; ');
save();decAnimes();
}
}catch(e){}
}
}
};
}
if(typeof window.fetchMangaMeta==='function'&&!window.__xFMM){
var oFMM=window.fetchMangaMeta;window.__xFMM=true;
window.fetchMangaMeta=async function(id,manual){
await oFMM(id,manual);
if(manual&&typeof mangas!=='undefined'){
var m=mangas.find(function(x){return x.id===id});
if(m&&!m.extras){
try{
var res=await searchMangaExtras(m);
if(res&&res.length){
m.extras=res.slice(0,2).map(function(r){return r.label+(r.detail?' ('+r.detail+')':'')}).join('; ');
saveMangas();decMangas();
}
}catch(e){}
}
}
};
}

decAnimes();decMangas();
})();
