let pkTarget=null,pkList=[];
function closePk(){const m=$('pkModal');if(m)m.classList.add('hidden')}
function openPicker(id,q,list,tr){
if(window.__noPicker)return;
pkTarget=id;pkList=list||[];
let m=$('pkModal');
if(!m){
m=document.createElement('div');m.id='pkModal';m.className='modal';
m.innerHTML='<div class="modal-box" style="max-width:440px;max-height:86vh;overflow:auto"><div style="display:flex;justify-content:space-between;align-items:center"><h3 style="margin:0;font-size:15px">Selecionar anime</h3><button id="pkClose" class="btn btn-sm btn-o" type="button">✕</button></div><p id="pkSub" style="font-size:12px;color:#94a3b8;margin:4px 0 8px"></p><div style="display:flex;gap:6px;margin-bottom:8px"><input id="pkInput" class="inp" type="text" placeholder="Nome em inglês/romaji/português..."/><button id="pkGo" class="btn btn-sm" type="button">Buscar</button></div><div id="pkSug" style="font-size:11px;color:#a5b4fc;margin-bottom:8px"></div><div id="pkRes"></div></div>';
document.body.appendChild(m);
m.onclick=e=>{if(e.target===m)closePk()};
$('pkClose').onclick=closePk;
$('pkGo').onclick=()=>runPk($('pkInput').value.trim());
$('pkInput').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();runPk(e.target.value.trim())}};
}
m.classList.remove('hidden');
const a=animes.find(x=>x.id===id);
$('pkSub').textContent=a?'Atual: '+a.title:'';
$('pkInput').value=q||'';
$('pkSug').innerHTML=tr?('Tradução sugerida: <b>'+esc(tr)+'</b> <button type="button" id="pkUseTr" class="btn btn-sm btn-o" style="margin-left:6px">Usar</button>'):'';
if($('pkUseTr'))$('pkUseTr').onclick=()=>{$('pkInput').value=tr;runPk(tr)};
renderPk(list);
}
function renderPk(list){
const box=$('pkRes');
if(!list||!list.length){box.innerHTML='<p style="font-size:12px;color:#94a3b8;text-align:center;padding:10px">Nenhum resultado. Tente o nome em inglês, romaji ou outra grafia.</p>';return}
pkList=list;
box.innerHTML=list.map((c,i)=>{const sub=(c.titles||[]).find(t=>norm(t)!==norm(c.mainTitle))||'';const meta=[FMT[c.format]||c.format,c.year,c.episodes?c.episodes+' eps':''].filter(Boolean).join(' · ');return '<button type="button" data-i="'+i+'" style="display:flex;gap:10px;width:100%;text-align:left;background:#1b1d25;border:1px solid #334155;border-radius:10px;padding:8px;margin-bottom:6px;cursor:pointer;color:#fff">'+(c.image?'<img src="'+esc(c.image)+'" style="width:44px;height:62px;object-fit:cover;border-radius:6px;flex-shrink:0" onerror="this.style.display=\'none\'"/>':'')+'<div style="flex:1;min-width:0"><div style="font-size:13px;font-weight:600;word-break:break-word">'+esc(c.mainTitle)+'</div>'+(sub?'<div style="font-size:11px;color:#94a3b8;word-break:break-word">'+esc(sub)+'</div>':'')+'<div style="font-size:10px;color:#64748b;margin-top:2px">'+esc(meta)+'</div></div></button>'}).join('');
box.querySelectorAll('button[data-i]').forEach(b=>b.onclick=async()=>{const c=pkList[+b.dataset.i],a=animes.find(x=>x.id===pkTarget);if(!a||!c)return;await applyCand(a,c);save();closePk();render();toast('Dados atualizados')});
}
async function runPk(q){
if(!q)return;$('pkGo').textContent='...';
try{let list=[],tr='';const res=await Promise.allSettled([sAni(q),sJik(q)]);res.forEach(r=>{if(r.status==='fulfilled'&&Array.isArray(r.value))list=list.concat(r.value)});let uniq=dedupC(list),qs=[q];if(!uniq.length){tr=await translatePt(q);if(tr){qs.push(tr);const r2=await Promise.allSettled([sAni(tr),sJik(tr)]);r2.forEach(r=>{if(r.status==='fulfilled'&&Array.isArray(r.value))list=list.concat(r.value)});uniq=dedupC(list)}}const scored=uniq.map(c=>({c,sc:scoreCand(c,qs)})).sort((a,b)=>b.sc-a.sc).map(x=>x.c);$('pkSug').innerHTML=tr?('Tradução sugerida: <b>'+esc(tr)+'</b> <button type="button" id="pkUseTr" class="btn btn-sm btn-o" style="margin-left:6px">Usar</button>'):'';if($('pkUseTr'))$('pkUseTr').onclick=()=>{$('pkInput').value=tr;runPk(tr)};renderPk(scored)}catch(e){renderPk([])}
$('pkGo').textContent='Buscar';
}
