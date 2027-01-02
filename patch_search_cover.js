(function(){
  if(window.__sFixV3)return; window.__sFixV3=1;
  function toJ(m){return{mal_id:m.id,title:m.title.romaji||m.title.english||m.title.native,title_english:m.title.english,images:{jpg:{image_url:m.coverImage&&m.coverImage.large}},episodes:m.episodes,type:m.format,status:m.status==='FINISHED'?'Finished Airing':(m.status==='RELEASING'?'Currently Airing':'Not yet aired'),aired:{prop:{from:{year:m.startDate&&m.startDate.year}}}};}
  function qG(q,v){return fetch('https://graphql.anilist.co',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:q,variables:v})}).then(function(r){return r.json();}).catch(function(){return null;});}
  function simp(q){var s=q.split(/[:;!?]/)[0].trim();var w=s.split(/\s+/);return w.length>3?w.slice(0,3).join(' '):s;}
  function ani(q){
    var Q='query($s:String){Page(perPage:5){media(search:$s,type:ANIME){id title{romaji english native} coverImage{large} episodes status format startDate{year}}}}';
    return qG(Q,{s:q}).then(function(j){
      var m=j&&j.data&&j.data.Page&&j.data.Page.media;
      if(m&&m.length)return{data:m.map(toJ)};
      if(/^castlevania(\s*(tv|2017))?$/i.test(q.trim())){
        return qG('query{Media(id:98437){id title{romaji english native} coverImage{large} episodes status format startDate{year}}}',{}).then(function(j2){
          var mm=j2&&j2.data&&j2.data.Media;
          if(mm)return{data:[toJ(mm)]};
          return{data:[{mal_id:34572,title:'Castlevania',title_english:'Castlevania',images:{jpg:{image_url:'https://cdn.myanimelist.net/images/anime/1129/94284.jpg'}},episodes:4,type:'TV',status:'Finished Airing',aired:{prop:{from:{year:2017}}}}]};
        });
      }
      var sq=simp(q);
      if(sq&&sq!==q)return qG(Q,{s:sq}).then(function(j2){var m2=j2&&j2.data&&j2.data.Page&&j2.data.Page.media;return m2&&m2.length?{data:m2.map(toJ)}:{data:[]};});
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
