async function translatePt(t){t=(t||'').trim();if(!t)return'';try{const c=new AbortController(),to=setTimeout(()=>c.abort(),3500);const r=await fetch('https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=en&dt=t&q='+encodeURIComponent(t),{signal:c.signal});clearTimeout(to);if(r.ok){const j=await r.json(),out=(j&&j[0]||[]).map(x=>x&&x[0]||'').join('').trim();if(out&&norm(out)!==norm(t))return out}}catch(e){}return''}
async function gql2(q,v){
for(let t=0;t<4;t++){
try{
const r=await fetch('https://graphql.anilist.co',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:q,variables:v})});
if(r.status===429){const ra=parseInt(r.headers.get('retry-after')||'0',10);const w=ra?ra*1000:1500*(t+1);await new Promise(x=>setTimeout(x,w));continue}
if(!r.ok)throw new Error('HTTP '+r.status);
return r.json();
}catch(e){if(t===3)throw e;await new Promise(x=>setTimeout(x,800*(t+1)))}
}
throw 0;
}
const F_CORE='id type format episodes duration status season seasonYear startDate{year month day} endDate{year month day} title{romaji english native userPreferred}';
const F_REL2='id type format episodes status seasonYear startDate{year month day} endDate{year month day} title{romaji english}';
const QID='query($id:Int){Media(id:$id,type:ANIME){'+F_CORE+' synonyms relations{edges{relationType node{'+F_CORE+' relations{edges{relationType node{'+F_REL2+'}}}}}}}}';
const Q2='query($ids:[Int]){Page(perPage:20){media(id_in:$ids,type:ANIME){'+F_CORE+' relations{edges{relationType node{'+F_CORE+' relations{edges{relationType node{'+F_REL2+'}}}}}}}}}}';
const Q1='query($s:String){Page(perPage:5){media(search:$s,type:ANIME){'+F_CORE+' synonyms}}}';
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
const NW={first:1,second:2,third:3,fourth:4,fifth:5,sixth:6,seventh:7,eighth:8,ninth:9,tenth:10,primeiro:1,segundo:2,terceiro:3,quarto:4,quinto:5,sexto:6,setimo:7,oitavo:8,nono:9,decimo:10};
const ROM={ii:2,iii:3,iv:4,v:5,vi:6,vii:7,viii:8,ix:9,x:10};
const titleOf=n=>(n&&n.title&&(n.title.romaji||n.title.english||n.title.userPreferred||n.title.native))||'';
function parseInfo(n){
const raw=titleOf(n);
let t=raw.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const isRecap=/\b(recap|summary|special|movie|film|gekijouban|ova|oad|picture drama|mini anime|short|pilot)\b|总集|番外/.test(t);
let part=0,season=0,isFinal=false,m;
if((m=t.match(/\b(?:part|parte|cour)\s*([1-9]|ii|iii|iv|v|vi|vii|viii|ix|x)\b/)))part=NW[m[1]]||ROM[m[1]]||parseInt(m[1],10)||1;
if(!part&&(m=t.match(/\b(?:first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth)\s*(?:part|cour)\b/)))part=NW[m[1]];
if(!part&&(m=t.match(/\b([1-9])(?:st|nd|rd|th)\s*cour\b/)))part=+m[1];
let base=t.replace(/\b(?:part|parte|cour)\s*([1-9]|ii|iii|iv|v|vi|vii|viii|ix|x)\b/g,' ').replace(/\b(?:first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth)\s*(?:part|cour)\b/g,' ').replace(/\b[1-9](?:st|nd|rd|th)\s*cour\b/g,' ');
if(/\bthe\s+final\s+season\b|\bfinal\s+season\b|\bfinal\s+chapters?\b|\bkanketsu[- ]?hen\b/.test(base)){
isFinal=true;
base=base.replace(/\bthe\s+final\s+season\b.*$/,' ').replace(/\bfinal\s+season\b.*$/,' ').replace(/\bfinal\s+chapters?\b.*$/,' ').replace(/\bkanketsu[- ]?hen\b.*$/,' ');
}
if((m=base.match(/\b(?:season|temporada)\s*(\d+)\b/)))season=+m[1];
else if((m=base.match(/\b(\d+)(?:st|nd|rd|th)\s*season\b/)))season=+m[1];
else if((m=base.match(/\b(\d+)\s*ª?\s*temporada\b/)))season=+m[1];
else if((m=base.match(/\b(?:season|temporada)\s*(first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth)\b/)))season=NW[m[1]];
else if((m=base.match(/\b(first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth)\s*season\b/)))season=NW[m[1]];
base=base.replace(/\b(?:season|temporada)\s*(\d+|first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth)\b/g,' ').replace(/\b(\d+)(?:st|nd|rd|th)\s*season\b/g,' ').replace(/\b(\d+)\s*ª?\s*temporada\b/g,' ').replace(/\b(first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth)\s*season\b/g,' ');
if(!season){const tk=base.trim().split(/\s+/),last=tk[tk.length-1]||'';if(ROM[last]){season=ROM[last];tk.pop();base=tk.join(' ')}else if(/^([2-9]|1[0-5])(st|nd|rd|th)$/.test(last)){season=+last.replace(/\D/g,'');tk.pop();base=tk.join(' ')}else if(/^([2-9]|1[0-5])$/.test(last)&&tk.length>1){season=+last;tk.pop();base=tk.join(' ')}}
if(!season&&/\br2\b/.test(base)){season=2;base=base.replace(/\br2\b/g,' ')}
if(/\bkaigyoku[- ]?hen\b|\bgyoketsu[- ]?hen\b/.test(base)){if(/\bgyoketsu/.test(base))part=part||2;else part=part||1;base=base.replace(/jujutsu kaisen.*$/,'jujutsu kaisen');season=2}
base=base.replace(/[^a-z0-9]+/g,' ').trim();
if(!base)base=t.replace(/[^a-z0-9]+/g,' ').trim();
if(!season)season=1;
return{base,season,part,isFinal,isRecap,raw};
}
function okRelT(r){return ['SEQUEL','PREQUEL','PARENT'].includes(r)}
function okFmt(n,mf){const f=n.format||'';if(mf==='OVA')return f==='OVA';if(mf==='MOVIE')return f==='MOVIE';return f==='TV'||f==='TV_SHORT'||f==='ONA'}
async function expandTree(root){
const map=new Map();
const merge=(n)=>{
if(!n||!n.id||n.type!=='ANIME')return false;
if(map.has(n.id)){const cur=map.get(n.id);if(n.relations&&n.relations.edges&&(!cur.relations||!cur.relations.edges))cur.relations=n.relations;if(n.episodes&&!cur.episodes)cur.episodes=n.episodes;if(n.status&&!cur.status)cur.status=n.status;if(n.startDate&&!cur.startDate)cur.startDate=n.startDate;if(n.endDate&&!cur.endDate)cur.endDate=n.endDate;return false}
map.set(n.id,n);return true;
};
const walk=n=>{
if(!n||!n.id)return;
merge(n);
if(n.relations&&n.relations.edges){
n.relations.edges.forEach(e=>{
if(!okRelT(e.relationType)||!e.node)return;
if(!okFmt(e.node,root.format||''))return;
const isNew=merge(e.node);
if(e.node.relations&&e.node.relations.edges)walk(e.node);
});
}
};
walk(root);
for(let r=0;r<6;r++){
const need=[];
map.forEach(n=>{if(okFmt(n,root.format||'')&&(!n.relations||!n.relations.edges)&&need.length<20)need.push(n.id)});
if(!need.length)break;
try{
const j=await gql2(Q2,{ids:need}),arr=j?.data?.Page?.media||[];
arr.forEach(mm=>{const cur=map.get(mm.id);if(cur)Object.assign(cur,mm);else map.set(mm.id,mm);walk(mm)});
need.forEach(id=>{const n=map.get(id);if(n&&(!n.relations))n.relations={edges:[]}});
}catch(e){break}
}
return map;
}
function calcFranchise(root,map){
const mf=root.format||'';
if(mf==='MOVIE'){const sd=root.startDate,ed=root.endDate;return{seasons:'0',seasonParts:'',upcoming:'',eps:String(root.episodes||''),startDate:sd,endDate:ed,status:root.status||'FINISHED',year:root.seasonYear||(sd&&sd.year)||'',season:root.season||'',duration:root.duration||''}}
const items=[];
map.forEach(n=>{if(!n||n.type!=='ANIME'||!okFmt(n,mf))return;const p=parseInfo(n);if(p.isRecap&&n.id!==root.id)return;items.push({n,p})});
if(!items.length)items.push({n:root,p:parseInfo(root)});
const maxByBase={};
items.forEach(it=>{if(!it.p.isFinal&&it.p.season>0)maxByBase[it.p.base]=Math.max(maxByBase[it.p.base]||0,it.p.season)});
items.forEach(it=>{if(it.p.isFinal){const mb=maxByBase[it.p.base]||0;it.p.season=mb>0?mb+1:1}});
const groups=new Map();
items.forEach(it=>{const key=it.p.base+'|s'+it.p.season;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(it)});
const gArr=[];
groups.forEach((arr,key)=>{
let minStart=0;
arr.forEach(it=>{const d=dNum(it.n.startDate);if(d>0&&(!minStart||d<minStart))minStart=d});
const p0=arr[0].p;
gArr.push({arr,base:p0.base,season:p0.season,minStart});
});
gArr.sort((A,B)=>{
if(A.minStart&&B.minStart&&A.minStart!==B.minStart)return A.minStart-B.minStart;
if(A.minStart&&!B.minStart)return -1;
if(!A.minStart&&B.minStart)return 1;
if(A.season!==B.season)return A.season-B.season;
return A.base.localeCompare(B.base);
});
const now=new Date();
const todayNum=now.getFullYear()*10000+(now.getMonth()+1)*100+now.getDate();
const dateStr=sd=>{if(!sd)return'';const y=sd.year,m=sd.month,d=sd.day;if(!y)return'';if(m&&d)return pad(d)+'/'+pad(m)+'/'+y;if(m)return pad(m)+'/'+y;return String(y)};
let totalEps=0,earliest=null,latestEnd=null,anyRel=false,anyUp=false,anyHi=false,launchedGroups=0,latestStart=null,latestNode=null;
const splitParts=[],upcoming=[];
gArr.forEach((grp,idx)=>{
const arr=grp.arr;
arr.sort((A,B)=>{
const pa=A.p.part||999,pb=B.p.part||999;
if(pa!==pb)return pa-pb;
const da=dNum(A.n.startDate),db=dNum(B.n.startDate);
if(da&&db&&da!==db)return da-db;
return (B.n.episodes||0)-(A.n.episodes||0);
});
let grpLaunched=false;
arr.forEach(it=>{
const n=it.n,x=parseInt(n.episodes,10);
let st=n.status||'';
const sdn=dNum(n.startDate),edn=dNum(n.endDate);
if(st==='NOT_YET_RELEASED'&&sdn>0&&sdn<=todayNum&&(!edn||edn>=todayNum)){st='RELEASING'}
if(st==='FINISHED'||st==='RELEASING'||st==='HIATUS'){
grpLaunched=true;
if(!isNaN(x)&&x>0)totalEps+=x;
if(sdn>0&&(!earliest||sdn<dNum(earliest)))earliest=n.startDate;
if(edn>0&&(!latestEnd||edn>dNum(latestEnd)))latestEnd=n.endDate;
if(sdn>0&&(!latestStart||sdn>dNum(latestStart))){latestStart=sdn;latestNode=n}
if(st==='RELEASING')anyRel=true;
else if(st==='HIATUS')anyHi=true;
}else if(st==='NOT_YET_RELEASED'){
anyUp=true;
const ds=dateStr(n.startDate)||(n.seasonYear?String(n.seasonYear):'');
const partLbl=it.p.part?(' Parte '+it.p.part):'';
const seasonLbl=(idx+1)+'ª temp.'+partLbl;
upcoming.push({txt:seasonLbl+(ds?(' em '+ds):' (data a definir)'),sdn:sdn||((n.seasonYear||9999)*10000)});
}
});
if(grpLaunched)launchedGroups++;
if(arr.length>1){
const eps=arr.map(it=>{const e=parseInt(it.n.episodes,10);return(e>0?String(e):'?')});
splitParts.push({season:idx+1,count:arr.length,eps});
}
});
const seenUp={},upTxt=[];
upcoming.sort((A,B)=>A.sdn-B.sdn);
upcoming.forEach(u=>{if(!seenUp[u.txt]){seenUp[u.txt]=1;upTxt.push(u.txt)}});
if(launchedGroups===0&&totalEps<=0){totalEps=parseInt(root.episodes,10)||0}
const status=anyRel?'RELEASING':anyUp?'NOT_YET_RELEASED':anyHi?'HIATUS':'FINISHED';
const sd=earliest||root.startDate||(root.seasonYear?{year:root.seasonYear}:null);
splitParts.sort((a,b)=>a.season-b.season);
const partsStr=splitParts.map(sp=>sp.season+'ª: '+sp.count+' partes ('+sp.eps.join('+')+' eps)').join('; ');
return{seasons:String(launchedGroups||0),seasonParts:partsStr,upcoming:upTxt.join('; '),eps:String(totalEps>0?totalEps:(launchedGroups?(root.episodes||''):'')),startDate:sd,endDate:(status==='FINISHED'?latestEnd:null),status,year:(sd&&sd.year)?String(sd.year):(root.seasonYear?String(root.seasonYear):''),season:latestNode?.season||root.season||'',duration:latestNode?.duration||root.duration||''};
}
function applyStats(a,root,cs){
a.format=root.format||a.format||'';
a.episodes=cs.eps||a.episodes||'';
a.seasons=cs.seasons||'';
a.seasonParts=cs.seasonParts||'';
a.upcoming=cs.upcoming||'';
a.duration=cs.duration||a.duration||'';
a.status=cs.status||a.status||'';
a.season=cs.season||a.season||'';
a.year=cs.year||a.year||'';
const sd=fmtD(cs.startDate);
if(sd)a.startDate=sd;else if(!a.startDate||/^\[object/i.test(String(a.startDate)))a.startDate='';
const ed=cs.endDate?fmtD(cs.endDate):'';
if(ed)a.endDate=ed;else if(cs.status!=='FINISHED')a.endDate='';
}
async function applyCand(a,c){
a.format=mapF(c.format)||a.format||'';
if(c.anilistId){
a.anilistId=c.anilistId;
try{const f=await getAniById(c.anilistId);if(f){const map=await expandTree(f);const cs=calcFranchise(f,map);applyStats(a,f,cs);if(window.__compCache){window.__compCache['a'+c.anilistId]={root:f,cs};map.forEach((v,k)=>{window.__compCache['a'+k]={root:v,cs}})}}}catch(e){}
}else if(c.malId){
a.malId=c.malId;let s='1',st=mapS(c.status)||a.status||'FINISHED',sd=c.startDate,ed=c.endDate,ep=c.episodes||a.episodes||'';
try{const r=await fetch('https://api.jikan.moe/v4/anime/'+c.malId+'/relations');if(r.ok){const rj=await r.json(),ids=new Set([c.malId]);(rj?.data||[]).forEach(x=>{if(['Sequel','Prequel','Parent'].includes(x.relation))(x.entry||[]).forEach(e=>{if(e.type==='TV'||e.type==='TV Short'||(a.format==='ONA'&&e.type==='ONA'))ids.add(e.mal_id)})});const arr=[...ids];s=String(arr.length);const dets=await Promise.all(arr.slice(0,4).map(id=>fetch('https://api.jikan.moe/v4/anime/'+id).then(x=>x.ok?x.json():null).then(x=>x?.data||null).catch(()=>null)));let totEp=0,eS=null,lE=null,rel=false,up=false,hi=false;dets.forEach(d=>{if(!d)return;const x=parseInt(d.episodes,10);if(!isNaN(x)&&x>0)totEp+=x;const af=d.aired?.from,at=d.aired?.to;if(af&&(!eS||new Date(af)<new Date(eS)))eS=af;if(at&&(!lE||new Date(at)>new Date(lE)))lE=at;const stt=mapS(d.status);if(stt==='RELEASING')rel=true;else if(stt==='NOT_YET_RELEASED')up=true;else if(stt==='HIATUS')hi=true});if(totEp)ep=String(totEp);sd=eS||sd;st=rel?'RELEASING':up?'NOT_YET_RELEASED':hi?'HIATUS':st;ed=(st==='FINISHED'&&lE)?lE:ed}}catch(e){}
a.seasons=a.format==='MOVIE'?'':s;a.seasonParts='';a.upcoming='';a.episodes=ep;a.status=st;a.startDate=fmtD(sd)||a.startDate||'';a.endDate=(st==='FINISHED')?(fmtD(ed)||a.endDate||''):'';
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
const key='a'+a.anilistId;
if(!manual&&window.__compCache&&window.__compCache[key]){applyStats(a,window.__compCache[key].root,window.__compCache[key].cs);save();return}
try{const f=await getAniById(a.anilistId);if(f){const map=await expandTree(f);const cs=calcFranchise(f,map);applyStats(a,f,cs);if(window.__compCache){window.__compCache[key]={root:f,cs};map.forEach((v,k)=>{window.__compCache['a'+k]={root:v,cs}})}save();if(!window.__silent)toast('Dados atualizados');return}}catch(e){if(!manual)throw e}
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
if(!manual)throw new Error('not found');
tr=await translatePt(clean||a.title);
if(tr){addQ(tr);const al2=AL[norm(tr)];if(al2)addQ(al2);try{const md=await sAni(tr);md.forEach(c=>{const sc=scoreCand(c,qs);if(sc>bestSc){bestSc=sc;best=c}})}catch(e){}}
}
if(best&&bestSc>=70){await applyCand(a,best);if(!window.__silent)toast('Dados atualizados')}
else if(manual){let list=[];try{list=await sJik(clean||a.title||tr)}catch(e){}if(typeof openPicker==='function')openPicker(id,clean||a.title,list,tr)}
}catch(e){if(manual)toast('Não encontrado')}
finally{delete loading[id];render()}
}
function altM(id){if(typeof openPicker==='function'){const a=animes.find(x=>x.id===id);openPicker(id,a?a.title:'',[],'')}}
