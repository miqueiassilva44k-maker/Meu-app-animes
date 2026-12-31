(function(){
if(window.__fixCalc)return;window.__fixCalc=1;
function pad(n){return n<10?'0'+n:''+n}
function dn(d){return !d?0:(d.year||0)*10000+(d.month||0)*100+(d.day||0)}
function fD(d){if(!d)return'';if(typeof d==='string')return d;if(d.year&&d.month&&d.day)return pad(d.day)+'/'+pad(d.month)+'/'+d.year;if(d.year&&d.month)return pad(d.month)+'/'+d.year;return d.year?String(d.year):''}
window.calcFranchise=function(root,map){
var mf=root.format||'';
if(mf==='MOVIE'){var sd=root.startDate,ed=root.endDate;return{seasons:'0',seasonParts:'',upcoming:'',eps:String(root.episodes||''),startDate:sd,endDate:ed,status:root.status||'FINISHED',year:root.seasonYear||(sd&&sd.year)||'',season:root.season||'',duration:root.duration||''}}
var okF=function(n){var f=n.format||'';if(mf==='OVA')return f==='OVA';if(mf==='MOVIE')return f==='MOVIE';return f==='TV'||f==='TV_SHORT'||f==='ONA'};
var rp=parseInfo(root),rb=rp.base;
var items=[];
map.forEach(function(n){
if(!n||n.type!=='ANIME'||!okF(n))return;
var p=parseInfo(n);
if(p.isRecap&&n.id!==root.id)return;
if(n.id!==root.id){
var simV=sim(p.base,rb);
if(p.base.indexOf(rb)!==-1||rb.indexOf(p.base)!==-1||simV>0.42)p.base=rb;
}
items.push({n:n,p:p});
});
if(!items.length)items.push({n:root,p:rp});
var maxByBase={};
items.forEach(function(it){if(!it.p.isFinal&&it.p.season>0)maxByBase[it.p.base]=Math.max(maxByBase[it.p.base]||0,it.p.season)});
items.forEach(function(it){if(it.p.isFinal){var mb=maxByBase[it.p.base]||0;it.p.season=mb>0?mb+1:1}});
var now=new Date(),today=now.getFullYear()*10000+(now.getMonth()+1)*100+now.getDate();
var maxLaunched=0;
items.forEach(function(it){
var st=it.n.status||'',d=dn(it.n.startDate),e=dn(it.n.endDate);
if(st==='NOT_YET_RELEASED'&&d>0&&d<=today&&(!e||e>=today))st='RELEASING';
if(st==='FINISHED'||st==='RELEASING'||st==='HIATUS')maxLaunched=Math.max(maxLaunched,it.p.season);
});
items.forEach(function(it){
var st=it.n.status||'';
if((st==='NOT_YET_RELEASED'||st==='')&&it.p.season===1&&it.p.part>0&&maxLaunched>1)it.p.season=maxLaunched;
});
var groups=new Map();
items.forEach(function(it){var k=it.p.base+'|s'+it.p.season;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(it)});
var gArr=[];
groups.forEach(function(arr){
var ms=0,se=arr[0].p.season,ba=arr[0].p.base;
arr.forEach(function(it){var d=dn(it.n.startDate);if(d>0&&(!ms||d<ms))ms=d});
gArr.push({arr:arr,base:ba,season:se,minStart:ms});
});
gArr.sort(function(A,B){if(A.season!==B.season)return A.season-B.season;if(A.minStart&&B.minStart&&A.minStart!==B.minStart)return A.minStart-B.minStart;return A.base.localeCompare(B.base)});
var totalEps=0,earliest=null,latestEnd=null,anyRel=false,anyUp=false,anyHi=false,launched=0,latestStart=null,latestNode=null;
var split=[],up=[];
gArr.forEach(function(grp){
var arr=grp.arr,sn=grp.season;
arr.sort(function(A,B){var pa=A.p.part||999,pb=B.p.part||999;if(pa!==pb)return pa-pb;var da=dn(A.n.startDate),db=dn(B.n.startDate);if(da&&db&&da!==db)return da-db;return(B.n.episodes||0)-(A.n.episodes||0)});
var gLau=false;
arr.forEach(function(it){
var n=it.n,x=parseInt(n.episodes,10),st=n.status||'',sd=n.startDate,ed=n.endDate,sdn=dn(sd),edn=dn(ed);
if(st==='NOT_YET_RELEASED'&&sdn>0&&sdn<=today&&(!edn||edn>=today))st='RELEASING';
if(st==='FINISHED'||st==='RELEASING'||st==='HIATUS'){
gLau=true;
if(!isNaN(x)&&x>0)totalEps+=x;
if(sdn>0&&(!earliest||sdn<dn(earliest)))earliest=sd;
if(edn>0&&(!latestEnd||edn>dn(latestEnd)))latestEnd=ed;
if(sdn>0&&(!latestStart||sdn>dn(latestStart))){latestStart=sdn;latestNode=n}
if(st==='RELEASING')anyRel=true;else if(st==='HIATUS')anyHi=true;
}else if(st==='NOT_YET_RELEASED'){
anyUp=true;
var ds=fD(n.startDate)||(n.seasonYear?String(n.seasonYear):'');
var pl=it.p.part?(' Parte '+it.p.part):'';
up.push({txt:sn+'ª temp.'+pl+(ds?(' em '+ds):' (data a definir)'),sdn:sdn||((n.seasonYear||9999)*10000)});
}
});
if(gLau)launched++;
if(arr.length>1){
var eps=arr.map(function(it){var e=parseInt(it.n.episodes,10);return(e>0?String(e):'?')});
var hasAny=eps.some(function(x){return x!=='?'});
split.push({season:sn,count:arr.length,eps:hasAny?eps:null});
}
});
var seen={},upT=[];
up.sort(function(A,B){return A.sdn-B.sdn});
up.forEach(function(u){if(!seen[u.txt]){seen[u.txt]=1;upT.push(u.txt)}});
if(launched===0&&totalEps<=0)totalEps=parseInt(root.episodes,10)||0;
var status=anyRel?'RELEASING':anyUp?'NOT_YET_RELEASED':anyHi?'HIATUS':'FINISHED';
var sdate=earliest||root.startDate||(root.seasonYear?{year:root.seasonYear}:null);
split.sort(function(a,b){return a.season-b.season});
var partsStr=split.map(function(sp){return sp.season+'ª: '+sp.count+' partes'+(sp.eps?(' ('+sp.eps.join('+')+' eps)'):'')}).join('; ');
return{
seasons:String(launched||0),
seasonParts:partsStr,
upcoming:upT.join('; '),
eps:String(totalEps>0?totalEps:(launched?(root.episodes||''):'')),
startDate:sdate,
endDate:(status==='FINISHED'?latestEnd:null),
status:status,
year:(sdate&&sdate.year)?String(sdate.year):(root.seasonYear?String(root.seasonYear):''),
season:(latestNode&&latestNode.season)||root.season||'',
duration:(latestNode&&latestNode.duration)||root.duration||''
};
};
})();
