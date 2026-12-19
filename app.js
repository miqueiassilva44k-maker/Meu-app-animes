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
30|30|1||Your Lie in April`.split('\n');
const INIT=RAW.map(l=>{const p=l.split('|');return{id:+p[0],num:p[1],watched:p[2]==='1',note:p[3],title:p[4]}});
const load=()=>{try{const s=localStorage.getItem(KEY);if(s){const a=JSON.parse(s);if(Array.isArray(a)&&a.length)return a}}catch(e){}return INIT.map(x=>({...x}))};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(animes))}catch(e){}};
let animes=load(),filter='all',query='',editNum=null,editNote=null,modalCb=null,toastT=null;
const loading={};
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const grp=t=>{t=(t||'').trim();if(!t)return '#';const c=t[0].normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();return/[A-Z]/.test(c)?c:'#'};
const toast=m=>{const t=document.getElementById('toast');document.getElementById('toastMessage').textContent=m;t.classList.remove('hidden');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.add('hidden'),2600)};
const confirmM=(t,m,cb)=>{document.getElementById('modalTitle').textContent=t;document.getElementById('modalMessage').textContent=m;modalCb=cb;document.getElementById('confirmModal').classList.remove('hidden')};
const hideM=()=>{document.getElementById('confirmModal').classList.add('hidden');modalCb=null};
const toggle=id=>{const a=animes.find(x=>x.id===id);if(!a)return;a.watched=!a.watched;save();render();toast(a.watched?'Assistido':'Pendente')};
const del=id=>{const a=animes.find(x=>x.id===id);if(!a)return;confirmM('Excluir anime','Excluir "'+a.title+'"?',()=>{animes=animes.filter(x=>x.id!==id);save();render();toast('Excluído')})};
const editN=id=>{editNum=id;editNote=null;render();const el=document.querySelector('input[data-edit-num="'+id+'"]');if(el){el.focus();el.select()}};
const saveN=(id,v)=>{const a=animes.find(x=>x.id===id);if(!a)return;a.num=String(v||'').trim();editNum=null;save();render();toast('Número atualizado')};
const editO=id=>{editNote=id;editNum=null;render();const el=document.querySelector('input[data-edit-note="'+id+'"]');if(el){el.focus();el.select()}};
const saveO=(id,v)=>{const a=animes.find(x=>x.id===id);if(!a)return;a.note=String(v||'').trim();editNote=null;save();render();toast('Observação atualizada')};
const cmp=(a,b)=>{const la=grp(a.title),lb=grp(b.title);if(la==='#'&&lb!=='#')return 1;if(lb==='#'&&la!=='#')return -1;if(la!==lb)return la.localeCompare(lb,'pt-BR');const na=parseInt(a.num,10),nb=parseInt(b.num,10),ah=!isNaN(na),bh=!isNaN(nb);if(ah&&bh&&na!==nb)return na-nb;if(ah!==bh)return ah?-1:1;return a.title.localeCompare(b.title,'pt-BR',{sensitivity:'base'})};
const FMT={TV:'📺 TV',TV_SHORT:'📺 TV Curta',MOVIE:'🎬 Filme',OVA:'💿 OVA',ONA:'🌐 ONA',SPECIAL:'✨ Especial',MUSIC:'🎵 Clipe'};
const ST={FINISHED:'Finalizado',RELEASING:'Em lançamento',NOT_YET_RELEASED:'Em breve',CANCELLED:'Cancelado',HIATUS:'Em hiato'};
const SEA={WINTER:'Inverno',SPRING:'Primavera',SUMMER:'Verão',FALL:'Outono'};
const ALIASES={'ataque dos titas':'Attack on Titan','ataque dos titãs':'Attack on Titan','a voz do silencio':'A Silent Voice','a voz do silêncio':'A Silent Voice','seu nome':'Your Name','a viagem de chihiro':'Spirited Away','o castelo animado':"Howl's Moving Castle",'a princesa mononoke':'Princess Mononoke','meu vizinho totoro':'My Neighbor Totoro','pelo prisma do amor':'Bloom Into You','takt op destiny':'Takt Op. Destiny'};
const pad=n=>n<10?'0'+n:''+n;
function fmtDate(d){if(!d)return '';if(typeof d==='string'){const m=d.match(/^(\d{4})-(\d{2})-(\d{2})/);if(m)return m[3]+'/'+m[2]+'/'+m[1];const m2=d.match(/^(\d{4})-(\d{2})/);if(m2)return m2[2]+'/'+m2[1];return d}if(d.year&&d.month&&d.day)return pad(d.day)+'/'+pad(d.month)+'/'+d.year;if(d.year&&d.month)return pad(d.month)+'/'+d.year;if(d.year)return ''+d.year;return ''}
function metaHtml(a){const p=[];if(a.format)p.push(FMT[a.format]||a.format);const isM=a.format==='MOVIE';if(!isM&&a.seasons&&+a.seasons>0)p.push('📚 '+a.seasons+(+a.seasons===1?' temporada':' temporadas'));if(isM){if(a.duration)p.push(a.duration+' min')}else{if(a.episodes)p.push(a.episodes+' eps');else if(a.duration)p.push(a.duration+' min/ep')}if(a.startDate)p.push('📅 '+a.startDate);else{const y=a.year||'',s=SEA[a.season]||'';if(s&&y)p.push(s+' '+y);else if(y)p.push(y)}if(a.endDate)p.push('🏁 '+a.endDate);if(a.status&&ST[a.status])p.push(ST[a.status]);if(!p.length)return '';return '<div class="meta">'+p.map(x=>'<span class="mtag">'+esc(x)+'</span>').join('')+'</div>'}

async function searchAniList(q){
  const gql='query($s:String){Page(perPage:5){media(search:$s,type:ANIME){id format episodes duration status season seasonYear startDate{year month day} endDate{year month day} title{romaji english native userPreferred} synonyms relations{edges{relationType node{id format episodes type}}}}}}';
  const r=await fetch('https://graphql.anilist.co',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:gql,variables:{s:q}})});
  if(!r.ok)throw 0;
  const j=await r.json();
  return (j&&j.data&&j.data.Page&&j.data.Page.media)||[];
}
async function expandSeasons(media){
  const mf=media.format||'';
  if(mf==='MOVIE')return{seasons:0,totalEps:media.episodes||''};
  const okF=f=>{
    if(mf==='TV'||mf==='TV_SHORT')return f==='TV'||f==='TV_SHORT';
    if(mf==='ONA')return f==='ONA'||f==='TV'||f==='TV_SHORT';
    if(mf==='OVA')return f==='OVA'||f==='TV'||f==='TV_SHORT';
    return f===mf;
  };
  const okR=r=>['SEQUEL','PREQUEL','PARENT'].includes(r);
  const map=new Map();
  function addNode(n){if(!n||!n.id)return false;if(map.has(n.id))return false;map.set(n.id,n);return true}
  addNode(media);
  let frontier=[media],depth=0;
  while(frontier.length&&depth<2){
    const next=[],need=[];
    frontier.forEach(m=>{
      if(!m.relations||!m.relations.edges)return;
      m.relations.edges.forEach(e=>{
        if(!okR(e.relationType))return;
        const n=e.node;
        if(n&&n.type==='ANIME'&&okF(n.format)&&!map.has(n.id)){
          addNode(n);next.push(n);
          if(!n.relations)need.push(n.id);
        }
      });
    });
    if(!need.length){frontier=next;depth++;continue}
    try{
      const gql='query($ids:[Int]){Page(perPage:25){media(id_in:$ids,type:ANIME){id format episodes type relations{edges{relationType node{id format episodes type}}}}}}';
      const r=await fetch('https://graphql.anilist.co',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:gql,variables:{ids:need.slice(0,25)}})});
      if(r.ok){
        const j=await r.json();
        const arr=(j&&j.data&&j.data.Page&&j.data.Page.media)||[];
        arr.forEach(m=>{
          const cur=map.get(m.id);
          if(cur){cur.relations=m.relations;cur.episodes=m.episodes||cur.episodes;cur.format=m.format||cur.format}
          if(m.relations&&m.relations.edges){
            m.relations.edges.forEach(e=>{
              if(!okR(e.relationType))return;
              const n=e.node;
              if(n&&n.type==='ANIME'&&okF(n.format)&&!map.has(n.id)){
                addNode(n);next.push(n);
              }
            });
          }
        });
      }
    }catch(e){}
    frontier=next;depth++;
  }
  let totalEps=0,seasonCount=0;
  map.forEach(n=>{
    if(!okF(n.format))return;
    seasonCount++;
    const ep=parseInt(n.episodes,10);
    if(!isNaN(ep)&&ep>0)totalEps+=ep;
  });
  return{seasons:seasonCount||1,totalEps:totalEps>0?totalEps:(media.episodes||'')};
}
function pickBest(list,cand){
  if(!list||!list.length)return null;
  const c=norm(cand);let best=null,bs=-1;
  list.forEach(m=>{
    const f=[m.title&&m.title.romaji,m.title&&m.title.english,m.title&&m.title.native,m.title&&m.title.userPreferred,(m.synonyms||[]).join(' ')].filter(Boolean).map(norm).join(' | ');
    let sc=0;
    if(f.includes(c))sc=100;
    else if(f.indexOf(c)!==-1)sc=80;
    else{const cw=c.split(/\s+/).filter(w=>w.length>2);cw.forEach(w=>{if(f.indexOf(w)!==-1)sc+=5})}
    const fmt=String(m.format||'');
    if(fmt==='TV'||fmt==='TV_SHORT')sc+=10;
    else if(fmt==='MOVIE')sc+=8;
    else if(fmt==='ONA')sc+=6;
    else if(fmt==='OVA')sc+=3;
    else if(fmt==='SPECIAL')sc+=2;
    if(sc>bs){bs=sc;best=m}
  });
  return bs>=8?best:null;
}
async function searchJikan(q){
  const r=await fetch('https://api.jikan.moe/v4/anime?q='+encodeURIComponent(q)+'&limit=5');
  if(!r.ok)throw 0;
  const j=await r.json();
  return (j&&j.data)||[];
}
function mapJikan(j){
  const tm={TV:'TV',Movie:'MOVIE',OVA:'OVA',ONA:'ONA',Special:'SPECIAL',Music:'MUSIC'};
  let d=0;if(j.duration){const m=String(j.duration).match(/(\d+)\s*min/);if(m)d=+m[1]}
  return{
    format:tm[j.type]||'',
    episodes:j.episodes||'',
    duration:d||'',
    status:j.status==='Finished Airing'?'FINISHED':j.status==='Currently Airing'?'RELEASING':j.status==='Not yet aired'?'NOT_YET_RELEASED':'',
    season:(j.season||'').toUpperCase(),
    year:j.year||'',
    startDate:fmtDate(j.aired&&j.aired.from),
    endDate:fmtDate(j.aired&&j.aired.to)
  };
}
function openAltSearch(id){
  const a=animes.find(x=>x.id===id);if(!a)return;
  let m=document.getElementById('altModal');
  if(!m){
    m=document.createElement('div');m.id='altModal';m.className='modal hidden';
    m.innerHTML='<div class="modal-box"><h3>Buscar por outro nome</h3><p>Digite em inglês ou romaji</p><input id="altInp" class="inp" style="margin-top:10px" type="text"/><div style="display:flex;justify-content:flex-end;gap:8px;margin-top:14px"><button id="altCan" class="btn btn-sm btn-o" type="button">Cancelar</button><button id="altOk" class="btn btn-sm" type="button">Buscar</button></div></div>';
    document.body.appendChild(m);
    m.addEventListener('click',e=>{if(e.target===m)m.classList.add('hidden')});
    document.getElementById('altCan').onclick=()=>m.classList.add('hidden');
    document.getElementById('altOk').onclick=()=>{
      const v=document.getElementById('altInp').value.trim();if(!v)return;
      const t=+m.dataset.id;m.classList.add('hidden');
      const an=animes.find(x=>x.id===t);
      if(an){an.alias=v;save();fetchMeta(t,true)}
    };
  }
  m.dataset.id=String(id);
  const inp=document.getElementById('altInp');
  inp.value=a.alias||a.title;
  m.classList.remove('hidden');
  setTimeout(()=>{inp.focus();inp.select()},80);
}
async function fetchMeta(id,manual){
  const a=animes.find(x=>x.id===id);if(!a||loading[id])return;
  loading[id]=1;render();
  try{
    const cands=[];
    if(a.alias)cands.push(a.alias);
    const clean=(a.title||'').replace(/\s*\([^)]*\)\s*/g,' ').replace(/\s+/g,' ').trim();
    if(clean)cands.push(clean);
    const par=(a.title||'').match(/\(([^)]+)\)/);if(par&&par[1])cands.push(par[1]);
    const al=ALIASES[norm(a.title)];if(al)cands.push(al);
    const uniq=[],seen={};
    cands.forEach(c=>{const k=norm(c);if(c&&!seen[k]){seen[k]=1;uniq.push(c)}});
    let found=null,used=null;
    for(const c of uniq){
      try{const md=await searchAniList(c),b=pickBest(md,c);if(b){found={src:'a',m:b};used=c;break}}catch(e){}
      try{const jk=await searchJikan(c);if(jk&&jk.length){found={src:'j',m:jk[0]};used=c;break}}catch(e){}
    }
    if(!found)throw 0;
    if(found.src==='a'){
      const full=found.m;
      const cs=await expandSeasons(full);
      a.format=full.format||'';
      a.episodes=String(cs.totalEps||full.episodes||'');
      a.seasons=String(cs.seasons||'');
      a.duration=full.duration||'';
      a.status=full.status||'';
      a.season=full.season||'';
      a.year=full.seasonYear||(full.startDate&&full.startDate.year)||'';
      a.startDate=fmtDate(full.startDate);
      a.endDate=fmtDate(full.endDate);
    }else{
      const j=found.m;
      Object.assign(a,mapJikan(j));
      let s=1;
      try{
        const r=await fetch('https://api.jikan.moe/v4/anime/'+j.mal_id+'/relations');
        if(r.ok){
          const rj=await r.json(),ids=new Set([j.mal_id]);
          ((rj&&rj.data)||[]).forEach(x=>{
            if(['Sequel','Prequel','Parent'].includes(x.relation)){
              (x.entry||[]).forEach(e=>{
                if(e.type==='TV'||e.type==='TV Short'||(j.type==='ONA'&&e.type==='ONA'))ids.add(e.mal_id);
              });
            }
          });
          s=ids.size;
        }
      }catch(e){}
      a.seasons=(a.format==='MOVIE')?'':String(s);
    }
    if(used&&norm(used)!==norm(clean))a.alias=used;
    save();toast('Dados atualizados');
  }catch(e){
    if(manual)openAltSearch(id);
    else toast('Não encontrado. Toque em 🔍 para buscar por outro nome');
  }finally{
    delete loading[id];render();
  }
}
function render(){
  const total=animes.length,w=animes.filter(a=>a.watched).length,p=total-w,pct=total?Math.round(w/total*100):0;
  document.getElementById('statTotal').textContent=total;
  document.getElementById('statWatched').textContent=w;
  document.getElementById('statPending').textContent=p;
  document.getElementById('progressText').textContent=pct+'%';
  document.getElementById('progressBar').style.width=pct+'%';
  const box=document.getElementById('animeListContainer'),empty=document.getElementById('emptyState'),q=query.trim().toLowerCase();
  const list=animes.filter(a=>{
    if(filter==='watched'&&!a.watched)return false;
    if(filter==='pending'&&a.watched)return false;
    if(!q)return true;
    return (a.title+' '+a.num+' '+a.note).toLowerCase().includes(q);
  }).sort(cmp);
  if(!list.length){box.innerHTML='';empty.classList.remove('hidden');return}
  empty.classList.add('hidden');
  const g={};list.forEach(a=>{const l=grp(a.title);(g[l]=g[l]||[]).push(a)});
  let html='';
  Object.keys(g).sort((a,b)=>a==='#'?1:b==='#'?-1:a.localeCompare(b,'pt-BR')).forEach(l=>{
    html+='<div class="grp-head"><span class="grp-l">'+esc(l)+'</span><span class="grp-c">'+g[l].length+' animes</span></div><ul class="list">';
    g[l].forEach(a=>{
      const num=editNum===a.id
        ?'<input class="inp" style="width:62px;padding:3px 6px;font-size:12px;text-align:center" data-edit-num="'+a.id+'" value="'+esc(a.num)+'"/>'
        :'<button type="button" class="pill" data-action="edit-num" data-id="'+a.id+'">'+(a.num?'#'+esc(a.num):'#')+'</button>';
      const note=editNote===a.id
        ?'<input class="inp" style="flex:1;padding:3px 6px;font-size:12px" data-edit-note="'+a.id+'" value="'+esc(a.note)+'"/>'
        :(a.note?'<button type="button" class="note" data-action="edit-note" data-id="'+a.id+'">'+esc(a.note)+'</button>':'<button type="button" class="note empty" data-action="edit-note" data-id="'+a.id+'">+ obs</button>');
      const icon=loading[a.id]?'⏳':(a.startDate||a.seasons||a.format?'🔄':'🔍');
      html+='<li class="item"><button type="button" class="chk '+(a.watched?'on':'')+'" data-action="toggle" data-id="'+a.id+'">'+(a.watched?'✓':'')+'</button><div class="body"><span class="title '+(a.watched?'on':'')+'">'+esc(a.title)+'</span><div class="tags">'+num+note+'</div>'+metaHtml(a)+'</div><div class="acts"><button type="button" class="icon-btn" data-action="fetch-meta" data-id="'+a.id+'" title="Buscar dados">'+icon+'</button><button type="button" class="icon-btn" data-action="delete" data-id="'+a.id+'" title="Excluir">🗑</button></div></li>';
    });
    html+='</ul>';
  });
  box.innerHTML=html;
}
const updFilters=()=>document.querySelectorAll('.fbtn').forEach(b=>{const on=b.dataset.filter===filter;b.classList.toggle('on',on)});
function closeForm(){
  document.getElementById('addFormWrapper').classList.add('hidden');
  document.getElementById('animeTitle').value='';
  document.getElementById('animeNum').value='';
  document.getElementById('animeNote').value='';
  document.getElementById('animeWatched').checked=false;
}
document.getElementById('toggleFormBtn').onclick=()=>{
  const w=document.getElementById('addFormWrapper');
  w.classList.toggle('hidden');
  if(!w.classList.contains('hidden'))document.getElementById('animeTitle').focus();
};
document.getElementById('cancelFormBtn').onclick=closeForm;
document.querySelector('button[form="addAnimeForm"]').onclick=e=>{
  e.preventDefault();
  const t=document.getElementById('animeTitle').value.trim();if(!t)return;
  const id=Date.now();
  animes.push({
    id,
    num:document.getElementById('animeNum').value.trim(),
    title:t,
    watched:document.getElementById('animeWatched').checked,
    note:document.getElementById('animeNote').value.trim()
  });
  save();closeForm();render();toast('Anime adicionado');
  fetchMeta(id);
};
document.getElementById('animeTitle').onkeydown=e=>{
  if(e.key==='Enter'){e.preventDefault();document.querySelector('button[form="addAnimeForm"]').click()}
};
document.querySelectorAll('.fbtn').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;updFilters();render()});
document.getElementById('searchInput').oninput=e=>{query=e.target.value;render()};
document.getElementById('animeListContainer').onclick=e=>{
  const el=e.target.closest('[data-action]');if(!el)return;
  const id=+el.dataset.id,act=el.dataset.action;
  if(act==='toggle')toggle(id);
  else if(act==='delete')del(id);
  else if(act==='edit-num')editN(id);
  else if(act==='edit-note')editO(id);
  else if(act==='fetch-meta')fetchMeta(id,true);
};
document.getElementById('animeListContainer').onkeydown=e=>{
  const t=e.target;
  if(t.matches('input[data-edit-num]')){
    if(e.key==='Enter')saveN(+t.dataset.editNum,t.value);
    else if(e.key==='Escape'){editNum=null;render()}
  }else if(t.matches('input[data-edit-note]')){
    if(e.key==='Enter')saveO(+t.dataset.editNote,t.value);
    else if(e.key==='Escape'){editNote=null;render()}
  }
};
document.getElementById('animeListContainer').onfocusout=e=>{
  const t=e.target;
  if(t.matches('input[data-edit-num]'))saveN(+t.dataset.editNum,t.value);
  else if(t.matches('input[data-edit-note]'))saveO(+t.dataset.editNote,t.value);
};
document.getElementById('renumberBtn').onclick=()=>confirmM('Renumerar','Substituir números por 1..N?',()=>{animes.slice().sort(cmp).forEach((a,i)=>a.num=String(i+1));save();render();toast('Renumerado')});
document.getElementById('restoreBtn').onclick=()=>confirmM('Restaurar','Restaurar os 30 animes originais?',()=>{animes=INIT.map(x=>({...x}));save();render();toast('Restaurado')});
async function exportBackup(){
  const data={app:'lista-de-animes',version:1,exportedAt:new Date().toISOString(),animes};
  const json=JSON.stringify(data,null,2),fn='backup-animes-'+new Date().toISOString().slice(0,10)+'.json';
  try{
    const f=new File([json],fn,{type:'application/json'});
    if(navigator.canShare&&navigator.canShare({files:[f]})){
      await navigator.share({files:[f],title:'Backup Lista de Animes'});
      toast('Backup compartilhado');return;
    }
  }catch(e){if(e&&e.name==='AbortError')return}
  try{
    const b=new Blob([json],{type:'application/json'}),u=URL.createObjectURL(b),a=document.createElement('a');
    a.href=u;a.download=fn;document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(u),1000);toast('Backup
