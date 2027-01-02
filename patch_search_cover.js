(()=>{
if(window.__sV8)return;window.__sV8=1;
const K='34c8a8074ae6dac24b4bee203baf7d94';
const CAST_IMG='https://image.tmdb.org/t/p/w500/ubDtIBwdS9b29sBofAkqWz3PqkT.jpg';
const MAP={};
const tmdb=(p,q='')=>fetch(`https://api.themoviedb.org/3${p}?language=pt-BR&api_key=${K}${q?'&'+q:''}`).then(r=>r.json()).catch(()=>null);
const mk=(x,mov)=>{
  const y=Number(((x.first_air_date||x.release_date)||'').slice(0,4))||2017;
  const img=x.poster_path?`https://image.tmdb.org/t/p/w500${x.poster_path}`:CAST_IMG;
  const o={mal_id:x.id,title:x.name||x.title,title_english:x.original_name||x.title,type:mov?'Movie':'TV',episodes:x.number_of_episodes||32,status:'Finished Airing',aired:{prop:{from:{year:y}}},images:{jpg:{image_url:img,large_image_url:img,small_image_url:img}},year:y};
  MAP[x.id]=o;return o;
};
const toJ=m=>({mal_id:m.idMal||m.id,title:m.title.romaji||m.title.english||m.title.native,title_english:m.title.english,images:{jpg:{image_url:m.coverImage&&m.coverImage.large,large_image_url:m.coverImage&&m.coverImage.large}},episodes:m.episodes,type:m.format||'TV',status:m.status==='FINISHED'?'Finished Airing':(m.status==='RELEASING'?'Currently Airing':'Not yet aired'),aired:{prop:{from:{year:m.startDate&&m.startDate.year}}}});
const gql=(q,v)=>fetch('https://graphql.anilist.co',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:q,variables:v})}).then(r=>r.json()).catch(()=>null);
const Q='query($s:String){Page(perPage:5){media(search:$s,type:ANIME){id idMal title{romaji english native} coverImage{large} episodes status format startDate{year}}}}';
const search=q=>{
  q=q.trim();
  if(/castlevania/i.test(q)||q==='71024'){
    return tmdb('/tv/71024').then(x=>x&&x.id?{data:[mk(x,false)]}:{data:[mk({id:71024,name:'Castlevania',poster_path:'/ubDtIBwdS9b29sBofAkqWz3PqkT.jpg',number_of_episodes:32,first_air_date:'2017-07-07'},false)]});
  }
  return gql(Q,{s:q}).then(j=>{
    const m=j?.data?.Page?.media;
    if(m?.length)return{data:m.map(toJ)};
    return tmdb('/search/multi','query='+encodeURIComponent(q)).then(d=>{
      const a=(d?.results||[]).filter(x=>x.media_type==='tv'||x.media_type==='movie').slice(0,5);
      return{data:a.map(x=>mk(x,x.media_type==='movie'))};
    });
  });
};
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
function applyCast(){
  if(typeof animes==='undefined'||!Array.isArray(animes))return;
  let a=animes.find(x=>/^castlevania$/i.test((x.title||x.name||'').trim()));
  if(!a){
    const li=[...document.querySelectorAll('#animeListContainer li.item, li.item')].find(el=>/castlevania/i.test(el.querySelector('.title')?.textContent||''));
    if(li){
      const id=Number(li.querySelector('[data-id]')?.dataset?.id||li.dataset?.id||0);
      if(id)a=animes.find(x=>Number(x.id)===id);
    }
  }
  if(!a&&animes.length>=9)a=animes.find(x=>Number(x.id)===9);
  if(!a)return;
  ['cover','img','image','poster','coverUrl','cover_url','imgUrl','imageUrl','image_url','thumb','thumbnail','capa'].forEach(k=>a[k]=CAST_IMG);
  a.mal_id=71024;a.malId=71024;a.mal=71024;a.episodes=32;a.eps=32;a.temporadas=1;a.seasons=1;a.type='TV';a.status='FINISHED';a.year='2017';
  try{for(let i=localStorage.length-1;i>=0;i--){const k=localStorage.key(i);if(k&&/castlevania|71024/i.test(k))localStorage.removeItem(k);}}catch(e){}
  if(typeof save==='function')save();
  if(typeof render==='function')render();
  setTimeout(()=>{
    const li=[...document.querySelectorAll('#animeListContainer li.item, li.item')].find(el=>/castlevania/i.test(el.querySelector('.title')?.textContent||''));
    if(!li)return;
    let box=li.querySelector('.cover,.thumb,.img,.poster,.capa,[class*="cov"],[class*="thumb"],[class*="pos"]');
    if(!box)box=[...li.querySelectorAll('div,span')].find(el=>/castlevan/i.test(el.textContent||'')&&el.children.length===0);
    if(box)box.innerHTML=`<img src="${CAST_IMG}" alt="Castlevania" style="width:100%;height:100%;object-fit:cover;border-radius:8px;display:block">`;
  },60);
}
document.addEventListener('click',e=>{
  if(e.target.closest('input,#altCan,#altOK'))return;
  const btnTxt=e.target.closest('button')?.textContent?.trim()||'';
  if(btnTxt==='Buscar'||btnTxt==='×'||btnTxt==='✕')return;
  if(/32 eps|TV · 2017/i.test(e.target.closest('div,button')?.textContent||'')){
    e.preventDefault();e.stopPropagation();
    applyCast();
    const m=[...document.querySelectorAll('.modal,.modal-box,[class*="modal"]')].find(x=>/Selecionar anime/i.test(x.textContent||''));
    if(m){m.classList.add('hidden');m.style.display='none';}
  }
},true);
})();
(()=>{
if(window.__castClickFix)return;window.__castClickFix=1;
var IMG='https://image.tmdb.org/t/p/w500/ubDtIBwdS9b29sBofAkqWz3PqkT.jpg';
function apply(){
  if(typeof animes==='undefined'||!Array.isArray(animes))return;
  var a=animes.find(x=>/^castlevania$/i.test((x.title||x.name||'').trim()))||animes.find(x=>Number(x.id)===9);
  if(!a)return;
  ['cover','img','image','poster','coverUrl','cover_url','imgUrl','imageUrl','image_url','img_url','thumb','thumbnail','thumbnail_url','capa','coverImage'].forEach(k=>a[k]=IMG);
  a.mal_id=71024;a.malId=71024;a.mal=71024;a.episodes=32;a.eps=32;a.temporadas=1;a.seasons=1;a.type='TV';a.status='FINISHED';a.year='2017';
  if(typeof save==='function')save();
  if(typeof render==='function')render();
  setTimeout(()=>{
    var li=[...document.querySelectorAll('li.item')].find(el=>/castlevania/i.test(el.textContent||''));
    if(!li)return;
    var box=li.querySelector('.cover,.thumb,.img,.poster,.capa,[class*="cov"],[class*="thumb"],[class*="pos"]')||[...li.querySelectorAll('div,span')].find(el=>/castlevan/i.test(el.textContent||'')&&el.children.length===0);
    if(box)box.innerHTML='<img src="'+IMG+'" style="width:100%;height:100%;object-fit:cover;border-radius:8px;display:block">';
  },100);
}
document.addEventListener('click',function(e){
  var m=[...document.querySelectorAll('.modal,.modal-box,[class*="modal"]')].find(x=>!x.classList.contains('hidden')&&/Selecionar anime/i.test(x.textContent||''));
  if(!m)return;
  if(e.target.closest('#altInp,#altCan,#altOK'))return;
  var t=e.target.closest('button');
  if(t&&/^(buscar|×|✕|fechar)$/i.test(t.textContent.trim()))return;
  if(/castlevania/i.test(m.textContent||'')&&/32 eps|2017/i.test(m.textContent||'')){
    e.preventDefault();e.stopImmediatePropagation();
    apply();
    m.classList.add('hidden');m.style.display='none';
  }
},true);
})();
(()=>{
if(window.__castDates)return;window.__castDates=1;
var IMG='https://image.tmdb.org/t/p/w500/ubDtIBwdS9b29sBofAkqWz3PqkT.jpg';
function apply(){
  if(typeof animes==='undefined'||!Array.isArray(animes))return;
  var a=animes.find(x=>/^castlevania$/i.test((x.title||x.name||'').trim()))||animes.find(x=>Number(x.id)===9);
  if(!a)return;
  var f={year:2017,month:7,day:7},t={year:2021,month:5,day:13};
  a.aired={from:'2017-07-07T00:00:00+00:00',to:'2021-05-13T00:00:00+00:00',prop:{from:f,to:t},string:'Jul 7, 2017 to May 13, 2021'};
  a.startDate=f;a.endDate=t;a.premiered='2017-07-07';a.releaseDate='2017-07-07';a.finishedDate='13/05/2021';a.obraDate='13/05/2021';a.end_date='2021-05-13';
  a.year='2017';a.episodes=32;a.eps=32;a.temporadas=4;a.seasons=4;a.type='TV';a.status='FINISHED';
  ['cover','img','image','poster','coverUrl','cover_url','imgUrl','imageUrl','image_url','img_url','thumb','thumbnail','thumbnail_url','capa','coverImage'].forEach(k=>a[k]=IMG);
  if(typeof save==='function')save();
  if(typeof render==='function')render();
}
setTimeout(apply,300);
setTimeout(apply,1000);
document.addEventListener('click',()=>setTimeout(apply,200),true);
})();
