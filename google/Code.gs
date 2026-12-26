/**
 * FANG NAILS 預約小幫手：Google 試算表＋Google 日曆＋雲端硬碟（背景圖）
 * 貼到試算表的「擴充功能 → Apps Script」，架設步驟看 google/README.md
 *
 * 不要把連線密碼寫在這個檔案裡。密碼由「第一次設定」自動產生，存在這份試算表的指令碼屬性。
 */
var KINDS = [
  ['pending', '未確認', '#BFB8B1'],
  ['old', '舊客', '#9CB59A'],
  ['oldPaid', '舊客已付訂', '#6E8C6B'],
  ['newUnpaid', '新客未付訂', '#EBC3C3'],
  ['newPaid', '新客已付訂', '#C98B8F'],
  ['remove', '卸甲/保養', '#CDAE8B']
];
var VERSION = 2; // 小幫手靠這個知道有沒有「舊客已付訂」日曆
var SHEET_LIST = '預約表', SHEET_SYS = '系統資料（請勿修改）', SHEET_BAK = '備份（請勿修改）', IMG_FOLDER = 'FANG NAILS 背景圖';
var CHUNK = 40000, KEEP_BACKUPS = 14;

function onOpen() {
  SpreadsheetApp.getUi().createMenu('小幫手')
    .addItem('1. 第一次設定', 'setup')
    .addItem('2. 顯示連線密碼', 'showKey')
    .addSeparator()
    .addItem('還原備份…', 'restore')
    .addItem('換一組連線密碼', 'resetKey')
    .addToUi();
}

/** 建立分頁、6 個日曆和連線密碼。重複執行也不會重複建立。 */
function setup() {
  var p = PropertiesService.getScriptProperties();
  p.setProperty('SHEET_ID', SpreadsheetApp.getActiveSpreadsheet().getId());
  if (!p.getProperty('KEY')) p.setProperty('KEY', newKey_());
  sheet_(SHEET_LIST); sheet_(SHEET_SYS).hideSheet(); sheet_(SHEET_BAK).hideSheet(); folder_();
  KINDS.forEach(function (k) { calendar_(k[0]); });
  showKey();
}
function showKey() {
  var key = PropertiesService.getScriptProperties().getProperty('KEY');
  SpreadsheetApp.getUi().alert(key ? '連線密碼（整串複製，貼到小幫手）：\n\n' + key : '請先執行「1. 第一次設定」');
}
function resetKey() {
  var ui = SpreadsheetApp.getUi();
  if (ui.alert('換密碼後，已經連線的手機都要重新連線。確定要換嗎？', ui.ButtonSet.YES_NO) !== ui.Button.YES) return;
  PropertiesService.getScriptProperties().setProperty('KEY', newKey_());
  showKey();
}
/** 選一份備份蓋回去。還原前會先把目前的資料也備份一份 */
function restore() {
  var ui = SpreadsheetApp.getUi(), sh = sheet_(SHEET_BAK), n = sh.getLastRow();
  if (!n) { ui.alert('還沒有備份'); return; }
  var names = sh.getRange(1, 1, n, 1).getValues().map(function (r, i) { return (i + 1) + '. ' + r[0]; });
  var a = ui.prompt('要還原哪一份？輸入前面的號碼', names.join('\n'), ui.ButtonSet.OK_CANCEL);
  if (a.getSelectedButton() !== ui.Button.OK) return;
  var i = parseInt(a.getResponseText(), 10);
  if (!(i >= 1 && i <= n)) { ui.alert('沒有這個號碼'); return; }
  var lock = LockService.getScriptLock(); lock.waitLock(25000);
  try {
    var text = sh.getRange(i, 2, 1, Math.max(sh.getLastColumn() - 1, 1)).getValues()[0].join('');
    JSON.parse(text); // 壞掉的備份不要蓋上去
    backup_(true);
    write_(1, text);
    var p = PropertiesService.getScriptProperties();
    p.setProperty('REV', String(+(p.getProperty('REV') || 0) + 1));
    p.setProperty('RESTORED', '1'); // 小幫手拿到後會再送一次，日曆才會跟著改
  } finally { lock.releaseLock(); }
  ui.alert('還原好了。打開小幫手，按「立即同步」就會換成這份資料。');
}
function newKey_() { return (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ''); }

