(function(){
if(window.__fixCalc2)return;window.__fixCalc2=1;
function pad(n){return n<10?'0'+n:''+n}
function dn(d){return !d?0:(d.year||0)*10000+(d.month||0)*100+(d.day||0)}
function fD(d){if(!d)return'';if(typeof d==='string')return d;if(d.year&&d.month&&d.day)return pad(d.day)+'/'+pad(d.month)+'/'+d.year;if(d.year&&d.month)return pad(d.month)+'/'+d.year;return d.year?String(d.year):''}
function tOf(n){return (n&&n.title&&(n.title.romaji||n.title.english||n.title.userPreferred||n.title.native))||''}
function stNum(n){
var d=dn(n.startDate);
if(d>0)return d;
if(n.seasonYear){
var sea={WINTER:1,SPRING:2,SUMMER:3,FALL:4}[n.season||'']||1;
return n.seasonYear*10000+sea*100+1;
}
var e=dn(n.endDate);
if(e>0)return e;
return 99999999;
}
window.calcFranchise=function(root,map){
var mf=root.format||'';
if(mf==='MOVIE'){
var sd=root.startDate,ed=root.endDate;
return{seasons:'0',seasonParts:'',upcoming:'',eps:String(root.episodes||''),startDate:sd,endDate:ed,status:root.status||'FINISHED',year:root.seasonYear||(sd&&sd.year)||'',season:root.season||'',duration:root.duration||''};
}
var okF=function(n){
var f=n.format||'';
if(mf==='OVA')return f==='OVA';
if(mf==='MOVIE')return f==='MOVIE';
return f==='TV'||f==='TV_SHORT'||f==='ONA';
};
var items=[],ord=0;
map.forEach(function(n){
ord++;
if(!n||n.type!=='ANIME')return;
if(!okF(n))return;
var p=(typeof parseInfo==='function'?parseInfo(n):{part:0,isRecap:false});
if(p.isRecap&&n.id!==root.id)return;
if(n.id!==root.id&&/spin[- ]?off|gaiden|oratoria/i.test(tOf(n)))return;
items.push({n:n,p:p,ord:ord,st:stNum(n)});
});
if(!items.length)items.push({n:root,p:parseInfo(root),ord:0,st:stNum(root)});
items.sort(function(A,B){if(A.st!==B.st)return A.st-B.st;return A.ord-B.ord});
var seasons=[];
items.forEach(function(it){
var pt=it.p.part||0;
if(seasons.length>0&&pt>1)seasons[seasons.length-1].push(it);
else seasons.push([it]);
});
var now=new Date(),today=now.getFullYear()*10000+(now.getMonth()+1)*100+now.getDate();
var totalEps=0,earliest=null,latestEnd=null,anyRel=false,anyUp=false,anyHi=false,launched=0,activeSplit=false;
var latestStart=0,latestNode=null;
var split=[],up=[];
seasons.forEach(function(arr,idx){
var sn=idx+1;
arr.sort(function(A,B){
var pa=A.p.part||1,pb=B.p.part||1;
if(pa!==pb)return pa-pb;
if(A.st!==B.st)return A.st-B.st;
return (B.n.episodes||0)-(A.n.episodes||0);
});
var gLau=false,gUp=false;
arr.forEach(function(it){
var n=it.n,x=parseInt(n.episodes,10)||0;
var st=n.status||'';
var sdn=dn(n.startDate),edn=dn(n.endDate);
if(st==='NOT_YET_RELEASED'&&sdn>0&&sdn<=today&&(!edn||edn>=today))st='RELEASING';
if(st==='FINISHED'||st==='RELEASING'||st==='HIATUS'){
gLau=true;
if(x>0)totalEps+=x;
if(sdn>0&&(!earliest||sdn<dn(earliest)))earliest=n.startDate;
if(edn>0&&(!latestEnd||edn>dn(latestEnd)))latestEnd=n.endDate;
if(sdn>0&&sdn>latestStart){latestStart=sdn;latestNode=n}
if(st==='RELEASING')anyRel=true;
else if(st==='HIATUS')anyHi=true;
}else if(st==='NOT_YET_RELEASED'){
gUp=true;anyUp=true;
var ds=fD(n.startDate)||(n.seasonYear?String(n.seasonYear):'');
var pl=it.p.part?(' Parte '+it.p.part):'';
up.push({txt:sn+'ª temp.'+pl+(ds?(' em '+ds):' (data a definir)'),sdn:sdn||((n.seasonYear||9999)*10000+900)});
}
});
if(gLau){launched++;if(gUp)activeSplit=true}
if(arr.length>1&&gLau){
var eps=arr.map(function(it){var e=parseInt(it.n.episodes,10);return(e>0?String(e):'?')});
var hasAny=eps.some(function(x){return x!=='?'});
split.push({season:sn,count:arr.length,eps:hasAny?eps:null});
}
});
var seen={},upT=[];
up.sort(function(A,B){return A.sdn-B.sdn});
up.forEach(function(u){if(!seen[u.txt]){seen[u.txt]=1;upT.push(u.txt)}});
if(launched===0&&totalEps<=0)totalEps=parseInt(root.episodes,10)||0;
var status=(anyRel||activeSplit)?'RELEASING':anyUp?'NOT_YET_RELEASED':anyHi?'HIATUS':'FINISHED';
var sdate=earliest||root.startDate||(root.seasonYear?{year:root.seasonYear}:null);
split.sort(function(a,b){return a.season-b.season});
var partsStr=split.map(function(sp){
return sp.season+'ª: '+sp.count+' partes'+(sp.eps?(' ('+sp.eps.join('+')+' eps)'):'');
}).join('; ');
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
