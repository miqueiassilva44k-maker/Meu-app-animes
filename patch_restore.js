(()=>{
if(window.__restore158)return;window.__restore158=1;
function restore(f){
  const fr=new FileReader();
  fr.onload=()=>{
    try{
      const txt=String(fr.result||'').replace(/^\uFEFF/,'');
      const j=JSON.parse(txt);
      let arr=Array.isArray(j)?j:null;
      if(!arr&&j&&typeof j==='object'){
        for(const k of ['animes','anime','animes_lista_v3','list','items','data','backup']){
          if(Array.isArray(j[k])){arr=j[k];break;}
        }
        if(!arr){
          for(const k in j){
            if(Array.isArray(j[k])&&j[k].length&&typeof j[k][0]==='object'){arr=j[k];break;}
          }
        }
      }
      if(!arr||!arr.length){alert('Nenhum anime encontrado no arquivo.');return;}
      localStorage.setItem('animes_lista_v3',JSON.stringify(arr));
      if(j&&Array.isArray(j.mangas)){
        try{localStorage.setItem('mangas_lista_v1',JSON.stringify(j.mangas));}catch(e){}
      }
      alert('Backup restaurado: '+arr.length+' animes!');
      location.reload();
    }catch(e){alert('Erro ao ler backup: '+e.message);}
  };
  fr.readAsText(f);
}
function bind(){
  const old=document.getElementById('importFile');
  if(old&&!old.__fix){
    const inp=document.createElement('input');
    inp.type='file';inp.id='importFile';inp.accept='.json,application/json';
    inp.style.cssText='position:fixed;left:-9999px;top:0;opacity:0;width:1px;height:1px';
    old.parentNode.replaceChild(inp,old);
    inp.__fix=1;
    inp.addEventListener('change',e=>{
      const f=e.target.files&&e.target.files[0];
      if(f)restore(f);
    },true);
  }
  const btn=document.getElementById('importBtn');
  if(btn&&!btn.__fix){
    btn.__fix=1;btn.onclick=null;
    btn.addEventListener('click',e=>{
      e.preventDefault();e.stopImmediatePropagation();
      const inp=document.getElementById('importFile');
      if(inp){inp.value='';inp.click();}
    },true);
  }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bind);
else bind();
setTimeout(bind,600);
})();
