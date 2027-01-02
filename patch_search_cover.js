(function(){
  if(window.__anilistSearch)return; window.__anilistSearch=1;

  function toJikan(m){
    return {
      mal_id: m.id,
      title: m.title.romaji || m.title.english || m.title.native,
      title_english: m.title.english,
      images:{jpg:{image_url:m.coverImage.large}},
      episodes: m.episodes,
      type: m.format,
      status: m.status==='FINISHED'?'Finished Airing':(m.status==='RELEASING'?'Currently Airing':'Not yet aired'),
      aired:{prop:{from:{year:m.startDate&&m.startDate.year}}}
    };
  }

  function searchAniList(q){
    return fetch('https://graphql.anilist.co',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({
        query:'query($s:String){Page(perPage:5){media(search:$s,type:ANIME){id title{romaji english native} coverImage{large} episodes status format startDate{year}}}}',
        variables:{s:q}
      })
    }).then(function(r){return r.json();}).then(function(j){
      var arr = j && j.data && j.data.Page && j.data.Page.media;
      if(!arr || !arr.length) return {data:[]};
      return {data: arr.map(toJikan)};
    }).catch(function(){return {data:[]};});
  }

  // Intercepta fetch
  var origFetch = window.fetch;
  window.fetch = function(url, opts){
    var u = typeof url === 'string' ? url : (url && url.url) || '';
    if(u.indexOf('api.jikan.moe') > -1 && u.indexOf('q=') > -1){
      try{
        var q = decodeURIComponent(u.split('q=')[1].split('&')[0]);
        if(q){
          return searchAniList(q).then(function(res){
            return new Response(JSON.stringify(res), {status:200, headers:{'Content-Type':'application/json'}});
          });
        }
      }catch(e){}
    }
    return origFetch.apply(this, arguments);
  };

  // Intercepta XMLHttpRequest
  var origOpen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function(method, url){
    var u = typeof url === 'string' ? url : '';
    if(u.indexOf('api.jikan.moe') > -1 && u.indexOf('q=') > -1){
      try{
        var q = decodeURIComponent(u.split('q=')[1].split('&')[0]);
        if(q){
          var self = this;
          searchAniList(q).then(function(res){
            Object.defineProperty(self, 'readyState', {value:4, writable:false});
            Object.defineProperty(self, 'status', {value:200, writable:false});
            Object.defineProperty(self, 'responseText', {value:JSON.stringify(res), writable:false});
            Object.defineProperty(self, 'response', {value:JSON.stringify(res), writable:false});
            if(self.onload) self.onload();
            if(self.onreadystatechange) self.onreadystatechange();
          });
          return;
        }
      }catch(e){}
    }
    return origOpen.apply(this, arguments);
  };

  // Limpa cache de capas falhas
  try{
    for(var i=localStorage.length-1; i>=0; i--){
      var k = localStorage.key(i);
      if(k && (k.indexOf('cover') > -1 || k.indexOf('cache') > -1 || k.indexOf('anime_img') > -1)){
        localStorage.removeItem(k);
      }
    }
  }catch(e){}
})();
