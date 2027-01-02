const KEY='animes_lista_v3';
const RAW=`1|1|1||Black Clover
2|2|0||Chainsawman
3|3|1||Dungeon ni Deai o Motomeru no wa Machigatteiru Darou ka? (DanMachi)
4|4|1||Dororo
5|5|1||Dragon Quest
6|6|1|Menos a última temporada|Fumetsu no Anata e
7|7|1|Menos a última temporada|Fire Force
8|8|1||Golden Time
9|9|1||Gate: Jieitai Kano Chi nite, Kaku Tatakaeri
10|10|1||High School DxD
11|11|1||Kono Oto Tomare!: Sounds of Life
12|12|1||Kaiju No. 8
13|13|1||Miira no Kaikata
14|14|1||My Dress-Up Darling
15|15|1||Nanatsu no Taizai
16|16|1||Ousama ranking
17|17|1||Plunderer
18|18|1|Original Netflix|Pelo Prisma do Amor
19|19|1||Quanzi Fashi
20|20|1||Rakudai Kishi no Cavalry
21|21|1||Sousou no Frieren
22|22|1||Sword Art Online
23|23|1||Slime Taoshite 300-Nen, Shinarai Uhi ni Level Max ni nattemashita
24|24|1||Tokyo Ghoul
25|25|1||Takt. Op Destiny
26|26|1||The rising of the shield Hero
27|27|1||Tokyo Revengers
28|28|0||Vinland Saga
29|29|1||Yamada-kun
30|30|1||Your Lie in April`;
const INIT=RAW.split('\n').map(l=>{const p=l.split('|');return{id:+p[0],num:p[1],watched:p[2]==='1',note:p[3],title:p[4]}});
const $=id=>document.getElementById(id);
const pad=n=>n<10?'0'+n:''+n;
const fmtD=d=>{
if(!d)return'';
if(typeof d==='object'){
if(d.year&&d.month&&d.day)return pad(d.day)+'/'+pad(d.month)+'/'+d.year;
if(d.year&&d.month)return pad(d.month)+'/'+d.year;
if(d.year)return String(d.year);
return'';
}
const s=String(d).trim();
if(!s||s==='[object Object]'||/^\[object/i.test(s)||s==='null'||s==='undefined')return'';
const m=s.match(/^(\d{4})-(\d{2})-(\d{2})/);
if(m)return m[3]+'/'+m[2]+'/'+m[1];
const m2=s.match(/^(\d{4})-(\d{2})/);
if(m2)return m2[2]+'/'+m2[1];
return s;
};
const sanitize=a=>{if(!a||typeof a!=='object')return a;a.startDate=fmtD(a.startDate);a.endDate=fmtD(a.endDate);if(a.seasonParts&&typeof a.seasonParts!=='string')a.seasonParts='';if(a.upcoming&&typeof a.upcoming!=='string')a.upcoming='';return a};
const load=()=>{try{const s=localStorage.getItem(KEY),a=s&&JSON.parse(s);if(Array.isArray(a)&&a.length)return a.map(sanitize)}catch(e){}return INIT.map(x=>sanitize({...x}))};
const save=()=>{try{animes.forEach(sanitize);localStorage.setItem(KEY,JSON.stringify(animes))}catch(e){}};
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const grp=t=>{t=(t||'').trim();if(!t)return'#';const c=t[0].normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();return/[A-Z]/.test(c)?c:'#'};
let animes=load(),filter='all',query='',editNote=null,modalCb=null,toastT=null;
const loading={};
const toast=m=>{if(window.__silent)return;const t=$('toast');if(!t)return;$('toastMessage').textContent=m;t.classList.remove('hidden');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.add('hidden'),2500)};
const confirmM=(t,m,cb)=>{$('modalTitle').textContent=t;$('modalMessage').textContent=m;modalCb=cb;$('confirmModal').classList.remove('hidden')};
const hideM=()=>{$('confirmModal').classList.add('hidden');modalCb=null};
const FMT={TV:'📺 TV',TV_SHORT:'📺 TV Curta',MOVIE:'🎬 Filme',OVA:'💿 OVA',ONA:'🌐 ONA',SPECIAL:'✨ Especial',MUSIC:'🎵 Clipe'};
const ST={FINISHED:'Finalizado',RELEASING:'Em lançamento',NOT_YET_RELEASED:'Em breve',CANCELLED:'Cancelado',HIATUS:'Em hiato'};
const SEA={WINTER:'Inverno',SPRING:'Primavera',SUMMER:'Verão',FALL:'Outono'};
const AL={'ataque dos titas':'Attack on Titan','ataque dos titãs':'Attack on Titan','pelo prisma do amor':'Bloom Into You','quanzi fashi':'Quanzhi Fashi','quanzhi fashi':'Quanzhi Fashi'};
const metaH=a=>{const p=[];if(a.format)p.push(FMT[a.format]||a.format);const mM=a.format==='MOVIE';if(!mM&&a.seasons&&+a.seasons>0)p.push('📚 '+a.seasons+(+a.seasons===1?' temporada':' temporadas'));if(a.seasonParts)p.push('🔀 '+a.seasonParts);if(mM){if(a.duration)p.push(a.duration+' min')}else{if(a.episodes)p.push(a.episodes+' eps');else if(a.duration)p.push(a.duration+' min/ep')}const sd=fmtD(a.startDate);if(sd)p.push('📅 '+sd);else{const y=a.year||'',s=SEA[a.season]||'';if(s&&y)p.push(s+' '+y);else if(y)p.push(y)}const ed=fmtD(a.endDate);if(ed)p.push('🏁 '+ed);if(a.upcoming)p.push('⏳ '+a.upcoming);if(a.status&&ST[a.status])p.push(ST[a.status]);return p.length?'<div class="meta">'+p.map(x=>'<span class="mtag">'+esc(x)+'</span>').join('')+'</div>':''};
const cmp=(a,b)=>{const la=grp(a.title),lb=grp(b.title);if(la==='#'&&lb!=='#')return 1;if(lb==='#'&&la!=='#')return -1;if(la!==lb)return la.localeCompare(lb,'pt-BR');return a.title.localeCompare(b.title,'pt-BR',{sensitivity:'base'})};
function renumberAll(){animes.sort(cmp).forEach((a,i)=>{a.num=String(i+1)});save()}
const toggle=id=>{const a=animes.find(x=>x.id===id);if(!a)return;a.watched=!a.watched;save();render();toast(a.watched?'Assistido':'Pendente')};
const toggleFav=id=>{const a=animes.find(x=>x.id===id);if(!a)return;a.fav=!a.fav;save();render();toast(a.fav?'Favoritado':'Removido dos favoritos')};
const del=id=>{const a=animes.find(x=>x.id===id);if(!a)return;confirmM('Excluir anime','Excluir "'+a.title+'"?',()=>{animes=animes.filter(x=>x.id!==id);renumberAll();render();toast('Excluído')})};
const editO=id=>{editNote=id;render();const e=document.querySelector('input[data-edit-note="'+id+'"]');if(e){e.focus();e.select()}};
const saveO=(id,v)=>{const a=animes.find(x=>x.id===id);if(!a)return;a.note=String(v||'').trim();editNote=null;save();render();toast('Observação atualizada')};
function render(){
if(window.__batchMode)return;
const total=animes.length,w=animes.filter(a=>a.watched).length,p=total-w,pct=total?Math.round(w/total*100):0;
$('statTotal').textContent=total;$('statWatched').textContent=w;$('statPending').textContent=p;$('progressText').textContent=pct+'%';$('progressBar').style.width=pct+'%';
const box=$('animeListContainer'),empty=$('emptyState'),q=query.trim().toLowerCase();
const list=animes.filter(a=>{
if(filter==='watched'&&!a.watched)return false;
if(filter==='pending'&&a.watched)return false;
if(filter==='fav'&&!a.fav)return false;
if(filter==='finished'&&a.status!=='FINISHED')return false;
if(filter==='upcoming'&&!['RELEASING','NOT_YET_RELEASED','HIATUS'].includes(a.status))return false;
if(!q)return true;
return(a.title+' '+a.num+' '+a.note).toLowerCase().includes(q);
}).sort(cmp);
if(!list.length){box.innerHTML='';empty.classList.remove('hidden');return}
empty.classList.add('hidden');
const g={};list.forEach(a=>{const l=grp(a.title);(g[l]=g[l]||[]).push(a)});
let html='';
Object.keys(g).sort((a,b)=>a==='#'?1:b==='#'?-1:a.localeCompare(b,'pt-BR')).forEach(l=>{
html+='<div class="grp-head"><span class="grp-l">'+esc(l)+'</span><span class="grp-c">'+g[l].length+' animes</span></div><ul class="list">';
g[l].forEach(a=>{
const num='<span class="pill" style="cursor:default">#'+esc(a.num)+'</span>';
const note=editNote===a.id?'<input class="inp" style="flex:1;padding:3px 6px;font-size:12px" data-edit-note="'+a.id+'" value="'+esc(a.note)+'"/>':(a.note?'<button type="button" class="note" data-action="edit-note" data-id="'+a.id+'">'+esc(a.note)+'</button>':'<button type="button" class="note empty" data-action="edit-note" data-id="'+a.id+'">+ obs</button>');
const icon=loading[a.id]?'⏳':(a.startDate||a.seasons||a.format?'🔄':'🔍');
const star='<button type="button" class="icon-btn star'+(a.fav?' on':'')+'" data-action="fav" data-id="'+a.id+'" title="Favorito">'+(a.fav?'★':'☆')+'</button>';
html+='<li class="item"><button type="button" class="chk '+(a.watched?'on':'')+'" data-action="toggle" data-id="'+a.id+'">'+(a.watched?'✓':'')+'</button><div class="body"><span class="title '+(a.watched?'on':'')+'">'+esc(a.title)+'</span><div class="tags">'+num+note+'</div>'+metaH(a)+'</div><div class="acts">'+star+'<button type="button" class="icon-btn" data-action="fetch-meta" data-id="'+a.id+'" title="Buscar dados">'+icon+'</button><button type="button" class="icon-btn" data-action="delete" data-id="'+a.id+'" title="Excluir">🗑</button></div></li>';
});
html+='</ul>';
});
box.innerHTML=html;
}
const updF=()=>document.querySelectorAll('.fbtn').forEach(b=>b.classList.toggle('on',b.dataset.filter===filter));
$('toggleFormBtn').onclick=()=>{const w=$('addFormWrapper');w.classList.toggle('hidden');if(!w.classList.contains('hidden'))$('animeTitle').focus()};
const closeForm=()=>{$('addAnimeForm').reset();$('addFormWrapper').classList.add('hidden')};
$('cancelFormBtn').onclick=closeForm;
$('addAnimeForm').onsubmit=e=>{
e.preventDefault();const t=$('animeTitle').value.trim();if(!t)return;
const id=Date.now();
animes.push({id,num:'',title:t,watched:$('animeWatched').checked,note:$('animeNote').value.trim(),fav:false});
renumberAll();closeForm();render();toast('Anime adicionado');
if(typeof fetchMeta==='function')fetchMeta(id,true);
};
document.querySelectorAll('.fbtn').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;updF();render()});
$('searchInput').oninput=e=>{query=e.target.value;render()};
$('animeListContainer').onclick=e=>{
const el=e.target.closest('[data-action]');if(!el)return;
const id=+el.dataset.id,act=el.dataset.action;
if(act==='toggle')toggle(id);else if(act==='fav')toggleFav(id);else if(act==='delete')del(id);else if(act==='edit-note')editO(id);else if(act==='fetch-meta'&&typeof fetchMeta==='function')fetchMeta(id,true);
};
$('animeListContainer').onkeydown=e=>{const t=e.target;if(t.matches('input[data-edit-note]')){if(e.key==='Enter')saveO(+t.dataset.editNote,t.value);else if(e.key==='Escape'){editNote=null;render()}}};
$('animeListContainer').onfocusout=e=>{const t=e.target;if(t.matches('input[data-edit-note]'))saveO(+t.dataset.editNote,t.value)};
$('renumberBtn').onclick=()=>confirmM('Renumerar','Reorganizar e numerar de 1..N?',()=>{renumberAll();render();toast('Renumerado')});
$('restoreBtn').onclick=()=>confirmM('Restaurar','Restaurar os 30 animes originais?',()=>{animes=INIT.map(x=>({...x,fav:false}));renumberAll();render();toast('Restaurado')});
$('modalCancelBtn').onclick=hideM;
$('modalConfirmBtn').onclick=()=>{const cb=modalCb;hideM();if(typeof cb==='function')cb()};
renumberAll();updF();render();
