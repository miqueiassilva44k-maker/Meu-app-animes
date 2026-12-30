(function(){
if(window.__x2)return;window.__x2=1;
var $=function(i){return document.getElementById(i)},E=window.XE,F=window.XF;
async function X(u,o,ms){var c=new AbortController(),t=setTimeout(function(){try{c.abort()}catch(e){}},ms||4500);try{return await fetch(u,Object.assign({signal:c.signal},o||{}))}catch(e){return null}finally{clearTimeout(t)}}
function Z(t){return String(t||'').replace(/\s*\([^)]*\)\s*/g,' ').replace(/\s+/g,' ').trim()}
async function findX(k,it){
var base=Z(k==='anime'?it.title:(it.alias||it.title)),out=[],seen={},pe='';
function add(l,d){var key=l+'|'+(d||'');if(!seen[key]){seen[key]=1;out.push({l:l,d:d||''})}}
if(k==='anime'){
var q=it.anilistId?'query($id:Int){Media(id:$id,type:ANIME){endDate{year month day} relations{edges{relationType node{id format episodes startDate{year} title{romaji english userPreferred}}}}}}':'query($s:String){Page(perPage:3){media(search:$s,type:ANIME){endDate{year month day} relations{edges{relationType node{id format episodes startDate{year} title{romaji english userPreferred}}}}}}}';
var r=await X('https://graphql.anilist.co',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:q,variables:it.anilistId?{id:it.anilistId}:{s:base}})});
if(r&&r.ok){
var j=await r.json(),mn=it.anilistId?(j.data&&j.data.Media):(j.data&&j.data.Page&&j.data.Page.media&&j.data.Page.media[0]);
if(mn){
pe=F(mn.endDate)||'';
(mn.relations&&mn.relations.edges||[]).forEach(function(e){
var n=e.node;if(!n||n.id===mn.id||['SIDE_STORY','SPECIAL','SEQUEL','ALTERNATIVE','SPIN_OFF'].indexOf(e.relationType)===-1||(n.format==='TV'&&n.episodes>12))return;
var fm=n.format==='OVA'?'OVA':n.format==='SPECIAL'?'Especial':n.format==='MOVIE'?'Filme':n.format==='ONA'?'ONA':'Extra';
add(fm+': '+((n.title&&(n.title.userPreferred||n.title.romaji||n.title.english))||''),n.startDate&&n.startDate.year?n.startDate.year:'');
});
}
}
if(!pe){
var rj=await X('https://api.jikan.moe/v4/anime?q='+encodeURIComponent(base)+'&limit=1');
if(rj&&rj.ok){var jj=await rj.json();var aa=jj.data&&jj.data[0];if(aa&&aa.aired&&aa.aired.prop&&aa.aired.prop.to)pe=F(aa.aired.prop.to)}
}
}else{
var q2='query($s:String){Page(perPage:3){media(search:$s,type:MANGA){endDate{year month day} relations{edges{relationType node{id format chapters startDate{year} title{romaji english userPreferred}}}}}}}';
var r2=await X('https://graphql.anilist.co',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:q2,variables:{s:base}})});
if(r2&&r2.ok){
var j2=await r2.json(),mm=j2.data&&j2.data.Page&&j2.data.Page.media&&j2.data.Page.media[0];
if(mm){
pe=F(mm.endDate)||'';
(mm.relations&&mm.relations.edges||[]).forEach(function(e){
var n=e.node;if(!n||['SIDE_STORY','SPECIAL','SEQUEL','SPIN_OFF','ALTERNATIVE'].indexOf(e.relationType)===-1)return;
var lb=(e.relationType==='SIDE_STORY'?'Side Story':e.relationType==='SPECIAL'?'Especial':e.relationType==='SEQUEL'?'Continuação':'Extra')+': '+((n.title&&(n.title.userPreferred||n.title.romaji||n.title.english))||'');
add(lb,(n.startDate&&n.startDate.year?n.startDate.year:'')+(n.chapters?' · '+n.chapters+' caps':''));
});
}
}
if(!pe){
var rjm=await X('https://api.jikan.moe/v4/manga?q='+encodeURIComponent(base)+'&limit=1');
if(rjm&&rjm.ok){var jjm=await rjm.json();var am=jjm.data&&jjm.data[0];if(am&&am.published&&am.published.prop&&am.published.prop.to)pe=F(am.published.prop.to)}
}
var rd=await X('https://api.mangadex.org/manga?title='+encodeURIComponent(base)+'&limit=1&contentRating[]=safe&contentRating[]=suggestive&contentRating[]=erotica');
if(rd&&rd.ok){
var dd=await rd.json(),dm=dd.data&&dd.data[0];
if(dm){
var rf=await X('https://api.mangadex.org/manga/'+dm.id+'/feed?limit=100&order[chapter]=asc&contentRating[]=safe&contentRating[]=suggestive&contentRating[]=erotica');
if(rf&&rf.ok){
var ff=await rf.json(),ex=[];
(ff.data||[]).forEach(function(ch){
var at=ch.attributes||{},ns=String(at.chapter||'').trim(),tt=String(at.title||''),nv=parseFloat(ns)||0,tot=parseInt(it.total,10)||0;
if(ns.indexOf('.')!==-1||/(extra|side|epilogue|after|special|omake|bonus|ep[ií]logo|final|sequel|spin|one.?shot)/i.test(tt)||(tot>0&&nv>tot&&nv<=tot+30))ex.push(ns+(tt?' ('+tt+')':''));
});
if(ex.length)add(ex.length+' caps extras',ex.slice(0,5).join(', '));
}
}
}
}
return{pubEnd:pe,extras:out};
}
window.XOpen=function(k,id){
var it=(k==='anime'?animes:mangas).find(function(x){return x.id===id});if(!it)return;
var m=$('xModal');
if(!m){
m=document.createElement('div');m.id='xModal';m.className='modal';
m.innerHTML='<div class="modal-box" style="max-width:420px;max-height:88vh;overflow:auto"><div style="display:flex;justify-content:space-between;align-items:center"><h3 id="xT" style="margin:0;font-size:15px;color:#fff">Fim & Extras</h3><button id="xCl" class="btn btn-sm btn-o" type="button">✕</button></div><p id="xS" style="font-size:12px;color:#94a3b8;margin:4px 0 10px"></p><label style="display:block;font-size:12px;color:#c7d2fe;margin-bottom:4px">👤 Ano que EU finalizei</label><input id="xY" class="inp" type="text" inputmode="numeric" maxlength="4" placeholder="Ex: 2026" style="margin-bottom:8px"/><label style="display:block;font-size:12px;color:#6ee7b7;margin-bottom:4px">🏁 Ano/Data que a OBRA (autor) finalizou</label><input id="xP" class="inp" type="text" placeholder="Ex: 2022 ou 04/04/2022" style="margin-bottom:8px"/><label style="display:block;font-size:12px;color:#cbd5e1;margin-bottom:4px">✨ Extras pós-final</label><input id="xX" class="inp" type="text" placeholder="Ex: OVA 2024; Cap. 259.5" style="margin-bottom:10px"/><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px"><button id="xGo" class="btn btn-sm btn-b" type="button">🔍 Buscar fim oficial + extras</button><button id="xSv" class="btn btn-sm btn-g" type="button">Salvar</button></div><div id="xR" style="font-size:12px;color:#94a3b8"></div></div>';
document.body.appendChild(m);
m.addEventListener('click',function(e){if(e.target===m)m.classList.add('hidden')});
$('xCl').onclick=function(){m.classList.add('hidden')};
}
m.dataset.k=k;m.dataset.id=String(id);
$('xT').textContent='✨ '+(k==='anime'?'Anime':'Obra')+' — '+it.title;
$('xS').textContent=it.title;
$('xY').value=it.finishYear||'';
$('xP').value=it.pubEnd||F(it.endDate)||'';
$('xX').value=it.extras||'';
$('xR').innerHTML='';
$('xGo').onclick=async function(){
var b=this;b.disabled=true;b.textContent='⏳ Buscando...';
try{
var r=await findX(k,it);
if(r.pubEnd&&!$('xP').value)$('xP').value=r.pubEnd;
if(r.extras&&r.extras.length){
var str=r.extras.map(function(x){return x.l+(x.d?' ('+x.d+')':'')}).join('; ');
$('xR').innerHTML='<div style="margin-bottom:6px;color:#6ee7b7">Encontrados:</div>'+r.extras.map(function(x){return '<div style="padding:4px 0;border-bottom:1px solid #1e293b">'+E(x.l)+(x.d?' <span style="color:#94a3b8">('+E(x.d)+')</span>':'')+'</div>'}).join('');
if(!$('xX').value)$('xX').value=str;
}else{$('xR').textContent='Nenhum extra encontrado.'}
}catch(e){$('xR').textContent='Erro ao buscar.'}
b.disabled=false;b.textContent='🔍 Buscar fim oficial + extras';
};
$('xSv').onclick=function(){
it.finishYear=$('xY').value.replace(/[^0-9]/g,'').slice(0,4);
it.pubEnd=$('xP').value.trim();
it.extras=$('xX').value.trim();
if(k==='anime'){
if(it.pubEnd)it.endDate=it.pubEnd;
save();if(typeof render==='function')render();if(window.XDecA)window.XDecA();
}else{
saveMangas();if(typeof renderManga==='function')renderManga();
}
m.classList.add('hidden');toast('Salvo');
};
m.classList.remove('hidden');
};
})();
function openExternalSearch(q, name){
  const enc = encodeURIComponent(q);
  const urls = {
    naver: 'https://comic.naver.com/search?keyword=' + enc,
    animeplanet: 'https://www.anime-planet.com/manga/all?name=' + enc,
    comick: 'https://comick.io/search?q=' + enc,
    mangaupdates: 'https://www.mangaupdates.com/series.html?search=' + enc
  };
  window.open(urls[name], '_blank');
}
