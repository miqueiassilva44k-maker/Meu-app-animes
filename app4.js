let updatingAll=false;
async function fetchAllMeta(){
  if(updatingAll)return;
  updatingAll=true;
  const btn=$('updateAllBtn'),list=animes.slice(),total=list.length;
  let done=0,failed=0;
  if(btn){btn.disabled=true;btn.textContent='⏳ 0/'+total}
  window.__silent=true;
  window.__noPicker=true;
  window.__batchMode=true;
  window.__compCache=window.__compCache||{};
  const origRender=window.render;
  window.render=function(){};
  try{
    const CONC=2;let idx=0;
    async function worker(){
      while(idx<list.length){
        const item=list[idx++];
        try{await fetchMeta(item.id,false)}catch(e){failed++}
        done++;
        if(btn)btn.textContent='⏳ '+done+'/'+total+(failed?' ('+failed+' falhas)':'');
        await new Promise(r=>setTimeout(r,180));
      }
    }
    const ws=[];for(let i=0;i<CONC;i++)ws.push(worker());
    await Promise.all(ws);
  }finally{
    window.__batchMode=false;
    window.render=origRender;
    window.__silent=false;
    window.__noPicker=false;
    if(btn){btn.disabled=false;btn.textContent='🔄 Atualizar todos'}
    render();
    toast(failed?'Concluído ('+failed+' falhas)':'Atualização concluída');
    updatingAll=false;
  }
}

async function expB(){
  const data={app:'lista-de-animes',version:1,exportedAt:new Date().toISOString(),animes};
  const json=JSON.stringify(data,null,2);
  const fn='backup-animes-'+new Date().toISOString().slice(0,10)+'.json';
  try{
    const f=new File([json],fn,{type:'application/json'});
    if(navigator.canShare&&navigator.canShare({files:[f]})){
      await navigator.share({files:[f],title:'Backup'});
      toast('Backup compartilhado');
      return;
    }
  }catch(e){if(e?.name==='AbortError')return}
  try{
    const b=new Blob([json],{type:'application/json'});
    const u=URL.createObjectURL(b);
    const a=document.createElement('a');
    a.href=u;a.download=fn;
    document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(u),1000);
    toast('Backup salvo');
  }catch(e){toast('Erro ao gerar backup')}
}

function impB(file){
  if(!file)return;
  const r=new FileReader();
  r.onload=e=>{
    try{
      const p=JSON.parse(e.target.result);
      const list=Array.isArray(p)?p:p?.animes;
      if(!Array.isArray(list)){toast('Arquivo inválido');return}
      const valid=list.filter(x=>x&&typeof x.title==='string'&&x.title.trim()).map((x,i)=>sanitize({
        id:x.id!=null?x.id:Date.now()+i,
        num:x.num==null?'':String(x.num).trim(),
        title:String(x.title).trim(),
        watched:Boolean(x.watched),
        note:String(x.note||'').trim(),
        fav:Boolean(x.fav),
        alias:x.alias||'',
        format:x.format||'',
        episodes:x.episodes||'',
        seasons:x.seasons||'',
        seasonParts:x.seasonParts||'',
        upcoming:x.upcoming||'',
        duration:x.duration||'',
        status:x.status||'',
        season:x.season||'',
        year:x.year||'',
        startDate:x.startDate||'',
        endDate:x.endDate||'',
        anilistId:x.anilistId||'',
        malId:x.malId||''
      }));
      if(!valid.length){toast('Nenhum anime válido');return}
      confirmM('Restaurar backup','Substituir por '+valid.length+' animes?',()=>{
        animes=valid;save();render();toast(valid.length+' animes restaurados');
      });
    }catch(err){toast('Erro ao ler arquivo')}
  };
  r.readAsText(file);
}

const ex=$('exportBtn');if(ex)ex.onclick=expB;
const im=$('importBtn');if(im)im.onclick=()=>$('importFile').click();
const ifi=$('importFile');if(ifi)ifi.onchange=e=>{
  const f=e.target.files[0];
  if(f){impB(f);e.target.value=''}
};
const ua=$('updateAllBtn');if(ua)ua.onclick=fetchAllMeta;
if('serviceWorker' in navigator){
  window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}))
}
