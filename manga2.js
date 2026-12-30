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
const gql='query($s:String){Page(perPage:6){media(search:$s,type:MANGA){id chapters status countryOfOrigin coverImage{large} genres title{romaji english native userPreferred} synonyms startDate{year}}}}';
const r=await fetch('https://graphql.anilist.co',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:gql,variables:{s:q}})});
if(!r.ok)return[];
const j=await r.json();
return((j&&j.data&&j.data.Page&&j.data.Page.media)||[]).map(function(m){
return{
cover:(m.coverImage&&m.coverImage.large)||('https://img.anili.st/media/'+m.id),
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
cover:(x.images&&x.images.jpg&&x.images.jpg.image_url)||'',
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
else if(t&&qn&&(t.indexOf(qn)!==-1||qn.indexOf(t)!==-1))sc=Math.max(sc,80);
else if(t&&qn)sc=Math.max(sc,Math.round(sim(qn,t)*60));
});
if(sc>bs){bs=sc;best=c}
});
return bs>=50?best:null;
}
async function fetchMangaMeta(id,manual){
const m=(typeof mangas!=='undefined'?mangas:[]).find(function(x){return x.id===id});
if(!m||m._loading)return;
m._loading=true;renderManga();
try{
let q=(m.alias||m.title||'').replace(/\s*\([^)]*\)\s*/g,' ').trim();
let arr=await mSearchAni(q);
if(!arr.length)arr=await mSearchJik(q);
let best=mPick(arr,q);
if(!best&&manual){
const v=prompt('Nome em inglês/romaji ou português:',m.title||'');
if(v){q=v.trim();arr=await mSearchAni(q);if(!arr.length)arr=await mSearchJik(q);best=mPick(arr,q);m.alias=q}
}
if(!best&&arr&&arr.length)best=arr[0];
if(!best)throw new Error('vazio');
if(best.cover)m.cover=best.cover;
if(best.origin)m.origin=best.origin;
if(best.total&&(!m.total||parseInt(m.total,10)===0))m.total=best.total;
if(best.pubStatus)m.pubStatus=best.pubStatus;
if(best.year)m.year=best.year;
if(best.genres&&best.genres.length&&!m.note)m.note=best.genres.slice(0,3).join(' · ');
saveMangas();if(!window.__silent)toast('Dados atualizados');
}catch(e){if(manual)toast('Não encontrado. Tente outro nome')}
finally{delete m._loading;saveMangas();renderManga()}
}
window.fetchMangaMeta=fetchMangaMeta;
window.fetchAllMangaMeta=async function(){
if(mangaUpdatingAll)return;
mangaUpdatingAll=true;
const btn=document.getElementById('updateAllBtn');
const list=(typeof mangas!=='undefined'?mangas:[]).slice();
const total=list.length;
let done=0,failed=0;
if(btn){btn.disabled=true;btn.textContent='⏳ 0/'+total}
window.__silent=true;
try{
for(let i=0;i<list.length;i++){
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
const ua=document.getElementById('updateAllBtn');
const mt=document.getElementById('mangaTab');
if(ua&&e.target&&(e.target===ua||ua.contains(e.target))&&mt&&!mt.classList.contains('hidden')){
e.stopImmediatePropagation();
e.preventDefault();
fetchAllMangaMeta();
}
},true);
document.addEventListener('click',function(e){
const el=e.target&&e.target.closest?e.target.closest('[data-maction="mfetch"]'):null;
if(!el)return;
const mt=document.getElementById('mangaTab');
if(!mt||mt.classList.contains('hidden'))return;
e.stopImmediatePropagation();
e.preventDefault();
const id=Number(el.dataset.id);
if(typeof fetchMangaMeta==='function')fetchMangaMeta(id,true);
else toast('manga2.js não carregou');
},true);
