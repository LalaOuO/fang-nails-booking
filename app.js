(function(){
'use strict';
// ---------- 資料 ----------
var KEY='fang-booking-v1';
var WD=['日','一','二','三','四','五','六'];
var TYPES=['貓眼','暈染','純色','複雜款','卸甲/保養'];
function pad(n){return (n<10?'0':'')+n;}
function nextMonth(){var d=new Date();d.setDate(1);d.setMonth(d.getMonth()+1);return d.getFullYear()+'-'+pad(d.getMonth()+1);}
var S;
try{S=JSON.parse(localStorage.getItem(KEY));}catch(e){S=null;}
if(!S||!S.customers)S={month:nextMonth(),nextNo:1,customers:[],off:{},closed:{}};
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){toast('存不進去，可能是私密瀏覽模式');}}
var ui={tab:'main',open:null,openKind:null,day:null,draft:null};

function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function ym(){var p=S.month.split('-');return {y:+p[0],m:+p[1]};}
function dateObj(d){var p=d.split('-');return new Date(+p[0],+p[1]-1,+p[2]);}
function fmtD(d,withWd){var o=dateObj(d);return (o.getMonth()+1)+'/'+o.getDate()+(withWd?'（'+WD[o.getDay()]+'）':'');}
function toMin(t){var p=t.split(':');return +p[0]*60+ +p[1];}
function fromMin(m){m=((m%1440)+1440)%1440;return pad(Math.floor(m/60))+':'+pad(m%60);}
function baseSlots(d){return dateObj(d).getDay()===0?['10:00','14:00']:['10:00','14:00','17:30'];}
function openSlots(d){if(S.off[d])return [];return baseSlots(d).filter(function(s){return !S.closed[d+' '+s];});}
function occupant(d,s,except){for(var i=0;i<S.customers.length;i++){var c=S.customers[i];if(c!==except&&c.a&&c.a.d===d&&c.a.s===s)return c;}return null;}
function byId(id){for(var i=0;i<S.customers.length;i++)if(S.customers[i].id===id)return S.customers[i];return null;}

