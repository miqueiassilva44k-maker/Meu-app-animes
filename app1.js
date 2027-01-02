const KEY='animes_lista_v3';
const INI=[];
const $=id=>document.getElementById(id);
const pad=n=>n<10?'0'+n:''+n;
const fmtD=d=>{if(!d)return'';if(typeof d==='object'){if(d.year&&d.month&&d.day)return pad(d.day)+'/'+pad(d.month)+'/'+d.year;if(d.year&&d.month)return pad(d.month)+'/'+d.year;if(d.year)return String(d.year);return''}const s=String(d).trim();if(!s||s==='[object Object]'||/^\[object/i.test(s)||s==='null'||s==='undefined')return'';const m=s.match(/^(\d{4})-(\d{2})-(\d{2})/);if(m)return m[3]+'/'+m[2]+'/'+m[1];const m2=s.match(/^(\d{4})-(\d{2})/);if(m2)return m2[2]+'/'+m2[1];return s};
const sanitize=a=>{if(!a||typeof a!=='object')return a;a.startDate=fmtD(a.startDate);if(a.endDate)a.endDate=fmtD(a.endDate);if(a.obraDate)a.obraDate=fmtD(a.obraDate);return a};
const load=()=>{try{const s=localStorage.getItem(KEY),a=s&&JSON.parse(s);if(Array.isArray(a))return a.map(sanitize)}catch(e){}return INI.map(x=>Object.assign({},x))};
const save=(id,v)=>{if(id!==undefined&&typeof id==='number'){const a=animes.find(x=>x.id===id);if(a&&v!==undefined)a.note=String(v||'')}try{animes.forEach(sanitize);localStorage.setItem(KEY,JSON.stringify(animes))}catch(e){}};
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const grp=t=>{t=(t||'').trim();if(!t)return'#';const c=t[0].normalize('NFD').replace(/[\u0300-\u036f]/g,'');return/[a-zA-Z]/.test(c)?c.toUpperCase():'#'};
let animes=load(),filter='all',query='',editNote=null,modalCb=null,toast=null;
const loading={};
const toast=m=>{if(window.__silent)return;const t=$('toast');if(!t)return;$('toastMessage').textContent=m;t.classList.remove('hidden');clearTimeout(toast);toast=setTimeout(()=>t.classList.add('hidden'),2200)};
const confirmM=(t,m,cb)=>{$('modalTitle').textContent=t;$('modalMessage').textContent=m;modalCb=cb;$('confirmModal').classList.remove('hidden')};
const hideM=()=>{$('confirmModal').classList.add('hidden');modalCb=null};
const FMT={TV:'📺 TV',TV_SHORT:'📺 TV Curta',MOVIE:'🎬 Filme',OVA:'💿 OVA',ONA:'🌐 ONA',SPECIAL:'✨ Especial'};
const ST={FINISHED:'Finalizado',RELEASING:'Em lançamento',NOT_YET_RELEASED:'Em breve',HIATUS:'Em hiato',CANCELLED:'Cancelado'};
const SEA={WINTER:'Inverno',SPRING:'Primavera',SUMMER:'Verão',FALL:'Outono'};
const AL={'ataque dos titãs':'Attack on Titan','ataque dos titas':'Attack on Titan','one piece':'One Piece'};
const metaH=a=>{const p=[];if(a.format)p.push(FMT[a.format]||a.format);if(a.seasons)p.push(a.seasons+(a.seasons==1?' temporada':' temporadas'));if(a.episodes)p.push(a.episodes+' eps');if(a.startDate)p.push(fmtD(a.startDate));if(a.status)p.push(ST[a.status]||a.status);if(a.myYear)p.push('Eu: '+(String(a.myYear).toLowerCase().includes('ano')?a.myYear:'+'+a.myYear));const s=norm(a.title);if(AL[s]&&a.title!==AL[s])p.push('Título: '+AL[s]);if(a.obraDate)p.push('Obra: '+fmtD(a.obraDate));if(a.extra)p.push(a.extra);return p.length?'<div class="tags">'+p.map(x=>'<span class="pill">'+esc(x)+'</span>').join('')+'</div>':''};
const cmp=(a,b)=>String(a.num).localeCompare(String(b.num),'pt-BR',{numeric:true})||String(a.title).localeCompare(String(b.title),'pt-BR');
function renumberAll(){animes.sort(cmp).forEach((a,i)=>a.num=String(i+1));save()}
const toggleId=id=>{const a=animes.find(x=>x.id===id);if(!a)return;a.watched=!a.watched;a.watching=false;if(a.watched&&!a.finishYear)a.finishYear=String(new Date().getFullYear());save();render()};
const toggleFav=id=>{const a=animes.find(x=>x.id===id);if(!a)return;a.fav=!a.fav;save();render()};
const del=id=>{const a=animes.find(x=>x.id===id);if(!a)return;confirmM('Excluir',`Excluir "${a.title}"?`,()=>{animes=animes.filter(x=>x.id!==id);renumberAll();render();toast('Excluído')})};
function render(){
if(window.__batchMode)return;
const total=animes.length,w=animes.filter(a=>a.watched).length,p=total-w,pct=total?Math.round(w/total*100):0;
if($('statTotal'))$('statTotal').textContent=total;if($('statWatched'))$('statWatched').textContent=w;if($('statPending'))$('statPending').textContent=p;
if($('progressText'))$('progressText').textContent=pct+'%';if($('progressBar'))$('progressBar').style.width=pct+'%';
const box=$('animeListContainer'),empty=$('emptyState'),q=norm(query.trim());
const list=animes.filter(a=>{
if(filter==='watched'&&!a.watched)return false;
if(filter==='pending'&&a.watched)return false;
if(filter==='fav'&&!a.fav)return false;
if(filter==='finished'&&a.status!=='FINISHED')return false;
if(filter==='upcoming'&&!['RELEASING','NOT_YET_RELEASED','HIATUS'].includes(a.status))return false;
if(q)return true;
return(a.title+' '+a.num+' '+a.note).toLowerCase().includes(q);
}).sort(cmp);
if(!list.length){box.innerHTML='';empty.classList.remove('hidden');return}
empty.classList.add('hidden');
const g={};list.forEach(a=>{const l=grp(a.title);(g[l]=g[l]||[]).push(a)});
let html='';
Object.keys(g).sort((a,b)=>a==='#'?1:b==='#'?-1:a.localeCompare(b,'pt-BR')).forEach(k=>{
html+='<div class="grp-head"><span class="grp-l">'+esc(k)+'</span><span class="grp-c">'+g[k].length+'</span></div><ul class="list">';
g[k].forEach(a=>{
const num='<span class="pill" style="cursor:default">#'+esc(a.num)+'</span>';
const note=editNote===a.id?'<input class="inp" style="flex:1;padding:3px 6px;font-size:12px" data-edit="'+a.id+'" value="'+esc(a.note||'')+'">':(a.note?'<span class="note">'+esc(a.note)+'</span>':'');
const icon=loading[a.id]?'<span class="icon-btn">⏳</span>':'<button type="button" class="icon-btn" data-action="edit" data-id="'+a.id+'">✎</button>';
const star='<button type="button" class="icon-btn star'+(a.fav?' on':'')+'" data-action="fav" data-id="'+a.id+'">'+(a.fav?'★':'☆')+'</button>';
html+='<li class="item" data-anime-id="'+a.id+'"><button type="button" class="chk '+(a.watched?'on':'')+'" data-action="toggle" data-id="'+a.id+'">'+(a.watched?'✓':'')+'</button><div class="body" style="flex:1;min-width:0"><div class="row1"><span class="title'+(a.watched?' on':'')+'">'+esc(a.title)+'</span>'+num+'</div>'+metaH(a)+note+'</div><div class="actions">'+icon+star+'<button type="button" class="icon-btn" data-action="del" data-id="'+a.id+'">🗑</button></div></li>';
});
html+='</ul>';
});
box.innerHTML=html;
}
const updF=()=>document.querySelectorAll('.fbtn').forEach(b=>b.classList.toggle('on',b.dataset.filter===filter));
if($('toggleFormBtn'))$('toggleFormBtn').onclick=()=>{const w=$('addFormWrapper');if(w)w.classList.toggle('hidden')};
const closeForm=()=>{if($('addAnimeForm'))$('addAnimeForm').reset();if($('addFormWrapper'))$('addFormWrapper').classList.add('hidden')};
if($('cancelFormBtn'))$('cancelFormBtn').onclick=closeForm;
if($('addAnimeForm'))$('addAnimeForm').onsubmit=e=>{
e.preventDefault();const t=$('animeTitle').value.trim();if(!t)return;
const id=Date.now();
animes.push({id,num:'',title:t,watched:$('animeWatched')&&$('animeWatched').checked,note:$('animeNote')?$('animeNote').value.trim():''});
renumberAll();closeForm();render();toast('Anime adicionado');
if(typeof fetchMeta==='function')fetchMeta(id,true);
};
document.querySelectorAll('.fbtn').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;updF();render()});
if($('searchInput'))$('searchInput').oninput=e=>{query=e.target.value;render()};
if($('animeListContainer'))$('animeListContainer').onclick=e=>{
const el=e.target.closest('[data-action]');if(!el)return;
const id=+el.dataset.id,act=el.dataset.action;
if(act==='toggle')toggleId(id);else if(act==='fav')toggleFav(id);else if(act==='del')del(id);else if(act==='edit'){editNote=id;render()}
};
if($('animeListContainer'))$('animeListContainer').onkeydown=e=>{const t=e.target;if(t.matches('input[data-edit]')&&e.key==='Enter'){e.preventDefault();t.blur()}};
if($('animeListContainer'))$('animeListContainer').onfocusout=e=>{const t=e.target;if(t.matches('input[data-edit]')){const id=+t.dataset.edit;save(id,t.value);editNote=null;render()}};
if($('renumberBtn'))$('renumberBtn').onclick=()=>confirmM('Renumerar','Reorganizar e numerar de 1..N?',()=>{renumberAll();render();toast('Renumerado')});
if($('restoreBtn'))$('restoreBtn').onclick=()=>confirmM('Restaurar','Restaurar lista padrão?',()=>{animes=INI.map(x=>Object.assign({},x));save();renumberAll();render();toast('Lista restaurada')});
if($('modalCancelBtn'))$('modalCancelBtn').onclick=hideM;
if($('modalConfirmBtn'))$('modalConfirmBtn').onclick=()=>{const cb=modalCb;hideM();if(typeof cb==='function')cb()};
renumberAll();updF();render();
