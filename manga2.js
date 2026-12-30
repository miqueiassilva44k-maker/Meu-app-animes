var mangaUpdatingAll=false;
var MALIAS={
'era sobre-humana':'Superhuman Era','era sobre humana':'Superhuman Era','superhuman era':'Superhuman Era',
'o inicio depois do fim':'The Beginning After the End','o início depois do fim':'The Beginning After the End',
'comeco depois do fim':'The Beginning After the End',
'pico marcial':'Martial Peak','pico marcial manhua':'Martial Peak',
'somente eu subo de nivel':'Solo Leveling','solo leveling':'Solo Leveling',
'leituras oniscientes':"Omniscient Reader's Viewpoint",'leitor onisciente':"Omniscient Reader's Viewpoint",
'historias de demonios e deuses':'Tales of Demons and Gods','tales of demons and gods':'Tales of Demons and Gods',
'berserk':'Berserk','one piece':'One Piece','vagabond':'Vagabond'
};
function mOrig(c){
c=String(c||'').toUpperCase();
if(c==='KR'||c==='KOREA'||c==='MANHWA'||c==='KO')return'KR';
if(c==='CN'||c==='CHINA'||c==='MANHUA'||c==='ZH')return'CN';
return'JP';
}
function mNorm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()}
async function mFetch(url,opts,ms){
var c=new AbortController(),to=setTimeout(function(){c.abort()},ms||5000);
try{var o=Object.assign({signal:c.signal},opts||{});return await fetch(url,o)}finally{clearTimeout(to)}
}
function mMapPub(s){
s=String(s||'').toUpperCase();
if(s==='FINISHED'||s==='COMPLETED')return'FINISHED';
if(s==='RELEASING'||s==='ONGOING'||s==='CURRENTLY AIRING')return'RELEASING';
if(s==='HIATUS')return'HIATUS';
if(s==='NOT_YET_RELEASED'||s==='UPCOMING')return'NOT_YET_RELEASED';
if(s==='CANCELLED')return'CANCELLED';
return'';
}
async function mSearchAni(q){
try{
var gql='query($s:String){Page(perPage:6){media(search:$s,type:MANGA){id chapters volumes status countryOfOrigin coverImage{large medium} genres title{romaji english native userPreferred} synonyms startDate{year}}}}';
var r=await mFetch('https://graphql.anilist.co',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:gql,variables:{s:q}})},5000);
if(!r.ok)return[];
var j=await r.json();
return ((j&&j.data&&j.data.Page&&j.data.Page.media)||[]).map(function(m){
return{
src:'ani',
cover:(m.coverImage&&(m.coverImage.large||m.coverImage.medium))||('https://img.anili.st/media/'+m.id),
origin:mOrig(m.countryOfOrigin),
total:m.chapters?String(m.chapters):'',
pubStatus:mMapPub(m.status),
year:m.startDate&&m.startDate.year?String(m.startDate.year):'',
genres:m.genres||[],
titles:[m.title&&m.title.romaji,m.title&&m.title.english,m.title&&m.title.native,m.title&&m.title.userPreferred].concat(m.synonyms||[]).filter(Boolean)
};
});
}catch(e){return[]}
}
async function mSearchJik(q){
try{
var r=await mFetch('https://api.jikan.moe/v4/manga?q='+encodeURIComponent(q)+'&limit=6&sfw=true',{},5000);
if(!r.ok)return[];
var j=await r.json();
return (j.data||[]).map(function(x){
var t=String(x.type||'').toLowerCase();
return{
src:'jik',
cover:(x.images&&x.images.jpg&&(x.images.jpg.large_image_url||x.images.jpg.image_url))||'',
origin:t.indexOf('manhwa')!==-1?'KR':t.indexOf('manhua')!==-1?'CN':'JP',
total:x.chapters?String(x.chapters):'',
pubStatus:mMapPub(x.status),
year:(x.published&&x.published.prop&&x.published.prop.from&&x.published.prop.from.year)?String(x.published.prop.from.year):'',
genres:(x.genres||[]).map(function(g){return g.name}),
titles:[x.title,x.title_english,x.title_japanese].concat((x.titles||[]).map(function(t){return t.title})).filter(Boolean)
};
});
}catch(e){return[]}
}
async function mSearchDex(q){
try{
var r=await mFetch('https://api.mangadex.org/manga?title='+encodeURIComponent(q)+'&limit=5&includes[]=cover_art&contentRating[]=safe&contentRating[]=suggestive',{},5000);
if(!r.ok)return[];
var j=await r.json();
return (j.data||[]).map(function(x){
var a=x.attributes||{};
var titles=Object.values(a.title||{}).concat((a.altTitles||[]).map(function(o){return Object.values(o)[0]})).filter(Boolean);
var cover='';
(x.relationships||[]).forEach(function(rel){
if(rel.type==='cover_art'&&rel.attributes&&rel.attributes.fileName)
cover='https://uploads.mangadex.org/covers/'+x.id+'/'+rel.attributes.fileName+'.256.jpg';
});
var lang=String(a.originalLanguage||'').toLowerCase();
var orig=lang==='ko'?'KR':(lang==='zh'||lang==='zh-hk')?'CN':'JP';
var st=String(a.status||'').toLowerCase();
var pub=st==='ongoing'?'RELEASING':st==='completed'?'FINISHED':st==='hiatus'?'HIATUS':st==='cancelled'?'CANCELLED':'';
var lc=a.lastChapter?String(a.lastChapter).trim():'';
var num=lc.replace(/[^0-9.]/g,'');
return{
src:'dex',cover:cover,origin:orig,total:num||'',pubStatus:pub,
year:a.year?String(a.year):'',
genres:(a.tags||[]).map(function(t){return(t.attributes&&t.attributes.name&&t.attributes.name.en)||''}).filter(Boolean).slice(0,5),
titles:titles
};
});
}catch(e){return[]}
}
async function mSearchAll(q){
var r=await Promise.all([mSearchAni(q),mSearchJik(q),mSearchDex(q)]);
return r[0].concat(r[1]).concat(r[2]);
}
function mPick(arr,q){
var qn=mNorm(q),best=null,bs=0;
(arr||[]).forEach(function(c){
var sc=0;
(c.titles||[]).map(mNorm).forEach(function(t){
if(!t)return;
if(t===qn)sc=Math.max(sc,120);
else if(t.indexOf(qn)!==-1||qn.indexOf(t)!==-1)sc=Math.max(sc,85);
else sc=Math.max(sc,Math.round(sim(qn,t)*55));
});
if(c.src==='ani')sc+=3;
if(c.src==='dex'&&c.total)sc+=2;
if(sc>bs){bs=sc;best=c}
});
return bs>=50?best:null;
}
async function mTranslate(q){
try{
if(typeof translatePt==='function'){
var tr=await translatePt(q);
if(tr)return tr;
}
}catch(e){}
try{
var r=await mFetch('https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=en&dt=t&q='+encodeURIComponent(q),{},4000);
if(r.ok){
var j=await r.json();
return (j&&j[0]||[]).map(function(x){return x&&x[0]||''}).join('').trim();
}
}catch(e){}
return'';
}
function mApply(m,c){
if(!m||!c)return;
if(c.cover)m.cover=c.cover;
if(c.origin)m.origin=c.origin;
if(c.pubStatus)m.pubStatus=c.pubStatus;
if(c.total&&parseInt(c.total,10)>0)m.total=String(c.total);
if(c.year)m.year=c.year;
if(c.genres&&c.genres.length&&!m.note)m.note=c.genres.slice(0,3).join(' · ');
saveMangas();
}
function openMangaPicker(id,q){
var m=mangas.find(function(x){return x.id===id});if(!m)return;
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
var box=document.getElementById('mpkRes'),b=document.getElementById('mpkGo');
b.textContent='...';box.innerHTML='<p style="font-size:12px;color:#94a3b8;text-align:center;padding:10px">Buscando...</p>';
var arr=await mSearchAll(q);
if(!arr.length){
var tr=await mTranslate(q);
if(tr&&mNorm(tr)!==mNorm(q))arr=await mSearchAll(tr);
}
b.textContent='Buscar';
if(!arr.length){box.innerHTML='<p style="font-size:12px;color:#94a3b8;text-align:center;padding:10px">Nenhum resultado. Tente o nome em inglês/romaji.</p>';return}
box.innerHTML=arr.map(function(c,i){
var fl=mOrig(c.origin);
var meta=[mOriginLbl[fl]||fl,c.year,c.total?c.total+' caps':'',mPubLbl[c.pubStatus]||''].filter(Boolean).join(' · ');
return '<button type="button" data-mi="'+i+'" style="display:flex;gap:10px;width:100%;text-align:left;background:#1b1d25;border:1px solid #334155;border-radius:10px;padding:8px;margin-bottom:6px;cursor:pointer;color:#fff">'+
(c.cover?'<img src="'+esc(c.cover)+'" style="width:44px;height:62px;object-fit:cover;border-radius:6px;flex-shrink:0" onerror="this.style.display=\'none\'"/>':'')+
'<div style="flex:1;min-width:0"><div style="font-size:13px;font-weight:600;word-break:break-word">'+esc(c.titles&&c.titles[0]||'')+'</div>'+
'<div style="font-size:11px;color:#94a3b8;word-break:break-word">'+esc((c.titles||[]).slice(1,3).join(' · '))+'</div>'+
'<div style="font-size:10px;color:#64748b;margin-top:2px">'+esc(meta)+'</div></div></button>';
}).join('');
box.querySelectorAll('button[data-mi]').forEach(function(btn){
btn.onclick=function(){
var m=mangas.find(function(x){return x.id===id});
var chosen=arr[+btn.dataset.mi];
mApply(m,chosen);
if(chosen.titles&&chosen.titles[0]&&mNorm(chosen.titles[0])!==mNorm(m.title))m.alias=chosen.titles[0];
saveMangas();
document.getElementById('mpkModal').classList.add('hidden');
renderManga();toast('Dados atualizados');
};
});
};
async function fetchMangaMeta(id,manual){
var m=mangas.find(function(x){return x.id===id});if(!m||m._loading)return;
m._loading=true;
var btn=document.querySelector('[data-maction="mfetch"][data-id="'+id+'"]');
if(btn)btn.textContent='⏳';
try{
var clean=(m.alias||m.title||'').replace(/\s*\([^)]*\)\s*/g,' ').replace(/\s+/g,' ').trim();
var cands=[];
function add(q){if(q&&q.trim()){var k=mNorm(q);if(!cands.some(function(c){return mNorm(c)===k}))cands.push(q.trim())}}
add(m.alias);
add(MALIAS[mNorm(clean)]);
add(MALIAS[mNorm(m.title)]);
add(clean);
var tr=await mTranslate(clean);
if(tr&&mNorm(tr)!==mNorm(clean)){add(tr);add(MALIAS[mNorm(tr)])}
var best=null,usedQ=clean;
for(var i=0;i<cands.length&&!best;i++){
usedQ=cands[i];
var arr=await mSearchAll(usedQ);
best=mPick(arr,usedQ);
if(!best&&arr.length===1&&cands.length>1)best=arr[0];
}
if(best){
mApply(m,best);
if(best.titles&&best.titles[0]&&mNorm(best.titles[0])!==mNorm(m.title))m.alias=best.titles[0];
if(!window.__silent)toast('Dados atualizados');
}else if(manual){
openMangaPicker(id,MALIAS[mNorm(clean)]||tr||clean);
}else if(!window.__silent){
toast('Não encontrado: '+m.title);
}
}catch(e){
if(manual)openMangaPicker(id,m.alias||m.title);
}finally{
delete m._loading;saveMangas();renderManga();
if(btn)btn.textContent='🔄';
}
}
window.fetchMangaMeta=fetchMangaMeta;
window.fetchAllMangaMeta=async function(){
if(mangaUpdatingAll)return;
mangaUpdatingAll=true;
var btn=document.getElementById('updateAllBtn');
var list=mangas.slice(),total=list.length,done=0,failed=0;
if(btn){btn.disabled=true;btn.textContent='⏳ 0/'+total}
window.__silent=true;
try{
for(var i=0;i<list.length;i++){
try{await fetchMangaMeta(list[i].id,false)}catch(e){failed++}
done++;
if(btn)btn.textContent='⏳ '+done+'/'+total+(failed?' ('+failed+' falhas)':'');
await new Promise(function(r){setTimeout(r,100)});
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
e.stopImmediatePropagation();e.preventDefault();fetchAllMangaMeta();
}
},true);