// ================= 網址收到的請求 =================
function doGet() { return ContentService.createTextOutput('FANG NAILS 預約小幫手連線正常'); }
function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var q = JSON.parse(e.postData.contents), p = PropertiesService.getScriptProperties(), key = p.getProperty('KEY');
    if (!key || q.key !== key) return out_({ ok: false, error: 'key' });
    if (!lock.tryLock(25000)) return out_({ ok: false, error: 'busy' });
    var rev = +(p.getProperty('REV') || 0);
    var again = p.getProperty('RESTORED') === '1';
    if (/^(get|put|del)Image$/.test(q.action)) return out_(image_(q));
    if (q.action === 'pull') return out_({ ok: true, v: VERSION, rev: rev, again: again, data: rev && rev !== q.rev ? read_(1) : null });
    if (q.action !== 'push') return out_({ ok: false, error: 'action' });
    // 別台裝置先存過了：不覆蓋，把目前的資料還回去讓她選
    if (q.base !== rev) return out_({ ok: false, error: 'conflict', rev: rev, again: again, data: read_(1) });
    var data = JSON.parse(q.data);
    if (!data || !Array.isArray(data.customers) || !Array.isArray(q.events)) return out_({ ok: false, error: 'data' });
    if (rev) backup_();
    write_(1, q.data);
    p.setProperty('REV', String(++rev)); p.setProperty('RESTORED', '');
    var warn = [];
    try { writeList_(data.customers); } catch (err) { warn.push('預約表：' + err.message); }
    try { syncCalendars_(q.events); } catch (err) { warn.push('日曆：' + err.message); }
    return out_({ ok: true, v: VERSION, rev: rev, warn: warn.join('；') });
  } catch (err) {
    return out_({ ok: false, error: 'server', message: String(err && err.message || err) });
  } finally {
    try { lock.releaseLock(); } catch (err) {}
  }
}
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

