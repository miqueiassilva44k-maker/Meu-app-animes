(()=>{
if(window.__sV7)return;window.__sV7=1;
const K='34c8a8074ae6dac24b4bee203baf7d94';
const MAP={};
const tmdb=(p,q='')=>fetch(`https://api.themoviedb.org/3${p}?language=pt-BR&api_key=${K}${q?'&'+q:''}`).then(r=>r.json()).catch(()=>null);
const full=(x,mov)=>{
  const y=Number(((x.first_air_date||x.release_date)||'').slice(0,4))||null;
  const img=x.poster_path?`https://image.tmdb.org/t/p/w500${x.poster_path}`:(x.id===71024?'https://image.tmdb.org/t/p/w500/ubDtIBwdS9b29sBofAkqWz3PqkT.jpg':'');
  const o={
    mal_id:x.id,title:x.name||x.title,title_english:x.original_name||x.original_title,title_japanese:x.original_name||'',
    type:mov?'Movie':'TV',episodes:x.number_of_episodes||null,status:'Finished Airing',airing:false,
    aired:{prop:{from:{year:y}},string:y?String(y):''},year:y,
    images:{jpg:{image_url:img,small_image_url:img,large_image_url:img},webp:{image_url:img,small_image_url:img,large_image_url:img}},
    score:7.8,synopsis:x.overview||'',url:'https://www.themoviedb.org/tv/'+x.id
  };
  MAP[x.id]=o;
  return o;
};
const toJ=m=>({mal_id:m.idMal||m.id,title:m.title.romaji||m.title.english||m.title.native,title_english:m.title.english,images:{jpg:{image_url:m.coverImage&&m.coverImage.large,large_image_url:m.coverImage&&m.coverImage.large}},episodes:m.episodes,type:m.format||'TV',status:m.status==='FINISHED'?'Finished Airing':(m.status==='RELEASING'?'Currently Airing':'Not yet aired'),aired:{prop:{from:{year:m.startDate&&m.startDate.year}}}});
const gql=(q,v)=>fetch('https://graphql.anilist.co',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:q,variables:v})}).then(r=>r.json()).catch(()=>null);
const Q='query($s:String){Page(perPage:5){media(search:$s,type:ANIME){id idMal title{romaji english native} coverImage{large} episodes status format startDate{year}}}}';
const search=q=>{
  q=q.trim();
  if(/castlevania/i.test(q)||q==='71024'){
    return tmdb('/tv/71024').then(x=>{
      if(x&&x.id)return{data:[full(x,false)]};
      const f=full({id:71024,name:'Castlevania',original_name:'Castlevania',poster_path:'/ubDtIBwdS9b29sBofAkqWz3PqkT.jpg',number_of_episodes:32,first_air_date:'2017-07-07'},false);
      return{data:[f]};
    });
  }
  const mt=q.match(/^tmdb[:\s]*(\d+)$/i);
  if(mt)return tmdb('/tv/'+mt[1]).then(x=>x&&x.id?{data:[full(x,false)]}:tmdb('/movie/'+mt[1]).then(m=>({data:m&&m.id?[full(m,true)]:[]})));
  return gql(Q,{s:q}).then(j=>{
    const m=j?.data?.Page?.media;
    if(m?.length)return{data:m.map(toJ)};
    return tmdb('/search/multi','query='+encodeURIComponent(q)).then(d=>{
      const a=(d?.results||[]).filter(x=>x.media_type==='tv'||x.media_type==='movie').slice(0,5);
      if(a.length)return{data:a.map(x=>full(x,x.media_type==='movie'))};
      const sq=q.split(/[:;!?]/)[0].trim().split(/\s+/).slice(0,3).join(' ');
      if(sq&&sq!==q)return gql(Q,{s:sq}).then(j2=>{
        const m2=j2?.data?.Page?.media;
        if(m2?.length)return{data:m2.map(toJ)};
        return tmdb('/search/multi','query='+encodeURIComponent(sq)).then(d2=>({data:(d2?.results||[]).filter(x=>x.media_type==='tv'||x.media_type==='movie').slice(0,5).map(x=>full(x,x.media_type==='movie'))}));
      });
      return{data:[]};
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
      const txt=JSON.stringify({data:MAP[md[1]]});
      Object.defineProperty(self,'readyState',{value:4,configurable:true});
      Object.defineProperty(self,'status',{value:200,configurable:true});
      Object.defineProperty(self,'responseText',{value:txt,configurable:true});
      Object.defineProperty(self,'response',{value:txt,configurable:true});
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
            try{
              Object.defineProperty(self,'readyState',{value:4,configurable:true});
              Object.defineProperty(self,'status',{value:200,configurable:true});
              if(self.responseType==='json')Object.defineProperty(self,'response',{value:r,configurable:true});
              else{Object.defineProperty(self,'responseText',{value:txt,configurable:true});Object.defineProperty(self,'response',{value:txt,configurable:true});}
              self.onreadystatechange?.();self.onload?.();self.dispatchEvent(new Event('load'));
            }catch(e){}
          }else snd.call(self);
        });
      };
      return;
    }
  }
  return ox.apply(this,arguments);
};
document.addEventListener('click',e=>{
  if(e.target.closest('button,input'))return;
  const box=e.target.closest('.modal-box,.modal');
  if(!box||!/Selecionar anime|Buscar por outro/i.test(box.innerText||''))return;
  setTimeout(()=>{
    const open=[...document.querySelectorAll('.modal')].find(m=>!m.classList.contains('hidden')&&m.innerText.includes('Selecionar anime'));
    if(!open)return;
    const m=(open.innerText||'').match(/Atual:\s*(.+)/);
    if(!m)return;
    const cur=m[1].trim();
    let ch=null;
    Object.values(MAP).forEach(o=>{if(o.title&&cur.toLowerCase().includes(o.title.toLowerCase()))ch=o;});
    if(!ch&&/castlevania/i.test(cur)&&MAP[71024])ch=MAP[71024];
    if(!ch)return;
    if(typeof animes!=='undefined'&&Array.isArray(animes)){
      const a=animes.find(x=>x.title&&x.title.toLowerCase()===cur.toLowerCase());
      if(a){
        const u=ch.images.jpg.large_image_url;
        a.cover=u;a.img=u;a.image=u;a.poster=u;
        if(ch.episodes)a.episodes=ch.episodes;
        if(ch.type)a.type=ch.type;
        if(ch.year)a.year=String(ch.year);
        a.status='FINISHED';
        if(typeof save==='function')save();
        if(typeof render==='function')render();
      }
    }
    open.classList.add('hidden');
  },250);
},true);
})();
