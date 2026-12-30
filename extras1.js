(function(){
if(window.__x1)return;window.__x1=1;
document.head.insertAdjacentHTML('beforeend','<style>.xb{display:inline-flex;gap:2px;padding:2px 6px;margin:2px 2px 0 0;border-radius:6px;font-size:10px;font-weight:600}.xb.fy{background:#6366f138;color:#c7d2fe;border:1px solid #6366f166}.xb.pub{background:#10b98130;color:#6ee7b7;border:1px solid #10b98155}.xb.ex{background:#a855f733;color:#d8b4fe;border:1px solid #a855f766}</style>');
var $=function(i){return document.getElementById(i)},
E=function(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')},
C=function(){return''+new Date().getFullYear()},
P=function(n){return n<10?'0'+n:''+n},
F=function(d){if(!d)return'';if(typeof d==='string')return d;if(d.year&&d.month&&d.day)return P(d.day)+'/'+P(d.month)+'/'+d.year;if(d.year&&d.month)return P(d.month)+'/'+d.year;return d.year?''+d.year:''};
window.XE=E;window.XF=F;window.XC=C;
var lock=0;
function ens(){
if(typeof animes!=='undefined')animes.forEach(function(a){if(a.finishYear==null)a.finishYear='';if(a.pubEnd==null)a.pubEnd='';if(a.extras==null)a.extras=''});
if(typeof mangas!=='undefined')mangas.forEach(function(m){if(m.finishYear==null)m.finishYear='';if(m.pubEnd==null)m.pubEnd='';if(m.extras==null)m.extras=''});
}
window.XEns=ens;
function decA(){
if(lock||typeof animes==='undefined')return;lock=1;
try{
ens();var c=$('animeListContainer');if(!c)return;
c.querySelectorAll('li.item').forEach(function(li){
var a=animes.find(function(x){return x.id==li.dataset.animeId});if(!a)return;
var b=li.querySelector('.body');if(!b)return;
var m=b.querySelector('.meta');
if(!m&&(a.finishYear||a.pubEnd||a.extras)){m=document.createElement('div');m.className='meta';b.appendChild(m)}
if(m){
m.querySelectorAll('.xb').forEach(function(x){x.remove()});
if(a.finishYear)m.insertAdjacentHTML('beforeend','<span class="xb fy">👤 Eu: '+E(a.finishYear)+'</span>');
var pe=a.pubEnd||F(a.endDate);
if(pe)m.insertAdjacentHTML('beforeend','<span class="xb pub">🏁 Obra: '+E(pe)+'</span>');
if(a.extras)m.insertAdjacentHTML('beforeend','<span class="xb ex">✨ '+E(a.extras)+'</span>');
}
var ac=li.querySelector('.acts');
if(ac&&!ac.querySelector('[data-xopen]'))ac.insertAdjacentHTML('afterbegin','<button type="button" class="icon-btn" data-xopen="anime" data-id="'+a.id+'">✨</button>');
});
}finally{setTimeout(function(){lock=0},40)}
}
function decM(){
if(lock||typeof mangas==='undefined')return;lock=1;
try{
ens();var c=$('mangaListContainer');if(!c)return;
c.querySelectorAll('[data-mid]').forEach(function(el){
var m=mangas.find(function(x){return x.id==el.dataset.mid});if(!m)return;
var b=el.querySelector('.mbody')||el.querySelector('.body');if(!b)return;
el.querySelectorAll('.xb').forEach(function(x){x.remove()});
el.querySelectorAll('.mpub.FINISHED').forEach(function(x){if(x.textContent.indexOf('🏁')!==-1||/^\d{4}$/.test(x.textContent.trim()))x.remove()});
var r=el.querySelector('[data-xb]');
if(!r&&(m.finishYear||m.pubEnd||m.extras)){r=document.createElement('div');r.dataset.xb='1';r.style.cssText='display:flex;flex-wrap:wrap;gap:4px;margin-top:2px';b.appendChild(r)}
if(r){
r.innerHTML='';
if(m.finishYear)r.insertAdjacentHTML('beforeend','<span class="xb fy">👤 Eu: '+E(m.finishYear)+'</span>');
var pe=m.pubEnd||F(m.endDate);
if(pe)r.insertAdjacentHTML('beforeend','<span class="xb pub">🏁 Obra: '+E(pe)+'</span>');
if(m.extras)r.insertAdjacentHTML('beforeend','<span class="xb ex">✨ '+E(m.extras)+'</span>');
}
var ac=el.querySelector('.macts2')||el.querySelector('.acts');
if(ac&&!ac.querySelector('[data-xopen]'))ac.insertAdjacentHTML('afterbegin','<button type="button" class="icon-btn" data-xopen="manga" data-id="'+m.id+'">✨</button>');
});
}finally{setTimeout(function(){lock=0},40)}
}
window.XDecA=decA;window.XDecM=decM;
(function(){
var w=$('addFormWrapper');
if(w&&!$('animeFinishYear')){
var f=w.querySelector('.frow');
if(f)f.insertAdjacentHTML('afterend','<input id="animeFinishYear" class="inp" type="text" inputmode="numeric" maxlength="4" placeholder="👤 Ano que EU finalizei" style="margin-top:8px"/>');
}
var af=$('addAnimeForm');
if(af&&!af.dataset.xw){
af.dataset.xw='1';
af.addEventListener('submit',function(){var i=$('animeFinishYear');window.__y=i?i.value.replace(/[^0-9]/g,'').slice(0,4):''},true);
af.addEventListener('submit',function(){setTimeout(function(){if(typeof animes==='undefined'||!animes.length)return;var a=animes[animes.length-1],v=window.__y||'';if(v)a.finishYear=v;if(a.watched&&!a.finishYear)a.finishYear=C();save();render();decA()},40)});
}
var mf=$('mangaForm');
if(mf&&!mf.dataset.xw){
mf.dataset.xw='1';
mf.addEventListener('submit',function(){var i=$('mFinishYear');window.__my=i?i.value.replace(/[^0-9]/g,'').slice(0,4):'';window.__me=(typeof mEditId!=='undefined'&&mEditId)?mEditId:null},true);
mf.addEventListener('submit',function(){var v=window.__my||'',eid=window.__me;setTimeout(function(){if(typeof mangas==='undefined'||!mangas.length)return;var m=eid?mangas.find(function(x){return x.id===eid}):mangas[mangas.length-1];if(m){if(v)m.finishYear=v;if(m.status==='LIDO'&&!m.finishYear)m.finishYear=C();saveMangas();renderManga();decM()}},40)});
}
})();
document.addEventListener('click',function(e){
var b=e.target.closest&&e.target.closest('[data-xopen]');
if(!b||!window.XOpen)return;
e.stopImmediatePropagation();e.preventDefault();
window.XOpen(b.getAttribute('data-xopen'),Number(b.dataset.id));
},true);
if(!window.__xObs){
window.__xObs=1;
try{
var mo=new MutationObserver(function(){if(lock)return;var ca=$('animeListContainer'),cm=$('mangaListContainer');if(ca&&ca.children.length)decA();if(cm&&cm.children.length)decM()});
var ca=$('animeListContainer'),cm=$('mangaListContainer');
if(ca)mo.observe(ca,{childList:true,subtree:true});
if(cm)mo.observe(cm,{childList:true,subtree:true});
}catch(e){}
}
decA();decM();
})();
