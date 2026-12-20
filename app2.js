Object.assign(AL,{
'ataque dos titas':'Attack on Titan','ataque dos titãs':'Attack on Titan','a viagem de chihiro':'Spirited Away','o castelo animado':"Howl's Moving Castle",'a princesa mononoke':'Princess Mononoke','meu vizinho totoro':'My Neighbor Totoro','a voz do silencio':'A Silent Voice','a voz do silêncio':'A Silent Voice','seu nome':'Your Name','cacador de demonios':'Kimetsu no Yaiba','caçador de demônios':'Kimetsu no Yaiba','demon slayer':'Kimetsu no Yaiba','feiticeiro jujutsu':'Jujutsu Kaisen','cavaleiros do zodiaco':'Saint Seiya','cavaleiros do zodíaco':'Saint Seiya','one piece':'One Piece','naruto shippuden':'Naruto: Shippuuden','irmaos alquimistas':'Fullmetal Alchemist: Brotherhood','pelo prisma do amor':'Yagate Kimi ni Naru','bloom into you':'Yagate Kimi ni Naru','ousama ranking':'Ousama Ranking','ranking of kings':'Ousama Ranking','o ranking do rei':'Ousama Ranking','rei ranking':'Ousama Ranking','nanatsu no taizai':'Nanatsu no Taizai','the seven deadly sins':'Nanatsu no Taizai','os sete pecados capitais':'Nanatsu no Taizai','tate no yuusha':'Tate no Yuusha no Nariagari','shield hero':'Tate no Yuusha no Nariagari','heroi do escudo':'Tate no Yuusha no Nariagari','herói do escudo':'Tate no Yuusha no Nariagari','to your eternity':'Fumetsu no Anata e','how to keep a mummy':'Miira no Kaikata','sono bisque doll':'Sono Bisque Doll wa Koi wo Suru','my dress up darling':'Sono Bisque Doll wa Koi wo Suru','fire force':'Enen no Shouboutai','enen no shouboutai':'Fire Force','chivalry of a failed knight':'Rakudai Kishi no Cavalry','cavaleiro do fracasso':'Rakudai Kishi no Cavalry','danmachi':'Dungeon ni Deai o Motomeru no wa Machigatteiru Darou ka?','dungeon ni deai':'Dungeon ni Deai o Motomeru no wa Machigatteiru Darou ka?','full time magister':'Quanzhi Fashi','quanzi fashi':'Quanzhi Fashi','quanzhi fashi':'Quanzhi Fashi','versatile mage':'Quanzhi Fashi','slime 300':'Slime Taoshite 300-Nen, Shinarai Uhi ni Level Max ni nattemashita','takt op destiny':'Takt Op. Destiny','takt op':'Takt Op. Destiny','sounds of life':'Kono Oto Tomare!: Sounds of Life','your lie in april':'Shigatsu wa Kimi no Uso','kaiju no 8':'Kaiju No. 8','kaiju no eight':'Kaiju No. 8','frieren':'Sousou no Frieren','dragon quest':'Dragon Quest: Dai no Daibouken','dai no daibouken':'Dragon Quest: Dai no Daibouken','dxd':'High School DxD','chainsaw man':'Chainsaw Man','boku no hero':'Boku no Hero Academia','my hero academia':'Boku no Hero Academia','bnha':'Boku no Hero Academia','shingeki no kyojin':'Attack on Titan','aot':'Attack on Titan','one punch man':'One Punch Man'
});
async function translatePt(t){t=(t||'').trim();if(!t)return'';try{const c=new AbortController(),to=setTimeout(()=>c.abort(),4000);const r=await fetch('https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=en&dt=t&q='+encodeURIComponent(t),{signal:c.signal});clearTimeout(to);if(r.ok){const j=await r.json(),out=(j&&j[0]||[]).map(x=>x&&x[0]||'').join('').trim();if(out&&norm(out)!==norm(t))return out}}catch(e){}return''}
async function gql2(q,v){for(let t=0;t<3;t++){try{const r=await fetch('https://graphql.anilist.co',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:q,variables:v})});if(r.status===429){await new Promise(x=>setTimeout(x,1500*(t+1)));continue}if(!r.ok)throw 0;return r.json()}catch(e){if(t===2)throw e;await new Promise(x=>setTimeout(x,600))}}throw 0}
const Q1='query($s:String){Page(perPage:8){media(search:$s,type:ANIME){id format episodes duration status season seasonYear startDate{year month day} endDate{year month day} title{romaji english native userPreferred} synonyms}}}';
const Q2='query($ids:[Int]){Page(perPage:25){media(id_in:$ids,type:ANIME){id format episodes duration status season seasonYear startDate{year month day} endDate{year month day} relations{edges{relationType node{id format episodes type}}}}}}';
const QID='query($id:Int){Media(id:$id,type:ANIME){id format episodes duration status season seasonYear startDate{year month day} endDate{year month day} relations{edges{relationType node{id format episodes type}}}}}}';
const mapF=f=>{const m={TV:'TV',TV_SHORT:'TV_SHORT',MOVIE:'MOVIE',OVA:'OVA',ONA:'ONA',SPECIAL:'SPECIAL',MUSIC:'MUSIC',Movie:'MOVIE',Special:'SPECIAL',Music:'MUSIC',movie:'MOVIE',special:'SPECIAL',music:'MUSIC'};return m[f]||String(f||'').toUpperCase()};
const mapS=s=>{const m={'Finished Airing':'FINISHED','Currently Airing':'RELEASING','Not yet aired':'NOT_YET_RELEASED',finished:'FINISHED',current:'RELEASING',upcoming:'NOT_YET_RELEASED',tba:'NOT_YET_RELEASED',unreleased:'NOT_YET_RELEASED',FINISHED:'FINISHED',RELEASING:'RELEASING',NOT_YET_RELEASED:'NOT_YET_RELEASED',CANCELLED:'CANCELLED',HIATUS:'HIATUS'};return m[s]||''};
async function sAni(q){const j=await gql2(Q1,{s:q}),arr=j?.data?.Page?.media||[];return arr.map(m=>({src:'anilist',id:m.id,anilistId:m.id,mainTitle:m.title?.userPreferred||m.title?.romaji||m.title?.english||'',titles:[m.title?.romaji,m.title?.english,m.title?.native,m.title?.userPreferred,...(m.synonyms||[])].filter(Boolean),format:m.format||'',episodes:m.episodes||'',duration:m.duration||'',status:m.status||'',season:m.season||'',year:m.seasonYear||m.startDate?.year||'',startDate:m.startDate,endDate:m.endDate,raw:m}))}
async function sJik(q){const r=await fetch('https://api.jikan.moe/v4/anime?q='+encodeURIComponent(q)+'&limit=8&sfw=true');if(!r.ok)throw 0;const j=await r.json();return (j?.data||[]).map(x=>({src:'jikan',id:x.mal_id,malId:x.mal_id,mainTitle:x.title_english||x.title||'',titles:[x.title,x.title_english,x.title_japanese,...((x.titles||[]).map(t=>t.title))].filter(Boolean),format:mapF(x.type),episodes:x.episodes||'',duration:x.duration||'',status:mapS(x.status),season:(x.season||'').toUpperCase(),year:x.year||x.aired?.prop?.from?.year||'',startDate:x.aired?.from,endDate:x.aired?.to,raw:x}))}
function bg(s){const b=new Set();for(let i=0;i<s.length-1;i++)b.add(s.slice(i,i+2));return b}
function sim(a,b){a=norm(a);b=norm(b);if(!a||!b)return 0;if(a===b)return 1;if(a.includes(b)||b.includes(a))return .85;const ba=bg(a),bb=bg(b);let it=0;ba.forEach(x=>{if(bb.has(x))it++});const dice=(2*it)/(ba.size+bb.size||1);const wa=new Set(a.split(' ')),wb=new Set(b.split(' '));let wi=0;wa.forEach(w=>{if(w.length>1&&wb.has(w))wi++});return Math.max(dice*.8,wi/(wa.size+wb.size-wi||1))}
function scoreCand(c,qs){let best=0;const ts=(c.titles||[]).map(norm).filter(Boolean);qs.forEach(q=>{const qn=norm(q);if(!qn)return;ts.forEach(t=>{let s=0;if(t===qn)s=120;else if(t.includes(qn)||qn.includes(t))s=85+Math.min(10,t.length/10);else s=Math.round(sim(qn,t)*60);if(s>best)best=s})});const f=String(c.format||'');if(f==='TV'||f==='TV_SHORT')best+=6;else if(f==='MOVIE')best+=5;else if(f==='ONA')best+=4;else if(f==='OVA')best+=2;return best}
function dedupC(arr){const m=new Map();arr.forEach(c=>{const k=(c.anilistId?'a'+c.anilistId:'')||(c.malId?'m'+c.malId:'')||norm(c.mainTitle);if(!m.has(k))m.set(k,c);else{const e=m.get(k);if(!e.episodes&&c.episodes)e.episodes=c.episodes}});return[...m.values()]}
async function getAniById(id){const j=await gql2(QID,{id});return j?.data?.Media||null}
const dNum=d=>!d?0:(d.year||0)*10000+(d.month||0)*100+(d.day||0);
async function expS(m){
const mf=m.format||'';
if(mf==='MOVIE')return{seasons:'0',eps:String(m.episodes||''),startDate:m.startDate||null,endDate:m.endDate||null,status:m.status||'FINISHED',year:m.seasonYear||m.startDate?.year||'',season:m.season||'',duration:m.duration||''};
const okF=f=>mf==='TV'||mf==='TV_SHORT'?f==='TV'||f==='TV_SHORT':mf==='ONA'?f==='ONA'||f==='TV'||f==='TV_SHORT':mf==='OVA'?f==='OVA'||f==='TV'||f==='TV_SHORT':f===mf;
const okR=r=>['SEQUEL','PREQUEL','PARENT','ALTERNATIVE','SIDE_STORY','SPIN_OFF'].includes(r);
const map=new Map();map.set(m.id,m);
let front=[m];
for(let d=0;d<5&&front.length;d++){
const next=[],ids=[];
front.forEach(x=>{if(!x?.relations?.edges)return;x.relations.edges.forEach(e=>{if(!okR(e.relationType))return;const n=e.node;if(n&&n.type==='ANIME'&&okF(n.format)&&!map.has(n.id)){map.set(n.id,n);next.push(n);ids.push(n.id)}})});
if(!ids.length){front=next;continue}
try{const j=await gql2(Q2,{ids:ids.slice(0,25)}),arr=j?.data?.Page?.media||[];
arr.forEach(mm=>{const cur=map.get(mm.id);if(cur)Object.assign(cur,mm,{relations:mm.relations||cur.relations});if(mm.relations?.edges)mm.relations.edges.forEach(e=>{if(!okR(e.relationType))return;const n=e.node;if(n&&n.type==='ANIME'&&okF(n.format)&&!map.has(n.id)){map.set(n.id,n);next.push(n)})});
}catch(e){}
front=next;
}
let sc=0,ep=0,earliest=null,latestEnd=null,anyRel=false,anyUp=false,anyHi=false,latestStart=null,latestNode=null;
map.forEach(n=>{
if(!n||!okF(n.format))return;
sc++;
const x=parseInt(n.episodes,10);if(!isNaN(x)&&x>0)ep+=x;
const sd=n.startDate,ed=n.endDate,sdn=dNum(sd),edn=dNum(ed);
if(sdn>0&&(!earliest||sdn<dNum(earliest)))earliest=sd;
if(edn>0&&(!latestEnd||edn>dNum(latestEnd)))latestEnd=ed;
if(sdn>0&&(!latestStart||sdn>dNum(latestStart))){latestStart=sd;latestNode=n}
if(n.status==='RELEASING')anyRel=true;else if(n.status==='NOT_YET_RELEASED')anyUp=true;else if(n.status==='HIATUS')anyHi=true;
});
const status=anyRel?'RELEASING':anyUp?'NOT_YET_RELEASED':anyHi?'HIATUS':'FINISHED';
const sd=earliest||m.startDate||null;
return{seasons:String(sc||1),eps:String(ep>0?ep:(m.episodes||'')),startDate:sd,endDate:(status==='FINISHED'?latestEnd:null),status,year:sd&&sd.year?String(sd.year):(m.seasonYear?String(m.seasonYear):''),season:latestNode?.season||m.season||'',duration:latestNode?.duration||m.duration||''};
}
async function applyCand(a,c){
a.format=mapF(c.format)||a.format||'';
if(c.anilistId){
a.anilistId=c.anilistId;
try{const f=await getAniById(c.anilistId);if(f){const cs=await expS(f);a.format=f.format||a.format;a.episodes=cs.eps;a.seasons=cs.seasons;a.duration=cs.duration;a.status=cs.status;a.season=cs.season;a.year=cs.year;a.startDate=fmtD(cs.startDate);a.endDate=cs.endDate?fmtD(cs.endDate):''}}catch(e){}
}else if(c.malId){
a.malId=c.malId;
let s='1',st=mapS(c.status)||a.status||'FINISHED',sd=c.startDate,ed=c.endDate,ep=c.episodes||a.episodes||'';
try{const r=await fetch('https://api.jikan.moe/v4/anime/'+c.malId+'/relations');if(r.ok){const rj=await r.json(),ids=new Set([c.malId]);(rj?.data||[]).forEach(x=>{if(['Sequel','Prequel','Parent'].includes(x.relation))(x.entry||[]).forEach(e=>{if(e.type==='TV'||e.type==='TV Short'||(a.format==='ONA'&&e.type==='ONA'))ids.add(e.mal_id)})});const arr=[...ids];s=String(arr.length);const dets=await Promise.all(arr.slice(0,4).map(id=>fetch('https://api.jikan.moe/v4/anime/'+id).then(x=>x.ok?x.json():null).then(x=>x?.data||null).catch(()=>null)));let totEp=0,eS=null,lE=null,rel=false,up=false,hi=false;dets.forEach(d=>{if(!d)return;const x=parseInt(d.episodes,10);if(!isNaN(x)&&x>0)totEp+=x;const af=d.aired?.from,at=d.aired?.to;if(af&&(!eS||new Date(af)<new Date(eS)))eS=af;if(at&&(!lE||new Date(at)>new Date(lE)))lE=at;const stt=mapS(d.status);if(stt==='RELEASING')rel=true;else if(stt==='NOT_YET_RELEASED')up=true;else if(stt==='HIATUS')hi=true});if(totEp)ep=String(totEp);sd=eS||sd;st=rel?'RELEASING':up?'NOT_YET_RELEASED':hi?'HIATUS':st;ed=(st==='FINISHED'&&lE)?lE:ed}}catch(e){}
a.seasons=a.format==='MOVIE'?'':s;a.episodes=ep;a.status=st;a.startDate=fmtD(sd)||a.startDate||'';a.endDate=(st==='FINISHED')?(fmtD(ed)||a.endDate||''):'';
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
try{const f=await getAniById(a.anilistId);if(f){const cs=await expS(f);a.format=f.format||'';a.episodes=cs.eps;a.seasons=cs.seasons;a.duration=cs.duration;a.status=cs.status;a.season=cs.season;a.year=cs.year;a.startDate=fmtD(cs.startDate);a.endDate=cs.endDate?fmtD(cs.endDate):'';save();toast('Dados atualizados');return}}catch(e){}
}
const qs=[],addQ=q=>{if(q&&q.trim()){const k=norm(q);if(!qs.some(x=>norm(x)===k))qs.push(q.trim())}};
addQ(a.alias);addQ(a.title);
const clean=(a.title||'').replace(/\s*\([^)]*\)\s*/g,' ').replace(/\s+/g,' ').trim();addQ(clean);
const par=(a.title||'').match(/\(([^)]+)\)/);if(par?.[1])addQ(par[1]);
const al=AL[norm(clean)]||AL[norm(a.title)];addQ(al);
const nc=norm(clean);
if(!al){for(const k in AL){if(k.length>4&&(nc.includes(k)||k.includes(nc))){addQ(AL[k]);break}}}
let all=[];
const collect=async list=>{const res=await Promise.allSettled(list.flatMap(q=>[sAni(q),sJik(q)]));res.forEach(r=>{if(r.status==='fulfilled'&&Array.isArray(r.value))all=all.concat(r.value)})};
await collect(qs.slice(0,2));
let uniq=dedupC(all),scored=uniq.map(c=>({c,sc:scoreCand(c,qs)})).sort((x,y)=>y.sc-x.sc);
if(!scored.length||scored[0].sc<70){tr=await translatePt(clean||a.title);if(tr){addQ(tr);const al2=AL[norm(tr)];if(al2)addQ(al2);await collect([tr]);uniq=dedupC(all);scored=uniq.map(c=>({c,sc:scoreCand(c,qs)})).sort((x,y)=>y.sc-x.sc)}}
if(scored.length&&scored[0].sc>=75){await applyCand(a,scored[0].c);toast('Dados atualizados')}
else if(typeof openPicker==='function')openPicker(id,clean||a.title,scored.map(x=>x.c),tr);
}catch(e){toast('Não encontrado');if(typeof openPicker==='function')openPicker(id,a.title,[],tr)}
finally{delete loading[id];render()}
}
function altM(id){if(typeof openPicker==='function'){const a=animes.find(x=>x.id===id);openPicker(id,a?a.title:'',[],'')}}
