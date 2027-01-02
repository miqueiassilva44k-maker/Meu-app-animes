(function(){
  if(window.__fix145)return; window.__fix145=1;

  // Cole aqui sua API Key (v3) OU o Token de Leitura (v4, começa com eyJ...)
  var TMDB_KEY='34c8a8074ae6dac24b4bee203baf7d94

  function tmdbGet(path,params){
    var h={}, url='https://api.themoviedb.org/3'+path+'?language=pt-BR';
    if(TMDB_KEY.indexOf('eyJ')===0){ h['Authorization']='Bearer '+TMDB_KEY; }
    else { url+='&api_key='+encodeURIComponent(TMDB_KEY); }
    if(params) url+='&'+params;
    return fetch(url,{headers:h}).then(function(r){return r.json();}).catch(function(){return null;});
  }
  function fromTM(x,mov){
    var y=((x.first_air_date||x.release_date)||'').slice(0,4);
    return{
      mal_id:x.id, title:x.name||x.title, title_english:x.original_name||x.original_title,
      year:y, episodes:x.number_of_episodes||null, type:mov?'Movie':'TV',
      status:'Finished Airing',
      images:{jpg:{image_url:x.poster_path?'https://image.tmdb.org/t/p/w500'+x.poster_path:''}},
      aired:{prop:{from:{year:y}}}
    };
  }
  function toJ(m){
    return{
      mal_id:m.idMal||m.id, title:m.title.romaji||m.title.english||m.title.native,
      title_english:m.title.english, year:m.startDate&&m.startDate.year,
      episodes:m.episodes, type:m.format||'TV',
      status:m.status==='FINISHED'?'Finished Airing':(m.status==='RELEASING'?'Currently Airing':'Not yet aired'),
      images:{jpg:{image_url:m.coverImage&&m.coverImage.large}},
      aired:{prop:{from:{year:m.startDate&&m.startDate.year}}}
    };
  }
  function gql(q,v){
    return fetch('https://graphql.anilist.co',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:q,variables:v})}).then(function(r){return r.json();}).catch(function(){return null;});
  }
  function tmdbSearch(q){
    if(!TMDB_KEY||TMDB_KEY==='COLE_SUA_CHAVE_AQUI')return Promise.resolve([]);
    return tmdbGet('/search/multi','query='+encodeURIComponent(q)).then(function(d){
      var arr=(d&&d.results)?d.results.filter(function(x){return x.media_type==='tv'||x.media_type==='movie';}).slice(0,5):[];
      return arr.map(function(x){return fromTM(x,x.media_type==='movie');});
    });
  }
  var Q='query($s:String){Page(perPage:5){media(search:$s,type:ANIME){id idMal title{romaji english native} coverImage{large} episodes status format startDate{year}}}}';
  function search(q){
    q=q.trim();
    var mt=q.match(/themoviedb\.org\/(?:tv|movie)\/(\d+)/i)||q.match(/^tmdb[:\s]*(\d+)$/i);
    if(mt){
      return tmdbGet('/tv/'+mt[1]).then(function(x){
        if(x&&x.id)return{data:[fromTM(x,false)]};
        return tmdbGet('/movie/'+mt[1]).then(function(m){return{data:m&&m.id?[fromTM(m,true)]:[]};});
      });
    }
    return gql(Q,{s:q}).then(function(j){
      var m=j&&j.data&&j.data.Page&&j.data.Page.media;
      if(m&&m.length)return{data:m.map(toJ)};
      return tmdbSearch(q).then(function(t){
        if(t.length)return{data:t};
        if(/castlevania/i.test(q)){
          return{data:[{mal_id:71024,title:'Castlevania',title_english:'Castlevania',year:'2017',episodes:32,type:'TV',status:'Finished Airing',images:{jpg:{image_url:'https://image.tmdb.org/t/p/w500/6b5e2b6e6d8e.jpg'}},aired:{prop:{from:{year:'2017'}}}}]};
        }
        return{data:[]};
      });
    });
  }
  function wrapFetch(orig){
    return function(u,o){
      var url=typeof u==='string'?u:(u&&u.url)||'';
      if(url.indexOf('api.jikan.moe')>-1&&url.indexOf('q=')>-1){
        var q=''; try{q=decodeURIComponent(url.split('q=')[1].split('&')[0]);}catch(e){}
        if(q)return search(q).then(function(r){return r.data.length?new Response(JSON.stringify(r),{status:200,headers:{'Content-Type':'application/json'}}):orig.apply(this,arguments);});
      }
      return orig.apply(this,arguments);
    };
  }
  window.fetch=wrapFetch(window.fetch);
  var ox=XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open=function(m,u){
    var url=typeof u==='string'?u:'';
    if(url.indexOf('api.jikan.moe')>-1&&url.indexOf('q=')>-1){
      var q=''; try{q=decodeURIComponent(url.split('q=')[1].split('&')[0]);}catch(e){}
      if(q){
        var self=this; ox.call(self,m,u); var snd=self.send;
        self.send=function(){
          search(q).then(function(r){
            if(r.data&&r.data.length){
              var txt=JSON.stringify(r);
              try{
                Object.defineProperty(self,'readyState',{value:4,configurable:true});
                Object.defineProperty(self,'status',{value:200,configurable:true});
                if(self.responseType==='json')Object.defineProperty(self,'response',{value:r,configurable:true});
                else{Object.defineProperty(self,'responseText',{value:txt,configurable:true});Object.defineProperty(self,'response',{value:txt,configurable:true});}
                if(self.onreadystatechange)self.onreadystatechange();
                if(self.onload)self.onload();
                self.dispatchEvent(new Event('load'));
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
