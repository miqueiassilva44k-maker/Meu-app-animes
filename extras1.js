(function(){
if(window.__x1)return;window.__x1=1;
if(!document.getElementById('xStyle')){
var st=document.createElement('style');st.id='xStyle';
st.textContent='.xb{display:inline-flex;align-items:center;gap:2px;padding:2px 6px;margin:2px 2px 0 0;border-radius:6px;font-size:10px;font-weight:600;cursor:pointer}.xb.fy{background:rgba(99,102,241,.22);color:#c7d2fe;border:1px solid rgba(99,102,241,.45)}.xb.pub{background:rgba(16,185,129,.18);color:#6ee7b7;border:1px solid rgba(16,185,129,.3)}.xb.ex{background:rgba(168,85,247,.2);color:#d8b4fe;border:1px solid rgba(168,85,247,.35)}';
document.head.appendChild(st);
}
var $=function(i){return document.getElementById(i)};
var E=function(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')};
var C=function(){return String(new Date().getFullYear())};
var F=function(d){if(!d)return'';if(typeof d==='string')return d;var p=function(n){return n<10?'0'+n:''+n};if(d.year&&d.month&&d.day)return p(d.day)+'/'+p(d.month)+'/'+d.year;if(d.year&&d.month)return p(d.month)+'/'+d.year;return d.year?String(d.year):''};
window.XE=E;window.XF=F;window.XC=C;
function ens(){
if(typeof animes!=='undefined'&&Array.isArray(animes))animes.forEach(function(a){if(a.finishYear==null)a.finishYear='';if(a.pubEnd==null)a.pubEnd='';if(a.extras==null)a.extras=''});
}
ens();
function decA(){
if(typeof animes==='undefined')return;
var c=$('animeListContainer');if(!c)return;
c.querySelectorAll('li.item').forEach(function(li){
var id=Number(li.getAttribute('data-anime-id'));
if(!id){
var b=li.querySelector('[data-id]');
if(b)id=Number(b.dataset.id);
if(!id)return;
li.setAttribute('data-anime-id',String(id));
}
var a=animes.find(function(x){return x.id===id});if(!a)return;
var body=li.querySelector('.body');if(!body)return;
var pe=a.pubEnd||F(a.endDate);
var sig=(a.finishYear||'')+'|'+pe+'|'+(a.extras||'')+'|'+(a.watched?1:0);
var meta=body.querySelector('.meta');
if(!meta&&(a.finishYear||pe||a.extras||a.watched)){
meta=document.createElement('div');meta.className='meta';body.appendChild(meta);
}
if(meta&&meta.dataset.xsig!==sig){
meta.dataset.xsig=sig;
meta.querySelectorAll('.xb').forEach(function(x){x.remove()});
meta.querySelectorAll('.mtag').forEach(function(x){if(x.textContent.indexOf('🏁')!==-1)x.remove()});
var h='';
if(a.finishYear)h+='<span class="xb fy" data-xopen="anime" data-id="'+a.id+'">👤 Eu: '+E(a.finishYear)+'</span>';
else if(a.watched)h+='<span class="xb fy" data-xopen="anime" data-id="'+a.id+'">👤 Eu: +ano</span>';
if(pe)h+='<span class="xb pub" data-xopen="anime" data-id="'+a.id+'">🏁 Obra: '+E(pe)+'</span>';
if(a.extras)h+='<span class="xb ex" data-xopen="anime" data-id="'+a.id+'">✨ '+E(a.extras)+'</span>';
if(h)meta.insertAdjacentHTML('beforeend',h);
}
var acts=li.querySelector('.acts');
if(acts&&!acts.querySelector('[data-xopen]')){
acts.insertAdjacentHTML('afterbegin','<button type="button" class="icon-btn" data-xopen="anime" data-id="'+a.id+'">✨</button>');
}
});
}
window.XDecA=decA;
(function(){
var aw=$('addFormWrapper');
if(aw&&!$('animeFinishYear')){
var f=aw.querySelector('.frow');
if(f)f.insertAdjacentHTML('afterend','<input id="animeFinishYear" class="inp" type="text" inputmode="numeric" maxlength="4" placeholder="👤 Ano que EU finalizei" style="margin-top:8px"/>');
}
var af=$('addAnimeForm');
if(af&&!af.dataset.xw){
af.dataset.xw='1';
af.addEventListener('submit',function(){var i=$('animeFinishYear');window.__xAFY=i?i.value.replace(/[^0-9]/g,'').slice(0,4):''},true);
af.addEventListener('submit',function(){
var v=window.__xAFY||'';
setTimeout(function(){
if(typeof animes==='undefined'||!animes.length)return;
var a=animes[animes.length-1];
if(v)a.finishYear=v;
if(a.watched&&!a.finishYear)a.finishYear=C();
save();render();decA();
},40);
});
}
})();
document.addEventListener('click',function(e){
var b=e.target.closest&&e.target.closest('[data-xopen]');
if(!b||!window.XOpen)return;
e.stopImmediatePropagation();e.preventDefault();
window.XOpen(b.getAttribute('data-xopen'),Number(b.dataset.id));
},true);
var ca=$('animeListContainer');
if(ca&&!ca.dataset.xToggle){
ca.dataset.xToggle='1';
ca.addEventListener('click',function(e){
var b=e.target.closest&&e.target.closest('[data-action="toggle"]');
if(!b)return;
var id=Number(b.dataset.id);
setTimeout(function(){
if(typeof animes==='undefined')return;
var a=animes.find(function(x){return x.id===id});
if(a&&a.watched&&!a.finishYear){a.finishYear=C();save();decA()}
},60);
});
}
if(typeof window.render==='function'&&!window.__x1RW){
window.__x1RW=1;
var oR=window.render;
window.render=function(){oR();decA()};
}
decA();
})();
