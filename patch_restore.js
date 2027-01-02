(()=>{
if(window.__restore159)return;window.__restore159=1;
function box(){
  if(document.getElementById('restBoxV159'))return;
  const oldB=document.getElementById('importBtn');
  const oldI=document.getElementById('importFile');
  if(oldB)oldB.style.display='none';
  if(oldI)oldI.style.display='none';
  const d=document.createElement('div');
  d.id='restBoxV159';
  d.style.cssText='margin:12px auto;padding:12px;max-width:360px;background:#121620;border:1px solid #232837;border-radius:12px;text-align:center;font-size:12px;color:#94a3b8';
  d.innerHTML='<div style="font-weight:700;color:#e2e8f0;margin-bottom:8px">Restaurar backup (.json)</div>'
    +'<label style="display:block;background:linear-gradient(135deg,#0ea5e9,#0284c7);color:#fff;padding:11px;border-radius:10px;font-weight:700;cursor:pointer">'
    +'📁 Toque aqui para escolher o arquivo'
    +'<input id="restInputV159" type="file" accept=".json,application/json,text/plain" style="position:absolute;width:1px;height:1px;opacity:0">'
    +'</label>'
    +'<div id="restMsgV159" style="margin-top:10px;line-height:1.4">Nenhum arquivo selecionado ainda.</div>';
  const f=document.querySelector('footer')||document.body;
  f.appendChild(d);
  const inp=document.getElementById('restInputV159');
  const msg=document.getElementById('restMsgV159');
  inp.addEventListener('change',()=>{
    const file=inp.files&&inp.files[0];
    if(!file){msg.textContent='Nenhum arquivo escolhido.';return;}
    msg.style.color='#7dd3fc';msg.textContent='Lendo '+file.name+' ('+Math.round(file.size/1024)+' KB)...';
    const fr=new FileReader();
    fr.onerror=()=>{msg.style.color='#f87171';msg.textContent='Erro ao ler arquivo.';};
    fr.onload=()=>{
      try{
        let txt=String(fr.result||'').replace(/^\uFEFF/,'').trim();
        let j=JSON.parse(txt);
        let arr=null;
        if(Array.isArray(j))arr=j;
        else if(j&&typeof j==='object'){
          const keys=['animes','anime','animes_lista_v3','list','items','data','backup'];
          for(const k of keys){if(Array.isArray(j[k])){arr=j[k];break;}}
          if(!arr){
            for(const k in j){
              if(Array.isArray(j[k])&&j[k].length&&typeof j[k][0]==='object'){arr=j[k];break;}
            }
          }
        }
        if(!arr||!arr.length){
          msg.style.color='#f87171';
          msg.textContent='Arquivo lido, mas nenhuma lista de animes foi encontrada nele.';
          return;
        }
        try{localStorage.setItem('animes_lista_v3',JSON.stringify(arr));}catch(e){}
        if(j&&Array.isArray(j.mangas)){
          try{localStorage.setItem('mangas_lista_v1',JSON.stringify(j.mangas));}catch(e){}
        }
        if(typeof animes!=='undefined'&&Array.isArray(animes)){
          animes.length=0;
          arr.forEach(x=>animes.push(x));
        }
        try{if(typeof save==='function')save();}catch(e){}
        try{if(typeof render==='function')render();}catch(e){}
        msg.style.color='#22c55e';
        msg.textContent='✅ Backup restaurado! '+arr.length+' animes carregados.';
      }catch(err){
        msg.style.color='#f87171';
        msg.textContent='Erro no JSON: '+err.message+' | Início: '+txt.slice(0,40);
      }
    };
    fr.readAsText(file);
  });
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',box);
else box();
setTimeout(box,600);
})();
