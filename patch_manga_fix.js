(function(){
if(window.__pmf)return;window.__pmf=1;
var GP={'Action':'Ação','Adventure':'Aventura','Fantasy':'Fantasia','Supernatural':'Sobrenatural','Drama':'Drama','Comedy':'Comédia','Romance':'Romance','Mystery':'Mistério','Horror':'Terror','Psychological':'Psicológico','Sci-Fi':'Ficção Científica','Sci Fi':'Ficção Científica','Slice of Life':'Cotidiano','Martial Arts':'Artes Marciais','Superhero':'Super-herói','Magic':'Magia','Demons':'Demônios','Monsters':'Monstros','Reincarnation':'Reencarnação','System':'Sistema','Cultivation':'Cultivo','Isekai':'Isekai','School Life':'Escolar','Historical':'Histórico','Military':'Militar','Music':'Música','Sports':'Esportes','Mecha':'Mecha','Vampire':'Vampiro','Ghost':'Fantasma','Post-Apocalyptic':'Pós-Apocalíptico','Thriller':'Suspense','Gore':'Gore','Ecchi':'Ecchi','Shounen':'Shounen','Seinen':'Seinen'};
function trG(g){var s=String(g||'').trim();if(!s)return'';if(/[áéíóúãõç]/i.test(s))return s;return GP[s]||s}
function parseD(s){if(!s)return null;s=String(s).trim();var p;if(s.indexOf('/')!==-1){p=s.split('/');if(p.length===3){var d=+p[0],m=+p[1],y=+p[2];if(y&&m)return new Date(y,m-1,d||1)}else if(p.length===2){var m2=+p[0],y2=+p[1];if(y2&&m2)return new Date(y2,m2-1,1)}}else if(s.indexOf('-')!==-1){p=s.split('-');if(p.length===3){var y3=+p[0],m3=+p[1],d3=+p[2];if(y3&&m3)return new Date(y3,m3-1,d3||1)}}else if(/^\d{4}$/.test(s)){return new Date(+s,11,31)}return null}
function isPast(s){var d=parseD(s);if(!d)return false;return d.getTime()<Date.now()}
function fixOne(m){
if(!m)return;
if(m.pubEnd&&isPast(m.pubEnd)&&m.pubStatus!=='CANCELLED')m.pubStatus='FINISHED';
var t=(m.title||'').toLowerCase();
if(t.indexOf('boundless')!==-1||t.indexOf('necromante')!==-1){
if(m.pubEnd&&isPast(m.pubEnd))m.pubStatus='FINISHED';
if(!m.note)m.note='Ação · Fantasia · Sobrenatural';
}
}
function fixAll(){if(typeof mangas==='undefined'||!Array.isArray(mangas))return false;var ch=false;mangas.forEach(function(m){var b=m.pubStatus+'|'+m.note;fixOne(m);if(b!==m.pubStatus+'|'+m.note)ch=true});if(ch&&typeof saveMangas==='function')saveMangas();return ch}
function fetchG(m){
if(!m||m._gf||m.note)return;m._gf=1;
var q=String(m.alias||m.title||'').replace(/\s*\([^)]*\)\s*/g,' ').trim();if(!q){m._gf=0;return}
var gql='query($s:String){Page(perPage:3){media(search:$s,type:MANGA){genres title{romaji english}}}}';
fetch('https://graphql.anilist.co',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:gql,variables:{s:q}})})
.then(function(r){return r.ok?r.json():null})
.then(function(j){
var arr=(j&&j.data&&j.data.Page&&j.data.Page.media)||[];
if(arr.length&&arr[0].genres&&arr[0].genres.length){
m.note=arr[0].genres.slice(0,3).map(trG).join(' · ');if(typeof saveMangas==='function')saveMangas();if(typeof renderManga==='function')renderManga();
}else fetchJ();
}).catch(fetchJ).finally(function(){m._gf=0});
function fetchJ(){
fetch('https://api.jikan.moe/v4/manga?q='+encodeURIComponent(q)+'&limit=1&sfw=true')
.then(function(r){return r.ok?r.json():null})
.then(function(j){var d=j&&j.data&&j.data[0];if(d&&d.genres&&d.genres.length){m.note=d.genres.slice(0,3).map(function(x){return trG(x.name)}).join(' · ');if(typeof saveMangas==='function')saveMangas();if(typeof renderManga==='function')renderManga()}}).catch(function(){});
}
}
function start(){fixAll();if(typeof renderManga==='function')renderManga();if(typeof mangas!=='undefined')mangas.forEach(fetchG)}
if(typeof window.renderManga==='function'&&!window.__pmfR){window.__pmfR=1;var oRM=window.renderManga;window.renderManga=function(){fixAll();return oRM.apply(this,arguments)}}
if(typeof window.mApply==='function'&&!window.__pmfA){window.__pmfA=1;var oA=window.mApply;window.mApply=function(m,c,mt){if(c&&c.pubEnd&&isPast(c.pubEnd))c.pubStatus='FINISHED';oA(m,c,mt);fixOne(m)}}
var iv=setInterval(function(){if(typeof mangas!=='undefined'){clearInterval(iv);start()}},150);
setTimeout(function(){if(typeof mangas!=='undefined')start()},800);
})();
