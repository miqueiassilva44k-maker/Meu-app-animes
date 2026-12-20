Object.assign(AL,{
'ataque dos titas':'Attack on Titan','ataque dos titãs':'Attack on Titan','a viagem de chihiro':'Spirited Away','o castelo animado':"Howl's Moving Castle",'a princesa mononoke':'Princess Mononoke','meu vizinho totoro':'My Neighbor Totoro','a voz do silencio':'A Silent Voice','a voz do silêncio':'A Silent Voice','seu nome':'Your Name','cacador de demonios':'Kimetsu no Yaiba','caçador de demônios':'Kimetsu no Yaiba','demon slayer':'Kimetsu no Yaiba','feiticeiro jujutsu':'Jujutsu Kaisen','cavaleiros do zodiaco':'Saint Seiya','cavaleiros do zodíaco':'Saint Seiya','one piece':'One Piece','naruto shippuden':'Naruto: Shippuuden','irmaos alquimistas':'Fullmetal Alchemist: Brotherhood','pelo prisma do amor':'Yagate Kimi ni Naru','bloom into you':'Yagate Kimi ni Naru','ousama ranking':'Ousama Ranking','ranking of kings':'Ousama Ranking','nanatsu no taizai':'Nanatsu no Taizai','the seven deadly sins':'Nanatsu no Taizai','tate no yuusha':'Tate no Yuusha no Nariagari','shield hero':'Tate no Yuusha no Nariagari','to your eternity':'Fumetsu no Anata e','how to keep a mummy':'Miira no Kaikata','sono bisque doll':'Sono Bisque Doll wa Koi wo Suru','my dress up darling':'Sono Bisque Doll wa Koi wo Suru','fire force':'Enen no Shouboutai','enen no shouboutai':'Fire Force','chivalry of a failed knight':'Rakudai Kishi no Cavalry','danmachi':'Dungeon ni Deai o Motomeru no wa Machigatteiru Darou ka?','dungeon ni deai':'Dungeon ni Deai o Motomeru no wa Machigatteiru Darou ka?','full time magister':'Quanzhi Fashi','quanzi fashi':'Quanzhi Fashi','quanzhi fashi':'Quanzhi Fashi','versatile mage':'Quanzhi Fashi','slime 300':'Slime Taoshite 300-Nen, Shinarai Uhi ni Level Max ni nattemashita','takt op destiny':'Takt Op. Destiny','takt op':'Takt Op. Destiny','sounds of life':'Kono Oto Tomare!: Sounds of Life','your lie in april':'Shigatsu wa Kimi no Uso','kaiju no 8':'Kaiju No. 8','frieren':'Sousou no Frieren','dragon quest':'Dragon Quest: Dai no Daibouken','dai no daibouken':'Dragon Quest: Dai no Daibouken','dxd':'High School DxD','chainsaw man':'Chainsaw Man','boku no hero':'Boku no Hero Academia','my hero academia':'Boku no Hero Academia','bnha':'Boku no Hero Academia','shingeki no kyojin':'Attack on Titan','aot':'Attack on Titan','one punch man':'One Punch Man'
});
async function translatePt(t){t=(t||'').trim();if(!t)return'';try{const c=new AbortController(),to=setTimeout(()=>c.abort(),3500);const r=await fetch('https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=en&dt=t&q='+encodeURIComponent(t),{signal:c.signal});clearTimeout(to);if(r.ok){const j=await r.json(),out=(j&&j[0]||[]).map(x=>x&&x[0]||'').join('').trim();if(out&&norm(out)!==norm(t))return out}}catch(e){}return''}
async function gql2(q,v){for(let t=0;t<3;t++){try{const r=await fetch('https://graphql.anilist.co',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:q,variables:v})});if(r.status===429){await new Promise(x=>setTimeout(x,1200*(t+1)));continue}if(!r.ok)throw 0;return r.json()}catch(e){if(t===2)throw e;await new Promise(x=>setTimeout(x,500))}}throw 0}
const CORE='id type format episodes duration status season seasonYear startDate{year month day} endDate{year month day} title{romaji english native userPreferred}';
const rel=d=>d<=0?'':'relations{edges{relationType node{'+CORE+' '+rel(d-1)+'}}}';
const QID='query($id:Int){Media(id:$id,type:ANIME){'+CORE+' synonyms '+rel(2)+'}}';
const Q2='query($ids:[Int]){Page(perPage:10){media(id_in:$ids,type:ANIME){'+CORE+' relations{edges{relationType node{'+CORE+'}}}}}}';
const Q1='query($s:String){Page(perPage:5){media(search:$s,type:ANIME){'+CORE+' synonyms}}}';
const mapF=f=>{const m={TV:'TV',TV_SHORT:'TV_SHORT',MOVIE:'MOVIE',OVA:'OVA',ONA:'ONA',SPECIAL:'SPECIAL',MUSIC:'MUSIC',Movie:'MOVIE',Special:'SPECIAL',Music:'MUSIC'};return m[f]||String(f||'').toUpperCase()};
const mapS=s=>{const m={'Finished Airing':'FINISHED','Currently Airing':'RELEASING','Not yet aired':'NOT_YET_RELEASED',finished:'FINISHED',current:'RELEASING',upcoming:'NOT_YET_RELEASED',tba:'NOT_YET_RELEASED',unreleased:'NOT_YET_RELEASED',FINISHED:'FINISHED',RELEASING:'RELEASING',NOT_YET_RELEASED:'NOT_YET_RELEASED',CANCELLED:'CANCELLED',HIATUS:'HIATUS'};return m[s]||''};
async function sAni(q){const j=await gql2(Q1,{s:q}),arr=j?.data?.Page?.media||[];return arr.map(m=>({src:'anilist',id:m.id,anilistId:m.id,mainTitle:m.title?.userPreferred||m.title?.romaji||m.title?.english||'',titles:[m.title?.romaji,m.title?.english,m.title?.native,m.title?.userPreferred,...(m.synonyms||[])].filter(Boolean),format:m.format||'',episodes:m.episodes||'',duration:m.duration||'',status:m.status||'',season:m.season||'',year:m.seasonYear||m.startDate?.year||'',startDate:m.startDate,endDate:m.endDate,raw:m}))}
async function sJik(q){const r=await fetch('https://api.jikan.moe/v4/anime?q='+encodeURIComponent(q)+'&limit=6&sfw=true');if(!r.ok)throw 0;const j=await r.json();return (j?.data||[]).map(x=>({src:'jikan',id:x.mal_id,malId:x.mal_id,mainTitle:x.title_english||x.title||'',titles:[x.title,x.title_english,x.title_japanese,...((x.titles||[]).map(t=>t.title))].filter(Boolean),format:mapF(x.type),episodes:x.episodes||'',duration:x.duration||'',status:mapS(x.status),season:(x.season||'').toUpperCase(),year:x.year||x.aired?.prop?.from?.year||'',startDate:x.aired?.from,endDate:x.aired?.to,image:x.images?.jpg?.image_url||'',raw:x}))}
function bg(s){const b=new Set();for(let i=0;i<s.length-1;i++)b.add(s.slice(i,i+2));return b}
function sim(a,b){a=norm(a);b=norm(b);if(!a||!b)return 0;if(a===b)return 1;if(a.includes(b)||b.includes(a))return .85;const ba=bg(a),bb=bg(b);let it=0;ba.forEach(x=>{if(bb.has(x))it++});const dice=(2*it)/(ba.size+bb.size||1);const wa=new Set(a.split(' ')),wb=new Set(b.split(' '));let wi=0;wa.forEach(w=>{if(w.length>1&&wb.has(w))wi++});return Math.max(dice*.8,wi/(wa.size+wb.size-wi||1))}
function scoreCand(c,qs){let best=0;const ts=(c.titles||[]).map(norm).filter(Boolean);qs.forEach(q=>{const qn=norm(q);if(!qn)return;ts.forEach(t=>{let s=0;if(t===qn)s=120;else if(t.includes(qn)||qn.includes(t))s=85+Math.min(10,t.length/10);else s=Math.round(sim(qn,t)*60);if(s>best)best=s})});const f=String(c.format||'');if(f==='TV'||f==='TV_SHORT')best+=6;else if(f==='MOVIE')best+=5;else if(f==='ONA')best+=4;else if(f==='OVA')best+=2;return best}
function dedupC(arr){const m=new Map();arr.forEach(c=>{const k=(c.anilistId?'a'+c.anilistId:'')||(c.malId?'m'+c.malId:'')||norm(c.mainTitle);if(!m.has(k))m.set(k,c)});return[...m.values()]}
async function getAniById(id){const j=await gql2(QID,{id});return j?.data?.Media||null}
const dNum=d=>!d?0:(d.year||0)*10000+(d.month||0)*100+(d.day||0);
function okRelT(r){return ['SEQUEL','PREQUEL','PARENT','ALTERNATIVE'].includes(r)}
function okFmt(n,mf){const f=n.format||'';if(mf==='OVA')return f==='OVA';if(mf==='MOVIE')return false;return f==='TV'||f==='TV_SHORT'||f==='ONA'}
function sKey(n){
let t=(n.title&&(n.title.romaji||n.title.english||n.title.userPreferred))||'';
t=t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
t=t.replace(/\(.*?\)/g,' ');
t=t.replace(/\bthe\s+final\s+season\b.*$/,'final ');
t=t.replace(/\bfinal\s+season\b.*$/,'final ');
t=t.replace(/\bfinal\s+chapters?\b.*$/,'final ');
t=t.replace(/\bkanketsu[- ]?hen\b.*$/,'final ');
t=t.replace(/\bseason\s*(\d+)\b/g,'s$1 ');
t=t.replace(/\btemporada\s*(\d+)\b/g,'s$1 ');
t=t.replace(/\b(\d+)(?:st|nd|rd|th)\s+season\b/g,'s$1 ');
t=t.replace(/\b(\d+)(?:st|nd|rd|th)\s+cour\b/g,' ');
t=t.replace(/\b(?:first|second|third|fourth|fifth|1st|2nd|3rd|4th)\s+cour\b/g,' ');
t=t.replace(/\b(?:part|cour|parte)\s*\d+\b/g,' ');
t=t.replace(/\b(?:part|cour|parte)\b/g,' ');
t=t.replace(/\b(?:first|second|third|fourth|fifth)\b/g,' ');
t=t.replace(/\b(ii|iii|iv|v|vi)\b/g,function(m){return({ii:'2',iii:'3',iv:'4',v:'5',vi:'6'}[m]||m)});
t=t.replace(/[^a-z0-9]+/g,' ').trim();
return t||('id'+(n.id||''));
}
async function expandTree(root){
const map=new Map();
const walk=n=>{
if(!n||!n.id||map.has(n.id))return;
map.set(n.id,n);
if(n.relations&&n.relations.edges){
n._exp=true;
n.relations.edges.forEach(e=>{
if(okRelT(e.relationType)&&e.node&&okFmt(e.node,root.format||''))walk(e.node);
});
}
};
walk(root);
for(let r=0;r<8;r++){
const need=[];
map.forEach(n=>{if(n&&n.type==='ANIME'&&okFmt(n,root.format||'')&&!n._exp&&need.length<10)need.push(n.id)});
if(!need.length)break;
try{
const j=await gql2(Q2,{ids:need}),arr=j?.data?.Page?.media||[];
arr.forEach(mm=>{
const cur=map.get(mm.id);
if(cur)Object.assign(cur,mm,{_exp:!!(mm.relations&&mm.relations.edges)});
else map.set(mm.id,mm);
if(mm.relations&&mm.relations.edges)mm.relations.edges.forEach(e=>{
if(okRelT(e.relationType)&&e.node&&okFmt(e.node,root.format||''))walk(e.node);
});
});
need.forEach(id=>{const n=map.get(id);if(n)n._exp=true});
}catch(e){break}
}
return map;
}
function expSFromMap(map,root){
const mf=root.format||'';
if(mf==='MOVIE')return{seasons:'0',eps:String(root.episodes||''),startDate:root.startDate||null,endDate:root.endDate||null,status:root.status||'FINISHED',year:root.seasonYear||root.startDate?.year||'',season:root.season||'',duration:root.duration||''};
const keys=new Set();
let ep=0,earliest=null,latestEnd=null,anyRel=false,anyUp=false,anyHi=false,latestStart=null,latestNode=null;
map.forEach(n=>{
if(!n||n.type!=='ANIME'||!okFmt(n,mf))return;
keys.add(sKey(n));
const x=parseInt(n.episodes,10);if(!isNaN(x)&&x>0)ep+=x;
const sd=n.startDate,ed=n.endDate,sdn=dNum(sd),edn=dNum(ed);
if(sdn>0&&(!earliest||sdn<dNum(earliest)))earliest=sd;
if(edn>0&&(!latestEnd||edn>dNum(latestEnd)))latestEnd=ed;
if(sdn>0&&(!latestStart||sdn>dNum(latestStart))){latestStart=sd;latestNode=n}
if(n.status==='RELEASING')anyRel=true;
else if(n.status==='NOT_YET_RELEASED')anyUp=true;
else if(n.status==='HIATUS')anyHi=true;
});
if(!keys.size){keys.add(sKey(root));ep=parseInt(root.episodes,10)||0;earliest=root.startDate;latestEnd=root.endDate;latestNode=root;if(root.status==='RELEASING')anyRel=true;else if(root.status==='NOT_YET_RELEASED')anyUp=true;else if(root.status==='HIATUS')anyHi=true}
const status=anyRel?'RELEASING':anyUp?'NOT_YET_RELEASED':anyHi?'HIATUS':'FINISHED';
const sd=earliest||root.startDate||null;
return{seasons:String(keys.size||1),eps:String(ep>0?ep:(root.episodes||'')),startDate:sd,endDate:(status==='FINISHED'?latestEnd:null),status,year:sd&&sd.year?String(sd.year):(root.seasonYear?String(root.seasonYear):''),season:latestNode?.season||root.season||'',duration:latestNode?.duration||root.duration||''};
}
function applyStats(a,root,cs){
a.format=root.format||a.format||'';
a.episodes=cs.eps||a.episodes||'';
a.seasons=cs.seasons||'';
a.duration=cs.duration||a.duration||'';
a.status=cs.status||a.status||'';
a.season=cs.season||a.season||'';
a.year=cs.year||a.year||'';
a.startDate=fmtD(cs.startDate)||a.startDate||'';
a.endDate=cs.endDate?fmtD(cs.endDate):'';
}
async function applyCand(a,c){
a.format=mapF(c.format)||a.format||'';
if(c.episodes)a.episodes=String(c.episodes);
if(c.duration)a.duration=String(c.duration);
if(c.status)a.status=mapS(c.status)||c.status;
if(c.year)a.year=String(c.year);
if(c.season)a.season=c.season;
if(c.startDate)a.startDate=fmtD(c.startDate);
if(c.endDate&&mapS(c.status)==='FINISHED')a.endDate=fmtD(c.endDate);
if(c.anilistId){
a.anilistId=c.anilistId;
try{const f=await getAniById(c.anilistId);if(f){const map=await expandTree(f);const cs=expSFromMap(map,f);applyStats(a,f,cs)}}catch(e){}
}else if(c.malId){
a.malId=c.malId;
try{
const ids=new Set([c.malId]),q=[c.malId],dm=new Map();if(c.raw)dm.set(c.malId,c.raw);let cnt=0;
while(q.length&&cnt<10){
const cur=q.shift();cnt++;
const r=await fetch('https://api.jikan.moe/v4/anime/'+cur+'/relations');
if(r.ok){const rj=await r.json();(rj?.data||[]).forEach(x=>{if(['Sequel','Prequel','Parent'].includes(x.relation))(x.entry||[]).forEach(e=>{if(['TV','TV Short','ONA','OVA'].includes(e.type)&&!ids.has(e.mal_id)&&ids.size<10){ids.add(e.mal_id);q.push(e.mal_id)}})})}
}
const arr=[...ids],mf=mapF(c.format)||a.format||'';
const dets=await Promise.all(arr.slice(0,8).map(id=>dm.get(id)?Promise.resolve(dm.get(id)):fetch('https://api.jikan.moe/v4/anime/'+id).then(x=>x.ok?x.json():null).then(x=>x?.data||null).catch(()=>null)));
const pool=dets.filter(d=>{if(!d)return false;const f=mapF(d.type);return mf==='OVA'?f==='OVA':(f==='TV'||f==='TV_SHORT'||f==='ONA')});
let sc=pool.length||1,ep=0,ear=null,lat=null,rel=false,up=false,hi=false;
pool.forEach(d=>{const x=parseInt(d.episodes,10);if(!isNaN(x)&&x>0)ep+=x;const af=d.aired?.from,at=d.aired?.to;if(af&&(!ear||new Date(af)<new Date(ear)))ear=af;if(at&&(!lat||new Date(at)>new Date(lat)))lat=at;const st=mapS(d.status);if(st==='RELEASING')rel=true;else if(st==='NOT_YET_RELEASED')up=true;else if(st==='HIATUS')hi=true});
const st=rel?'RELEASING':up?'NOT_YET_RELEASED':hi?'HIATUS':'FINISHED';
a.seasons=String(sc);a.episodes=String(ep||a.episodes||'');a.status=st;a.startDate=fmtD(ear)||a.startDate||'';a.endDate=(st==='FINISHED'&&lat)?fmtD(lat):'';
}catch(e){}
}
if(c.mainTitle&&norm(c.mainTitle)!==norm(a.title))a.alias=c.mainTitle;
save();
}
async function fetchMeta(id,manual){
const a=animes.find(x=>x.id===id);if(!a||loading[id])return;
loading[id]=1;render();
let tr='';
try{
if(a.anilistId){
try{const f=await getAniById(a.anilistId);if(f){const map=await expandTree(f);const cs=expSFromMap(map,f);applyStats(a,f,cs);save();toast('Dados atualizados');return}}catch(e){}
}
const qs=[],addQ=q=>{if(q&&q.trim()){const k=norm(q);if(!qs.some(x=>norm(x)===k))qs.push(q.trim())}};
addQ(a.alias);addQ(a.title);
const clean=(a.title||'').replace(/\s*\([^)]*\)\s*/g,' ').replace(/\s+/g,' ').trim();addQ(clean);
const par=(a.title||'').match(/\(([^)]+)\)/);if(par?.[1])addQ(par[1]);
const al=AL[norm(clean)]||AL[norm(a.title)];addQ(al);
const nc=norm(clean);
if(!al){for(const k in AL){if(k.length>4&&(nc.includes(k)||k.includes(nc))){addQ(AL[k]);break}}}
let best=null,bestSc=0;
for(const q of qs.slice(0,2)){
try{const md=await sAni(q);md.forEach(c=>{const sc=scoreCand(c,[q,...qs]);if(sc>bestSc){bestSc=sc;best=c}});if(bestSc>=80)break}catch(e){}
}
if(bestSc<70){
tr=await translatePt(clean||a.title);
if(tr){addQ(tr);const al2=AL[norm(tr)];if(al2)addQ(al2);try{const md=await sAni(tr);md.forEach(c=>{const sc=scoreCand(c,qs);if(sc>bestSc){bestSc=sc;best=c}})}catch(e){}}
}
if(best&&bestSc>=70){await applyCand(a,best);toast('Dados atualizados')}
else if(manual){
let list=[];
try{const jk=await sJik(clean||a.title||tr);list=jk}catch(e){}
if(typeof openPicker==='function')openPicker(id,clean||a.title,list,tr);
}
}catch(e){if(manual)toast('Não encontrado')}
finally{delete loading[id];render()}
}
function altM(id){if(typeof openPicker==='function'){const a=animes.find(x=>x.id===id);openPicker(id,a?a.title:'',[],'')}}
