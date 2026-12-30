var mangaUpdatingAll=false;
function mOrig(c){
c=String(c||'').toUpperCase();
if(c==='KR'||c==='KOREA'||c==='MANHWA')return'KR';
if(c==='CN'||c==='CHINA'||c==='MANHUA')return'CN';
return'JP';
}
function mNorm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()}
async function mSearchAni(q){
try{
const gql='query($s:String){Page(perPage:6){media(search:$s,type:MANGA){id chapters status countryOfOrigin coverImage{large medium} genres title{romaji english native userPreferred} synonyms startDate{year}}}}';
const r=await fetch('https://graphql.anilist.co',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:gql,variables:{s:q}})});
if(!r.ok)return[];
const j=await r.json();
return((j&&j.data&&j.data.Page&&j.data.Page.media)||[]).map(function(m){
return{
cover:(m.coverImage&&(m.coverImage.large||m.coverImage.medium))||('https://s4.anilist.co/file/anilistcdn/media/manga/cover/large/bx'+m.id+'.jpg'),
origin:mOrig(m.countryOfOrigin),
total:m.chapters?String(m.chapters):'',
pubStatus:m.status||'',
year:m.startDate&&m.startDate.year?String(m.startDate.year):'',
genres:m.genres||[],
titles:[m.title&&m.title.romaji,m.title&&m.title.english,m.title&&m.title.native,m.title&&m.title.userPreferred].concat(m.synonyms||[]).filter(Boolean)
};
});
}catch(e){return[]}
}
async function mSearchJik(q){
try{
const r=await fetch('https://api.jikan.moe/v4/manga?q='+encodeURIComponent(q)+'&limit=6&sfw=true');
if(!r.ok)return[];
const j=await r.json();
return(j.data||[]).map(function(x){
const t=String(x.type||'').toLowerCase();
return{
cover:(x.images&&x.images.jpg&&(x.images.jpg.large_image_url||x.images.jpg.image_url))||'',
origin:t.indexOf('manhwa')!==-1?'KR':t.indexOf('manhua')!==-1?'CN':'JP',
total:x.chapters?String(x.chapters):'',
pubStatus:x.status||'',
year:(x.published&&x.published.prop&&x.published.prop.from&&x.published.prop.from.year)?String(x.published.prop.from.year):'',
genres:(x.genres||[]).map(function(g){return g.name}),
titles:[x.title,x.title_english,x.title_japanese].concat((x.titles||[]).map(function(t){return t.title})).filter(Boolean)
};
});
}catch(e){return[]}
}
function mPick(arr,q){
const qn=mNorm(q);let best=null,bs=0;
(arr||[]).forEach(function(c){
let sc=0;
(c.titles||[]).map(mNorm).forEach(function(t){
if(t===qn)sc=Math.max(sc,120);
else if(t&&qn&&(t.indexOf(qn)!==-1||qn.indexOf(t)!==-1))sc=Math.max(sc,85);
else if(t&&qn)sc=Math.max(sc,Math.round(sim(qn,t)*60));
});
if(sc>bs){bs=sc;best=c}
});
return bs>=50?best:null;
}
function applyMangaCand(m,c){
if(!m||!c)return;
if(c.cover)m.cover=c.cover;
if(c.origin)m.origin=c.origin;
if(c.total)m.total=c.total;
if(c.pubStatus)m.pubStatus=c.pubStatus;
if(c.year)m.year=c.year;
if(c.genres&&c.genres.length&&!m.note)m.note=c.genres.slice(0,3).join(' · ');
saveMangas();
}
function openMangaPicker(id,q){
var m=(typeof mangas!=='undefined'?mangas:[]).find(function(x){return x.id===id});
if(!m)return;
var modal=document.getElementById('mpkModal');
if(!modal){
modal=document.createElement('div');modal.id='mpkModal';modal.className='modal';
modal.innerHTML='<div class="modal-box" style="max-width:440px;max-height:86vh;overflow:auto">'+
'<div style="display:flex;justify-content:space-between;align-items:center"><h3 style="margin:0;font-size:15px">Selecionar mangá / manhwa</h3><button id="mpkClose" class="btn btn-sm btn-o" type="button">✕</button></div>'+
'<p id="mpkSub" style="font-size:12px;color:#94a3b8;margin:4px 0 8px"></p>'+
'<div style="display:flex;gap:6px;margin-bottom:8px"><input id="mpkInput" class="inp" type="text" placeholder="Nome em inglês/romaji..."/><button id="mpkGo" class="btn btn-sm" type="button">Buscar</button></div>'+
'<div id="mpkRes"></div></div>';
document.body.appendChild(modal);
modal.addEventListener('click',function(e){if(e.target===modal)modal.classList.add('hidden')});
document.getElementById('mpkClose').onclick=function(){modal.classList.add('hidden')};
document.getElementById('mpkGo').onclick=function(){runMangaPk(id,document.getElementById('mpkInput').value.trim())};
document.getElementById('mpkInput').onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();runMangaPk(id,e.target.value.trim())}};
}
document.getElementById('mpkSub').textContent='Atual: '+m.title+(m.alias?(' ('+m.alias+')'):'');
document.getElementById('mpkInput').value=q||m.alias||m.title||'';
modal.classList.remove('hidden');
runMangaPk(id,q||m.alias||m.title);
}
window.runMangaPk=async function(id,q){
if(!q)return;
var box=document.getElementById('mpkRes');
var b=document.getElementById('mpkGo');
b.textContent='...';box.innerHTML='<p style="font-size:12px;color:#94a3b8;text-align:center;padding:10px">Buscando...</p>';
var arr=await mSearchAni(q);
if(!arr.length)arr=await mSearchJik(q);
if(!arr.length&&typeof translatePt==='function'){
var tr=await translatePt(q);
if(tr&&mNorm(tr)!==mNorm(q)){
arr=await mSearchAni(tr);
if(!arr.length)arr=await mSearchJik(tr);
}
}
b.textContent='Buscar';
if(!arr.length){box.innerHTML='<p style="font-size:12px;color:#94a3b8;text-align:center;padding:10px">Nenhum resultado. Tente o nome em inglês/romaji.</p>';return}
box.innerHTML=arr.map(function(c,i){
var fl=mOrig(c.origin);
var meta=[mOriginLbl[fl]||fl,c.year,c.total?c.total+' caps':''].filter(Boolean).join(' · ');
return '<button type="button" data-mi="'+i+'" style="display:flex;gap:10px;width:100%;text-align:left;background:#1b1d25;border:1px solid #334155;border-radius:10px;padding:8px;margin-bottom:6px;cursor:pointer;color:#fff">'+
(c.cover?'<img src="'+esc(c.cover)+'" style="width:44px;height:62px;object-fit:cover;border-radius:6px;flex-shrink:0" onerror="this.style.display=\'none\'"/>':'')+
'<div style="flex:1;min-width:0"><div style="font-size:13px;font-weight:600;word-break:break-word">'+esc(c.titles&&c.titles[0]||'')+'</div>'+
'<div style="font-size:11px;color:#94a3b8;word-break:break-word">'+esc((c.titles||[]).slice(1,3).join(' · '))+'</div>'+
'<div style="font-size:10px;color:#64748b;margin-top:2px">'+esc(meta)+'</div></div></button>';
}).join('');
box.querySelectorAll('button[data-mi]').forEach(function(btn){
btn.onclick=function(){
var m=(typeof mangas!=='undefined'?mangas:[]).find(function(x){return x.id===id});
applyMangaCand(m,arr[+btn.dataset.mi]);
document.getElementById('mpkModal').classList.add('hidden');
renderManga();toast('Dados atualizados');
};
});
};
async function fetchMangaMeta(id,manual){
var m=(typeof mangas!=='undefined'?mangas:[]).find(function(x){return x.id===id});
if(!m||m._loading)return;
m._loading=true;
var btn=document.querySelector('[data-maction="mfetch"][data-id="'+id+'"]');
if(btn)btn.textContent='⏳';
try{
var clean=(m.alias||m.title||'').replace(/\s*\([^)]*\)\s*/g,' ').trim();
var cands=[clean];
if(typeof translatePt==='function'){
var tr=await translatePt(clean);
if(tr&&mNorm(tr)!==mNorm(clean))cands.push(tr);
}
var best=null;
for(var i=0;i<cands.length&&!best;i++){
var arr=await mSearchAni(cands[i]);
best=mPick(arr,cands[i]);
if(!best){
var jik=await mSearchJik(cands[i]);
best=mPick(jik,cands[i]);
}
}
if(best){
applyMangaCand(m,best);
if(!window.__silent)toast('Dados atualizados');
}else if(manual){
openMangaPicker(id,cands[cands.length-1]);
}
}catch(e){
if(manual)openMangaPicker(id,clean);
}finally{
delete m._loading;
saveMangas();renderManga();
if(btn)btn.textContent='🔄';
}
}
window.fetchMangaMeta=fetchMangaMeta;
window.fetchAllMangaMeta=async function(){
if(mangaUpdatingAll)return;
mangaUpdatingAll=true;
var btn=document.getElementById('updateAllBtn');
var list=(typeof mangas!=='undefined'?mangas:[]).slice();
var total=list.length,done=0,failed=0;
if(btn){btn.disabled=true;btn.textContent='⏳ 0/'+total}
window.__silent=true;
try{
for(var i=0;i<list.length;i++){
try{await fetchMangaMeta(list[i].id,false)}catch(e){failed++}
done++;
if(btn)btn.textContent='⏳ '+done+'/'+total+(failed?' ('+failed+' falhas)':'');
await new Promise(function(r){setTimeout(r,120)});
}
}finally{
window.__silent=false;
if(btn){btn.disabled=false;btn.textContent='🔄 Atualizar todos'}
renderManga();
toast(failed?'Concluído ('+failed+' falhas)':'Estante atualizada');
mangaUpdatingAll=false;
}
};
document.addEventListener('click',function(e){
var ua=document.getElementById('updateAllBtn');
var mt=document.getElementById('mangaTab');
if(ua&&e.target&&(e.target===ua||ua.contains(e.target))&&mt&&!mt.classList.contains('hidden')){
e.stopImmediatePropagation();e.preventDefault();
fetchAllMangaMeta();
}
},true);
