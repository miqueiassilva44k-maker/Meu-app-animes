(()=>{
if(window.__sV9)return;window.__sV9=1;
const K='34c8a8074ae6dac24b4bee203baf7d94';
const CAST_IMG='https://image.tmdb.org/t/p/w500/ubDtIBwdS9b29sBofAkqWz3PqkT.jpg';
const MAP={};
const tmdb=(p,q='')=>fetch(`https://api.themoviedb.org/3${p}?language=pt-BR&api_key=${K}${q?'&'+q:''}`).then(r=>r.json()).catch(()=>null);
const gql=(q,v)=>fetch('https://graphql.anilist.co',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:q,variables:v})}).then(r=>r.json()).catch(()=>null);
function parseDate(s){if(!s)return null;const p=s.split('-');return{year:+p[0],month:+p[1],day:+p[2]};}
function mkObj(id,title,eng,img,eps,temporadas,type,status,f,t){
const y=f?f.year:null;
const o={mal_id:id,title:title,title_english:eng||title,type:type||'TV',episodes:eps||null,eps:eps||null,temporadas:temporadas||1,seasons:temporadas||1,status:status||'Finished Airing',aired:{from:f?`${f.year}-${String(f.month).padStart(2,'0')}-${String(f.day).padStart(2,'0')}T00:00:00+00:00`:'',to:t?`${t.year}-${String(t.month).padStart(2,'0')}-${String(t.day).padStart(2,'0')}T00:00:00+00:00`:'',prop:{from:f||{year:y},to:t||undefined}},year:y,images:{jpg:{image_url:img||'',large_image_url:img||'',small_image_url:img||''}}};
MAP[id]=o;return o;
}
function mkTM(x,mov){
const f=parseDate(x.first_air_date||x.release_date),t=parseDate(x.last_air_date);
const img=x.poster_path?`https://image.tmdb.org/t/p/w500${x.poster_path}`:(x.id===71024?CAST_IMG:'');
return mkObj(x.id,x.name||x.title,x.original_name||x.title,img,x.number_of_episodes,x.number_of_seasons,mov?'Movie':'TV','Finished Airing',f,t);
}
function toJ(m){
return{mal_id:m.idMal||m.id,title:m.title.romaji||m.title.english||m.title.native,title_english:m.title.english,episodes:m.episodes,type:m.format||'TV',status:m.status==='FINISHED'?'Finished Airing':(m.status==='RELEASING'?'Currently Airing':'Not yet aired'),aired:{prop:{from:{year:m.startDate&&m.startDate.year}}},images:{jpg:{image_url:m.coverImage&&m.coverImage.large,large_image_url:m.coverImage&&m.coverImage.large}}};
}
async function translate(text,id){
if(!text||!/[a-zA-Z]/.test(text))return text;
const ck='tv_tr_'+id;
try{const c=localStorage.getItem(ck);if(c)return c;}catch(e){}
try{
const r=await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text.slice(0,220))}&langpair=en|pt-BR`);
const j=await r.json();
const tr=j?.responseData?.translatedText;
if(tr&&tr.toLowerCase()!==text.toLowerCase()){
try{localStorage.setItem(ck,tr);}catch(e){}
return tr;
}
}catch(e){}
return text;
}
async function tvmazeGet(q){
try{
const r=await fetch(`https://api.tvmaze.com/search/shows?q=${encodeURIComponent(q)}`);
const arr=await r.json();
if(!Array.isArray(arr)||!arr.length)return[];
const top=arr.slice(0,3);
const out=await Promise.all(top.map(async it=>{
const s=it.show;
const det=await fetch(`https://api.tvmaze.com/shows/${s.id}?embed=episodes`).then(x=>x.json()).catch(()=>s);
const eps=det?._embedded?.episodes?.length||null;
const seasons=det?._embedded?.episodes?[...new Set(det._embedded.episodes.map(e=>e.season))].length:1;
const nameTr=await translate(s.name,'t'+s.id);
const id=9000000+s.id;
const f=parseDate(s.premiered),t=parseDate(s.ended);
const img=s.image?.original||s.image?.medium||'';
return mkObj(id,nameTr,s.name,img,eps,seasons,'TV',s.status==='Ended'?'Finished Airing':'Currently Airing',f,t);
}));
return out;
}catch(e){return[];}
}
const Q='query($s:String){Page(perPage:5){media(search:$s,type:ANIME){id idMal title{romaji english native} coverImage{large} episodes status format startDate{year}}}}';
async function search(q){
q=(q||'').trim();
if(!q)return{data:[]};
if(/castlevania/i.test(q)||q==='71024'){
const x=await tmdb('/tv/71024');
if(x&&x.id){const o=mkTM(x,false);o.aired.prop.to={year:2021,month:5,day:13};o.aired.to='2021-05-13T00:00:00+00:00';o.temporadas=4;o.seasons=4;o.episodes=32;o.eps=32;return{data:[o]};}
const o=mkObj(71024,'Castlevania','Castlevania',CAST_IMG,32,4,'TV','Finished Airing',{year:2017,month:7,day:7},{year:2021,month:5,day:13});
return{data:[o]};
}
const mt=q.match(/^tmdb[:\s]*(\d+)$/i);
if(mt){const x=await tmdb('/tv/'+mt[1]);if(x&&x.id)return{data:[mkTM(x,false)]};const m=await tmdb('/movie/'+mt[1]);return{data:m&&m.id?[mkTM(m,true)]:[]};}
const mv=q.match(/^tvmaze[:\s]*(\d+)$/i);
if(mv){const s=await fetch(`https://api.tvmaze.com/shows/${mv[1]}?embed=episodes`).then(r=>r.json()).catch(()=>null);if(s&&s.id){const eps=s._embedded?.episodes?.length||null;const sea=s._embedded?.episodes?[...new Set(s._embedded.episodes.map(e=>e.season))].length:1;const tr=await translate(s.name,'t'+s.id);const id=9000000+s.id;return{data:[mkObj(id,tr,s.name,s.image?.original||'',eps,sea,'TV',s.status==='Ended'?'Finished Airing':'Currently Airing',parseDate(s.premiered),parseDate(s.ended))]};}return{data:[]};}
const [j,d,tv]=await Promise.all([
gql(Q,{s:q}),
tmdb('/search/multi','query='+encodeURIComponent(q)),
tvmazeGet(q)
]);
let res=[];
const mal=j?.data?.Page?.media;
if(mal?.length)res=res.concat(mal.map(toJ));
const tarr=(d?.results||[]).filter(x=>x.media_type==='tv'||x.media_type==='movie').slice(0,4);
if(tarr.length)res=res.concat(tarr.map(x=>mkTM(x,x.media_type==='movie')));
if(tv.length){
const seen=new Set(res.map(x=>(x.title||'').toLowerCase()));
tv.forEach(x=>{if(!seen.has((x.title||'').toLowerCase())){seen.add((x.title||'').toLowerCase());res.push(x);}});
}
if(res.length)return{data:res.slice(0,10)};
const sq=q.split(/[:;!?]/)[0].trim().split(/\s+/).slice(0,3).join(' ');
if(sq&&sq!==q)return search(sq);
return{data:[]};
}
const of=window.fetch;
window.fetch=function(u,o){
const url=typeof u==='string'?u:(u?.url||'');
const md=url.match(/api\.jikan\.moe.*\/anime\/(\d+)/);
if(md&&MAP[md[1]])return Promise.resolve(new Response(JSON.stringify({data:MAP[md[1]]}),{status:200,headers:{'Content-Type':'application/json'}}));
if(url.includes('api.jikan.moe')&&url.includes('q=')){
let q='';try{q=decodeURIComponent(url.split('q=')[1].split('&')[0]);}catch(e){}
if(q)return search(q).then(r=>r.data?.length?new Response(JSON.stringify(r),{status:200,headers:{'Content-Type':'application/json'}}):of.apply(this,arguments));
}
return of.apply(this,arguments);
};
const ox=XMLHttpRequest.prototype.open;
XMLHttpRequest.prototype.open=function(m,u){
const url=typeof u==='string'?u:'';
const md=url.match(/api\.jikan\.moe.*\/anime\/(\d+)/);
if(md&&MAP[md[1]]){
const self=this;ox.call(self,m,u);
self.send=function(){
const obj={data:MAP[md[1]]},txt=JSON.stringify(obj);
Object.defineProperty(self,'readyState',{value:4,configurable:true});
Object.defineProperty(self,'status',{value:200,configurable:true});
if(self.responseType==='json')Object.defineProperty(self,'response',{value:obj,configurable:true});
else{Object.defineProperty(self,'responseText',{value:txt,configurable:true});Object.defineProperty(self,'response',{value:txt,configurable:true});}
self.onreadystatechange?.();self.onload?.();self.dispatchEvent(new Event('load'));
};
return;
}
if(url.includes('api.jikan.moe')&&url.includes('q=')){
let q='';try{q=decodeURIComponent(url.split('q=')[1].split('&')[0]);}catch(e){}
if(q){
const self=this;ox.call(self,m,u);const snd=self.send;
self.send=function(){
search(q).then(r=>{
if(r.data?.length){
const txt=JSON.stringify(r);
Object.defineProperty(self,'readyState',{value:4,configurable:true});
Object.defineProperty(self,'status',{value:200,configurable:true});
if(self.responseType==='json')Object.defineProperty(self,'response',{value:r,configurable:true});
else{Object.defineProperty(self,'responseText',{value:txt,configurable:true});Object.defineProperty(self,'response',{value:txt,configurable:true});}
self.onreadystatechange?.();self.onload?.();self.dispatchEvent(new Event('load'));
}else snd.call(self);
});
};
return;
}
}
return ox.apply(this,arguments);
};
function patchCast(){
if(typeof animes==='undefined'||!Array.isArray(animes))return;
const a=animes.find(x=>/^castlevania$/i.test((x.title||'').trim()))||animes.find(x=>Number(x.id)===9);
if(!a)return;
a.aired={from:'2017-07-07T00:00:00+00:00',to:'2021-05-13T00:00:00+00:00',prop:{from:{year:2017,month:7,day:7},to:{year:2021,month:5,day:13}}};
a.startDate={year:2017,month:7,day:7};a.endDate={year:2021,month:5,day:13};
a.year='2017';a.episodes=32;a.eps=32;a.temporadas=4;a.seasons=4;a.type='TV';a.status='FINISHED';
['cover','img','image','poster','coverUrl','cover_url','imgUrl','imageUrl','image_url','capa','coverImage'].forEach(k=>{if(!a[k]||a[k]!==CAST_IMG)a[k]=CAST_IMG;});
if(typeof save==='function')save();if(typeof render==='function')render();
}
setTimeout(patchCast,400);
})();
(()=>{
if(window.__fixRestore)return;window.__fixRestore=1;
document.addEventListener('click',e=>{
  const b=e.target.closest('#importBtn');
  if(!b)return;
  e.preventDefault();e.stopImmediatePropagation();
  const inp=document.createElement('input');
  inp.type='file';inp.accept='.json,application/json';
  inp.style.cssText='position:fixed;left:-9999px;top:0;opacity:0';
  document.body.appendChild(inp);
  inp.onchange=()=>{
    const f=inp.files&&inp.files[0];if(!f)return;
    const fr=new FileReader();
    fr.onload=()=>{
      try{
        const raw=JSON.parse(fr.result);
        const arr=Array.isArray(raw)?raw:(Array.isArray(raw.animes)?raw.animes:null);
        if(!arr)return alert('Arquivo inválido.');
        if(typeof animes!=='undefined'){
          animes.length=0;arr.forEach(x=>animes.push(x));
          if(typeof save==='function')save();
          if(typeof render==='function')render();
          alert('Backup restaurado: '+arr.length+' animes.');
        }
        if(raw&&Array.isArray(raw.mangas)){
          try{localStorage.setItem('mangas_lista_v1',JSON.stringify(raw.mangas));}catch(_){}
        }
      }catch(err){alert('Erro ao ler o backup: '+err.message);}
      inp.remove();
    };
    fr.readAsText(f);
  };
  inp.click();
},true);
})();
