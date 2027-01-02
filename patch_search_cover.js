(function(){
  if(window.__searchFix)return; window.__searchFix=1;
  function simpleQ(q){
    var s=q.split(/[:;!?]/)[0].trim();
    var w=s.split(/\s+/);
    return w.length>4?w.slice(0,4).join(' '):s;
  }
  function anilist(q){
    return fetch('https://graphql.anilist.co',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({
        query:'query($s:String){Page(perPage:1){media(search:$s,type:ANIME){id title{romaji english} coverImage{large} episodes status format startDate{year}}}}',
        variables:{s:q}
      })
    }).then(function(r){return r.json();}).then(function(j){
      var m=j&&j.data&&j.data.Page&&j.data.Page.media&&j.data.Page.media[0];
      if(!m)return null;
      var st=m.status==='FINISHED'?'Finished Airing':(m.status==='RELEASING'?'Currently Airing':'Not yet aired');
      return {data:[{
        mal_id:m.id,
        title:m.title.romaji||m.title.english,
        title_english:m.title.english,
        images:{jpg:{image_url:m.coverImage.large}},
        episodes:m.episodes,
        type:m.format,
        status:st,
        aired:{prop:{from:{year:m.startDate&&m.startDate.year}}}
      }]};
    }).catch(function(){return null;});
  }
  var of=window.fetch;
  window.fetch=function(u,o){
    var url=typeof u==='string'?u:(u&&u.url)||'';
    var isJ=url.indexOf('api.jikan.moe')>-1&&url.indexOf('q=')>-1;
    return of.apply(this,arguments).then(function(res){
      if(!isJ||!res.ok)return res;
      return res.clone().json().then(function(d){
        if(d&&d.data&&d.data.length)return res;
        var q='';
        try{q=decodeURIComponent(url.split('q=')[1].split('&')[0]);}catch(e){}
        if(!q)return res;
        return anilist(q).then(function(a){
          if(a)return new Response(JSON.stringify(a),{status:200,headers:{'Content-Type':'application/json'}});
          var sq=simpleQ(q);
          if(sq&&sq!==q){
            var nu=url.replace('q='+encodeURIComponent(q),'q='+encodeURIComponent(sq));
            return of.call(window,nu,o).then(function(r2){
              if(r2.ok)return r2;
              return anilist(sq).then(function(a2){
                return a2?new Response(JSON.stringify(a2),{status:200,headers:{'Content-Type':'application/json'}}):res;
              });
            });
          }
          return res;
        });
      }).catch(function(){return res;});
    });
  };
  var ox=XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open=function(m,u){
    if(typeof u==='string'&&u.indexOf('api.jikan.moe')>-1&&u.indexOf('q=')>-1){
      try{
        var q=decodeURIComponent(u.split('q=')[1].split('&')[0]);
        if(q.length>28||/[:;!?]/.test(q)){
          var sq=simpleQ(q);
          if(sq)u=u.replace('q='+encodeURIComponent(q),'q='+encodeURIComponent(sq));
        }
      }catch(e){}
    }
    return ox.apply(this,arguments);
  };
})();
