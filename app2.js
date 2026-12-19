const Q1='query($s:String){Page(perPage:5){media(search:$s,type:ANIME){id format episodes duration status season seasonYear startDate{year month day} endDate{year month day} title{romaji english native userPreferred} synonyms relations{edges{relationType node{id format episodes type}}}}}}';
const Q2='query($ids:[Int]){Page(perPage:25){media(id_in:$ids,type:ANIME){id format episodes type relations{edges{relationType node{id format episodes type}}}}}}';
async function gql(q,v){const r=await fetch('https://graphql.anilist.co',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:q,variables:v})});if(!r.ok)throw 0;return r.json()}
async function sAni(q){const j=await gql(Q1,{s:q});return j?.data?.Page?.media||[]}
async function expS(m){
const mf=m.format||'';
if(mf==='MOVIE')return{seasons:'0',eps:m.episodes||''};
const okF=f=>{
if(mf==='TV'||mf==='TV_SHORT')return f==='TV'||f==='TV_SHORT';
if(mf==='ONA')return f==='ONA'||f==='TV'||f==='TV_SHORT';
if(mf==='OVA')return f==='OVA'||f==='TV'||f==='TV_SHORT';
return f===mf;
};
const okR=r=>['SEQUEL','PREQUEL','PARENT'].includes(r);
const map=new Map();map.set(m.id,m);
let front=[m];
for(let d=0;d<3&&front.length;d++){
const next=[],ids=[];
front.forEach(x=>{
if(!x?.relations?.edges)return;
x.relations.edges.forEach(e=>{
if(!okR(e.relationType))return;
const n=e.node;
if(n&&n.type==='ANIME'&&okF(n.format)&&!map.has(n.id)){map.set(n.id,n);next.push(n);ids.push(n.id)}
});
});
if(!ids.length){front=next;continue}
try{
const j=await gql(Q2,{ids:ids.slice(0,25)}),arr=j?.data?.Page?.media||[];
arr.forEach(mm=>{
const cur=map.get(mm.id);
if(cur){cur.relations=mm.relations;cur.episodes=mm.episodes||cur.episodes;cur.format=mm.format||cur.format}
if(mm.relations?.edges)mm.relations.edges.forEach(e=>{
if(!okR(e.relationType))return;
const n=e.node;
if(n&&n.type==='ANIME'&&okF(n.format)&&!map.has(n.id)){map.set(n.id,n);next.push(n)}
});
});
}catch(e){}
front=next;
}
let sc=0,ep=0;
map.forEach(n=>{
if(okF(n.format)){
sc++;
const x=parseInt(n.episodes,10);
if(!isNaN(x)&&x>0)ep+=x;
}
});
return{seasons:String(sc||1),eps:String(ep>0?ep:(m.episodes||''))};
}
async function sJik(q){const r=await fetch('https://api.jikan.moe/v4/anime?q='+encodeURIComponent(q)+'&limit=5');if(!r.ok)throw 0;const j=await r.json();return j?.data||[]}
const mapJ=j=>{const tm={TV:'TV',Movie:'MOVIE',OVA:'OVA',ONA:'ONA',Special:'SPECIAL',Music:'MUSIC'};let d=0;if(j.duration){const m=String(j.duration).match(/(\d+)\s*min/);if(m)d=+m[1]}return{format:tm[j.type]||'',episodes:j.episodes||'',duration:d||'',status:j.status==='Finished Airing'?'FINISHED':j.status==='Currently Airing'?'RELEASING':j.status==='Not yet aired'?'NOT_YET_RELEASED':'',season:(j.season||'').toUpperCase(),year:j.year||'',startDate:fmtD(j.aired?.from),endDate:fmtD(j.aired?.to)}};
function pick(list,cand){
if(!list?.length)return null;
const c=norm(cand);let best=null,bs=-1;
list.forEach(m=>{
const f=[m.title?.romaji,m.title?.english,m.title?.native,m.title?.userPreferred,(m.synonyms||[]).join(' ')].filter(Boolean).map(norm).join(' | ');
let sc=0;
if(f.includes(c))sc=100;
else if(f.indexOf(c)!==-1)sc=80;
else c.split(/\s+/).filter(w=>w.length>2).forEach(w=>{if(f.indexOf(w)!==-1)sc+=5});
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
function altM(id){
const a=animes.find(x=>x.id===id);if(!a)return;
altTarget=id;
$('altInp').value=a.alias||a.title;
$('altModal').classList.remove('hidden');
setTimeout(()=>{$('altInp').focus();$('altInp').select()},80);
}
async function fetchMeta(id,manual){
const a=animes.find(x=>x.id===id);if(!a||loading[id])return;
loading[id]=1;render();
try{
const cands=[];
if(a.alias)cands.push(a.alias);
const clean=(a.title||'').replace(/\s*\([^)]*\)\s*/g,' ').replace(/\s+/g,' ').trim();
if(clean)cands.push(clean);
const par=(a.title||'').match(/\(([^)]+)\)/);if(par?.[1])cands.push(par[1]);
const al=AL[norm(a.title)];if(al)cands.push(al);
const uniq=[],seen={};
cands.forEach(c=>{const k=norm(c);if(c&&!seen[k]){seen[k]=1;uniq.push(c)}});
let found=null,used=null;
for(const c of uniq){
try{const md=await sAni(c),b=pick(md,c);if(b){found={s:'a',m:b};used=c;break}}catch(e){}
try{const jk=await sJik(c);if(jk.length){found={s:'j',m:jk[0]};used=c;break}}catch(e){}
}
if(!found)throw 0;
if(found.s==='a'){
const full=found.m,cs=await expS(full);
a.format=full.format||'';
a.episodes=cs.eps;
a.seasons=cs.seasons;
a.duration=full.duration||'';
a.status=full.status||'';
a.season=full.season||'';
a.year=full.seasonYear||full.startDate?.year||'';
a.startDate=fmtD(full.startDate);
a.endDate=fmtD(full.endDate);
}else{
const j=found.m;
Object.assign(a,mapJ(j));
let s='1';
try{
const r=await fetch('https://api.jikan.moe/v4/anime/'+j.mal_id+'/relations');
if(r.ok){
const rj=await r.json(),ids=new Set([j.mal_id]);
(rj?.data||[]).forEach(x=>{
if(['Sequel','Prequel','Parent'].includes(x.relation))(x.entry||[]).forEach(e=>{
if(e.type==='TV'||e.type==='TV Short'||(j.type==='ONA'&&e.type==='ONA'))ids.add(e.mal_id);
});
});
s=String(ids.size);
}
}catch(e){}
a.seasons=a.format==='MOVIE'?'':s;
}
if(used&&norm(used)!==norm(clean))a.alias=used;
save();toast('Dados atualizados');
}catch(e){
if(manual)altM(id);
else toast('Não encontrado. Toque em 🔍 para buscar por outro nome');
}finally{
delete loading[id];render();
}
}
async function expB(){
const data={app:'lista-de-animes',version:1,exportedAt:new Date().toISOString(),animes};
const json=JSON.stringify(data,null,2),fn='backup-animes-'+new Date().toISOString().slice(0,10)+'.json';
try{
const f=new File([json],fn,{type:'application/json'});
if(navigator.canShare&&navigator.canShare({files:[f]})){
await navigator.share({files:[f],title:'Backup Lista de Animes'});
toast('Backup compartilhado');return;
}
}catch(e){if(e?.name==='AbortError')return}
try{
const b=new Blob([json],{type:'application/json'}),u=URL.createObjectURL(b),a=document.createElement('a');
a.href=u;a.download=fn;document.body.appendChild(a);a.click();a.remove();
setTimeout(()=>URL.revokeObjectURL(u),1000);toast('Backup salvo');
}catch(e){toast('Erro ao gerar backup')}
}
function impB(file){
if(!file)return;
const r=new FileReader();
r.onload=e=>{
try{
const p=JSON.parse(e.target.result),list=Array.isArray(p)?p:p?.animes;
if(!Array.isArray(list)){toast('Arquivo inválido');return}
const valid=list.filter(x=>x&&typeof x.title==='string'&&x.title.trim()).map((x,i)=>({
id:x.id!=null?x.id:Date.now()+i,
num:x.num==null?'':String(x.num).trim(),
title:String(x.title).trim(),
watched:Boolean(x.watched),
note:String(x.note||'').trim(),
alias:x.alias||'',
format:x.format||'',
episodes:x.episodes||'',
seasons:x.seasons||'',
duration:x.duration||'',
status:x.status||'',
season:x.season||'',
year:x.year||'',
startDate:x.startDate||'',
endDate:x.endDate||''
}));
if(!valid.length){toast('Nenhum anime válido');return}
confirmM('Restaurar backup','Substituir por '+valid.length+' animes?',()=>{animes=valid;save();render();toast(valid.length+' animes restaurados')});
}catch(err){toast('Erro ao ler arquivo')}
};
r.readAsText(file);
}
$('exportBtn').onclick=expB;
$('importBtn').onclick=()=>$('importFile').click();
$('importFile').onchange=e=>{const f=e.target.files[0];if(f){impB(f);e.target.value=''}};
$('altCan').onclick=()=>$('altModal').classList.add('hidden');
$('altModal').onclick=e=>{if(e.target===$('altModal'))$('altModal').classList.add('hidden')};
$('altOk').onclick=()=>{
const v=$('altInp').value.trim();if(!v||!altTarget)return;
$('altModal').classList.add('hidden');
const an=animes.find(x=>x.id===altTarget);
if(an){an.alias=v;save();fetchMeta(altTarget,true)}
};
if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}))}
