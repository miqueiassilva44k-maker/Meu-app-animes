var MKEY='mangas_lista_v1';
var MINIT=[
{id:101,title:'Solo Leveling',origin:'KR',read:'179',total:'201',status:'LIDO',fav:true,note:'Ação · Fantasia · Sistema',cover:'https://s4.anilist.co/file/anilistcdn/media/manga/cover/large/bx105398-S1j6k8yX3K.jpg',pubStatus:'FINISHED'},
{id:102,title:"Omniscient Reader's Viewpoint",origin:'KR',read:'120',total:'230',status:'LENDO',fav:false,note:'Regressão · Apocalipse',cover:'',pubStatus:'RELEASING'},
{id:103,title:'Berserk',origin:'JP',read:'374',total:'374',status:'LIDO',fav:true,note:'Dark Fantasy · Clássico',cover:'',pubStatus:'HIATUS'},
{id:104,title:'One Piece',origin:'JP',read:'1120',total:'1150',status:'LENDO',fav:true,note:'Aventura · Piratas',cover:'',pubStatus:'RELEASING'},
{id:105,title:'Martial Peak',origin:'CN',read:'3620',total:'3800',status:'LENDO',fav:false,note:'Cultivo · Wuxia',cover:'',pubStatus:'RELEASING'},
{id:106,title:'Tales of Demons and Gods',origin:'CN',read:'450',total:'500',status:'LENDO',fav:false,note:'Cultivo · Reencarnação',cover:'',pubStatus:'RELEASING'},
{id:107,title:'Vagabond',origin:'JP',read:'327',total:'327',status:'PAUSADO',fav:false,note:'Samurai · Histórico',cover:'',pubStatus:'HIATUS'},
{id:108,title:'The Beginning After the End',origin:'KR',read:'190',total:'200',status:'LENDO',fav:false,note:'Fantasia · Reencarnação',cover:'',pubStatus:'RELEASING'},
{id:109,title:'Superhuman Era',origin:'KR',read:'255',total:'',status:'LENDO',fav:true,note:'Ação · Fantasia · Sistema',cover:'',pubStatus:'RELEASING'}
];
if(!document.getElementById('mpubStyle')){
var st=document.createElement('style');st.id='mpubStyle';
st.textContent='.mpub{padding:2px 6px;border-radius:5px;font-size:9px;font-weight:700}.mpub.RELEASING{background:rgba(14,165,233,.22);color:#7dd3fc}.mpub.FINISHED{background:rgba(16,185,129,.2);color:#6ee7b7}.mpub.HIATUS{background:rgba(245,158,11,.22);color:#fcd34d}.mpub.NOT_YET_RELEASED{background:rgba(168,85,247,.22);color:#d8b4fe}.mpub.CANCELLED{background:rgba(225,29,72,.22);color:#fda4af}.msub{font-size:10px;color:#94a3b8;line-height:1.2;margin-top:-2px}.mcover .mflag{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:calc(100% - 10px)}.mrow .mcover{position:relative;width:44px;height:62px;overflow:hidden;border-radius:8px;flex-shrink:0}.mrow .mcover img{width:100%;height:100%;object-fit:cover;display:block}.mrow .mcover .mflag{top:2px;left:2px;padding:1px 3px;font-size:8px;line-height:1;border-radius:4px}.mrow .mcover .mfallback{position:absolute;inset:0;padding:2px;font-size:7px;line-height:1.1;overflow:hidden;word-break:break-word;text-align:center;align-items:center;justify-content:center}';
document.head.appendChild(st);
}
var mangas=(function(){
try{var s=localStorage.getItem(MKEY),a=s&&JSON.parse(s);if(Array.isArray(a)&&a.length)return a}catch(e){}
return MINIT.map(function(x){return Object.assign({},x)});
})();
var mFilter='all',mOriginFilter='ALL',mQuery='',mEditId=null;
function loadMangaView(){
try{var v=localStorage.getItem('mangas_view_v1');if(v==='grid'||v==='list')return v}catch(e){}
return 'grid';
}
function saveMangaView(v){
try{localStorage.setItem('mangas_view_v1',v)}catch(e){}
}
function loadActiveTab(){
try{var t=localStorage.getItem('mangas_tab_v1');if(t==='animes'||t==='mangas')return t}catch(e){}
return 'animes';
}
function saveActiveTab(t){
try{localStorage.setItem('mangas_tab_v1',t)}catch(e){}
}
var mView=loadMangaView();
var mOriginLbl={KR:'🇰🇷 Manhwa',CN:'🇨🇳 Manhua',JP:'🇯🇵 Mangá'};
var mStatusLbl={LENDO:'Lendo',LIDO:'Lido',QUERO:'Quero ler',PAUSADO:'Pausado'};
var mPubLbl={RELEASING:'Em lançamento',FINISHED:'Finalizado',HIATUS:'Em hiato',NOT_YET_RELEASED:'Em breve',CANCELLED:'Cancelado'};
function saveMangas(){try{localStorage.setItem(MKEY,JSON.stringify(mangas))}catch(e){}}
function cmpManga(a,b){return String(a.title||'').localeCompare(String(b.title||''),'pt-BR',{sensitivity:'base'})}
function mPct(m){
var r=parseInt(m.read,10)||0,t=parseInt(m.total,10)||0;
if(t>0)return Math.min(100,Math.round(r/t*100));
return m.status==='LIDO'?100:0;
}
function mCoverHtml(m){
var flag=m.origin||'JP';
var isList=(typeof mView!=='undefined'&&mView==='list');
var flagTxt=isList?({KR:'🇰🇷',CN:'🇨🇳',JP:'🇯🇵'}[flag]||flag):(mOriginLbl[flag]||flag);
var img=m.cover?'<img src="'+esc(m.cover)+'" loading="lazy" onerror="this.onerror=null;this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\'"/>':'';
var fbTitle=(m.title||'?').slice(0,isList?12:18);
var fb='<div class="mfallback" style="'+(m.cover?'display:none':'display:flex')+'">'+esc(fbTitle)+'</div>';
return img+fb+'<span class="mflag '+flag+'">'+esc(flagTxt)+'</span>';
}
function pubBadge(m){
if(!m.pubStatus)return '';
var lbl=mPubLbl[m.pubStatus];
return lbl?'<span class="mpub '+m.pubStatus+'">'+esc(lbl)+'</span>':'';
}
function updateMangaViewBtns(){
var g=$('mViewGrid'),l=$('mViewList');
if(g)g.className='btn btn-sm '+(mView==='grid'?'btn-b':'btn-o');
if(l)l.className='btn btn-sm '+(mView==='list'?'btn-b':'btn-o');
}
function renderManga(){
updateMangaViewBtns();
var total=mangas.length;
var reading=mangas.filter(function(m){return m.status==='LENDO'}).length;
var done=mangas.filter(function(m){return m.status==='LIDO'||mPct(m)>=100}).length;
$('mTotalStat').textContent=total;
$('mReadingStat').textContent=reading;
$('mDoneStat').textContent=done;
var pct=total?Math.round(done/total*100):0;
$('mProgText').textContent=pct+'%';
$('mProgBar').style.width=pct+'%';
var q=mQuery.trim().toLowerCase();
var list=mangas.filter(function(m){
if(mFilter==='fav'&&!m.fav)return false;
if(mFilter!=='all'&&mFilter!=='fav'&&m.status!==mFilter)return false;
if(mOriginFilter!=='ALL'&&m.origin!==mOriginFilter)return false;
if(!q)return true;
return (m.title+' '+(m.alias||'')+' '+(m.note||'')).toLowerCase().indexOf(q)!==-1;
}).sort(cmpManga);
var box=$('mangaListContainer'),empty=$('mangaEmptyState');
if(!list.length){box.innerHTML='';empty.classList.remove('hidden');return}
empty.classList.add('hidden');
if(mView==='grid'){
box.className='manga-grid';
box.innerHTML=list.map(function(m){
var pct2=mPct(m),r=parseInt(m.read,10)||0,t=parseInt(m.total,10)||0;
var progTxt=t>0?('Cap. '+r+'/'+t):(r>0?('Cap. '+r):'Cap. —');
var sub=(m.alias&&m.alias.toLowerCase()!==String(m.title).toLowerCase())?'<div class="msub">'+esc(m.alias)+'</div>':'';
return '<div class="mcard" data-mid="'+m.id+'">'+
'<div class="mcover">'+mCoverHtml(m)+
'<button type="button" class="mstar'+(m.fav?' on':'')+'" data-maction="mfav" data-id="'+m.id+'">'+(m.fav?'★':'☆')+'</button></div>'+
'<div class="mbody">'+
'<div class="mtitle">'+esc(m.title)+'</div>'+sub+
'<div class="mprog"><span>'+esc(progTxt)+'</span><button type="button" class="mplus" data-maction="mplus1" data-id="'+m.id+'">+1</button></div>'+
'<div class="mbar"><div style="width:'+pct2+'%"></div></div>'+
'<div style="display:flex;flex-wrap:wrap;gap:4px;align-items:center">'+pubBadge(m)+'<span class="mst '+(m.status||'LENDO')+'">'+esc(mStatusLbl[m.status]||m.status)+'</span></div>'+
'<div class="mfoot"><div class="macts2">'+
'<button type="button" class="icon-btn" data-maction="mfetch" data-id="'+m.id+'" title="Buscar capa/caps/status">🔄</button>'+
'<button type="button" class="icon-btn" data-maction="medit" data-id="'+m.id+'" title="Editar">✎</button>'+
'<button type="button" class="icon-btn" data-maction="mdel" data-id="'+m.id+'" title="Excluir">🗑</button>'+
'</div></div></div></div>';
}).join('');
}else{
box.className='';
var groups={};
list.forEach(function(m){
var ch=(m.title||'').trim()[0]||'#';
ch=ch.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();
if(!/[A-Z]/.test(ch))ch='#';
(groups[ch]=groups[ch]||[]).push(m);
});
var html='';
Object.keys(groups).sort(function(a,b){return a==='#'?1:b==='#'?-1:a.localeCompare(b,'pt-BR')}).forEach(function(l){
html+='<div class="grp-head"><span class="grp-l">'+esc(l)+'</span><span class="grp-c">'+groups[l].length+' obras</span></div><div style="display:flex;flex-direction:column;gap:8px;margin-bottom:10px">';
groups[l].forEach(function(m){
var pct2=mPct(m),r=parseInt(m.read,10)||0,t=parseInt(m.total,10)||0;
var progTxt=t>0?('Cap. '+r+'/'+t):('Cap. '+r);
var sub=(m.alias&&m.alias.toLowerCase()!==String(m.title).toLowerCase())?'<div class="msub">'+esc(m.alias)+'</div>':'';
html+='<div class="mrow" data-mid="'+m.id+'">'+
'<div class="mcover" style="width:44px;height:62px;border-radius:8px;flex-shrink:0">'+mCoverHtml(m)+'</div>'+
'<div class="body"><div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap"><span class="title">'+esc(m.title)+'</span>'+pubBadge(m)+'<span class="mst '+(m.status||'LENDO')+'">'+esc(mStatusLbl[m.status]||m.status)+'</span></div>'+sub+
'<div class="tags"><span class="pill" style="cursor:default">'+esc(progTxt)+'</span>'+(m.note?'<span class="note" style="cursor:default">'+esc(m.note)+'</span>':'')+'</div>'+
'<div class="mbar" style="max-width:200px"><div style="width:'+pct2+'%"></div></div></div>'+
'<div class="acts">'+
'<button type="button" class="mplus" data-maction="mplus1" data-id="'+m.id+'">+1</button>'+
'<button type="button" class="icon-btn star'+(m.fav?' on':'')+'" data-maction="mfav" data-id="'+m.id+'">'+(m.fav?'★':'☆')+'</button>'+
'<button type="button" class="icon-btn" data-maction="mfetch" data-id="'+m.id+'">🔄</button>'+
'<button type="button" class="icon-btn" data-maction="medit" data-id="'+m.id+'">✎</button>'+
'<button type="button" class="icon-btn" data-maction="mdel" data-id="'+m.id+'">🗑</button>'+
'</div></div>';
});
html+='</div>';
});
box.innerHTML=html;
}
}
function openMangaForm(id){
mEditId=id||null;
var w=$('mangaFormWrapper');
if(id){
var m=mangas.find(function(x){return x.id===id});if(!m)return;
$('mangaFormTitle').textContent='Editar obra';
$('mTitle').value=m.title||'';
$('mOrigin').value=m.origin||'KR';
$('mStatus').value=m.status||'LENDO';
$('mRead').value=m.read||'';
$('mTotal').value=m.total||'';
$('mNote').value=m.note||'';
$('mFav').checked=!!m.fav;
}else{
$('mangaFormTitle').textContent='Adicionar mangá / manhwa';
$('mangaForm').reset();
$('mOrigin').value='KR';$('mStatus').value='LENDO';
}
w.classList.remove('hidden');
$('mTitle').focus();
}
function closeMangaForm(){
$('mangaForm').reset();$('mangaFormWrapper').classList.add('hidden');mEditId=null;
}
function switchTab(tab){
var isAnime=tab==='animes';
$('animeTab').classList.toggle('hidden',!isAnime);
$('mangaTab').classList.toggle('hidden',isAnime);
$('tabAnimes').classList.toggle('on',isAnime);
$('tabMangas').classList.toggle('on',!isAnime);
$('toggleFormBtn').textContent=isAnime?'+ Novo Anime':'+ Novo Mangá / Manhwa';
saveActiveTab(tab);
if(isAnime){if(typeof render==='function')render()}else renderManga();
}
window.switchTab=switchTab;
window.renderManga=renderManga;
$('tabAnimes').onclick=function(){switchTab('animes')};
$('tabMangas').onclick=function(){switchTab('mangas')};
$('toggleFormBtn').onclick=function(){
if($('mangaTab').classList.contains('hidden')){
var w=$('addFormWrapper');w.classList.toggle('hidden');
if(!w.classList.contains('hidden'))$('animeTitle').focus();
}else{
$('mangaFormWrapper').classList.toggle('hidden');
if(!$('mangaFormWrapper').classList.contains('hidden'))$('mTitle').focus();
}
};
$('toggleMangaFormBtn').onclick=function(){openMangaForm(null)};
$('mCancelBtn').onclick=closeMangaForm;
$('mangaForm').onsubmit=function(e){
e.preventDefault();
var t=$('mTitle').value.trim();if(!t)return;
var obj={
title:t,
origin:$('mOrigin').value,
status:$('mStatus').value,
read:$('mRead').value.trim(),
total:$('mTotal').value.trim(),
note:$('mNote').value.trim(),
fav:$('mFav').checked
};
if(mEditId){
var m=mangas.find(function(x){return x.id===mEditId});
if(m){
Object.assign(m,obj);saveMangas();closeMangaForm();renderManga();toast('Obra atualizada');
if(typeof fetchMangaMeta==='function')fetchMangaMeta(m.id,false);
}
}else{
var id=Date.now();
obj.id=id;obj.cover='';obj.pubStatus='';obj.alias='';
mangas.push(obj);saveMangas();closeMangaForm();renderManga();toast('Obra adicionada');
if(typeof fetchMangaMeta==='function')fetchMangaMeta(id,true);
}
};
document.querySelectorAll('[data-mfilter]').forEach(function(b){
b.onclick=function(){
mFilter=b.dataset.mfilter;
document.querySelectorAll('[data-mfilter]').forEach(function(x){x.classList.toggle('on',x.dataset.mfilter===mFilter)});
renderManga();
};
});
$('mOriginFilter').onchange=function(e){mOriginFilter=e.target.value;renderManga()};
$('mSearchInput').oninput=function(e){mQuery=e.target.value;renderManga()};
$('mViewGrid').onclick=function(){mView='grid';saveMangaView('grid');renderManga()};
$('mViewList').onclick=function(){mView='list';saveMangaView('list');renderManga()};
$('mangaListContainer').onclick=function(e){
var el=e.target.closest('[data-maction]');if(!el)return;
var id=+el.dataset.id,act=el.dataset.maction;
if(act==='mplus1'){
var m=mangas.find(function(x){return x.id===id});if(!m)return;
var r=parseInt(m.read,10)||0,t=parseInt(m.total,10)||0;
r++;if(t>0&&r>t)r=t;
m.read=String(r);
if(t>0&&r>=t)m.status='LIDO';else if(m.status==='QUERO')m.status='LENDO';
saveMangas();renderManga();toast('Capítulo atualizado');
}else if(act==='mfav'){
var m2=mangas.find(function(x){return x.id===id});if(!m2)return;
m2.fav=!m2.fav;saveMangas();renderManga();
}else if(act==='medit'){openMangaForm(id)}
else if(act==='mdel'){
var m3=mangas.find(function(x){return x.id===id});if(!m3)return;
confirmM('Excluir obra','Excluir "'+m3.title+'"?',function(){
mangas=mangas.filter(function(x){return x.id!==id});
saveMangas();renderManga();toast('Obra excluída');
});
}else if(act==='mfetch'&&typeof fetchMangaMeta==='function')fetchMangaMeta(id,true);
};
renderManga();
if(loadActiveTab()==='mangas')switchTab('mangas');
else updateMangaViewBtns();
