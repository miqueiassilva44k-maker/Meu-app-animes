(function(){
if(window.__psc)return;window.__psc=1;
var $=function(i){return document.getElementById(i)};
function E(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function nt(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()}
function gc(a){return a&&(a.cover||(a._coverCache))||''}
async function fe(u,o,ms){
var c=new AbortController(),t=setTimeout(function(){try{c.abort()}catch(e){}},ms||6000);
try{var r=await fetch(u,Object.assign({signal:c.signal},o||{}));if(!r.ok)return null;return await r.json()}catch(e){return null}finally{clearTimeout(t)}
}
async function qAni(q){
var gql='query($s:String){Page(perPage:12){media(search:$s,type:ANIME){id format episodes startDate{year} coverImage{large medium} title{romaji english native userPreferred} synonyms}}}';
var j=await fe('https://graphql.anilist.co',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:gql,variables:{s:q}})},6000);
var arr=(j&&j.data&&j.data.Page&&j.data.Page.media)||[];
return arr.map(function(m){
return{src:'ani',anilistId:m.id,malId:0,id:m.id,cover:(m.coverImage&&(m.coverImage.large||m.coverImage.medium))||('https://img.anili.st/media/'+m.id),format:m.format||'',episodes:m.episodes||'',year:m.startDate&&m.startDate.year||'',mainTitle:(m.title&&(m.title.userPreferred||m.title.romaji||m.title.english))||'',titles:[m.title&&m.title.romaji,m.title&&m.title.english,m.title&&m.title.native,(m.synonyms||[])].flat().filter(Boolean)};
});
}
async function qJik(q){
var j=await fe('https://api.jikan.moe/v4/anime?q='+encodeURIComponent(q)+'&limit=12&sfw=true',{},6000);
var arr=(j&&j.data)||[];
return arr.map(function(x){
return{src:'jik',malId:x.mal_id,anilistId:0,id:x.mal_id,cover:(x.images&&x.images.jpg&&(x.images.jpg.large_image_url||x.images.jpg.image_url))||'',format:String(x.type||'').toUpperCase(),episodes:x.episodes||'',year:(x.aired&&x.aired.prop&&x.aired.prop.from&&x.aired.prop.from.year)||x.year||'',mainTitle:x.title_english||x.title||'',titles:[x.title,x.title_english,x.title_japanese].concat((x.titles||[]).map(function(t){return t.title})).filter(Boolean)};
});
}
async function qAniById(id){
var gql='query($id:Int){Media(id:$id,type:ANIME){id format episodes startDate{year} coverImage{large medium} title{romaji english native userPreferred} synonyms}}';
var j=await fe('https://graphql.anilist.co',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:gql,variables:{id:Number(id)}})},6000);
var m=j&&j.data&&j.data.Media;if(!m)return[];
return[{src:'ani',anilistId:m.id,malId:0,id:m.id,cover:(m.coverImage&&(m.coverImage.large||m.coverImage.medium))||('https://img.anili.st/media/'+m.id),format:m.format||'',episodes:m.episodes||'',year:m.startDate&&m.startDate.year||'',mainTitle:(m.title&&(m.title.userPreferred||m.title.romaji||m.title.english))||'',titles:[m.title&&m.title.romaji,m.title&&m.title.english,m.title&&m.title.native,(m.synonyms||[])].flat().filter(Boolean)}];
}
function dedup(arr){
var m={},out=[];arr.forEach(function(c){var k=(c.anilistId?'a'+c.anilistId:'')+(c.malId?'m'+c.malId:'')||nt(c.mainTitle);if(!m[k]){m[k]=1;out.push(c)}});return out;
}
async function coverFor(a){
if(!a||a.cover)return a&&a.cover||'';
var u='';
if(a.anilistId){
var gql='query($id:Int){Media(id:$id,type:ANIME){coverImage{large medium}}}';
var j=await fe('https://graphql.anilist.co',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:gql,variables:{id:Number(a.anilistId)}})},5000);
var m=j&&j.data&&j.data.Media;u=m&&m.coverImage&&(m.coverImage.large||m.coverImage.medium);
}
if(!u&&a.malId){
var j2=await fe('https://api.jikan.moe/v4/anime/'+a.malId,{},5000);
u=j2&&j2.data&&j2.data.images&&j2.data.images.jpg&&(j2.data.images.jpg.large_image_url||j2.data.images.jpg.image_url);
}
if(!u){
var q=(a.alias||a.title||'').replace(/\s*\([^)]*\)\s*/g,' ').trim();
if(q){
var arr=await qAni(q);if(arr.length&&arr[0].cover)u=arr[0].cover;
if(!u){var arr2=await qJik(q);if(arr2.length&&arr2[0].cover)u=arr2[0].cover}
}
}
if(u){a.cover=u;if(typeof save==='function')save()}
return u;
}
async function fixAllCovers(){
if(typeof animes==='undefined'||!navigator.onLine)return;
var need=animes.filter(function(a){return !a.cover});
var done=0;
for(var i=0;i<need.length&&done<25;i++){
var u=await coverFor(need[i]);
if(u)done++;
await new Promise(function(r){setTimeout(r,120)});
}
if(done&&typeof render==='function')render();
}
function openPicker(id,q,list,tr){
if(window.__noPicker)return;
var m=animes.find(function(x){return x.id===id});if(!m)return;
var modal=$('pkModal');
if(!modal){
modal=document.createElement('div');modal.id='pkModal';modal.className='modal';
modal.innerHTML='<div class="modal-box" style="max-width:450px;max-height:88vh;overflow:auto">'+
'<div style="display:flex;justify-content:space-between;align-items:center"><h3 style="margin:0;font-size:15px;color:#fff">Selecionar anime</h3><button id="pkClose" class="btn btn-sm btn-o" type="button">✕</button></div>'+
'<p id="pkSub" style="font-size:12px;color:#94a3b8;margin:4px 0 8px"></p>'+
'<div style="display:flex;gap:6px;margin-bottom:6px"><input id="pkInput" class="inp" type="text" placeholder="Nome, romaji, inglês ou ID AniList..."/><button id="pkGo" class="btn btn-sm" type="button">Buscar</button></div>'+
'<div style="display:flex;gap:6px;margin-bottom:8px;flex-wrap:wrap"><button id="pkIdBtn" class="btn btn-sm btn-o" type="button">Buscar por ID AniList</button></div>'+
'<div id="pkRes"></div></div>';
document.body.appendChild(modal);
modal.addEventListener('click',function(e){if(e.target===modal)modal.classList.add('hidden')});
$('pkClose').onclick=function(){modal.classList.add('hidden')};
$('pkGo').onclick=function(){pkSearch(id,$('pkInput').value.trim())};
$('pkInput').onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();pkSearch(id,e.target.value.trim())}};
$('pkIdBtn').onclick=function(){pkById(id,$('pkInput').value.trim())};
}
$('pkSub').textContent='Atual: '+m.title+(m.alias?(' ('+m.alias+')'):'');
$('pkInput').value=q||m.alias||m.title||'';
modal.classList.remove('hidden');
pkSearch(id,q||m.alias||m.title);
}
window.openPicker=openPicker;
async function pkSearch(id,q){
if(!q)return;
var box=$('pkRes');
box.innerHTML='<p style="font-size:12px;color:#94a3b8;text-align:center;padding:10px">Buscando...</p>';
var parts=q.split(/\s+/).filter(Boolean);
var queries=[q];
if(parts.length>2)queries.push(parts.slice(0,2).join(' '));
queries.push(parts[0]);
var all=[];
for(var i=0;i<queries.length;i++){
var r=await Promise.allSettled([qAni(queries[i]),qJik(queries[i])]);
r.forEach(function(x){if(x.status==='fulfilled'&&Array.isArray(x.value))all=all.concat(x.value)});
if(all.length>=8)break;
}
all=dedup(all);
if(!all.length){box.innerHTML='<p style="font-size:12px;color:#94a3b8;text-align:center;padding:10px">Nenhum resultado. Tente só parte do nome, o título em romaji/inglês ou use Buscar por ID AniList.</p>';return}
window.__pkList=all;window.__pkTarget=id;
box.innerHTML=all.map(function(c,i){
var sub=(c.titles||[]).filter(function(t){return nt(t)!==nt(c.mainTitle)}).slice(0,2).join(' · ');
var meta=[c.format,c.year,c.episodes?c.episodes+' eps':''].filter(Boolean).join(' · ');
return '<button type="button" data-mi="'+i+'" style="display:flex;gap:10px;width:100%;text-align:left;background:#1b1d25;border:1px solid #334155;border-radius:10px;padding:8px;margin-bottom:6px;cursor:pointer;color:#fff">'+
(c.cover?'<img src="'+E(c.cover)+'" style="width:44px;height:62px;object-fit:cover;border-radius:6px;flex-shrink:0" onerror="this.style.display=\'none\'"/>':'')+
'<div style="flex:1;min-width:0"><div style="font-size:13px;font-weight:600;word-break:break-word">'+E(c.mainTitle)+'</div>'+
(sub?'<div style="font-size:11px;color:#94a3b8;word-break:break-word">'+E(sub)+'</div>':'')+
'<div style="font-size:10px;color:#64748b;margin-top:2px">'+E(meta)+'</div></div></button>';
}).join('');
box.querySelectorAll('button[data-mi]').forEach(function(b){
b.onclick=async function(){
var c=window.__pkList[+b.dataset.mi],a=animes.find(function(x){return x.id===window.__pkTarget});
if(!a||!c)return;
if(c.cover)a.cover=c.cover;
if(c.anilistId)a.anilistId=c.anilistId;
if(c.malId)a.malId=c.malId;
if(c.mainTitle&&nt(c.mainTitle)!==nt(a.title))a.alias=c.mainTitle;
if(typeof save==='function')save();
$('pkModal').classList.add('hidden');
if(typeof render==='function')render();
if(typeof toast==='function')toast('Dados atualizados');
};
});
}
async function pkById(id,q){
var box=$('pkRes');
var num=parseInt(q.replace(/[^0-9]/g,''),10);
if(!num){box.innerHTML='<p style="font-size:12px;color:#f87171;text-align:center;padding:10px">Digite o ID numérico do AniList (ex: 21198 para Castlevania).</p>';return}
box.innerHTML='<p style="font-size:12px;color:#94a3b8;text-align:center;padding:10px">Buscando por ID...</p>';
var arr=await qAniById(num);
if(!arr.length){box.innerHTML='<p style="font-size:12px;color:#f87171;text-align:center;padding:10px">ID não encontrado.</p>';return}
var c=arr[0],a=animes.find(function(x){return x.id===window.__pkTarget||x.id===id});
if(!a)return;
if(c.cover)a.cover=c.cover;
if(c.anilistId)a.anilistId=c.anilistId;
if(typeof save==='function')save();
$('pkModal').classList.add('hidden');
if(typeof render==='function')render();
if(typeof toast==='function')toast('Anime vinculado por ID');
}
if(typeof window.render==='function'&&!window.__pscR){
window.__pscR=1;var oR=window.render;window.render=function(){oR();setTimeout(function(){if(typeof dec==='function')dec()},30)};
}
setTimeout(function(){fixAllCovers()},1200);
document.addEventListener('click',function(e){
var el=e.target.closest&&e.target.closest('[data-action="fetch-meta"]');
if(!el)return;
var id=Number(el.dataset.id);
setTimeout(function(){coverFor((typeof animes!=='undefined'?animes:[]).find(function(x){return x.id===id})).then(function(){if(typeof render==='function')render()})},900);
},true);
})();
(function(){
  if(window.__searchFix)return; window.__searchFix=1;

  var origFetch = window.fetch;
  window.fetch = function(url, opts){
    var isJikan = typeof url === 'string' && url.indexOf('api.jikan.moe') > -1;
    return origFetch.apply(this, arguments).then(function(res){
      if(!isJikan || !res.ok) return res;
      return res.clone().json().then(function(data){
        if(data && data.data && data.data.length > 0) return res;
        // Se a Jikan não achou nada, tenta AniList
        var q = '';
        try { q = decodeURIComponent(url.split('q=')[1].split('&')[0]); } catch(e){}
        if(!q) return res;
        return origFetch('https://graphql.anilist.co', {
          method:'POST',
          headers:{'Content-Type':'application/json'},
          body: JSON.stringify({
            query:'query($s:String){Page(perPage:1){media(search:$s,type:ANIME){id title{romaji} coverImage{large} episodes status startDate{year}}}}',
            variables:{s:q}
          })
        }).then(function(r2){ return r2.json(); }).then(function(an){
          var m = an && an.data && an.data.Page && an.data.Page.media && an.data.Page.media[0];
          if(!m) return res;
          // Converte o resultado do AniList para o formato que o app espera
          var fake = { data: [{ mal_id: m.id, title: m.title.romaji, images: { jpg: { image_url: m.coverImage.large } }, episodes: m.episodes, status: m.status, aired: { prop: { from: { year: m.startDate.year } } } }] };
          return new Response(JSON.stringify(fake), { status:200, headers:{'Content-Type':'application/json'} });
        }).catch(function(){ return res; });
      }).catch(function(){ return res; });
    });
  };

  // Busca simplificada para títulos longos (corta em ":" e caracteres especiais)
  var origOpen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function(method, url){
    if(typeof url === 'string' && url.indexOf('api.jikan.moe') > -1 && url.indexOf('q=') > -1){
      try {
        var q = decodeURIComponent(url.split('q=')[1].split('&')[0]);
        if(q.length > 30 || /[:;!?]/.test(q)){
          var simple = q.split(/[:;!?]/)[0].trim().split(' ').slice(0,3).join(' ');
          url = url.replace('q='+encodeURIComponent(q), 'q='+encodeURIComponent(simple));
        }
      } catch(e){}
    }
    return origOpen.apply(this, arguments);
  };
})();
