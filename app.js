(function(){
'use strict';
// ================= 資料 =================
// 網址後面加 ?demo＝示範模式：每次打開都重新產生假資料，存在另外的地方，不碰真的客人，也不連 Google
var DEMO=/[?&]demo\b/.test(location.search),DK=DEMO?'-demo':'';
var KEY='fang-booking-v1'+DK,BGKEY='fang-export-bg'+DK;
var WD=['日','一','二','三','四','五','六'];
var PARTS=['手','足'];
var DEFAULT_TYPES=['複雜款','卸甲/保養','延甲'];var OLD_STYLES=['貓眼','暈染','純色'];
var TL={'複雜款':'複雜','卸甲/保養':'保養/卸甲'};function tl(t){return TL[t]||t;}
function untl(v){for(var k in TL)if(TL[k]===v)return k;return v;}
// 有特別用途的標籤：rm 會放進「卸甲/保養」行事曆，cx 會從訊息裡認出來。改名後記在 S.roles，刪掉也留著，舊客人才對得上
var ROLE0={cx:'複雜款',rm:'卸甲/保養'};
function role(k){return S.roles&&S.roles[k]||ROLE0[k];}
function retag(a,b){
  var fix=function(o){if(o&&o.types&&o.types.indexOf(a)>-1)o.types=o.types.map(function(t){return t===a?b:t;}).filter(function(t,i,l){return l.indexOf(t)===i;});};
  S.customers.forEach(fix);(S.people||[]).forEach(fix);fix(ui.draft);fix(ui.edit);
}
var SLOTS=['10:00','14:00','17:30'];
function pad(n){return (n<10?'0':'')+n;}
function nextMonth(){var d=new Date();d.setDate(1);d.setMonth(d.getMonth()+1);return d.getFullYear()+'-'+pad(d.getMonth()+1);}
var S;
try{S=DEMO?demoData():JSON.parse(localStorage.getItem(KEY));}catch(e){S=null;}
if(!S||!S.customers)S={month:nextMonth(),nextNo:1,customers:[],off:{},slot:{}};
// 示範用的假資料：今天、明天各 2 位，下個月 20 位
function demoData(){
  var mon=nextMonth(),now=Date.now(),no={},taken={},H=3600000;
  var day=function(n){var t=new Date();t.setDate(t.getDate()+n);return t.getFullYear()+'-'+pad(t.getMonth()+1)+'-'+pad(t.getDate());};
  var sun=function(d){var p=d.split('-');return new Date(+p[0],+p[1]-1,+p[2]).getDay()===0;};
  var free=function(d,s){return !taken[d+s]&&!(s==='17:30'&&sun(d));};
  // 名字、哪天、時段（微調寫在 | 後面）、狀態、客人（舊／未付／已付）、手足、類型、延甲指數、備註、等了幾小時
  var L=[
    ['小美',day(0),'14:00','done','舊','手',['複雜款'],0,'想要貓眼'],['Vivi',day(0),'17:30','done','已付','手',[],0,''],
    ['雅婷',day(1),'10:00','done','舊','足',['卸甲/保養'],0,''],['小雨',day(1),'14:00','done','舊','手',['延甲'],4,'左手食指斷掉'],
    ['Emma',3,'10:00','done','舊','手',['複雜款'],0,'跨年款'],['佩珊',4,'14:00','done','已付','手',[],0,''],['怡君',5,'10:00','done','舊','足',[],0,''],
    ['小晴',5,'17:30','done','舊','手',['延甲'],10,'全延'],['Kelly',7,'14:00|14:30','done','舊','手',['複雜款'],0,'會晚半小時到'],['思妤',8,'10:00','done','未付','手',[],0,''],
    ['婉婷',11,'14:00','done','舊','手',['卸甲/保養'],0,''],['Mia',12,'10:00','done','已付','足',['複雜款'],0,''],['欣怡',12,'14:00','done','舊','手',[],0,''],
    ['小安',14,'17:30','done','舊','手',['複雜款','延甲'],2,''],['筱涵',15,'10:00','done','舊','手',[],0,'婚禮前要做'],['Joyce',18,'14:00','done','未付','手',['複雜款'],0,''],
    ['詩涵',20,'10:00','wait','舊','手',[],0,'',3],['小葵',21,'14:00','wait','未付','手',['複雜款'],0,'',29],['Anna',22,'17:30','wait','舊','足',[],0,'',8],['語彤',25,'10:00','wait','已付','手',['延甲'],6,'',26],
    ['小桃',26,'14:00','todo','舊','手',[],0,''],['Lily',27,'10:00','todo','未付','手',['複雜款'],0,'第一次來'],
    ['子晴',27,'','todo','舊','手',[],0,''],['小夏',28,'','todo','舊','足',['卸甲/保養'],0,'']];
  var list=L.map(function(x,i){
    var d=typeof x[1]==='number'?mon+'-'+pad(x[1]):x[1],p=x[2].split('|'),s=p[0],nm=d.slice(0,7),cands=[],a=null;no[nm]=(no[nm]||0)+1;
    if(s){if(!free(d,s))s=['10:00','14:00','17:30'].filter(function(k){return free(d,k);})[0];taken[d+s]=1;cands.push({d:d,t:s,r:null});a={d:d,s:s,t:p[1]&&s===p[0]?p[1]:s,i:0};}
    else{cands.push({d:d,t:'10:00',r:null});cands.push({d:mon+'-'+pad(28),t:'14:00',r:null});}
    var c={id:'demo'+i,no:no[nm],nm:nm,name:x[0],isNew:x[4]!=='舊',paid:x[4]==='已付',parts:[x[5]],types:x[6],ext:x[7],note:x[8],msg:x[0]+'\n'+cands.map(function(k){return +k.d.slice(5,7)+'/'+ +k.d.slice(8)+' '+k.t;}).join('　')+(x[8]?'\n'+x[8]:''),cands:cands,days:[],a:a,st:x[3],created:now-(L.length-i)*H};
    if(x[9])c.sent=now-x[9]*H-6e4;else if(x[3]==='done')c.sent=now-48*H;return c;
  });
  var off={},slot={};off[mon+'-09']=1;off[mon+'-19']=1;slot[mon+'-13 17:30']=false;slot[mon+'-06 10:00']=false;
  return {month:mon,nextNo:1,customers:list,off:off,slot:slot,types:DEFAULT_TYPES.slice(),typesV:2,shop:{addr:'示範路 1 號 2 樓（假的）',bank:'000-示範帳號（假的）'}};
}
// 舊資料升級
if(!S.slot)S.slot={};
if(!S.types)S.types=DEFAULT_TYPES.slice();
var oldTypes=!S.typesV;// 早期的貓眼、暈染、純色搬去備註，只在舊資料第一次打開時做
if(!S.typesV){S.types=DEFAULT_TYPES.concat(S.types.filter(function(t){return DEFAULT_TYPES.indexOf(t)<0&&OLD_STYLES.indexOf(t)<0;}));S.typesV=2;}
var KINDS=[['pending','未確認','#BFB8B1'],['old','舊客','#9CB59A'],['oldPaid','舊客已付訂','#6E8C6B'],['newUnpaid','新客未付訂','#EBC3C3'],['newPaid','新客已付訂','#C98B8F'],['remove','卸甲/保養','#CDAE8B']];
if(!S.colors){S.colors={};KINDS.forEach(function(k){S.colors[k[0]]=k[2];});}
// 後來才加的分類，舊資料裡沒有顏色：用預設的，不寫進資料，兩台才不會因此跳出「都改過」
function colorOf(k){for(var i=0;i<KINDS.length;i++)if(KINDS[i][0]===k)return S.colors[k]||KINDS[i][2];}
function kindName(k){for(var i=0;i<KINDS.length;i++)if(KINDS[i][0]===k)return KINDS[i][1];return k;}
function calName(k){return kindName(k);}
function TYPESF(){return S.types;}
if(S.closed){Object.keys(S.closed).forEach(function(k){if(S.closed[k])S.slot[k]=false;});delete S.closed;}
S.customers.forEach(function(c){
  if(!c.parts){c.parts=c.part?[c.part]:['手'];delete c.part;}
  if(!c.types){c.types=c.type?[c.type]:[];delete c.type;}
  if(c.ext==null)c.ext=0;
  var oldSt=!oldTypes?[]:c.types.filter(function(t){return OLD_STYLES.indexOf(t)>-1;});
  if(oldSt.length){c.types=c.types.filter(function(t){return OLD_STYLES.indexOf(t)<0;});if((c.note||'').indexOf(oldSt.join('、'))<0)c.note=((c.note?c.note+'・':'')+oldSt.join('、')).trim();}
  if(c.parts.length>1)c.parts=[c.parts[0]];
  if(c.a&&c.st==='todo')c.tried=true;
});
// ---- 編號：每個月從 1 開始。nm＝算在哪個月（看預約日期），nos＝每個月發到幾號，刪掉的不再用 ----
function firstMonth(cands,days){var a=(cands||[]).map(function(x){return x.d;}).concat(days||[]).filter(Boolean).sort();return a.length?a[0].slice(0,7):'';}
function numFix(){
  if(!S.nos)S.nos={};
  var top=null;S.customers.forEach(function(c){
    if(!c.nm){c.nm=c.a?c.a.d.slice(0,7):firstMonth(c.cands,c.days)||S.month;if(!top||c.no>top.no)top=c;}
    S.nos[c.nm]=Math.max(S.nos[c.nm]||0,c.no||0);
  });
  if(top&&S.nextNo-1>top.no)S.nos[top.nm]=Math.max(S.nos[top.nm],S.nextNo-1);// 舊版刪掉過的號碼也不要再用
}
function nextNum(nm){return S.customers.some(function(c){return c.nm===nm;})?(S.nos[nm]||0)+1:1;}// 那個月的客人全刪完就從 1 重新開始
// 不是正在看的那個月，號碼前面標上月份，才不會有兩個 01
function noText(c){return (c.nm&&c.nm!==S.month?+c.nm.slice(5)+'月 ':'')+pad(c.no);}
function byNew(a,b){return (a.created||0)-(b.created||0)||a.no-b.no;}
numFix();
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){toast('存不進去，可能是私密瀏覽模式');}syncSoon();}
save();
var ui={tab:'main',open:null,day:null,draft:null,edit:null,expShowNames:false};

// ---- 復原 ----
var U=[];
function snap(label){U.push({label:label,data:JSON.stringify({customers:S.customers,off:S.off,slot:S.slot,slotT:S.slotT,nextNo:S.nextNo,nos:S.nos,types:S.types,roles:S.roles,people:S.people,colors:S.colors})});if(U.length>40)U.shift();}
function undo(){
  var u=U.pop();if(!u){toast('沒有可以復原的');return;}
  var d=JSON.parse(u.data);S.customers=d.customers;S.off=d.off;S.slot=d.slot;S.slotT=d.slotT;S.nextNo=d.nextNo;S.nos=d.nos;if(d.types)S.types=d.types;S.roles=d.roles;if(d.people)S.people=d.people;if(d.colors)S.colors=d.colors;save();
  closeModal(true);ui.open=null;render();toast('已復原：'+u.label);
}

// ---- 小工具 ----
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function ym(){var p=S.month.split('-');return {y:+p[0],m:+p[1]};}
function dateObj(d){var p=d.split('-');return new Date(+p[0],+p[1]-1,+p[2]);}
function fmtD(d,withWd){var o=dateObj(d);return (o.getMonth()+1)+'/'+o.getDate()+(withWd?'（'+WD[o.getDay()]+'）':'');}
function toMin(t){var p=t.split(':');return +p[0]*60+ +p[1];}
function fromMin(m){m=((m%1440)+1440)%1440;return pad(Math.floor(m/60))+':'+pad(m%60);}
function slotKey(d,s){return d+' '+s;}
function slotDefaultOpen(d,s){return !(s==='17:30'&&dateObj(d).getDay()===0);}
function slotOpen(d,s){var v=S.slot[slotKey(d,s)];return v==null?slotDefaultOpen(d,s):v;}
function setSlotOpen(d,s,on){if(on===slotDefaultOpen(d,s))delete S.slot[slotKey(d,s)];else S.slot[slotKey(d,s)]=on;}
// 某天某個時段臨時改成別的時間（例如 17:30 → 18:00）。時段本身還是同一格，只有寫出來的時間不同
function slotTime(d,s){return S.slotT&&S.slotT[slotKey(d,s)]||s;}
function setSlotTime(d,s,t){if(!S.slotT)S.slotT={};if(t===s)delete S.slotT[slotKey(d,s)];else S.slotT[slotKey(d,s)]=t;if(!Object.keys(S.slotT).length)delete S.slotT;}
function occupant(d,s,except){for(var i=0;i<S.customers.length;i++){var c=S.customers[i];if(c!==except&&c.id!==(except&&except.id)&&c.a&&c.a.d===d&&c.a.s===s)return c;}return null;}
function byId(id){for(var i=0;i<S.customers.length;i++)if(S.customers[i].id===id)return S.customers[i];return null;}
function clone(o){return JSON.parse(JSON.stringify(o));}
var CIRC='①②③④⑤⑥⑦⑧⑨⑩';

// 候選時段 → 可以排的 slot（依序）
// 彈性時段：插在三個時段中間的客人，s 記成 'x'，不佔 10:00／14:00／17:30，也不會互相擋到
function flexOn(d){return S.customers.filter(function(c){return c.a&&c.a.d===d&&c.a.s==='x';}).sort(byTime);}
function candOptions(c){
  if(c.x)return [{s:'x',t:c.t}];
  if(c.t){
    return [{s:slotOf(c.t,c.d),t:c.t}];
  }
  if(c.r==='am')return [{s:'10:00',t:slotTime(c.d,'10:00')}];
  if(c.r==='pm')return [{s:'14:00',t:slotTime(c.d,'14:00')}];
  if(c.r==='eve')return [{s:'17:30',t:slotTime(c.d,'17:30')}];
  return SLOTS.map(function(s){return {s:s,t:slotTime(c.d,s)};});
}
function candState(cust,c){
  if(S.off[c.d])return {k:'off'};
  if(c.x)return {k:'free',s:'x',t:c.t};
  var opts=candOptions(c),taken=null;
  for(var i=0;i<opts.length;i++){
    var o=opts[i];if(!slotOpen(c.d,o.s))continue;
    var oc=occupant(c.d,o.s,cust);
    if(!oc)return {k:'free',s:o.s,t:o.t};
    taken=taken||oc;
  }
  return taken?{k:'taken',by:taken.name}:{k:'closed'};
}
function assignFirst(cust){
  for(var i=0;i<cust.cands.length;i++){var st=candState(cust,cust.cands[i]);if(st.k==='free'){cust.a={d:cust.cands[i].d,s:st.s,t:st.t,i:i};return true;}}
  cust.a=null;return false;
}
// 顯示候選：沒寫時間的直接顯示會排到的時間
function candLabel(cust,c,i){
  var st=candState(cust,c),lab=(CIRC[i]||(i+1))+' '+fmtD(c.d)+' ';
  if(c.t)return lab+c.t;
  if(cust&&cust.a&&cust.a.i===i)return lab+cust.a.t;
  if(st.k==='free')return lab+st.t;
  return lab+({am:'10:00',pm:'14:00',eve:'17:30'}[c.r]||'滿');
}
function stateText(st){return st.k==='off'?'休假':st.k==='taken'?esc(st.by)+' 約走':st.k==='closed'?'不開放':'';}
// ---- 一天三個時段：客人可以（cands）／敲定（a） ----
var RANGE_T={am:'10:00',pm:'14:00',eve:'17:30'};
// 時間算哪一格。那天有調過時間的，調過的時間也算那一格（17:30 提早成 17:00，17:00 就不會被當成下午那格）
function slotOf(t,d){
  if(SLOTS.indexOf(t)>-1)return t;
  var m=toMin(t),best=SLOTS[0];SLOTS.forEach(function(s){if(Math.min(toMin(s),toMin(slotTime(d,s)))<=m)best=s;});return best;
}
// 某天某時段有沒有在「客人可以」裡：回傳 {i,t}
function candAt(cands,d,s){for(var i=0;i<cands.length;i++){var x=cands[i];if(x.d!==d)continue;var o=candOptions(x);for(var k=0;k<o.length;k++)if(o[k].s===s)return {i:i,t:o[k].t};}return null;}
function slotState(d,s,cust){if(S.off[d])return {k:'off'};if(s==='x')return {k:'free'};if(!slotOpen(d,s))return {k:'closed'};var oc=occupant(d,s,cust);return oc?{k:'taken',by:oc.name}:{k:'free'};}
// 訊息裡的「全天／早上／下午」攤成一個一個時段，方便一格一格點
function expandCands(list){
  var out=[];
  function add(y,soft){var s=slotOf(y.t,y.d);for(var i=0;i<out.length;i++){if(!out[i].x&&out[i].d===y.d&&slotOf(out[i].t,out[i].d)===s){if(out[i].soft&&!soft){out[i].t=y.t;delete out[i].soft;}return;}}if(soft)y.soft=true;out.push(y);}
  list.forEach(function(x){
    if(x.x)out.push(x);
    else if(x.t)add({d:x.d,t:x.t,r:null});
    else if(x.r==='all')SLOTS.forEach(function(s){add({d:x.d,t:slotTime(x.d,s),r:null},true);});
    else add({d:x.d,t:slotTime(x.d,RANGE_T[x.r]||SLOTS[0]),r:null});
  });
  out.forEach(function(y){delete y.soft;});return out;
}
function expandEdit(e){
  if(!e.cands.some(function(x){return !x.t;}))return;
  var a=e.a;e.cands=expandCands(e.cands);
  if(a){var h=candAt(e.cands,a.d,a.s);if(h)a.i=h.i;else{e.cands.push(a.s==='x'?{d:a.d,t:a.t,r:null,x:true}:{d:a.d,t:a.s,r:null});a.i=e.cands.length-1;}}
}
function dropCand(o,i){o.cands.splice(i,1);if(o.pick===i)o.pick=null;else if(o.pick!=null&&o.pick>i)o.pick--;}
// days＝訊息裡有寫、但還沒選時段的日期，也要列出來
function candDays(cands,days){var a=(days||[]).slice();cands.forEach(function(x){if(a.indexOf(x.d)<0)a.push(x.d);});return a;}
// 每天一排、三格：點一下＝客人可以，再點一下＝敲定，再點一下＝拿掉
function dayGrid(cands,pick,cust,act,days){
  return candDays(cands,days).map(function(d){
    var cells=SLOTS.map(function(s){
      var hit=candAt(cands,d,s),st=slotState(d,s,cust),isPick=!!hit&&pick===hit.i&&st.k==='free',isOk=!!hit&&!isPick;
      var t=hit?hit.t:slotTime(d,s),base='flex: 1 1 0; min-width: 0; height: 52px; border-radius: 12px; padding: 0 2px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; '+F.hand+'; ';
      var tm=function(c,strike){return '<span style="'+F.sora+'; font-size: 16px; font-weight: 600; line-height: 1.1; color: '+c+(strike?'; text-decoration: line-through':'')+'">'+t+'</span>';};
      var sub=function(text,c,b){return '<span style="font-size: 11px; line-height: 1.2; color: '+c+'; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%'+(b?'; font-weight: 700':'')+'">'+text+'</span>';};
      var attrs='type="button" data-act="'+act+'" data-d="'+d+'" data-s="'+s+'"';
      if(st.k!=='free'){
        var inner=tm('#B39C88',true)+sub(stateText(st),isOk?'#7E9A7B':'#AB9481');
        if(isOk)return '<button '+attrs+' aria-label="'+fmtD(d)+' '+t+' '+stateText(st)+'，客人可以，點一下拿掉" style="'+base+'border: 1.5px dashed #B7C8B4; background: transparent">'+inner+'</button>';
        return '<div aria-label="'+fmtD(d)+' '+t+' '+stateText(st)+'" style="'+base+'border: 1px dashed #E6D6C3; background: transparent">'+inner+'</div>';
      }
      if(isPick)return '<button '+attrs+' aria-pressed="true" aria-label="'+fmtD(d)+' '+t+' 敲定，點一下拿掉" style="'+base+'border: 1.5px solid #A0623F; background: #E6BB90">'+tm('#4A382E')+sub('✓ 敲定','#4A382E',true)+'</button>';
      if(isOk)return '<button '+attrs+' aria-label="'+fmtD(d)+' '+t+' 客人可以，再點一下敲定" style="'+base+'border: 1.5px solid #636039; background: #E8E6D3">'+tm('#524F2E')+sub('客人可以','#524F2E',true)+'</button>';
      return '<button '+attrs+' aria-label="'+fmtD(d)+' '+t+' 空，點一下記成客人可以" style="'+base+'border: 1.5px dashed #CDB49B; background: #FFFCF7">'+tm('#5F4B3D')+sub('空','#AB9481')+'</button>';
    }).join('');
    var o=dateObj(d);
    return '<div style="display: flex; align-items: center; gap: 6px; margin-top: 8px"><div style="width: 50px; flex: none; text-align: center; line-height: 1.15"><div style="'+F.sora+'; font-size: 16px; font-weight: 600; color: #4A382E">'+fmtD(d)+'</div><div style="font-size: 12px; color: '+(S.off[d]?'#A8432F':'#85705F')+'">'+(S.off[d]?'休假':'週'+WD[o.getDay()])+'</div></div>'+cells+'</div>'+flexCell(d);
  }).join('');
  // 彈性時段放在那天的下面一排
  function flexCell(d){
    var hit=candAt(cands,d,'x');if(!hit)return '';var on=pick===hit.i&&!S.off[d];if(on&&cust&&cust.a&&cust.a.s==='x')hit.t=cust.a.t;
    return '<button type="button" data-act="'+act+'" data-d="'+d+'" data-s="x" aria-pressed="'+on+'" aria-label="'+fmtD(d)+' 彈性時段 '+hit.t+(on?' 敲定，點一下拿掉':' 客人可以，再點一下敲定')+'" style="display: flex; align-items: center; justify-content: center; gap: 8px; width: calc(100% - 56px); height: 38px; margin: 6px 0 0 56px; border-radius: 12px; '+(on?'border: 1.5px solid #A0623F; background: #E6BB90; color: #4A382E':'border: 1.5px solid #636039; background: #E8E6D3; color: #524F2E')+'"><span style="'+F.sora+'; font-size: 16px; font-weight: 600">'+hit.t+'</span><span style="font-size: 12px; font-weight: 700">'+(S.off[d]?'彈性・休假':on?'✓ 彈性・敲定':'彈性・客人可以')+'</span></button>';
  }
}
// 點格子：沒記→客人可以→敲定→拿掉
function tapSlot(o,d,s,cust){
  var hit=candAt(o.cands,d,s),st=slotState(d,s,cust);
  if(!hit){if(st.k!=='free'){toast(fmtD(d)+' '+s+' '+(stateText(st)||'沒空'));return false;}o.cands.push({d:d,t:slotTime(d,s),r:null});return true;}
  var x=o.cands[hit.i];
  if(!x.t&&x.r==='all'){o.cands.splice(hit.i,1);var add=expandCands([x]);var at=hit.i;add.forEach(function(y){o.cands.splice(at++,0,y);});if(o.pick!=null&&o.pick>hit.i)o.pick+=add.length-1;else if(o.pick===hit.i)o.pick=null;hit=candAt(o.cands,d,s);}
  if(st.k!=='free'||o.pick===hit.i){dropCand(o,hit.i);return true;}
  o.pick=hit.i;return true;
}
function services(c,sep){
  var a=c.parts.slice();c.types.forEach(function(t){a.push(t==='延甲'&&c.ext?'延甲 '+c.ext+' 指':tl(t));});
  return a.join(sep||'・');
}

// ================= 解析 LINE 訊息 =================
function parseMsg(text){
  var out={name:'',cands:[],parts:[],isNew:null,types:[],ext:0};
  if(!text)return out;
  var t=text.replace(/[０-９]/g,function(ch){return String.fromCharCode(ch.charCodeAt(0)-65248);}).replace(/：/g,':').replace(/．/g,'.');
  var Y=ym(),re=/(\d{1,2})\s*[\/月]\s*(\d{1,2})\s*[日號号]?/g,m,hits=[];
  while((m=re.exec(t))){var mo=+m[1],da=+m[2];if(mo<1||mo>12||da<1||da>31)continue;hits.push({mo:mo,da:da,i:m.index,end:re.lastIndex});}
  hits.forEach(function(h,k){
    var seg=t.slice(h.end,k+1<hits.length?hits[k+1].i:t.length);
    seg=seg.replace(/^\s*[（(][^）)]{1,3}[）)]/,'').replace(/^\s*(週|星期|禮拜)[一二三四五六日天]/,'');
    var y=Y.y;if(h.mo<Y.m-6)y++;else if(h.mo>Y.m+6)y--;
    var c={d:y+'-'+pad(h.mo)+'-'+pad(h.da),t:null,r:'all'};
    var pmW=/下午|午後|晚上|傍晚|晚/.test(seg),hh=null,mm=0,x;
    if((x=seg.match(/(\d{1,2})\s*[:.]\s*(\d{2})/))){hh=+x[1];mm=+x[2];}
    else if((x=seg.match(/(\d{1,2})\s*點\s*(半|(\d{1,2})\s*分?)?/))){hh=+x[1];mm=x[2]==='半'?30:(x[3]?+x[3]:0);}
    else if((x=seg.match(/^\s*(?:早上|上午|下午|晚上|中午)?\s*(\d{1,2})(?![\d\/)）])\s*[.。]?/))){hh=+x[1];}
    if(hh!=null&&hh<24&&mm<60){if((pmW&&hh<12)||hh<=8)hh+=12;if(hh<24){c.t=pad(hh)+':'+pad(mm);c.r=null;}}
    if(!c.t){if(/早上|上午|早/.test(seg))c.r='am';else if(/下午|午後/.test(seg))c.r='pm';else if(/晚上|傍晚/.test(seg))c.r='eve';else if(/全天|整天|都可|都行|都ok/i.test(seg))c.any=true;}
    if(!out.cands.some(function(z){return z.d===c.d&&z.t===c.t&&z.r===c.r;}))out.cands.push(c);
  });
  var lines=t.split(/\n/).map(function(s){return s.trim();}).filter(Boolean);
  for(var i=0;i<lines.length;i++){
    var L=lines[i].replace(/^(姓名|名字|名稱|暱稱|name)\s*:?\s*/i,'').replace(/(\+?886[-\s]?|0)9[\d\-\s]{8,11}/g,'').replace(/\d[\d\-\s]{6,}\d/g,'').replace(/[\/,，、\s]+$/,'').replace(/^[\/,，、\s]+/,'').trim();
    if(L&&L.length<=10&&!/\d+\s*[\/月]/.test(L)&&!/[想約可以預要做嗎吧～~!！?？]/.test(L)){out.name=L;break;}
  }
  if(!out.name&&lines.length){var pre=lines[0].replace(/^(姓名|名字|名稱|暱稱|name)\s*:?\s*/i,'').split(/[\d０-９(（]/)[0].replace(/[\/,，、:\s]+$/,'').trim();
    if(pre&&pre.length<=10&&!/[想約可以預要做嗎吧～~!！?？]/.test(pre))out.name=pre;}
  if(/腳|足/.test(t)&&!/手/.test(t))out.parts.push('足');else if(/手/.test(t))out.parts.push('手');
  if(/第一次|新客|初次|沒做過/.test(t))out.isNew=true;else if(/舊客|老客|上次|一樣的/.test(t))out.isNew=false;
  [[role('cx'),'複雜|彩繪'],[role('rm'),'卸甲|保養'],['延甲','延甲|延長']].forEach(function(p){if(S.types.indexOf(p[0])>-1&&new RegExp(p[1]).test(t))out.types.push(p[0]);});
  var ex=t.match(/(?:延甲|延長)[^\d]{0,4}(\d{1,2})\s*指/)||t.match(/(\d{1,2})\s*指\s*(?:延甲|延長)/);
  if(ex){var n=+ex[1];if(n>=1&&n<=10){out.ext=n;if(out.types.indexOf('延甲')<0)out.types.push('延甲');}}
  return out;
}

// ================= 訊息與行事曆 =================
// ---- 訊息範本：{名字}{日期}{時間}{項目}{月} 複製時會換成那位客人的資料 ----
var TAGS=['名字','日期','時間','項目','月','開放日','開放時間','地址','匯款帳號'];
var NEW_TPL='《新客預約》\n您好～感謝您的預約♡ ྀི \n請先確認以下資料無誤再匯款噢💛\n⊱ ་༘ ࿐ ⊱ ་༘ ࿐ ⊱ ་༘ ࿐ ⊱ ་༘ ࿐ ⊱ ་༘ \n預約資訊៸៸\n姓名：\n電話：\n日期：{日期}\n項目：{項目}\n\n⊱ ་༘ ࿐ ⊱ ་༘ ࿐ ⊱ ་༘ ࿐ ⊱ ་༘ ࿐ ⊱ ་༘ \n❦ 單項目定金500$ \n    請於24小時內完成匯款完成。\n❦ 臨時預約（預約隔天）\n    請於2小時內匯款完成。\n❦ 匯款完成 請回報後五碼\n    確認收到定金 才會登記到預約表\n    當您收到「已幫您完成預約登記」\n    才表示預約成功✅\n\n🔺逾時匯款說明៸៸\n      若會延後匯款請先禮貌告知。\n      無告知 逾時將會自動取消本次預約\n      『恕不另行通知』⚠️\n\n⛔️再次提醒\n      初次預約就放鳥或取消>直入黑單\n      更改時間《 限一次 》\n⊱ ་༘ ࿐ ⊱ ་༘ ࿐ ⊱ ་༘ ࿐ ⊱ ་༘ ࿐ ⊱ ་༘ \n\n❦ 付款完成，表示同意工作室所有規範\n    如無故未到且無合理證明定金不退還\n    隨意取消同等惡意放鳥，定金不退還\n    請事先詳閱清楚。\n\n❦ 匯款帳號៸៸\n    {匯款帳號}';
var DEFAULT_TPLS=[
  {k:'newcust',name:'新客預約',body:NEW_TPL},
  {k:'open',name:'開放預約訊息',body:'{月}月/ 開放預約囉♥︎\n❈ 請先詳閱本工作室預約須知\n☺︎  無故放鳥/取消 往後都必需先付定金\n☻︎  新客首次預約需付定金 \n      首次預約就放鳥會直接入黑名單噢\n       ⤷〈 定金收取500$ 〉  \n——————————————————\n🔆溫馨提醒𓂃\n『 預約請多備幾個時段 』‼️‼️\n避免訊息來往等候，錯過理想時段。\n\n☼ 預約成功表示同意所有規範並願遵守\n𓂃以上預約相關問題歡迎私訊討論♡'},
  {k:'month',name:'本月事宜',body:'🔆『本月事宜🌟 』\n。需 延甲2指以上/手繪/排鑽/複雜款\n請事先告知‼️\n請事先告知‼️\n請事先告知‼️\n\n。{月}月預約，{開放日} {開放時間}統一開放\n相關事宜這幾天會再整理一下，到時候時段會一起先發給你們參考，但『時間到才能約』蛤‼️'},
  {k:'confirm',name:'預約確認',body:'確認預約時間無誤，再回覆貼圖確認 ♡\n預約時間：{日期}{時間}\n項目：{項目}'},
  {k:'remind',name:'明日預約提醒',body:'提醒您⸝꙳.˖ 明天有預約{時間} 💅🏻 \n🟡收到通知請回覆貼圖表示有收到！\n┈┈┈┈┈┈┈┈┈┈┈┈┈┈\n⛧ 工作室地址： \n《 開車請先告知 這裡不一定有車位 》\n{地址}\n┈┈┈┈┈┈┈┈┈┈┈┈┈┈\n⟢ ྀིྀིྀིྀིྀི 請準時抵達⋄切勿早到/晚到！！！！\n⟢ ྀིྀིྀིྀིྀི 遲到 20分取消當日預約並視同放鳥\n⟢ ྀིྀིྀིྀིྀི 工作室冷氣開放 怕冷請帶件外套🧥'},
  {k:'off',name:'休假衝突回覆',body:'不好意思～{日期} 剛好是休假日 🙏\n可以再給我其他想約的時間嗎？'},
  {k:'full',name:'時段已滿回覆',body:'不好意思～你給的時段剛好都約滿了 🙏\n可以再給我其他想約的時間嗎？'},
  {k:'release',name:'24 小時釋出通知',body:'您好～{日期}{時間} 的預約，因超過 24 小時未收到回覆，時段先釋出囉，需要再約可以再跟我說 ♡'}
];
if(!S.tpls)S.tpls=clone(DEFAULT_TPLS);
// 以前的預設字：沒改過的才自動換成新版，自己改過的不動
var OLD_TPLS={
  newcust:[NEW_TPL.replace('日期：{日期}','日期：/（　）').replace('項目：{項目}','項目：').replace('限一次','限ㄧ次').replace('{匯款帳號}','（按「編輯範本」把這行換成你的匯款帳號）')],
  open:['{月}月／開放預約囉♥\n請先詳閱本工作室預約須知，再傳預約訊息給我 ♡'],
  month:['年前預約 12/20 22:00 統一開放','{月}月預約 {開放日} {開放時間} 統一開放'],
  remind:['提醒您⸝⋆. 明天有預約{時間}，收到通知請回覆貼圖 ♡']
};
function tplFix(){S.tpls.forEach(function(x){if(!OLD_TPLS[x.k]||OLD_TPLS[x.k].indexOf(x.body)<0)return;DEFAULT_TPLS.forEach(function(d){if(d.k===x.k){x.body=d.body;x.name=d.name;}});});}
tplFix();
// ---- 工作室資料：地址、匯款帳號。只存在這台和她的試算表，不寫在程式裡（程式是公開的） ----
var SHOP=[['addr','地址','地圖連結或地址'],['bank','匯款帳號','銀行（代碼）帳號']];
function shopOpt(){return S.shop||(S.shop={addr:'',bank:''});}
function shopFill(t){var o=shopOpt();SHOP.forEach(function(x){t=t.split('{'+x[1]+'}').join(o[x[0]]||'');});return t;}
// 範本要用但還沒填：先請她填，免得傳出去是空的
function shopMiss(body){var o=shopOpt(),m=SHOP.filter(function(x){return body.indexOf('{'+x[1]+'}')>-1&&!(o[x[0]]||'').trim();});if(!m.length)return false;if(modalState)closeModal(true);openModal('shop');toast('先填'+m.map(function(x){return x[1];}).join('、')+'，存好再複製一次');return true;}
// ---- 開放預約的時間：平常是前一個月的 day 號 time；ex 是單獨改過的月份 ----
function openOpt(){if(!S.openAt)S.openAt={day:20,time:'22:00',ex:{}};if(!S.openAt.ex)S.openAt.ex={};return S.openAt;}
function openFor(mk,o){o=o||openOpt();var e=o.ex[mk];if(e)return {d:e.d,t:e.t,ex:true};var p=mk.split('-'),last=new Date(+p[0],+p[1]-1,0).getDate();return {d:ymdOf(new Date(+p[0],+p[1]-2,Math.min(o.day,last))),t:o.time};}
function openFill(t){var a=openFor(S.month);return String(t||'').replace(/\{開放日\}/g,fmtD(a.d)).replace(/\{開放時間\}/g,a.t).replace(/\{月\}/g,String(ym().m));}
function tplBody(k){for(var i=0;i<S.tpls.length;i++)if(S.tpls[i].k===k)return S.tpls[i].body;for(i=0;i<DEFAULT_TPLS.length;i++)if(DEFAULT_TPLS[i].k===k)return DEFAULT_TPLS[i].body;return '';}
function hasCustTag(body){return /\{(名字|日期|時間|項目)\}/.test(body);}
function fillTpl(body,c){
  var a=c&&c.a,m=a?+a.d.split('-')[1]:ym().m;
  var op=openFor(S.month);body=shopFill(body).replace(/\{開放日\}/g,fmtD(op.d)).replace(/\{開放時間\}/g,op.t);
  return body.replace(/\{名字\}/g,c?c.name:'').replace(/\{日期\}/g,a?fmtD(a.d,true):'').replace(/\{時間\}/g,a?a.t:'').replace(/\{項目\}/g,c?services(c,'、'):'').replace(/\{月\}/g,String(m));
}
function msgConfirm(c){return fillTpl(tplBody('confirm'),c);}
function msgFull(c){return fillTpl(tplBody('full'),c);}
function msgRelease(c){return fillTpl(tplBody('release'),c);}
function copy(text,done){
  function ok(){toast(done||'已複製');copyTick();}
  function fallback(){var ta=document.createElement('textarea');ta.value=text;ta.setAttribute('readonly','');ta.style.position='fixed';ta.style.top='0';ta.style.opacity='0';document.body.appendChild(ta);ta.select();ta.setSelectionRange(0,99999);var r=false;try{r=document.execCommand('copy');}catch(e){}document.body.removeChild(ta);if(r)ok();else toast('複製失敗，請手動複製');}
  if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(text).then(ok,fallback);else fallback();
}
function icsEsc(s){return String(s).replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\r?\n/g,'\\n');}
function icsFold(line){
  var enc=new TextEncoder(),out=[],cur='',len=0,raw=Array.from(line),chars=[];for(var q=0;q<raw.length;q++){if(raw[q]==='\\'&&q+1<raw.length){chars.push(raw[q]+raw[q+1]);q++;}else chars.push(raw[q]);}
  for(var i=0;i<chars.length;i++){var ch=chars[i],b=enc.encode(ch).length;if(len+b>(out.length?74:75)){out.push(cur);cur=' ';len=1;}cur+=ch;len+=b;}
  out.push(cur);return out.join('\r\n');
}
// 複雜或延甲 3.5 小時，其他 3 小時
var FLEXMIN=60;// 插進來的多半是短項目，先抓 1 小時
function durMin(c){return c.a&&c.a.s==='x'?FLEXMIN:c.types.indexOf(role('cx'))>-1||c.types.indexOf('延甲')>-1?210:180;}
// iPhone 行事曆的月曆縮圖只顯示標題，所以時間要寫在標題最前面
function evTitle(c){return c.a.t+' '+c.name+' '+c.parts.join('・');}
function icsUTC(d,min){var p=d.split('-'),dt=new Date(Date.UTC(+p[0],+p[1]-1,+p[2],0,0,0)+(min-480)*60000);return dt.getUTCFullYear()+pad(dt.getUTCMonth()+1)+pad(dt.getUTCDate())+'T'+pad(dt.getUTCHours())+pad(dt.getUTCMinutes())+'00Z';}
function icsFor(list){
  var now=new Date(),stamp=now.getUTCFullYear()+pad(now.getUTCMonth()+1)+pad(now.getUTCDate())+'T'+pad(now.getUTCHours())+pad(now.getUTCMinutes())+pad(now.getUTCSeconds())+'Z';
  var L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//FANG NAILS//Booking 1.0//ZH-TW','CALSCALE:GREGORIAN','METHOD:PUBLISH'];if(list.length&&list.every(function(c){return icsKind(c)===icsKind(list[0]);}))L.push(icsFold('X-WR-CALNAME:'+icsEsc(calName(icsKind(list[0])))));
  list.forEach(function(c){
    var st=toMin(c.a.t),dur=durMin(c);
    var desc=custDesc(c);
    L.push('BEGIN:VEVENT','UID:'+c.id+'@fang-nails.booking','DTSTAMP:'+stamp,'SEQUENCE:'+(c.icsSeq||0),
      'DTSTART:'+icsUTC(c.a.d,st),'DTEND:'+icsUTC(c.a.d,st+dur),
      icsFold('SUMMARY:'+icsEsc(evTitle(c))),
      icsFold('DESCRIPTION:'+icsEsc(desc)),'STATUS:CONFIRMED','TRANSP:OPAQUE','END:VEVENT');
  });
  L.push('END:VCALENDAR');return L.join('\r\n')+'\r\n';
}
function isStandalone(){return window.navigator.standalone===true||(window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches);}
function b64url(text){var bytes=new TextEncoder().encode(text),bin='';for(var i=0;i<bytes.length;i++)bin+=String.fromCharCode(bytes[i]);return btoa(bin).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
function markIcs(list){list.forEach(function(c){var x=byId(c.id);if(x&&x.a){x.ics=x.a.d+' '+x.a.t;x.icsKind=icsKind(x);x.icsSeq=(x.icsSeq||0)+1;}});save();}
function openIcs(list,name){
  if(!list.length){toast('沒有可以匯出的預約');return;}
  var text=icsFor(list);
  // 主畫面 App 裡打開的行事曆預覽按「加入」不會真的存進去，所以改到 Safari 打開
  if(isStandalone()){
    var w=window.open('ics.html#'+b64url(text),'_blank');
    if(!w)location.href='ics.html#'+b64url(text);
  }else{
    var url=URL.createObjectURL(new Blob([text],{type:'text/calendar;charset=utf-8'}));
    location.href=url;setTimeout(function(){URL.revokeObjectURL(url);},60000);
  }
  markIcs(list);
}
function shareIcs(list,name){
  if(!list.length){toast('沒有可以匯出的預約');return;}
  var file=new File([icsFor(list)],name||'fang-nails.ics',{type:'text/calendar'});
  if(navigator.canShare&&navigator.canShare({files:[file]}))navigator.share({files:[file],title:'FANG NAILS 預約'}).catch(function(){});
  else{var url=URL.createObjectURL(file),a=document.createElement('a');a.href=url;a.download=file.name;document.body.appendChild(a);a.click();document.body.removeChild(a);}
}

// ================= Google 試算表同步 =================
// 本機 localStorage 永遠先存；連得上網路時再送到試算表，由 google/Code.gs 寫進 5 個 Google 日曆
var SYNCKEY='fang-sync'+DK,SYNCBAK='fang-sync-backup'+DK,syncCfg=null,syncT=null,syncBusy=false,syncState='',syncHeld=null,syncReady=false;
if(!DEMO)try{syncCfg=JSON.parse(localStorage.getItem(SYNCKEY));}catch(e){}
function syncStore(){try{if(syncCfg)localStorage.setItem(SYNCKEY,JSON.stringify(syncCfg));else localStorage.removeItem(SYNCKEY);}catch(e){}}
// 正在看哪個月是每台裝置自己的，不同步
function syncPayload(){var o={};Object.keys(S).forEach(function(k){if(k!=='month')o[k]=S[k];});return JSON.stringify(o);}
function syncHash(t){var a=5381,b=52711;for(var i=0;i<t.length;i++){var c=t.charCodeAt(i);a=(a*33^c)>>>0;b=(b*31+c)>>>0;}return t.length+'-'+a.toString(36)+b.toString(36);}
function syncDirty(){return syncCfg&&syncHash(syncPayload())!==syncCfg.hash;}
function syncSoon(){if(!syncReady||!syncCfg)return;clearTimeout(syncT);syncT=setTimeout(syncNow,1500);}
// ---- 背景圖：S.img＝月曆、須知各用哪一張（圖的指紋），S.gallery＝「我的背景」的指紋和縮圖。
// 原圖放雲端硬碟，這台只留正在用的兩張 ----
var SYNCIMG={bg:'fang-export-bg'+DK,notice:'fang-notice-bg'+DK},imgBusy=false,GAL_MAX=60;
function imgLocal(n){try{return localStorage.getItem(SYNCIMG[n])||'';}catch(e){return '';}}
function imgHash(n){var t=imgLocal(n);return t?syncHash(t):'';}
function imgSlot(key){return key===SYNCIMG.notice?'notice':'bg';}
function imgChanged(key){var n=imgSlot(key);if(!S.img)S.img={};S.img[n]=imgHash(n);save();}
function imgPut(n,t){try{if(t)localStorage.setItem(SYNCIMG[n],t);else localStorage.removeItem(SYNCIMG[n]);}catch(e){return false;}if(n==='bg')loadBg();else loadNoticeBg();return true;}
// 這張還沒傳上雲端就換掉的話會不見，先問
function imgSafe(n){
  var h=imgHash(n);if(!syncCfg||!h||(syncCfg.up||{})[h]||imgHash(n==='bg'?'notice':'bg')===h)return true;
  if(!confirm('現在這張背景還沒存到雲端，換掉就會不見。還是要換嗎？'))return false;
  S.gallery=(S.gallery||[]).filter(function(x){return x.h!==h;});return true;
}
function galHas(h){return (S.gallery||[]).some(function(x){return x.h===h;});}
function galAdd(url){
  var h=syncHash(url);
  return new Promise(function(done){
    if(galHas(h)||(S.gallery||[]).length>=GAL_MAX){done();return;}
    var im=new Image();im.onerror=function(){done();};im.onload=function(){
      var cv=document.createElement('canvas'),w=90,k=w/im.width;cv.width=w;cv.height=Math.min(160,Math.max(1,Math.round(im.height*k)));
      cv.getContext('2d').drawImage(im,0,0,w,im.height*k);
      if(!galHas(h)){S.gallery=(S.gallery||[]).concat([{h:h,t:cv.toDataURL('image/jpeg',.6)}]);save();if(modalState&&(modalState.kind==='export'||modalState.kind==='notice'))paintModal();}
      done();
    };im.src=url;
  });
}
function galleryHtml(n){
  if(!syncCfg)return '<p style="font-size: 12px; color: #85705F; margin: 8px 0 0">連接 Google 試算表後，可以存很多張背景輪流換。</p>';
  var g=S.gallery||[],cur=(S.img||{})[n],del=ui.galDel;
  if(!g.length)return '';
  return '<div style="display: flex; align-items: center; margin-top: 14px">'+label('我的背景')+'<span style="font-size: 12px; color: #85705F; margin-left: 8px">'+g.length+' / '+GAL_MAX+'</span><span style="margin-left: auto">'+linkBtn('galMode','',del?'完成':'刪除…','#735F50')+'</span></div>'+
    '<div class="scroll-x" data-gal style="display: flex; gap: 8px; overflow-x: auto; padding: 2px 2px 6px">'+g.slice().reverse().map(function(x,i){
      var on=x.h===cur,src=/^data:image\/jpeg;base64,/.test(x.t)?x.t:'';
      return '<button type="button" data-act="'+(del?'galDel':'galPick')+'" data-id="'+esc(x.h)+'" data-v="'+n+'" aria-pressed="'+on+'" aria-label="'+(del?'刪除背景 ':'使用背景 ')+(i+1)+'" style="position: relative; flex: none; width: 60px; height: 84px; padding: 0; border-radius: 10px; overflow: hidden; border: '+(on?'2.5px solid #A0623F':'1px solid #E6D6C3')+'; background: #F1EBE0"><img alt="" src="'+esc(src)+'" style="width: 100%; height: 100%; object-fit: cover; display: block">'+(del?'<span style="position: absolute; inset: 0; background: rgba(162,86,76,.45); color: #FFFCF7; display: flex; align-items: center; justify-content: center">'+I.close+'</span>':'')+'</button>';}).join('')+'</div>';
}
function syncImages(){
  var cfg=syncCfg;if(!cfg||imgBusy||!S.img)return Promise.resolve();
  imgBusy=true;var p=Promise.resolve();if(!cfg.up)cfg.up={};if(!cfg.full)cfg.full={};
  Object.keys(SYNCIMG).forEach(function(n){p=p.then(function(){
    var want=S.img[n]||'',have=imgHash(n);if(syncCfg!==cfg)return;
    if(want===have){
      if(!want||cfg.up[want])return;
      var data=imgLocal(n);
      return galAdd(data).then(function(){return syncCall(cfg,{action:'putImage',hash:want,data:data});}).then(function(r){if(r.ok&&syncCfg===cfg){cfg.up[want]=1;syncStore();}});
    }
    if(!want){imgPut(n,'');return;}
    if(cfg.full[n]===want)return;// 這台存不下，不要一直重抓
    return syncCall(cfg,{action:'getImage',hash:want}).then(function(r){
      if(!r.ok||syncCfg!==cfg||S.img[n]!==want||syncHash(r.data||'')!==want)return;// 另一台還沒傳完，下次再拿
      cfg.up[want]=1;if(!imgPut(n,r.data))cfg.full[n]=want;syncStore();
    });
  });});
  var end=function(){imgBusy=false;};return p.then(end,end);
}
function custDesc(c){return '服務：'+services(c,'、')+'\n客人：'+(c.isNew?'新客':'舊客')+(c.isNew||c.paid?'（訂金'+(c.paid?'已收':'未收')+'）':'')+'\n預計：'+(durMin(c)/60)+' 小時'+(c.note?'\n備註：'+c.note:'');}
// 送去行事曆的寫法改了就加 1：資料沒變也會重送一次，舊活動才會原地更新
var EVV=2;
// Google 那邊的 Code.gs 更新到第 2 版才有「舊客已付訂」這個行事曆；還沒更新就先放在「舊客」，更新後會自動搬過去
function evKey(cfg){return EVV+(cfg.v>1?100:0);}
function evKind(c){var k=icsKind(c);return k==='oldPaid'&&!(syncCfg&&syncCfg.v>1)?'old':k;}
function syncEvents(){
  return S.customers.filter(function(c){return c.a&&c.st!=='todo';}).map(function(c){
    var p=c.a.d.split('-'),st=Date.UTC(+p[0],+p[1]-1,+p[2])+(toMin(c.a.t)-480)*60000;
    return {id:c.id,kind:evKind(c),title:evTitle(c),start:st,end:st+durMin(c)*60000,desc:custDesc(c)};
  });
}
function syncCall(cfg,body){
  body.key=cfg.key;
  var ctl=window.AbortController?new AbortController():null,t=setTimeout(function(){if(ctl)ctl.abort();},body.action==='push'?180000:60000);// 一次更新很多筆行事曆會比較久
  // 用純文字送，瀏覽器才不會先發 Apps Script 不支援的 OPTIONS 請求
  return fetch(cfg.url,{method:'POST',body:JSON.stringify(body),signal:ctl?ctl.signal:undefined}).then(function(r){return r.text();}).then(function(t2){
    clearTimeout(t);try{return JSON.parse(t2);}catch(e){return {ok:false,error:'reply'};}
  },function(){clearTimeout(t);return {ok:false,error:'net'};});
}
var SYNC_ERR={net:'連不上網路，資料先存在這台，連上後會自動補傳',key:'連線密碼不對，請重新連線',reply:'網址沒有正常回應，請檢查部署時「誰可以存取」有沒有選「所有人」',busy:'試算表正在忙，等一下會自動再試',server:'試算表那邊出錯了',data:'資料格式不對',action:'試算表的程式版本不對'};
function syncErrText(r){return (SYNC_ERR[r.error]||'同步失敗')+(r.message?'：'+r.message:'');}
function syncPaint(){
  if(modalState&&modalState.kind==='sync'&&syncCfg){var dt=dlg.querySelector('details'),op=dt&&dt.open;paintModal();dt=dlg.querySelector('details');if(op&&dt)dt.open=true;}
  if(current==='stats'&&!modalState)render();
}
function syncApply(text,rev,again){
  var d;try{d=JSON.parse(text);}catch(e){d=null;}
  if(!d||!Array.isArray(d.customers)){syncState='試算表裡的資料讀不出來，先保留這台的';return false;}
  try{localStorage.setItem(SYNCBAK,JSON.stringify(S));}catch(e){}
  d.month=S.month;
  ['off','slot','types','typesV','colors','tpls','nextNo','img','gallery','openAt','nos','shop'].forEach(function(k){if(d[k]==null)d[k]=S[k];});
  S=d;U=[];numFix();tplFix();themeFix();syncCfg.rev=rev;syncCfg.hash=again?'again':syncHash(text);syncCfg.at=Date.now();syncStore();save();if(again)syncSoon();
  ui.open=null;if(current)render();return true;
}
// 正在新增客人或開著彈窗時不換資料，免得打到一半不見
function syncIdle(){return !modalState&&current!=='entry';}
function syncNow(){
  clearTimeout(syncT);if(!syncCfg||syncBusy||syncHeld)return Promise.resolve();
  var cfg=syncCfg,sent=syncPayload(),hash=syncHash(sent),push=hash!==cfg.hash||!!cfg.force,ek=evKey(cfg);
  if(push&&!cfg.rev&&!cfg.checked)push=false;// 第一次連線先看試算表有沒有資料
  syncBusy=true;syncState='同步中…';syncPaint();
  return syncCall(cfg,push?{action:'push',base:cfg.rev||0,data:sent,events:syncEvents()}:{action:'pull',rev:cfg.rev||0}).then(function(r){
    syncBusy=false;if(syncCfg!==cfg)return;if(r.ok)cfg.v=r.v||1;
    if(push&&r.ok){cfg.rev=r.rev;cfg.hash=hash;cfg.ev=ek;cfg.force=0;cfg.at=Date.now();cfg.warn=r.warn||'';syncState='';syncStore();if(syncDirty())syncSoon();}
    else if(push&&r.error==='conflict'){syncState='';cfg.force=0;if(syncDirty())syncAsk(r);else if(syncIdle())syncApply(r.data,r.rev,r.again);}
    else if(r.ok){
      syncState='';cfg.checked=true;
      if(!r.data){if(!r.rev)cfg.rev=0;cfg.at=Date.now();if(r.rev&&!syncDirty()&&cfg.ev!==evKey(cfg))cfg.force=1;syncStore();if(syncDirty()||cfg.force)syncSoon();}
      else if(syncDirty()&&(cfg.hash||S.customers.length))syncAsk(r);
      else if(cfg.hash&&!syncIdle())syncHeld=null;// 等有空再拿
      else syncApply(r.data,r.rev,r.again);
    }else{syncState=syncErrText(r);if(r.error==='busy')syncT=setTimeout(syncNow,8000);}
    syncPaint();if(r.ok&&!syncHeld&&!syncDirty())syncImages();
  });
}
// 兩台都改過：讓她選要留哪一份
function syncAsk(r){syncHeld={data:r.data,rev:r.rev,again:r.again};syncTryAsk();}
function syncTryAsk(){if(syncHeld&&(syncIdle()||(modalState&&modalState.kind==='sync'))){if(modalState)closeModal(true);openModal('syncAsk');}}
function syncTick(){if(!syncCfg)return;if(syncHeld)syncTryAsk();else if(document.visibilityState!=='hidden')syncNow();}
function syncAgo(){if(!syncCfg||!syncCfg.at)return '還沒同步過';var m=Math.floor((Date.now()-syncCfg.at)/60000);return m<1?'剛剛同步過':m<60?m+' 分鐘前同步':m<1440?Math.floor(m/60)+' 小時前同步':Math.floor(m/1440)+' 天前同步';}
function syncLine(){return syncState||(syncDirty()?'有修改等著上傳':syncAgo());}
function syncDialog(){
  var box='display: block; width: 100%; box-sizing: border-box; height: 42px; border: 1.5px dashed #CDB49B; border-radius: 10px; background: #FFFCF7; padding: 0 10px; font-size: 16px; color: #4A382E; margin-top: 6px; '+F.hand;
  if(!syncCfg)return dlgShell('連接 Google 試算表','連上之後，預約會自動存到試算表，也會出現在 iPhone 行事曆。',
    '<label style="display: block">'+label('連線網址')+'<input data-f="syncUrl" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="https://script.google.com/…/exec" style="'+box+'"></label>'+
    '<label style="display: block; margin-top: 12px">'+label('連線密碼')+'<input data-f="syncKey" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="試算表選單「顯示連線密碼」那一串" style="'+box+'"></label>'+
    '<p style="font-size: 12px; color: #85705F; line-height: 1.6; margin: 10px 0 0">從另一台複製來的「連線碼」，整串貼在第一格就好。</p>'+
    '<div style="margin-top: 10px">'+linkBtn('colorsOpen','','調整小幫手的顏色','#735F50')+'</div>',
    dlgBtn('closeModal','取消')+dlgBtn('syncConnect','連線',true));
  return dlgShell('Google 同步','改了預約會自動上傳，行事曆也會跟著更新。',
    '<div class="row"><span style="min-width: 0"><b style="font-size: 15px">'+esc(syncLine())+'</b>'+(syncCfg.warn?'<span style="display: block; font-size: 12px; color: #A8432F">資料已存好，但有一部分沒更新成功：'+esc(syncCfg.warn)+'</span>':'')+'</span><span style="margin-left: auto">'+darkBtn('syncGo','','立即同步','height: 34px')+'</span></div>'+
    '<details style="margin-top: 14px"><summary style="font-size: 14px; font-weight: 600">在 iPhone 行事曆看到預約</summary><ol style="font-size: 13px; color: #5F4B3D; line-height: 1.7; padding-left: 20px; margin: 8px 0 0"><li>打開「設定」→「App」→「行事曆」→「行事曆帳號」（舊版 iOS 在「設定」→「行事曆」→「帳號」）</li><li>「加入帳號」選 Google，登入工作室的帳號</li><li>只打開「行事曆」，其他關掉</li><li>打開「行事曆」App，點下方「行事曆」，在「舊客」「未確認」等每一個旁邊的 ⓘ 選顏色</li></ol><p style="font-size: 12px; color: #85705F; margin: 6px 0 0">iPhone 隔一段時間才會抓新資料，最新的以小幫手為準。</p></details>'+
    '<div style="margin-top: 12px; display: flex; gap: 14px; flex-wrap: wrap">'+linkBtn('syncCode','','複製連線碼給另一台','#5F4B3D')+linkBtn('colorsOpen','','調整小幫手的顏色','#5F4B3D')+linkBtn('syncOff','','中斷連線','#A8432F')+'</div>',
    dlgBtn('closeModal','完成',true));
}
function syncAskDialog(){
  var d={};try{d=JSON.parse(syncHeld.data);}catch(e){}
  return dlgShell('要留哪一份？','這台和試算表的資料不一樣，可能是另一台也改過。',
    '<div class="row"><span><b style="font-size: 15px">這台</b><span style="display: block; font-size: 12px; color: #85705F">'+S.customers.length+' 位客人</span></span></div><div class="row"><span><b style="font-size: 15px">試算表</b><span style="display: block; font-size: 12px; color: #85705F">'+((d.customers||[]).length)+' 位客人</span></span></div>'+
    '<p style="font-size: 12px; color: #85705F; line-height: 1.6; margin: 10px 0 0">沒選的那一份會被蓋掉。不確定的話先關掉這個視窗，兩邊都不會動。</p>',
    dlgBtn('syncMine','用這台的')+dlgBtn('syncTheirs','用試算表的',true));
}

// ================= toast =================
var toastT;
function toast(msg,withUndo){
  var el=document.getElementById('toast');
  el.innerHTML='<span>'+esc(msg)+'</span>'+(withUndo&&U.length?'<button type="button" data-act="undo">復原</button>':'');
  el.classList.add('show');clearTimeout(toastT);toastT=setTimeout(function(){el.classList.remove('show');},withUndo?4500:2000);
}

// ================= 元件 =================
// 小圖示：圓胖線條加淡淡的底色，跟著文字顏色走
function ico(z,line,tint){return '<svg width="'+z+'" height="'+z+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(tint?'<g fill="currentColor" fill-opacity=".22" stroke="none">'+tint+'</g>':'')+line+'</svg>';}
var HEART='M12 18.3c-2.6-1.6-3.9-3-3.9-4.6 0-2.2 2.8-2.8 3.9-.9 1.1-1.9 3.9-1.3 3.9.9 0 1.6-1.3 3-3.9 4.6Z';
var I={
  clock:ico(17,'<circle cx="12" cy="13" r="8"/><path d="M12 9v4.2l2.6 1.6"/>','<circle cx="12" cy="13" r="8"/>'),
  copy:ico(18,'<rect x="8.5" y="8.5" width="12" height="12" rx="4"/><path d="M15.5 5.2A3.5 3.5 0 0 0 12.3 3.5H7A3.5 3.5 0 0 0 3.5 7v5.3a3.5 3.5 0 0 0 1.7 3.2"/>','<rect x="8.5" y="8.5" width="12" height="12" rx="4"/>'),
  plus:ico(18,'<path stroke-width="2.8" d="M12 5v14M5 12h14"/>'),
  close:ico(16,'<path stroke-width="2.6" d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>'),
  list:ico(18,'<path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 16v4M17 18h4M5 17.2v2.6M3.7 18.5h2.6"/>','<path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/>'),
  arrow:ico(18,'<path stroke-width="2.6" d="M5 12h13.5M13 6.5l5.5 5.5-5.5 5.5"/>'),
  undo:ico(19,'<path stroke-width="2.4" d="M8.5 13.5 4 9l4.5-4.5"/><path stroke-width="2.4" d="M4.5 9H14a5.5 5.5 0 0 1 0 11h-3"/>'),
  back:ico(16,'<path stroke-width="2.5" d="M8.5 13.5 4 9l4.5-4.5"/><path stroke-width="2.5" d="M4.5 9H14a5.5 5.5 0 0 1 0 11h-3"/>'),
  image:ico(20,'<rect x="3" y="4" width="18" height="16" rx="5"/><path d="m4 17 4.2-4a2 2 0 0 1 2.7 0l5.6 5.6"/><circle cx="15.7" cy="9" r="1.6" fill="currentColor"/>','<path d="m3.5 17.5 4.7-4.5a2 2 0 0 1 2.7 0L18 20H8a5 5 0 0 1-4.5-2.5Z"/>'),
  cal:ico(18,'<rect x="3.5" y="5" width="17" height="15.5" rx="4.5"/><path d="M8.5 3v3.5M15.5 3v3.5"/><path d="'+HEART+'" fill="currentColor" stroke="none"/>','<rect x="3.5" y="5" width="17" height="15.5" rx="4.5"/>'),
  hand:'<svg width="27" height="27" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><g transform="rotate(8 12 14)"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="2.5" d="M9.4 14L8.6 6.6M12 13L11.8 3.9M14.6 13L15 4.7M17 14L18 8"/><path stroke-width="2.5" d="M10.8 18.8C8 18 6 16 4.9 12.9"/></g><path d="M8.1 12.6h10.2c.3 3-.7 5.4-2 7.2v1.2a1.5 1.5 0 0 1-1.5 1.5h-2.7a1.5 1.5 0 0 1-1.5-1.5v-1c-2-1.6-2.8-4.4-2.5-7.4Z"/><path fill="none" stroke="#EBB59C" stroke-width="1.35" stroke-linecap="round" d="M8.55 6.4l.1 1M11.8 3.7v1.1M15 4.5l-.05 1.1M18.05 7.8l-.15.9M4.8 12.7l.35.9"/></g></svg>',
  foot:'<svg width="27" height="27" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7.2 11.6c-.5-2.6 1.4-4.4 4.5-4.2 3.6.2 5.9 2.3 5.7 5.2-.2 2.5-1.9 3.2-2.1 5.3-.2 2.5-1.5 4.1-3.5 4.1-2.2 0-3.4-1.7-3.2-4.1.2-2.5-.9-3.8-1.4-6.3Z"/><ellipse cx="7.7" cy="4.7" rx="2.3" ry="2.7"/><circle cx="12" cy="4.3" r="1.7"/><circle cx="15.3" cy="5.4" r="1.5"/><circle cx="17.9" cy="7.3" r="1.35"/><circle cx="19.6" cy="9.9" r="1.2"/><g fill="#EBB59C"><ellipse cx="7.7" cy="3.9" rx="1.2" ry="1.3"/><circle cx="12" cy="3.8" r=".85"/><circle cx="15.4" cy="4.9" r=".75"/><circle cx="18.1" cy="6.9" r=".65"/></g></svg>',
  lock:ico(15,'<rect x="4.5" y="10.5" width="15" height="10.5" rx="4"/><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3"/>','<rect x="4.5" y="10.5" width="15" height="10.5" rx="4"/>'),
  unlock:ico(15,'<rect x="4.5" y="10.5" width="15" height="10.5" rx="4"/><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 6.6-1.6"/>'),
  x:ico(13,'<path stroke-width="2.8" d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>'),
  notice:ico(20,'<path d="M8 3.5h8A3.5 3.5 0 0 1 19.5 7v13.5l-2.5-1.5-2.5 1.5L12 19l-2.5 1.5L7 19l-2.5 1.5V7A3.5 3.5 0 0 1 8 3.5Z"/><path d="M8.8 8.5h6.4M8.8 12.5h4"/>','<path d="M8 3.5h8A3.5 3.5 0 0 1 19.5 7v13.5l-2.5-1.5-2.5 1.5L12 19l-2.5 1.5L7 19l-2.5 1.5V7A3.5 3.5 0 0 1 8 3.5Z"/>'),
  pen:ico(17,'<path d="M4.5 19.5l.8-4L15.8 5a2.3 2.3 0 0 1 3.2 3.2L8.5 18.7z"/>','<path d="M4.5 19.5l.8-4L15.8 5a2.3 2.3 0 0 1 3.2 3.2L8.5 18.7z"/>'),
  check:ico(17,'<path stroke-width="2.8" d="m5.5 12.5 4.3 4.3 8.7-9"/>')
};
// 下方選單：彩色小圖
var NAV={
  calendar:'<rect x="3" y="4.5" width="18" height="17" rx="5" fill="#F0D9BF"/><path d="M3 10V9.5a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5v.5Z" fill="#B06B48"/><path d="M8.3 2.8v3.4M15.7 2.8v3.4" stroke="#6B4733" stroke-width="2" stroke-linecap="round"/><path transform="translate(0 .8)" d="'+HEART+'" fill="#B06B48"/>',
  list:'<rect x="4" y="4" width="16" height="18" rx="4.5" fill="#D8AE8A"/><rect x="6.3" y="7" width="11.4" height="12.6" rx="2.6" fill="#FFF8EE"/><rect x="8.3" y="2" width="7.4" height="4.6" rx="2.3" fill="#8A8259"/><path d="m8.6 11.3 1 1 1.7-1.9M8.6 16l1 1 1.7-1.9" stroke="#B06B48" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M13.3 11.6h2.2M13.3 16.2h2.2" stroke="#D8AE8A" stroke-width="1.7" stroke-linecap="round"/>',
  messages:'<path d="M12 3.5c5.3 0 9.3 3.3 9.3 7.7s-4 7.7-9.3 7.7c-.8 0-1.5-.1-2.2-.2-1.3 1.3-2.9 2.2-4.7 2.4-.5 0-.7-.5-.4-.9.7-.9 1-1.9 1-2.9-1.9-1.4-3-3.6-3-6.1 0-4.4 4-7.7 9.3-7.7Z" fill="#8A8259"/><circle cx="8.7" cy="10.3" r="1.25" fill="#FFF8EE"/><circle cx="15.3" cy="10.3" r="1.25" fill="#FFF8EE"/><path d="M9.8 13.2a2.7 2.7 0 0 0 4.4 0" stroke="#FFF8EE" stroke-width="1.5" fill="none" stroke-linecap="round"/><ellipse cx="6.6" cy="12.7" rx="1.2" ry=".8" fill="#E3A787"/><ellipse cx="17.4" cy="12.7" rx="1.2" ry=".8" fill="#E3A787"/>',
  stats:'<rect x="3" y="12" width="5" height="9.5" rx="2.5" fill="#E3BE9A"/><rect x="9.5" y="8" width="5" height="13.5" rx="2.5" fill="#B06B48"/><rect x="16" y="10.5" width="5" height="11" rx="2.5" fill="#8A8259"/><path d="M12 7.5V5" stroke="#6B6640" stroke-width="1.4" stroke-linecap="round"/><path d="M12 5.3c-2.6.2-3.8-1-3.9-3 2.3-.1 3.8.9 3.9 3ZM12 5.3c0-2 1.3-3.2 3.7-3.3.1 2-1.2 3.3-3.7 3.3Z" fill="#8A8259"/>'
};
// 沒有客人時的小插圖：花瓶
var VASE='<svg width="150" height="140" viewBox="0 0 150 140" aria-hidden="true" style="display: block; margin: 0 auto 10px"><path d="M22 74C18 38 52 12 88 20s52 40 40 70-44 38-68 34S25 100 22 74Z" fill="#EFDCC6"/><g class="sway"><g stroke="#8A8259" stroke-width="2.5" stroke-linecap="round" fill="none"><path d="M93 76C93 52 97 36 106 22"/></g><g fill="#8A8259"><path d="M95 56c-9-1-13-6-13-13 8 0 13 5 13 13ZM97 47c8 0 13-4 15-11-8-1-14 3-15 11ZM100 36c-7-2-9-7-8-13 6 2 9 6 8 13ZM106 23c-1-6 1-10 6-13 3 5 1 10-6 13ZM94 65c7 1 13-2 16-8-7-2-13 1-16 8Z"/></g></g><path d="M44 62h12v-9a3 3 0 0 0-1-2v-5h-10v5a3 3 0 0 0-1 2Z" fill="#FFF8EE"/><rect x="28" y="60" width="44" height="58" rx="15" fill="#FFF8EE"/><path d="M88 72h10c0 9 3 12 9 17a19 19 0 0 1-12 33h-4a19 19 0 0 1-12-33c6-5 9-8 9-17Z" fill="#B06B48"/><g fill="#4A382E"><circle cx="43" cy="88" r="2"/><circle cx="57" cy="88" r="2"/></g><path d="M46.5 93a4.5 4.5 0 0 0 7 0" stroke="#4A382E" stroke-width="2" fill="none" stroke-linecap="round"/><g fill="#EBB59C"><ellipse cx="38" cy="93" rx="3" ry="2"/><ellipse cx="62" cy="93" rx="3" ry="2"/></g></svg>';
var SYS="-apple-system, BlinkMacSystemFont, 'PingFang TC', 'Noto Sans TC', sans-serif";
var UI="'Chiron GoRound TC', "+SYS;
var F={sora:"font-family: Asap, "+UI,hand:"font-family: "+UI,title:"font-family: 'Fang Hand', "+UI,asap:"font-family: Asap, "+UI};
var ROT=[-0.6,0.5,-0.4,0.4,-0.3];
var TAPE=['right: 22px; transform: rotate(5deg); background: repeating-linear-gradient(45deg, rgba(192,106,72,.45) 0 5px, rgba(214,160,130,.45) 5px 10px)','left: 26px; transform: rotate(-4deg); background: repeating-linear-gradient(90deg, rgba(160,157,116,.5) 0 6px, rgba(186,183,146,.5) 6px 12px)'];
function pill(text,bg,fg){return '<span style="font-size: 12px; padding: 2px 9px; border-radius: 99px; background: '+bg+'; color: '+fg+'; white-space: nowrap">'+esc(text)+'</span>';}
function kindPill(c){if(!c.isNew)return pill(c.paid?'舊客・已付訂':'舊客','#E8E6D3','#636039');return pill(c.paid?'新客・已付訂':'新客・未付訂','#F6DED1','#95492F');}
function svcPills(c){return c.parts.map(function(p){return pill(p,'#F2E9DD','#5F4B3D');}).join('')+c.types.map(function(t){return t===role('rm')?pill(tl(t),'#F0E4D4','#7A5A34'):t==='延甲'?pill(c.ext?'延甲 '+c.ext+'指':'延甲','#E6EEF3','#43606F'):pill(tl(t),'#EEE7F3','#5D4F6B');}).join('');}
// 只做卸甲/保養才放那個行事曆；有加複雜或延甲就照客人分。她自己新增的標籤不影響
function baseKind(c){var rm=role('rm');if(c.types.indexOf(rm)>-1&&c.types.indexOf(role('cx'))<0&&c.types.indexOf('延甲')<0)return 'remove';if(!c.isNew)return c.paid?'oldPaid':'old';return c.paid?'newPaid':'newUnpaid';}
function icsKind(c){return c.st==='done'?baseKind(c):'pending';}
function kindColor(c){return colorOf(baseKind(c));}
function stamp(text,color){return '<span style="'+F.title+'; font-size: 14px; color: '+color+'; font-weight: 700; border: 1.5px solid '+color+'; border-radius: 6px; padding: 0 6px; white-space: nowrap; display: inline-block">'+text+'</span>';}
function roundBtn(act,id,icon,label,on,extra){return '<button type="button" data-act="'+act+'" data-id="'+id+'" aria-label="'+label+'"'+(on!=null?' aria-pressed="'+!!on+'"':'')+' style="width: 36px; height: 36px; border-radius: 50%; border: 1.5px '+(on?'solid #A0623F':'dashed #85705F')+'; background: '+(on?'#E6BB90':'#FFFCF7')+'; color: #4A382E; display: flex; align-items: center; justify-content: center; flex: none; '+(extra||'')+'">'+icon+'</button>';}
function darkBtn(act,id,text,extra){return '<button type="button" data-act="'+act+'" data-id="'+id+'" style="height: 36px; padding: 0 14px; border-radius: 12px; border: 1.5px solid #A0623F; background: #A0623F; color: #FFFCF7; '+F.hand+'; font-size: 14px; font-weight: 700; display: flex; align-items: center; gap: 6px; white-space: nowrap; '+(extra||'')+'">'+text+'</button>';}
function lightBtn(act,id,text,extra){return '<button type="button" data-act="'+act+'" data-id="'+id+'" style="height: 36px; padding: 0 12px; border-radius: 12px; border: 1px solid #E2CDB5; background: #FFFCF7; color: #4A382E; '+F.hand+'; font-size: 14px; font-weight: 600; display: flex; align-items: center; gap: 6px; white-space: nowrap; '+(extra||'')+'">'+text+'</button>';}
function linkBtn(act,id,text,color){return '<button type="button" data-act="'+act+'" data-id="'+id+'" style="height: 34px; padding: 0 4px; border: 0; background: none; color: '+(color||'#95492F')+'; font-size: 13px; text-decoration: underline; text-underline-offset: 3px; white-space: nowrap; display: inline-flex; align-items: center; gap: 3px">'+text+'</button>';}
function hiliteT(c,prefix,size){return hilite('<span data-time-of="'+c.id+'" data-prefix="'+esc(prefix)+'">'+prefix+c.a.t+'</span>',size);}
function hilite(text,size){return '<span style="'+F.hand+'; font-size: '+(size||18)+'px; font-weight: 700; color: #4A382E; white-space: nowrap; background: linear-gradient(transparent 52%, rgba(226,178,134,.75) 52%, rgba(226,178,134,.75) 90%, transparent 90%); padding: 0 6px; margin-left: -6px; border-radius: 2px">'+text+'</span>';}
function sw(act,id,on,label,tone){return '<button type="button" class="sw" role="switch" aria-checked="'+(on?'true':'false')+'" aria-label="'+esc(label)+'" data-act="'+act+'" data-id="'+esc(id)+'" data-tone="'+(tone||'ink')+'"><span class="knob"></span></button>';}
function chip(act,v,text,on){return '<button type="button" data-act="'+act+'" data-v="'+esc(v)+'" aria-pressed="'+!!on+'" style="height: 34px; padding: 0 13px; border-radius: 99px; border: 1.5px '+(on?'solid #A0623F; background: #FFFCF7; color: #4A382E; font-weight: 600':'dashed #D9C0A6; background: transparent; color: #735F50')+'; font-size: 14px; white-space: nowrap">'+(on?'✓ ':'')+esc(text)+'</button>';}
function label(text,extra){return '<div style="'+F.asap+'; font-size: 11px; letter-spacing: 0.18em; color: #735F50; font-weight: 600; '+(extra||'')+'">'+text+'</div>';}
function stepper(act,id,t){
  return '<div role="group" aria-label="微調時間" style="display: inline-flex; align-items: center; gap: 8px; padding: 5px 7px; border: 1.5px solid #A0623F; border-radius: 14px; background: #FFFCF7">'+
    '<button type="button" data-act="'+act+'" data-id="'+id+'" data-v="-15" aria-label="提早 15 分鐘" style="height: 32px; min-width: 42px; border-radius: 10px; border: 1.5px dashed #CDB49B; background: transparent; color: #5F4B3D; '+F.sora+'; font-size: 14px">−15</button>'+
    '<span style="'+F.sora+'; font-size: 19px; font-weight: 600; min-width: 62px; text-align: center; background: #F5E3CE; border-radius: 8px; padding: 2px 6px">'+t+'</span>'+
    '<button type="button" data-act="'+act+'" data-id="'+id+'" data-v="15" aria-label="延後 15 分鐘" style="height: 32px; min-width: 42px; border-radius: 10px; border: 1.5px dashed #CDB49B; background: transparent; color: #5F4B3D; '+F.sora+'; font-size: 14px">+15</button></div>';
}
var WH=[];for(var _h=8;_h<=22;_h++)WH.push(_h);var WM=[0,15,30,45];
function wheel(kind,id,t){
  var p=t.split(':'),h=+p[0],m=+p[1],hs=WH.slice(),ms=WM.slice();
  if(hs.indexOf(h)<0){hs.push(h);hs.sort(function(a,b){return a-b;});}
  if(ms.indexOf(m)<0){ms.push(m);ms.sort(function(a,b){return a-b;});}
  function col(name,arr,v){return '<div class="wcol" data-col="'+name+'" data-vals="'+arr.join(',')+'" data-v="'+v+'" tabindex="0" role="listbox" aria-label="'+(name==='h'?'小時':'分鐘')+'">'+arr.map(function(x){return '<div class="wi" role="option" data-x="'+x+'"'+(x===v?' aria-selected="true"':'')+'>'+pad(x)+'</div>';}).join('')+'</div>';}
  return '<div class="wheel" data-kind="'+kind+'" data-id="'+esc(id)+'"><div class="wband" aria-hidden="true"></div>'+col('h',hs,h)+'<span class="wsep">:</span>'+col('m',ms,m)+'</div>';
}
function initWheels(root){
  [].forEach.call((root||document).querySelectorAll('.wcol'),function(c){
    if(c._init)return;c._init=true;
    var vals=c.dataset.vals.split(',').map(Number),v=+c.dataset.v,IH=32,idx=Math.max(0,vals.indexOf(v));
    c.scrollTop=idx*IH;
    var fix=function(){if(Math.abs(c.scrollTop-idx*IH)>2&&c.dataset.v==String(v))c.scrollTop=idx*IH;};requestAnimationFrame(fix);setTimeout(fix,80);setTimeout(fix,320);
    var t=null,mark=function(i){[].forEach.call(c.children,function(el,k){if(k===i)el.setAttribute('aria-selected','true');else el.removeAttribute('aria-selected');});};
    // 手有碰過才算數：畫面重畫時瀏覽器自己捲動，不能當成改時間
    ['touchstart','pointerdown','wheel','keydown'].forEach(function(n){c.addEventListener(n,function(){c._u=true;},{passive:true});});
    c.addEventListener('scroll',function(){
      if(!c._u){if(Math.abs(c.scrollTop-idx*IH)>2)c.scrollTop=idx*IH;return;}
      var i=Math.max(0,Math.min(vals.length-1,Math.round(c.scrollTop/IH)));mark(i);
      clearTimeout(t);t=setTimeout(function(){c.dataset.v=vals[i];wheelCommit(c.closest('.wheel'));},140);
    },{passive:true});
    c.addEventListener('click',function(e){var it=e.target.closest('.wi');if(!it)return;var i=[].indexOf.call(c.children,it);c.scrollTo({top:i*IH,behavior:'smooth'});});
    c.addEventListener('keydown',function(e){if(e.key!=='ArrowUp'&&e.key!=='ArrowDown')return;e.preventDefault();c.scrollBy({top:e.key==='ArrowUp'?-IH:IH,behavior:'smooth'});});
  });
}
// 滾完馬上按按鈕，也要抓到剛剛停的時間
function wheelRead(kind){
  var w=dlg.querySelector('.wheel[data-kind="'+kind+'"]');if(!w)return;
  [].forEach.call(w.querySelectorAll('.wcol'),function(c){var v=c.dataset.vals.split(',');if(c._u)c.dataset.v=v[Math.max(0,Math.min(v.length-1,Math.round(c.scrollTop/32)))];});wheelCommit(w);
}
function wheelCommit(w){
  if(!w)return;var h=+w.querySelector('[data-col="h"]').dataset.v,m=+w.querySelector('[data-col="m"]').dataset.v,t=pad(h)+':'+pad(m),kind=w.dataset.kind,id=w.dataset.id;
  if(kind==='flex'){ui.flexT=t;return;}
  if(kind==='tw'){if(ui.tw)ui.tw.t=t;return;}
  if(kind==='edit'){if(ui.edit&&ui.edit.a){ui.edit.a.t=t;var et=dlg.querySelector('[data-edit-time]');if(et)et.textContent=t;}return;}
  var c=byId(id);if(!c||!c.a||c.a.t===t)return;
  if(ui.wheelSnap!==id){snap('微調 '+c.name+' 時間');ui.wheelSnap=id;}
  c.a.t=t;save();
  var lab=document.querySelectorAll('[data-time-of="'+id+'"]');[].forEach.call(lab,function(el){el.textContent=el.dataset.prefix+t;});
}
function cntStepper(act,n){
  return '<span style="display: inline-flex; align-items: center; gap: 6px; margin-left: 4px"><button type="button" data-act="'+act+'" data-v="-1" aria-label="少一指" style="width: 30px; height: 30px; border-radius: 50%; border: 1.5px dashed #CDB49B; background: transparent; color: #5F4B3D">−</button><span style="'+F.sora+'; font-size: 16px; font-weight: 600; min-width: 46px; text-align: center">'+n+' 指</span><button type="button" data-act="'+act+'" data-v="1" aria-label="多一指" style="width: 30px; height: 30px; border-radius: 50%; border: 1.5px dashed #CDB49B; background: transparent; color: #5F4B3D">＋</button></span>';
}
var INP='height: 38px; border: 1.5px dashed #CDB49B; border-radius: 10px; background: #FFFCF7; padding: 0 8px; '+F.sora+'; font-size: 15px; color: #4A382E; min-width: 0; -webkit-appearance: none; appearance: none';
function addCandRow(prefix,defD){
  return '<div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin-top: 10px"><input type="date" data-f="'+prefix+'D" value="'+defD+'" aria-label="日期" style="'+INP+'; flex: 1.5 1 140px"><input type="time" step="900" data-f="'+prefix+'T" value="10:00" aria-label="時間" style="'+INP+'; flex: 1 1 96px">'+darkBtn(prefix+'Add','','加入')+'</div>';
}

// ================= 卡片 =================
function cardHead(c,right){
  return '<div style="display: flex; align-items: center; gap: 8px; min-width: 0"><span style="'+F.sora+'; font-size: 12px; color: #85705F; font-weight: 600; flex: none">'+noText(c)+'</span><b style="font-size: 17px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0">'+esc(c.name)+'</b>'+kindPill(c)+(right||'')+'</div>';
}
function cardWrap(c,inner,icons,ring){
  return '<article data-act="detail" data-id="'+c.id+'" style="flex: none; display: flex; align-items: center; gap: 10px; background: #FFFFFF; border: 1px solid '+(ring||'#EEE2D3')+'; border-radius: 14px; padding: 10px 10px 10px 14px; cursor: pointer; box-shadow: 0 6px 14px -12px rgba(60,48,38,.4)"><div style="flex: 1; min-width: 0">'+inner+'</div><div style="display: flex; gap: 6px; flex: none">'+icons+'</div></article>';
}
function timeLine(c,extra){
  var tags='<span style="display: inline-flex; gap: 4px; flex-wrap: wrap">'+svcPills(c)+'</span>';
  if(!c.a)return '<div style="margin-top: 5px; display: flex; align-items: center; gap: 6px 8px; flex-wrap: wrap"><span style="font-size: 13px; color: '+(c.tried||c.released?'#A8432F':'#85705F')+'">'+(c.released?'已釋出，':'')+(!c.cands.length?'還沒選時段':c.tried||c.released?'給的時段都沒空':'待排・客人可以 '+c.cands.length+' 個時段')+'</span>'+tags+'</div>';
  return '<div style="margin-top: 5px; display: flex; align-items: center; gap: 6px 8px; flex-wrap: wrap"><span class="hl" style="font-size: 15px; font-weight: 600; white-space: nowrap; background: linear-gradient(transparent 55%, rgba(226,178,134,.7) 55%, rgba(226,178,134,.7) 92%, transparent 92%) no-repeat; padding: 0 4px; margin-left: -4px">'+fmtD(c.a.d,true)+c.a.t+'</span>'+tags+(extra||'')+'</div>';
}
function iconBtn(act,id,icon,label,tone){
  var st=tone==='dark'?'background: #A0623F; color: #FFFCF7; border: 0':tone==='rose'?'background: #FBEDE5; color: #A8432F; border: 0':'background: #F1EBE0; color: #4A382E; border: 0';
  return '<button type="button" data-act="'+act+'" data-id="'+id+'" aria-label="'+label+'" title="'+label+'" style="width: 38px; height: 38px; border-radius: 50%; '+st+'; display: flex; align-items: center; justify-content: center; flex: none">'+icon+'</button>';
}
function cardTodo(c){
  if(!c.a)return cardWrap(c,cardHead(c)+timeLine(c),(c.tried||c.released?iconBtn('copyFull',c.id,I.copy,'複製時段已滿回覆','rose'):''),c.tried||c.released?'#EBC2AE':null);
  return cardWrap(c,cardHead(c)+timeLine(c),iconBtn('copyConfirm',c.id,I.copy,'複製確認訊息')+iconBtn('toWait',c.id,I.check,'已傳給客人，移到待客回覆','dark'));
}
function cardWait(c){
  var hrs=c.sent?Math.floor((Date.now()-c.sent)/3600000):0,over=hrs>=24;
  return cardWrap(c,cardHead(c)+timeLine(c,'<span style="font-size: 12px; color: '+(over?'#A8432F; font-weight: 600':'#85705F')+'">'+(over?'逾時 ':'已等 ')+hrs+'h</span>'),
    iconBtn('toTodo',c.id,I.back,'退回待我處理')+(over?iconBtn('release',c.id,I.close,'釋出時段','rose'):'')+iconBtn('toDone',c.id,I.check,'客人確認了，移到預約完成','dark'),over?'#EBC2AE':null);
}
function cardDone(c){
  return cardWrap(c,cardHead(c)+timeLine(c),iconBtn('toWaitBack',c.id,I.back,'退回待客回覆'));
}

// ================= 動畫 =================
// 手機設了「減少動態效果」就都不動
var RM=window.matchMedia?matchMedia('(prefers-reduced-motion: reduce)'):{matches:false};
function mo(el,frames,opt){return el&&el.animate&&!RM.matches?el.animate(frames,opt):null;}
// 由上到下輕輕浮上來。step：每個間隔；dist：從下方多遠開始
function rise(els,o){els.forEach(function(el,i){mo(el,[{opacity:0,transform:'translateY('+o.dist+'px)'},{opacity:1,transform:'none'}],{duration:o.ms,delay:(o.wait||0)+Math.min(i,o.max||6)*o.step,easing:'cubic-bezier(.215,.61,.355,1)',fill:'backwards'});});}
// 選單展開：面板從上緣彈開，選項一個接一個滑進來
function dropIn(p,items,up){
  p.style.transformOrigin=up?'bottom':'top';
  mo(p,[{opacity:0,transform:'scaleY(.6)'},{opacity:1,transform:'none'}],{duration:280,easing:'cubic-bezier(.3,1.3,.5,1)'});
  items.forEach(function(x,i){mo(x,[{opacity:0,transform:'translateY(-8px)'},{opacity:1,transform:'none'}],{duration:240,delay:60+Math.min(i,8)*50,easing:'ease-out',fill:'backwards'});});
}
function dropOut(p,done){var a=mo(p,[{opacity:1,transform:'none'},{opacity:0,transform:'scaleY(.7)'}],{duration:150,easing:'ease-in',fill:'forwards'});if(a){a.onfinish=done;setTimeout(done,400);}else done();}
// ---- 下拉選單（取代瀏覽器內建的） ----
var DD={},ddOpen=null;// DD：每個選單選好之後要做什麼
function ddHtml(k,val,opts,aria,css){
  var cur=opts.filter(function(o){return String(o[0])===String(val);})[0]||opts[0];DD[k].opts=opts;DD[k].val=cur[0];
  return '<button type="button" class="ddb" data-act="dd" data-id="'+k+'" aria-haspopup="listbox" aria-expanded="false" aria-label="'+aria+'" style="'+(css||'')+'"><span>'+cur[1]+'</span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#A0623F" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg></button>';
}
function ddClose(focus){var d=ddOpen;if(!d)return;ddOpen=null;d.b.setAttribute('aria-expanded','false');d.p.style.pointerEvents='none';dropOut(d.p,function(){d.p.remove();});if(focus)d.b.focus({preventScroll:true});}
function ddShow(b){
  var k=b.dataset.id,D=DD[k],p=document.createElement('div');p.className='ddp';p.setAttribute('role','listbox');
  p.innerHTML=D.opts.map(function(o){return '<button type="button" role="option" class="ddo" data-act="ddPick" data-id="'+k+'" data-v="'+o[0]+'" aria-selected="'+(String(o[0])===String(D.val))+'">'+o[1]+'</button>';}).join('');
  dlg.appendChild(p);
  // 下面放不下就往上開
  var r=b.getBoundingClientRect(),q=dlg.getBoundingClientRect(),below=window.innerHeight-r.bottom-16,above=r.top-16,want=Math.min(p.scrollHeight+4,248),up=below<want&&above>below;
  p.style.maxHeight=Math.min(want,up?above:below)+'px';p.style.minWidth=r.width+'px';
  var x=r.left-q.left;if(x+p.offsetWidth>q.width-12)x=r.right-q.left-p.offsetWidth;p.style.left=x+'px';
  if(up)p.style.bottom=(q.bottom-r.top+5)+'px';else p.style.top=(r.bottom-q.top+5)+'px';
  var on=p.querySelector('[aria-selected="true"]');if(on)p.scrollTop=on.offsetTop-p.clientHeight/2+on.offsetHeight/2;
  b.setAttribute('aria-expanded','true');ddOpen={b:b,p:p};
  dropIn(p,[].filter.call(p.children,function(x){return x.offsetTop+x.offsetHeight>p.scrollTop&&x.offsetTop<p.scrollTop+p.clientHeight;}),up);
  if(on)on.focus({preventScroll:true});
}
document.addEventListener('pointerdown',function(e){if(ddOpen&&!ddOpen.p.contains(e.target)&&!ddOpen.b.contains(e.target))ddClose();},true);
document.addEventListener('scroll',function(e){if(ddOpen&&e.target!==ddOpen.p)ddClose();},true);
document.addEventListener('keydown',function(e){
  if(!ddOpen)return;var a=document.activeElement,l=[].slice.call(ddOpen.p.children),i=l.indexOf(a);
  if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();ddClose(true);}
  else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();var n=l[Math.max(0,Math.min(l.length-1,i+(e.key==='ArrowDown'?1:-1)))];n.focus();}
  else if(e.key==='Tab'){e.preventDefault();e.stopImmediatePropagation();ddClose(true);}
},true);
// ---- 底部導覽列：膠囊先拉長蓋住新舊兩邊，再縮到新的那邊 ----
var TABS=['calendar','list','messages','stats'];
function tabFlow(from,to){
  var nav=live[to]&&live[to].querySelector('.tabbar');if(!nav)return;
  var ni=nav.querySelector('[aria-current] .ni svg');mo(ni,[{transform:'scale(.7)'},{transform:'none'}],{duration:460,delay:90,easing:'cubic-bezier(.34,2.1,.64,1)',fill:'backwards'});
  var a=TABS.indexOf(from),b=TABS.indexOf(to),w=nav.clientWidth/4;if(a<0||b<0)return;
  var L=function(i){return (i+.5)*w-26+'px';};
  mo(nav.querySelector('.tind'),[{left:L(a),width:'52px',easing:'ease-in-out'},{left:L(Math.min(a,b)),width:Math.abs(b-a)*w+52+'px',offset:.35,easing:'cubic-bezier(.16,.84,.3,1)'},{left:L(b),width:'52px'}],{duration:520});
}
// ---- 名單的三個分頁：底線滑過去，內容照左右方向換 ----
var LTABS=['main','wait','done'],lind=null,lghost=null;
function listInd(){
  var on=live.list.querySelector('.ltabs [aria-pressed="true"]'),el=live.list.querySelector('.lind');if(!on||!el)return;
  var sp=on.firstChild,x={left:on.offsetLeft+sp.offsetLeft+'px',width:sp.offsetWidth+'px'};el.style.left=x.left;el.style.width=x.width;
  if(lghost&&lind)mo(el,[lind,x],{duration:450,easing:'cubic-bezier(.3,.8,.3,1)'});lind=x;
}
function listSwap(){
  var g=lghost,b=live.list.querySelector('.list-body');lghost=null;if(!g||!b||RM.matches)return;var p=b.querySelector('.paper');
  g.el.setAttribute('aria-hidden','true');g.el.style.cssText='position: absolute; left: 0; right: 0; top: '+-g.top+'px; pointer-events: none';b.appendChild(g.el);
  var o={duration:450,easing:'cubic-bezier(.25,.8,.3,1)'};
  g.el.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateX('+-30*g.d+'%)'}],Object.assign({fill:'forwards'},o)).onfinish=function(){g.el.remove();};setTimeout(function(){g.el.remove();},800);
  p.animate([{opacity:0,transform:'translateX('+30*g.d+'%)'},{opacity:1,transform:'none'}],o);
}
function listRise(){
  var q=function(x){return [].slice.call(live.list.querySelectorAll(x));};
  rise(q('.hd > *').concat(q('.ltabs'),q('.paper > *').slice(0,8)),{dist:18,ms:700,step:80,max:6});
}

// ---- 複製成功：圖示變成打勾，一下子就變回來 ----
var tapped=null;// 剛剛按的按鈕；按完畫面可能重畫，所以記名字不記元素
function copyTick(){
  if(!tapped)return;var t=tapped,b=[].filter.call(document.querySelectorAll('[data-act="'+t.a+'"]'),function(x){return x.dataset.id===t.id&&x.offsetParent;})[0];tapped=null;
  if(!b||b.textContent.trim()||!b.querySelector('svg')||b.dataset.tick)return;
  var old=b.innerHTML;b.dataset.tick='1';b.innerHTML=I.check;b.classList.add('tick');
  mo(b.firstChild,[{transform:'scale(.3) rotate(-25deg)',opacity:0},{transform:'none',opacity:1}],{duration:320,easing:'cubic-bezier(.34,1.9,.6,1)'});
  setTimeout(function(){if(!b.isConnected)return;b.classList.remove('tick');delete b.dataset.tick;b.innerHTML=old;mo(b.firstChild,[{opacity:0,transform:'scale(.7)'},{opacity:1,transform:'none'}],{duration:200});},1100);
}
// ---- 客人移到別的分頁：卡片滑走，下面的補上來，那個分頁的數字跳一下 ----
var mvfx=null;
function moveOut(id,to){
  mvfx=null;if(current!=='list'||modalState||RM.matches)return;
  var el=live.list.querySelector('article[data-id="'+id+'"]'),pos={};if(!el)return;
  live.list.querySelectorAll('.paper article').forEach(function(a){pos[a.dataset.id]=a.offsetTop;});
  mvfx={el:el.cloneNode(true),top:el.offsetTop,w:el.offsetWidth,l:el.offsetLeft,pos:pos,to:to,d:LTABS.indexOf(to)>LTABS.indexOf(ui.tab)?1:-1,scroll:live.list.querySelector('.list-body').scrollTop};
}
function listMove(){
  var m=mvfx,b=live.list.querySelector('.list-body');mvfx=null;if(!m||!b)return;
  b.scrollTop=m.scroll;var g=m.el;g.setAttribute('aria-hidden','true');g.style.position='absolute';g.style.top=m.top+'px';g.style.left=m.l+'px';g.style.width=m.w+'px';g.style.boxSizing='border-box';g.style.pointerEvents='none';g.style.zIndex=1;b.appendChild(g);
  g.animate([{transform:'none',opacity:1},{transform:'translateX('+m.d*110+'%) rotate('+m.d*3+'deg)',opacity:0}],{duration:340,easing:'cubic-bezier(.5,0,.75,.4)',fill:'forwards'}).onfinish=function(){g.remove();};setTimeout(function(){g.remove();},700);
  var left=b.querySelectorAll('.paper article');
  left.forEach(function(a){var y=m.pos[a.dataset.id]-a.offsetTop;if(y)mo(a,[{transform:'translateY('+y+'px)'},{transform:'none'}],{duration:360,delay:170,easing:'cubic-bezier(.3,1.2,.5,1)',fill:'backwards'});});
  if(!left.length)rise([].slice.call(b.querySelectorAll('.paper > *')),{dist:10,ms:420,step:0,wait:260});
  var n=live.list.querySelector('.ltabs [data-v="'+m.to+'"] span:last-child');if(n){n.style.display='inline-block';mo(n,[{transform:'none'},{transform:'scale(1.7)',color:'#C06A48',offset:.4},{transform:'none'}],{duration:460,delay:240,easing:'cubic-bezier(.3,1.3,.5,1)'});}
}
// ---- 月曆換月：整頁往左或往右滑；手指也可以直接滑 ----
var mofx=null;
function monthOut(d,from){
  mofx=null;if(current!=='calendar'||modalState||RM.matches)return;var g=live.calendar.querySelector('.cgrid');if(!g)return;
  mofx={el:g.cloneNode(true),top:g.offsetTop,d:d,from:from||0,scroll:g.parentNode.scrollTop};
}
function monthIn(){
  var m=mofx,g=live.calendar.querySelector('.cgrid');mofx=null;if(!m||!g)return;var b=g.parentNode,o={duration:380,easing:'cubic-bezier(.22,.8,.3,1)'};
  b.scrollTop=m.scroll;var e=m.el;e.setAttribute('aria-hidden','true');e.style.transform='';e.style.position='absolute';e.style.left=e.style.right=0;e.style.top=m.top+'px';e.style.pointerEvents='none';b.appendChild(e);
  e.animate([{transform:'translateX('+m.from+'px)'},{transform:'translateX('+-m.d*100+'%)'}],Object.assign({fill:'forwards'},o)).onfinish=function(){e.remove();};setTimeout(function(){e.remove();},700);
  g.animate([{transform:'translateX(calc('+m.d*100+'% + '+m.from+'px))'},{transform:'none'}],o);
  mo(live.calendar.querySelector('.hd h1'),[{opacity:0,transform:'translateX('+m.d*14+'px)'},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'});
}
(function(){
  var g=null,stop=false,fr=document.getElementById('frame');
  fr.addEventListener('touchstart',function(e){
    g=null;var t=e.touches[0];if(e.touches.length>1||current!=='calendar'||modalState||!e.target.closest('.cgrid')||t.clientX<24||t.clientX>window.innerWidth-24)return;// 螢幕邊緣留給手機的返回手勢
    g={x:t.clientX,y:t.clientY,t:Date.now(),el:live.calendar.querySelector('.cgrid'),k:440/fr.clientWidth,dx:0};
  },{passive:true});
  fr.addEventListener('touchmove',function(e){
    if(!g)return;var dx=e.touches[0].clientX-g.x,dy=e.touches[0].clientY-g.y;
    if(!g.on){if(Math.abs(dx)<9&&Math.abs(dy)<9)return;if(Math.abs(dx)<Math.abs(dy)*1.3){g=null;return;}g.on=true;}
    if(e.cancelable)e.preventDefault();g.dx=dx*g.k;g.el.style.transform='translateX('+g.dx+'px)';
  },{passive:false});
  var end=function(cancel){
    if(!g)return;var h=g;g=null;if(!h.on)return;stop=true;setTimeout(function(){stop=false;},80);
    var fast=Math.abs(h.dx)/(Date.now()-h.t)>.45&&Math.abs(h.dx)>24;
    if(!cancel&&(Math.abs(h.dx)>90||fast)){monthGo(h.dx<0?1:-1,h.dx);render();return;}
    h.el.style.transform='';mo(h.el,[{transform:'translateX('+h.dx+'px)'},{transform:'none'}],{duration:260,easing:'cubic-bezier(.3,1.2,.5,1)'});
  };
  fr.addEventListener('touchend',function(){end();});fr.addEventListener('touchcancel',function(){end(true);});
  fr.addEventListener('click',function(e){if(stop){stop=false;e.preventDefault();e.stopPropagation();}},true);
})();
function monthGo(v,from){monthOut(v,from);var Y=ym(),d=new Date(Y.y,Y.m-1+v,1);S.month=d.getFullYear()+'-'+pad(d.getMonth()+1);ui.day=null;save();}
// ---- 點某一天：視窗從那一格長出來，關掉縮回去 ----
var growAn=null;
function growFrom(el){
  var r=el.getBoundingClientRect(),w=dlg.offsetWidth,h=dlg.offsetHeight;if(!r.width||!w)return null;
  return {transform:'translate(calc(-50% + '+(r.left+r.width/2-window.innerWidth/2)+'px),calc(-50% + '+(r.top+r.height/2-window.innerHeight/2)+'px)) scale('+r.width/w+','+r.height/h+')',opacity:.2};
}
function growStop(){if(growAn){growAn.cancel();growAn=null;}dlg.classList.remove('grow');}
function growOpen(el){
  growStop();var f=growFrom(el);if(!f||RM.matches)return;
  dlg.classList.add('grow');setTimeout(function(){dlg.classList.remove('grow');},500);
  growAn=mo(dlg,[f,{opacity:1,offset:.45},{transform:'translate(-50%,-50%)',opacity:1}],{duration:360,easing:'cubic-bezier(.2,.85,.25,1)'});
}
function growClose(d){
  var el=current==='calendar'&&live.calendar.querySelector('[data-act="day"][data-v="'+d+'"]');growStop();var f=el&&growFrom(el);if(!f)return;f.opacity=0;
  growAn=mo(dlg,[{transform:'translate(-50%,-50%)',opacity:1},{opacity:.9,offset:.5},f],{duration:280,easing:'cubic-bezier(.5,0,.75,.5)',fill:'forwards'});
}
// ---- 統計數字從 0 跑上去，越接近越慢 ----
function barGrow(){mo(live.stats.querySelector('.sbar'),[{clipPath:'inset(0 100% 0 0 round 99px)'},{clipPath:'inset(0 0 0 0 round 99px)'}],{duration:800,easing:'cubic-bezier(.2,.8,.25,1)'});}
function countUp(){
  if(RM.matches)return;barGrow();
  live.stats.querySelectorAll('.cnum').forEach(function(b){
    var n=+b.textContent,t0=null;if(!n)return;b.textContent='0';
    var f=function(t){if(!b.isConnected)return;if(t0==null)t0=t;var p=Math.min(1,(t-t0)/900);b.textContent=Math.round(n*(1-Math.pow(1-p,3))).toLocaleString('en-US');if(p<1)requestAnimationFrame(f);};
    requestAnimationFrame(f);
  });
}
// ---- 右下角 ＋：按鈕自己長大變成新增頁 ----
function fabMorph(b){
  if(RM.matches||!b.animate){go('entry');return;}
  var fr=document.getElementById('frame'),q=fr.getBoundingClientRect(),r=b.getBoundingClientRect(),k=440/q.width,old=live.list,
    clip='inset('+(r.top-q.top)*k+'px '+(q.right-r.right)*k+'px '+(q.bottom-r.bottom)*k+'px '+(r.left-q.left)*k+'px round 20px)',full='inset(0px 0px 0px 0px round 0px)',o={duration:440,easing:'cubic-bezier(.45,.05,.2,1)'};
  go('entry');
  old.hidden=false;old.style.pointerEvents='none';old.animate([{opacity:1},{opacity:0}],{duration:200,fill:'forwards'});
  var c=document.createElement('div');c.className='fabfx';c.setAttribute('aria-hidden','true');c.innerHTML='<span style="left: '+(r.left+r.width/2-q.left)*k+'px; top: '+(r.top+r.height/2-q.top)*k+'px">'+I.plus+'</span>';live.entry.appendChild(c);
  live.entry.animate([{clipPath:clip},{clipPath:full}],o);
  c.firstChild.animate([{transform:'translate(-50%,-50%)',opacity:1},{transform:'translate(-50%,-50%) rotate(135deg) scale(1.6)',opacity:0}],{duration:300,easing:'ease-in',fill:'forwards'});
  c.animate([{opacity:1},{opacity:1,offset:.5},{opacity:0}],{duration:440,fill:'forwards'});
  setTimeout(function(){c.remove();old.getAnimations().forEach(function(a){a.cancel();});old.style.pointerEvents='';if(current!=='list')old.hidden=true;},470);
}
// ---- 存好客人：蓋一顆印章，再做接下來的事 ----
var newId_=null;
function stamp3(el,rot,ms){mo(el,[{transform:'rotate('+(rot-10)+'deg) scale(2.4)',opacity:0},{transform:'rotate('+rot+'deg) scale(.93)',opacity:1,offset:.55},{transform:'rotate('+rot+'deg) scale(1.04)',offset:.78},{transform:'rotate('+rot+'deg)',opacity:1}],{duration:ms||360,easing:'cubic-bezier(.5,0,.7,1)'});}
function savedStamp(next){
  var c=S.customers[S.customers.length-1],e=live.entry,a=document.activeElement;newId_=c.id;ui.draft=blankDraft();if(a&&a.blur&&e.contains(a))a.blur();
  if(RM.matches){next();return;}
  var d=document.createElement('div');d.className='stampfx';d.setAttribute('aria-hidden','true');d.innerHTML='<b>'+(c.a?'排好了':'存好了')+'</b><small>'+esc(c.name)+'</small>';
  e.style.pointerEvents='none';e.querySelector('.scr').appendChild(d);stamp3(d,-12);
  mo(e.querySelector('.body'),[{transform:'none'},{transform:'translateY(3px) scale(.994)'},{transform:'none'}],{duration:170,delay:190});
  setTimeout(function(){e.style.pointerEvents='';if(current==='entry')next();},760);
}
// 名單上剛存好的那位：日期用螢光筆劃過去
function markNew(){
  var id=newId_;newId_=null;var a=id&&live.list.querySelector('article[data-id="'+id+'"]');if(!a)return;a.scrollIntoView({block:'nearest'});
  var s=a.querySelector('.hl');if(s)mo(s,[{backgroundSize:'0% 100%'},{backgroundSize:'100% 100%'}],{duration:900,delay:650,easing:'cubic-bezier(.4,0,.3,1)',fill:'backwards'});else a.classList.add('glow');
}

// ================= 畫面外框 =================
function counts(){var n={todo:0,wait:0,done:0};S.customers.forEach(function(c){n[c.st]++;});return n;}
var badgeN=null;
function navBar(active){
  var n=counts(),bump=badgeN!=null&&badgeN!==n.todo;badgeN=n.todo;
  return '<nav class="tabbar" aria-label="主選單"><span class="tind" aria-hidden="true" style="left: calc('+(TABS.indexOf(active)*25+12.5)+'% - 26px)"></span>'+
    [['calendar','月曆'],['list','名單'],['messages','訊息'],['stats','統計']].map(function(it){var on=it[0]===active;return '<a href="#" data-go="'+it[0]+'"'+(on?' aria-current="page"':'')+'><span class="ni"><svg width="27" height="27" viewBox="0 0 24 24" aria-hidden="true">'+NAV[it[0]]+'</svg></span>'+it[1]+(it[0]==='list'&&n.todo?'<span class="badge'+(bump?' bump':'')+'">'+n.todo+'</span>':'')+'</a>';}).join('')+'</nav>';
}
function monthTitle(suffix,size){var Y=ym();return '<h1 style="margin: 0; display: flex; align-items: baseline; gap: 6px; font-weight: 400; white-space: nowrap"><span style="'+F.sora+'; font-size: 48px; font-weight: 300; line-height: 1; letter-spacing: -0.02em">'+Y.m+'</span><span style="'+F.title+'; font-size: '+(size||28)+'px; font-weight: 700">'+suffix+'</span></h1>';}
function undoBtn(){return '<button type="button" data-act="undo" aria-label="復原上一步" '+(U.length?'':'disabled ')+'style="width: 38px; height: 38px; border-radius: 50%; border: 1.5px solid '+(U.length?'#DDBFA2':'#E2CDB5')+'; background: #FFFCF7; color: '+(U.length?'#4A382E':'#CDB9A4')+'; display: flex; align-items: center; justify-content: center; flex: none">'+I.undo+'</button>';}
// 左上角 FANG NAILS：打開時跳一次波浪，之後滑過哪個字就跳哪個字
var LOGO='FANG NAILS · BOOKING',logoT0=0,LG=70,SPLASH=1350;
function logoHtml(){
  if(!logoT0)logoT0=Date.now()+SPLASH+900;var el=Date.now()-logoT0,on=el<LOGO.length*LG+700;
  return '<span class="logo" role="img" aria-label="'+LOGO+'">'+Array.from(LOGO).map(function(ch,i){return '<span aria-hidden="true" class="lt'+(on&&ch!==' '?' hop':'')+'"'+(on?' style="animation-delay: '+(i*LG-el)+'ms"':'')+'>'+ch+'</span>';}).join('')+'</span>';
}
function logoHop(x){if(!x||!x.classList||!x.classList.contains('lt'))return;x.style.animationDelay='0s';x.classList.remove('hop');void x.offsetWidth;x.classList.add('hop');}
(function(){
  var last=null;
  document.addEventListener('pointerover',function(e){if(e.pointerType==='mouse')logoHop(e.target);});
  // 手指按住滑過去時，瀏覽器只認第一個碰到的字，要自己找手指下面是哪個字
  var touch=function(e){if(e.pointerType==='mouse'||!e.target.closest||!e.target.closest('.logo'))return;var x=document.elementFromPoint(e.clientX,e.clientY);if(x!==last||e.type==='pointerdown'){last=x;logoHop(x);}};
  // 手機點一下左上角的字：整排再跳一次
  document.addEventListener('pointerdown',function(e){
    var l=e.pointerType!=='mouse'&&e.target.closest&&e.target.closest('.logo');if(!l){touch(e);return;}
    l.querySelectorAll('.lt').forEach(function(x,i){if(x.textContent===' ')return;x.classList.remove('hop');void x.offsetWidth;x.style.animationDelay=i*LG+'ms';x.classList.add('hop');});
  });
document.addEventListener('pointermove',touch);
  document.addEventListener('animationend',function(e){if(e.animationName==='letterhop')e.target.classList.remove('hop');});
})();
// 開場畫面在 index.html，時間到或點一下就收起來
(function(){
  var sp=document.getElementById('splash');if(!sp)return;
  // 小瓶子放大到穿過去，底下的月曆同時由上到下浮上來
  var end=function(){
    if(!sp)return;var x=sp;sp=null;x.style.pointerEvents='none';
    if(RM.matches||!x.animate){x.classList.add('bye');setTimeout(function(){x.remove();},400);return;}
    x.querySelectorAll('h1,p').forEach(function(t){t.animate([{opacity:1},{opacity:0}],{duration:180,fill:'forwards'});});
    x.querySelector('svg').animate([{transform:'none'},{transform:'scale(14)'}],{duration:620,easing:'cubic-bezier(.55,.06,.68,.19)',fill:'forwards'});
    x.animate([{opacity:1},{opacity:1,offset:.4},{opacity:0}],{duration:620,fill:'forwards'}).onfinish=function(){x.remove();};
    setTimeout(function(){x.remove();},900);// 分頁在背景時動畫可能不會結束，保險
    var c=live.calendar;if(current!=='calendar')return;var o={dist:10,ms:520,step:70,wait:260},grid=c.querySelector('.body > div:last-child');
    rise([].slice.call(c.querySelectorAll('.hd, .body > *')).filter(function(e){return e!==grid;}),o);
    if(grid)[].forEach.call(grid.children,function(e,i){rise([e],{dist:10,ms:520,step:0,wait:520+Math.floor(i/7)*60});});
  };
  setTimeout(end,SPLASH);sp.addEventListener('click',end);
})();
function headerBlock(title,right){return '<header class="hd"><div style="'+F.asap+'; font-size: 13px; letter-spacing: 0.2em; color: #735F50; font-weight: 600">'+logoHtml()+(DEMO?'<a class="demo" href="./">示範・離開</a>':'')+'</div><div style="display: flex; align-items: flex-end; justify-content: space-between; gap: 8px; margin-top: 6px">'+title+'<div style="display: flex; gap: 8px; padding-bottom: 4px; align-items: center">'+right+'</div></div></header>';}

function renderList(){
  var tab=ui.tab,n=counts(),key=tab==='main'?'todo':tab;
  var list=S.customers.filter(function(c){return c.st===key;}).sort(function(a,b){
    if(key==='todo')return byNew(a,b);return (a.a.d+a.a.t<b.a.d+b.a.t)?-1:1;});
  var tabs=[['main','待我處理',n.todo],['wait','待客回覆',n.wait],['done','預約完成',n.done]].map(function(t){var on=t[0]===tab;
    return on?'<button type="button" data-act="tab" data-v="'+t[0]+'" aria-pressed="true" style="flex: 1; height: 52px; border: 1.5px solid #E2CDB5; border-bottom: 0; border-radius: 14px 14px 0 0; background: #FFFCF7; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; position: relative; top: 1.5px; color: #4A382E"><span style="'+F.hand+'; font-size: 16px; font-weight: 700">'+t[1]+'</span><span style="'+F.sora+'; font-size: 12px; color: #C06A48; font-weight: 600">'+t[2]+'</span></button>'
    :'<button type="button" data-act="tab" data-v="'+t[0]+'" aria-pressed="false" style="flex: 1; height: 46px; margin-top: 6px; border: 1.5px solid #E2CDB5; border-bottom: 0; border-radius: 14px 14px 0 0; background: #EADDCB; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; color: #6F5B4C"><span style="'+F.hand+'; font-size: 15px">'+t[1]+'</span><span style="'+F.sora+'; font-size: 12px">'+t[2]+'</span></button>';}).join('');
  var body=list.length?list.map(function(c){return key==='todo'?cardTodo(c):key==='wait'?cardWait(c):cardDone(c);}).join(''):
    '<div style="margin: auto; text-align: center; color: #85705F; '+F.title+'; font-size: 19px; line-height: 1.8">'+VASE+(key==='todo'?'還沒有客人<br>按右下角 ＋ 貼上 LINE 訊息':key==='wait'?'沒有在等回覆的客人':'還沒有約好的客人')+'</div>';
  var right=undoBtn()+(key==='done'?lightBtn('icsAll','',I.cal+'行事曆','height: 38px'):'<button type="button" data-act="autoAll" aria-label="自動排定" style="height: 38px; padding: 0 12px; border-radius: 12px; border: 0; background: #A0623F; color: #FFFCF7; '+F.hand+'; font-size: 15px; font-weight: 600; display: flex; align-items: center; gap: 6px; white-space: nowrap">'+I.list+'自動排定</button>');
  return '<div class="scr">'+headerBlock(monthTitle('月名單'),right)+
    '<nav class="ltabs" aria-label="狀態" style="flex: none; display: flex; gap: 6px; padding: 16px 24px 0; position: relative; z-index: 2">'+tabs+'<span class="lind" aria-hidden="true"></span></nav>'+
    '<main class="body list-body"><div class="paper">'+body+'</div></main>'+
    '<button type="button" data-act="newEntry" aria-label="新增客人" class="fab">'+I.plus+'</button>'+
    navBar('list')+'</div>';
}

// ================= 新增客人 =================
function blankDraft(preset){if(preset)preset.hand=true;return {msg:'',name:'',nameTouched:false,isNew:false,paid:false,parts:['手'],types:[],ext:0,note:'',days:preset?[preset.d]:[],own:preset?(function(o){o[preset.d]=2;return o;})({}):{},cands:preset?[preset]:[],pick:null,addOpen:false};}
// 這位算哪個月：敲定的那天 → 最早的日期 → 正在看的月份
function draftMonth(){var d=ui.draft;return d.pick!=null&&d.cands[d.pick]?d.cands[d.pick].d.slice(0,7):firstMonth(d.cands,d.days)||S.month;}
function draftNo(){var m=draftMonth();return '<span style="'+F.asap+'; font-size: 8px; font-weight: 600; letter-spacing: 0">'+(+m.slice(5))+'月 NO.</span><span style="'+F.sora+'; font-size: 20px; font-weight: 600; line-height: 1">'+nextNum(m)+'</span>';}
function draftCust(){return {id:'draft',cands:ui.draft.cands,a:null};}
function entrySlots(){
  var d=ui.draft,c=draftCust();
  return label('候選時段'+(d.cands.length||d.days.length?'<span style="letter-spacing: 0; margin-left: 8px; font-family: inherit; font-weight: 400; color: #85705F">點一下＝客人可以，再點一下＝敲定</span>':''),'margin: 18px 22px 0')+
    '<div style="margin: 2px 22px 0">'+dayGrid(d.cands,d.pick,c,'dslot',d.days)+
    '<button type="button" data-act="dAddOpen" style="margin-top: 10px; height: 38px; padding: 0 14px; border-radius: 12px; border: 1.5px dashed #CDB49B; background: transparent; color: #735F50; font-size: 14px; display: inline-flex; align-items: center; gap: 6px">'+I.plus+(d.cands.length||d.days.length?'加一天':'加日期')+'</button>'+
    (d.addOpen?addCandRow('d',d.cands.length?d.cands[d.cands.length-1].d:S.month+'-01'):'')+'</div>';
}
function partBtns(o,prefix){
  return PARTS.map(function(p){var on=o.parts[0]===p;return '<button type="button" data-act="'+prefix+'Part" data-v="'+p+'" aria-pressed="'+on+'" aria-label="'+(p==='手'?'做手':'做足')+'" title="'+p+'" style="width: 40px; height: 40px; border-radius: 50%; flex: none; display: flex; align-items: center; justify-content: center; border: 1px solid '+(on?'#A0623F':'#E6D6C3')+'; background: '+(on?'#A0623F':'#F1EBE0')+'; color: '+(on?'#FFFCF7':'#C39A7C')+'">'+(on?(p==='手'?I.hand:I.foot):(p==='手'?I.hand:I.foot).replace('#EBB59C','#FFF3E8'))+'</button>';}).join('');
}
function typeChips(o,prefix){
  return '<div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap">'+TYPESF().concat(o.types.filter(function(t){return S.types.indexOf(t)<0;})).map(function(t){return chip(prefix+'Type',t,tl(t)+(S.types.indexOf(t)<0?'（已刪除）':''),o.types.indexOf(t)>-1);}).join('')+(o.types.indexOf('延甲')>-1?cntStepper(prefix+'Ext',o.ext||1):'')+'</div>';
}
function svcEditor(o,prefix){
  return '<div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap">'+partBtns(o,prefix)+'<span aria-hidden="true" style="width: 1px; height: 26px; background: #E6D6C3; margin: 0 2px"></span>'+TYPESF().concat(o.types.filter(function(t){return S.types.indexOf(t)<0;})).map(function(t){return chip(prefix+'Type',t,tl(t)+(S.types.indexOf(t)<0?'（已刪除）':''),o.types.indexOf(t)>-1);}).join('')+(o.types.indexOf('延甲')>-1?cntStepper(prefix+'Ext',o.ext||1):'')+'</div>';
}
function entryOpts(){
  var d=ui.draft;
  return '<div style="margin: 18px 22px 0; display: flex; flex-direction: column; gap: 12px"><div style="display: flex; gap: 12px">'+
    toggleBtn('dNew','0','舊客',!d.isNew,['#636039','#E8E6D3','#524F2E'])+toggleBtn('dNew','1','新客',d.isNew,['#95492F','#F6DED1','#743622'])+'</div>'+
    '<div style="display: flex; align-items: center; justify-content: flex-end; gap: 10px"><span style="font-size: 14px; color: '+(d.isNew?'#95492F':'#524F2E')+'">已收訂金</span>'+sw('dPaid','',d.paid,'已收訂金',d.isNew?'rose':'sage')+'</div>'+
    label('手 / 足・種類')+svcEditor(d,'d')+'</div>';
}
function toggleBtn(act,v,text,on,color){
  color=color||['#4A382E','#FFFCF7','#4A382E'];
  return on?'<button type="button" data-act="'+act+'" data-v="'+v+'" aria-pressed="true" style="flex: 1; height: 44px; border-radius: 12px; border: 1.5px solid '+color[0]+'; background: '+color[1]+'; color: '+color[2]+'; '+F.hand+'; font-size: 16px; font-weight: 700'+color[0]+'">'+text+'</button>'
    :'<button type="button" data-act="'+act+'" data-v="'+v+'" aria-pressed="false" style="flex: 1; height: 44px; border-radius: 12px; border: 1.5px dashed #D9C0A6; background: transparent; color: #735F50; '+F.hand+'; font-size: 16px">'+text+'</button>';
}
// ---- 客人名牌：打字時用關鍵字找以前的客人 ----
function custBook(){
  var m={};
  S.customers.slice().sort(function(a,b){return (a.created||0)-(b.created||0);}).forEach(function(c){if(!c.name||/^客人 \d+$/.test(c.name))return;var k=c.name.trim();var o=m[k]||{name:k,n:0};o.n++;o.isNew=false;o.parts=c.parts.slice();o.types=c.types.slice();o.ext=c.ext;o.last=c.a?c.a.d:o.last;m[k]=o;});
  (S.people||[]).forEach(function(p){if(!m[p.name])m[p.name]=p;});
  // 已經刪掉的標籤不要帶進新的預約
  return Object.keys(m).map(function(k){return Object.assign({},m[k],{types:(m[k].types||[]).filter(function(t){return S.types.indexOf(t)>-1;})});});
}
function rememberPerson(c){
  if(!S.people)S.people=[];if(!c.name||/^客人 \d+$/.test(c.name))return;
  var p={name:c.name,n:1,isNew:false,parts:c.parts.slice(),types:c.types.slice(),ext:c.ext};
  for(var i=0;i<S.people.length;i++)if(S.people[i].name===c.name){p.n=(S.people[i].n||0)+1;S.people[i]=p;return;}
  S.people.push(p);
}
function nameHits(q){q=(q||'').trim().toLowerCase();if(!q)return [];return custBook().filter(function(p){return p.name.toLowerCase().indexOf(q)>-1;}).slice(0,6);}
function nameSuggest(){
  var d=ui.draft,h=d.nameFocus&&!d.picked?nameHits(d.name):[];
  if(!h.length)return '';
  return '<div role="listbox" aria-label="以前的客人" style="position: absolute; left: 14px; right: 14px; top: 100%; margin-top: 4px; z-index: 5; background: #FFFCF7; border: 1.5px solid #A0623F; border-radius: 12px; box-shadow: 0 10px 20px -10px rgba(60,48,38,.5); overflow: hidden">'+
    h.map(function(p,i){return '<button type="button" role="option" class="ddn" data-act="pickPerson" data-v="'+esc(p.name)+'" style="display: flex; width: 100%; align-items: center; gap: 8px; height: 44px; padding: 0 12px; border: 0; '+(i?'border-top: 1px solid #F2E7D9; ':'')+'text-align: left; color: #4A382E"><b style="font-size: 16px">'+esc(p.name)+'</b><span style="font-size: 12px; color: #85705F">舊客・'+esc((p.parts||['手'])[0])+((p.types||[]).length?'・'+esc(p.types.map(tl).join('、')):'')+(p.n>1?'・來過 '+p.n+' 次':'')+'</span></button>';}).join('')+'</div>';
}
function nameCard(){
  var d=ui.draft;
  return '<section aria-label="客人名牌" style="position: relative; margin: 14px 22px 0; background: #FFFCF7; border: 1.5px solid #A0623F; border-radius: 14px; box-shadow: 0 3px 0 #4A382E">'+
    '<div style="display: flex; align-items: center; gap: 8px; height: 30px; padding: 0 14px; background: #A0623F; border-radius: 12px 12px 0 0; color: #FFFCF7"><span style="'+F.asap+'; font-size: 11px; letter-spacing: 0.22em; font-weight: 600">HELLO · MY NAME IS</span><span aria-hidden="true" style="margin-left: auto; width: 26px; height: 8px; border-radius: 99px; background: #F1EBE0"></span></div>'+
    '<div style="position: relative; padding: 6px 14px 10px"><input data-f="name" value="'+esc(d.name)+'" placeholder="輸入名字，可找舊客" autocomplete="off" aria-autocomplete="list" style="display: block; width: 100%; box-sizing: border-box; height: 46px; border: 0; border-bottom: 2px dashed #D9C0A6; border-radius: 0; background: transparent; '+F.title+'; font-size: 24px; font-weight: 700; color: #4A382E; padding: 0 2px; outline: none; text-align: center">'+
    '<div data-part="suggest">'+nameSuggest()+'</div></div></section>';
}
function refreshSuggest(){
  var el=live.entry&&live.entry.querySelector('[data-part="suggest"]');if(!el)return;var h=nameSuggest(),old=el.firstElementChild;
  if(!h){if(old&&!old.dataset.bye){old.dataset.bye=1;old.style.pointerEvents='none';dropOut(old,function(){old.remove();});}return;}
  el.innerHTML=h;if(!old||old.dataset.bye)dropIn(el.firstElementChild,[].slice.call(el.firstElementChild.children));
}
function renderEntry(){
  var d=ui.draft;
  return '<div class="scr"><header class="hd" style="display: flex; align-items: center; gap: 10px"><button type="button" data-act="closeEntry" aria-label="關閉" style="width: 38px; height: 38px; border-radius: 50%; border: 1.5px solid #A0623F; background: #FFFCF7; display: flex; align-items: center; justify-content: center; color: #4A382E">'+I.close+'</button><h1 style="margin: 0; '+F.title+'; font-size: 22px; font-weight: 700">新增客人</h1>'+
    '<div data-part="no" style="margin-left: auto; width: 56px; height: 56px; border-radius: 50%; border: 2px solid #C06A48; color: #C06A48; display: flex; flex-direction: column; align-items: center; justify-content: center; transform: rotate(-10deg); box-shadow: inset 0 0 0 4px #F1EBE0, inset 0 0 0 5.5px #C06A48">'+draftNo()+'</div></header>'+
    '<div class="body" style="padding-bottom: 24px">'+nameCard()+
    '<section aria-label="LINE 訊息" style="position: relative; margin: 14px 22px 0; padding: 22px 16px 10px; background: #F9EDDE; border-radius: 4px; transform: rotate(-1deg); box-shadow: 0 12px 22px -14px rgba(90,70,40,.55)"><div aria-hidden="true" style="position: absolute; left: 50%; top: -10px; width: 92px; height: 22px; margin-left: -46px; transform: rotate(3deg); background: repeating-linear-gradient(90deg, rgba(160,157,116,.6) 0 7px, rgba(186,183,146,.6) 7px 14px)"></div>'+
    '<div style="display: flex; align-items: center; justify-content: space-between"><span style="'+F.asap+'; font-size: 11px; letter-spacing: 0.18em; color: #8A6A48; font-weight: 600">PASTE · LINE</span><button type="button" data-act="paste" style="height: 28px; padding: 0 12px; border-radius: 99px; border: 1px dashed #C49F78; background: transparent; color: #8A6A48; font-size: 13px">貼上</button></div>'+
    '<textarea data-f="msg" placeholder="把客人的 LINE 訊息貼在這裡&#10;例如：小雨&#10;1/16 10.　1/20 14:30　1/22 下午&#10;第一次，做腳＋延甲 6 指" style="display: block; width: 100%; box-sizing: border-box; height: 120px; margin-top: 4px; border: 0; background: transparent repeating-linear-gradient(transparent 0 29px, #EBD3B8 29px 30px); background-attachment: local; '+F.hand+'; font-size: 17px; line-height: 30px; color: #4A382E; resize: none; outline: none; padding: 0">'+esc(d.msg)+'</textarea></section>'+
    '<div data-part="slots">'+entrySlots()+'</div>'+
    '<div data-part="opts">'+entryOpts()+'</div>'+
    '<label style="display: block; margin: 18px 22px 0">'+label('備註')+'<input data-f="note" value="'+esc(d.note)+'" placeholder="例如：想做跟上次一樣的款" autocomplete="off" style="display: block; width: 100%; box-sizing: border-box; margin-top: 4px; height: 40px; border: 0; border-bottom: 1.5px dashed #CDB49B; border-radius: 0; background: transparent; '+F.hand+'; font-size: 17px; color: #4A382E; padding: 0 2px; outline: none"></label>'+
    '</div><footer class="ft"><button type="button" data-act="saveDone" style="width: 96px; height: 46px; border-radius: 14px; border: 1.5px solid #A0623F; background: #FFFCF7; color: #4A382E; '+F.hand+'; font-size: 16px; font-weight: 700">完成</button><button type="button" data-act="saveNext" style="flex: 1; height: 46px; border-radius: 14px; border: 0; background: #A0623F; color: #FFFCF7; '+F.hand+'; font-size: 16px; font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 10px">存好，下一位'+I.arrow+'</button></footer></div>';
}


// ================= 訊息 =================
function ymdOf(dt){return dt.getFullYear()+'-'+pad(dt.getMonth()+1)+'-'+pad(dt.getDate());}
function tomorrowStr(){var t=new Date();t.setDate(t.getDate()+1);return ymdOf(t);}
function overdueList(){return S.customers.filter(function(c){return c.st==='wait'&&c.a&&c.sent&&Date.now()-c.sent>=86400000;}).sort(function(a,b){return a.sent-b.sent;});}
function tomorrowList(){var t=tomorrowStr();return S.customers.filter(function(c){return c.a&&c.a.d===t&&c.st!=='todo';}).sort(function(a,b){return toMin(a.a.t)-toMin(b.a.t);});}
function msgIconBtn(act,id,icon,lab,tone){
  var st=tone==='rose'?'border: 1.5px solid #A8432F; background: #FBEDE5; color: #A8432F':tone==='ok'?'border: 1.5px solid #73703F; background: #E8E6D3; color: #73703F':'border: 1.5px solid #A0623F; background: #FFFCF7; color: #4A382E';
  return '<button type="button" data-act="'+act+'" data-id="'+esc(id)+'" aria-label="'+esc(lab)+'" title="'+esc(lab)+'" style="width: 36px; height: 36px; border-radius: 50%; '+st+'; display: flex; align-items: center; justify-content: center; flex: none">'+icon+'</button>';
}
function renderMessages(){
  var od=overdueList(),tm=tomorrowList(),t=tomorrowStr(),to=dateObj(t);
  var odHtml=od.length?'<section style="background: #FFFCF7; border: 1.5px solid #A8432F; border-radius: 16px; padding: 12px 16px"><div style="display: flex; align-items: center; justify-content: space-between"><b style="font-size: 17px; color: #A8432F">超過 24 小時未回覆</b><span style="'+F.sora+'; font-size: 13px; color: #A8432F">'+od.length+'</span></div>'+
    od.map(function(c){var h=Math.floor((Date.now()-c.sent)/3600000);return '<div style="display: flex; align-items: center; gap: 10px; margin-top: 8px"><b style="font-size: 16px">'+esc(c.name)+'</b><span style="font-size: 13px; color: #735F50">'+fmtD(c.a.d)+' '+c.a.t+'・'+h+'h</span><span style="margin-left: auto"></span>'+linkBtn('release',c.id,'釋出','#A8432F')+msgIconBtn('copyRelease',c.id,I.copy,'複製釋出通知','rose')+'</div>';}).join('')+'</section>':'';
  var tmRows=tm.length?tm.map(function(c,i){var done=c.remind===t;return '<div style="display: flex; align-items: center; gap: 12px; height: 48px'+(i<tm.length-1?'; border-bottom: 1px dashed #E8CFB3':'')+'"><span style="'+F.sora+'; font-size: 15px; width: 46px">'+c.a.t+'</span><b style="font-size: 16px">'+esc(c.name)+'</b><span style="font-size: 12px; color: #735F50">'+esc(c.parts[0])+'</span><span style="margin-left: auto'+(done?'; font-size: 12px; color: #73703F':'')+'">'+(done?'已複製':'')+'</span>'+(done?msgIconBtn('copyRemind',c.id,I.check,'已複製，再複製一次','ok'):msgIconBtn('copyRemind',c.id,I.copy,'複製提醒'))+'</div>';}).join('')
    :'<div style="font-size: 14px; color: #85705F; padding: 10px 0 6px">明天沒有預約</div>';
  var tmHtml='<section style="position: relative; background: #F9EDDE; border-radius: 4px; padding: 16px 16px 10px; transform: rotate(-0.6deg); box-shadow: 0 12px 22px -14px rgba(90,70,40,.55)"><div aria-hidden="true" style="position: absolute; left: 50%; top: -10px; width: 84px; height: 20px; margin-left: -42px; transform: rotate(2deg); background: repeating-linear-gradient(90deg, rgba(160,157,116,.6) 0 7px, rgba(186,183,146,.6) 7px 14px)"></div>'+
    '<div style="display: flex; align-items: baseline; justify-content: space-between"><b style="font-size: 18px">明天提醒</b><span style="'+F.sora+'; font-size: 13px; color: #735F50">'+fmtD(t)+' '+['SUN','MON','TUE','WED','THU','FRI','SAT'][to.getDay()]+'</span></div>'+tmRows+'</section>';
  var tpl=S.tpls.map(function(x,i){var pv=(hasCustTag(x.body)?x.body:fillTpl(x.body,null)).replace(/\s+/g,' ').trim();return '<div style="display: flex; align-items: center; gap: 12px; padding: 10px 14px'+(i?'; border-top: 1px solid #F2E7D9':'')+'"><button type="button" data-act="tplEdit" data-id="'+i+'" style="flex: 1; min-width: 0; border: 0; background: none; padding: 0; text-align: left; color: #4A382E"><b style="font-size: 15px">'+esc(x.name)+'</b><div style="font-size: 12px; color: #735F50; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">'+esc(pv)+'</div></button>'+(ui.tplEdit?msgIconBtn('tplEdit',String(i),I.pen,'編輯 '+x.name):msgIconBtn('tplCopy',String(i),I.copy,'複製'+x.name))+'</div>';}).join('');
  var oa=openFor(S.month),oaHtml='<section style="background: #FFFCF7; border: 1px solid #EEE2D3; border-radius: 14px; padding: 10px 14px; display: flex; align-items: center; gap: 12px"><div style="flex: 1; min-width: 0"><b style="font-size: 15px">'+ym().m+' 月預約開放時間</b><div style="font-size: 14px; color: #735F50; margin-top: 2px">'+fmtD(oa.d,true)+oa.t+(oa.ex?'<span style="color: #A0623F">・單獨調整</span>':'')+'</div></div>'+lightBtn('oaOpen','','調整','height: 34px; font-size: 13px')+'</section>';
  var so=shopOpt(),shHtml='<section style="background: #FFFCF7; border: 1px solid #EEE2D3; border-radius: 14px; padding: 10px 14px; display: flex; align-items: center; gap: 12px"><div style="flex: 1; min-width: 0"><b style="font-size: 15px">工作室資料</b><div style="font-size: 14px; color: #735F50; margin-top: 2px">'+SHOP.map(function(x){var ok=(so[x[0]]||'').trim();return x[1]+(ok?' ✓':'<span style="color: #A8432F"> 還沒填</span>');}).join('・')+'</div></div>'+lightBtn('shopOpen','','填寫','height: 34px; font-size: 13px')+'</section>';
  return '<div class="scr">'+headerBlock('<h1 style="margin: 0; '+F.title+'; font-size: 30px; font-weight: 700">訊息</h1>','')+
    '<div class="body" style="padding: 16px 14px 24px; display: flex; flex-direction: column; gap: 14px">'+odHtml+tmHtml+oaHtml+shHtml+
    '<div style="display: flex; align-items: center; justify-content: space-between; margin-top: 4px; padding: 0 4px"><span style="'+F.asap+'; font-size: 11px; letter-spacing: 0.18em; color: #735F50; font-weight: 600">訊息範本</span><span style="display: flex; gap: 6px">'+(ui.tplEdit?'<button type="button" data-act="tplNew" style="height: 30px; padding: 0 12px; border-radius: 99px; border: 1.5px dashed #CDB49B; background: transparent; color: #735F50; font-size: 13px">＋ 新範本</button>':'')+'<button type="button" data-act="tplMode" aria-pressed="'+!!ui.tplEdit+'" style="height: 30px; padding: 0 12px; border-radius: 99px; border: 1.5px solid #A0623F; background: '+(ui.tplEdit?'#4A382E; color: #FFFCF7':'#FFFCF7; color: #4A382E')+'; font-size: 13px">'+(ui.tplEdit?'完成':'編輯範本')+'</button></span></div>'+
    '<section style="flex: none; background: #FFFCF7; border: 1px solid #EEE2D3; border-radius: 14px; overflow: hidden">'+tpl+'</section>'+
    '<p style="margin: 0 4px; font-size: 12px; color: #85705F; line-height: 1.6">範本裡的 {名字}{日期}{時間}{項目} 會在複製時換成那位客人的資料；{月}{開放日}{開放時間} 會換成月曆上正在看的那個月。</p>'+
    '</div>'+navBar('messages')+'</div>';
}
function tplDialog(){
  var i=modalState.arg,x=ui.tpl;
  var box='width: 100%; box-sizing: border-box; border: 1.5px dashed #CDB49B; border-radius: 10px; background: #FFFCF7; padding: 8px 10px; font-size: 16px; line-height: 1.5; color: #4A382E; margin-top: 6px; '+F.hand;
  return dlgShell(i==null?'新範本':'編輯範本','點下面的標籤可以插入；複製時會自動換成客人的資料或開放時間。',
    '<label style="display: block">'+label('名稱')+'<input data-f="tName" value="'+esc(x.name)+'" autocomplete="off" style="'+box+'; height: 40px; padding: 0 10px"></label>'+
    '<div style="display: flex; gap: 6px; flex-wrap: wrap; margin-top: 12px">'+TAGS.map(function(t){return '<button type="button" data-act="tplTag" data-v="'+t+'" style="height: 30px; padding: 0 10px; border-radius: 99px; border: 1.5px solid #636039; background: #E8E6D3; color: #524F2E; font-size: 13px">＋'+t+'</button>';}).join('')+'</div>'+
    '<textarea data-f="tBody" rows="12" style="'+box+'; margin-top: 8px; resize: vertical; -webkit-user-select: text; user-select: text">'+esc(x.body)+'</textarea>'+
    (i!=null?'<div style="display: flex; gap: 8px; margin-top: 10px">'+(DEFAULT_TPLS.some(function(d){return d.k===x.k;})?lightBtn('tplReset','','恢復預設','height: 34px; font-size: 13px'):'')+(x.old&&x.old.body!==x.body?lightBtn('tplOld','','換回上一版','height: 34px; font-size: 13px'):'')+lightBtn('tplDel','','刪除','height: 34px; font-size: 13px; color: #A8432F; border-color: #EBC2AE; margin-left: auto')+'</div>':''),
    dlgBtn('closeModal','取消')+dlgBtn('tplSave','儲存',true));
}
function shopDialog(){
  var o=shopOpt();
  return dlgShell('工作室資料','填一次就好。範本裡的 {地址} {匯款帳號} 複製時會自動帶入。',
    SHOP.map(function(x,i){return '<label style="display: block'+(i?'; margin-top: 14px':'')+'">'+label(x[1])+'<textarea data-shop="'+x[0]+'" rows="2" placeholder="'+x[2]+'" autocomplete="off" autocapitalize="off" spellcheck="false" style="width: 100%; box-sizing: border-box; border: 1.5px dashed #CDB49B; border-radius: 10px; background: #FFFCF7; padding: 8px 10px; font-size: 16px; line-height: 1.5; color: #4A382E; margin-top: 6px; resize: vertical; '+F.hand+'">'+esc(o[x[0]]||'')+'</textarea></label>';}).join(''),
    dlgBtn('closeModal','取消')+dlgBtn('shopSave','儲存',true));
}
DD.oaDay={pick:function(v){oaInput('oaDay',v);}};
DD.twDay={pick:function(v){ui.tw.d=v;ui.tw.s=null;ui.tw.t=null;paintModal();}};
DD.expSpill={pick:function(v){expOpt().spillN=+v;save();drawExport();}};
function oaDialog(){
  var o=ui.oa,box='height: 40px; box-sizing: border-box; border: 1.5px dashed #CDB49B; border-radius: 10px; background: #FFFCF7; padding: 0 8px; font-size: 16px; color: #4A382E; '+F.hand,opts=[];
  for(var i=1;i<=31;i++)opts.push([i,i+' 號']);
  var a=openFor(o.m,o),p=o.m.split('-'),ar=function(v,t,l){return '<button type="button" data-act="oaMonth" data-v="'+v+'" aria-label="'+l+'" style="width: 34px; height: 34px; border-radius: 50%; border: 1px solid #E6D6C3; background: #FFFCF7; color: #4A382E; font-size: 17px">'+t+'</button>';};
  return dlgShell('開放預約時間','範本裡的 {開放日} {開放時間} 會跟著這裡換。',
    label('平常每個月')+'<div style="display: flex; align-items: center; gap: 8px; margin-top: 6px">'+ddHtml('oaDay',o.day,opts,'平常幾號開放','width: 92px')+'<input type="time" data-f="oaTime" aria-label="平常幾點開放" value="'+esc(o.time)+'" style="'+box+'"><span style="font-size: 14px; color: #735F50">開放下個月</span></div>'+
    '<div style="margin-top: 18px; background: #F9EDDE; border-radius: 14px; padding: 12px 14px">'+label('某個月要不一樣')+
    '<div style="display: flex; align-items: center; justify-content: space-between; margin-top: 8px">'+ar(-1,'‹','上個月')+'<b style="font-size: 16px">'+p[0]+' 年 '+(+p[1])+' 月的預約</b>'+ar(1,'›','下個月')+'</div>'+
    '<div style="display: flex; gap: 8px; margin-top: 10px"><input type="date" data-f="oaExD" aria-label="這個月的開放日期" value="'+a.d+'" style="'+box+'; flex: 1; min-width: 0"><input type="time" data-f="oaExT" aria-label="這個月的開放時間" value="'+esc(a.t)+'" style="'+box+'"></div>'+
    '<div style="display: flex; align-items: center; height: 34px; margin-top: 4px; font-size: 13px; color: #735F50"><span data-part="oaState">'+(a.ex?'這個月單獨調整':'照平常的時間')+'</span><span data-part="oaBack" style="margin-left: auto'+(a.ex?'':'; display: none')+'">'+linkBtn('oaBack','','改回平常','#A8432F')+'</span></div></div>',
    dlgBtn('closeModal','取消')+dlgBtn('oaSave','儲存',true));
}
// 改時間時只更新旁邊的字，不重畫整個視窗，不然手機的時間滾輪會被關掉
function oaInput(f,v){
  var o=ui.oa;if(!v)return;
  if(f==='oaDay')o.day=+v;else if(f==='oaTime')o.time=v;
  else{var c=openFor(o.m,o),e={d:f==='oaExD'?v:c.d,t:f==='oaExT'?v:c.t};delete o.ex[o.m];var n=openFor(o.m,o);if(n.d!==e.d||n.t!==e.t)o.ex[o.m]=e;}
  var a=openFor(o.m,o),q=function(x){return dlg.querySelector(x);};
  if(f==='oaDay'||f==='oaTime'){q('[data-f="oaExD"]').value=a.d;q('[data-f="oaExT"]').value=a.t;}
  q('[data-part="oaState"]').textContent=a.ex?'這個月單獨調整':'照平常的時間';q('[data-part="oaBack"]').style.display=a.ex?'':'none';
}
// 想約的日子裡，今天以後剛好是休假日的那幾天；已經排到別天的就不算
function offHits(c){
  var t=ymdOf(new Date()),l=c.a?[c.a.d]:(c.cands||[]).map(function(x){return x.d;}).concat(c.days||[]);
  return l.filter(function(d,i){return d&&d>=t&&S.off[d]&&l.indexOf(d)===i;}).sort();
}
function pickCustDialog(){
  var i=modalState.arg,x=S.tpls[i],rem=x.k==='remind',off=x.k==='off';
  var list=rem?tomorrowList():off?S.customers.filter(function(c){return offHits(c).length;}).sort(function(a,b){return offHits(a)[0]<offHits(b)[0]?-1:1;}):S.customers.filter(function(c){return c.a;}).sort(function(a,b){return (a.a.d+a.a.t)<(b.a.d+b.a.t)?-1:1;});
  return dlgShell('要給哪位客人？','「'+esc(x.name)+'」裡有客人的資料，選一位就會帶入她的時間和項目。',
    (list.length?list.map(function(c){return '<div class="row"><button type="button" data-act="tplCopyFor" data-id="'+c.id+'" style="border: 0; background: none; padding: 0; text-align: left; color: #4A382E; flex: 1; min-width: 0"><b style="font-size: 16px">'+esc(c.name)+'</b> <span style="font-size: 12px; color: #735F50">'+(off?'想約 '+offHits(c).map(function(d){return fmtD(d,true);}).join('、'):fmtD(c.a.d,true)+c.a.t)+'・'+esc(services(c))+'</span></button></div>';}).join(''):'<div style="font-size: 14px; color: #85705F">'+(rem?'明天沒有預約的客人':off?'沒有客人想約在休假日':'目前沒有排好時間的客人')+'</div>'),
    dlgBtn('tplCopyBlank','不選，空著複製')+dlgBtn('closeModal','取消'));
}

// ================= 今天小卡 =================
var ART={
  tree:'<svg width="50" height="70" viewBox="-62 -98 124 184" stroke="#4B3A33" stroke-width="4.5" stroke-linejoin="round" aria-hidden="true"><path d="M-10 56h20v26h-20z" fill="#A9764F"/><path d="M0-70 34-22H20L48 18H30L58 56H-58L-30 18H-48L-20-22H-34Z" fill="#7F9C6B"/><g stroke="none"><circle cx="0" cy="-10" r="7" fill="#E2574C"/><circle cx="-20" cy="34" r="7" fill="#F2C458"/><circle cx="22" cy="36" r="7" fill="#E2574C"/><path d="M0-96Q3-79 20-76 3-73 0-56-3-73-20-76-3-79 0-96Z" fill="#F2C458"/></g></svg>',
  moon:'<svg width="62" height="62" viewBox="-70 -70 140 140" stroke="#4B3A33" stroke-width="4.5" stroke-linejoin="round" aria-hidden="true"><path d="M41 35A54 54 0 1 1 10-53Q-30 8 41 35Z" fill="#F5CF73"/><path d="M42-40q3 14 16 16-13 3-16 16-3-13-16-16 13-2 16-16Z" fill="#F2C458" stroke-width="3"/></svg>',
  sun:'<svg width="62" height="62" viewBox="-70 -70 140 140" stroke="#4B3A33" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g stroke="#E9A94B" stroke-width="7">'+[0,45,90,135,180,225,270,315].map(function(a){return '<path d="M0-49V-61" transform="rotate('+a+')"/>';}).join('')+'</g><circle r="36" fill="#F5CF73"/><g fill="#4B3A33" stroke="none"><circle cx="-12" cy="-4" r="4.2"/><circle cx="12" cy="-4" r="4.2"/></g><path d="M-9 9a10 10 0 0 0 18 0" fill="none"/></svg>'
};
// 今天還沒開始的客人；都開始了就換成明天的。時段時間一到，那位就消失
function todayCard(){
  var now=new Date(),h=now.getHours(),m=h*60+now.getMinutes(),t=ymdOf(now),tm=tomorrowStr(),night=h<5||h>=17;
  var on=function(d){return S.customers.filter(function(c){return c.st==='done'&&c.a&&c.a.d===d;}).sort(function(a,b){return toMin(a.a.t)-toMin(b.a.t);});};
  var all=on(t),left=all.filter(function(c){return toMin(c.a.t)>m;}),list=left.length?left:on(tm);
  var sub=left.length?fmtD(t,true)+'・今天還有 '+left.length+' 位':list.length?fmtD(tm,true)+'・明天 '+list.length+' 位':fmtD(t,true)+'・'+(all.length?'今天的客人都來過了，好好休息':S.off[t]?'今天休假，好好休息':'今天沒有預約，好好休息');
  return '<section class="tcard" aria-label="今天"><div class="art">'+(night?ART.moon:now.getMonth()===11&&now.getDate()<=25?ART.tree:ART.sun)+'</div><h2>'+(left.length?'今天加油':'今天辛苦了')+'</h2><p class="d">'+sub+'</p>'+
    (list.length?'<div class="ln">'+list.slice(0,3).map(function(c){return '<button type="button" data-act="detail" data-id="'+c.id+'">'+c.a.t+' '+esc(c.name)+'</button>';}).join('')+'</div>':'')+'</section>';
}
// 時間到了換問候語：只換小卡，月曆不會跳回最上面
function todayTick(){if(current!=='calendar'||document.hidden)return;var el=live.calendar.querySelector('.tcard');if(!el)return;var x=document.createElement('div');x.innerHTML=todayCard();if(x.innerHTML!==el.outerHTML)el.replaceWith(x.firstChild);}

// ================= 月曆 =================
function renderCalendar(){
  var Y=ym(),first=new Date(Y.y,Y.m-1,1),days=new Date(Y.y,Y.m,0).getDate(),cells='',td=ymdOf(new Date());
  for(var i=0;i<first.getDay();i++)cells+='<div></div>';
  for(var dd=1;dd<=days;dd++){
    var d=Y.y+'-'+pad(Y.m)+'-'+pad(dd),lines='';
    if(S.off[d])lines='<span style="display: block; margin-top: 14px; text-align: center; '+F.hand+'; font-size: 16px; color: #A8432F">休</span>';
    else SLOTS.forEach(function(s){
      var oc=occupant(d,s),col;
      if(oc){col=kindColor(oc);lines+='<span class="cl" style="border-radius: 5px; font-size: 11px; font-weight: 500; '+(oc.st==='done'?'color: '+inkOn(col)+'; background: '+col:'color: #4A382E; background: #FFFFFF; box-shadow: inset 0 0 0 1.2px '+col)+'">'+esc(oc.name)+'</span>';}
      else if(!slotOpen(d,s))lines+='<span class="cl" style="'+F.sora+'; font-size: 10px; color: #DCC9B3">—</span>';
      else lines+='<span class="cl" style="'+F.sora+'; font-size: 10.5px; color: #85705F">'+slotTime(d,s)+'</span>';
    });
    var fx=S.off[d]?[]:flexOn(d),fc=fx.length?kindColor(fx[0]):'';
    // 彈性客人寫在日期旁邊，三個時段的位置才不會跑掉
    var fxTag=!fx.length?'':'<span class="fxt" style="'+(fx.length>1?'color: #5F4B3D; background: #EAD9C5':fx[0].st==='done'?'color: '+inkOn(fc)+'; background: '+fc:'color: #4A382E; background: #FFFFFF; box-shadow: inset 0 0 0 1.2px '+fc)+'">'+(fx.length>1?'+'+fx.length:'+'+esc(fx[0].name))+'</span>';
    cells+='<button type="button" data-act="day" data-v="'+d+'" aria-label="'+fmtD(d,true)+(fx.length?'，彈性 '+fx.length+' 位':'')+'" style="position: relative; height: 88px; padding: 4px 3px; overflow: hidden; box-sizing: border-box; border-radius: 10px; border: '+(ui.day===d?'1.5px solid #A0623F':'1px solid #EEE2D3')+'; background: #FFFCF7; display: flex; flex-direction: column; gap: 2px; text-align: left; min-width: 0"><span style="flex: none; '+F.sora+'; font-size: 12px; line-height: 15px; '+(d===td?'align-self: flex-start; min-width: 17px; box-sizing: border-box; padding: 0 4px; text-align: center; border-radius: 8px; font-weight: 600; background: #A0623F; color: #FFFCF7':'padding-left: 3px; color: '+(dateObj(d).getDay()===0?'#C06A48':'#4A382E'))+'">'+dd+'</span>'+fxTag+lines+'</button>';
  }
  var legend=KINDS.slice(1).map(function(k){return [colorOf(k[0]),k[1]];}).map(function(x){return '<span style="display: inline-flex; align-items: center; gap: 5px"><i style="width: 8px; height: 8px; border-radius: 50%; background: '+x[0]+'"></i>'+x[1]+'</span>';}).join('');
  var mb='width: 38px; height: 38px; border-radius: 50%; border: 1.5px solid #DDBFA2; background: #FFFCF7; color: #4A382E; font-size: 18px; display: flex; align-items: center; justify-content: center; flex: none';
  return '<div class="scr">'+headerBlock(monthTitle('月 <span style="'+F.sora+'; font-weight: 300; font-size: 17px; color: #735F50">'+Y.y+'</span>',22),
      undoBtn()+'<button type="button" data-act="month" data-v="-1" aria-label="上個月" style="'+mb+'">‹</button><button type="button" data-act="month" data-v="1" aria-label="下個月" style="'+mb+'">›</button><button type="button" data-act="exportOpen" aria-label="匯出月曆圖" style="'+mb+'">'+I.image+'</button><button type="button" data-act="noticeOpen" aria-label="預約須知圖" style="'+mb+'">'+I.notice+'</button>')+
    '<div class="body" style="padding-bottom: 16px">'+todayCard()+'<div style="display: flex; gap: 10px; padding: 12px 22px 8px; font-size: 12px; color: #6F5B4C; white-space: nowrap; flex-wrap: wrap">'+legend+'<span style="color: #AB9481">白底＝還沒確認</span></div>'+
    '<div style="display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 4px; padding: 0 12px; font-size: 12px; color: #735F50; text-align: center">'+WD.map(function(w){return '<div>'+w+'</div>';}).join('')+'</div>'+
    '<div class="cgrid" style="display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 4px; padding: 4px 12px 0">'+cells+'</div></div>'+
    navBar('calendar')+'</div>';
}

// ================= 彈出視窗 =================
var mask=document.getElementById('mask'),dlg=document.getElementById('dialog'),modalState=null,lastFocus=null,closeT=null;
function openModal(kind,arg){
  clearTimeout(closeT);growStop();
  if(!(history.state&&history.state.m))try{history.pushState({m:1,p:current},'');}catch(e){}
  modalState={kind:kind,arg:arg};lastFocus=document.activeElement;document.getElementById('toast').classList.remove('show');
  paintModal();
  dlg.removeAttribute('hidden');mask.removeAttribute('hidden');
  void dlg.offsetWidth;
  requestAnimationFrame(function(){mask.classList.add('open');dlg.classList.add('open');
    setTimeout(function(){var f=dlg.querySelector('[data-autofocus]')||dlg.querySelector('.dlg-actions button:last-child');if(f)try{f.focus({preventScroll:true});}catch(e){f.focus();}},60);});
  document.getElementById('stage').setAttribute('aria-hidden','true');
}
var skipPop=false;
function closeModal(instant){
  if(!modalState)return;ui.galDel=false;ddClose();if(instant===true)growStop();else if(modalState.kind==='day')growClose(modalState.arg);
  // 從畫面關掉（不是返回手勢）時，把彈窗那一格歷史退掉；換彈窗（instant）時留著給下一個用
  if(instant!=='pop'&&instant!==true&&history.state&&history.state.m){skipPop=true;try{history.back();}catch(e){skipPop=false;}}
  modalState=null;mask.classList.remove('open');dlg.classList.remove('open');
  document.getElementById('stage').removeAttribute('aria-hidden');
  var done=function(){dlg.setAttribute('hidden','');mask.setAttribute('hidden','');dlg.innerHTML='';growStop();};
  if(instant===true)done();else closeT=setTimeout(done,380);
  if(lastFocus&&lastFocus.focus&&document.contains(lastFocus))try{lastFocus.focus({preventScroll:true});}catch(e){}
  ui.edit=null;
}
function paintModal(){
  if(!modalState)return;
  var k=modalState.kind,html='';
  if(k==='day')html=dayDialog(modalState.arg);
  else if(k==='detail')html=detailDialog();
  else if(k==='export')html=exportDialog();
  else if(k==='notice')html=noticeDialog();
  else if(k==='tpl')html=tplDialog();
  else if(k==='pickCust')html=pickCustDialog();
  else if(k==='oa')html=oaDialog();
  else if(k==='shop')html=shopDialog();
  else if(k==='sync')html=syncDialog();
  else if(k==='syncAsk')html=syncAskDialog();
  else if(k==='stat')html=statDialog(modalState.arg);
  else if(k==='types')html=typesDialog();
  else if(k==='colors')html=colorsDialog();
  var sc=dlg.querySelector('.dlg-body'),top=sc?sc.scrollTop:0,gx=[].map.call(dlg.querySelectorAll('[data-gal]'),function(x){return x.scrollLeft;});
  ddOpen=null;dlg.innerHTML=html;dlg.querySelectorAll('[data-gal]').forEach(function(x,i){if(gx[i]!=null){x.scrollLeft=gx[i];return;}var on=x.querySelector('[aria-pressed="true"]');if(on)requestAnimationFrame(function(){x.scrollLeft=on.offsetLeft-x.offsetLeft-x.clientWidth/2+on.offsetWidth/2;});});
  sc=dlg.querySelector('.dlg-body');if(sc)sc.scrollTop=top;
  initWheels(dlg);
  if(k==='export')drawExport();
  if(k==='colors')colPaint();
  if(k==='notice')drawNotice();
}
function dlgX(){return '<button type="button" data-act="closeModal" aria-label="關閉" style="position: absolute; top: 12px; right: 12px; width: 34px; height: 34px; border-radius: 50%; border: 1px solid #E6D6C3; background: #FFFCF7; color: #5F4B3D; display: flex; align-items: center; justify-content: center">'+I.close+'</button>';}
function dlgShell(title,desc,body,actions){
  return '<div class="dlg-head" style="position: relative; padding-right: 56px">'+dlgX()+'<h2 id="dlg-title">'+title+'</h2>'+(desc?'<p id="dlg-desc">'+desc+'</p>':'')+'</div><div class="dlg-body">'+body+'</div><div class="dlg-actions">'+actions+'</div>';
}
function dlgBtn(act,text,primary,id){return '<button type="button" data-act="'+act+'"'+(id!=null?' data-id="'+esc(id)+'"':'')+' class="'+(primary?'primary':'')+'">'+text+'</button>';}

function dayDialog(d){
  var off=!!S.off[d],rows='',fl=flexOn(d),who=function(oc,s){return '<button type="button" data-act="detail" data-id="'+oc.id+'" style="border: 0; background: none; padding: 0; text-align: left; min-width: 0; color: #4A382E"><b style="'+F.hand+'; font-size: 17px">'+esc(oc.name)+'</b> <span style="font-size: 12px; color: #735F50">'+(oc.a.t!==s?oc.a.t+'・':'')+({todo:'還沒回覆',wait:'等回覆',done:'預約完成'}[oc.st])+'</span></button>';};
  var adj=function(oc){return ui.open===oc.id?'<div style="display: flex; justify-content: flex-end; align-items: center; gap: 10px; padding: 0 0 10px">'+wheel('live',oc.id,oc.a.t)+darkBtn('closeAdj',oc.id,'好')+'</div>':'<div style="display: flex; justify-content: flex-end; padding: 0 0 8px; margin-top: -6px">'+linkBtn('toggleAdj',oc.id,'微調時間','#5F4B3D')+'</div>';};
  // 彈性客人照時間插在三個時段中間
  var flexUntil=function(m){while(fl.length&&(m==null||toMin(fl[0].a.t)<m)){var c=fl.shift();rows+='<div class="row"><span style="'+F.sora+'; font-size: 16px; font-weight: 600; width: 52px; flex: none">'+c.a.t+'</span>'+who(c,c.a.t)+'<span style="margin-left: auto; flex: none; font-size: 12px; padding: 2px 9px; border-radius: 99px; background: #F5E3CE; color: #7A4A2E">彈性</span></div>'+adj(c);}};
  if(ui.flex&&!off)rows+='<div style="margin: 4px 0 8px; padding: 12px 14px; border-radius: 14px; background: #F9EDDE"><b style="font-size: 15px">插一位客人</b><div style="font-size: 12px; color: #735F50; margin-top: 2px">不佔原本的時段，選好時間再新增。</div><div style="display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: 10px">'+wheel('flex',d,ui.flexT||'12:00')+darkBtn('flexNew',d,I.plus+'新增客人')+'</div></div>';
  rows+='<div class="row"><span style="font-size: 15px; font-weight: 500">整天休假</span><span style="margin-left: auto">'+sw('swOff',d,off,'整天休假','rose')+'</span></div>';
  SLOTS.forEach(function(s){
    var oc=occupant(d,s),open=slotOpen(d,s),st=slotTime(d,s);flexUntil(toMin(st));
    rows+='<div class="row'+(off?' dim':'')+'"><span style="'+F.sora+'; font-size: 16px; font-weight: 600; width: 52px; flex: none; '+(open?'':'color: #B39C88; text-decoration: line-through')+'">'+st+'</span>';
    if(oc)rows+=who(oc,st);
    else rows+='<span style="font-size: 13px; color: #85705F">'+(open?'空'+(st!==s?'<span style="font-size: 11px; color: #AB9481">（原 '+s+'）</span>':''):'不開放')+'</span>'+(open&&!off?'<button type="button" data-act="slotNew" data-id="'+d+' '+s+'" aria-label="在 '+st+' 新增客人" style="margin-left: 8px; width: 30px; height: 30px; border-radius: 50%; border: 1.5px dashed #CDB49B; background: transparent; color: #735F50; display: inline-flex; align-items: center; justify-content: center">'+I.plus+'</button>':'');
    rows+='<span style="margin-left: auto; display: flex; align-items: center; gap: 6px; flex: none"><span style="font-size: 12px; color: #85705F">開放</span>'+sw('swSlot',d+' '+s,open,s+' 開放','sage')+'</span></div>';
    if(oc)rows+=adj(oc);
  });
  flexUntil(null);
  var any=S.customers.filter(function(c){return c.a&&c.a.d===d;}).length;
  var html=dlgShell(fmtD(d,true),off?'這天設成休假，客人排不進來。':'開關可以決定哪些時段開放'+(dateObj(d).getDay()===0?'，週日 17:30 預設不開放':'')+'。'+(any?'這天有 '+any+' 位客人。':''),rows,
    dlgBtn('closeModal','關閉')+dlgBtn('dayNew','＋ 新增客人',true,d));
  if(off)return html;
  return html.replace('padding-right: 56px','padding-right: 100px').replace('<h2 id="dlg-title">','<button type="button" data-act="flexOpen" aria-label="插一位彈性時段的客人" title="彈性時段" aria-expanded="'+!!ui.flex+'" style="position: absolute; top: 12px; right: 54px; width: 34px; height: 34px; border-radius: 50%; border: 1.5px '+(ui.flex?'solid #A0623F; background: #A0623F; color: #FFFCF7':'dashed #CDB49B; background: #FFFCF7; color: #735F50')+'; display: flex; align-items: center; justify-content: center">'+I.plus+'</button><h2 id="dlg-title">');
}

function detailDialog(){
  var e=ui.edit,orig=byId(e.id);
  var ib=function(act,id,icon,lab,tone){var st=tone==='on'?'background: #A0623F; color: #FFFCF7':tone==='del'?'background: transparent; color: #B39C88':'background: #F1EBE0; color: #5F4B3D';return '<button type="button" data-act="'+act+'" data-id="'+id+'" aria-label="'+lab+'" title="'+lab+'" style="width: 32px; height: 32px; border-radius: 50%; border: 0; '+st+'; display: flex; align-items: center; justify-content: center; flex: none">'+icon+'</button>';};
  var lockRow=e.a?'<div class="row" style="gap: 8px; padding: 6px 0; min-height: 34px; margin-top: 6px"><span style="font-size: 12px; font-weight: 700; color: #4A382E; white-space: nowrap">敲定</span><span style="font-size: 16px; font-weight: 700; white-space: nowrap; background: linear-gradient(transparent 52%, rgba(226,178,134,.8) 52%, rgba(226,178,134,.8) 90%, transparent 90%); padding: 0 4px">'+fmtD(e.a.d,true)+'</span>'+wheel('edit',e.id,e.a.t)+'<span style="margin-left: auto; font-size: 12px; color: #85705F; white-space: nowrap">滾輪微調</span></div>':'';
  var cands=e.cands.length||(e.days||[]).length?dayGrid(e.cands,e.a?e.a.i:null,e,'eSlot',e.days)+lockRow:'';
  var addRow=!e.addOpen?'':'<div style="display: flex; align-items: center; gap: 6px; margin-top: 8px"><input type="date" data-f="eD" value="'+(e.cands.length?e.cands[e.cands.length-1].d:S.month+'-01')+'" aria-label="新時段日期" style="'+INP+'; flex: 1.5 1 0"><input type="time" step="900" data-f="eT" value="10:00" aria-label="新時段時間" style="'+INP+'; flex: 1 1 0"><button type="button" data-act="eAdd" aria-label="加入這個時段" style="width: 38px; height: 38px; border-radius: 50%; border: 0; background: #A0623F; color: #FFFCF7; display: flex; align-items: center; justify-content: center; flex: none">'+I.plus+'</button></div>';
  var stBtns=[['todo','待我處理'],['wait','待客回覆'],['done','預約完成']].map(function(s){var on=e.st===s[0],dis=s[0]!=='todo'&&!e.a;return '<button type="button" data-act="eSt" data-v="'+s[0]+'" aria-pressed="'+on+'"'+(dis?' disabled':'')+' style="flex: 1; height: 38px; border-radius: 10px; border: 1px solid '+(on?'#4A382E; background: #A0623F; color: #FFFCF7; font-weight: 700':'#E6D6C3; background: transparent; color: '+(dis?'#DAC5AD':'#735F50'))+'; '+F.hand+'; font-size: 14px">'+s[1]+'</button>';}).join('');
  var seg=function(v,text,on,c){return '<button type="button" data-act="eNew" data-v="'+v+'" aria-pressed="'+on+'" style="height: 30px; padding: 0 12px; border: 0; border-radius: 99px; background: '+(on?c[0]:'transparent')+'; color: '+(on?c[1]:'#85705F')+'; font-size: 13px; font-weight: '+(on?700:400)+'">'+text+'</button>';};
  var sep='<div style="border-top: 1px dashed #EEE2D3; margin: 12px 0"></div>';
  var head='<div class="dlg-head" style="position: relative; padding: 24px 20px 10px">'+
    dlgX()+'<span style="position: absolute; top: 7px; left: 20px; '+F.sora+'; font-size: 11px; color: #AB9481; letter-spacing: .06em">No.'+noText(e)+'</span>'+
    '<div style="display: flex; align-items: center; gap: 8px; padding-right: 40px"><h2 id="dlg-title" style="flex: 1; min-width: 0; margin: 0"><input data-f="eName" value="'+esc(e.name)+'" aria-label="客人名字" autocomplete="off" style="display: block; width: 100%; box-sizing: border-box; height: 40px; border: 0; border-bottom: 1.5px solid transparent; border-radius: 0; background: transparent; '+F.hand+'; font-size: 24px; font-weight: 700; color: #4A382E; padding: 0; outline: none"></h2>'+partBtns(e,'e')+'</div>'+
    '<div style="display: flex; align-items: center; gap: 4px; margin-top: 6px; flex-wrap: wrap"><span style="display: inline-flex; background: #F1EBE0; border-radius: 99px; padding: 2px">'+seg('0','舊客',!e.isNew,['#E8E6D3','#524F2E'])+seg('1','新客',e.isNew,['#F6DED1','#743622'])+'</span>'+
    '<span style="margin-left: auto; display: flex; align-items: center; gap: 8px"><span style="font-size: 13px; color: '+(e.isNew?'#95492F':'#524F2E')+'">已收訂金</span>'+sw('ePaid','',e.paid,'已收訂金',e.isNew?'rose':'sage')+'</span>'+'</div></div>';
  var body='<div style="display: flex; align-items: center; gap: 8px">'+label('候選時段'+(e.cands.length||(e.days||[]).length?'<span style="letter-spacing: 0; margin-left: 8px; font-family: inherit; font-weight: 400; color: #85705F">點一下＝客人可以，再點一下＝敲定</span>':''))+'<button type="button" data-act="eAddOpen" aria-label="加時段或改時間" aria-expanded="'+!!e.addOpen+'" style="margin-left: auto; width: 30px; height: 30px; border-radius: 50%; border: 1.5px '+(e.addOpen?'solid #A0623F; background: #A0623F; color: #FFFCF7':'dashed #CDB49B; background: transparent; color: #735F50')+'; display: flex; align-items: center; justify-content: center; flex: none">'+I.plus+'</button></div>'+(cands||'<div style="font-size: 13px; color: #85705F; padding: 6px 0">還沒有時段，按右上 ＋ 加一個</div>')+addRow+sep+
    '<div style="display: flex; gap: 6px" role="group" aria-label="狀態">'+stBtns+'</div>'+sep+
    typeChips(e,'e')+sep+
    '<textarea data-f="eNote" rows="2" placeholder="備註" aria-label="備註" style="display: block; width: 100%; box-sizing: border-box; border: 1px solid #E6D6C3; border-radius: 10px; background: #FFFCF7; '+F.hand+'; font-size: 16px; line-height: 1.5; color: #4A382E; padding: 6px 10px; outline: none; resize: vertical">'+esc(e.note)+'</textarea>'+
    '<div style="display: flex; gap: 8px; flex-wrap: wrap; align-items: center; margin-top: 12px">'+(e.a?lightBtn('eCopy','',I.copy+'複製確認訊息','height: 32px; font-size: 13px; padding: 0 10px'):'')+lightBtn('eDelete','','刪除','height: 32px; font-size: 13px; padding: 0 10px; color: #A8432F; border-color: #EBC2AE; margin-left: auto')+'</div>'+
    (orig&&orig.msg?'<details style="margin-top: 10px"><summary style="font-size: 13px; color: #735F50">原本的 LINE 訊息</summary><div style="white-space: pre-wrap; font-size: 14px; color: #5F4B3D; background: #F9EDDE; border-radius: 6px; padding: 8px 10px; margin-top: 6px">'+esc(orig.msg)+'</div></details>':'');
  return head+'<div class="dlg-body" style="padding-top: 6px">'+body+'</div><div class="dlg-actions">'+dlgBtn('closeModal','取消')+dlgBtn('eSave','儲存',true)+'</div>';
}

// ---- 匯出月曆圖 ----
var bgImg=null;
function loadBg(){var u=null;try{u=localStorage.getItem(BGKEY);}catch(e){}if(!u){bgImg=null;return;}var im=new Image();im.onload=function(){bgImg=im;if(modalState&&modalState.kind==='export')drawExport();};im.src=u;}
loadBg();
var EXP_THEMES={
  beige:{name:'經典',bg:'#CEC6BD',bg2:'#E2DCD4',card:'rgba(241,238,234,.78)',frame:'rgba(255,255,255,.95)',title:'#6A5F59',sub:'#6A5F59',note:'#B4543B',line:'#9A5B4B',date:'#C0644C',time:'#4B3C36',side:['rgba(110,102,96,.55)','rgba(150,142,136,.25)'],foot:'#3E7DC1'},
  milk:{name:'奶茶',look:'milk',pal:['#DDB996','#D3A17C','#F4E8D8','#8A8259','#7A744B'],cell:['#EFEBD9','#F6E0D3','#FBF5EC','#F8EEE1'],bg:'#EBD9C3',title:'#5A3E2E',sub:'#A0623F',note:'#A0623F',line:'#EADBC8',date:'#B06B48',time:'#4A382E',full:'#B5492F',off:'#7A744B',foot:'#7D5A44',wm:'rgba(160,98,63,.2)'},
  flora:{name:'花草',look:'flora',bg:'#F5EEE2',title:'#5B5A3A',sub:'#8A8259',note:'#B0603F',line:'#DDD3BC',date:'#8A8259',time:'#4A4335',full:'#B5492F',off:'#6F7A4E',foot:'#6E6A48',wm:'rgba(122,116,75,.2)'},
  month:{name:'英文月份',look:'month',bg:'#FBF8F3',title:'#3E332C',sub:'#8B7768',note:'#A8553A',line:'#D8CBBD',date:'#9A8474',time:'#3E332C',full:'#A8432F',off:'#7E8A6A',foot:'#7B695C',wm:'rgba(90,70,56,.15)'}
};
var EXP_LIST=['beige','milk','flora','month'],EN_MONTHS=['JANUARY','FEBRUARY','MARCH','APRIL','MAY','JUNE','JULY','AUGUST','SEPTEMBER','OCTOBER','NOVEMBER','DECEMBER'];
function expOpt(){if(!S.exp)S.exp={theme:'beige',note:'#不定期休假，請提前預約',foot:'固定休：週日晚上時段',spill:true,wm:false};return S.exp;}
function spillN(){var o=expOpt(),Y=ym(),first=new Date(Y.y,Y.m-1,1).getDay(),days=new Date(Y.y,Y.m,0).getDate(),max=6-((first+days-1)%7);if(o.spillN==null)return o.spill===false?0:max;return Math.min(o.spillN,max);}
// 同一款樣式的其他色系：版面不變，只換顏色。src 是圓點用的兩個代表色
// c＝直接指定顏色；r＝依色相換色 [從,到,換成的色相,鮮豔度倍數]，明暗會保持一樣，字才不會變得看不清楚；keep＝不換的顏色
var TONES={
beige:{src:['#CEC6BD','#9A5B4B'],keep:['#3E7DC1','#D0393B'],l:[{k:'',name:'米灰'},
  {k:'pink',name:'粉紅',dot:['#DDBFC2','#B5485A'],c:{bg:'#C79FA4',bg2:'#DDBFC2',card:'rgba(226,200,202,.62)',frame:'rgba(255,255,255,.9)',title:'#B55F5D',sub:'#C26F6A',note:'#B5485A',line:'#8E5A5E',date:'#B8676A',time:'#7B5A5D',side:['rgba(150,104,110,.6)','rgba(190,150,155,.25)'],foot:'#FFFFFF'}},
  {k:'sage',name:'抹茶',r:[[0,360,92,1.15]]},{k:'blue',name:'霧藍',r:[[0,360,208,1.25]]}]},
milk:{src:['#EBD9C3','#D3A17C'],l:[{k:'',name:'奶茶'},
  {k:'rose',name:'玫瑰',c:{bg:'#F0DAD5',pal:['#E3B5AE','#CF9088','#FAEDE9','#A58A78','#8C7262'],cell:['#EFEBDD','#F7D9D6','#FCF5F3','#FAECE9'],title:'#6A3F3C',sub:'#AC5C56',note:'#AC5C56',line:'#F0D9D4',date:'#B5655E',time:'#54393A',full:'#A93F44',off:'#7E7A5A',foot:'#84585A',wm:'rgba(172,92,86,.2)'},n:{sub:[268,'#AC5C56'],mk:'rgba(227,160,152,.5)',leaf:'#C07F77'}},
  {k:'sage',name:'抹茶',c:{bg:'#DEE2CF',pal:['#BFC9A5','#98A87C','#F0F2E4','#7E8A5C','#6B764C'],cell:['#E3E8EA','#F5E3D2','#F8F9F2','#EFF2E4'],title:'#414A30',sub:'#66743F',note:'#66743F',line:'#DDE2CD',date:'#728050',time:'#3D4433',full:'#B5592F',off:'#5F7480',foot:'#5D6848',wm:'rgba(102,116,63,.2)'},n:{sub:[268,'#66743F'],mk:'rgba(178,194,140,.55)',leaf:'#7E8A5C'}},
  {k:'blue',name:'霧藍',c:{bg:'#DCE3E7',pal:['#B9C8D1','#8FA5B2','#F0F4F6','#8A9A94','#72837D'],cell:['#ECEBDD','#F5E1D8','#F7FAFB','#EDF2F5'],title:'#36454F',sub:'#55707F',note:'#55707F',line:'#D9E2E7',date:'#5F7B8B',time:'#35424A',full:'#B0523F',off:'#74793F',foot:'#536874',wm:'rgba(85,112,127,.2)'},n:{sub:[268,'#55707F'],mk:'rgba(160,188,204,.55)',leaf:'#7F96A3'}}]},
flora:{src:['#E8E3CC','#E3AE93'],keep:['#B5492F'],l:[{k:'',name:'花草'},{k:'rose',name:'玫瑰',r:[[0,35,345,1]]},{k:'blue',name:'霧藍',r:[[0,35,214,.85],[35,110,165,.6]]},{k:'lilac',name:'薰衣草',r:[[0,35,272,.75],[35,110,85,.7]]}]},
month:{src:['#FBF8F3','#A8553A'],keep:['#A8432F'],l:[{k:'',name:'暖棕'},{k:'rose',name:'玫瑰',r:[[0,60,346,1.1]]},{k:'sage',name:'抹茶',r:[[0,60,95,.9]]},{k:'blue',name:'霧藍',r:[[0,60,210,1]]}]},
tape:{src:['#EDE7D8','#9ECDC2'],l:[{k:'',name:'薄荷'},{k:'rose',name:'玫瑰',r:[[130,200,345,1.3],[330,360,32,1],[0,20,345,1]]},{k:'blue',name:'霧藍',r:[[130,200,212,1.2],[30,75,215,.6]]},{k:'lilac',name:'薰衣草',r:[[130,200,265,1.1],[30,75,265,.5]]}]},
plum:{src:['#EBD3C8','#C6D3B7'],l:[{k:'',name:'粉彩'},{k:'berry',name:'莓果',r:[[0,34,345,1],[34,60,18,1],[60,130,318,1],[190,260,275,1.2]]},{k:'sea',name:'海鹽',r:[[0,34,208,1],[34,60,175,.6],[60,130,190,1],[190,260,235,1.3]]},{k:'sage',name:'抹茶',r:[[0,34,75,.8],[190,260,140,.8]]}]},
light:{src:['#CFC8C0','#8A5A48'],l:[{k:'',name:'灰棕'},{k:'rose',name:'玫瑰',r:[[0,60,350,1.4]]},{k:'sage',name:'抹茶',r:[[0,60,95,1.1]]},{k:'blue',name:'霧藍',r:[[0,60,210,1.3]]}]},
branch:{src:['#F2EDE5','#C9B89F'],l:[{k:'',name:'晨光'},{k:'rose',name:'玫瑰',r:[[0,75,348,1]]},{k:'sage',name:'抹茶',r:[[0,75,95,.8]]},{k:'blue',name:'霧藍',r:[[0,75,210,.95]]}]},
arch:{src:['#D3D8CB','#9DAA90'],l:[{k:'',name:'抹茶'},{k:'rose',name:'玫瑰',r:[[50,150,350,1.6]]},{k:'milk',name:'奶茶',r:[[50,150,28,1.8]]},{k:'blue',name:'霧藍',r:[[50,150,208,1.5]]}]},
daisy:{src:['#CEDAC5','#ECA552'],l:[{k:'',name:'抹茶'},{k:'rose',name:'玫瑰',r:[[60,160,346,1.4]]},{k:'milk',name:'奶茶',r:[[60,160,32,1.5]]},{k:'blue',name:'霧藍',r:[[60,160,208,1.4]]}]},
star:{src:['#FCF6EF','#F2A97F'],l:[{k:'',name:'蜜桃'},{k:'rose',name:'玫瑰',r:[[0,60,345,.95]]},{k:'sage',name:'抹茶',r:[[0,60,90,.6]]},{k:'blue',name:'霧藍',r:[[0,60,212,.8]]}]}
};
function lum(r,g,b){return .2126*Math.pow(r/255,2.2)+.7152*Math.pow(g/255,2.2)+.0722*Math.pow(b/255,2.2);}
function hsl(h,s,l){var a=s*Math.min(l,1-l),f=function(n){var k=(n+h/30)%12;return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1))));};return [f(0),f(8),f(4)];}
// 換一個顏色：找到同樣明暗的新色相
function recolor(v,t,keep){
  if(typeof v!=='string'||keep&&keep.indexOf(v)>-1)return v;
  var m=v.match(/^#([0-9a-f]{6})$/i),p;if(m)p=[parseInt(m[1].slice(0,2),16),parseInt(m[1].slice(2,4),16),parseInt(m[1].slice(4),16),1];
  else{m=v.match(/^rgba\(([^)]+)\)$/);if(!m)return v;p=m[1].split(',').map(Number);}
  var r=p[0]/255,g=p[1]/255,b=p[2]/255,x=Math.max(r,g,b),n=Math.min(r,g,b),d=x-n;if(d<.004)return v;
  var l=(x+n)/2,s=d/(1-Math.abs(2*l-1)),h=60*(x===r?((g-b)/d+6)%6:x===g?(b-r)/d+2:(r-g)/d+4);
  for(var i=0;i<t.r.length;i++){var q=t.r[i];if(h>=q[0]&&h<=q[1]){
    var ns=Math.min(1,s*q[3]),L=lum(p[0],p[1],p[2]),a=0,z=1,c;for(var j=0;j<14;j++){var mid=(a+z)/2;c=hsl(q[2],ns,mid);if(lum(c[0],c[1],c[2])<L)a=mid;else z=mid;}
    return 'rgba('+c.join(',')+','+p[3]+')';
  }}
  return v;
}
// 畫的時候把畫布的顏色設定接過來換色，畫完還原；自己上傳的背景圖不受影響
function withTone(g,key,t,fn){
  if(!t||!t.r){fn();return;}
  var P=CanvasRenderingContext2D.prototype,keep=TONES[key].keep,memo=t.memo||(t.memo={}),mp=function(v){return typeof v!=='string'?v:memo[v]||(memo[v]=recolor(v,t,keep));},ks=['fillStyle','strokeStyle','shadowColor'];
  ks.forEach(function(k){var d=Object.getOwnPropertyDescriptor(P,k);Object.defineProperty(g,k,{configurable:true,get:function(){return d.get.call(g);},set:function(v){d.set.call(g,mp(v));}});});
  g.createLinearGradient=function(){var q=P.createLinearGradient.apply(g,arguments),add=q.addColorStop;q.addColorStop=function(o,c){add.call(q,o,mp(c));};return q;};
  try{fn();}finally{ks.forEach(function(k){delete g[k];});delete g.createLinearGradient;}
}
function toneDots(key,t){if(t.dot)return t.dot;var c=t.c;if(c)return [c.bg,c.pal[1]];return TONES[key].src.map(function(v){return t.r?recolor(v,t):v;});}
// 粉紅以前是單獨一款，現在是「經典」的一種色系
function themeFix(){[S.exp,S.notice].forEach(function(o){if(o&&o.theme==='pink'){o.theme='beige';o.tone=Object.assign({},o.tone,{beige:'pink'});}});}
themeFix();
function toneOf(key,o){var l=TONES[key]&&TONES[key].l,k=o.tone&&o.tone[key];if(!l||!k)return null;for(var i=0;i<l.length;i++)if(l[i].k===k)return l[i];return null;}
function themeOf(key,o){var t=toneOf(key,o);return t&&t.c?Object.assign({},EXP_THEMES[key],t.c):EXP_THEMES[key];}
function toneRow(act,key,o){
  var l=TONES[key]&&TONES[key].l;if(!l)return '';var cur=toneOf(key,o),ck=cur?cur.k:'';
  return label('色系','margin: 12px 0 6px')+'<div role="group" aria-label="色系" style="display: flex; gap: 14px">'+l.map(function(x){var on=x.k===ck,dt=toneDots(key,x);return '<button type="button" data-act="'+act+'" data-id="'+key+'" data-v="'+x.k+'" aria-pressed="'+on+'" style="border: 0; background: none; padding: 0; font-size: 12px; color: '+(on?'#4A382E; font-weight: 700':'#735F50')+'"><span aria-hidden="true" style="display: block; width: 36px; height: 36px; margin: 0 auto 3px; border-radius: 50%; border: 2.5px solid '+(on?'#A0623F':'#FFFCF7')+'; box-shadow: 0 0 0 1px #E2CDB5; background: linear-gradient(135deg, '+dt[0]+' 50%, '+dt[1]+' 50%)"></span>'+x.name+'</button>';}).join('')+'</div>';
}
function setTone(o,el){o.tone=Object.assign({},o.tone);o.tone[el.dataset.id]=el.dataset.v;save();return 'modal';}
function themeBtn(act,v,cur){var on=cur===v;return '<button type="button" data-act="'+act+'" data-v="'+v+'" aria-pressed="'+on+'" style="flex: none; width: 74px; padding: 0; border: 0; background: none; font-size: 12px; color: '+(on?'#4A382E; font-weight: 700':'#735F50')+'"><canvas data-thumb="'+v+'" width="186" height="263" aria-hidden="true" style="display: block; width: 100%; height: auto; box-sizing: border-box; border-radius: 9px; border: '+(on?'2.5px solid #A0623F':'1px solid #E2CDB5')+'; margin-bottom: 4px"></canvas>'+EXP_THEMES[v].name+'</button>';}
// 微調時段：平常收起來。只列還空著、開放的時段；約走的客人在那天的視窗微調
function twDays(){
  var td=ymdOf(new Date()),a=[];
  expCells().forEach(function(c){if(c.d<td||S.off[c.d])return;var l=SLOTS.filter(function(s){return slotOpen(c.d,s)&&!occupant(c.d,s);});if(l.length)a.push({d:c.d,l:l});});return a;
}
function twPanel(){
  var days=twDays(),adj=[],w=ui.tw,open=!!(w&&w.open);
  days.forEach(function(x){x.l.forEach(function(s){if(slotTime(x.d,s)!==s)adj.push({d:x.d,s:s});});});
  var h='<div class="twbox"><button type="button" data-act="twOpen" aria-expanded="'+open+'" class="twhead"><span>微調時段</span><em>'+(adj.length?'已調 '+adj.length+' 個':'例如 17:30 改 18:00')+'</em><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#A0623F" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg></button>';
  if(!open)return h+'</div>';
  if(!days.length)return h+'<p>這個月沒有空著的時段可以調。</p></div>';
  var cur=days.filter(function(x){return x.d===w.d;})[0]||days[0];if(cur.d!==w.d||cur.l.indexOf(w.s)<0){w.d=cur.d;w.s=cur.l[0];w.t=null;}
  h+='<div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-top: 10px">'+ddHtml('twDay',cur.d,days.map(function(x){return [x.d,fmtD(x.d,true)];}),'哪一天','width: 126px')+
    cur.l.map(function(s){var on=s===w.s;return '<button type="button" data-act="twSlot" data-v="'+s+'" aria-pressed="'+on+'" style="height: 36px; padding: 0 9px; border-radius: 11px; border: 1.5px '+(on?'solid #A0623F; background: #E6BB90; color: #4A382E; font-weight: 700':'dashed #D9C0A6; background: transparent; color: #735F50')+'; '+F.sora+'; font-size: 14px">'+slotTime(cur.d,s)+'</button>';}).join('')+'</div>'+
    '<div style="display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: 10px"><span style="font-size: 14px">改成</span>'+wheel('tw',w.d+' '+w.s,w.t||slotTime(w.d,w.s))+darkBtn('twSave','','套用')+'</div>'+
    adj.map(function(x){return '<div class="row" style="min-height: 38px"><span style="font-size: 14px"><b>'+fmtD(x.d,true)+'</b> <s style="color: #AB9481">'+x.s+'</s> → <b>'+slotTime(x.d,x.s)+'</b></span><span style="margin-left: auto">'+linkBtn('twBack',x.d+' '+x.s,'改回 '+x.s)+'</span></div>';}).join('')+
    '<p>圖和小幫手的月曆會一起改，不影響已經約好的客人。</p>';
  return h+'</div>';
}
function exportDialog(){
  var o=expOpt(),cur=EXP_THEMES[o.theme]?o.theme:'beige',seg=function(v){return themeBtn('expTheme',v,cur);};
  var inp='width: 100%; box-sizing: border-box; height: 40px; border: 1.5px dashed #CDB49B; border-radius: 10px; background: #FFFCF7; padding: 0 10px; font-size: 16px; color: #4A382E; margin-top: 6px; '+F.hand;
  return dlgShell('匯出月曆','照芳芳的預約表格式。第一次公告選「照常顯示」；20 號更新時選「不顯示」或「劃掉」，再標上更新日期。',
    '<div style="border: 1.5px solid #A0623F; border-radius: 10px; overflow: hidden; background: #F1EBE0"><canvas id="exp-canvas" width="1240" height="1754" style="display: block; width: 100%; height: auto"></canvas></div>'+twPanel()+
    label('樣式','margin: 14px 0 6px')+'<div role="group" aria-label="樣式" class="scroll-x" data-gal style="display: flex; gap: 8px; overflow-x: auto; margin: 0 -20px; padding: 0 20px 4px">'+EXP_LIST.map(seg).join('')+'</div>'+toneRow('expTone',cur,o)+
    '<label style="display: block; margin-top: 12px">'+label('上方提醒（紅字）')+'<input data-f="expNote" value="'+esc(o.note)+'" autocomplete="off" style="'+inp+'"></label>'+
    '<label style="display: block; margin-top: 12px">'+label('最下面的備註')+'<input data-f="expFoot" value="'+esc(o.foot)+'" autocomplete="off" style="'+inp+'"></label>'+
    (cur==='beige'?'':'<label style="display: block; margin-top: 12px">'+label('月曆下方說明（一行一條，最多 5 條）')+'<textarea data-f="expLines" rows="3" placeholder="例如：時段可前後微調半小時" style="'+inp.replace('height: 40px','height: 88px').replace('padding: 0 10px','padding: 8px 10px')+'; line-height: 1.5; resize: vertical">'+esc(o.lines||'')+'</textarea></label>')+
    (function(){var Y=ym(),first=new Date(Y.y,Y.m-1,1).getDay(),days=new Date(Y.y,Y.m,0).getDate(),last=(first+days-1)%7,max=6-last,nm=(Y.m%12)+1,cur=spillN(),opts=[[0,'不帶入']];for(var i=1;i<=max;i++)opts.push([i,'帶到 '+nm+'/'+i]);
      return max>0?'<div class="row" style="margin-top: 6px"><span style="font-size: 14px">最後一週帶入下個月</span>'+ddHtml('expSpill',cur,opts,'最後一週帶入下個月','margin-left: auto; width: 112px')+'</div>':'';})()+
    '<div style="margin-top: 12px">'+label('已約走的時段')+'<div role="group" aria-label="已約走的時段" style="display: flex; gap: 8px; margin-top: 6px">'+[['hide','不顯示'],['strike','劃掉'],['show','照常顯示']].map(function(x){var on=bookedMode(o)===x[0];return '<button type="button" data-act="expBooked" data-v="'+x[0]+'" aria-pressed="'+on+'" style="flex: 1; height: 36px; border-radius: 11px; border: 1.5px '+(on?'solid #A0623F; background: #A0623F; color: #FFFCF7; font-weight: 700':'dashed #D9C0A6; background: transparent; color: #735F50')+'; font-size: 14px">'+x[1]+'</button>';}).join('')+'</div></div>'+
    '<div class="row"><span style="font-size: 14px">標上「更新於 今天日期」</span><span style="margin-left: auto">'+sw('expUpd','',!!o.upd,'標上更新日期','rose')+'</span></div>'+
    '<div class="row"><span style="font-size: 14px">加上「尚未開放」浮水印</span><span style="margin-left: auto">'+sw('expWm','',o.wm,'尚未開放浮水印','rose')+'</span></div>'+
    '<div style="display: flex; gap: 8px; flex-wrap: wrap; margin-top: 12px"><label style="display: inline-flex"><span class="file-btn">'+I.image+' 上傳背景圖</span><input type="file" accept="image/*" data-f="bgFile" style="position: absolute; opacity: 0; width: 1px; height: 1px"></label>'+(bgImg||imgLocal('bg')?lightBtn('bgClear','','不用背景','height: 36px; font-size: 13px'):'')+'</div>'+galleryHtml('bg')+
    '<p style="font-size: 12px; color: #85705F; margin: 10px 0 0">按「存圖片」會打開分享選單，選「儲存影像」就會存到相簿。</p>',
    dlgBtn('closeModal','取消')+dlgBtn('expSave','存圖片',true));
}
function roundRect(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
// 模板用的字體比較多，打開匯出或須知時才載入
var TPL_CSS='https://fonts.googleapis.com/css2?family=Italiana&family=LXGW+WenKai+TC:wght@700&family=Noto+Serif+TC:wght@500..700&family=DM+Serif+Display&family=Lora:ital,wght@1,500&display=swap',tplCss=null;
function tplFonts(){
  if(!tplCss)tplCss=new Promise(function(done){var l=document.createElement('link');l.rel='stylesheet';l.href=TPL_CSS;l.onload=function(){done();};l.onerror=function(){tplCss=null;l.remove();done();};document.head.appendChild(l);});
  return tplCss;
}
function exportFontsReady(){
  if(!document.fonts||!document.fonts.load)return Promise.resolve();
  var o=expOpt(),en=EN_MONTHS.join('')+EN_MONTHS.map(function(m,i){return EN_CAP(i+1);}).join('')+'FANG NAILS STUDIO Fang Nails 0123456789:/',zh=en+'日一二三四五六月預約表時段休假額滿更新於｜・–×　'+(o.note||'')+(o.foot||'')+(o.lines||'')+(modalState&&modalState.kind==='notice'?noticeOpt().title+noticeOpt().items+noticeOpt().foot:'');
  var no=noticeOpt(),nt=modalState&&modalState.kind==='notice'?no.title+String(no.foot).split('\n')[0]:'';
  var load=tplFonts().then(function(){return Promise.all([['400 99px Italiana',en],["700 99px 'LXGW WenKai TC'",'0123456789月預約表休滿'+nt],["400 99px 'Fang Hand'",zh],["500 99px 'Noto Serif TC'",zh],["700 99px 'Noto Serif TC'",'0123456789月休滿'+nt],["400 99px 'DM Serif Display'",en],['italic 500 99px Lora',en],["500 99px 'Chiron GoRound TC'",zh],["700 99px 'Chiron GoRound TC'",'0123456789月休滿日一二三四五六'+nt]].map(function(f){return document.fonts.load(f[0],f[1]).catch(function(){});}));});
  // 網路慢也不卡住；字體晚到時再補畫
  var late=false;load.then(function(){tplReady=!!tplCss;if(!late||!modalState)return;if(modalState.kind==='export')drawExportNow();if(modalState.kind==='notice')drawNoticeNow();});
  return Promise.race([load,new Promise(function(r){setTimeout(function(){late=true;r();},2500);})]);
}
// 第一次打開字體還在下載：先用手邊的字畫，免得整片空白，字體到了再畫一次
var tplReady=false;
function drawExport(){if(!tplReady)drawExportNow();exportFontsReady().then(drawExportNow);}
function drawExportNow(){
  var cv=document.getElementById('exp-canvas');if(!cv||!cv.getContext)return;
  paintExport(cv,expOpt().theme);
  document.querySelectorAll('#dialog canvas[data-thumb]').forEach(function(c){paintExport(c,c.dataset.thumb);});
}
function paintExport(cv,theme){
  var g=cv.getContext('2d');if(!g)return;
  var T=themeOf(theme,expOpt())||EXP_THEMES.beige;
  g.save();g.scale(cv.width/1240,cv.height/1754);
  withTone(g,theme,toneOf(theme,expOpt()),function(){if(T.tpl)drawTpl(g,T);else if(T.look)drawLook(g,T);else drawClassic(g,T);});
  g.restore();
}
// 這個月要畫的日子（含最後一週帶入的下個月）
function expCells(){
  var Y=ym(),days=new Date(Y.y,Y.m,0).getDate(),cells=[],nSp=spillN();
  for(var dd=1;dd<=days;dd++)cells.push({d:Y.y+'-'+pad(Y.m)+'-'+pad(dd),lab:String(dd)});
  for(var e=1;e<=nSp;e++){var nd=new Date(Y.y,Y.m,e);cells.push({d:nd.getFullYear()+'-'+pad(nd.getMonth()+1)+'-'+pad(e),lab:(nd.getMonth()+1)+'/'+e,next:true});}
  return cells;
}
// 那天要寫什麼：休、滿，或還開放的時段
function expDay(d,o){
  if(S.off[d])return {off:true};
  var open=SLOTS.filter(function(s){return slotOpen(d,s);});
  if(bookedMode(o)!=='strike'&&open.length&&open.every(function(s){return occupant(d,s);}))return {full:true};
  var m=bookedMode(o);
  return {slots:SLOTS.map(function(s){return slotOpen(d,s)&&(m!=='hide'||!occupant(d,s))?slotTime(d,s):'';}),booked:SLOTS.map(function(s){return m==='strike'&&!!occupant(d,s);})};
}
// 已約的時段：hide 不顯示、strike 劃掉、show 照常顯示
function bookedMode(o){return o.booked||(o.hide===false?'show':'hide');}
// ---- 新樣式：奶茶、花草、英文月份 ----
function fitText(g,text,x,y,maxW,weight,size,fam){g.font=weight+' '+size+'px '+fam;var w=g.measureText(text).width;if(w>maxW){size=size*maxW/w;g.font=weight+' '+size+'px '+fam;w=maxW;}g.fillText(text,x,y);return w;}
function leaf(g,x,y,ang,len,wid){g.save();g.translate(x,y);g.rotate(ang);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(len*.45,-wid,len,0);g.quadraticCurveTo(len*.45,wid,0,0);g.fill();g.restore();}
function sprig(g,x,y,rot,sc,leafCol,stemCol,berry){
  g.save();g.translate(x,y);g.rotate(rot);g.scale(sc,sc);
  g.strokeStyle=stemCol;g.lineWidth=4;g.lineCap='round';g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(34,-170,-6,-350);g.stroke();
  for(var i=1;i<=7;i++){
    var t=i/7.6,u=1-t,px=2*u*t*34+t*t*-6,py=2*u*t*-170+t*t*-350,L=92-i*6;
    g.fillStyle=leafCol;leaf(g,px,py,-.55,L,L*.3);leaf(g,px,py+12,Math.PI+.55,L,L*.3);
    if(berry&&i%3===0){g.strokeStyle=stemCol;g.lineWidth=3;g.beginPath();g.moveTo(px,py);g.lineTo(px+46,py-62);g.stroke();g.fillStyle=berry;g.beginPath();g.arc(px+48,py-68,12,0,7);g.fill();}
  }
  g.fillStyle=leafCol;leaf(g,-6,-346,-Math.PI/2-.1,60,17);g.restore();
}
function blossom(g,x,y,r,col,mid){g.fillStyle=col;for(var i=0;i<5;i++){var a=i*Math.PI*2/5-.3;g.beginPath();g.arc(x+Math.cos(a)*r*.62,y+Math.sin(a)*r*.62,r*.5,0,7);g.fill();}g.fillStyle=mid;g.beginPath();g.arc(x,y,r*.32,0,7);g.fill();}
function paintLook(g,T){
    var W=1240,H=1754,look=T.look,ell=function(x,y,a,b,r,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,r,0,7);g.fill();};
    g.fillStyle=T.bg;g.fillRect(0,0,W,H);
    if(look==='milk'){var P=T.pal;ell(1130,120,430,330,.4,P[0]);ell(60,1650,430,300,.5,P[1]);ell(1190,1560,260,330,-.2,P[2]);sprig(g,1150,330,.3,.72,P[3],P[4]);}
    if(look==='flora'){ell(120,150,380,270,-.4,'#E8E3CC');ell(1160,1640,400,280,-.4,'#EFD9C6');
      sprig(g,40,420,.32,1,'#9AA07A','#7F845C','#C98058');sprig(g,170,150,1.35,.42,'#B9B88F','#8F9068');
      sprig(g,1205,400,-.36,.95,'#A9A67C','#7F845C','#C98058');sprig(g,1075,150,-1.35,.42,'#C2BF98','#8F9068');
      sprig(g,1215,1740,-.75,.62,'#9AA07A','#7F845C');sprig(g,25,1740,.75,.62,'#A9A67C','#7F845C');
      blossom(g,120,120,44,'#E3AE93','#A0623F');blossom(g,1130,112,38,'#EBC7AE','#A0623F');blossom(g,60,205,26,'#F0D5BF','#B06B48');}
}
function drawLook(g,T){
  var o=expOpt(),Y=ym(),W=1240,H=1754,SANS=SYS,DISP='Italiana, "Didot", "Times New Roman", serif',HAND="'LXGW WenKai TC', "+SYS,look=T.look,EN=EN_MONTHS[Y.m-1];
  g.save();g.clearRect(0,0,W,H);g.textBaseline='alphabetic';
  if(bgImg){var sc=Math.max(W/bgImg.width,H/bgImg.height),iw=bgImg.width*sc,ih=bgImg.height*sc;g.drawImage(bgImg,(W-iw)/2,(H-ih)/2,iw,ih);}
  else{
    paintLook(g,T);
  }
  // 字後面墊一層淡色，換成自己的背景也看得清楚
  if(bgImg){g.fillStyle='rgba(255,252,247,'+(look==='month'?.9:.78)+')';roundRect(g,40,40,W-80,H-80,36);g.fill();}
  // 標題
  var gridTop,px=70,pw=W-140;
  if(look==='milk'){
    g.textAlign='left';g.fillStyle=T.title;g.font='300 200px '+SANS;g.fillText(String(Y.m),78,246);var nw=g.measureText(String(Y.m)).width;
    g.font='700 66px '+HAND;g.fillText('月預約表',96+nw,240);
    g.fillStyle=T.sub;g.font='400 58px '+DISP;g.fillText(EN+' '+Y.y,100+nw,150);
    if(o.note){g.font='600 36px '+SANS;var mw=Math.min(g.measureText(o.note).width,1000)+56;g.fillStyle=T.note;roundRect(g,78,290,mw,64,32);g.fill();g.fillStyle='#FFFAF2';fitText(g,o.note,106,335,1000,'600',36,SANS);}
    gridTop=o.note?392:316;
  }else if(look==='flora'){
    g.textAlign='center';g.fillStyle=T.sub;g.font='400 46px '+DISP;g.fillText(EN+'  '+Y.y,W/2,112);
    g.fillStyle=T.title;g.font='700 112px '+HAND;g.fillText(Y.m+'月預約表',W/2,242);
    if(o.note){g.fillStyle=T.note;fitText(g,o.note,W/2,320,820,'600',37,SANS);}
    gridTop=o.note?372:312;
  }else{
    g.textAlign='center';g.fillStyle=T.title;fitText(g,EN,W/2,232,900,'400',176,DISP);
    g.fillStyle=T.sub;g.font='400 40px '+DISP;g.fillText('FANG NAILS STUDIO  ·  '+Y.y,W/2,300);
    if(o.note){g.fillStyle=T.note;fitText(g,o.note,W/2,366,960,'600',36,SANS);}
    gridTop=o.note?402:344;
  }
  // 表格：這個月有幾週就畫幾列
  var cells=expCells(),first=new Date(Y.y,Y.m-1,1).getDay(),rows=Math.ceil((first+cells.length)/7),lines=expLines(o),end=1652-(lines.length?lines.length*40+14:0),head=66,pad_=look==='month'?0:18;
  if(look==='milk'){g.save();g.shadowColor='rgba(110,70,40,.18)';g.shadowBlur=34;g.shadowOffsetY=12;g.fillStyle='rgba(255,252,247,.94)';roundRect(g,px-10,gridTop,pw+20,end-gridTop,44);g.fill();g.restore();}
  if(look==='flora'){g.fillStyle='rgba(255,253,248,.92)';roundRect(g,px-10,gridTop,pw+20,end-gridTop,30);g.fill();g.strokeStyle='#A9A67C';g.lineWidth=2.5;roundRect(g,px+2,gridTop+12,pw-4,end-gridTop-24,22);g.stroke();}
  var gx=px+pad_,cw=(pw-pad_*2)/7,top=gridTop+head+pad_*.8,rh=(end-pad_-top)/rows,grow=Math.max(rh-190,-60),tf=rh<176?28:33;
  g.textAlign='center';
  WD.forEach(function(w,i){var x=gx+cw*i+cw/2,y=gridTop+pad_*.8+45;g.fillStyle=i===0?T.note:T.sub;g.font='600 31px '+SANS;g.fillText(w,x,y);});
  if(look==='month'){g.strokeStyle=T.title;g.lineWidth=2.5;g.beginPath();g.moveTo(px,top);g.lineTo(px+pw,top);g.stroke();}
  if(look!=='milk'){g.strokeStyle=T.line;g.lineWidth=2;for(var r=look==='month'?1:0;r<rows;r++){g.beginPath();g.moveTo(gx,top+r*rh);g.lineTo(gx+cw*7,top+r*rh);g.stroke();}
    if(look==='flora')for(var c=1;c<7;c++){g.beginPath();g.moveTo(gx+c*cw,top);g.lineTo(gx+c*cw,top+rows*rh);g.stroke();}}
  cells.forEach(function(cell,i){
    var idx=first+i,x=gx+(idx%7)*cw,y=top+Math.floor(idx/7)*rh,cx=x+cw/2,day=expDay(cell.d,o);
    if(look==='milk'){g.fillStyle=T.cell[day.off?0:day.full?1:cell.next?2:3];roundRect(g,x+5,y+5,cw-10,rh-10,20);g.fill();}
    g.fillStyle=idx%7===0?T.note:T.date;
    if(look==='month'){g.textAlign='center';g.font='600 30px '+SANS;g.fillText(cell.lab,cx,y+44);}
    else{g.textAlign='left';g.font='600 28px '+SANS;g.fillText(cell.lab,x+18,y+40);}
    g.textAlign='center';
    if(day.off||day.full){g.fillStyle=day.off?T.off:T.full;g.font='700 50px '+(look==='flora'?HAND:SANS);g.fillText(day.off?'休':'滿',cx,y+rh/2+34);return;}
    g.fillStyle=T.time;g.font='400 '+tf+'px '+SANS;
    if(!day.slots.some(Boolean)){g.fillStyle=T.date;g.fillText('–',cx,y+rh/2+26);return;}
    day.slots.forEach(function(s,si){if(!s)return;var ty=y+84+grow*.35+si*(41+grow*.13);g.fillText(s,cx,ty);if(day.booked[si])strike(g,cx,ty-12,104,5,T.note);});
  });
  lines.forEach(function(t,i){g.textAlign='center';g.fillStyle=T.foot;fitText(g,'・'+t,W/2,end+42+i*40,980,'500',29,SANS);});
  // 頁尾
  g.textAlign='left';g.fillStyle=T.sub;g.font='400 36px '+DISP;
  var fx=look==='flora'?150:76,ey=1706;if(look!=='month')g.fillText('FANG NAILS STUDIO',fx,ey);
  var parts=[];if(o.foot)parts.push(o.foot);if(o.upd){var td=new Date(Date.now()+480*60000);parts.push('更新於 '+(td.getUTCMonth()+1)+'/'+td.getUTCDate());}
  if(parts.length){g.fillStyle=T.foot;g.textAlign=look==='month'?'center':'right';fitText(g,parts.join('　'),look==='month'?W/2:W-fx,ey,look==='month'?1080:W-fx*2-370,'500',30,SANS);}
  if(o.wm){
    g.save();g.fillStyle=T.wm;g.font='700 190px '+SANS;g.textAlign='center';
    [[700,640],[540,1080],[720,1500]].forEach(function(p){g.save();g.translate(p[0],p[1]);g.rotate(-.32);g.fillText('尚未開放',0,0);g.restore();});g.restore();
  }
  g.restore();
}
// ---- 模板：T.paint 畫背景、T.head 畫標題並回傳表格從哪裡開始、T.grid 是表格的樣子 ----
var ff={round:"'Chiron GoRound TC', ",hand:"'Fang Hand', ",serif:"'Noto Serif TC', ",disp:"'DM Serif Display', 'Noto Serif TC', ",lora:"Lora, 'Noto Serif TC', ",thin:"Italiana, "};
Object.keys(ff).forEach(function(k){ff[k]+=SYS;});
function poly(g,pts,c){g.fillStyle=c;g.beginPath();pts.forEach(function(p,i){if(i)g.lineTo(p[0],p[1]);else g.moveTo(p[0],p[1]);});g.closePath();g.fill();}
function dot(g,x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill();}
function rr(g,x,y,w,h,r,c){g.fillStyle=c;roundRect(g,x,y,w,h,r);g.fill();}
function seg2(g,x1,y1,x2,y2,c,w){g.strokeStyle=c;g.lineWidth=w||2;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();}
function txt(g,t,x,y,font,c,al,sp){g.font=font;g.fillStyle=c;g.textAlign=al||'center';if(sp){var a=Array.from(t),w=a.map(function(ch){return g.measureText(ch).width+sp;}),tot=w.reduce(function(p,q){return p+q;},0)-sp,cx=al==='left'?x:al==='right'?x-tot:x-tot/2;g.textAlign='left';a.forEach(function(ch,i){g.fillText(ch,cx,y);cx+=w[i];});return tot;}g.fillText(t,x,y);return g.measureText(t).width;}
// 柔焦的影子：把圖形畫在畫面外，只留下它的陰影（iPhone 不支援 canvas 的 blur）
function soft(g,blur,col,fn){var s=cvScale(g);g.save();g.shadowColor=col;g.shadowBlur=blur*s;g.shadowOffsetX=4000*s;g.translate(-4000,0);fn('#000');g.restore();}
function cvScale(g){return g.canvas.width/1240;}
function petals(g,x,y,r,col,n,rot){n=n||5;g.fillStyle=col;for(var i=0;i<n;i++){var a=i*Math.PI*2/n+(rot||0);g.beginPath();g.arc(x+Math.cos(a)*r*.55,y+Math.sin(a)*r*.55,r*.5,0,7);g.fill();}dot(g,x,y,r*.5,col);}
function petalLine(g,x,y,r,col,lw){g.save();g.strokeStyle=col;g.lineWidth=lw;g.beginPath();for(var i=0;i<=100;i++){var a=i/100*Math.PI*2,q=r*(.8+.24*Math.abs(Math.cos(a*2.5)));g[i?'lineTo':'moveTo'](x+Math.cos(a)*q,y+Math.sin(a)*q);}g.closePath();g.stroke();g.beginPath();g.arc(x,y,r*.27,0,7);g.stroke();g.restore();}
function plum(g,x,y,r,col,c2){petals(g,x,y,r,col,5,-Math.PI/2);[[0,-.24],[.24,-.05],[.15,.24],[-.15,.24],[-.24,-.05]].forEach(function(p){dot(g,x+p[0]*r,y+p[1]*r,r*.075,c2||'rgba(255,255,255,.9)');});}
function spark(g,x,y,r,col,line){g.beginPath();for(var i=0;i<4;i++){var a=i*Math.PI/2-Math.PI/2,b=a+Math.PI/2;if(!i)g.moveTo(x+Math.cos(a)*r,y+Math.sin(a)*r);g.quadraticCurveTo(x+Math.cos(a+Math.PI/4)*r*.12,y+Math.sin(a+Math.PI/4)*r*.12,x+Math.cos(b)*r,y+Math.sin(b)*r);}g.closePath();if(line){g.strokeStyle=col;g.lineWidth=line;g.stroke();}else{g.fillStyle=col;g.fill();}}
// 一枝葉子：彎的莖、左右交錯的葉片，越往尾端越小。o：bend 彎度、n 片數、L 葉長、W 葉寬、c 顏色、st 莖色、rib 葉脈、a 張開的角度、pair 對生
function frond(g,x,y,rot,len,o){
  var B=o.bend||0,at=function(t){var u=1-t;return [2*u*t*B,-len*t];},dir=function(t){return Math.atan2(-len,2*B*(1-2*t));};
  var one=function(px,py,a,L,W){
    g.save();g.translate(px,py);g.rotate(a);var s=L*.1;
    g.strokeStyle=o.st||o.c;g.lineWidth=Math.max(2,W*.09);g.beginPath();g.moveTo(0,0);g.lineTo(s+4,0);g.stroke();
    g.fillStyle=o.c;g.beginPath();g.moveTo(s,0);g.bezierCurveTo(s+L*.18,-W*.62,s+L*.62,-W*.6,s+L,0);g.bezierCurveTo(s+L*.66,W*.5,s+L*.2,W*.58,s,0);g.closePath();g.fill();
    if(o.rib){g.strokeStyle=o.rib;g.lineWidth=Math.max(1.5,W*.045);g.beginPath();g.moveTo(s,0);g.quadraticCurveTo(s+L*.5,-W*.05,s+L*.88,0);g.stroke();}
    g.restore();
  };
  g.save();g.translate(x,y);g.rotate(rot);g.lineCap='round';
  g.strokeStyle=o.st||o.c;g.lineWidth=o.sw||6;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(B,-len/2,0,-len);g.stroke();
  for(var i=0;i<o.n;i++){
    var t=.12+.84*i/o.n,p=at(t),d=dir(t),k=(.72+.4*Math.sin(Math.PI*Math.min(1,t*1.25)))*(1-.38*t),a=(o.a||.85)*(1-.3*t);
    if(o.pair||i%2)one(p[0],p[1],d-a,o.L*k,o.W*k);if(o.pair||!(i%2))one(p[0],p[1],d+a,o.L*k,o.W*k);
  }
  one(0,-len,dir(1),o.L*.62,o.W*.62);g.restore();
}
function noteLine(g,T,o,y,size,fam){if(!o.note)return 0;g.textAlign='center';g.fillStyle=T.note;fitText(g,o.note,620,y,940,'500',size||34,fam||T.sans);return 1;}
Object.assign(EXP_THEMES,{
  tape:{name:'紙膠帶',tpl:1,note:'#B4664E',time:'#5A4636',date:'#5A4636',sub:'#7B6552',full:'#EFA3A6',off:'#9ECDC2',wm:'rgba(120,95,70,.17)',sans:ff.hand,strike:'#C98C7A',
    paint:function(g){g.fillStyle='#EDE7D8';g.fillRect(0,0,1240,1754);g.save();g.translate(620,877);g.rotate(-.5);for(var i=0;i<26;i++){g.fillStyle=['rgba(214,207,170,.35)','rgba(255,253,246,.55)','rgba(222,205,178,.3)'][i%3];g.fillRect(-1200+(i*97)%340,-1150+i*92,1500+(i*131)%700,26+(i*37)%46);}g.restore();},
    panel:function(g){soft(g,34,'rgba(110,90,60,.35)',function(c){rr(g,70,96,1100,1590,6,c);});g.fillStyle='#FFFEFB';g.fillRect(70,84,1100,1590);g.save();g.translate(620,88);g.rotate(-.025);g.fillStyle='rgba(158,205,194,.88)';g.fillRect(-150,-40,300,80);g.fillStyle='rgba(255,255,255,.28)';for(var i=0;i<8;i++)g.fillRect(-150+i*40,-40,16,80);g.restore();},
    head:function(g,T,o,Y){var a='400 46px '+ff.hand;txt(g,String(Y.y),180,270,a,T.date,'left');txt(g,String(Y.m),600,292,'400 170px '+ff.hand,T.date);txt(g,EN_CAP(Y.m),1060,270,a,T.date,'right');return noteLine(g,T,o,366)?396:350;},
    grid:{x:120,w:1000,wd:'en',wdFont:'400 27px '+ff.hand,date:'400 36px '+ff.hand,al:'c'},footY:1636},
  plum:{name:'粉彩花',tpl:1,note:'#A8674C',time:'#54402F',date:'#54402F',sub:'#54402F',full:'#F3D592',off:'#C9D6B4',wm:'rgba(110,90,60,.16)',sans:ff.round,strike:'#C9A27E',shape:'plum',
    paint:function(g){g.fillStyle='#FBF7F0';g.fillRect(0,0,1240,1754);[[205,95,175,'#EBD3C8'],[15,190,130,'#DADDE8'],[930,20,100,'#F4DFA9'],[1150,150,190,'#C6D3B7'],[40,1650,165,'#DADDE8'],[300,1735,95,'#F4DFA9'],[1165,1610,180,'#EBD3C8'],[930,1745,100,'#C6D3B7']].forEach(function(p){plum(g,p[0],p[1],p[2],p[3]);});},
    head:function(g,T,o,Y){txt(g,String(Y.y),620,130,'500 46px '+ff.round,T.date,'center',20);g.font='700 150px '+ff.round;var a=g.measureText(String(Y.m)).width;g.font='700 80px '+ff.round;var b=g.measureText('月').width,x=620-(a+b+16)/2;txt(g,String(Y.m),x,280,'700 150px '+ff.round,T.date,'left');txt(g,'月',x+a+16,276,'700 80px '+ff.round,T.date,'left');seg2(g,x-56,190,x-56,262,'#8D7862',3);seg2(g,x+a+b+72,190,x+a+b+72,262,'#8D7862',3);return noteLine(g,T,o,348)?380:330;},
    grid:{x:80,w:1080,wd:'zh',wdBg:'#F3E7DD',wdFont:'700 32px '+ff.round,date:'500 38px '+ff.round,al:'c',veil:'rgba(251,247,240,.72)'}},
  light:{name:'光影',tpl:1,note:'#8A5A48',time:'#3F3731',date:'#2F2925',sub:'#4A413A',full:'#C98F7E',off:'#D3B3A6',wm:'rgba(80,65,55,.17)',sans:ff.serif,strike:'#9A7566',
    paint:function(g){var a=g.createLinearGradient(0,0,1240,1754);a.addColorStop(0,'#B9B0A7');a.addColorStop(.5,'#CFC8C0');a.addColorStop(1,'#B4ABA2');g.fillStyle=a;g.fillRect(0,0,1240,1754);
      soft(g,46,'rgba(247,241,232,.85)',function(c){poly(g,[[250,-60],[620,-60],[1300,560],[1300,1010]],c);poly(g,[[760,-60],[1300,-60],[1300,430]],c);poly(g,[[120,330],[1300,1330],[1300,1820],[640,1820],[120,1240]],c);});
      soft(g,9,'rgba(84,74,62,.42)',function(c){frond(g,-50,400,.72,560,{bend:70,n:13,L:190,W:50,c:c,a:.8});});soft(g,16,'rgba(84,74,62,.26)',function(c){frond(g,-70,120,1.35,600,{bend:-50,n:13,L:180,W:46,c:c,a:.8});frond(g,1300,1760,-.8,620,{bend:-70,n:13,L:200,W:54,c:c,a:.8});});},
    panel:function(g,y,e){g.fillStyle='rgba(247,243,238,.6)';roundRect(g,64,y,1112,e-y,38);g.fill();g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=4;g.stroke();},
    head:function(g,T,o,Y){txt(g,String(Y.y),620,118,'500 44px '+ff.serif,T.date,'center',16);g.font='700 168px '+ff.serif;var a=g.measureText(String(Y.m)).width;g.font='700 96px '+ff.serif;var b=g.measureText('月').width,x=620-(a+b+12)/2;txt(g,String(Y.m),x,284,'700 168px '+ff.serif,T.date,'left');txt(g,'月',x+a+12,278,'700 96px '+ff.serif,T.date,'left');txt(g,'FANG NAILS STUDIO',620,346,'400 32px '+ff.thin,T.sub,'center',9);return noteLine(g,T,o,402)?434:380;},
    grid:{x:64,w:1112,wd:'zh',wdFont:'500 30px '+ff.serif,date:'500 32px '+ff.serif,al:'l',line:'rgba(90,78,68,.3)',v:1}},
  branch:{name:'晨光',tpl:1,note:'#96664A',time:'#4A3C32',date:'#3B2B20',sub:'#5C4A3C',full:'#C79A80',off:'#D9C9B4',wm:'rgba(100,78,58,.15)',sans:ff.serif,strike:'#5A2E26',bullet:'#A39A82',
    paint:function(g){g.fillStyle='#F2EDE5';g.fillRect(0,0,1240,1754);soft(g,90,'rgba(255,255,255,.95)',function(c){poly(g,[[520,-80],[960,-80],[1400,420],[1400,760]],c);});soft(g,12,'rgba(170,148,120,.26)',function(c){frond(g,1310,190,-1.75,470,{bend:-60,n:8,L:104,W:82,c:c,a:1.15});});frond(g,1290,70,-1.9,470,{bend:-60,n:8,L:100,W:78,c:'#CDBDA5',st:'#A9957A',rib:'rgba(255,252,245,.65)',a:1.15,sw:5});},
    head:function(g,T,o,Y){txt(g,'FANG NAILS',84,108,'500 40px '+ff.serif,T.sub,'left',8);var a=txt(g,String(Y.m),76,330,'700 236px '+ff.serif,'#4A2D18','left');txt(g,'月預約',96+a,282,'500 78px '+ff.serif,T.date,'left',6);txt(g,EN_MONTHS[Y.m-1]+' '+Y.y,102+a,332,'500 32px '+ff.serif,T.sub,'left',4);if(o.note){g.textAlign='left';g.fillStyle=T.note;fitText(g,o.note,84,394,1000,'500',33,ff.serif);}return o.note?424:372;},
    grid:{x:40,w:1160,wd:'zh',wdFont:'500 30px '+ff.serif,date:'500 36px '+ff.serif,al:'l',line:'#D5CABB',v:1,top:1}},
  arch:{name:'拱門',tpl:1,note:'#93705A',time:'#55584C',date:'#4C5044',sub:'#777B6C',full:'#D9B7A5',off:'#AEB99F',wm:'rgba(100,110,85,.16)',sans:ff.serif,strike:'#A8917F',none:'×',
    paint:function(g){g.fillStyle='#D3D8CB';g.fillRect(0,0,1240,1754);frond(g,1262,470,-.42,470,{bend:60,n:11,L:150,W:46,c:'#A9B69B',st:'#8C9B7F',rib:'rgba(255,255,255,.4)',a:.8});frond(g,-20,470,.42,470,{bend:-60,n:11,L:150,W:46,c:'#B7C2AA',st:'#94A287',rib:'rgba(255,255,255,.4)',a:.8});},
    panel:function(g){g.beginPath();g.moveTo(56,1754);g.lineTo(56,480);g.bezierCurveTo(56,190,300,44,620,44);g.bezierCurveTo(940,44,1184,190,1184,480);g.lineTo(1184,1754);g.closePath();g.fillStyle='#F4EFE8';g.fill();},
    head:function(g,T,o,Y){sprig(g,560,132,1.45,.3,'#A5AF95','#8C967C');txt(g,EN_CAP(Y.m),620,244,'italic 500 116px '+ff.lora,'#3E4238');txt(g,Y.y+'　'+Y.m+' 月預約時段',620,304,'500 32px '+ff.serif,T.sub,'center',5);rr(g,430,326,380,60,30,'#9DAA90');txt(g,'Fang Nails',620,368,'italic 500 38px '+ff.lora,'#FFFDF8');return noteLine(g,T,o,432,31)?452:404;},
    grid:{x:104,w:1032,wd:'en',wdFont:'500 24px '+ff.serif,date:'italic 500 36px '+ff.lora,al:'c',card:'#FFFDFA',gap:5,r:14}},
  daisy:{name:'小雛菊',tpl:1,note:'#A65F22',time:'#3F5B3E',date:'#FFFFFF',sub:'#4C6A4A',full:'#C98668',off:'#ECA552',wm:'rgba(255,255,255,.42)',sans:ff.round,strike:'#55744F',thick:1,dateC:'#6A8565',
    paint:function(g){g.fillStyle='#CEDAC5';g.fillRect(0,0,1240,1754);var or=function(x,y,r){petals(g,x,y,r,'#ECA552',6);dot(g,x,y,r*.3,'#FFFDF6');},wh=function(x,y,r){petals(g,x,y,r,'#FFFDF6',6);dot(g,x,y,r*.28,'#F0C36B');};or(45,170,135);wh(985,110,46);petalLine(g,1165,270,120,'#FFFDF6',9);or(1200,70,40);petalLine(g,60,1640,120,'#FFFDF6',9);or(262,1715,46);wh(1165,1660,120);or(1010,1722,34);},
    head:function(g,T,o,Y){g.fillStyle='#4C6A4A';g.textAlign='center';fitText(g,EN_CAP(Y.m),620,238,680,'400',176,ff.disp);txt(g,'FANG NAILS STUDIO',620,300,'500 28px '+ff.round,'#FFFFFF','center',13);txt(g,pad(Y.m),78,352,'500 30px '+ff.round,'#4C6A4A','left');txt(g,String(Y.y),1162,352,'500 30px '+ff.round,'#4C6A4A','right');return noteLine(g,T,o,356,33)?384:372;},
    grid:{x:70,w:1100,wd:'en',wdFont:'500 27px '+ff.round,date:'500 28px '+ff.round,al:'l',line:'#5F7F5B',v:1,top:1,box:1,veil:'rgba(214,225,205,.75)'}},
  star:{name:'星星',tpl:1,note:'#C2764F',time:'#5C4B42',date:'#5C4B42',sub:'#5C4B42',full:'#F0B798',off:'#F6CDB2',wm:'rgba(200,130,95,.17)',sans:ff.round,strike:'#F3B994',thick:1,under:1,
    paint:function(g){g.fillStyle='#FCF6EF';g.fillRect(0,0,1240,1754);spark(g,180,110,130,'#F2C9AE',3);spark(g,45,270,95,'#F2C9AE',3);spark(g,270,240,34,'#F2A97F');spark(g,1130,1560,150,'#F2C9AE',3);spark(g,990,1690,80,'#F2C9AE',3);spark(g,1195,1705,52,'#F2A97F');spark(g,1120,130,42,'#F2A97F');spark(g,1185,215,24,'#F2C9AE');},
    head:function(g,T,o,Y){txt(g,String(Y.y),620,128,'400 64px '+ff.disp,'#F3CDB4','center',8);g.fillStyle='#42362F';g.textAlign='center';fitText(g,EN_MONTHS[Y.m-1],620,268,840,'400',160,ff.disp);txt(g,pad(Y.m),74,338,'500 30px '+ff.round,T.sub,'left');txt(g,'FANG NAILS',1166,338,'500 28px '+ff.round,T.sub,'right',4);return noteLine(g,T,o,338,33)?368:358;},
    grid:{x:62,w:1116,wd:'en',wdFont:'600 30px '+ff.round,date:'500 28px '+ff.round,al:'l',card:'#FFFFFF',all:1,gap:4,r:2}}
});
['tape','plum','light','branch','arch','daisy','star'].forEach(function(k){EXP_LIST.push(k);});
function EN_CAP(m){var t=EN_MONTHS[m-1];return t.charAt(0)+t.slice(1).toLowerCase();}
function expLines(o){return String(o.lines||'').split('\n').map(function(t){return t.trim();}).filter(Boolean).slice(0,5);}
function drawBgImg(g){var W=1240,H=1754,sc=Math.max(W/bgImg.width,H/bgImg.height),iw=bgImg.width*sc,ih=bgImg.height*sc;g.drawImage(bgImg,(W-iw)/2,(H-ih)/2,iw,ih);}
function drawWm(g,T){g.save();g.fillStyle=T.wm;g.font='700 190px '+SYS;g.textAlign='center';[[700,640],[540,1080],[720,1500]].forEach(function(p){g.save();g.translate(p[0],p[1]);g.rotate(-.32);g.fillText('尚未開放',0,0);g.restore();});g.restore();}
function drawTpl(g,T){
  var o=expOpt(),Y=ym(),G=T.grid,W=1240,lines=expLines(o),lh=43;
  g.save();g.textBaseline='alphabetic';
  if(bgImg)drawBgImg(g);else T.paint(g);
  if(bgImg&&!T.panel||bgImg&&T.panel.length>1)rr(g,30,30,W-60,1694,36,'rgba(255,252,247,.84)');
  if(T.panel&&T.panel.length<2)T.panel(g);
  var parts=[];if(o.foot)parts.push(o.foot);if(o.upd){var td=new Date(Date.now()+480*60000);parts.push('更新於 '+(td.getUTCMonth()+1)+'/'+td.getUTCDate());}
  var footY=T.footY||1700,end=footY-(parts.length?50:10)-(lines.length?lines.length*lh+14:0);
  var y0=T.head(g,T,o,Y);
  if(T.panel&&T.panel.length>1)T.panel(g,y0,end);
  var cells=expCells(),first=new Date(Y.y,Y.m-1,1).getDay(),rows=Math.ceil((first+cells.length)/7),hh=58,top=y0+hh,x0=G.x,cw=G.w/7,rh=(end-top)/rows,c,r;
  if(G.veil&&!bgImg)rr(g,x0-10,y0-4,G.w+20,end-y0+8,24,G.veil);
  if(G.fill){g.fillStyle=G.fill;g.fillRect(x0,top,G.w,end-top);}
  if(G.wdBg)rr(g,x0-10,y0,G.w+20,hh-6,26,G.wdBg);
  (G.wd==='en'?['SUN','MON','TUE','WED','THU','FRI','SAT']:WD).forEach(function(w,i){txt(g,w,x0+cw*(i+.5),y0+40,G.wdFont,T.sub);});
  if(G.line){
    if(G.box){g.strokeStyle=G.line;g.lineWidth=2.5;g.strokeRect(x0,G.fill?top:y0,G.w,end-(G.fill?top:y0));}
    if(G.top&&!G.box)seg2(g,x0,y0-2,x0+G.w,y0-2,G.line,2);
    for(r=0;r<rows;r++)seg2(g,x0,top+r*rh,x0+G.w,top+r*rh,G.line,2);
    if(G.v)for(c=1;c<7;c++)seg2(g,x0+c*cw,G.fill?top:y0,x0+c*cw,end,G.line,2);
  }
  if(G.all)for(c=0;c<rows*7;c++)rr(g,x0+(c%7)*cw+G.gap,top+Math.floor(c/7)*rh+G.gap,cw-G.gap*2,rh-G.gap*2,G.r,G.card);
  // 每格能用的高度決定字的大小，六週加五行說明也放得下
  var st=Math.min(52,(rh-56)/3),fs=Math.min(36,st*.84);
  cells.forEach(function(cell,i){
    var idx=first+i,x=x0+(idx%7)*cw,y=top+Math.floor(idx/7)*rh,cx=x+cw/2,day=expDay(cell.d,o),any=day.slots&&day.slots.some(Boolean);
    if(G.card&&!G.all&&any)rr(g,x+G.gap,y+G.gap,cw-G.gap*2,rh-G.gap*2,G.r,G.card);
    var lab=cell.lab,my=y+46+(rh-56)/2,mark=day.off?'休':day.full?'滿':'',col=day.off?T.off:T.full;
    g.save();if(cell.next)g.globalAlpha=.6;
    if(mark){
      var R=Math.min(38,(rh-58)/2);
      if(T.shape==='plum')plum(g,cx,my,R*1.45,col,'rgba(255,255,255,0)');
      else dot(g,cx,my,R,col);
      g.textBaseline='middle';txt(g,mark,cx,my+2,'600 '+Math.round(R*.98)+'px '+T.sans,T.markC||T.time);g.textBaseline='alphabetic';
    }
    txt(g,lab,G.al==='c'?cx:G.al==='r'?x+cw-14:x+14,y+38,G.date,T.dateC||T.date,G.al==='c'?'center':G.al==='r'?'right':'left');
    if(!mark&&!any)txt(g,T.none||'–',cx,my+12,'400 38px '+T.sans,T.sub);
    if(any)day.slots.forEach(function(s,si){if(!s)return;var ty=y+50+st*(si+.74),bk=day.booked[si],f='500 '+fs+'px '+T.sans;
      g.font=f;var w=g.measureText(s).width;
      if(bk&&T.under)rr(g,cx-w/2-8,ty-fs*.66,w+16,fs*.62,4,T.strike);
      txt(g,s,cx+(T.bullet?8:0),ty,f,T.time);
      if(T.bullet&&!bk)dot(g,cx-w/2-8,ty-fs*.34,5,T.bullet);
      if(bk&&!T.under)strike(g,cx+(T.bullet?8:0),ty-fs*.34,w+18,T.thick?fs*.84:5,T.strike);
    });
    g.restore();
  });
  lines.forEach(function(t,i){g.textAlign='center';g.fillStyle=T.sub;fitText(g,'・'+t,W/2,end+48+i*lh,980,'500',31,T.sans);});
  if(parts.length){g.textAlign='center';g.fillStyle=T.sub;fitText(g,parts.join('　｜　'),W/2,footY,820,'500',29,T.sans);}
  if(o.wm)drawWm(g,T);
  g.restore();
}
function strike(g,cx,cy,w,h,col){g.save();g.strokeStyle=col;g.lineWidth=h;g.lineCap='round';g.beginPath();g.moveTo(cx-w/2+h/2,cy);g.lineTo(cx+w/2-h/2,cy);g.stroke();g.restore();}
function drawClassic(g,T){
  var o=expOpt(),W=1240,H=1754,k=W/906,Y=ym();
  var LIGHT="300 ",SANS=SYS;
  g.save();g.clearRect(0,0,W,H);
  // 背景
  if(bgImg){var sc=Math.max(W/bgImg.width,H/bgImg.height),iw=bgImg.width*sc,ih=bgImg.height*sc;g.drawImage(bgImg,(W-iw)/2,(H-ih)/2,iw,ih);}
  else{
    var gr=g.createLinearGradient(0,0,W,H);gr.addColorStop(0,T.bg);gr.addColorStop(.55,T.bg2);gr.addColorStop(1,T.bg);g.fillStyle=gr;g.fillRect(0,0,W,H);
    // 窗光陰影
    g.save();g.translate(W*.1,0);g.rotate(-.42);
    [[0.05,.10,'rgba(255,255,255,.22)'],[0.22,.05,'rgba(70,55,50,.08)'],[0.42,.12,'rgba(255,255,255,.18)'],[0.66,.06,'rgba(70,55,50,.07)']].forEach(function(b){var x=b[0]*W*1.6,w=b[1]*W*1.6,lg=g.createLinearGradient(x,0,x+w,0);lg.addColorStop(0,'rgba(0,0,0,0)');lg.addColorStop(.5,b[2]);lg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=lg;g.fillRect(x,-H,w,H*3);});
    g.restore();
  }
  // 白框與底卡
  g.fillStyle=T.card;g.fillRect(130*k,115*k,735*k,1090*k);
  g.strokeStyle=T.frame;g.lineWidth=3;g.strokeRect(183*k,83*k,645*k,1139*k);
  // 左邊直排 FANG NAILS STUDIO
  g.save();g.translate(150*k,H-48*k);g.rotate(-Math.PI/2);
  var side='FANG NAILS STUDIO',fs=170,maxW=H-96*k;g.font='400 '+fs+'px Italiana, "Didot", "Bodoni 72", "Times New Roman", serif';
  var sw_=g.measureText(side).width;fs=fs*maxW/sw_;g.font='400 '+fs+'px Italiana, "Didot", "Bodoni 72", "Times New Roman", serif';
  var sg=g.createLinearGradient(0,0,maxW,0);sg.addColorStop(0,T.side[0]);sg.addColorStop(1,T.side[1]);g.fillStyle=sg;g.textBaseline='alphabetic';g.textAlign='left';g.fillText(side,0,0);
  g.restore();
  // 標題
  g.textBaseline='alphabetic';g.textAlign='left';g.fillStyle=T.title;g.font=LIGHT+(100*k)+'px '+SANS;g.fillText(Y.m+'月',208*k,145*k);
  g.textAlign='right';g.fillStyle=T.sub;g.font='400 '+(44*k)+'px '+SANS;g.fillText('預約表”',838*k,172*k);
  if(o.upd){var td=new Date(Date.now()+480*60000);g.textAlign='right';g.fillStyle=T.note;g.font='500 '+(20*k)+'px '+SANS;g.fillText('更新於 '+(td.getUTCMonth()+1)+'/'+td.getUTCDate(),838*k,210*k);}
  if(o.note){g.textAlign='center';g.fillStyle=T.note;g.font='500 '+(29*k)+'px '+SANS;var nx=452*k,ny=197*k,nw=g.measureText(o.note).width;g.fillText(o.note,nx,ny);g.fillRect(nx-nw/2,ny+7*k,nw,2*k);}
  // 表格
  var gx=198*k,gw=637*k,cw=gw/7,hy=240*k,hh=48*k,top=hy+hh,rh=146*k,rows=6,bottom=top+rows*rh-12*k;
  g.strokeStyle=T.line;g.lineWidth=2;
  for(var c=1;c<7;c++){g.beginPath();g.moveTo(gx+c*cw,hy);g.lineTo(gx+c*cw,bottom);g.stroke();}
  for(var r=0;r<rows;r++){var ly=top+r*rh;if(r===0||r<rows){g.beginPath();g.moveTo(gx,ly);g.lineTo(gx+gw,ly);g.stroke();}}
  g.textAlign='center';g.fillStyle=T.time;g.font='400 '+(21*k)+'px '+SANS;
  WD.forEach(function(w,i){g.fillText(w,gx+cw*i+cw/2,hy+33*k);});
  var first=new Date(Y.y,Y.m-1,1).getDay(),cells=expCells();
  cells.forEach(function(cell,i){
    var idx=first+i,r=Math.floor(idx/7),col=idx%7;if(r>=rows)return;
    var x=gx+col*cw,y=top+r*rh,cx=x+cw/2;
    g.textAlign='left';g.fillStyle=T.date;g.font='400 '+(19*k)+'px '+SANS;g.fillText(cell.lab,x+8*k,y+24*k);
    g.textAlign='center';g.fillStyle=T.time;g.font='400 '+(21*k)+'px '+SANS;
    var big=function(t,c){g.save();g.fillStyle=c;g.font='700 '+(30*k)+'px '+SANS;g.fillText(t,cx,y+86*k);g.restore();};
    var day=expDay(cell.d,o);
    if(day.off){big('休','#3E7DC1');return;}
    if(day.full){big('滿','#D0393B');return;}// 開放的時段全部被約走
    if(!day.slots.some(Boolean)){g.fillText('x',cx,y+82*k);return;}
    day.slots.forEach(function(s,si){if(!s)return;var ty=y+(52+si*30)*k;g.fillText(s,cx,ty);if(day.booked[si])strike(g,cx,ty-7*k,68*k,3*k,T.note);});
  });
  if(o.foot){g.textAlign='right';g.fillStyle=T.foot;g.font='400 '+(22*k)+'px '+SANS;var fx=800*k,fy=1180*k,fw=g.measureText(o.foot).width;g.fillText(o.foot,fx,fy);g.fillRect(fx-fw,fy+5*k,fw,1.6*k);}
  if(o.wm){
    g.save();g.fillStyle='rgba(255,255,255,.38)';g.font='700 '+(150*k)+'px '+SANS;g.textAlign='center';
    [[560,220],[300,640],[640,900]].forEach(function(p){g.save();g.translate(p[0]*k,p[1]*k);g.rotate(-.32);g.fillText('尚未開放',0,0);g.restore();});
    g.restore();
    g.textAlign='right';g.fillStyle='rgba(255,255,255,.85)';g.font='700 '+(40*k)+'px '+SANS;g.fillText('此表 預先參考用',865*k,1252*k);
  }
  g.restore();
}
function exportSave(){var Y=ym();saveCanvas('exp-canvas','FANG-NAILS-'+Y.y+'-'+pad(Y.m)+'.png','FANG NAILS '+Y.m+' 月');}
function saveCanvas(id,name,title){
  var cv=document.getElementById(id);if(!cv)return;
  cv.toBlob(function(blob){
    if(!blob){toast('圖片產生失敗');return;}
    var file=new File([blob],name,{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[file]})){navigator.share({files:[file],title:title}).catch(function(){});}
    else{var url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=file.name;document.body.appendChild(a);a.click();document.body.removeChild(a);setTimeout(function(){URL.revokeObjectURL(url);},60000);toast('圖片已下載');}
  },'image/png');
}
function readBg(file,key,setImg){
  if(!file)return;key=key||BGKEY;if(!imgSafe(imgSlot(key)))return;setImg=setImg||function(im){bgImg=im;};
  var fr=new FileReader();
  fr.onload=function(){var im=new Image();im.onload=function(){
    var max=1350,sc=Math.min(1,max/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=Math.round(im.width*sc);cv.height=Math.round(im.height*sc);
    cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);var url=cv.toDataURL('image/jpeg',.85);
    try{localStorage.setItem(key,url);if(syncCfg){if((S.gallery||[]).length>=GAL_MAX)toast('我的背景滿了，這張先用著，不會存進去');galAdd(url);}imgChanged(key);}catch(e){toast('圖片太大存不進去，這次先用著');}
    var im2=new Image();im2.onload=function(){setImg(im2);paintModal();};im2.src=url;
  };im.onerror=function(){toast('讀不到這張圖');};im.src=fr.result;};
  fr.readAsDataURL(file);
}
// ---- 預約須知圖 ----
var NBGKEY='fang-notice-bg'+DK,noticeBg=null;
function loadNoticeBg(){var u=null;try{u=localStorage.getItem(NBGKEY);}catch(e){}if(!u){noticeBg=null;return;}var im=new Image();im.onload=function(){noticeBg=im;if(modalState&&modalState.kind==='notice')drawNotice();};im.src=u;}
loadNoticeBg();
var NOTICE_DEFAULT={theme:'beige',tone:{beige:'pink'},title:'年前預約須知',
  items:'**12/20 晚上8:00** 開放年前預約\n'+
    '年前時段 **1/16～2/3** 預約需先付定金（當天現場折抵）『單項目$500 | 手+足$1000 | 10指全延再+$500』__定金請於24小時內完成匯款，並回傳末五碼__。確認收到定金後才算完成預約，逾時未匯款恕不保留時段\n'+
    '預約請備__三個時段以上__時間給我。傳送完預約訊息後，勿再傳任何貼圖文字\n'+
    '需延甲&手繪，預約當下請告知\n'+
    '**嚴禁隨意取消、更改時段**\n'+
    '更改時間請於__3天前__告知，限更改一次。不接受臨時更改及取消，違者定金恕不退還\n'+
    '遲到15分鐘改單色、20分鐘即取消預約 定金不退\n'+
    '暫停純卸甲/純保養服務',
  foot:'【年前加成服務公告】\n為維持服務品質與工作量安排，年前高峰期，單項目加收__$100 服務費__'};
function noticeOpt(){if(!S.notice)S.notice=clone(NOTICE_DEFAULT);return S.notice;}
function noticeDialog(){
  var o=noticeOpt(),cur=EXP_THEMES[o.theme]?o.theme:'beige',seg=function(v){return themeBtn('noticeTheme',v,cur);};
  var box='width: 100%; box-sizing: border-box; border: 1.5px dashed #CDB49B; border-radius: 10px; background: #FFFCF7; padding: 8px 10px; font-size: 16px; line-height: 1.5; color: #4A382E; margin-top: 6px; resize: vertical; '+F.hand;
  return dlgShell('預約須知','改下面的字，圖會跟著變。一行一條；**兩個星號**夾住＝螢光標記，__兩個底線__夾住＝畫底線。',
    '<div style="border: 1.5px solid #A0623F; border-radius: 10px; overflow: hidden; background: #F1EBE0"><canvas id="notice-canvas" width="1240" height="1754" style="display: block; width: 100%; height: auto"></canvas></div>'+
    label('樣式','margin: 14px 0 6px')+'<div role="group" aria-label="樣式" class="scroll-x" data-gal style="display: flex; gap: 8px; overflow-x: auto; margin: 0 -20px; padding: 0 20px 4px">'+EXP_LIST.map(seg).join('')+'</div>'+toneRow('noticeTone',cur,o)+
    '<label style="display: block; margin-top: 12px">'+label('標題')+'<input data-f="nTitle" value="'+esc(o.title)+'" autocomplete="off" style="'+box+'; height: 40px; padding: 0 10px"></label>'+
    '<label style="display: block; margin-top: 12px">'+label('須知（一行一條）')+'<textarea data-f="nItems" rows="9" style="'+box+'">'+esc(o.items)+'</textarea></label>'+
    '<label style="display: block; margin-top: 12px">'+label('分隔線下面的公告')+'<textarea data-f="nFoot" rows="3" style="'+box+'">'+esc(o.foot)+'</textarea></label>'+
    '<div style="display: flex; gap: 8px; flex-wrap: wrap; margin-top: 12px"><label style="display: inline-flex"><span class="file-btn">'+I.image+' 上傳背景圖</span><input type="file" accept="image/*" data-f="nBgFile" style="position: absolute; opacity: 0; width: 1px; height: 1px"></label>'+(noticeBg||imgLocal('notice')?lightBtn('noticeBgClear','','不用背景','height: 36px; font-size: 13px'):'')+lightBtn('noticeReset','','恢復預設文字','height: 36px; font-size: 13px')+(o.old&&o.old.items+o.old.title+o.old.foot!==o.items+o.title+o.foot?lightBtn('noticeOld','','換回上一版','height: 36px; font-size: 13px'):'')+'</div>'+galleryHtml('notice')+
    '<p style="font-size: 12px; color: #85705F; margin: 10px 0 0">寫 {月}、{開放日}、{開放時間} 會自動換成那個月的，開放時間在「訊息」頁調整。按「存圖片」會打開分享選單，選「儲存影像」就會存到相簿。</p>',
    dlgBtn('closeModal','取消')+dlgBtn('noticeSave','存圖片',true));
}
// 把「**標記**」「__底線__」拆成一段一段
function richRuns(text){
  var out=[],re=/(\*\*([^*]+)\*\*|__([^_]+)__)/g,last=0,m;
  while((m=re.exec(text))){if(m.index>last)out.push({t:text.slice(last,m.index)});out.push(m[2]!=null?{t:m[2],mk:true}:{t:m[3],u:true});last=re.lastIndex;}
  if(last<text.length)out.push({t:text.slice(last)});return out;
}
// 一個字一個字排版，超過寬度就換行；回傳每行的字
var NOCUT=/[A-Za-z0-9$+%:.\/]/;// 金額、時間不拆成兩行
function layoutRich(g,text,maxW){
  var lines=[[]],w=0;
  richRuns(text).forEach(function(r){Array.from(r.t).forEach(function(ch){var cw=g.measureText(ch).width;if(w+cw>maxW&&lines[lines.length-1].length&&!/[，。、！？；：）」』】]/.test(ch)){var pv=lines[lines.length-1],n=pv.length;if(NOCUT.test(ch))while(n&&NOCUT.test(pv[n-1].ch))n--;var mv=n?pv.splice(n):[];lines.push(mv);w=mv.reduce(function(a,c){return a+c.w;},0);}lines[lines.length-1].push({ch:ch,w:cw,mk:r.mk,u:r.u});w+=cw;});});
  return lines;
}
function drawRichLine(g,line,x,y,fs,T,align,maxW){
  var tw=line.reduce(function(a,c){return a+c.w;},0),cx=align==='center'?x+(maxW-tw)/2:x;
  line.forEach(function(c){
    if(c.mk){g.fillStyle=T.mk||'rgba(236,150,170,.55)';g.fillRect(cx,y-fs*.42,c.w,fs*.5);}
    g.fillStyle=T.time;g.fillText(c.ch,cx,y);
    if(c.u){g.fillStyle=T.note;g.fillRect(cx,y+fs*.14,c.w,Math.max(2,fs*.06));}
    cx+=c.w;
  });
}
function drawCloud(g,x,y,r,col){
  g.save();g.fillStyle=col;g.beginPath();
  g.arc(x-r*.55,y+r*.1,r*.5,0,Math.PI*2);g.arc(x,y-r*.2,r*.62,0,Math.PI*2);g.arc(x+r*.6,y+r*.08,r*.48,0,Math.PI*2);g.rect(x-r*.55,y+r*.05,r*1.15,r*.55);
  g.fill();g.restore();
}
function drawNotice(){if(!tplReady)drawNoticeNow();exportFontsReady().then(drawNoticeNow);}
function drawNoticeNow(){
  var cv=document.getElementById('notice-canvas');if(!cv||!cv.getContext)return;
  paintNotice(cv,noticeOpt().theme);
  // 打字時只重畫大圖；縮圖在剛打開和字體到了才畫
  var v=tplReady?'2':'1';document.querySelectorAll('#dialog canvas[data-thumb]').forEach(function(c){if(c.dataset.done===v)return;c.dataset.done=v;paintNotice(c,c.dataset.thumb);});
}
// 須知的樣式：f 內文字體、t 標題字體、tc 標題顏色、ty 標題位置、sub 小字、mk 螢光標記、b 每條前面的小圖、card 底卡、box 文字範圍［左,右,上,下］
var NOTICE_LOOK=(function(){
  var lf=function(c){return function(g,x,y,r){g.fillStyle=c;leaf(g,x-r*1.1,y+r*.7,-.6,r*2.6,r*.95);};},
    dt=function(c){return function(g,x,y,r){dot(g,x,y,r*.42,c);};},
    pl=function(cs){return function(g,x,y,r,i){plum(g,x,y,r*1.15,cs[i%cs.length]);};};
  return {
    leaf:lf,
    milk:{f:SYS,t:"700 96px 'LXGW WenKai TC', "+SYS,ty:206,sub:[268,'#A0623F'],mk:'rgba(226,178,136,.55)',b:lf('#8A8259'),card:[70,330,1100,1340,44,'rgba(255,252,247,.94)'],box:[128,1112,384,1626]},
    flora:{f:SYS,t:"700 96px 'LXGW WenKai TC', "+SYS,ty:206,sub:[268,'#8A8259'],mk:'rgba(227,174,147,.5)',b:function(g,x,y,r){blossom(g,x,y,r*1.15,'#E3AE93','#A0623F');},card:[70,330,1100,1340,30,'rgba(255,253,248,.93)','#A9A67C'],box:[134,1106,390,1620]},
    month:{f:SYS,t:"700 92px "+ff.serif,ty:210,sub:[276,'#8B7768'],mk:'rgba(228,190,170,.55)',b:dt('#A8553A'),line:330,box:[96,1144,372,1672]},
    tape:{f:ff.hand,t:'400 96px '+ff.hand,ty:268,mk:'rgba(158,205,194,.55)',b:dt('#E39B92'),box:[134,1106,330,1622]},
    plum:{f:ff.round,t:'700 84px '+ff.round,ty:212,sub:[272,'#8D7862'],mk:'rgba(243,213,146,.65)',b:pl(['#E3B7A6','#B9C8A4','#EBC873','#B7BDD4']),card:[76,326,1088,1330,40,'rgba(255,253,249,.9)'],box:[132,1108,380,1612]},
    light:{f:ff.serif,t:'700 92px '+ff.serif,ty:200,sub:[262,'#4A413A'],mk:'rgba(214,170,150,.5)',b:lf('#8C7F70'),panel:[318,1684],box:[126,1114,374,1642]},
    branch:{f:ff.serif,t:'700 104px '+ff.serif,tc:'#4A2D18',ty:250,al:'left',sub:[122,'#5C4A3C'],mk:'rgba(222,190,155,.55)',b:lf('#A39A82'),line:304,box:[84,1150,350,1676]},
    arch:{f:ff.serif,t:'700 84px '+ff.serif,tc:'#3E4238',ty:262,tw:760,sub:[322,'#777B6C'],mk:'rgba(174,190,152,.55)',b:lf('#8C9C7C'),deco:function(g){sprig(g,560,140,1.45,.3,'#A5AF95','#8C967C');},box:[128,1112,392,1690]},
    daisy:{f:ff.round,t:'700 88px '+ff.round,tc:'#4C6A4A',ty:206,tw:700,sub:[264,'#FFFFFF'],mk:'rgba(240,195,107,.6)',b:function(g,x,y,r){petals(g,x,y,r*1.1,'#ECA552',6);dot(g,x,y,r*.32,'#FFFDF6');},card:[70,340,1100,1290,34,'rgba(255,254,248,.92)'],box:[126,1114,392,1588]},
    star:{f:ff.round,t:'700 88px '+ff.round,tc:'#42362F',ty:214,tw:760,sub:[272,'#D79A78'],mk:'rgba(246,205,178,.75)',b:function(g,x,y,r){spark(g,x,y,r*1.35,'#F2A97F');},card:[66,336,1108,1310,28,'rgba(255,255,255,.9)','#F2C9AE'],box:[126,1114,390,1602]}
  };
})();
function paintNotice(cv,key){
  var g=cv.getContext('2d');if(!g)return;
  if(!EXP_THEMES[key])key='beige';
  withTone(g,key,toneOf(key,noticeOpt()),function(){paintNoticeIn(g,cv,key);});
}
function paintNoticeIn(g,cv,key){
  var o=noticeOpt(),T=themeOf(key,o),N=NOTICE_LOOK[key],W=1240,H=1754,k=W/906,SANS=SYS;
  var tn=toneOf(key,o);if(tn&&tn.n)N=Object.assign({},N,{sub:tn.n.sub,mk:tn.n.mk,b:NOTICE_LOOK.leaf(tn.n.leaf)});
  g.save();g.scale(cv.width/W,cv.height/H);g.clearRect(0,0,W,H);g.textBaseline='alphabetic';
  if(noticeBg){var sc=Math.max(W/noticeBg.width,H/noticeBg.height),iw=noticeBg.width*sc,ih=noticeBg.height*sc;g.drawImage(noticeBg,(W-iw)/2,(H-ih)/2,iw,ih);}
  if(N){
    if(noticeBg)rr(g,40,40,W-80,H-80,36,'rgba(255,252,247,.86)');
    else{
      if(T.look)paintLook(g,T);else T.paint(g);
      if(N.panel)T.panel(g,N.panel[0],N.panel[1]);else if(T.panel)T.panel(g);
      if(N.card){var c=N.card;rr(g,c[0],c[1],c[2],c[3],c[4],c[5]);if(c[6]){g.strokeStyle=c[6];g.lineWidth=3;roundRect(g,c[0]+12,c[1]+12,c[2]-24,c[3]-24,Math.max(4,c[4]-8));g.stroke();}}
    }
    if(N.deco)N.deco(g);
    var tc=N.tc||T.title||T.date,al=N.al||'center',tx=al==='left'?N.box[0]:W/2;
    g.textAlign=al;g.fillStyle=tc;var tm=N.t.match(/^(\d+) (\d+)px (.*)$/);fitText(g,openFill(o.title),tx,N.ty,N.tw||(al==='left'?900:820),tm[1],+tm[2],tm[3]);
    if(N.sub)txt(g,'FANG NAILS STUDIO',tx,N.sub[0],'400 32px '+ff.thin,noticeBg?T.sub:N.sub[1],al,7);
    if(N.line)seg2(g,N.box[0],N.line,N.box[1],N.line,T.grid?T.grid.line:T.title,2.5);
    noticeBody(g,o,{time:T.time,note:T.note,title:tc,line:T.line||T.sub,mk:N.mk},N.box,46,N.f,N.b,true);
    g.restore();return;
  }
  if(!noticeBg){var gr=g.createLinearGradient(0,0,W,H);gr.addColorStop(0,T.bg);gr.addColorStop(.55,T.bg2);gr.addColorStop(1,T.bg);g.fillStyle=gr;g.fillRect(0,0,W,H);}
  // 底卡與白框
  var cx0=70*k,cy0=90*k,cw0=W-140*k,ch0=H-180*k;
  g.fillStyle='rgba(255,252,250,.86)';roundRect(g,cx0,cy0,cw0,ch0,28*k);g.fill();
  g.strokeStyle=T.frame;g.lineWidth=3;roundRect(g,cx0+14*k,cy0+14*k,cw0-28*k,ch0-28*k,20*k);g.stroke();
  // 標題
  g.textAlign='center';g.fillStyle=T.title;g.font='700 '+(52*k)+'px '+SANS;
  g.fillText(openFill(o.title),W/2,cy0+110*k);
  g.fillStyle=T.side[0];g.font='400 '+(20*k)+'px Italiana, "Didot", "Times New Roman", serif';g.fillText('FANG NAILS STUDIO',W/2,cy0+150*k);
  noticeBody(g,o,T,[cx0+70*k,cx0+cw0-60*k,cy0+200*k,cy0+ch0-50*k],34*k,SANS,function(g,x,y,r){drawCloud(g,x,y,r,T.date);});
  g.restore();
}
// 須知內容：字太多就自動縮小
function noticeBody(g,o,T,box,max,fam,bullet,mid){
  var trim=function(s){return openFill(s).split('\n').map(function(t){return t.trim();}).filter(Boolean);},items=trim(o.items),foot=trim(o.foot),k=1240/906;
  var left=box[0],right=box[1],top=box[2],bottom=box[3],textX=left+46*k,maxW=right-textX;
  var plan=function(fs){
    g.font='500 '+fs+'px '+fam;var lh=fs*1.5,gap=fs*.55,y=0,blocks=[];
    items.forEach(function(t){var ls=layoutRich(g,t,maxW);blocks.push({ls:ls,y:y});y+=ls.length*lh+gap;});
    var fb=[],sepY;if(foot.length){y+=fs*.6;sepY=y;y+=fs*1.1;foot.forEach(function(t){var ls=layoutRich(g,t,right-left);fb.push({ls:ls,y:y});y+=ls.length*lh;});}
    return {fs:fs,lh:lh,blocks:blocks,fb:fb,sepY:sepY,h:y};
  };
  var fs=max,P=plan(fs);while(P.h>bottom-top&&fs>14*k){fs-=k;P=plan(fs);}
  if(mid)top+=Math.max(0,Math.min(90,(bottom-top-P.h)/2));
  g.textAlign='left';g.font='500 '+P.fs+'px '+fam;
  P.blocks.forEach(function(b,n){
    bullet(g,left+16*k,top+b.y+P.fs*.62,P.fs*.42,n);g.textAlign='left';
    b.ls.forEach(function(line,i){drawRichLine(g,line,textX,top+b.y+P.fs+i*P.lh,P.fs,T,'left',maxW);});
  });
  if(P.fb.length){
    var sy=top+P.sepY,fw=right-left;g.strokeStyle=T.line;g.lineWidth=2;g.setLineDash([10*k,8*k]);g.beginPath();g.moveTo(left,sy);g.lineTo(right,sy);g.stroke();g.setLineDash([]);
    P.fb.forEach(function(b,bi){b.ls.forEach(function(line,i){
      if(bi===0){g.save();g.font='700 '+P.fs+'px '+fam;}
      drawRichLine(g,line,left,top+b.y+P.fs+i*P.lh,P.fs,bi===0?{time:T.title,note:T.note,mk:T.mk}:T,'center',fw);
      if(bi===0)g.restore();
    });});
  }
}
function icsGroups(){
  var g={};KINDS.forEach(function(k){g[k[0]]={all:[],todo:[]};});
  S.customers.forEach(function(c){if(!c.a||c.st==='todo')return;var k=icsKind(c),cur=c.a.d+' '+c.a.t;g[k].all.push(c);if(c.ics!==cur||c.icsKind!==k)g[k].todo.push(c);});
  return g;
}
// ---- 調色盤：點一種客人打開，拖色塊、拖彩虹條、點現成的顏色，或直接打色碼 ----
var SWATCH=['#9CB59A','#BFD3C8','#A09D74','#E4D3A0','#E8C7A8','#CDAE8B','#D9A79E','#EBC3C3','#C98B8F','#C9B8D8','#B9C7DA','#BFB8B1'];
function hex3(v){return [1,3,5].map(function(i){return parseInt(v.substr(i,2),16);});}
function inkOn(v){var c=hex3(v);return lum(c[0],c[1],c[2])<.26?'#FFFCF7':'#4A382E';}
function hexOf(t,short){t=String(t).replace(/[\s#＃]/g,'');if(short&&/^[0-9a-f]{3}$/i.test(t))t=t.replace(/./g,'$&$&');return /^[0-9a-f]{6}$/i.test(t)?'#'+t.toUpperCase():null;}
function toHsv(v){var c=hex3(v).map(function(x){return x/255;}),x=Math.max.apply(0,c),d=x-Math.min.apply(0,c),h=!d?0:60*(x===c[0]?((c[1]-c[2])/d+6)%6:x===c[1]?(c[2]-c[0])/d+2:(c[0]-c[1])/d+4);return {h:h,s:x?d/x:0,v:x};}
function fromHsv(o){return '#'+[5,3,1].map(function(n){var k=(n+o.h/60)%6;return ('0'+Math.round(255*(o.v-o.v*o.s*Math.max(0,Math.min(k,4-k,1)))).toString(16)).slice(-2);}).join('').toUpperCase();}
function colOpen(k){ui.col=k?Object.assign({k:k},toHsv(colorOf(k))):null;}
function colorsDialog(){
  var c=ui.col,rows=KINDS.map(function(k){
    var v=colorOf(k[0]).toUpperCase(),on=!!c&&c.k===k[0];
    return '<div class="crow'+(on?' on':'')+'" data-ck="'+k[0]+'"><button type="button" class="chead" data-act="colPick" data-id="'+k[0]+'" aria-expanded="'+on+'"><i style="background: '+v+'"></i><b>'+k[1]+'</b><span>'+v+'</span></button>'+(on?
      '<div class="cpick"><div class="csv" data-pick="sv" tabindex="0" role="slider" aria-label="深淺" aria-valuetext="'+v+'"><u></u></div><div class="chue" data-pick="hue" tabindex="0" role="slider" aria-label="色相" aria-valuemin="0" aria-valuemax="360" aria-valuenow="'+Math.round(c.h)+'"><u></u></div>'+
      '<div class="chex"><label>色碼<input type="text" data-f="hex" data-k="'+k[0]+'" value="'+v+'" maxlength="9" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="色碼"></label><em>小美</em></div>'+
      '<div class="cdots">'+SWATCH.map(function(x){return '<button type="button" data-act="colSet" data-v="'+x+'" aria-label="'+x+'" style="background: '+x+'"></button>';}).join('')+'</div></div>':'')+'</div>';
  }).join('');
  return dlgShell('調整顏色','點一種客人來換顏色。小幫手裡的月曆會跟著變，手機行事曆要自己改成一樣的。',rows+'<div style="margin-top: 12px">'+linkBtn('colorsReset','','恢復預設顏色','#85705F')+'</div>',dlgBtn('icsBack','返回')+dlgBtn('closeModal','完成',true));
}
// 只改畫面上的位置和顏色，不重畫視窗，拖的時候才順、打字也不會中斷
function colPaint(keepText){
  var c=ui.col,r=c&&dlg.querySelector('.crow.on');if(!r)return;var v=fromHsv(c),q=function(x){return r.querySelector(x);};
  q('.chead i').style.background=v;q('.chead span').textContent=v;
  var sv=q('.csv'),hu=q('.chue');sv.style.setProperty('--hue','hsl('+c.h+',100%,50%)');sv.setAttribute('aria-valuetext',v);hu.setAttribute('aria-valuenow',Math.round(c.h));
  var a=q('.csv u'),b=q('.chue u');a.style.left=c.s*100+'%';a.style.top=(1-c.v)*100+'%';a.style.background=v;b.style.left=c.h/3.6+'%';b.style.background='hsl('+c.h+',55%,70%)';
  if(!keepText)q('[data-f="hex"]').value=v;var e=q('em');e.style.background=v;e.style.color=inkOn(v);
  r.querySelectorAll('.cdots button').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.v===v);});
}
function colSave(){var c=ui.col,v=fromHsv(c);if(colorOf(c.k).toUpperCase()===v)return;act('改顏色',function(){S.colors[c.k]=v;});render();}
function colHex(t,short,keepText){var v=hexOf(t,short);if(!v)return false;Object.assign(ui.col,toHsv(v));colPaint(keepText);colSave();return true;}
(function(){
  var el=null,move=function(e){
    var r=el.getBoundingClientRect(),x=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),y=Math.max(0,Math.min(1,(e.clientY-r.top)/r.height));
    if(el.dataset.pick==='hue')ui.col.h=Math.min(359.9,x*360);else{ui.col.s=x;ui.col.v=1-y;}colPaint();
  },end=function(){if(!el)return;el=null;if(ui.col)colSave();};
  dlg.addEventListener('pointerdown',function(e){var t=e.target.closest('[data-pick]');if(!t||!ui.col)return;el=t;try{t.setPointerCapture(e.pointerId);}catch(x){}var f=document.activeElement;if(f&&f.dataset&&f.dataset.f==='hex')f.blur();move(e);});
  dlg.addEventListener('pointermove',function(e){if(el&&ui.col)move(e);});
  dlg.addEventListener('pointerup',end);dlg.addEventListener('pointercancel',end);
  dlg.addEventListener('keydown',function(e){
    var t=e.target.closest('[data-pick]'),d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key],c=ui.col;if(!t||!d||!c)return;e.preventDefault();
    if(t.dataset.pick==='hue')c.h=Math.max(0,Math.min(359.9,c.h+(d[0]||d[1])*4));else{c.s=Math.max(0,Math.min(1,c.s+d[0]*.03));c.v=Math.max(0,Math.min(1,c.v+d[1]*.03));}
    colPaint();colSave();
  });
})();
function icsList(){var a=S.customers.filter(function(c){return c.a&&c.st!=='todo';});return a.sort(byTime);}


// ================= 統計 =================
var TYPE_COLORS=['#C9B8D8','#E8C7A8','#BFD3C8','#D9A79E','#CDAE8B','#B9C7DA','#E4D3A0','#D3B3C4','#A9C2B8'];
function inMonth(c){return c.a&&c.a.d.slice(0,7)===S.month;}
function monthDays(){var Y=ym(),n=new Date(Y.y,Y.m,0).getDate(),a=[];for(var i=1;i<=n;i++)a.push(Y.y+'-'+pad(Y.m)+'-'+pad(i));return a;}
// 過去的日子、今天已經過了的時段都不算
function freeSlots(){var a=[],n=new Date(),t=ymdOf(n),m=n.getHours()*60+n.getMinutes();monthDays().forEach(function(d){if(S.off[d]||d<t)return;SLOTS.forEach(function(s){if((d>t||toMin(slotTime(d,s))>m)&&slotOpen(d,s)&&!occupant(d,s))a.push({d:d,s:s});});});return a;}
function statData(){
  var mon=S.customers.filter(inMonth);
  var done=mon.filter(function(c){return c.st==='done';});
  var newc=mon.filter(function(c){return c.isNew;});
  var unpaid=mon.filter(function(c){return c.isNew&&!c.paid;});
  var icsPend=S.customers.filter(function(c){return c.a&&c.st!=='todo'&&!c.ics;}),icsAdj=S.customers.filter(function(c){return c.a&&c.st!=='todo'&&c.ics&&(c.ics!==c.a.d+' '+c.a.t||c.icsKind!==icsKind(c));});
  return {mon:mon,done:done,newc:newc,unpaid:unpaid,free:freeSlots(),icsPend:icsPend,icsAdj:icsAdj};
}
function statCard(kind,num,label,warn,tape){
  return '<button type="button" data-act="statOpen" data-v="'+kind+'" style="position: relative; text-align: left; background: #FFFCF7; border: 1px solid #EEE2D3; border-radius: 14px; padding: 14px 16px; height: 104px; box-sizing: border-box; display: flex; flex-direction: column; justify-content: space-between; box-shadow: 0 8px 16px -12px rgba(60,48,38,.35); color: #4A382E">'+(tape?'<span aria-hidden="true" style="position: absolute; right: 14px; top: -8px; width: 46px; height: 14px; transform: rotate(6deg); background: repeating-linear-gradient(90deg, rgba(216,178,146,.6) 0 6px, rgba(228,197,168,.6) 6px 12px)"></span>':'')+
    '<b class="cnum" style="'+F.sora+'; font-size: 40px; font-variant-numeric: tabular-nums; font-weight: 300; line-height: 1; color: '+(warn&&num?'#A8432F':'#4A382E')+'">'+num+'</b><span style="display: flex; align-items: center; justify-content: space-between; width: 100%; font-size: 14px; color: #6F5B4C">'+label+'</span></button>';
}
function renderStats(){
  var D=statData(),Y=ym(),tab=ui.statTab||'cust',dist='';
  if(tab==='cust'){
    var o=D.mon.filter(function(c){return !c.isNew;}).length,n=D.newc.length,tot=o+n;
    dist=bar([[o,'#A09D74','舊客'],[n,'#C98B8F','新客']],tot);
  }else{
    var rows=[],tot2=0;
    // 刪掉的標籤，這個月有客人用過就照算
    var gone=[];D.mon.forEach(function(c){c.types.forEach(function(t){if(S.types.indexOf(t)<0&&gone.indexOf(t)<0)gone.push(t);});});
    S.types.concat(gone).forEach(function(t,i){var k=D.mon.filter(function(c){return c.types.indexOf(t)>-1;}).length;tot2+=k;rows.push([k,TYPE_COLORS[i%TYPE_COLORS.length],tl(t)]);});
    var pl=D.mon.filter(function(c){return !c.types.length;}).length;tot2+=pl;rows.push([pl,'#D6CBBE','一般']);// 沒選特殊類型的，只在統計出現
    dist=bar(rows,tot2)+'<div style="display: flex; justify-content: flex-end; margin-top: 8px">'+linkBtn('typesOpen','','管理標籤','#735F50')+'</div>';
  }
  function bar(rows,tot){
    var b='<div class="sbar" style="display: flex; gap: 3px; height: 12px; margin-top: 12px">'+(tot?rows.filter(function(r){return r[0];}).map(function(r){return '<i style="flex: '+r[0]+'; border-radius: 99px; background: '+r[1]+'"></i>';}).join(''):'<i style="flex: 1; border-radius: 99px; background: #EEE7DD"></i>')+'</div>';
    return b+'<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px 14px; margin-top: 12px; font-size: 13px">'+rows.map(function(r){return '<div style="display: flex; align-items: center; gap: 7px; min-width: 0"><i style="flex: none; width: 9px; height: 9px; border-radius: 50%; background: '+r[1]+'"></i><span style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap">'+esc(r[2])+'</span><b style="margin-left: auto; '+F.sora+'; font-weight: 400">'+r[0]+'</b><span style="width: 34px; text-align: right; font-size: 11px; color: #735F50">'+(tot?Math.round(r[0]*100/tot):0)+'%</span></div>';}).join('')+'</div>';
  }
  var seg=function(v,t){var on=tab===v;return '<button type="button" data-act="statTab" data-v="'+v+'" aria-pressed="'+on+'" style="flex: 1; height: 30px; border-radius: 8px; border: 0; font-size: 13px; background: '+(on?'#A0623F':'transparent')+'; color: '+(on?'#FFFCF7':'#6F5B4C')+'">'+t+'</button>';};
  var unpaid=D.unpaid.length?D.unpaid.map(function(c){return '<div style="display: flex; align-items: center; gap: 10px; min-height: 42px; border-top: 1px dashed #E6D6C3"><button type="button" data-act="detail" data-id="'+c.id+'" style="border: 0; background: none; padding: 0; color: #4A382E; font-size: 15px; font-weight: 600">'+esc(c.name)+'</button><span style="font-size: 12px; color: #735F50">'+fmtD(c.a.d)+' '+c.a.t+'</span><span style="margin-left: auto">'+linkBtn('paid',c.id,'收到訂金')+'</span></div>';}).join(''):'<div style="font-size: 13px; color: #85705F; padding: 10px 0 6px; border-top: 1px dashed #E6D6C3; margin-top: 6px">訂金都收齊了</div>';
  var smb='width: 32px; height: 32px; border-radius: 50%; border: 1.5px solid #DDBFA2; background: #FFFCF7; color: #4A382E; font-size: 16px; display: flex; align-items: center; justify-content: center; flex: none';
  return '<div class="scr">'+headerBlock(monthTitle('月統計'),'<button type="button" data-act="month" data-v="-1" aria-label="上個月" style="'+smb+'">‹</button><button type="button" data-act="month" data-v="1" aria-label="下個月" style="'+smb+'">›</button>')+'<div class="body" style="padding-bottom: 16px">'+
    '<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; padding: 16px 14px 0">'+statCard('done',D.done.length,'本月已約',false,true)+statCard('free',D.free.length,'剩餘空位')+statCard('new',D.newc.length,'新客數')+statCard('unpaid',D.unpaid.length,'待收訂金',true)+'</div>'+
    '<section style="margin: 12px 14px 0; background: #FFFCF7; border: 1px solid #EEE2D3; border-radius: 14px; padding: 12px 16px 14px"><div style="display: flex; align-items: center; gap: 10px"><b style="font-size: 16px">分布</b><div style="margin-left: auto; display: flex; gap: 3px; padding: 3px; border-radius: 10px; background: #F2E9DD; width: 150px">'+seg('cust','客群')+seg('type','類型')+'</div></div>'+dist+'</section>'+
    '<section style="margin: 12px 14px 0; background: #FFFCF7; border: 1px solid #EEE2D3; border-radius: 14px; padding: 12px 16px 6px"><b style="font-size: 16px">尚未收訂金</b><div style="margin-top: 6px">'+unpaid+'</div></section>'+
    '<section style="margin: 12px 14px 0; background: #FFFCF7; border: 1px solid #EEE2D3; border-radius: 14px; padding: 12px 16px; display: flex; align-items: center; gap: 12px"><div style="flex: 1; min-width: 0"><b style="font-size: 16px">類型標籤</b><div style="font-size: 12px; color: #735F50; margin-top: 2px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap">'+esc(S.types.map(tl).join('、'))+'</div></div>'+darkBtn('typesOpen','','管理標籤')+'</section>'+
    '<section style="margin: 12px 14px 0; background: #FFFCF7; border: 1px solid #EEE2D3; border-radius: 14px; padding: 12px 16px; display: flex; align-items: center; gap: 12px"><div style="flex: 1"><b style="font-size: 16px">iPhone 行事曆</b><div style="font-size: 12px; color: #735F50; margin-top: 2px">'+(syncCfg?esc(syncLine()):'還沒連接 Google 試算表')+'</div></div>'+darkBtn('icsPending','',I.cal+(syncCfg?'同步':'連接'))+'</section>'+
    '<a class="glink" href="guide.html">使用說明書</a>'+
    '</div>'+navBar('stats')+'</div>';
}
function statDialog(kind){
  var D=statData(),title,desc,body='';
  function custRow(c,extra){return '<div class="row"><button type="button" data-act="detail" data-id="'+c.id+'" style="border: 0; background: none; padding: 0; text-align: left; color: #4A382E; min-width: 0; flex: 1"><b style="font-size: 16px">'+esc(c.name)+'</b> <span style="font-size: 12px; color: #735F50">'+fmtD(c.a.d,true)+c.a.t+'・'+esc(services(c))+'</span></button>'+(extra||'')+'</div>';}
  if(kind==='done'){title='本月已約';desc=ym().m+' 月預約完成的 '+D.done.length+' 位，點名字可以看詳細。';body=D.done.sort(byTime).map(function(c){return custRow(c);}).join('');}
  else if(kind==='new'){title='新客';desc=ym().m+' 月有 '+D.newc.length+' 位新客。';body=D.newc.sort(byTime).map(function(c){return custRow(c,'<span style="font-size: 12px; color: '+(c.paid?'#636039':'#A8432F')+'; flex: none">'+(c.paid?'已付訂':'未付訂')+'</span>');}).join('');}
  else if(kind==='unpaid'){title='待收訂金';desc='收到後按「收到訂金」。';body=D.unpaid.sort(byTime).map(function(c){return custRow(c,linkBtn('paid',c.id,'收到訂金'));}).join('');}
  else if(kind==='free'){
    title='剩餘空位';desc=ym().m+' 月還有 '+D.free.length+' 個空時段，點一下可以直接新增客人。';
    var byDay={};D.free.forEach(function(f){(byDay[f.d]=byDay[f.d]||[]).push(f.s);});
    body=Object.keys(byDay).map(function(d){return '<div class="row"><span style="width: 76px; flex: none; font-size: 14px; font-weight: 600">'+fmtD(d,true)+'</span><span style="display: flex; gap: 6px; flex-wrap: wrap">'+byDay[d].map(function(s){return '<button type="button" data-act="slotNew" data-id="'+d+' '+s+'" style="height: 30px; padding: 0 10px; border-radius: 9px; border: 1.5px dashed #CDB49B; background: transparent; color: #4A382E; '+F.sora+'; font-size: 13px">'+slotTime(d,s)+'</button>';}).join('')+'</span></div>';}).join('');
  }
  if(!body)body='<div style="font-size: 14px; color: #85705F; padding: 12px 0">目前沒有</div>';
  return dlgShell(title,desc,body,dlgBtn('closeModal','關閉',true));
}
function byTime(a,b){return a.a.d+a.a.t<b.a.d+b.a.t?-1:1;}
// 打字按 Enter、逗號或「新增」就變成一顆標籤；空白時按倒退鍵先選到最後一顆，再按一次才刪
function tagHtml(t,i){return '<span class="tag'+(ui.tsel===t?' on':'')+'" data-t="'+esc(t)+'"><button type="button" class="tn" data-act="typePick" data-v="'+esc(t)+'"><i style="background: '+TYPE_COLORS[i%TYPE_COLORS.length]+'"></i>'+esc(tl(t))+'</button>'+(t==='延甲'?'':'<button type="button" class="tx" data-act="typeDel" data-v="'+esc(t)+'" aria-label="刪除 '+esc(tl(t))+'">×</button>')+'</span>';}
function tagInfo(){
  var t=ui.tsel,i=S.types.indexOf(t);if(i<0)return '點一顆標籤，可以改名或調整順序';
  if(ui.tren===t)return '<span style="display: flex; align-items: center; gap: 8px"><input data-f="typeRen" value="'+esc(tl(t))+'" maxlength="12" autocomplete="off" enterkeyhint="done" aria-label="新的名字" style="flex: 1; min-width: 0; height: 36px; box-sizing: border-box; border: 1.5px solid #A0623F; border-radius: 10px; background: #FFFFFF; padding: 0 10px; font: inherit; font-size: 16px; color: #4A382E">'+darkBtn('typeRenOk','','儲存')+linkBtn('typeRenNo','','取消','#85705F')+'</span>';
  return '「'+esc(tl(t))+'」'+S.customers.filter(function(c){return c.types.indexOf(t)>-1;}).length+' 位客人'+(t==='延甲'?'・要選指數，不能改名或刪除':'')+'<span style="display: flex; gap: 14px">'+(t==='延甲'?'':linkBtn('typeRen','','改名','#95492F'))+(i>0?linkBtn('typeUp','-1','往前移','#95492F'):'')+(i<S.types.length-1?linkBtn('typeUp','1','往後移','#95492F'):'')+'</span>';
}
function typesDialog(){
  return dlgShell('管理標籤','打字後按「新增」就會多一顆。刪掉的標籤，已經標過的客人還是會保留。',
    '<div style="display: flex; gap: 8px; align-items: flex-end"><div class="tagbox">'+S.types.map(tagHtml).join('')+'<input data-f="typeNew" placeholder="例如：法式" maxlength="13" autocomplete="off" enterkeyhint="done" aria-label="新的類型"></div></div>'+
    '<div style="display: flex; align-items: center; margin-top: 8px">'+linkBtn('typeReset','','恢復預設標籤','#85705F')+'<span style="margin-left: auto">'+darkBtn('typeAdd','','新增')+'</span></div>'+
    '<div data-part="tagInfo" style="margin-top: 8px; padding-top: 10px; border-top: 1px dashed #E6D6C3; min-height: 66px; box-sizing: border-box; font-size: 13px; color: #735F50">'+tagInfo()+'</div>',dlgBtn('closeModal','完成',true));
}
function tagEl(t){return [].filter.call(dlg.querySelectorAll('.tag:not(.bye)'),function(x){return x.dataset.t===t;})[0];}
function tagSync(){dlg.querySelectorAll('.tag:not(.bye)').forEach(function(x){var i=S.types.indexOf(x.dataset.t);x.classList.toggle('on',ui.tsel===x.dataset.t);x.querySelector('i').style.background=TYPE_COLORS[i%TYPE_COLORS.length];});dlg.querySelector('[data-part="tagInfo"]').innerHTML=tagInfo();}
function tagAdd(raw){
  var inp=dlg.querySelector('[data-f="typeNew"]'),v=raw.replace(/[,，、]/g,'').trim().slice(0,12);if(!inp)return;
  if(!v){inp.value='';return;}
  if(v==='一般'){toast('「一般」是沒選標籤的客人，請換一個名字');return;}
  v=untl(v);ui.tren=null;
  if(S.types.indexOf(v)>-1){inp.value='';toast('已經有「'+tl(v)+'」了');mo(tagEl(v),[{transform:'none'},{transform:'scale(1.12)'},{transform:'none'}],{duration:320});return;}
  act('新增標籤 '+tl(v),function(){S.types.push(v);});ui.tsel=null;inp.value='';
  inp.insertAdjacentHTML('beforebegin',tagHtml(v,S.types.length-1));mo(tagEl(v),[{transform:'scale(0)'},{transform:'none'}],{duration:340,easing:'cubic-bezier(.3,1.6,.5,1)'});
  tagSync();render();
}
function tagRen(){
  var t=ui.tsel,inp=dlg.querySelector('[data-f="typeRen"]');if(!inp||!t||t==='延甲')return;
  var i=S.types.indexOf(t),v=untl(inp.value.replace(/[,，、]/g,'').trim().slice(0,12));if(i<0)return;
  if(!v){toast('名字不能空白');return;}
  if(v==='一般'){toast('「一般」是沒選標籤的客人，請換一個名字');return;}
  if(v!==t&&S.types.indexOf(v)>-1){toast('已經有「'+tl(v)+'」了');return;}
  ui.tren=null;
  if(v!==t){
    act('標籤改名 '+tl(t),function(){S.types[i]=v;retag(t,v);Object.keys(ROLE0).forEach(function(k){if(role(k)===t)(S.roles=S.roles||{})[k]=v;});},'已改成「'+tl(v)+'」');
    ui.tsel=v;tagEl(t).outerHTML=tagHtml(v,i);
  }
  tagSync();render();
}
function tagDel(t){
  var i=S.types.indexOf(t),el=tagEl(t);if(i<0||t==='延甲')return;
  act('刪除標籤 '+tl(t),function(){S.types.splice(i,1);},'已刪除標籤「'+tl(t)+'」');if(ui.tsel===t){ui.tsel=null;ui.tren=null;}
  if(el){el.classList.add('bye');var a=mo(el,[{transform:'none',opacity:1,marginRight:'0px'},{transform:'scale(0)',opacity:0,marginRight:-(el.offsetWidth+7)+'px'}],{duration:260,easing:'ease-in-out',fill:'forwards'});if(a){a.onfinish=function(){el.remove();};setTimeout(function(){el.remove();},600);}else el.remove();}
  tagSync();render();
}
dlgKeys();
function dlgKeys(){
  var d=document.getElementById('dialog'),is=function(e){return e.target.dataset&&e.target.dataset.f==='typeNew';};
  d.addEventListener('keydown',function(e){
    if(e.key==='Enter'&&e.target.dataset&&e.target.dataset.f==='typeRen'&&!e.isComposing&&e.keyCode!==229){e.preventDefault();tagRen();return;}
    if(!is(e)||e.isComposing||e.keyCode===229)return;
    if(e.key==='Enter'){e.preventDefault();tagAdd(e.target.value);}
    else if(e.key==='Backspace'&&!e.target.value&&!e.repeat){e.preventDefault();var l=S.types[S.types.length-1];if(!l)return;if(ui.tsel===l&&l!=='延甲')tagDel(l);else{ui.tsel=l;tagSync();}}
  });
  // 中文輸入法的逗號
  var comma=function(e){if(is(e)&&!e.isComposing&&/[,，、]/.test(e.target.value))tagAdd(e.target.value);};
  d.addEventListener('input',comma);d.addEventListener('compositionend',function(e){if(is(e))setTimeout(function(){comma({target:e.target});},0);});
}

// ================= 版面切換與縮放 =================
var stage=document.getElementById('stage'),frame=document.getElementById('frame');
var live={list:document.getElementById('s-list'),entry:document.getElementById('s-entry'),calendar:document.getElementById('s-calendar'),stats:document.getElementById('s-stats'),messages:document.getElementById('s-messages')};
var stat={};
var current=null;
function render(){
  if(current==='list'){live.list.innerHTML=renderList();listInd();listSwap();listMove();}
  else if(current==='entry')live.entry.innerHTML=renderEntry();
  else if(current==='calendar'){live.calendar.innerHTML=renderCalendar();monthIn();}
  else if(current==='stats')live.stats.innerHTML=renderStats();
  else if(current==='messages')live.messages.innerHTML=renderMessages();
  if(modalState&&modalState.kind!=='export'&&modalState.kind!=='notice'&&modalState.kind!=='detail'&&modalState.kind!=='colors'&&modalState.kind!=='types')paintModal();
  initWheels(frame);
  fit();
  if(ptr&&ptr.load&&ptr.page===current)ptrPaint(PTR_HOLD);// 載入中畫面被重畫，位置要接回去
}
function fit(){
  var cs=getComputedStyle(stage);
  var w=stage.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);
  var h=stage.clientHeight-parseFloat(cs.paddingTop);
  var s=Math.max(.6,Math.min(w/440,2.2));
  var H=Math.floor(h/s);
  document.documentElement.style.setProperty('--s',s);
  document.documentElement.style.setProperty('--H',H+'px');
  frame.style.width=(440*s)+'px';frame.style.height=h+'px';
}
function go(name,fromPop){
  var all=Object.assign({},live,stat);
  Object.keys(all).forEach(function(k){all[k].hidden=k!==name;});
  var from=current,changed=from!==name;if(changed)ptr=null;current=name;var el=all[name];
  if(changed&&!fromPop)try{history.pushState({p:name},'');}catch(e){}
  if(changed){el.classList.remove('in');void el.offsetWidth;el.classList.add('in');setTimeout(function(){el.classList.remove('in');},600);}
  ui.open=null;render();
  if(changed&&from){tabFlow(from,name);if(name==='list'){listRise();markNew();}if(name==='stats')countUp();}
}
Object.keys(stat).forEach(function(k){
  stat[k].querySelectorAll('nav[aria-label="主選單"] a').forEach(function(a){
    var t=a.textContent;a.addEventListener('click',function(e){e.preventDefault();go(t.indexOf('月曆')>-1?'calendar':t.indexOf('名單')>-1?'list':t.indexOf('訊息')>-1?'messages':'stats');});
  });
});
(function(){var st=stat.stats;if(!st)return;st.querySelectorAll('[data-stat]').forEach(function(b){b.addEventListener('click',function(){var k=b.getAttribute('data-stat');st.querySelectorAll('[data-stat]').forEach(function(x){var on=x===b;x.style.background=on?'#4A382E':'transparent';x.style.color=on?'#FFFCF7':'#6F5B4C';});st.querySelectorAll('[data-show]').forEach(function(d){d.hidden=d.getAttribute('data-show')!==k;});});});})();
document.querySelectorAll('.screen a[href="#"]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();});});

// ================= 下拉重新整理 =================
var PTR_MAX=120,PTR_GO=58,PTR_HOLD=62,ptr=null;// ptr：正在拉或載入中 {page,y,load}
var PTR_SVG='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5" stroke="#EADBC8" stroke-width="2.6"/><path d="M12 3.5a8.5 8.5 0 0 1 8.5 8.5" stroke="#A0623F" stroke-width="2.6"/><circle cx="12" cy="3.5" r="1.9" fill="#8A8259"/></svg>';
function ptrBody(){return live[current]&&current!=='entry'?live[current].querySelector('.body'):null;}
function ptrPaint(y,ease){
  var b=ptrBody();if(!b)return;var scr=b.parentNode,s=scr.querySelector('.ptr');
  if(!s){s=document.createElement('div');s.className='ptr';s.setAttribute('aria-hidden','true');s.innerHTML='<i>'+PTR_SVG+'</i>';scr.appendChild(s);}
  s.style.top=(b.offsetTop+9)+'px';s.classList.toggle('load',!!(ptr&&ptr.load));
  s.style.transition=ease?'':'none';s.style.opacity=Math.min(1,y/40);s.style.transform='translateY('+(Math.min(y,PTR_HOLD)-PTR_HOLD)*.45+'px) scale('+(.6+.4*Math.min(1,y/PTR_GO))+')';
  s.firstChild.style.transform='rotate('+y*5+'deg)';
  [].forEach.call(b.children,function(c){c.style.transition=ease?'transform .5s cubic-bezier(.215,.61,.355,1)':'none';c.style.transform=y?'translateY('+y+'px)':(ease?'translateY(0)':'');});
}
function ptrClear(){var b=ptrBody();if(!b||ptr)return;[].forEach.call(b.children,function(c){c.style.transition=c.style.transform='';});var s=b.parentNode.querySelector('.ptr');if(s)s.remove();}
function ptrEnd(){ptr=null;ptrPaint(0,true);setTimeout(ptrClear,540);}
// 線上有新版就順便換新（加到主畫面的 App 不會自己更新）
function newVersion(){
  return fetch('index.html?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.ok?r.text():'';}).then(function(t){
    var a=(t.match(/app\.js\?v=(\d+)/)||[])[1],s=document.querySelector('script[src*="app.js?v="]'),b=s&&(s.src.match(/v=(\d+)/)||[])[1];
    return !!(a&&b&&+a>+b)&&a;
  }).catch(function(){return false;});
}
function syncWait(){return new Promise(function(done){var n=0;(function f(){if(!syncBusy||n++>150)done();else setTimeout(f,100);})();});}
function ptrRun(){
  var page=current,before={},newer=null;S.customers.forEach(function(c){before[c.id]=JSON.stringify(c);});
  ptr={page:page,load:true};ptrPaint(PTR_HOLD,true);
  var wait=new Promise(function(r){setTimeout(r,800);}),
    sync=syncCfg?syncWait().then(syncNow).then(syncWait):Promise.resolve(),
    ver=Promise.race([newVersion(),new Promise(function(r){setTimeout(function(){r(false);},4000);})]).then(function(v){newer=v;});
  Promise.all([wait,sync,ver]).catch(function(){}).then(function(){
    if(newer&&syncIdle()){var tried='';try{tried=sessionStorage.getItem('fang-ver');sessionStorage.setItem('fang-ver',newer);}catch(e){tried=newer;}if(tried!==newer){location.reload();return;}}
    if(!ptr||!ptr.load)return;
    if(current!==page){ptr=null;return;}
    if(!modalState)render();
    ptrPaint(PTR_HOLD);void ptrBody().offsetWidth;ptrEnd();
    if(page==='list')setTimeout(function(){ptrGlow(before);},260);
    toast(!syncCfg?'整理好了，資料只在這台':syncState?syncState:syncHeld?'兩台都改過，要選一份':'已是最新');
  });
}
// 有更新的客人亮一下；都沒變就亮最新加的那位
function ptrGlow(before){
  var cards=[].slice.call(live.list.querySelectorAll('article[data-id]')),hit=cards.filter(function(a){var c=byId(a.dataset.id);return c&&before[c.id]!==JSON.stringify(c);});
  if(!hit.length&&cards.length)hit=[cards.reduce(function(p,q){return (byId(q.dataset.id).created||0)>(byId(p.dataset.id).created||0)?q:p;})];
  hit.forEach(function(a){a.classList.add('glow');});
}
(function(){
  var g=null,stop=false;
  function start(x,y,t){
    g=null;var b=ptrBody();if(!b||ptr||modalState||!b.contains(t)||b.scrollTop>0)return;
    if(t.closest('input,textarea,select,.wheel'))return;g={x:x,y:y,on:false,d:0};
  }
  function move(x,y,e){
    if(!g)return;var dx=x-g.x,dy=y-g.y;
    if(!g.on){if(Math.abs(dx)<4&&Math.abs(dy)<4)return;if(dy<=0||Math.abs(dx)>dy){g=null;return;}g.on=true;ptr={page:current};}
    if(e.cancelable)e.preventDefault();
    g.d=PTR_MAX*(1-Math.exp(-Math.max(0,dy)/170));ptrPaint(g.d);
  }
  function end(cancel){if(!g)return;var h=g;g=null;if(!h.on)return;stop=true;setTimeout(function(){stop=false;},60);if(!cancel&&h.d>=PTR_GO)ptrRun();else ptrEnd();}
  frame.addEventListener('touchstart',function(e){if(e.touches.length>1){end(true);return;}start(e.touches[0].clientX,e.touches[0].clientY,e.target);},{passive:true});
  frame.addEventListener('touchmove',function(e){move(e.touches[0].clientX,e.touches[0].clientY,e);},{passive:false});
  frame.addEventListener('touchend',function(){end();});frame.addEventListener('touchcancel',function(){end(true);});
  // 電腦上用滑鼠拖也可以
  frame.addEventListener('mousedown',function(e){if(e.button===0)start(e.clientX,e.clientY,e.target);});
  window.addEventListener('mousemove',function(e){if(g&&!e.buttons){end(true);return;}move(e.clientX,e.clientY,e);});window.addEventListener('mouseup',function(){end();});
  // 拉完放開不要變成點到客人
  frame.addEventListener('click',function(e){if(stop){stop=false;e.preventDefault();e.stopPropagation();}},true);
})();

// ================= 動作 =================
function newId(){return 'c'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);}
function saveDraft(){
  var d=ui.draft;
  if(!d.name.trim()&&!d.msg.trim()&&!d.cands.length){toast('先貼上訊息或填名字');return false;}
  snap('新增 '+(d.name.trim()||'客人'));
  var nm=draftMonth(),no=nextNum(nm);S.nos[nm]=no;S.nextNo=Math.max(S.nextNo||1,no+1);
  var c={id:newId(),no:no,nm:nm,name:d.name.trim()||('客人 '+no),isNew:d.isNew,paid:!!d.paid,parts:d.parts.slice(),types:d.types.slice(),ext:d.types.indexOf('延甲')>-1?(d.ext||1):0,note:d.note.trim(),msg:d.msg,cands:d.cands.map(function(x){return x.x?{d:x.d,t:x.t,r:x.r,x:true}:{d:x.d,t:x.t,r:x.r};}),days:(d.days||[]).slice(),a:null,st:'todo',created:Date.now()};
  if(d.pick!=null){var st=candState(c,c.cands[d.pick]);if(st.k==='free'){c.a={d:c.cands[d.pick].d,s:st.s,t:st.t,i:d.pick};c.tried=true;}}
  S.customers.push(c);rememberPerson(c);save();
  toast(c.a?'No.'+noText(c)+' '+c.name+' 排在 '+fmtD(c.a.d)+' '+c.a.t:'No.'+noText(c)+' '+c.name+(c.cands.length?' 存好了，等「自動排定」':' 存好了，還沒選時段'),true);
  return true;
}
function onDraftMsg(text){
  var d=ui.draft,p=parseMsg(text),old=d.cands,pk=d.pick==null?null:old[d.pick];d.msg=text;
  // 只寫日期、沒寫時間的先空著，讓她自己點。
  // own：1＝訊息裡的日期、她點過（照她點的，不再跟著訊息變）；2＝她自己帶進來的日期（一直留著，訊息有寫時間就再加上去）
  var said=candDays(p.cands),keep=Object.keys(d.own).filter(function(k){return d.own[k]===2;});
  d.days=keep.concat(said.filter(function(k){return keep.indexOf(k)<0;}));
  // auto：從「當天加客人」進來時先幫她選的空位。訊息裡那天有寫時間就用訊息的，沒寫就留著
  var au=d.auto,use=au&&!p.cands.some(function(x){return x.d===au.d&&(x.t||x.r!=='all'||x.any);});
  var mine=(use?[au]:[]).concat(old.filter(function(x){return x!==au;})).filter(function(x){return d.own[x.d]===2?x.hand:d.own[x.d]&&said.indexOf(x.d)>-1;});
  d.cands=mine.concat(expandCands(p.cands.filter(function(x){return d.own[x.d]!==1&&(x.t||x.r!=='all'||x.any);})).filter(function(x){return !candAt(mine,x.d,slotOf(x.t,x.d));}));
  d.pick=null;if(pk)d.cands.forEach(function(x,i){if(x.d===pk.d&&x.t===pk.t)d.pick=i;});if(use&&d.pick==null)d.pick=0;
  if(!d.nameTouched)d.name=p.name;
  if(p.parts.length)d.parts=p.parts;
  if(p.isNew!=null)d.isNew=p.isNew;
  if(p.types.length)d.types=p.types;
  if(p.ext)d.ext=p.ext;
}
function refreshEntry(){
  var r=live.entry;r.querySelector('[data-part="slots"]').innerHTML=entrySlots();r.querySelector('[data-part="opts"]').innerHTML=entryOpts();r.querySelector('[data-part="no"]').innerHTML=draftNo();
  var n=r.querySelector('[data-f="name"]');if(n&&n.value!==ui.draft.name)n.value=ui.draft.name;
}
function toggleIn(arr,v){var i=arr.indexOf(v);if(i>-1)arr.splice(i,1);else arr.push(v);}
function act(label,fn,undoToast){snap(label);fn();save();if(undoToast)toast(undoToast,true);}
function readAdd(prefix,root){var dv=root.querySelector('[data-f="'+prefix+'D"]').value,tv=root.querySelector('[data-f="'+prefix+'T"]').value||'10:00';if(!dv)return null;tv=fromMin(Math.round(toMin(tv)/15)*15);return {d:dv,t:tv,r:null};}
var handlers={
  undo:function(){undo();return 'none';},
  tab:function(el){
    var a=LTABS.indexOf(ui.tab),b=LTABS.indexOf(el.dataset.v),bd=live.list.querySelector('.list-body');if(a===b)return 'none';
    lghost={el:bd.querySelector('.paper').cloneNode(true),top:bd.scrollTop,d:b>a?1:-1};ui.tab=el.dataset.v;ui.open=null;
  },
  dd:function(el){var was=ddOpen&&ddOpen.b===el;ddClose();if(!was)ddShow(el);return 'none';},
  ddPick:function(el){var D=DD[el.dataset.id],b=dlg.querySelector('.ddb[data-id="'+el.dataset.id+'"]');D.val=el.dataset.v;if(b)b.firstChild.textContent=el.textContent;ddClose(true);D.pick(el.dataset.v);return 'none';},
  toggleAdj:function(el){var id=el.dataset.id;ui.open=ui.open===id?null:id;ui.wheelSnap=null;},
  closeAdj:function(){ui.open=null;ui.wheelSnap=null;},
  nudge:function(el){var c=byId(el.dataset.id);if(!c||!c.a)return;var v=+el.dataset.v;act('微調 '+c.name+' 時間',function(){c.a.t=fromMin(toMin(c.a.t)+v);});},
  paid:function(el){var c=byId(el.dataset.id);act(c.name+' 收到訂金',function(){c.paid=true;},'已記下 '+c.name+' 收到訂金');},
  copyConfirm:function(el){var c=byId(el.dataset.id);copy(msgConfirm(c),'確認訊息已複製，貼到 LINE 給 '+c.name);},
  toWait:function(el){var c=byId(el.dataset.id);moveOut(c.id,'wait');act(c.name+' 移到待客回覆',function(){c.st='wait';c.sent=Date.now();ui.open=null;},c.name+' 移到「待客回覆」');},
  copyFull:function(el){var c=byId(el.dataset.id);copy(msgFull(c),'已複製，貼到 LINE 給 '+c.name);},
  toDone:function(el){var c=byId(el.dataset.id);moveOut(c.id,'done');act(c.name+' 預約完成',function(){c.st='done';ui.open=null;},c.name+' 預約完成');},
  toTodo:function(el){var c=byId(el.dataset.id);moveOut(c.id,'main');act(c.name+' 退回待我處理',function(){c.st='todo';c.sent=null;ui.open=null;},c.name+' 退回「待我處理」');},
  toWaitBack:function(el){var c=byId(el.dataset.id);moveOut(c.id,'wait');act(c.name+' 退回待客回覆',function(){c.st='wait';c.sent=c.sent||Date.now();ui.open=null;},c.name+' 退回「待客回覆」');},
  release:function(el){var c=byId(el.dataset.id);moveOut(c.id,'main');copy(msgRelease(c),'釋出通知已複製');act('釋出 '+c.name+' 的時段',function(){c.a=null;c.st='todo';c.released=true;c.tried=true;},'已釋出 '+c.name+' 的時段');},
  autoAll:function(){
    var todo=S.customers.filter(function(c){return c.st==='todo'&&!c.a;}).sort(byNew);
    if(!todo.length){toast('沒有還沒排的客人');return;}
    var none=todo.filter(function(c){return !c.cands.length;}).length;todo=todo.filter(function(c){return c.cands.length;});
    if(!todo.length){toast(none+' 位還沒選時段，先點客人選時間');return;}
    snap('自動排定');var n=0,f=0;
    todo.forEach(function(c){c.tried=true;if(assignFirst(c)){c.released=false;n++;}else f++;});
    save();toast('排好 '+n+' 位'+(f?'，'+f+' 位都沒空':'')+(none?'，'+none+' 位還沒選時段':''),true);
  },
  newEntry:function(el){ui.draft=blankDraft();fabMorph(el);return 'none';},
  closeEntry:function(){go('list');return 'none';},
  paste:function(){if(navigator.clipboard&&navigator.clipboard.readText){navigator.clipboard.readText().then(function(t){onDraftMsg(t);live.entry.querySelector('[data-f="msg"]').value=t;refreshEntry();},function(){toast('請長按文字框，選「貼上」');});}else toast('請長按文字框，選「貼上」');return 'none';},
  dpick:function(el){var i=+el.dataset.i;ui.draft.pick=ui.draft.pick===i?null:i;},
  pickPerson:function(el){var d=ui.draft,p=null;custBook().forEach(function(x){if(x.name===el.dataset.v)p=x;});if(!p)return 'none';d.name=p.name;d.nameTouched=true;d.picked=true;d.nameFocus=false;d.isNew=false;d.paid=false;if(p.parts&&p.parts.length)d.parts=p.parts.slice();if(p.types)d.types=p.types.slice();d.ext=p.ext||0;refreshEntry();refreshSuggest();toast('帶入舊客 '+p.name+' 的資料');return 'none';},
  dslot:function(el){var o=ui.draft.own;ui.draft.auto=null;o[el.dataset.d]=o[el.dataset.d]||1;tapSlot(ui.draft,el.dataset.d,el.dataset.s,draftCust());var h=candAt(ui.draft.cands,el.dataset.d,el.dataset.s);if(h)ui.draft.cands[h.i].hand=true;},
  eSlot:function(el){var e=ui.edit,prev=e.a?e.cands[e.a.i]:null,o={cands:e.cands,pick:e.a?e.a.i:null};
    if(e.a&&e.st!=='todo'){var h=candAt(e.cands,el.dataset.d,el.dataset.s);if(h&&h.i===e.a.i&&!confirm('取消敲定的時間？'+e.name+' 會移回「待我處理」。\n只想改時間的話，用下面的滾輪微調就好。'))return 'none';}
    if(!tapSlot(o,el.dataset.d,el.dataset.s,e))return 'none';e.cands=o.cands;
    if(o.pick==null){if(e.a){e.a=null;e.st='todo';}}
    else if(e.a&&o.cands[o.pick]===prev)e.a.i=o.pick;
    else{var x=o.cands[o.pick],st=candState(e,x);if(st.k==='free'){e.a={d:x.d,s:st.s,t:st.t,i:o.pick};e.tried=true;}}
    return 'modal';},
  dremove:function(el){ui.draft.cands.splice(+el.dataset.i,1);ui.draft.pick=null;},
  dAddOpen:function(){ui.draft.addOpen=!ui.draft.addOpen;},
  dAdd:function(){var x=readAdd('d',live.entry);if(x){x.hand=true;ui.draft.own[x.d]=2;if(ui.draft.days.indexOf(x.d)<0)ui.draft.days.push(x.d);var h=candAt(ui.draft.cands,x.d,slotOf(x.t,x.d));if(h){ui.draft.cands[h.i].t=x.t;ui.draft.cands[h.i].hand=true;}else ui.draft.cands.push(x);ui.draft.addOpen=false;}},
  dNew:function(el){ui.draft.isNew=el.dataset.v==='1';},
  dPart:function(el){ui.draft.parts=[el.dataset.v];},
  dType:function(el){toggleIn(ui.draft.types,el.dataset.v);if(ui.draft.types.indexOf('延甲')>-1&&!ui.draft.ext)ui.draft.ext=1;},
  dExt:function(el){ui.draft.ext=Math.max(1,Math.min(10,(ui.draft.ext||1)+ +el.dataset.v));},
  saveDone:function(){if(saveDraft())savedStamp(function(){ui.tab='main';go('list');});return 'none';},
  saveNext:function(){if(saveDraft())savedStamp(function(){render();var b=live.entry.querySelector('.body');if(b){b.scrollTop=0;rise([].slice.call(b.children),{dist:10,ms:360,step:40});}stamp3(live.entry.querySelector('[data-part="no"]'),-10,320);});return 'none';},
  flexOpen:function(){ui.flex=!ui.flex;var b=dlg.querySelector('.dlg-body');if(b)b.scrollTop=0;return 'modal';},
  flexNew:function(el){wheelRead('flex');var d=el.dataset.id,t=ui.flexT||'12:00';closeModal(true);ui.draft=blankDraft({d:d,t:t,r:null,x:true});ui.draft.pick=0;go('entry');return 'none';},
  day:function(el){ui.day=el.dataset.v;ui.open=null;ui.flex=false;ui.flexT=null;openModal('day',el.dataset.v);growOpen(el);},
  slotNew:function(el){var p=el.dataset.id.split(' ');closeModal(true);ui.draft=blankDraft({d:p[0],t:slotTime(p[0],p[1]),r:null});ui.draft.pick=0;go('entry');return 'none';},
  dayNew:function(el){var d=el.dataset.id,free=SLOTS.filter(function(s){return slotOpen(d,s)&&!occupant(d,s);});
    // 三個時段都滿了：直接打開彈性時段
    if(!free.length&&!S.off[d]){ui.flex=true;var b=dlg.querySelector('.dlg-body');if(b)b.scrollTop=0;toast('時段都滿了，可以用彈性時段插一位');return 'modal';}
    closeModal(true);ui.draft=blankDraft(free.length&&!S.off[d]?{d:d,t:slotTime(d,free[0]),r:null}:null);if(free.length&&!S.off[d]){ui.draft.pick=0;ui.draft.auto=ui.draft.cands[0];}go('entry');return 'none';},
  month:function(el){monthGo(+el.dataset.v);if(current==='stats')setTimeout(countUp,0);},
  closeModal:function(){closeModal();return 'none';},
  twOpen:function(){ui.tw=ui.tw||{};ui.tw.open=!ui.tw.open;return 'modal';},
  twSlot:function(el){ui.tw.s=el.dataset.v;ui.tw.t=null;return 'modal';},
  twSave:function(){
    wheelRead('tw');var w=ui.tw,t=w.t,i=SLOTS.indexOf(w.s),old=slotTime(w.d,w.s);if(!t||t===old){toast('時間沒有變，滾一下再套用');return 'none';}
    // 不能跑到前後的時段，不然分不出是哪一格
    var a=SLOTS[i-1],b=SLOTS[i+1];
    if(a&&toMin(t)<=Math.max(toMin(a),toMin(slotTime(w.d,a)))||b&&toMin(t)>=Math.min(toMin(b),toMin(slotTime(w.d,b)))){toast(w.s+' 要排在'+(a?' '+slotTime(w.d,a)+' 之後':'')+(b?' '+slotTime(w.d,b)+' 之前':''));return 'none';}
    act(fmtD(w.d)+' '+old+' 改成 '+t,function(){setSlotTime(w.d,w.s,t);});w.t=null;render();toast(fmtD(w.d)+' '+old+' 改成 '+t);return 'modal';},
  twBack:function(el){var p=el.dataset.id.split(' ');act(fmtD(p[0])+' 改回 '+p[1],function(){setSlotTime(p[0],p[1],p[1]);});if(ui.tw)ui.tw.t=null;render();return 'modal';},
  exportOpen:function(){ui.tw=null;openModal('export');return 'none';},
  copyRelease:function(el){var c=byId(el.dataset.id);copy(msgRelease(c),'釋出通知已複製，貼到 LINE 給 '+c.name);return 'none';},
  copyRemind:function(el){var c=byId(el.dataset.id);if(shopMiss(tplBody('remind')))return 'none';copy(fillTpl(tplBody('remind'),c),'提醒已複製，貼到 LINE 給 '+c.name);c.remind=tomorrowStr();save();},
  tplMode:function(){ui.tplEdit=!ui.tplEdit;},
  tplCopy:function(el){var i=+el.dataset.id,x=S.tpls[i];if(shopMiss(x.body))return 'none';if(hasCustTag(x.body)){openModal('pickCust',i);return 'none';}copy(fillTpl(x.body,null),x.name+' 已複製');return 'none';},
  tplCopyFor:function(el){var x=S.tpls[modalState.arg],c=byId(el.dataset.id);copy(fillTpl(x.k==='off'?x.body.replace(/\{日期\}/g,offHits(c).map(function(d){return fmtD(d,true);}).join('、')):x.body,c),x.name+' 已複製，貼到 LINE 給 '+c.name);closeModal();return 'none';},
  tplCopyBlank:function(){var x=S.tpls[modalState.arg];copy(fillTpl(x.body,null),x.name+' 已複製');closeModal();return 'none';},
  tplEdit:function(el){var i=+el.dataset.id;if(!ui.tplEdit){handlers.tplCopy(el);return 'none';}ui.tpl=clone(S.tpls[i]);openModal('tpl',i);return 'none';},
  tplNew:function(){ui.tpl={k:'u'+Date.now().toString(36),name:'新範本',body:''};openModal('tpl',null);return 'none';},
  tplTag:function(el){var ta=dlg.querySelector('[data-f="tBody"]'),tag='{'+el.dataset.v+'}';if(!ta)return 'none';var a=ta.selectionStart,b=ta.selectionEnd;if(a==null){a=b=ta.value.length;}ta.value=ta.value.slice(0,a)+tag+ta.value.slice(b);ui.tpl.body=ta.value;ta.focus();ta.setSelectionRange(a+tag.length,a+tag.length);return 'none';},
  tplSave:function(){var i=modalState.arg,x=ui.tpl;if(!x.name.trim()){toast('先取個名稱');return 'none';}x.name=x.name.trim();if(i==null)S.tpls.push(x);else{var was=S.tpls[i];if(was.body!==x.body)x.old={name:was.name,body:was.body};S.tpls[i]=x;}save();closeModal();render();toast('範本存好了');return 'none';},
  tplReset:function(){var x=ui.tpl;if(!confirm('把這則範本換回預設的字？按「儲存」才會真的換掉。'))return 'none';DEFAULT_TPLS.forEach(function(d){if(d.k===x.k){x.body=d.body;x.name=d.name;}});return 'modal';},
  tplOld:function(){var x=ui.tpl,o=x.old;x.body=o.body;x.name=o.name;return 'modal';},
  shopOpen:function(){openModal('shop');return 'none';},
  shopSave:function(){var o={};SHOP.forEach(function(x){o[x[0]]=dlg.querySelector('[data-shop="'+x[0]+'"]').value.trim();});S.shop=o;save();closeModal();render();toast('工作室資料存好了');return 'none';},
  oaOpen:function(){var o=openOpt();ui.oa={day:o.day,time:o.time,ex:clone(o.ex),m:S.month};openModal('oa');return 'none';},
  oaMonth:function(el){var p=ui.oa.m.split('-'),d=new Date(+p[0],+p[1]-1+(+el.dataset.v),1);ui.oa.m=d.getFullYear()+'-'+pad(d.getMonth()+1);return 'modal';},
  oaBack:function(){delete ui.oa.ex[ui.oa.m];return 'modal';},
  oaSave:function(){var o=ui.oa;S.openAt={day:o.day,time:o.time,ex:o.ex};save();closeModal();render();toast('開放時間存好了');return 'none';},
  tplDel:function(){var i=modalState.arg;if(!confirm('刪掉「'+S.tpls[i].name+'」這個範本？'))return 'none';S.tpls.splice(i,1);save();closeModal();render();return 'none';},
  noticeOpen:function(){openModal('notice');return 'none';},
  noticeSave:function(){saveCanvas('notice-canvas','FANG-NAILS-預約須知.png','FANG NAILS 預約須知');return 'none';},
  expTone:function(el){return setTone(expOpt(),el);},
  noticeTone:function(el){return setTone(noticeOpt(),el);},
  noticeTheme:function(el){noticeOpt().theme=el.dataset.v;save();return 'modal';},
  noticeBgClear:function(){if(!imgSafe('notice'))return 'none';try{localStorage.removeItem(NBGKEY);}catch(e){}noticeBg=null;imgChanged(NBGKEY);paintModal();return 'none';},
  noticeReset:function(){if(!confirm('把須知文字換回預設？之後按「換回上一版」可以拿回現在的字。'))return 'none';var was=noticeOpt();S.notice=clone(NOTICE_DEFAULT);S.notice.theme=was.theme;S.notice.tone=was.tone;S.notice.old={title:was.title,items:was.items,foot:was.foot};save();return 'modal';},
  noticeOld:function(){var n=noticeOpt(),o=n.old;n.old={title:n.title,items:n.items,foot:n.foot};n.title=o.title;n.items=o.items;n.foot=o.foot;save();return 'modal';},
  expSave:function(){exportSave();return 'none';},
  expBooked:function(el){expOpt().booked=el.dataset.v;expOpt().hide=el.dataset.v==='hide';save();return 'modal';},
  expTheme:function(el){expOpt().theme=el.dataset.v;save();return 'modal';},
  bgClear:function(){if(!imgSafe('bg'))return 'none';try{localStorage.removeItem(BGKEY);}catch(e){}bgImg=null;imgChanged(BGKEY);paintModal();return 'none';},
  statOpen:function(el){openModal('stat',el.dataset.v);return 'none';},
  statTab:function(el){ui.statTab=el.dataset.v;setTimeout(barGrow,0);},
  typesOpen:function(){ui.tsel=null;ui.tren=null;openModal('types');return 'none';},
  typeAdd:function(){var x=dlg.querySelector('[data-f="typeNew"]');tagAdd(x.value);x.focus();return 'none';},
  typeDel:function(el){tagDel(el.dataset.v);return 'none';},
  typePick:function(el){ui.tren=null;ui.tsel=ui.tsel===el.dataset.v?null:el.dataset.v;tagSync();return 'none';},
  typeRen:function(){ui.tren=ui.tsel;tagSync();var x=dlg.querySelector('[data-f="typeRen"]');if(x){x.focus();x.select();}return 'none';},
  typeRenOk:function(){tagRen();return 'none';},
  typeRenNo:function(){ui.tren=null;tagSync();return 'none';},
  typeUp:function(el){
    var t=ui.tsel,i=S.types.indexOf(t),n=+el.dataset.id,j=i+n;if(i<0||j<0||j>=S.types.length)return 'none';var a=tagEl(t),b=tagEl(S.types[j]),p=[a,b].map(function(x){return x.getBoundingClientRect();});
    act('調整標籤順序',function(){S.types.splice(i,1);S.types.splice(j,0,t);});b.parentNode.insertBefore(a,n<0?b:b.nextSibling);
    [a,b].forEach(function(x,k){var r=x.getBoundingClientRect();mo(x,[{transform:'translate('+(p[k].left-r.left)+'px,'+(p[k].top-r.top)+'px)'},{transform:'none'}],{duration:260,easing:'cubic-bezier(.3,.8,.3,1)'});});
    tagSync();render();return 'none';
  },
  typeReset:function(){act('恢復預設標籤',function(){Object.keys(ROLE0).forEach(function(k){if(role(k)!==ROLE0[k])retag(role(k),ROLE0[k]);});S.roles=undefined;S.types=DEFAULT_TYPES.slice();},'已恢復預設標籤');ui.tsel=null;ui.tren=null;render();return 'modal';},
  icsPending:function(){openModal('sync');return 'none';},
  syncConnect:function(){
    var u=dlg.querySelector('[data-f="syncUrl"]').value.trim(),k=dlg.querySelector('[data-f="syncKey"]').value.trim(),h=u.indexOf('#');
    if(h>-1){k=k||u.slice(h+1);u=u.slice(0,h);}
    if(!/^https:\/\/script\.google\.com\/.+\/exec$/.test(u)){toast('網址要是 script.google.com 開頭、/exec 結尾');return 'none';}
    if(!k){toast('還沒填連線密碼');return 'none';}
    var cfg={url:u,key:k,rev:0,hash:''};toast('連線中…');
    syncCall(cfg,{action:'pull',rev:0}).then(function(r){if(!r.ok){toast(syncErrText(r));return;}syncCfg=cfg;syncHeld=null;syncState='';syncStore();if(modalState&&modalState.kind==='sync')paintModal();toast('連上了');syncNow();});
    return 'none';},
  galMode:function(){ui.galDel=!ui.galDel;return 'modal';},
  galPick:function(el){
    var h=el.dataset.id,n=el.dataset.v,o=n==='bg'?'notice':'bg',cfg=syncCfg;if((S.img||{})[n]===h&&imgHash(n)===h||!imgSafe(n))return 'none';
    var use=function(t){if(!imgPut(n,t)){toast('手機空間不夠，放不下這張');return;}imgChanged(SYNCIMG[n]);if(modalState)paintModal();};
    if(imgHash(o)===h){use(imgLocal(o));return 'none';}
    toast('下載中…');syncCall(cfg,{action:'getImage',hash:h}).then(function(r){
      if(syncCfg!==cfg)return;if(!r.ok){toast(syncErrText(r));return;}
      if(syncHash(r.data||'')!==h){toast('雲端還沒有這張，等另一台傳完再試');return;}
      cfg.up=cfg.up||{};cfg.up[h]=1;syncStore();use(r.data);});
    return 'none';},
  galDel:function(el){
    var h=el.dataset.id,cfg=syncCfg,used=Object.keys(SYNCIMG).filter(function(n){return (S.img||{})[n]===h;});
    if(!confirm(used.length?'這張正在使用，刪掉後會變回預設底色。要刪嗎？':'刪掉這張背景？'))return 'none';
    syncCall(cfg,{action:'delImage',hash:h}).then(function(r){
      if(syncCfg!==cfg)return;if(!r.ok){toast(syncErrText(r));return;}
      if(cfg.up)delete cfg.up[h];syncStore();S.gallery=(S.gallery||[]).filter(function(x){return x.h!==h;});
      used.forEach(function(n){imgPut(n,'');S.img[n]='';});save();if(modalState)paintModal();toast('刪掉了');});
    return 'none';},
  syncGo:function(){syncNow();return 'none';},
  syncCode:function(){copy(syncCfg.url+'#'+syncCfg.key,'連線碼已複製，只傳給自己的裝置');return 'none';},
  syncOff:function(){if(!confirm('中斷連線？這台的資料會留著，但不再同步。'))return 'none';clearTimeout(syncT);syncCfg=null;syncHeld=null;syncState='';syncStore();return 'modal';},
  syncMine:function(){syncCfg.rev=syncHeld.rev;syncCfg.checked=true;syncCfg.hash='';syncHeld=null;syncStore();closeModal();syncNow();return 'none';},
  syncTheirs:function(){var h=syncHeld;syncHeld=null;closeModal();if(syncApply(h.data,h.rev,h.again))toast('已換成試算表的資料');return 'none';},
  icsKind:function(el){var l=icsGroups()[el.dataset.id].todo.sort(byTime);openIcs(l,'fang-'+el.dataset.id+'.ics');paintModal();render();toast('加入時選「'+calName(el.dataset.id)+'」');return 'none';},
  icsKindAll:function(el){var l=icsGroups()[el.dataset.id].all.sort(byTime);openIcs(l,'fang-'+el.dataset.id+'.ics');paintModal();toast('加入時選「'+calName(el.dataset.id)+'」');return 'none';},
  calSetupDone:function(){S.calSetup=true;save();return 'modal';},
  colorsOpen:function(){closeModal(true);colOpen('old');openModal('colors');return 'none';},
  colPick:function(el){colOpen(ui.col&&ui.col.k===el.dataset.id?null:el.dataset.id);return 'modal';},
  colSet:function(el){colHex(el.dataset.v);return 'none';},
  icsBack:function(){closeModal(true);openModal('sync');return 'none';},
  colorsReset:function(){act('恢復預設顏色',function(){KINDS.forEach(function(k){S.colors[k[0]]=k[2];});});if(ui.col)colOpen(ui.col.k);render();return 'modal';},
  icsAll:function(){openModal('sync');return 'none';},
  icsGo:function(){openIcs(icsList(),'fang-nails-'+S.month+'.ics');closeModal();return 'none';},
  icsShare:function(){shareIcs(icsList(),'fang-nails-'+S.month+'.ics');return 'none';},
  icsOne:function(el){var c=byId(el.dataset.id);openIcs([c],'fang-'+c.name+'.ics');toast('加入時選「'+calName(icsKind(c))+'」');return 'none';},
  // ---- 客人詳細 ----
  detail:function(el){var c=byId(el.dataset.id);if(!c)return 'none';if(modalState)closeModal(true);ui.edit=clone(c);expandEdit(ui.edit);openModal('detail');return 'none';},
  eNew:function(el){ui.edit.isNew=el.dataset.v==='1';return 'modal';},
  ePart:function(el){ui.edit.parts=[el.dataset.v];return 'modal';},
  eType:function(el){toggleIn(ui.edit.types,el.dataset.v);if(ui.edit.types.indexOf('延甲')>-1&&!ui.edit.ext)ui.edit.ext=1;return 'modal';},
  eExt:function(el){ui.edit.ext=Math.max(1,Math.min(10,(ui.edit.ext||1)+ +el.dataset.v));return 'modal';},
  eSt:function(el){var v=el.dataset.v;if(v!=='todo'&&!ui.edit.a)return 'none';ui.edit.st=v;if(v==='wait'&&!ui.edit.sent)ui.edit.sent=Date.now();return 'modal';},
  eNudge:function(el){if(ui.edit.a)ui.edit.a.t=fromMin(toMin(ui.edit.a.t)+ +el.dataset.v);return 'modal';},
  ePick:function(el){var i=+el.dataset.id,st=candState(ui.edit,ui.edit.cands[i]);if(st.k==='free'){ui.edit.a={d:ui.edit.cands[i].d,s:st.s,t:st.t,i:i};ui.edit.tried=true;}return 'modal';},
  eUnassign:function(){ui.edit.a=null;ui.edit.st='todo';return 'modal';},
  eDelCand:function(el){var i=+el.dataset.id,e=ui.edit;e.cands.splice(i,1);if(e.a){if(e.a.i===i){e.a=null;e.st='todo';}else if(e.a.i>i)e.a.i--;}return 'modal';},
  eAddOpen:function(){ui.edit.addOpen=!ui.edit.addOpen;return 'modal';},
  eAdd:function(){var x=readAdd('e',dlg),e=ui.edit;if(x){e.addOpen=false;var h=candAt(e.cands,x.d,slotOf(x.t,x.d));if(h){e.cands[h.i].t=x.t;if(e.a&&e.a.i===h.i)e.a.t=x.t;}else e.cands.push(x);}return 'modal';},
  eCopy:function(){copy(msgConfirm(ui.edit),'確認訊息已複製，貼到 LINE 給 '+ui.edit.name);return 'none';},
  eIcs:function(){var c=byId(ui.edit.id);if(!c||!c.a){toast('先儲存再匯入');return 'none';}openIcs([c],'fang-'+c.name+'.ics');toast('加入時選「'+calName(icsKind(c))+'」');return 'none';},
  eDelete:function(){var e=ui.edit,c=byId(e.id);if(!c)return 'none';if(!confirm('刪除 '+c.name+'？之後可以按「復原」找回來。'))return 'none';act('刪除 '+c.name,function(){S.customers=S.customers.filter(function(x){return x!==c;});},'已刪除 '+c.name);closeModal();render();return 'none';},
  eSave:function(){
    var e=ui.edit,c=byId(e.id);if(!c){closeModal();return 'none';}
    e.name=(e.name||'').trim()||c.name;
    if(e.a&&e.a.s!=='x'){var oc=occupant(e.a.d,e.a.s,c);if(oc){toast(fmtD(e.a.d)+' '+e.a.s+' 已經是 '+oc.name+' 的');return 'none';}}
    if(e.types.indexOf('延甲')<0)e.ext=0;else e.ext=e.ext||1;
    act('編輯 '+c.name,function(){['name','isNew','paid','parts','types','ext','note','cands','a','st','sent','tried'].forEach(function(k){c[k]=clone(e[k]===undefined?null:e[k]);});},'已儲存 '+c.name);
    closeModal();render();return 'none';
  }
};
// 開關（滑動動畫跑完再更新內容）
var switchHandlers={
  swOff:function(id,on){var d=id;var who=S.customers.filter(function(c){return c.a&&c.a.d===d;});
    if(on&&who.length&&!confirm(fmtD(d)+' 已經有 '+who.map(function(c){return c.name;}).join('、')+'，還是要設成休假嗎？她們會移回「待我處理」。'))return false;
    act(fmtD(d)+(on?' 設成休假':' 取消休假'),function(){if(on){S.off[d]=true;who.forEach(function(c){c.a=null;c.st='todo';c.tried=true;});}else delete S.off[d];});},
  swSlot:function(id,on){var p=id.split(' '),oc=occupant(p[0],p[1]);
    if(!on&&oc&&!confirm(p[1]+' 已經有 '+oc.name+'，關掉會把她移回「待我處理」，確定嗎？'))return false;
    act(fmtD(p[0])+' '+p[1]+(on?' 開放':' 不開放'),function(){setSlotOpen(p[0],p[1],on);if(!on&&oc){oc.a=null;oc.st='todo';oc.tried=true;}});},
  dPaid:function(id,on){ui.draft.paid=on;},
  ePaid:function(id,on){ui.edit.paid=on;},
  expSpill:function(id,on){expOpt().spill=on;save();drawExport();return 'keep';},
  expUpd:function(id,on){expOpt().upd=on;save();drawExport();return 'keep';},
  expWm:function(id,on){expOpt().wm=on;save();drawExport();return 'keep';},
  icsWait:function(id,on){ui.icsWait=on;}
};
if(DEMO)['syncConnect','icsGo','icsShare','icsOne','icsKind','icsKindAll'].forEach(function(k){handlers[k]=function(){toast('示範用的假資料，不會放進行事曆');return 'none';};});
function flipSwitch(el){
  var on=el.getAttribute('aria-checked')!=='true',h=switchHandlers[el.dataset.act];
  el.setAttribute('aria-checked',on?'true':'false');
  el.classList.remove('anim');void el.offsetWidth;el.classList.add('anim');
  var r=h?h(el.dataset.id,on):null;
  if(r===false){setTimeout(function(){el.setAttribute('aria-checked',on?'false':'true');},10);return;}
  setTimeout(function(){
    el.classList.remove('anim');
    if(r==='keep')return;
    if(el.dataset.act==='dPaid'){refreshEntry();return;}
    if(modalState&&modalState.kind!=='detail')paintModal();
    else if(modalState&&modalState.kind==='detail'){paintModal();}
    if(current==='calendar'||current==='list'||current==='stats'||current==='messages')render();
  },380);
}
document.addEventListener('click',function(e){
  var g=e.target.closest('[data-go]');
  if(g){e.preventDefault();go(g.dataset.go);return;}
  var el=e.target.closest('[data-act]');if(!el||!handlers[el.dataset.act]&&!switchHandlers[el.dataset.act])return;
  if(el.disabled)return;
  e.preventDefault();
  if(el.getAttribute('role')==='switch'){flipSwitch(el);return;}
  tapped={a:el.dataset.act,id:el.dataset.id};var keep=current,r=handlers[el.dataset.act](el);
  if(r==='none')return;
  if(r==='modal'){paintModal();return;}
  if(dlg.contains(el)&&modalState){paintModal();if(current==='calendar'||current==='list'||current==='stats'||current==='messages')render();return;}
  if(current===keep){if(current==='entry'&&el.dataset.act!=='saveNext')refreshEntry();else render();}
});
mask.addEventListener('click',function(){closeModal();});
document.addEventListener('keydown',function(e){
  if(!modalState)return;
  if(e.key==='Escape'){e.preventDefault();closeModal();return;}
  if(e.key==='Tab'){var f=[].slice.call(dlg.querySelectorAll('button:not([disabled]),input,textarea,select,summary,[tabindex]:not([tabindex="-1"])')).filter(function(x){return x.offsetParent!==null;});if(!f.length)return;var a=f[0],b=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();b.focus();}else if(!e.shiftKey&&document.activeElement===b){e.preventDefault();a.focus();}}
});
document.addEventListener('input',function(e){
  var f=e.target.dataset&&e.target.dataset.f;if(!f)return;
  if(f==='expNote'||f==='expFoot'||f==='expLines'){expOpt()[f.slice(3).toLowerCase()]=e.target.value;save();clearTimeout(window._expT);window._expT=setTimeout(drawExport,150);return;}
  if(f==='hex'){if(ui.col&&e.target.dataset.k===ui.col.k)colHex(e.target.value,false,true);return;}
  if(/^oa/.test(f)&&ui.oa){oaInput(f,e.target.value);return;}
  if(f==='tName'){ui.tpl.name=e.target.value;return;}
  if(f==='tBody'){ui.tpl.body=e.target.value;return;}
  if(f==='nTitle'||f==='nItems'||f==='nFoot'){noticeOpt()[{nTitle:'title',nItems:'items',nFoot:'foot'}[f]]=e.target.value;save();clearTimeout(window._nT);window._nT=setTimeout(drawNotice,150);return;}
  if(f==='eName'){ui.edit.name=e.target.value;return;}
  if(f==='eNote'){ui.edit.note=e.target.value;return;}
  if(current!=='entry')return;
  var d=ui.draft;
  if(f==='msg'){if(e.isComposing)return;onDraftMsg(e.target.value);refreshEntry();}
  else if(f==='name'){d.name=e.target.value;d.nameTouched=true;d.picked=false;d.nameFocus=true;refreshSuggest();}
  else if(f==='note'){d.note=e.target.value;}
});
document.addEventListener('change',function(e){if(e.target.dataset&&e.target.dataset.f==='hex'){if(!ui.col||e.target.dataset.k!==ui.col.k)return;if(!colHex(e.target.value,true)){colPaint();toast('色碼要 6 碼，例如 #9CB59A');}return;}if(e.target.dataset&&e.target.dataset.f==='bgFile'){readBg(e.target.files&&e.target.files[0]);e.target.value='';}if(e.target.dataset&&e.target.dataset.f==='nBgFile'){readBg(e.target.files&&e.target.files[0],NBGKEY,function(im){noticeBg=im;});e.target.value='';}});
document.addEventListener('focusout',function(e){if(current==='entry'&&e.target.dataset&&e.target.dataset.f==='name'){setTimeout(function(){if(ui.draft){ui.draft.nameFocus=false;refreshSuggest();}},250);}});
document.addEventListener('compositionend',function(e){if(current==='entry'&&e.target.dataset&&e.target.dataset.f==='msg'){onDraftMsg(e.target.value);refreshEntry();}});
window.addEventListener('resize',fit);if(window.ResizeObserver)new ResizeObserver(fit).observe(stage);// Android 的狀態列、導覽列高度可能晚一點才算好
window.addEventListener('orientationchange',function(){setTimeout(fit,250);});
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){if(modalState&&modalState.kind==='export')drawExport();if(modalState&&modalState.kind==='notice')drawNotice();});
setInterval(todayTick,60000);document.addEventListener('visibilitychange',todayTick);
setInterval(function(){if((current==='list'&&ui.tab==='wait'&&!ui.open||current==='messages')&&!modalState)render();},60000);
ui.draft=blankDraft();
try{history.replaceState({p:'calendar'},'');}catch(e){}
go('calendar',true);
// 這版以前就放好的背景圖，補上指紋才會一起備份
if(!S.img){S.img={};Object.keys(SYNCIMG).forEach(function(n){S.img[n]=imgHash(n);});save();}
syncReady=true;syncTick();setInterval(syncTick,60000);
window.addEventListener('online',syncTick);document.addEventListener('visibilitychange',syncTick);
window.addEventListener('popstate',function(e){
  if(skipPop){skipPop=false;return;}
  if(modalState){closeModal('pop');return;}
  var st=e.state;if(st&&st.p&&st.p!==current)go(st.p,true);
});
})();
