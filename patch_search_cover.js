(function(){
  if(window.__sFixV5)return; window.__sFixV5=1;
  function toJ(m){return{mal_id:m.idMal||m.id,title:m.title.romaji||m.title.english||m.title.native,title_english:m.title.english,images:{jpg:{image_url:m.coverImage&&m.coverImage.large}},episodes:m.episodes,type:m.format||'TV',status:m.status==='FINISHED'?'Finished Airing':(m.status==='RELEASING'?'Currently Airing':'Not yet aired'),aired:{prop:{from:{year:m.startDate&&m.startDate.year}}}};}
  function gql(q,v){return fetch('https://graphql.anilist.co',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:q,variables:v})}).then(function(r){return r.json();}).catch(function(){return null;});}
  function simp(q){var s=q.split(/[:;!?]/)[0].trim();var w=s.split(/\s+/);return w.length>3?w.slice(0,3).join(' '):s;}
  var Q1='query($s:String){Page(perPage:5){media(search:$s,type:ANIME){id idMal title{romaji english native} coverImage{large} episodes status format startDate{year}}}}';
  function byId(mal,al){
    if(mal){
      return gql('query($i:Int){Media(idMal:$i){id idMal title{romaji english native} coverImage{large} episodes status format startDate{year}}}',{i:Number(mal)}).then(function(j){
        var m=j&&j.data&&j.data.Media;
        if(m)return{data:[toJ(m)]};
        return fetch('https://api.jikan.moe/v4/anime/'+mal).then(function(r){return r.json();}).then(function(d){
          return d&&d.data?{data:[d.data]}:{data:[]};
        }).catch(function(){return{data:[]};});
      });
    }
    if(al){
      return gql('query($i:Int){Media(id:$i){id idMal title{romaji english native} coverImage{large} episodes status format startDate{year}}}',{i:Number(al)}).then(function(j){
        var m=j&&j.data&&j.data.Media;
        return{data:m?[toJ(m)]:[]};
      });
    }
    return Promise.resolve({data:[]});
  }
  function ani(q){
    q=q.trim();
    var mm=q.match(/myanimelist\.net\/anime\/(\d+)/i); if(mm)return byId(mm[1],null);
    var am=q.match(/anilist\.co\/anime\/(\d+)/i); if(am)return byId(null,am[1]);
    var m1=q.match(/^(?:id|mal|malid)[:\s]*(\d+)$/i); if(m1)return byId(m1[1],null);
    var m2=q.match(/^(?:al|anilist|aid)[:\s]*(\d+)$/i); if(m2)return byId(null,m2[1]);
    if(/^\d{3,7}$/.test(q))return byId(q,null);
    if(/^castlevania/i.test(q))return byId('34572',null);
    return gql(Q1,{s:q}).then(function(j){
      var m=j&&j.data&&j.data.Page&&j.data.Page.media;
      if(m&&m.length)return{data:m.map(toJ)};
      var sq=simp(q);
      if(sq&&sq!==q)return gql(Q1,{s:sq}).then(function(j2){var m2=j2&&j2.data&&j2.data.Page&&j2.data.Page.media;return m2&&m2.length?{data:m2.map(toJ)}:{data:[]};});
      return{data:[]};
    });
  }
  var of=window.fetch;
  window.fetch=function(u,o){
    var url=typeof u==='string'?u:(u&&u.url)||'';
    if(url.indexOf('api.jikan.moe')>-1&&url.indexOf('q=')>-1){
      var q='';try{q=decodeURIComponent(url.split('q=')[1].split('&')[0]);}catch(e){}
      if(q)return ani(q).then(function(r){return r.data&&r.data.length?new Response(JSON.stringify(r),{status:200,headers:{'Content-Type':'application/json'}}):of.apply(window,arguments);});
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
          ani(q).then(function(r){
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
