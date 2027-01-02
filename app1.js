const KEY='animes_lista_v3';
const RAW='';
const KEY='animes_lista_v3';
const INI=[];
const $=id=>document.getElementById(id);
const pad=n=>n<10?'0'+n:''+n;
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