// ================= 試算表 =================
function book_() { return SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET_ID')); }
function sheet_(name) { var b = book_(); return b.getSheetByName(name) || b.insertSheet(name); }
// 一格最多 5 萬字，所以切成好幾格存。第 1 欄＝小幫手資料，第 2 欄＝日曆對照
function split_(text) {
  var a = [], i = 0;
  while (i < text.length) {
    var j = Math.min(i + CHUNK, text.length), c = text.charCodeAt(j - 1);
    if (j < text.length && c >= 0xD800 && c <= 0xDBFF) j--; // 不要把表情符號切成兩半
    a.push("'" + text.slice(i, j)); i = j;
  }
  return a;
}
function read_(col) {
  var sh = sheet_(SHEET_SYS), n = sh.getLastRow(); if (!n) return '';
  return sh.getRange(1, col, n, 1).getValues().map(function (r) { return String(r[0]); }).join('');
}
function write_(col, text) {
  var sh = sheet_(SHEET_SYS), parts = split_(text), n = Math.max(sh.getLastRow(), parts.length, 1), rows = [];
  for (var i = 0; i < n; i++) rows.push([parts[i] || '']);
  if (sh.getMaxRows() < n) sh.insertRowsAfter(sh.getMaxRows(), n - sh.getMaxRows());
  sh.getRange(1, col, n, 1).setValues(rows);
}
/** 每天第一次存檔前，先留一份前一版，最多留 14 份。force：還原前一定留 */
function backup_(force) {
  var sh = sheet_(SHEET_BAK), today = Utilities.formatDate(new Date(), 'Asia/Taipei', force ? 'yyyy-MM-dd HH:mm' : 'yyyy-MM-dd'), n = sh.getLastRow();
  if (!force && n && String(sh.getRange(n, 1).getValue()).slice(0, 10) === today) return;
  sh.appendRow(["'" + today + (force ? '（還原前）' : '')].concat(split_(read_(1))));
  if (n + 1 > KEEP_BACKUPS) sh.deleteRows(1, n + 1 - KEEP_BACKUPS);
}
/** 給人看的表。在這裡改不會回到小幫手 */
function writeList_(list) {
  var ST = { todo: '待我處理', wait: '待客回覆', done: '預約完成' };
  var rows = [['No.', '名字', '狀態', '日期', '時間', '手／足', '項目', '客人', '訂金', '備註']];
  list.slice().sort(function (a, b) {
    var x = a.a ? a.a.d + a.a.t : '9', y = b.a ? b.a.d + b.a.t : '9';
    return x < y ? -1 : x > y ? 1 : (a.no || 0) - (b.no || 0);
  }).forEach(function (c) {
    rows.push([c.no || '', c.name, ST[c.st] || '', c.a ? c.a.d : '', c.a ? c.a.t : '', (c.parts || []).join('、'),
      (c.types || []).map(function (t) { return t === '延甲' && c.ext ? '延甲 ' + c.ext + ' 指' : t; }).join('、'),
      c.isNew ? '新客' : '舊客', c.paid ? '已收' : c.isNew ? '未收' : '', c.note || ''].map(text_));
  });
  var sh = sheet_(SHEET_LIST);
  sh.clearContents();
  if (sh.getMaxRows() < rows.length) sh.insertRowsAfter(sh.getMaxRows(), rows.length - sh.getMaxRows());
  sh.getRange(1, 1, rows.length, rows[0].length).setValues(rows);
  sh.setFrozenRows(1);
}
// 前面加 ' 讓試算表一律當文字，客人名字或備註就不會被當成公式
function text_(v) { return v === '' || typeof v === 'number' ? v : "'" + v; }

// ================= 背景圖（雲端硬碟） =================
function folder_() {
  var p = PropertiesService.getScriptProperties(), id = p.getProperty('IMG_FOLDER'), f = null;
  if (id) try { f = DriveApp.getFolderById(id); if (f.isTrashed()) f = null; } catch (err) { f = null; }
  if (!f) { f = DriveApp.createFolder(IMG_FOLDER); p.setProperty('IMG_FOLDER', f.getId()); }
  return f;
}
/** 檔名是圖的指紋，同一張不會存兩次。刪掉的先進垃圾桶，還原備份後還拿得回來 */
function image_(q) {
  if (!/^[0-9a-z-]{5,60}$/.test(q.hash)) return { ok: false, error: 'data' };
  var dir = folder_(), it = dir.getFilesByName(q.hash + '.jpg'), file = it.hasNext() ? it.next() : null, PRE = 'data:image/jpeg;base64,';
  if (q.action === 'delImage') { if (file) file.setTrashed(true); return { ok: true }; }
  if (file && file.isTrashed()) file.setTrashed(false);
  if (q.action === 'getImage') return { ok: true, data: file ? PRE + Utilities.base64Encode(file.getBlob().getBytes()) : '' };
  if (file) return { ok: true };
  if (typeof q.data !== 'string' || q.data.indexOf(PRE) !== 0) return { ok: false, error: 'data' };
  dir.createFile(Utilities.newBlob(Utilities.base64Decode(q.data.slice(PRE.length)), 'image/jpeg', q.hash + '.jpg'));
  return { ok: true };
}

// ================= Google 日曆 =================
function calendar_(kind) {
  var p = PropertiesService.getScriptProperties(), id = p.getProperty('CAL_' + kind), cal = id && CalendarApp.getCalendarById(id);
  if (cal) return cal;
  var k = KINDS.filter(function (x) { return x[0] === kind; })[0];
  if (!k) throw new Error('沒有這種客人：' + kind);
  cal = CalendarApp.createCalendar(k[1], { timeZone: 'Asia/Taipei', color: k[2] });
  p.setProperty('CAL_' + kind, cal.getId());
  return cal;
}
/** 只動有變的預約。map：客人 id → {k 哪個日曆, e 事件 id, h 內容} */
function syncCalendars_(events) {
  var map = JSON.parse(read_(2) || '{}'), cals = {}, seen = {}, changed = false, errs = [];
  function cal(k) { return cals[k] || (cals[k] = calendar_(k)); }
  function remove(id) {
    var ev = cal(map[id].k).getEventById(map[id].e);
    if (ev) try { ev.deleteEvent(); } catch (err) { if (!/not exist|already been deleted|不存在|已刪除/i.test(err.message)) throw err; }
    delete map[id]; changed = true;
  }
  try {
    events.forEach(function (x) {
      seen[x.id] = true;
      var h = JSON.stringify([x.title, x.start, x.end, x.desc]), m = map[x.id];
      if (m && m.k === x.kind && m.h === h) return;
      try {
        var s = new Date(x.start), t = new Date(x.end);
        var ev = m && m.k === x.kind ? cal(m.k).getEventById(m.e) : null;
        if (ev) { ev.setTitle(x.title); ev.setTime(s, t); ev.setDescription(x.desc); }
        else {
          if (m) remove(x.id);
          ev = cal(x.kind).createEvent(x.title, s, t, { description: x.desc });
        }
        map[x.id] = { k: x.kind, e: ev.getId(), h: h }; changed = true;
      } catch (err) { errs.push(x.title + ' ' + err.message); }
    });
    Object.keys(map).forEach(function (id) { if (!seen[id]) try { remove(id); } catch (err) { errs.push(err.message); } });
  } finally {
    if (changed) write_(2, JSON.stringify(map));
  }
  if (errs.length) throw new Error(errs.slice(0, 3).join('、'));
}
