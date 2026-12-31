(function(){
if(window.__abfs)return;window.__abfs=1;
async function gql(q,v){
if(typeof window.gql2==='function'){
try{return await window.gql2(q,v)}catch(e){}
}
var c=new AbortController(),t=setTimeout(function(){try{c.abort()}catch(e){}},5000);
try{
var r=await fetch('https://graphql.anilist.co',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:q,variables:v}),signal:c.signal});
if(!r.ok)return null;
return await r.json();
}catch(e){return null}finally{clearTimeout(t)}
}
var BASE='id type format episodes duration status season seasonYear startDate{year month day} endDate{year month day} title{romaji english native userPreferred} synonyms';
window.getAniById=async function(id){
var q='query($id:Int){Media(id:$id,type:ANIME){'+BASE+' relations{edges{relationType node{id type format}}}}}';
var j=await gql(q,{id:Number(id)});
return j&&j.data&&j.data.Media?j.data.Media:null;
};
window.expandTree=async function(root){
var map=new Map();
if(!root||!root.id)return map;
map.set(root.id,root);
var seen=new Set([root.id]);
var okRel=function(r){return ['SEQUEL','PREQUEL','PARENT'].indexOf(r)!==-1};
var queue=[root];
var depth=0;
while(queue.length&&depth<8&&map.size<120){
var next=[];
var need=[];
var i,j,e,nid;
for(i=0;i<queue.length;i++){
var node=queue[i];
if(!node)continue;
if(node.relations&&node.relations.edges){
for(j=0;j<node.relations.edges.length;j++){
e=node.relations.edges[j];
if(!okRel(e.relationType))continue;
nid=e.node&&e.node.id;
if(!nid||seen.has(nid))continue;
if(e.node.type&&e.node.type!=='ANIME')continue;
seen.add(nid);need.push(nid);
}
}
}
if(!need.length)break;
for(i=0;i<need.length;i+=15){
var ids=need.slice(i,i+15).filter(function(x){return !isNaN(x)});
if(!ids.length)continue;
var q='query($ids:[Int]){Page(perPage:20){media(id_in:$ids,type:ANIME){'+BASE+' relations{edges{relationType node{id type format}}}}}}';
var res=await gql(q,{ids:ids});
var arr=res&&res.data&&res.data.Page&&res.data.Page.media||[];
for(j=0;j<arr.length;j++){
var m=arr[j];
if(!m||!m.id)continue;
map.set(m.id,m);
next.push(m);
}
await new Promise(function(r){setTimeout(r,80)});
}
queue=next;
depth++;
}
return map;
};
})();
