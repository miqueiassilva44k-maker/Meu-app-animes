(function(){
if(window.__x1)return;window.__x1=1;
if(!document.getElementById('xStyle')){
var st=document.createElement('style');st.id='xStyle';
st.textContent='.xb{display:inline-flex;align-items:center;gap:2px;padding:2px 6px;margin:2px 2px 0 0;border-radius:6px;font-size:10px;font-weight:600;cursor:pointer}.xb.fy{background:rgba(99,102,241,.22);color:#c7d2fe;border:1px solid rgba(99,102,241,.45)}.xb.pub{background:rgba(16,185,129,.18);color:#6ee7b7;border:1px solid rgba(16,185,129,.3)}.xb.ex{background:rgba(168,85,247,.2);color:#d8b4fe;border:1px solid rgba(168,85,247,.35)}';
document.head.appendChild(st);
}
var $=function(i){return document.getElementById(i)};
var E=function(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')};
var F=function(d){
if(!d)return'';
if(typeof d==='string')return d;
var p=function(n){return n<10?'0'+n:''+n};
if(d.year&&d.month&&d.day)return p(d.day)+'/'+p(d.month)+'/'+d.year;
if(d.year&&d.month)return p(d.month)+'/'+d.year;
return d.year?String(d.year):'';
};
var C=function(){return String(new Date().getFullYear())};
window.XE=E;window.XF=F;window.XC=C;
var lock=0;
function ens(){
if(typeof animes!=='undefined'&&Array.isArray(animes))animes.forEach(function(a){if(a.finishYear==null)a.finishYear='';if(a.pubEnd==null)a.pubEnd='';if(a.extras==null)a.extras=''});
if(typeof mangas!=='undefined'&&Array.isArray(mangas))mangas.forEach(function(m){if(m.finishYear==null)m.finishYear='';if(m.pubEnd==null)m.pubEnd='';if(m.extras==null)m.extras=''});
}
window.XEns=ens;

function decA(){
if(lock||typeof animes==='undefined')return;
lock=1;
try{
ens();
var c=$('animeListContainer');if(!c)return;
c.querySelectorAll('li.item').forEach(function(li){
var id=Number(li.getAttribute('data-anime-id'));
var a=animes.find(function(x){return x.id===id});if(!a)return;
var body=li.querySelector('.body');if(!body)return;
var meta=body.querySelector('.meta');
if(!meta&&(a.finishYear||a.pubEnd||a.extras||a.watched)){meta=document.createElement('div');meta.className='meta';body.appendChild(meta)}
if(meta){
meta.querySelectorAll('.xb').forEach(function(x){x.remove()});
if(a.finishYear)meta.insertAdjacentHTML('beforeend','<span class="xb fy" data-xopen="anime" data-id="'+a.id+'">👤 Eu: '+E(a.finishYear)+'</span>');
else if(a.watched)meta.insertAdjacentHTML('beforeend','<span class="xb fy" data-xopen="anime" data-id="'+a.id+'">👤 Eu: +ano</span>');
var pe=a.pubEnd||F(a.endDate);
if(pe)meta.insertAdjacentHTML('beforeend','<span class="xb pub" data-xopen="anime" data-id="'+a.id+'">🏁 Obra: '+E(pe)+'</span>');
if(a.extras)meta.insertAdjacentHTML('beforeend','<span class="xb ex" data-xopen="anime" data-id="'+a.id+'">✨ '+E(a.extras)+'</span>');
}
var acts=li.querySelector('.acts');
if(acts&&!acts.querySelector('[data-xopen]')){
var b=document.createElement('button');b.type='button';b.className='icon-btn';b.setAttribute('data-xopen','anime');b.dataset.id=String(a.id);b.title='Fim & Extras';b.textContent='✨';
acts.insertBefore(b,acts.firstChild);
}
});
}finally{setTimeout(function(){lock=0},50)}
}

function decM(){
if(lock||typeof mangas==='undefined')return;
lock=1;
try{
ens();
var c=$('mangaListContainer');if(!c)return;
c.querySelectorAll('[data-mid]').forEach(function(el){
var id=Number(el.getAttribute('data-mid'));
var m=mangas.find(function(x){return x.id===id});if(!m)return;
var body=el.querySelector('.mbody')||el.querySelector('.body');if(!body)return;
el.querySelectorAll('.xb').forEach(function(x){x.remove()});
el.querySelectorAll('.mpub.FINISHED').forEach(function(x){
if(x.textContent.indexOf('🏁')!==-1||/^\d{4}$/.test(x.textContent.trim()))x.remove();
});
var row=el.querySelector('[data-xb]');
if(!row&&(m.finishYear||m.pubEnd||m.extras||m.status==='LIDO')){row=document.createElement('div');row.setAttribute('data-xb','1');row.style.cssText='display:flex;flex-wrap:wrap;gap:4px;margin-top:2px';body.appendChild(row)}
if(row){
row.innerHTML='';
if(m.finishYear)row.insertAdjacentHTML('beforeend','<span class="xb fy" data-xopen="manga" data-id="'+m.id+'">👤 Eu: '+E(m.finishYear)+'</span>');
else if(m.status==='LIDO')row.insertAdjacentHTML('beforeend','<span class="xb fy" data-xopen="manga" data-id="'+m.id+'">👤 Eu: +ano</span>');
var pe=m.pubEnd||F(m.endDate);
if(pe)row.insertAdjacentHTML('beforeend','<span class="xb pub" data-xopen="manga" data-id="'+m.id+'">🏁 Obra: '+E(pe)+'</span>');
if(m.extras)row.insertAdjacentHTML('beforeend','<span class="xb ex" data-xopen="manga" data-id="'+m.id+'">✨ '+E(m.extras)+'</span>');
}
var acts=el.querySelector('.macts2')||el.querySelector('.acts');
if(acts&&!acts.querySelector('[data-xopen]')){
var b=document.createElement('button');b.type='button';b.className='icon-btn';b.setAttribute('data-xopen','manga');b.dataset.id=String(m.id);b.title='Fim & Extras';b.textContent='✨';
acts.insertBefore(b,acts.firstChild);
}
});
}finally{setTimeout(function(){lock=0},50)}
}

window.XDecA=decA;window.XDecM=decM;

(function inject(){
var aw=$('addFormWrapper');
if(aw&&!$('animeFinishYear')){
var f=aw.querySelector('.frow');
if(f)f.insertAdjacentHTML('afterend','<input id="animeFinishYear" class="inp" type="text" inputmode="numeric" maxlength="4" placeholder="👤 Ano que EU finalizei (ex: 2026)" style="margin-top:8px"/>');
}
var mw=$('mangaFormWrapper');
if(mw&&!$('mFinishYear')){
var fm=mw.querySelector('.frow-m');
if(fm){
fm.style.gridTemplateColumns='1fr 1fr 100px';
fm.insertAdjacentHTML('beforeend','<input id="mFinishYear" class="inp" type="text" inputmode="numeric" maxlength="4" placeholder="👤 Eu finalizei"/>');
}
}
})();

var af=$('addAnimeForm');
if(af&&!af.dataset.xw){
af.dataset.xw='1';
af.addEventListener('submit',function(){
var i=$('animeFinishYear');
window.__xAFY=i?i.value.replace(/[^0-9]/g,'').slice(0,4):'';
},true);
af.addEventListener('submit',function(){
var val=window.__xAFY||'';
setTimeout(function(){
if(typeof animes==='undefined'||!animes.length)return;
var a=animes[animes.length-1];
if(val)a.finishYear=val;
if(a.watched&&!a.finishYear)a.finishYear=C();
if(typeof save==='function')save();
if(typeof render==='function')render();
decA();
},40);
});
}

var mf=$('mangaForm');
if(mf&&!mf.dataset.xw){
mf.dataset.xw='1';
mf.addEventListener('submit',function(){
var i=$('mFinishYear');
window.__xMFY=i?i.value.replace(/[^0-9]/g,'').slice(0,4):'';
window.__xMEditId=(typeof mEditId!=='undefined'&&mEditId)?mEditId:null;
window.__xMStatus=(document.getElementById('mStatus')||{}).value||'';
},true);
mf.addEventListener('submit',function(){
var val=window.__xMFY||'',eid=window.__xMEditId,st=window.__xMStatus;
setTimeout(function(){
if(typeof mangas==='undefined'||!mangas.length)return;
var m=eid?mangas.find(function(x){return x.id===eid}):mangas[mangas.length-1];
if(m){
if(val)m.finishYear=val;
if((st==='LIDO'||m.status==='LIDO')&&!m.finishYear)m.finishYear=C();
if(typeof saveMangas==='function')saveMangas();
if(typeof renderManga==='function')renderManga();
decM();
}
window.__xMEditId=null;window.__xMFY='';
},40);
});
}

document.addEventListener('click',function(e){
var b=e.target.closest&&e.target.closest('[data-xopen]');
if(!b||!window.XOpen)return;
e.stopImmediatePropagation();e.preventDefault();
window.XOpen(b.getAttribute('data-xopen'),Number(b.dataset.id));
},true);

var ca=$('animeListContainer');
if(ca)ca.addEventListener('click',function(e){
var b=e.target.closest&&e.target.closest('[data-action="toggle"]');
if(!b)return;
var id=Number(b.dataset.id);
setTimeout(function(){
if(typeof animes==='undefined')return;
var a=animes.find(function(x){return x.id===id});
if(a&&a.watched&&!a.finishYear){a.finishYear=C();if(typeof save==='function')save();decA()}
},60);
});

var cm=$('mangaListContainer');
if(cm)cm.addEventListener('click',function(e){
var b=e.target.closest&&e.target.closest('[data-maction="mplus1"]');
if(!b)return;
var id=Number(b.dataset.id);
setTimeout(function(){
if(typeof mangas==='undefined')return;
var m=mangas.find(function(x){return x.id===id});
if(m&&m.status==='LIDO'&&!m.finishYear){m.finishYear=C();if(typeof saveMangas==='function')saveMangas();decM()}
},60);
});

if(!window.__xObs){
window.__xObs=1;
try{
var mo=new MutationObserver(function(){
if(lock)return;
var ca=$('animeListContainer'),cm=$('mangaListContainer');
if(ca&&ca.children.length)decA();
if(cm&&cm.children.length)decM();
});
var ca=$('animeListContainer'),cm=$('mangaListContainer');
if(ca)mo.observe(ca,{childList:true,subtree:true});
if(cm)mo.observe(cm,{childList:true,subtree:true});
}catch(e){}
}
decA();decM();
})();
