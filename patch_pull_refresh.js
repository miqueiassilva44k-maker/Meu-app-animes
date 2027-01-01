(function(){
if(window.__ptrLoaded)return;window.__ptrLoaded=1;
if(!document.getElementById('ptrStyle')){
var st=document.createElement('style');st.id='ptrStyle';
st.textContent='#ptrBox{position:fixed;top:-58px;left:0;right:0;height:54px;display:flex;align-items:center;justify-content:center;gap:8px;z-index:999;pointer-events:none;opacity:0;transition:opacity .15s;color:#c7d2fe;font:600 13px Inter,system-ui,sans-serif}#ptrBox svg{width:18px;height:18px;flex-shrink:0}#ptrBox.spin svg{animation:ptrSpin .8s linear infinite}@keyframes ptrSpin{to{transform:rotate(360deg)}}';
document.head.appendChild(st);
}
var box=document.createElement('div');
box.id='ptrBox';
box.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/></svg><span id="ptrTxt">Puxe para atualizar</span>';
document.body.appendChild(box);
var txt=document.getElementById('ptrTxt');
var startY=0,pull=0,dragging=false,busy=false;
var TH=70;
function atTop(){
return (window.scrollY||document.documentElement.scrollTop||document.body.scrollTop||0)<=0;
}
function blocked(el){
return !!(el&&el.closest&&el.closest('input,textarea,select,.modal:not(.hidden)'));
}
document.addEventListener('touchstart',function(e){
if(busy||e.touches.length!==1||!atTop())return;
if(blocked(e.target))return;
startY=e.touches[0].clientY;
dragging=true;pull=0;
},{passive:true});
document.addEventListener('touchmove',function(e){
if(!dragging||busy)return;
if(e.touches.length!==1){dragging=false;return}
var dy=e.touches[0].clientY-startY;
if(dy<=0||!atTop()){
if(pull>0){reset()}
return;
}
pull=Math.min(95,dy*0.45);
if(e.cancelable)e.preventDefault();
box.style.transform='translateY('+pull+'px)';
box.style.opacity=Math.min(1,pull/45);
box.classList.toggle('spin',pull>=TH);
txt.textContent=pull>=TH?'Solte para atualizar':'Puxe para atualizar';
},{passive:false});
function reset(){
dragging=false;pull=0;
box.style.transform='translateY(0px)';
box.style.opacity='0';
box.classList.remove('spin');
txt.textContent='Puxe para atualizar';
}
function reloadApp(){
busy=true;
txt.textContent='Atualizando...';
box.classList.add('spin');
box.style.transform='translateY(46px)';
box.style.opacity='1';
try{
if('serviceWorker' in navigator&&navigator.serviceWorker.getRegistration){
navigator.serviceWorker.getRegistration().then(function(reg){
if(reg)try{reg.update()}catch(e){}
}).catch(function(){});
}
}catch(e){}
setTimeout(function(){location.reload()},420);
}
document.addEventListener('touchend',function(){
if(!dragging||busy)return;
dragging=false;
if(pull>=TH){reloadApp()}
else reset();
},{passive:true});
document.addEventListener('touchcancel',function(){
if(!busy)reset();
},{passive:true});
})();