// 一個候選時段 → 依序可用的 slot
function candOptions(c){
  var day=baseSlots(c.d);
  if(c.t){
    if(day.indexOf(c.t)>-1)return [{s:c.t,t:c.t}];
    var m=toMin(c.t),best=day[0];day.forEach(function(s){if(toMin(s)<=m)best=s;});
    return [{s:best,t:c.t}];
  }
  if(c.r==='am')return [{s:'10:00',t:'10:00'}];
  if(c.r==='pm')return [{s:'14:00',t:'14:00'}];
  if(c.r==='eve')return day.indexOf('17:30')>-1?[{s:'17:30',t:'17:30'}]:[];
  return day.map(function(s){return {s:s,t:s};});
}
// 候選時段現在的狀態
function candState(cust,c){
  if(S.off[c.d])return {k:'off'};
  var opts=candOptions(c),taken=null;
  for(var i=0;i<opts.length;i++){
    var o=opts[i];if(S.closed[c.d+' '+o.s])continue;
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
function candLabel(c){return fmtD(c.d)+' '+(c.t||{am:'早上',pm:'下午',eve:'晚上',all:'全天'}[c.r]);}
var CIRC='①②③④⑤⑥⑦⑧⑨⑩';

// ---------- 貼上訊息解析 ----------
function parseMsg(text){
  var out={name:'',cands:[],part:null,isNew:null,type:null};
  if(!text)return out;
  var t=text.replace(/：/g,':').replace(/[０-９]/g,function(ch){return String.fromCharCode(ch.charCodeAt(0)-65248);});
  var Y=ym();
  var re=/(\d{1,2})\s*[\/月]\s*(\d{1,2})\s*[日號号]?/g,m,hits=[];
  while((m=re.exec(t))){
    var mo=+m[1],da=+m[2];if(mo<1||mo>12||da<1||da>31)continue;
    hits.push({mo:mo,da:da,i:m.index,end:re.lastIndex});
  }
  hits.forEach(function(h,k){
    var seg=t.slice(h.end,k+1<hits.length?hits[k+1].i:t.length);
    var y=Y.y;if(h.mo<Y.m-6)y++;else if(h.mo>Y.m+6)y--;
    var d=y+'-'+pad(h.mo)+'-'+pad(h.da);
    var c={d:d,t:null,r:'all'};
    var tm=seg.match(/(\d{1,2}):(\d{2})/)||seg.match(/(\d{1,2})\s*點\s*(半)?/);
    var pm=/下午|午後|晚上|傍晚/.test(seg);
    if(tm){var hh=+tm[1],mm=tm[2]==='半'?30:(tm[2]&&tm[2]!=='半'?+tm[2]:0);if((pm&&hh<12)||hh<=8)hh+=12;if(hh<24)c.t=pad(hh)+':'+pad(mm);}
    else if(/早上|上午|早/.test(seg))c.r='am';
    else if(/下午|午後/.test(seg))c.r='pm';
    else if(/晚上|傍晚/.test(seg))c.r='eve';
    if(!out.cands.some(function(x){return x.d===c.d&&x.t===c.t&&x.r===c.r;}))out.cands.push(c);
  });
  var lines=t.split(/\n/).map(function(s){return s.trim();}).filter(Boolean);
  for(var i=0;i<lines.length;i++){
    var L=lines[i].replace(/^(姓名|名字|名稱|暱稱|name)\s*[:：]?\s*/i,'').replace(/(\+?886[-\s]?|0)9[\d\-\s]{8,11}/g,'').replace(/\d[\d\-\s]{6,}\d/g,'').replace(/[\/,，、\s]+$/,'').trim();
    if(L&&L.length<=10&&!/\d+\s*[\/月]/.test(L)&&!/[想約可以預要做嗎吧～~!！?？]/.test(L)){out.name=L;break;}
  }
  if(/腳|足/.test(t))out.part='足';else if(/手/.test(t))out.part='手';
  if(/第一次|新客|初次|沒做過/.test(t))out.isNew=true;else if(/舊客|老客|上次|一樣的/.test(t))out.isNew=false;
  for(var j=0;j<TYPES.length;j++){var key=TYPES[j]==='複雜款'?'複雜':TYPES[j]==='卸甲/保養'?'卸甲|保養':TYPES[j];if(new RegExp(key).test(t)){out.type=TYPES[j];break;}}
  return out;
}

// ---------- 訊息範本 ----------
function msgConfirm(c){return '確認預約時間無誤，再回覆貼圖確認 ♡\n預約時間：'+fmtD(c.a.d,true)+c.a.t+'（'+c.part+'）';}
function msgFull(){return '不好意思～你給的時段剛好都約滿了 🙏\n可以再給我其他想約的時間嗎？';}
function msgRelease(c){return '您好～'+fmtD(c.a.d,true)+c.a.t+' 的預約，因超過 24 小時未收到回覆，時段先釋出囉，需要再約可以再跟我說 ♡';}
function copy(text,done){
  function ok(){toast(done||'已複製');}
  if(navigator.clipboard&&window.isSecureContext){navigator.clipboard.writeText(text).then(ok,fallback);}else fallback();
  function fallback(){var ta=document.createElement('textarea');ta.value=text;ta.setAttribute('readonly','');ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();ta.setSelectionRange(0,99999);try{document.execCommand('copy');ok();}catch(e){toast('複製失敗，請手動複製');}document.body.removeChild(ta);}
}
var toastT;
function toast(msg){var el=document.getElementById('toast');el.textContent=msg;el.classList.add('show');clearTimeout(toastT);toastT=setTimeout(function(){el.classList.remove('show');},1800);}

// ---------- 小元件 ----------
var I={
  clock:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="13.5" r="7"/><path d="M12 10v3.5l2.5 1.5M9.5 3.5h5M12 3.5v3"/></svg>',
  copy:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8.5" y="8.5" width="11" height="11" rx="2.5"/><path d="M15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2"/></svg>',
  plus:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  close:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  list:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h11M4 12h8M4 17h11"/><path d="m16 14 2 3 4-6"/></svg>',
  arrow:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
};
var F={sora:"font-family: Sora, sans-serif",hand:"font-family: 'LXGW WenKai TC', serif",asap:"font-family: Asap, sans-serif"};
var ROT=[-0.6,0.5,-0.4,0.4,-0.3];
var TAPE=['right: 22px; transform: rotate(5deg); background: repeating-linear-gradient(45deg, rgba(196,140,130,.45) 0 5px, rgba(214,165,155,.45) 5px 10px)','left: 26px; transform: rotate(-4deg); background: repeating-linear-gradient(90deg, rgba(160,186,156,.5) 0 6px, rgba(186,206,182,.5) 6px 12px)'];
function pill(text,bg,fg){return '<span style="font-size: 12px; padding: 2px 9px; border-radius: 99px; background: '+bg+'; color: '+fg+'; white-space: nowrap">'+esc(text)+'</span>';}
function kindPill(c){
  if(c.type==='卸甲/保養')return pill('卸甲/保養','#F0E4D4','#7A5A34');
  if(!c.isNew)return pill('舊客','#E3ECE0','#4F6B4C');
  return pill(c.paid?'新客・已付訂':'新客・未付訂','#F5DEDE','#8E4A4A');
}
function kindColor(c){if(c.type==='卸甲/保養')return '#CDAE8B';if(!c.isNew)return '#9CB59A';return c.paid?'#C98B8F':'#EBC3C3';}
function stamp(text,color,extra){return '<span style="'+F.hand+'; font-size: 14px; color: '+color+'; font-weight: 700; border: 1.5px solid '+color+'; border-radius: 6px; padding: 0 6px; transform: rotate(4deg); white-space: nowrap; '+(extra||'')+'">'+text+'</span>';}
function roundBtn(act,id,icon,label,on){return '<button data-act="'+act+'" data-id="'+id+'" aria-label="'+label+'" style="width: 36px; height: 36px; border-radius: 50%; border: 1.5px '+(on?'solid #3F3833':'dashed #8C7F74')+'; background: '+(on?'#F1C978':'#FFFDF9')+'; color: #3F3833; display: flex; align-items: center; justify-content: center; flex: none">'+icon+'</button>';}
function darkBtn(act,id,text){return '<button data-act="'+act+'" data-id="'+id+'" style="height: 36px; padding: 0 14px; border-radius: 12px; border: 1.5px solid #3F3833; background: #3F3833; color: #FFFDF9; '+F.hand+'; font-size: 14px; font-weight: 700; box-shadow: 2px 2px 0 #251F1B; display: flex; align-items: center; gap: 6px; white-space: nowrap">'+text+'</button>';}
function linkBtn(act,id,text,color){return '<button data-act="'+act+'" data-id="'+id+'" style="height: 34px; padding: 0 4px; border: 0; background: none; color: '+(color||'#8E4A4A')+'; font-size: 13px; text-decoration: underline; text-underline-offset: 3px; white-space: nowrap">'+text+'</button>';}
function hilite(text,size){return '<span style="'+F.hand+'; font-size: '+(size||18)+'px; font-weight: 700; color: #3F3833; white-space: nowrap; background: linear-gradient(transparent 52%, rgba(241,201,120,.75) 52%, rgba(241,201,120,.75) 90%, transparent 90%); padding: 0 6px; margin-left: -6px; border-radius: 2px">'+text+'</span>';}
function stepper(c){
  return '<div style="display: flex; justify-content: flex-end; margin: 8px 0 6px"><div role="group" aria-label="微調時間" style="display: flex; align-items: center; gap: 8px; padding: 6px 8px; border: 1.5px solid #3F3833; border-radius: 14px; background: #FFFDF9; box-shadow: 0 8px 16px -10px rgba(60,48,38,.45)">'+
    '<button data-act="nudge" data-id="'+c.id+'" data-v="-15" aria-label="提早 15 分鐘" style="height: 34px; min-width: 44px; border-radius: 10px; border: 1.5px dashed #BFB2A3; background: transparent; color: #5E544B; '+F.sora+'; font-size: 14px">−15</button>'+
    '<span style="'+F.sora+'; font-size: 20px; font-weight: 600; min-width: 64px; text-align: center; background: #F4E7C8; border-radius: 8px; padding: 2px 6px">'+c.a.t+'</span>'+
    '<button data-act="nudge" data-id="'+c.id+'" data-v="15" aria-label="延後 15 分鐘" style="height: 34px; min-width: 44px; border-radius: 10px; border: 1.5px dashed #BFB2A3; background: transparent; color: #5E544B; '+F.sora+'; font-size: 14px">+15</button>'+
    '<button data-act="close" style="height: 34px; padding: 0 14px; border-radius: 10px; border: 0; background: #3F3833; color: #FFFDF9; '+F.hand+'; font-size: 14px; font-weight: 700">好</button></div></div>';
}
function candPanel(c){
  var h='<div style="display: flex; flex-wrap: wrap; gap: 6px; margin: 4px 0 8px">';
  c.cands.forEach(function(x,i){
    var st=candState(c,x),cur=c.a&&c.a.i===i;
    var lab=(CIRC[i]||(i+1))+' '+candLabel(x);
    if(cur)h+='<span style="height: 30px; line-height: 27px; padding: 0 10px; border-radius: 10px; border: 1.5px solid #4F6B4C; background: #E3ECE0; color: #3C5639; '+F.hand+'; font-size: 14px; font-weight: 700">'+lab+'</span>';
    else if(st.k==='free')h+='<button data-act="pick" data-id="'+c.id+'" data-i="'+i+'" style="height: 30px; padding: 0 10px; border-radius: 10px; border: 1.5px solid #3F3833; background: #FFFDF9; color: #3F3833; '+F.hand+'; font-size: 14px">'+lab+' 改這個</button>';
    else h+='<span style="height: 30px; line-height: 27px; padding: 0 10px; border-radius: 10px; border: 1.5px dashed #D9CBB8; color: #8C7F74; '+F.hand+'; font-size: 13px; text-decoration: line-through">'+lab+'</span><span style="font-size: 11px; color: #8C7F74; align-self: center">'+(st.k==='off'?'休假':st.k==='taken'?esc(st.by)+' 約走':'不開放')+'</span>';
  });
  return h+'</div>';
}
function addPanel(c){
  var d=c.cands.length?c.cands[c.cands.length-1].d:S.month+'-01';
  return '<div style="display: flex; align-items: center; gap: 6px; margin: 6px 0 8px; flex-wrap: wrap"><input type="date" data-f="addD" value="'+d+'" style="height: 34px; border: 1.5px dashed #BFB2A3; border-radius: 10px; background: #FFFDF9; padding: 0 6px; '+F.sora+'; font-size: 14px; color: #3F3833"><select data-f="addT" style="height: 34px; border: 1.5px dashed #BFB2A3; border-radius: 10px; background: #FFFDF9; padding: 0 6px; '+F.sora+'; font-size: 14px; color: #3F3833"><option value="10:00">10:00</option><option value="14:00">14:00</option><option value="17:30">17:30</option><option value="all">全天都可</option></select>'+darkBtn('addCand',c.id,'加入')+'</div>';
}
function cardHead(c,right){
  return '<div style="display: flex; align-items: center; gap: 8px"><span style="'+F.sora+'; font-size: 13px; color: #75695F; font-weight: 600">No.'+pad(c.no)+'</span><b style="'+F.hand+'; font-size: 21px; font-weight: 700; max-width: 120px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap">'+esc(c.name)+'</b>'+kindPill(c)+pill(c.part,'#F1ECE4','#5E544B')+(right?'<span style="margin-left: auto">'+right+'</span>':'')+'</div>';
}
function cardWrap(c,k,inner,ring){
  return '<article style="position: relative; flex: none; background: #FFFFFF; border: 1px solid #EAE1D5; border-radius: 14px; padding: 16px 16px 12px; transform: rotate('+ROT[k%ROT.length]+'deg); box-shadow: '+(ring?'0 0 0 1.5px '+ring+', ':'')+'0 8px 16px -10px rgba(60,48,38,.35)"><div aria-hidden="true" style="position: absolute; top: -9px; width: 56px; height: 16px; '+TAPE[k%2]+'"></div>'+inner+'</article>';
}
function noteLine(c){return c.note?'<div style="font-size: 12px; color: #75695F; margin-top: 4px">'+esc(c.note)+'</div>':'';}
function delRow(c){return ui.open===c.id&&ui.openKind==='adj'?'<div style="display: flex; justify-content: flex-start">'+linkBtn('del',c.id,'刪除這位客人','#A2564C')+'</div>':'';}

function cardTodo(c,k){
  var h;
  if(!c.a){
    h=cardHead(c,stamp(c.released?'已釋出':'未排到','#A2564C'))+
      '<div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 8px"><span style="font-size: 13px; color: #75695F">'+(c.cands.length?'給的時段都沒空':'還沒有時段')+'</span><span style="display: flex; gap: 8px">'+
      '<button data-act="toggle" data-k="cand" data-id="'+c.id+'" style="height: 30px; padding: 0 10px; border-radius: 99px; border: 1px dashed #CDBFAF; background: transparent; color: #75695F; font-size: 12px">看候選</button>'+
      '<button data-act="toggle" data-k="add" data-id="'+c.id+'" aria-label="新增時段" style="width: 32px; height: 32px; border-radius: 50%; border: 1.5px dashed #BFB2A3; background: transparent; color: #75695F; display: flex; align-items: center; justify-content: center">'+I.plus+'</button>'+
      '<button data-act="copyFull" data-id="'+c.id+'" aria-label="複製時段已滿回覆" style="width: 36px; height: 36px; border-radius: 50%; border: 1.5px solid #A2564C; background: #FBEFEC; color: #A2564C; display: flex; align-items: center; justify-content: center">'+I.copy+'</button></span></div>';
    if(ui.open===c.id&&ui.openKind==='cand')h+=candPanel(c);
    if(ui.open===c.id&&ui.openKind==='add')h+=addPanel(c);
    h+='<div>'+linkBtn('del',c.id,'刪除','#A2564C')+'</div>';
    return cardWrap(c,k,h+noteLine(c));
  }
  var more=c.cands.length-1;
  h=cardHead(c)+
    '<div style="display: flex; align-items: center; gap: 10px; margin: 12px 0 8px; padding-left: 6px">'+hilite((CIRC[c.a.i]||'')+' '+fmtD(c.a.d,true)+c.a.t)+
    (more>0?'<button data-act="toggle" data-k="cand" data-id="'+c.id+'" style="flex: none; height: 26px; padding: 0 10px; border-radius: 99px; border: 1px dashed #CDBFAF; background: transparent; color: #75695F; font-size: 12px; white-space: nowrap">+'+more+' 候選</button>':'')+
    '<button data-act="toggle" data-k="add" data-id="'+c.id+'" aria-label="新增時段" style="width: 32px; height: 32px; border-radius: 50%; border: 1.5px dashed #BFB2A3; background: transparent; color: #75695F; display: flex; align-items: center; justify-content: center; flex: none">'+I.plus+'</button></div>';
  if(ui.open===c.id&&ui.openKind==='cand')h+=candPanel(c);
  if(ui.open===c.id&&ui.openKind==='add')h+=addPanel(c);
  if(ui.open===c.id&&ui.openKind==='adj')h+=stepper(c);
  h+=noteLine(c)+'<div style="display: flex; align-items: center; justify-content: flex-end; gap: 10px; margin-top: 6px">'+
    (c.isNew&&!c.paid?'<span style="margin-right: auto">'+linkBtn('paid',c.id,'收到訂金')+'</span>':'<span style="margin-right: auto"></span>')+
    roundBtn('toggleAdj',c.id,I.clock,'微調時間',ui.open===c.id&&ui.openKind==='adj')+darkBtn('send',c.id,I.copy+'複製確認・送出')+'</div>'+delRow(c);
  return cardWrap(c,k,h);
}
function cardWait(c,k){
  var hrs=c.sent?Math.floor((Date.now()-c.sent)/3600000):0,over=hrs>=24;
  var h=cardHead(c,over?stamp('逾時 '+hrs+'h','#A2564C'):'<span style="font-size: 12px; color: #8C7F74">已等 '+hrs+'h</span>')+
    '<div style="display: flex; align-items: center; gap: 10px; margin-top: 10px">'+hilite(fmtD(c.a.d,true)+c.a.t,17)+'</div>';
  if(ui.open===c.id&&ui.openKind==='adj')h+=stepper(c);
  h+=noteLine(c)+'<div style="display: flex; align-items: center; justify-content: flex-end; gap: 10px; margin-top: 8px"><span style="margin-right: auto">'+linkBtn('release',c.id,'釋出時段','#A2564C')+'</span>'+
    roundBtn('toggleAdj',c.id,I.clock,'微調時間',ui.open===c.id&&ui.openKind==='adj')+darkBtn('confirm',c.id,'客人確認了')+'</div>'+delRow(c);
  return cardWrap(c,k,h,over?'#D9A79E':null);
}
function cardDone(c,k){
  var h=cardHead(c,stamp('OK 已約','#4F6B4C'))+
    '<div style="display: flex; align-items: center; gap: 10px; margin-top: 10px">'+hilite(fmtD(c.a.d,true)+c.a.t,17)+'</div>';
  if(ui.open===c.id&&ui.openKind==='adj')h+=stepper(c);
  h+=noteLine(c)+'<div style="display: flex; align-items: center; justify-content: flex-end; gap: 10px; margin-top: 8px"><span style="margin-right: auto">'+(c.isNew&&!c.paid?linkBtn('paid',c.id,'收到訂金'):'')+'</span>'+
    roundBtn('toggleAdj',c.id,I.clock,'微調時間',ui.open===c.id&&ui.openKind==='adj')+'</div>'+delRow(c);
  return cardWrap(c,k,h);
}

// ---------- 畫面 ----------
function counts(){var n={todo:0,wait:0,done:0};S.customers.forEach(function(c){n[c.st]++;});return n;}
function navBar(active){
  var n=counts();
  var items=[['calendar','月曆','<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8.5 3v4m7-4v4"/>'],['list','名單','<path d="M7 4h10l2 2v14H5V6z"/><path d="M9 10h6M9 14h6M9 18h3"/>'],['messages','訊息','<path d="M4.5 5.5h15A1.5 1.5 0 0 1 21 7v9a1.5 1.5 0 0 1-1.5 1.5H10l-4.5 3v-3h-1A1.5 1.5 0 0 1 3 16V7a1.5 1.5 0 0 1 1.5-1.5Z"/>'],['stats','統計','<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5V12l6 6"/>']];
  return '<nav aria-label="主選單" style="position: absolute; left: 0; right: 0; bottom: 0; height: 84px; padding-bottom: 20px; box-sizing: border-box; background: #FFFDF9; border-top: 1.5px solid #3F3833; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr))">'+
    items.map(function(it){var on=it[0]===active;return '<a href="#" data-go="'+it[0]+'" style="display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; text-decoration: none; color: '+(on?'#3F3833':'#8C7F74')+'; font-size: 11px; '+(on?'font-weight: 500; ':'')+'position: relative"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(on?1.9:1.7)+'" stroke-linecap="round" aria-hidden="true">'+it[2]+'</svg>'+it[1]+(it[0]==='list'&&n.todo?'<span style="position: absolute; top: 10px; left: calc(50% + 8px); min-width: 16px; height: 16px; border-radius: 99px; background: #B5736A; color: #fff; '+F.sora+'; font-size: 10px; line-height: 16px; text-align: center">'+n.todo+'</span>':'')+'</a>';}).join('')+'</nav>';
}
var ROOT='width: 440px; min-height: 956px; box-sizing: border-box; position: relative; overflow: hidden; background-color: #F3EEE6; background-image: radial-gradient(#D8CEC1 1px, transparent 1.3px); background-size: 18px 18px; font-family: \'Noto Sans TC\', sans-serif; color: #3F3833';
function monthTitle(suffix,size){var Y=ym();return '<h1 style="margin: 0; display: flex; align-items: baseline; gap: 6px; font-weight: 400"><span style="'+F.sora+'; font-size: 52px; font-weight: 300; line-height: 1; letter-spacing: -0.02em">'+Y.m+'</span><span style="'+F.hand+'; font-size: '+(size||30)+'px; font-weight: 700">'+suffix+'</span></h1>';}

function renderList(){
  var tab=ui.tab,n=counts(),key=tab==='main'?'todo':tab;
  var list=S.customers.filter(function(c){return c.st===key;}).sort(function(a,b){return key==='done'||key==='wait'?(a.a.d+a.a.t<b.a.d+b.a.t?-1:1):a.no-b.no;});
  var tabs=[['main','我要處理',n.todo],['wait','等客人回',n.wait],['done','已約好',n.done]].map(function(t){var on=t[0]===tab;
    return on?'<button data-act="tab" data-v="'+t[0]+'" style="flex: 1; height: 52px; border: 1.5px solid #3F3833; border-bottom: 0; border-radius: 14px 14px 0 0; background: #FFFDF9; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; position: relative; top: 1.5px; color: #3F3833"><span style="'+F.hand+'; font-size: 16px; font-weight: 700">'+t[1]+'</span><span style="'+F.sora+'; font-size: 12px; color: #B5736A; font-weight: 600">'+t[2]+'</span></button>'
    :'<button data-act="tab" data-v="'+t[0]+'" style="flex: 1; height: 46px; margin-top: 6px; border: 1.5px solid #D6CBBE; border-bottom: 0; border-radius: 14px 14px 0 0; background: #ECE5DB; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; color: #6E6258"><span style="'+F.hand+'; font-size: 15px">'+t[1]+'</span><span style="'+F.sora+'; font-size: 12px">'+t[2]+'</span></button>';}).join('');
  var body=list.length?list.map(function(c,k){return key==='todo'?cardTodo(c,k):key==='wait'?cardWait(c,k):cardDone(c,k);}).join(''):
    '<div style="margin: auto; text-align: center; color: #8C7F74; '+F.hand+'; font-size: 17px; line-height: 1.8">'+(key==='todo'?'還沒有客人<br>按右下角 ＋ 貼上 LINE 訊息':key==='wait'?'沒有在等回覆的客人':'還沒有約好的客人')+'</div>';
  return '<div style="'+ROOT+'; height: 956px"><header style="padding: 54px 24px 0; position: relative"><div style="'+F.asap+'; font-size: 12px; letter-spacing: 0.22em; color: #75695F; font-weight: 600">FANG NAILS · BOOKING</div><div style="display: flex; align-items: flex-end; justify-content: space-between; margin-top: 6px">'+monthTitle('月名單')+
    '<div style="display: flex; gap: 8px; padding-bottom: 4px">'+(key==='todo'?'<button data-act="autoAll" aria-label="全部排定" style="height: 36px; padding: 0 12px; border-radius: 12px; border: 1.5px solid #3F3833; background: #FFFDF9; color: #3F3833; '+F.hand+'; font-size: 15px; font-weight: 700; box-shadow: 2px 2px 0 #3F3833; display: flex; align-items: center; gap: 6px">'+I.list+'全部排定</button>':'')+'</div></div></header>'+
    '<nav aria-label="狀態" style="display: flex; gap: 6px; padding: 20px 24px 0; position: relative; z-index: 2">'+tabs+'</nav>'+
    '<main class="scroll" style="margin: 0 12px; border: 1.5px solid #3F3833; border-radius: 16px; background: #FFFDF9; padding: 20px 14px 90px; display: flex; flex-direction: column; gap: 18px; height: 650px; box-sizing: border-box; overflow-y: auto; background-image: repeating-linear-gradient(transparent 0 31px, #F0E8DD 31px 32px); background-attachment: local">'+body+'</main>'+
    '<button data-act="newEntry" aria-label="新增客人" style="position: absolute; right: 24px; bottom: 104px; width: 56px; height: 56px; border-radius: 50%; border: 1.5px solid #3F3833; background: #FFFDF9; color: #3F3833; box-shadow: 0 6px 14px -6px rgba(60,48,38,.5), 2px 2px 0 #3F3833; display: flex; align-items: center; justify-content: center">'+I.plus+'</button>'+
    navBar('list')+'</div>';
}

function blankDraft(preset){return {msg:'',name:'',nameTouched:false,isNew:false,paid:false,part:'手',type:null,note:'',cands:preset?[preset]:[],pick:null,addOpen:false};}
function draftCustomer(){var d=ui.draft;return {id:'draft',cands:d.cands,a:null};}
function draftChosen(){
  var d=ui.draft,c=draftCustomer();
  if(d.pick!=null){var st=candState(c,d.cands[d.pick]);if(st.k==='free')return {i:d.pick,st:st};}
  for(var i=0;i<d.cands.length;i++){var s=candState(c,d.cands[i]);if(s.k==='free')return {i:i,st:s};}
  return null;
}
function toggleBtn(act,v,text,on,color){
  color=color||['#3F3833','#FFFDF9','#3F3833'];
  return on?'<button data-act="'+act+'" data-v="'+v+'" style="flex: 1; height: 44px; border-radius: 12px; border: 1.5px solid '+color[0]+'; background: '+color[1]+'; color: '+color[2]+'; '+F.hand+'; font-size: 16px; font-weight: 700; box-shadow: 2px 3px 0 '+color[0]+'">'+text+'</button>'
    :'<button data-act="'+act+'" data-v="'+v+'" style="flex: 1; height: 44px; border-radius: 12px; border: 1.5px dashed #CDBFAF; background: transparent; color: #75695F; '+F.hand+'; font-size: 16px">'+text+'</button>';
}
function entrySlots(){
  var d=ui.draft,ch=draftChosen(),c=draftCustomer();
  var chips=d.cands.map(function(x,i){
    var st=candState(c,x),on=ch&&ch.i===i,lab=(CIRC[i]||(i+1))+' '+candLabel(x)+(on&&st.t&&!x.t?'→'+st.t:'');
    var base='flex: none; height: 40px; padding: 0 10px; border-radius: 10px; '+F.hand+'; white-space: nowrap; ';
    if(on)return '<button data-act="dpick" data-i="'+i+'" style="'+base+'border: 1.5px solid #4F6B4C; background: #E3ECE0; color: #3C5639; font-size: 15px; font-weight: 700; box-shadow: 2px 2px 0 #4F6B4C">'+lab+'</button>';
    if(st.k==='free')return '<button data-act="dpick" data-i="'+i+'" style="'+base+'border: 1.5px dashed #8C7F74; background: #FFFDF9; color: #3F3833; font-size: 14px">'+lab+'</button>';
    return '<button data-act="dremove" data-i="'+i+'" style="'+base+'border: 1.5px dashed #D9CBB8; background: transparent; color: #8C7F74; font-size: 14px"><s>'+lab+'</s> '+(st.k==='off'?'休':st.k==='taken'?esc(st.by):'關')+'</button>';
  }).join('');
  var addRow=d.addOpen?'<div style="display: flex; align-items: center; gap: 6px; margin: 10px 22px 0"><input type="date" data-f="dAddD" value="'+(d.cands.length?d.cands[d.cands.length-1].d:S.month+'-01')+'" style="height: 36px; border: 1.5px dashed #BFB2A3; border-radius: 10px; background: #FFFDF9; padding: 0 6px; '+F.sora+'; font-size: 14px; color: #3F3833"><select data-f="dAddT" style="height: 36px; border: 1.5px dashed #BFB2A3; border-radius: 10px; background: #FFFDF9; padding: 0 6px; '+F.sora+'; font-size: 14px; color: #3F3833"><option value="10:00">10:00</option><option value="14:00">14:00</option><option value="17:30">17:30</option><option value="all">全天都可</option></select>'+darkBtn('dAdd','','加入')+'</div>':'';
  return '<div style="margin: 20px 22px 0; '+F.asap+'; font-size: 11px; letter-spacing: 0.18em; color: #75695F; font-weight: 600">敲定的時段'+(d.cands.length&&!ch?'<span style="color: #A2564C; letter-spacing: 0; margin-left: 8px; font-family: inherit">都沒空，存起來會在「未排到」</span>':'')+'</div>'+
    '<div class="scroll-x" style="display: flex; gap: 8px; margin: 10px 0 0; padding: 0 22px 4px; overflow-x: auto">'+chips+'<button data-act="dAddOpen" aria-label="新增時段" style="flex: none; width: 40px; height: 40px; border-radius: 50%; border: 1.5px dashed #BFB2A3; background: transparent; color: #75695F; display: flex; align-items: center; justify-content: center">'+I.plus+'</button></div>'+addRow;
}
function entryOpts(){
  var d=ui.draft;
  return '<div style="margin: 20px 22px 0; display: flex; flex-direction: column; gap: 12px"><div style="display: flex; gap: 12px">'+toggleBtn('dNew','0','舊客',!d.isNew,['#4F6B4C','#E3ECE0','#3C5639'])+toggleBtn('dNew','1','新客',d.isNew,['#8E4A4A','#F5DEDE','#6E3434'])+'</div>'+
    (d.isNew?'<div style="display: flex; justify-content: flex-end; margin-top: -4px"><button data-act="dPaid" style="height: 28px; padding: 0 12px; border-radius: 99px; border: 1.5px '+(d.paid?'solid #8E4A4A; background: #F5DEDE':'dashed #D4A79F; background: transparent')+'; color: #8E4A4A; font-size: 12px">'+(d.paid?'訂金已收 ✓':'訂金未收')+'</button></div>':'')+
    '<div style="display: flex; gap: 12px">'+toggleBtn('dPart','手','手',d.part==='手')+toggleBtn('dPart','足','足',d.part==='足')+'</div>'+
    '<div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap"><span style="'+F.asap+'; font-size: 11px; letter-spacing: 0.18em; color: #75695F; font-weight: 600; margin-right: 2px">類型</span>'+TYPES.map(function(t){var on=d.type===t;return '<button data-act="dType" data-v="'+t+'" style="height: 34px; padding: 0 14px; border-radius: 99px; border: 1.5px '+(on?'solid #3F3833; background: #FFFDF9; color: #3F3833; font-weight: 500; box-shadow: 1.5px 2px 0 #3F3833':'dashed #CDBFAF; background: transparent; color: #75695F')+'; font-size: 14px">'+t+'</button>';}).join('')+'</div></div>';
}
function renderEntry(){
  var d=ui.draft;
  return '<div style="'+ROOT+'; height: 956px">'+
    '<header style="display: flex; align-items: center; gap: 10px; padding: 54px 20px 0"><button data-act="closeEntry" aria-label="關閉" style="width: 36px; height: 36px; border-radius: 50%; border: 1.5px solid #3F3833; background: #FFFDF9; display: flex; align-items: center; justify-content: center; color: #3F3833">'+I.close+'</button><h1 style="margin: 0; '+F.hand+'; font-size: 22px; font-weight: 700">新增客人</h1>'+
    '<div style="margin-left: auto; width: 60px; height: 60px; border-radius: 50%; border: 2px solid #B5736A; color: #B5736A; display: flex; flex-direction: column; align-items: center; justify-content: center; transform: rotate(-10deg); box-shadow: inset 0 0 0 4px #F3EEE6, inset 0 0 0 5.5px #B5736A"><span style="'+F.asap+'; font-size: 9px; font-weight: 600; letter-spacing: 0.14em">NO.</span><span style="'+F.sora+'; font-size: 20px; font-weight: 600; line-height: 1">'+S.nextNo+'</span></div></header>'+
    '<section aria-label="LINE 訊息" style="position: relative; margin: 14px 22px 0; padding: 22px 16px 10px; background: #FBF3DC; border-radius: 4px; transform: rotate(-1deg); box-shadow: 0 12px 22px -14px rgba(90,70,40,.55)"><div aria-hidden="true" style="position: absolute; left: 50%; top: -10px; width: 92px; height: 22px; margin-left: -46px; transform: rotate(3deg); background: repeating-linear-gradient(90deg, rgba(160,186,156,.6) 0 7px, rgba(190,208,186,.6) 7px 14px)"></div>'+
    '<div style="display: flex; align-items: center; justify-content: space-between"><span style="'+F.asap+'; font-size: 11px; letter-spacing: 0.18em; color: #8A7652; font-weight: 600">PASTE · LINE</span><button data-act="paste" style="height: 26px; padding: 0 10px; border-radius: 99px; border: 1px dashed #B9A57C; background: transparent; color: #8A7652; font-size: 12px">貼上</button></div>'+
    '<textarea data-f="msg" placeholder="把客人的 LINE 訊息貼在這裡&#10;例如：小雨&#10;1) 1/6 14:00 2) 1/9 早上 3) 1/12 全天&#10;第一次預約，做腳" style="display: block; width: 100%; box-sizing: border-box; height: 120px; margin-top: 4px; border: 0; background: transparent repeating-linear-gradient(transparent 0 29px, #EBDDB8 29px 30px); background-attachment: local; '+F.hand+'; font-size: 18px; line-height: 30px; color: #3F3833; resize: none; outline: none; padding: 0">'+esc(d.msg)+'</textarea></section>'+
    '<div data-part="slots">'+entrySlots()+'</div>'+
    '<label style="display: block; margin: 20px 22px 0"><span style="display: block; '+F.asap+'; font-size: 11px; letter-spacing: 0.18em; color: #75695F; font-weight: 600">名字</span><input data-f="name" value="'+esc(d.name)+'" placeholder="客人名字" style="display: block; width: 100%; box-sizing: border-box; margin-top: 4px; height: 46px; border: 0; border-bottom: 2px solid #3F3833; border-radius: 0; background: transparent; '+F.hand+'; font-size: 22px; font-weight: 700; color: #3F3833; padding: 0 2px; outline: none; cursor: text"></label>'+
    '<div data-part="opts">'+entryOpts()+'</div>'+
    '<label style="display: block; margin: 18px 22px 0"><span style="display: block; '+F.asap+'; font-size: 11px; letter-spacing: 0.18em; color: #75695F; font-weight: 600">備註</span><input data-f="note" value="'+esc(d.note)+'" placeholder="例如：想做跟上次一樣的款" style="display: block; width: 100%; box-sizing: border-box; margin-top: 4px; height: 40px; border: 0; border-bottom: 1.5px dashed #BFB2A3; border-radius: 0; background: transparent; '+F.hand+'; font-size: 17px; color: #3F3833; padding: 0 2px; outline: none; cursor: text"></label>'+
    '<footer style="position: absolute; left: 0; right: 0; bottom: 0; padding: 14px 22px 34px; display: flex; gap: 12px; background: linear-gradient(rgba(243,238,230,0), #F3EEE6 30%)"><button data-act="saveDone" style="width: 96px; height: 46px; border-radius: 14px; border: 1.5px solid #3F3833; background: #FFFDF9; color: #3F3833; '+F.hand+'; font-size: 16px; font-weight: 700">完成</button><button data-act="saveNext" style="flex: 1; height: 46px; border-radius: 14px; border: 0; background: #3F3833; color: #FFFDF9; '+F.hand+'; font-size: 16px; font-weight: 700; box-shadow: 0 3px 0 #251F1B; display: flex; align-items: center; justify-content: center; gap: 10px">存好，下一位'+I.arrow+'</button></footer></div>';
}

function renderCalendar(){
  var Y=ym(),first=new Date(Y.y,Y.m-1,1),days=new Date(Y.y,Y.m,0).getDate(),cells='';
  for(var i=0;i<first.getDay();i++)cells+='<div></div>';
  for(var dd=1;dd<=days;dd++){
    var d=Y.y+'-'+pad(Y.m)+'-'+pad(dd),sel=ui.day===d,lines='';
    if(S.off[d])lines='<span style="display: block; margin-top: 14px; text-align: center; '+F.hand+'; font-size: 16px; color: #A2564C">休</span>';
    else baseSlots(d).forEach(function(s){
      var oc=occupant(d,s),col;
      if(oc){col=kindColor(oc);lines+='<span style="display: block; flex: none; height: 18px; line-height: 18px; border-radius: 5px; font-size: 11px; text-align: center; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: #3F3833; font-weight: 500; '+(oc.st==='done'?'background: '+col:'background: #FFFFFF; box-shadow: inset 0 0 0 1.2px '+col)+'">'+esc(oc.name)+'</span>';}
      else if(S.closed[d+' '+s])lines+='<span style="display: block; flex: none; height: 18px; line-height: 18px; '+F.sora+'; font-size: 10.5px; text-align: center; color: #CFC4B6; text-decoration: line-through">'+s+'</span>';
      else lines+='<span style="display: block; flex: none; height: 18px; line-height: 18px; '+F.sora+'; font-size: 10.5px; text-align: center; color: #8C7F74">'+s+'</span>';
    });
    cells+='<button data-act="day" data-v="'+d+'" style="height: 94px; padding: 5px 3px; overflow: hidden; box-sizing: border-box; border-radius: 10px; border: '+(sel?'1.5px solid #3F3833':'1px solid #EAE1D5')+'; background: #FFFDF9; display: flex; flex-direction: column; gap: 3px; text-align: left"><span style="flex: none; '+F.sora+'; font-size: 12px; line-height: 16px; padding-left: 3px; color: #3F3833">'+dd+'</span>'+lines+'</button>';
  }
  var panel='';
  if(ui.day){
    var d2=ui.day,off=!!S.off[d2];
    panel='<section style="margin: 16px 12px 110px; background: #FFFDF9; border: 1.5px solid #3F3833; border-radius: 16px; padding: 14px 16px"><div style="display: flex; align-items: center; gap: 10px"><b style="'+F.hand+'; font-size: 20px">'+fmtD(d2,true)+'</b><button data-act="dayOff" data-v="'+d2+'" style="margin-left: auto; height: 30px; padding: 0 12px; border-radius: 99px; border: 1.5px '+(off?'solid #A2564C; background: #FBEFEC':'dashed #CDBFAF; background: transparent')+'; color: '+(off?'#A2564C':'#75695F')+'; font-size: 13px">'+(off?'整天休 ✓':'設成整天休')+'</button></div>';
    if(!off)baseSlots(d2).forEach(function(s){
      var oc=occupant(d2,s),closed=S.closed[d2+' '+s];
      panel+='<div style="display: flex; align-items: center; gap: 10px; padding: 10px 0; border-top: 1px dashed #E3D9CC; margin-top: 8px">';
      if(oc){
        panel+='<span style="'+F.sora+'; font-size: 15px; font-weight: 600; width: 50px">'+oc.a.t+'</span><b style="'+F.hand+'; font-size: 17px">'+esc(oc.name)+'</b><span style="font-size: 12px; color: #75695F">'+oc.part+'・'+({todo:'還沒回覆',wait:'等回覆',done:'已約好'}[oc.st])+'</span><span style="margin-left: auto">'+roundBtn('toggleAdj',oc.id,I.clock,'微調時間',ui.open===oc.id&&ui.openKind==='adj')+'</span></div>';
        if(ui.open===oc.id&&ui.openKind==='adj')panel+=stepper(oc);
      }else if(closed){
        panel+='<span style="'+F.sora+'; font-size: 15px; width: 50px; color: #B3A89E; text-decoration: line-through">'+s+'</span><span style="font-size: 13px; color: #8C7F74">不開放</span><span style="margin-left: auto">'+linkBtn('slotOpen',d2+' '+s,'改回開放','#5E544B')+'</span></div>';
      }else{
        panel+='<span style="'+F.sora+'; font-size: 15px; width: 50px">'+s+'</span><span style="font-size: 13px; color: #8C7F74">空</span><span style="margin-left: auto; display: flex; gap: 8px; align-items: center">'+linkBtn('slotClose',d2+' '+s,'不開放','#8C7F74')+'<button data-act="slotNew" data-id="'+d2+' '+s+'" aria-label="新增 '+s+'" style="width: 32px; height: 32px; border-radius: 50%; border: 1.5px dashed #BFB2A3; background: transparent; color: #75695F; display: flex; align-items: center; justify-content: center">'+I.plus+'</button></span></div>';
      }
    });
    panel+='</section>';
  }else panel='<div style="margin: 18px 24px 120px; text-align: center; color: #8C7F74; '+F.hand+'; font-size: 15px">點一天可以看時段、微調時間、設休假</div>';
  var legend=[['#9CB59A','舊客'],['#EBC3C3','新客未付訂'],['#C98B8F','新客已付訂'],['#CDAE8B','卸甲/保養']].map(function(x){return '<span style="display: inline-flex; align-items: center; gap: 5px"><i style="width: 8px; height: 8px; border-radius: 50%; background: '+x[0]+'"></i>'+x[1]+'</span>';}).join('');
  return '<div style="'+ROOT+'">'+
    '<header style="padding: 54px 24px 0"><div style="'+F.asap+'; font-size: 11px; color: #75695F; font-weight: 600; letter-spacing: 0.22em">FANG NAILS · BOOKING</div><div style="display: flex; align-items: flex-end; justify-content: space-between; margin-top: 6px">'+
    monthTitle('月 <span style="'+F.sora+'; font-weight: 300; font-size: 18px; color: #75695F">'+Y.y+'</span>',22)+
    '<div style="display: flex; gap: 8px; padding-bottom: 4px"><button data-act="month" data-v="-1" aria-label="上個月" style="width: 38px; height: 38px; border-radius: 50%; border: 1.5px solid #3F3833; background: #FFFDF9; color: #3F3833; font-size: 18px">‹</button><button data-act="month" data-v="1" aria-label="下個月" style="width: 38px; height: 38px; border-radius: 50%; border: 1.5px solid #3F3833; background: #FFFDF9; color: #3F3833; font-size: 18px">›</button></div></div></header>'+
    '<div style="display: flex; gap: 12px; padding: 14px 24px 8px; font-size: 12px; color: #6E6258; white-space: nowrap">'+legend+'</div>'+
    '<div style="display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 4px; padding: 0 12px; font-size: 12px; color: #75695F; text-align: center">'+WD.map(function(w){return '<div>'+w+'</div>';}).join('')+'</div>'+
    '<div style="display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 4px; padding: 4px 12px 0">'+cells+'</div>'+panel+navBar('calendar')+'</div>';
}

// ---------- 切換畫面與縮放 ----------
var stage=document.getElementById('stage'),frame=document.getElementById('frame');
var live={list:document.getElementById('s-list'),entry:document.getElementById('s-entry'),calendar:document.getElementById('s-calendar')};
var stat={messages:document.getElementById('s-messages'),stats:document.getElementById('s-stats')};
var current=null;
function render(){
  if(current==='list')live.list.innerHTML=renderList();
  else if(current==='entry')live.entry.innerHTML=renderEntry();
  else if(current==='calendar')live.calendar.innerHTML=renderCalendar();
  fit();
}
function fit(){
  var cs=getComputedStyle(stage);
  var w=stage.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);
  var h=stage.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom);
  var s=Math.max(.5,Math.min(w/440,h/956,2));
  document.documentElement.style.setProperty('--s',s);
  var el=live[current]||stat[current],sh=el?el.offsetHeight:956;
  frame.style.width=(440*s)+'px';frame.style.height=(sh*s)+'px';
  frame.style.marginTop=Math.max(0,(h-sh*s)/2)+'px';
}
function go(name){
  if(name==='list'&&current==='list')return;
  var all=Object.assign({},live,stat);
  Object.keys(all).forEach(function(k){all[k].hidden=k!==name;});
  current=name;var el=all[name];el.classList.remove('in');void el.offsetWidth;el.classList.add('in');
  ui.open=null;render();stage.scrollTop=0;
}
// 靜態畫面（訊息、統計）上的選單
Object.keys(stat).forEach(function(k){
  stat[k].querySelectorAll('nav[aria-label="主選單"] a').forEach(function(a){
    var t=a.textContent;a.addEventListener('click',function(e){e.preventDefault();go(t.indexOf('月曆')>-1?'calendar':t.indexOf('名單')>-1?'list':t.indexOf('訊息')>-1?'messages':'stats');});
  });
});
(function(){var st=stat.stats;st.querySelectorAll('[data-stat]').forEach(function(b){b.addEventListener('click',function(){var k=b.getAttribute('data-stat');st.querySelectorAll('[data-stat]').forEach(function(x){var on=x===b;x.style.background=on?'#3F3833':'transparent';x.style.color=on?'#FFFDF9':'#6E6258';});st.querySelectorAll('[data-show]').forEach(function(d){d.hidden=d.getAttribute('data-show')!==k;});});});})();
document.querySelectorAll('.screen a[href="#"]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();});});

// ---------- 動作 ----------
function newId(){return 'c'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);}
function saveDraft(){
  var d=ui.draft;
  if(!d.name.trim()&&!d.msg.trim()&&!d.cands.length){toast('先貼上訊息或填名字');return false;}
  var c={id:newId(),no:S.nextNo++,name:d.name.trim()||('客人 '+(S.nextNo-1)),isNew:d.isNew,paid:d.paid,part:d.part,type:d.type,note:d.note.trim(),msg:d.msg,cands:d.cands.slice(),a:null,st:'todo',created:Date.now()};
  var ch=draftChosen();
  if(ch)c.a={d:c.cands[ch.i].d,s:ch.st.s,t:ch.st.t,i:ch.i};
  S.customers.push(c);save();
  toast(c.a?'No.'+pad(c.no)+' '+c.name+'：'+fmtD(c.a.d)+' '+c.a.t:'No.'+pad(c.no)+' '+c.name+'：時段都沒空');
  return true;
}
function refreshEntry(){
  var r=live.entry;r.querySelector('[data-part="slots"]').innerHTML=entrySlots();r.querySelector('[data-part="opts"]').innerHTML=entryOpts();
  var n=r.querySelector('[data-f="name"]');if(n&&n.value!==ui.draft.name)n.value=ui.draft.name;
}
function onDraftMsg(text){
  var d=ui.draft,p=parseMsg(text);d.msg=text;
  d.cands=p.cands;d.pick=null;
  if(!d.nameTouched)d.name=p.name;
  if(p.part)d.part=p.part;
  if(p.isNew!=null)d.isNew=p.isNew;
  if(p.type)d.type=p.type;
}
var handlers={
  tab:function(el){ui.tab=el.dataset.v;ui.open=null;},
  toggle:function(el){var id=el.dataset.id,k=el.dataset.k;if(ui.open===id&&ui.openKind===k)ui.open=null;else{ui.open=id;ui.openKind=k;}},
  toggleAdj:function(el){var id=el.dataset.id;if(ui.open===id&&ui.openKind==='adj')ui.open=null;else{ui.open=id;ui.openKind='adj';}},
  close:function(){ui.open=null;},
  nudge:function(el){var c=byId(el.dataset.id);if(!c||!c.a)return;c.a.t=fromMin(toMin(c.a.t)+ +el.dataset.v);save();},
  pick:function(el){var c=byId(el.dataset.id),i=+el.dataset.i,st=candState(c,c.cands[i]);if(st.k==='free'){c.a={d:c.cands[i].d,s:st.s,t:st.t,i:i};c.released=false;save();ui.open=null;}},
  addCand:function(el){var c=byId(el.dataset.id),art=el.closest('article'),dv=art.querySelector('[data-f="addD"]').value,tv=art.querySelector('[data-f="addT"]').value;if(!dv)return;c.cands.push(tv==='all'?{d:dv,t:null,r:'all'}:{d:dv,t:tv,r:null});if(!c.a)assignFirst(c);save();ui.open=null;toast(c.a?'排到 '+fmtD(c.a.d)+' '+c.a.t:'加好了，但這個時段也沒空');},
  paid:function(el){var c=byId(el.dataset.id);c.paid=true;save();toast('已記下收到訂金');},
  send:function(el){var c=byId(el.dataset.id);copy(msgConfirm(c),'確認訊息已複製，貼到 LINE 給 '+c.name);c.st='wait';c.sent=Date.now();ui.open=null;save();},
  copyFull:function(el){var c=byId(el.dataset.id);copy(msgFull(c),'已複製，貼到 LINE 給 '+c.name);},
  confirm:function(el){var c=byId(el.dataset.id);c.st='done';ui.open=null;save();toast(c.name+' 已約好');},
  release:function(el){var c=byId(el.dataset.id);if(!confirm('釋出 '+c.name+' 的 '+fmtD(c.a.d)+' '+c.a.t+'？\n會複製釋出通知，客人移回「我要處理」。'))return;copy(msgRelease(c),'釋出通知已複製');c.a=null;c.st='todo';c.released=true;save();},
  del:function(el){var c=byId(el.dataset.id);if(!confirm('刪除 '+c.name+'？刪掉就找不回來。'))return;S.customers=S.customers.filter(function(x){return x!==c;});ui.open=null;save();},
  autoAll:function(){var n=0;S.customers.filter(function(c){return c.st==='todo'&&!c.a;}).sort(function(a,b){return a.no-b.no;}).forEach(function(c){if(assignFirst(c)){c.released=false;n++;}});save();toast(n?'排好 '+n+' 位':'沒有可以再排的');},
  newEntry:function(){ui.draft=blankDraft();go('entry');},
  closeEntry:function(){go('list');},
  paste:function(){if(navigator.clipboard&&navigator.clipboard.readText){navigator.clipboard.readText().then(function(t){onDraftMsg(t);live.entry.querySelector('[data-f="msg"]').value=t;refreshEntry();},function(){toast('請長按文字框，選「貼上」');});}else toast('請長按文字框，選「貼上」');},
  dpick:function(el){ui.draft.pick=+el.dataset.i;},
  dremove:function(el){ui.draft.cands.splice(+el.dataset.i,1);ui.draft.pick=null;},
  dAddOpen:function(){ui.draft.addOpen=!ui.draft.addOpen;},
  dAdd:function(){var dv=live.entry.querySelector('[data-f="dAddD"]').value,tv=live.entry.querySelector('[data-f="dAddT"]').value;if(!dv)return;ui.draft.cands.push(tv==='all'?{d:dv,t:null,r:'all'}:{d:dv,t:tv,r:null});ui.draft.addOpen=false;},
  dNew:function(el){ui.draft.isNew=el.dataset.v==='1';if(!ui.draft.isNew)ui.draft.paid=false;},
  dPaid:function(){ui.draft.paid=!ui.draft.paid;},
  dPart:function(el){ui.draft.part=el.dataset.v;},
  dType:function(el){ui.draft.type=ui.draft.type===el.dataset.v?null:el.dataset.v;},
  saveDone:function(){if(saveDraft()){ui.tab='main';go('list');}},
  saveNext:function(){if(saveDraft()){ui.draft=blankDraft();render();}},
  day:function(el){ui.day=ui.day===el.dataset.v?null:el.dataset.v;ui.open=null;},
  dayOff:function(el){var d=el.dataset.v;if(S.off[d]){delete S.off[d];}else{var who=S.customers.filter(function(c){return c.a&&c.a.d===d;});if(who.length&&!confirm(fmtD(d)+' 已經有 '+who.map(function(c){return c.name;}).join('、')+'，還是要設成休假嗎？\n她們會移回「我要處理」。'))return;S.off[d]=true;who.forEach(function(c){c.a=null;c.st='todo';});}save();},
  slotClose:function(el){S.closed[el.dataset.id]=true;save();},
  slotOpen:function(el){delete S.closed[el.dataset.id];save();},
  slotNew:function(el){var p=el.dataset.id.split(' ');ui.draft=blankDraft({d:p[0],t:p[1],r:null});go('entry');},
  month:function(el){var Y=ym(),d=new Date(Y.y,Y.m-1+ +el.dataset.v,1);S.month=d.getFullYear()+'-'+pad(d.getMonth()+1);ui.day=null;save();}
};
document.getElementById('frame').addEventListener('click',function(e){
  var go_=e.target.closest('[data-go]');
  if(go_){e.preventDefault();go(go_.dataset.go);return;}
  var el=e.target.closest('[data-act]');if(!el||!handlers[el.dataset.act])return;
  e.preventDefault();var keep=current;
  handlers[el.dataset.act](el);
  if(current===keep){if(current==='entry'&&el.dataset.act!=='paste')refreshEntry();else render();}
});
document.getElementById('frame').addEventListener('input',function(e){
  var f=e.target.dataset&&e.target.dataset.f;if(!f||current!=='entry')return;
  var d=ui.draft;
  if(f==='msg'){if(e.isComposing)return;onDraftMsg(e.target.value);refreshEntry();}
  else if(f==='name'){d.name=e.target.value;d.nameTouched=true;}
  else if(f==='note'){d.note=e.target.value;}
});
document.getElementById('frame').addEventListener('compositionend',function(e){if(current==='entry'&&e.target.dataset.f==='msg'){onDraftMsg(e.target.value);refreshEntry();}});
window.addEventListener('resize',fit);window.addEventListener('orientationchange',function(){setTimeout(fit,250);});
// 每分鐘更新「已等幾小時」
setInterval(function(){if(current==='list'&&ui.tab==='wait'&&!ui.open)render();},60000);
ui.draft=blankDraft();
go('list');
})();
