var mangaUpdatingAll=false;
function mapOrigin(c){
if(!c)return 'JP';
c=String(c).toUpperCase();
if(c==='KR'||c==='KOREA'||c==='MANHWA')return 'KR';
if(c==='CN'||c==='CHINA'||c==='MANHUA')return 'CN';
return 'JP';
}
function mapPubStatus(s){
var m={FINISHED:'FINISHED',RELEASING:'RELEASING',NOT_YET_RELEASED:'NOT_YET_RELEASED',HIATUS:'HIATUS',CANCELLED:'CANCELLED'};
return m[String(s||'').toUpperCase()]||'';
}
async function searchMangaAniList(q){
var gql='query($s:String){Page(perPage:8){media(search:$s,type:MANGA){id chapters volumes status countryOfOrigin coverImage{large medium} genres title{romaji english native userPreferred} synonyms startDate{year}}}}';
try{
var j=await gql2(gql,{s:q});
var arr=(j&&j.data&&j.data.Page&&j.data.Page.media)||[];
return arr.map(function(m){
return{
src:'anilist',anilistId:m.id,id:m.id,
mainTitle:(m.title&&(m.title.userPreferred||m.title.romaji||m.title.english))||'',
titles:[m.title&&m.title.romaji,m.title&&m.title.english,m.title&&m.title.native,(m.synonyms||[])].flat().filter(Boolean),
cover:(m.coverImage&&(m.coverImage.large||m.coverImage.medium))||('https://img.anili.st/media/'+m.id),
origin:mapOrigin(m.countryOfOrigin),
total:m.chapters||'',
volumes:m.volumes||'',
pubStatus:mapPubStatus(m.status),
year:(m.startDate&&m.startDate.year)||'',
genres:m.genres||[]
};
});
}catch(e){return []}
}
async function searchMangaJikan(q){
try{
var r=await fetch('https://api.jikan.moe/v4/manga?q='+encodeURIComponent(q)+'&limit=8&sfw=true');
if(!r.ok)return [];
var j=await r.json();
return (j.data||[]).map(function(x){
var tp=String(x.type||'').toLowerCase();
var orig=tp.indexOf('manhwa')!==-1?'KR':tp.indexOf('manhua')!==-1?'CN':'JP';
return{
src:'jikan',malId:x.mal_id,id:x.mal_id,
mainTitle:x.title_english||x.title||'',
titles:[x.title,x.title_english,x.title_japanese].concat((x.titles||[]).map(function(t){return t.title})).filter(Boolean),
cover:(x.images&&x.images.jpg&&x.images.jpg.image_url)||'',
origin:orig,
total:x.chapters||'',
volumes:x.volumes||'',
pubStatus:mapPubStatus(x.status),
year:(x.published&&x.published.prop&&x.published.prop.from&&x.published.prop.from.year)||x.year||'',
genres:(x.genres||[]).map(function(g){return g.name})
};
});
}catch(e){return []}
}
function pickManga(list,q){
if(!list||!list.length)return null;
var qn=norm(q);var best=null,bs=0;
list.forEach(function(c){
var ts=(c.titles||[]).map(norm).filter(Boolean);
var sc=0;
ts.forEach(function(t){
if(t===qn)sc=Math.max(sc,120);
else if(t.indexOf(qn)!==-1||qn.indexOf(t)!==-1)sc=Math.max(sc,85);
else sc=Math.max(sc,Math.round(sim(qn,t)*60));
});
if(sc>bs){bs=sc;best=c}
});
return bs>=65?best:null;
}
async function applyMangaCand(m,c){
if(!m||!c)return;
if(c.cover)m.cover=c.cover;
if(c.anilistId)m.anilistId=c.anilistId;
if(c.malId)m.malId=c.malId;
if(c.origin)m.origin=c.origin;
if(c.total&&(!m.total||parseInt(m.total,10)===0))m.total=String(c.total);
if(c.pubStatus)m.pubStatus=c.pubStatus;
if(c.year)m.year=String(c.year);
if(c.genres&&c.genres.length&&!m.note)m.note=c.genres.slice(0,3).join(' · ');
if(c.mainTitle&&norm(c.mainTitle)!==norm(m.title))m.alias=c.mainTitle;
saveMangas();
}
function openMangaPicker(id,q,list){
if(window.__noPicker)return;
var m=mangas.find(function(x){return x.id===id});if(!m)return;
var modal=document.getElementById('mpkModal');
if(!modal){
modal=document.createElement('div');
modal.id='mpkModal';
modal.className='modal';
modal.innerHTML='<div class="modal-box" style="max-width:440px;max-height:86vh;overflow:auto"><div style="display:flex;justify-content:space-between;align-items:center"><h3 style="margin:0;font-size:15px">Selecionar mangá / manhwa</h3><button id="mpkClose" class="btn btn-sm btn-o" type="button">✕</button></div><p id="mpkSub" style="font-size:12px;color:#94a3b8;margin:4px 0 8px"></p><div style="display:flex;gap:6px;margin-bottom:8px"><input id="mpkInput" class="inp" type="text" placeholder="Nome em inglês/romaji/português..."/><button id="mpkGo" class="btn btn-sm" type="button">Buscar</button></div><div id="mpkRes"></div></div>';
document.body.appendChild(modal);
modal.addEventListener('click',function(e){if(e.target===modal)modal.classList.add('hidden')});
document.getElementById('mpkClose').onclick=function(){modal.classList.add('hidden')};
document.getElementById('mpkGo').onclick=function(){runMangaPk(id,document.getElementById('mpkInput').value.trim())};
document.getElementById('mpkInput').onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();runMangaPk(id,e.target.value.trim())}};
}
document.getElementById('mpkSub').textContent='Atual: '+m.title;
document.getElementById('mpkInput').value=q||m.title||'';
modal.classList.remove('hidden');
var box=document.getElementById('mpkRes');
function draw(arr){
if(!arr.length){box.innerHTML='<p style="font-size:12px;color:#94a3b8;text-align:center;padding:10px">Nenhum resultado. Tente outro nome.</p>';return}
box.innerHTML=arr.map(function(c,i){
var fl=mapOrigin(c.origin);
var meta=[mOriginLbl[fl]||fl,c.year,c.total?c.total+' caps':''].filter(Boolean).join(' · ');
return '<button type="button" data-mi="'+i+'" style="display:flex;gap:10px;width:100%;text-align:left;background:#1b1d25;border:1px solid #334155;border-radius:10px;padding:8px;margin-bottom:6px;cursor:pointer;color:#fff">'+
(c.cover?'<img src="'+esc(c.cover)+'" style="width:44px;height:62px;object-fit:cover;border-radius:6px;flex-shrink:0" onerror="this.style.display=\'none\'"/>':'')+
'<div style="flex:1;min-width:0"><div style="font-size:13px;font-weight:600;word-break:break-word">'+esc(c.mainTitle)+'</div><div style="font-size:10px;color:#64748b;margin-top:2px">'+esc(meta)+'</div></div></button>';
}).join('');
box.querySelectorAll('button[data-mi]').forEach(function(b){
b.onclick=async function(){
await applyMangaCand(m,arr[+b.dataset.mi]);
modal.classList.add('hidden');renderManga();toast('Dados atualizados');
};
});
}
window.runMangaPk=async function(id,q){
if(!q)return;
var b=document.getElementById('mpkGo');b.textContent='...';
var r1=await searchMangaAniList(q);
var arr=r1.length?r1:await searchMangaJikan(q);
b.textContent='Buscar';
draw(arr);
};
runMangaPk(id,m.alias||m.title);
}
async function fetchMangaMeta(id,manual){
var m=mangas.find(function(x){return x.id===id});
if(!m||m._loading)return;
m._loading=true;renderManga();
try{
var q=(m.alias||m.title||'').replace(/\s*\([^)]*\)\s*/g,' ').trim();
var res=await searchMangaAniList(q);
var best=pickManga(res,q);
if(!best){
var jr=await searchMangaJikan(q);
best=pickManga(jr,q);
}
if(best){await applyMangaCand(m,best);if(!window.__silent)toast('Dados atualizados')}
else if(manual)openMangaPicker(id,q,[]);
}catch(e){
if(manual)openMangaPicker(id,m.title,[]);
}finally{delete m._loading;saveMangas();renderManga()}
}
window.fetchMangaMeta=fetchMangaMeta;
window.fetchAllMangaMeta=async function(){
if(mangaUpdatingAll)return;
mangaUpdatingAll=true;
var btn=$('updateAllBtn'),list=mangas.slice(),total=list.length,done=0,failed=0;
if(btn){btn.disabled=true;btn.textContent='⏳ 0/'+total}
window.__silent=true;window.__noPicker=true;
try{
var idx=0;
async function worker(){
while(idx<list.length){
var item=list[idx++];
try{await fetchMangaMeta(item.id,false)}catch(e){failed++}
done++;
if(btn)btn.textContent='⏳ '+done+'/'+total+(failed?' ('+failed+' falhas)':'');
await new Promise(function(r){setTimeout(r,150)});
}
}
var ws=[];for(var i=0;i<2;i++)ws.push(worker());
await Promise.all(ws);
}finally{
window.__silent=false;window.__noPicker=false;
if(btn){btn.disabled=false;btn.textContent='🔄 Atualizar todos'}
renderManga();
toast(failed?'Concluído ('+failed+' falhas)':'Estante atualizada');
mangaUpdatingAll=false;
}
};
