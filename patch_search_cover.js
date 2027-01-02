(function(){
  if(window.__tmdbFix)return; window.__tmdbFix=1;

  // Opcional: cole aqui sua API Key v3 do TMDB (themoviedb.org). Se deixar vazio, usa o fallback sem chave (iTunes).
  var TMDB_KEY='';

  function toJ(m){return{mal_id:m.idMal||m.id,title:m.title.romaji||m.title.english||m.title.native,title_english:m.title.english,images:{jpg:{image_url:m.coverImage&&m.coverImage.large}},episodes:m.episodes,type:m.format||'TV',status:m.status==='FINISHED'?'Finished Airing':(m.status==='RELEASING'?'Currently Airing':'Not yet aired'),aired:{prop:{from:{year:m.startDate&&m.startDate.year}}}};}
  function fromTMDB(x,mov){return{mal_id:x.id,title:x.name||x.title,title_english:x.original_name||x.original_title,images:{jpg:{image_url:x.poster_path?'https://image.tmdb.org/t/p/w500'+x.poster_path:''}},episodes:x.number_of_episodes||null,type:mov?'Movie':'TV',status:'Finished Airing',aired:{prop:{from:{year:((x.first_air_date||x.release_date)||'').slice(0,4)}}}};}
  function fromIT(x){return{mal_id:x.collectionId||x.trackId,title:x.collectionName||x.trackName,title_english:x.collectionName||x.trackName,images:{jpg:{image_url:(x.artworkUrl100||'').replace('100x100','600x600')}},episodes:x.trackCount||null,type:'TV',status:'Finished Airing',aired:{prop:{from:{year:(x.releaseDate||'').slice(0,4)}}}};}
  function gql(q,v){return fetch('https://graphql.anilist.co',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:q,variables:v})}).then(function(r){return r.json();}).catch(function(){return null;});}
  function itunes(q){return fetch('https://itunes.apple.com/search?term='+encodeURIComponent(q)+'&media=tvShow&limit=5&country=BR').then(function(r){return r.json();}).then(function(d){return d&&d.results?d.results.map(fromIT):[];}).catch(function(){return[];});}
  function tmdb(q){
    if(!TMDB_KEY)return Promise.resolve([]);
    return fetch('https://api.themoviedb.org/3/search/multi?api_key='+TMDB_KEY+'&language=pt-BR&query='+encodeURIComponent(q)).then(function(r){return r.json();}).then(function(d){
      return (d&&d.results?d.results:[]).filter(function(x){return x.media_type==='tv'||x.media_type==='movie';}).slice(0,5).map(function(x){return fromTMDB(x,x.media_type==='movie');});
    }).catch(function(){return[];});
  }
  function fallback(q){
    var m=q.match(/themoviedb\.org\/(?:tv|movie)\/(\d+)/i)||q.match(/^tmdb[:\s]*(\d+)$/i);
    if(m&&TMDB_KEY){
      var id=m[1];
      return fetch('https://api.themoviedb.org/3/tv/'+id+'?api_key='+TMDB_KEY+'&language=pt-BR').then(function(r){return r.json();}).then(function(x){return x&&x.id?[fromTMDB(x,false)]:[];}).catch(function(){return[];});
    }
    return tmdb(q).then(function(a){return a.length?a:itunes(q);});
  }
  function simp(q){var s=q.split(/[:;!?]/)[0].trim();var w=s.split(/\s+/);return w.length>3?w.slice(0,3).join(' '):s;}
  var Q1='query($s:String){Page(perPage:5){media(search:$s,type:ANIME){id idMal title{romaji english native} coverImage{large} episodes status format startDate{year}}}}';
  function search(q){
    q=q.trim();
    if(/^\d{3,7}$/.test(q)||/^(?:id|mal)[:\s]*\d+$/i.test(q)){
      var id=q.replace(/[^\d]/g,'');
      return gql('query($i:Int){Media(idMal:$i){id idMal title{romaji english native} coverImage{large} episodes status format startDate{year}}}',{i:Number(id)}).then(function(j){var m=j&&j.data&&j.data.Media;return m?{data:[toJ(m)]}:fallback(q).then(function(a){return{data:a};});});
    }
    return gql(Q1,{s:q}).then(function(j){
      var m=j&&j.data&&j.data.Page&&j.data.Page.media;
      if(m&&m.length)return{data:m.map(toJ)};
      var sq=simp(q);
      var p=(sq&&sq!==q)?gql(Q1,{s:sq}).then(function(j2){var m2=j2&&j2.data&&j2.data.Page&&j2.data.Page.media;return m2&&m2.length?m2.map(toJ):null;}):Promise.resolve(null);
      return p.then(function(r){
        if(r&&r.length)return{data:r};
        return fallback(q).then(function(f){return{data:f};});
      });
    });
  }
  var of=window.fetch;
  window.fetch=function(u,o){
    var url=typeof u==='string'?u:(u&&u.url)||'';
    if(url.indexOf('api.jikan.moe')>-1&&url.indexOf('q=')>-1){
      var q='';try{q=decodeURIComponent(url.split('q=')[1].split('&')[0]);}catch(e){}
      if(q)return search(q).then(function(r){return r.data&&r.data.length?new Response(JSON.stringify(r),{status:200,headers:{'Content-Type':'application/json'}}):of.apply(window,arguments);});
    }
    return of.apply(this,arguments);
  };
  var ox=XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open=function(m,u){
    var url=typeof u==='string'?u:'';
    if(url.indexOf('api.jikan.moe')>-1&&url.indexOf('q=')>-1){
      var q='';try{q=decodeURIComponent(url.split('q=')[1].split('&')[0]);}catch(e){}
      if(q){
        var self=this;ox.call(self,m,url);var snd=self.send;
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
