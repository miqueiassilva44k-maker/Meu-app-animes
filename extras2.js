var mangaUpdatingAll=false;
var MALIAS={'era sobre-humana':'Superhuman Era','era sobre humana':'Superhuman Era','superhuman era':'Superhuman Era','o inicio depois do fim':'The Beginning After the End','o início depois do fim':'The Beginning After the End','pico marcial':'Martial Peak','somente eu subo de nivel':'Solo Leveling','leituras oniscientes':"Omniscient Reader's Viewpoint",'historias de demonios e deuses':'Tales of Demons and Gods'};
var KNOWN_TOTALS={'superhuman era':267,'choinui sidae':267,'the beginning after the end':259,'o inicio depois do fim':259,'solo leveling':270,'martial peak':3800};
function mOrig(c){c=String(c||'').toUpperCase();if(c==='KR'||c==='KOREA'||c==='MANHWA'||c==='KO')return'KR';if(c==='CN'||c==='CHINA'||c==='MANHUA'||c==='ZH')return'CN';return'JP'}
function mNorm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()}
function padM(n){return n<10?'0'+n:''+n}
function fmtDM(d){
if(!d)return'';
if(typeof d==='string')return d;
if(d.year&&d.month&&d.day)return padM(d.day)+'/'+padM(d.month)+'/'+d.year;
if(d.year&&d.month)return padM(d.month)+'/'+d.year;
return d.year?String(d.year):'';
}
async function mFetch(url,opts,ms){
var c=new AbortController(),to=setTimeout(function(){try{c.abort()}catch(e){}},ms||5000);
try{return await fetch(url,Object.assign({signal:c.signal},opts||{}))}catch(e){return null}finally{clearTimeout(to)}
}
function mMapPub(s){
s=String(s||'').toUpperCase();
if(s==='FINISHED'||s==='COMPLETED')return'FINISHED';
if(s==='RELEASING'||s==='ONGOING'||s==='CURRENTLY AIRING'||s==='CURRENT')return'RELEASING';
if(s==='HIATUS')return'HIATUS';
if(s==='NOT_YET_RELEASED'||s==='UPCOMING'||s==='UNRELEASED')return'NOT_YET_RELEASED';
if(s==='CANCELLED')return'CANCELLED';
return'';
}
async function mSearchAni(q){
var r=await mFetch('https://graphql.anilist.co',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:'query($s:String){Page(perPage:6){media(search:$s,type:MANGA){id chapters volumes status countryOfOrigin endDate{year month day} coverImage{large medium} genres title{romaji english native userPreferred} synonyms startDate{year}}}}',variables:{s:q}})},5000);
if(!r||!r.ok)return[];
var j=await r.json();
return ((j&&j.data&&j.data.Page&&j.data.Page.media)||[]).map(function(m){
return{src:'ani',cover:(m.coverImage&&(m.coverImage.large||m.coverImage.medium))||('https://img.anili.st/media/'+m.id),origin:mOrig(m.countryOfOrigin),total:m.chapters?String(m.chapters):'',pubStatus:mMapPub(m.status),pubEnd:fmtDM(m.endDate),year:m.startDate&&m.startDate.year?String(m.startDate.year):'',genres:m.genres||[],titles:[m.title&&m.title.romaji,m.title&&m.title.english,m.title&&m.title.native,m.title&&m.title.userPreferred].concat(m.synonyms||[]).filter(Boolean)};
});
}
async function mSearchJik(q){
var r=await mFetch('https://api.jikan.moe/v4/manga?q='+encodeURIComponent(q)+'&limit=6&sfw=true',{},5000);
if(!r||!r.ok)return[];
var j=await r.json();
return (j.data||[]).map(function(x){
var t=String(x.type||'').toLowerCase();
return{src:'jik',cover:(x.images&&x.images.jpg&&(x.images.jpg.large_image_url||x.images.jpg.image_url))||'',origin:t.indexOf('manhwa')!==-1?'KR':t.indexOf('manhua')!==-1?'CN':'JP',total:x.chapters?String(x.chapters):'',pubStatus:mMapPub(x.status),pubEnd:fmtDM(x.published&&x.published.prop&&x.published.prop.to),year:(x.published&&x.published.prop&&x.published.prop.from&&x.published.prop.from.year)?String(x.published.prop.from.year):'',genres:(x.genres||[]).map(function(g){return g.name}),titles:[x.title,x.title_english,x.title_japanese].concat((x.titles||[]).map(function(t){return t.title})).filter(Boolean)};
});
}
async function mSearchDex(q){
var r=await mFetch('https://api.mangadex.org/manga?title='+encodeURIComponent(q)+'&limit=5&includes[]=cover_art&contentRating[]=safe&contentRating[]=suggestive&contentRating[]=erotica',{},5000);
if(!r||!r.ok)return[];
var j=await r.json();
return (j.data||[]).map(function(x){
var a=x.attributes||{};
var titles=Object.values(a.title||{}).concat((a.altTitles||[]).map(function(o){return Object.values(o)[0]})).filter(Boolean);
var cover='';
(x.relationships||[]).forEach(function(rel){if(rel.type==='cover_art'&&rel.attributes&&rel.attributes.fileName)cover='https://uploads.mangadex.org/covers/'+x.id+'/'+rel.attributes.fileName+'.256.jpg'});
var lang=String(a.originalLanguage||'').toLowerCase();
var orig=lang==='ko'?'KR':(lang==='zh'||lang==='zh-hk')?'CN':'JP';
var st=String(a.status||'').toLowerCase();
var pub=st==='ongoing'?'RELEASING':st==='completed'?'FINISHED':st==='hiatus'?'HIATUS':st==='cancelled'?'CANCELLED':'';
var lc=a.lastChapter?String(a.lastChapter).trim():'',num=0;
if(lc){var parsed=parseFloat(lc.replace(',','.'));if(!isNaN(parsed))num=Math.floor(parsed)}
return{src:'dex',dexId:x.id,cover:cover,origin:orig,total:num>0?String(num):'',pubStatus:pub,pubEnd:'',year:a.year?String(a.year):'',genres:(a.tags||[]).map(function(t){return(t.attributes&&t.attributes.name&&t.attributes.name.en)||''}).filter(Boolean).slice(0,5),titles:titles};
});
}
async function mSearchKitsu(q){
var r=await mFetch('https://kitsu.io/api/edge/manga?filter[text]='+encodeURIComponent(q)+'&page[limit]=5',{headers:{'Accept':'application/vnd.api+json'}},5000);
if(!r||!r.ok)return[];
var j=await r.json();
return (j.data||[]).map(function(x){
var a=x.attributes||{},t=a.titles||{};
var sub=String(a.subtype||'').toLowerCase();
var orig=sub.indexOf('manhwa')!==-1?'KR':sub.indexOf('manhua')!==-1?'CN':'JP';
var st=String(a.status||'').toLowerCase();
var pub=st==='finished'?'FINISHED':(st==='current'||st==='ongoing')?'RELEASING':st==='hiatus'?'HIATUS':(st==='unreleased'||st==='upcoming')?'NOT_YET_RELEASED':'';
var cc=a.chapterCount?parseInt(a.chapterCount,10)||0:0;
return{src:'kitsu',cover:(a.posterImage&&(a.posterImage.large||a.posterImage.medium))||'',origin:orig,total:cc>0?String(cc):'',pubStatus:pub,pubEnd:a.endDate?String(a.endDate).slice(0,10):'',year:a.startDate?String(a.startDate).slice(0,4):'',genres:[],isNovel:sub==='novel',titles:[a.canonicalTitle,t.en,t.en_jp,t.ja_jp].concat(a.abbreviatedTitles||[]).filter(Boolean)};
});
}
async function mDexLatest(id){
var j=await mFetch('https://api.mangadex.org/manga/'+id+'/feed?limit=40&order[chapter]=desc&contentRating[]=safe&contentRating[]=suggestive&contentRating[]=erotica',{},4500);
if(!j||!j.ok)return 0;
var d=await j.json(),max=0;
(d.data||[]).forEach(function(ch){
var a=ch.attributes||{};if(!a.chapter)return;
var num=parseFloat(String(a.chapter).replace(',','.'));
if(!isNaN(num)&&num>max)max=Math.floor(num);
});
return max;
}
async function mSearchAll(q){
var r=await Promise.allSettled([mSearchAni(q),mSearchJik(q),mSearchDex(q),mSearchKitsu(q)]);
var out=[];
r.forEach(function(x){if(x.status==='fulfilled'&&Array.isArray(x.value))out=out.concat(x.value)});
return out;
}
async function mTranslate(q){
try{if(typeof translatePt==='function'){var tr=await translatePt(q);if(tr)return tr}}catch(e){}
var r=await mFetch('https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=en&dt=t&q='+encodeURIComponent(q),{},4000);
if(r&&r.ok){var j=await r.json();return (j&&j[0]||[]).map(function(x){return x&&x[0]||''}).join('').trim()}
return'';
}
function mAnalyze(arr,q,minRead){
var qn=mNorm(q),best=null,bs=0,maxTotal=0,dexId=null,dexScore=0;
(arr||[]).forEach(function(c){
var sc=0;
(c.titles||[]).map(mNorm).forEach(function(t){
if(!t)return;
if(t===qn)sc=Math.max(sc,120);else if(t.indexOf(qn)!==-1||qn.indexOf(t)!==-1)sc=Math.max(sc,85);else sc=Math.max(sc,Math.round(sim(qn,t)*55));
});
if(c.src==='ani')sc+=3;if(c.src==='dex')sc+=2;if(c.src==='kitsu')sc+=2;if(c.isNovel)sc-=20;
var num=0;if(c.total)num=parseInt(String(c.total).replace(/[^0-9]/g,''),10)||0;
if(sc>=45){
if(num>maxTotal&&num>=(minRead||0))maxTotal=num;
if(c.src==='dex'&&c.dexId&&sc>dexScore){dexScore=sc;dexId=c.dexId}
}
if(sc>bs){bs=sc;best=c}
});
return{best:bs>=50?best:null,maxTotal:maxTotal,dexId:dexId};
}
function mApply(m,c,maxTotal){
if(!m)return;
if(c){
if(c.cover)m.cover=c.cover;
if(c.origin)m.origin=c.origin;
if(c.pubStatus)m.pubStatus=c.pubStatus;
if(c.pubEnd)m.pubEnd=c.pubEnd;
if(c.year)m.year=c.year;
if(c.genres&&c.genres.length&&!m.note)m.note=c.genres.slice(0,3).join(' · ');
}
var r=parseInt(m.read,10)||0,cand=0;
if(maxTotal&&maxTotal>0)cand=maxTotal;else if(c&&c.total&&parseInt(c.total,10)>0)cand=parseInt(c.total,10);
var kt=KNOWN_TOTALS[mNorm(m.title)]||KNOWN_TOTALS[mNorm(m.alias)];
if(kt&&kt>cand)cand=kt;
if(cand>0&&cand>=r+5)m.total=String(Math.max(cand,r));else if(cand>0&&!m.total)m.total=String(Math.max(cand,r));
saveMangas();
}
async function fetchMangaMeta(id,manual){
var m=mangas.find(function(x){return x.id===id});if(!m)return;
if(m._loading&&Date.now()-(m._loadingAt||0)<12000)return;
m._loading=true;m._loadingAt=Date.now();
var btn=document.querySelector('[data-maction="mfetch"][data-id="'+id+'"]');if(btn)btn.textContent='⏳';
try{
var clean=(m.title||'').replace(/\s*\([^)]*\)\s*/g,' ').replace(/\s+/g,' ').trim();
var r0=parseInt(m.read,10)||0,cands=[];
function add(q){if(q&&q.trim()){var k=mNorm(q);if(!cands.some(function(c){return mNorm(c)===k}))cands.push(q.trim())}}
add(clean);add(MALIAS[mNorm(clean)]);add(m.alias);add(MALIAS[mNorm(m.alias)]);
var tr=await mTranslate(clean);
if(tr&&mNorm(tr)!==mNorm(clean)){add(tr);add(MALIAS[mNorm(tr)])}
var bestM=null,maxTotal=0,tried={};
var kt=KNOWN_TOTALS[mNorm(clean)]||KNOWN_TOTALS[mNorm(m.title)]||KNOWN_TOTALS[mNorm(m.alias)];
if(kt&&kt>maxTotal)maxTotal=kt;
for(var i=0;i<cands.length;i++){
var q=cands[i],arr=await mSearchAll(q),res=mAnalyze(arr,q,r0+5);
if(res.best&&!bestM)bestM=res.best;
if(res.maxTotal>maxTotal)maxTotal=res.maxTotal;
if(res.dexId&&!tried[res.dexId]&&maxTotal<r0+5){tried[res.dexId]=1;var dn=await mDexLatest(res.dexId);if(dn>maxTotal)maxTotal=dn}
}
if(kt&&kt>maxTotal)maxTotal=kt;
if(bestM){
mApply(m,bestM,maxTotal);
if(bestM.titles&&bestM.titles[0]&&mNorm(bestM.titles[0])!==mNorm(m.title)&&!m.alias)m.alias=bestM.titles[0];
if(!window.__silent)toast(maxTotal>0?('Dados atualizados ('+maxTotal+' caps)'):'Dados atualizados');
}else if(kt){
m.total=String(Math.max(kt,r0));saveMangas();
if(!window.__silent)toast('Total atualizado ('+kt+' caps)');
}else if(manual&&typeof openMangaPicker==='function'){openMangaPicker(id,cands[0]||clean)}
else if(!window.__silent){toast('Não encontrado: '+m.title)}
}catch(e){if(manual&&typeof openMangaPicker==='function')openMangaPicker(id,m.alias||m.title)}
finally{delete m._loading;saveMangas();renderManga();if(btn)btn.textContent='🔄'}
}
window.fetchMangaMeta=fetchMangaMeta;
window.fetchAllMangaMeta=async function(){
if(mangaUpdatingAll)return;mangaUpdatingAll=true;
var btn=document.getElementById('updateAllBtn'),list=mangas.slice(),total=list.length,done=0,failed=0;
if(btn){btn.disabled=true;btn.textContent='⏳ 0/'+total}
window.__silent=true;
try{
for(var i=0;i<list.length;i++){
try{await fetchMangaMeta(list[i].id,false)}catch(e){failed++}
done++;if(btn)btn.textContent='⏳ '+done+'/'+total+(failed?' ('+failed+' falhas)':'');
await new Promise(function(r){setTimeout(r,150)});
}
}finally{window.__silent=false;if(btn){btn.disabled=false;btn.textContent='🔄 Atualizar todos'}renderManga();toast(failed?'Concluído ('+failed+' falhas)':'Estante atualizada');mangaUpdatingAll=false}
};
function openMangaPicker(id,q){
var m=mangas.find(function(x){return x.id===id});if(!m)return;
var modal=document.getElementById('mpkModal');
if(!modal){
modal=document.createElement('div');modal.id='mpkModal';modal.className='modal';
modal.innerHTML='<div class="modal-box" style="max-width:440px;max-height:86vh;overflow:auto"><div style="display:flex;justify-content:space-between;align-items:center"><h3 style="margin:0;font-size:15px">Selecionar mangá / manhwa</h3><button id="mpkClose" class="btn btn-sm btn-o" type="button">✕</button></div><p id="mpkSub" style="font-size:12px;color:#94a3b8;margin:4px 0 8px"></p><div style="display:flex;gap:6px;margin-bottom:8px"><input id="mpkInput" class="inp" type="text" placeholder="Nome em inglês/romaji..."/><button id="mpkGo" class="btn btn-sm" type="button">Buscar</button></div><div id="mpkRes"></div></div>';
document.body.appendChild(modal);
modal.addEventListener('click',function(e){if(e.target===modal)modal.classList.add('hidden')});
document.getElementById('mpkClose').onclick=function(){modal.classList.add('hidden')};
document.getElementById('mpkGo').onclick=function(){runMangaPk(id,document.getElementById('mpkInput').value.trim())};
document.getElementById('mpkInput').onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();runMangaPk(id,e.target.value.trim())}};
}
document.getElementById('mpkSub').textContent='Atual: '+m.title;
document.getElementById('mpkInput').value=q||m.alias||m.title||'';
modal.classList.remove('hidden');
runMangaPk(id,q||m.alias||m.title);
}
window.openMangaPicker=openMangaPicker;
window.runMangaPk=async function(id,q){
if(!q)return;
var box=document.getElementById('mpkRes'),b=document.getElementById('mpkGo');
b.textContent='...';box.innerHTML='<p style="font-size:12px;color:#94a3b8;text-align:center;padding:10px">Buscando...</p>';
var arr=await mSearchAll(q);
if(!arr.length){var tr=await mTranslate(q);if(tr&&mNorm(tr)!==mNorm(q))arr=await mSearchAll(tr)}
b.textContent='Buscar';
if(!arr.length){box.innerHTML='<p style="font-size:12px;color:#94a3b8;text-align:center;padding:10px">Nenhum resultado.</p>';return}
box.innerHTML=arr.map(function(c,i){
var fl=mOrig(c.origin),meta=[mOriginLbl[fl]||fl,c.year,c.total?c.total+' caps':'',mPubLbl[c.pubStatus]||'',c.pubEnd||''].filter(Boolean).join(' · ');
return '<button type="button" data-mi="'+i+'" style="display:flex;gap:10px;width:100%;text-align:left;background:#1b1d25;border:1px solid #334155;border-radius:10px;padding:8px;margin-bottom:6px;cursor:pointer;color:#fff">'+(c.cover?'<img src="'+esc(c.cover)+'" style="width:44px;height:62px;object-fit:cover;border-radius:6px;flex-shrink:0" onerror="this.style.display=\'none\'"/>':'')+'<div style="flex:1;min-width:0"><div style="font-size:13px;font-weight:600;word-break:break-word">'+esc(c.titles&&c.titles[0]||'')+'</div><div style="font-size:11px;color:#94a3b8">'+esc((c.titles||[]).slice(1,3).join(' · '))+'</div><div style="font-size:10px;color:#64748b;margin-top:2px">'+esc(meta)+'</div></div></button>';
}).join('');
box.querySelectorAll('button[data-mi]').forEach(function(btn){
btn.onclick=function(){
var m=mangas.find(function(x){return x.id===id}),chosen=arr[+btn.dataset.mi];
var mt=parseInt(String(chosen.total||'').replace(/[^0-9]/g,''),10)||0;
mApply(m,chosen,mt);
if(chosen.titles&&chosen.titles[0]&&mNorm(chosen.titles[0])!==mNorm(m.title)&&!m.alias)m.alias=chosen.titles[0];
saveMangas();document.getElementById('mpkModal').classList.add('hidden');renderManga();toast('Dados atualizados');
};
});
};
document.addEventListener('click',function(e){
var ua=document.getElementById('updateAllBtn'),mt=document.getElementById('mangaTab');
if(ua&&e.target&&(e.target===ua||ua.contains(e.target))&&mt&&!mt.classList.contains('hidden')){
e.stopImmediatePropagation();e.preventDefault();fetchAllMangaMeta();
}
},true);
