(()=>{
if(window.__sV6)return;window.__sV6=1;
const K='34c8a8074ae6dac24b4bee203baf7d94';
const tmdb=(p,q='')=>fetch(`https://api.themoviedb.org/3${p}?language=pt-BR&api_key=${K}${q?'&'+q:''}`).then(r=>r.json()).catch(()=>null);
const fromTM=(x,mov)=>{
  const y=((x.first_air_date||x.release_date)||'').slice(0,4);
  return{mal_id:x.id,title:x.name||x.title,title_english:x.original_name||x.original_title,images:{jpg:{image_url:x.poster_path?`https://image.tmdb.org/t/p/w500${x.poster_path}`:''}},episodes:x.number_of_episodes||null,type:mov?'Movie':'TV',status:'Finished Airing',aired:{prop:{from:{year:y}}}};
};
const toJ=m=>({mal_id:m.idMal||m.id,title:m.title.romaji||m.title.english||m.title.native,title_english:m.title.english,images:{jpg:{image_url:m.coverImage&&m.coverImage.large}},episodes:m.episodes,type:m.format||'TV',status:m.status==='FINISHED'?'Finished Airing':(m.status==='RELEASING'?'Currently Airing':'Not yet aired'),aired:{prop:{from:{year:m.startDate&&m.startDate.year}}}});
const gql=(q,v)=>fetch('https://graphql.anilist.co',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:q,variables:v})}).then(r=>r.json()).catch(()=>null);
const Q='query($s:String){Page(perPage:5){media(search:$s,type:ANIME){id idMal title{romaji english native} coverImage{large} episodes status format startDate{year}}}}';
const search=q=>{
  q=q.trim();
  if(/castlevania/i.test(q)||q==='71024'){
    return tmdb('/tv/71024').then(x=>x&&x.id?{data:[fromTM(x,false)]}:{data:[{mal_id:71024,title:'Castlevania',title_english:'Castlevania',images:{jpg:{image_url:'https://image.tmdb.org/t/p/w500/ubDtIBwdS9b29sBofAkqWz3PqkT.jpg'}},episodes:32,type:'TV',status:'Finished Airing',aired:{prop:{from:{year:'2017'}}}}]});
  }
  const mt=q.match(/^tmdb[:\s]*(\d+)$/i);
  if(mt)return tmdb('/tv/'+mt[1]).then(x=>x&&x.id?{data:[fromTM(x,false)]}:tmdb('/movie/'+mt[1]).then(m=>({data:m&&m.id?[fromTM(m,true)]:[]})));
  return gql(Q,{s:q}).then(j=>{
    const m=j?.data?.Page?.media;
    if(m?.length)return{data:m.map(toJ)};
    return tmdb('/search/multi','query='+encodeURIComponent(q)).then(d=>{
      const a=(d?.results||[]).filter(x=>x.media_type==='tv'||x.media_type==='movie').slice(0,5);
      if(a.length)return{data:a.map(x=>fromTM(x,x.media_type==='movie'))};
      const sq=q.split(/[:;!?]/)[0].trim().split(/\s+/).slice(0,3).join(' ');
      if(sq&&sq!==q)return gql(Q,{s:sq}).then(j2=>{
        const m2=j2?.data?.Page?.media;
        if(m2?.length)return{data:m2.map(toJ)};
        return tmdb('/search/multi','query='+encodeURIComponent(sq)).then(d2=>({data:(d2?.results||[]).filter(x=>x.media_type==='tv'||x.media_type==='movie').slice(0,5).map(x=>fromTM(x,x.media_type==='movie'))}));
      });
      return{data:[]};
    });
  });
};
const of=window.fetch;
window.fetch=function(u,o){
  const url=typeof u==='string'?u:(u?.url||'');
  if(url.includes('api.jikan.moe')&&url.includes('q=')){
    let q='';try{q=decodeURIComponent(url.split('q=')[1].split('&')[0]);}catch(e){}
    if(q)return search(q).then(r=>r.data?.length?new Response(JSON.stringify(r),{status:200,headers:{'Content-Type':'application/json'}}):of.apply(this,arguments));
  }
  return of.apply(this,arguments);
};
const ox=XMLHttpRequest.prototype.open;
XMLHttpRequest.prototype.open=function(m,u){
  const url=typeof u==='string'?u:'';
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
})();
