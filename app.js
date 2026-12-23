(() => {
'use strict';

const KEY = 'tw-trip-v1';
// Đồng bộ 2 máy qua Google Apps Script: {url, rev, dirty}. Link nằm trên máy, không nằm trong code.
const SYNC_KEY = KEY + '-sync';
const SYNC_RE = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/;
let sync = {}, syncLast = null, syncBusy = false, pushTimer = null;
try { sync = JSON.parse(localStorage.getItem(SYNC_KEY) || '{}'); } catch (e) {}
(() => { // mở link mời dạng ...#sync=<url> là tự kết nối
  const m = location.hash.match(/sync=([^&]+)/); if (!m) return;
  const u = decodeURIComponent(m[1]);
  if (SYNC_RE.test(u) && u !== sync.url) { sync = { url: u, rev: 0, dirty: false, fresh: true }; try { localStorage.setItem(SYNC_KEY, JSON.stringify(sync)); } catch (e) {} }
  history.replaceState(null, '', location.pathname + location.search);
})();
const CATS = window.CATS, CITIES = window.CITIES, CLIMATE = window.CLIMATE;
const MODES = {
  auto:  { label: 'Tự động' },
  walk:  { label: 'Đi bộ',     speed: 4.5, over: 0,  factor: 1.3, gm: 'walking' },
  metro: { label: 'MRT',       speed: 30,  over: 9,  factor: 1.3, gm: 'transit' },
  bus:   { label: 'Bus/phà',   speed: 22,  over: 10, factor: 1.35, gm: 'transit' },
  taxi:  { label: 'Taxi/Uber', speed: 24,  over: 4,  factor: 1.35, gm: 'driving' },
  train: { label: 'Tàu TRA',   speed: 50,  over: 15, factor: 1.25, gm: 'transit' },
  hsr:   { label: 'THSR',      speed: 180, over: 25, factor: 1.15, gm: 'transit' },
  tour:  { label: 'Xe tour',   speed: 40,  over: 0,  factor: 1.35, gm: 'driving' },
};

// ---------- State ----------
const uid = () => Math.random().toString(36).slice(2, 10);
const clone = (o) => JSON.parse(JSON.stringify(o));

function normalize(t) {
  t.days = (t.days || []).map(d => ({ id: d.id || uid(), title: d.title || 'Ngày mới', start: d.start || '08:00',
    stops: (d.stops || []).map(s => ({ id: s.id || uid(), ...s })) }));
  t.ideas = (t.ideas || []).map(s => ({ id: s.id || uid(), ...s }));
  t.budget = (t.budget || []).map(b => ({ id: b.id || uid(), ...b }));
  t.checklist = (t.checklist || []).map(c => Array.isArray(c) ? { id: uid(), group: c[0], text: c[1], done: false } : { id: c.id || uid(), ...c });
  // Điền tên tiếng Anh còn thiếu từ lịch mẫu (dữ liệu cũ chưa có trường en)
  const S = window.SAMPLE_TRIP, enOf = {};
  [...S.days.flatMap(d => d.stops), ...S.ideas].forEach(s => { if (s.en) { enOf[s.name] = s.en; if (s.zh) enOf[s.zh] = enOf[s.zh] || s.en; } });
  [...t.days.flatMap(d => d.stops), ...t.ideas].forEach(s => { if (!s.en) s.en = enOf[s.name] || enOf[s.zh] || ''; });
  t.rate = +t.rate || 840; t.pax = +t.pax || 1; t.target = +t.target || 0;
  t.startDate = t.startDate || new Date().toISOString().slice(0, 10);
  return t;
}

// Cập nhật nhẹ dữ liệu đã lưu trong máy: chỉ thay phần thay đổi, giữ nguyên các chỉnh sửa khác (tick checklist, ghi chú…)
function migrate(t) {
  const S = window.SAMPLE_TRIP;
  if (!Array.isArray(t.days) || !t.days.length) return false;
  const steps = {
    'taiwan-plan-sheet-2026-12': () => {           // voucher tour 23/12
      t.days[0] = clone(S.days[0]);
      const tx = S.checklist.find(x => /^Tour KKday/.test(x.text)).text;
      (t.checklist || []).forEach(c => { if (/^Tour Dã Liễu \+ Thập Phần/.test(c.text)) c.text = tx; });
      const add = S.checklist.find(c => /thứ Tư: ngày thường/.test(c.text));
      if (add && !(t.checklist || []).some(c => c.text === add.text)) t.checklist.push(clone(add));
      return 'taiwan-plan-sheet-2026-12b';
    },
    'taiwan-plan-sheet-2026-12b': () => {          // khách sạn Tainan + chi phí thật
      if (t.days[2]) t.days[2] = clone(S.days[2]);
      if (t.days[3]) t.days[3] = clone(S.days[3]);
      (t.checklist || []).forEach(c => { if (/^Khách sạn Tainan đêm 25/.test(c.text)) c.text = S.checklist.find(x => /Royal Group Motel/.test(x.text)).text; });
      const keep = (t.budget || []).filter(b => !/^Tour (KKday|Dã Liễu)/.test(b.label) && !/^Khách sạn 5 đêm/.test(b.label));
      t.budget = [...keep.slice(0, 2), ...clone(S.budget.filter(b => /^Tour KKday|^Đêm \d/.test(b.label))), ...keep.slice(2)];
      return 'taiwan-plan-sheet-2026-12c';
    },
    'taiwan-plan-sheet-2026-12c': () => {          // món Irene chọn: thay ngày 1, 2, 3, 5, 6; giữ tick đã xong
      [0, 1, 2, 4, 5].forEach(k => {
        if (!t.days[k] || !S.days[k]) return;
        const doneNames = new Set(t.days[k].stops.filter(s => s.done).map(s => s.name));
        t.days[k] = clone(S.days[k]);
        t.days[k].stops.forEach(s => { if (doneNames.has(s.name)) s.done = true; });
      });
      const have = new Set((t.ideas || []).map(s => s.name));
      S.ideas.filter(s => /Irene chọn|Đã bỏ khỏi trưa 24\/12/.test(s.note || '') && !have.has(s.name)).forEach(s => t.ideas.push(clone(s)));
      const yk = (t.ideas || []).find(s => s.name === 'Mì bò Vĩnh Khang'), ykS = S.ideas.find(s => s.name === 'Mì bò Vĩnh Khang');
      if (yk && ykS) Object.assign(yk, { zh: ykS.zh, lat: ykS.lat, lng: ykS.lng, note: ykS.note });
      return 'taiwan-plan-sheet-2026-12d';
    },
    'taiwan-plan-sheet-2026-12d': () => {          // quán Ngọc chọn: thay ngày 1, 3, 5, 6; giữ tick đã xong
      [0, 2, 4, 5].forEach(k => {
        if (!t.days[k] || !S.days[k]) return;
        const doneNames = new Set(t.days[k].stops.filter(s => s.done).map(s => s.name));
        t.days[k] = clone(S.days[k]);
        t.days[k].stops.forEach(s => { if (doneNames.has(s.name)) s.done = true; });
      });
      const have = new Set((t.ideas || []).map(s => s.name));
      S.ideas.filter(s => /Ngọc chọn/.test(s.note || '') && !have.has(s.name)).forEach(s => t.ideas.push(clone(s)));
      return 'taiwan-plan-sheet-2026-12e';
    },
    'taiwan-plan-sheet-2026-12e': () => {          // 21 quán ăn vặt local: chỉ thêm vào tab Quán, không đụng lịch
      const have = new Set((t.ideas || []).map(s => s.name));
      S.ideas.filter(s => /^Ăn vặt local/.test(s.note || '') && !have.has(s.name)).forEach(s => t.ideas.push(clone(s)));
      return 'taiwan-plan-sheet-2026-12f';
    },
    'taiwan-plan-sheet-2026-12f': () => {          // không đi Cao Hùng: bỏ quán ở Kaohsiung khỏi tab Quán
      t.ideas = (t.ideas || []).filter(s => s.city !== 'Kaohsiung');
      return 'taiwan-plan-sheet-2026-12g';
    },
    'taiwan-plan-sheet-2026-12g': () => {          // bỏ chùa, thêm điểm tham quan: thay ngày 1, 3, 5; giữ tick đã xong
      [0, 2, 4].forEach(k => {
        if (!t.days[k] || !S.days[k]) return;
        const doneNames = new Set(t.days[k].stops.filter(s => s.done).map(s => s.name));
        t.days[k] = clone(S.days[k]);
        t.days[k].stops.forEach(s => { if (doneNames.has(s.name)) s.done = true; });
      });
      const have = new Set((t.ideas || []).map(s => s.name));
      S.ideas.filter(s => /^Tham quan\./.test(s.note || '') && !have.has(s.name)).forEach(s => t.ideas.push(clone(s)));
      return 'taiwan-plan-sheet-2026-12h';
    },
    'taiwan-plan-sheet-2026-12h': () => {          // 8 quán cafe/matcha: chỉ thêm vào tab Quán
      const have = new Set((t.ideas || []).map(s => s.name));
      S.ideas.filter(s => /^Cafe\./.test(s.note || '') && !have.has(s.name)).forEach(s => t.ideas.push(clone(s)));
      return 'taiwan-plan-sheet-2026-12i';
    },
    'taiwan-plan-sheet-2026-12i': () => {          // thêm Hakoniwa Yamamotoya (cafe nhà gỗ Nhật)
      const have = new Set((t.ideas || []).map(s => s.name));
      S.ideas.filter(s => /^Cafe\./.test(s.note || '') && !have.has(s.name)).forEach(s => t.ideas.push(clone(s)));
      return 'taiwan-plan-sheet-2026-12j';
    },
    'taiwan-plan-sheet-2026-12j': () => {          // 4 quán tráng miệng: chỉ thêm vào tab Quán
      const have = new Set((t.ideas || []).map(s => s.name));
      S.ideas.filter(s => /^Tráng miệng\./.test(s.note || '') && !have.has(s.name)).forEach(s => t.ideas.push(clone(s)));
      return 'taiwan-plan-sheet-2026-12k';
    },
    'taiwan-plan-sheet-2026-12k': () => {          // tách loại: món chính / ăn vặt & dessert / trà sữa & trà / cafe & đồ uống
      const catOf = {};
      S.days.forEach(d => d.stops.forEach(s => { catOf[s.name] = s.cat; }));
      S.ideas.forEach(s => { catOf[s.name] = s.cat; });
      const fix = s => {
        if (catOf[s.name]) s.cat = catOf[s.name];
        else if (s.cat === 'drink' && /trà|tea|茶|boba|trân châu/i.test([s.name, s.en, s.zh].join(' '))) s.cat = 'tea';
      };
      t.days.forEach(d => d.stops.forEach(fix));
      (t.ideas || []).forEach(fix);
      return 'taiwan-plan-sheet-2026-12l';
    },
    'taiwan-plan-sheet-2026-12l': () => {          // thêm bảo tàng khủng long (cafe)
      const have = new Set((t.ideas || []).map(s => s.name));
      S.ideas.filter(s => /^Bảo tàng khủng long/.test(s.name) && !have.has(s.name)).forEach(s => t.ideas.push(clone(s)));
      return 'taiwan-plan-sheet-2026-12m';
    },
    'taiwan-plan-sheet-2026-12m': () => {          // 6 quán review TikTok (Tây Môn Đình, Cửu Phần) + ghi chú mới cho Hạnh Phúc Đường, Xuân Thủy Đường
      const have = new Set((t.ideas || []).map(s => s.name));
      S.ideas.filter(s => /^Review TikTok\./.test(s.note || '') && !have.has(s.name)).forEach(s => t.ideas.push(clone(s)));
      ['Trà sữa đường đen Hạnh Phúc Đường', 'Trà sữa Xuân Thủy Đường (cha đẻ trà sữa trân châu)'].forEach(n => {
        const src = S.ideas.find(s => s.name === n), dst = (t.ideas || []).find(s => s.name === n);
        if (src && dst) dst.note = src.note;
      });
      return 'taiwan-plan-sheet-2026-12n';
    },
    'taiwan-plan-sheet-2026-12n': () => {          // thêm nốt các quán review TikTok còn lại (A Tông, Đài Trung, Nhật Nguyệt Đàm)
      const have = new Set((t.ideas || []).map(s => s.name));
      S.ideas.filter(s => /^Review TikTok\./.test(s.note || '') && !have.has(s.name)).forEach(s => t.ideas.push(clone(s)));
      return 'taiwan-plan-sheet-2026-12o';
    },
    'taiwan-plan-sheet-2026-12o': () => {          // không đi Đài Trung: bỏ quán ở Taichung khỏi tab Quán
      t.ideas = (t.ideas || []).filter(s => s.city !== 'Taichung');
      return 'taiwan-plan-sheet-2026-12p';
    },
  };
  let changed = false;
  while (steps[t.dataVersion]) { t.dataVersion = steps[t.dataVersion](); changed = true; }
  return changed && t.dataVersion === S.dataVersion;
}
function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      if (saved.dataVersion === window.SAMPLE_TRIP.dataVersion) return normalize(saved);
      if (migrate(saved)) { localStorage.setItem(KEY + '-backup', raw); return normalize(saved); }
      localStorage.setItem(KEY + '-backup', raw); // lịch cũ (bản mẫu) được cất lại, nạp lịch mới
    }
  } catch (e) {}
  return normalize(clone(window.SAMPLE_TRIP));
}
let trip = load();
let ui = { mapAll: false, view: 'home', day: 0, cat: 'all', city: 'all', q: '', pick: false, edit: false, open: null, openIdea: null, showDone: false, showDoneChecks: false };
try { Object.assign(ui, JSON.parse(localStorage.getItem(KEY + '-ui') || '{}'), { pick: false }); } catch (e) {}
if (ui.day >= trip.days.length) ui.day = 0;
save(); // ghi lại ngay nếu vừa nạp/cập nhật dữ liệu

function save() {
  const s = JSON.stringify(trip);
  try { localStorage.setItem(KEY, s); localStorage.setItem(KEY + '-ui', JSON.stringify({ view: ui.view, day: ui.day, cat: ui.cat, city: ui.city })); } catch (e) {}
  if (sync.url && !sync.fresh && syncLast !== null && s !== syncLast) { sync.dirty = true; saveSync(); schedulePush(); }
}

// ---------- Sync ----------
function saveSync() { try { localStorage.setItem(SYNC_KEY, JSON.stringify(sync)); } catch (e) {} }
function syncStatus(txt) { sync.status = txt; const el = document.getElementById('syncStatus'); if (el) el.textContent = txt; }
function schedulePush() { clearTimeout(pushTimer); pushTimer = setTimeout(push, 1500); }
function adopt(j) {
  const t = j.trip;
  const migrated = t.dataVersion !== window.SAMPLE_TRIP.dataVersion && migrate(t);
  trip = normalize(t); if (ui.day >= trip.days.length) ui.day = 0;
  syncLast = JSON.stringify(trip); sync.rev = j.rev; sync.dirty = false; delete sync.fresh; saveSync();
  try { localStorage.setItem(KEY, syncLast); } catch (e) {}
  render();
  if (migrated) { syncLast = ''; sync.dirty = true; saveSync(); schedulePush(); } // bản trên mạng cũ hơn app: cập nhật rồi đẩy lên
}
async function pull(force) {
  if (!sync.url || syncBusy) return;
  if (!force && document.querySelector('dialog[open]')) return; // đang sửa dở thì để sau
  syncBusy = true;
  try {
    const j = await (await fetch(sync.url + '?t=' + Date.now())).json();
    syncBusy = false;
    if (!j.trip) { // trên mạng chưa có gì: máy này là bản gốc
      delete sync.fresh; syncLast = ''; sync.dirty = true; saveSync(); return push();
    }
    if (j.rev > (sync.rev || 0) || sync.fresh) {
      if (sync.dirty && !sync.fresh) toast('Máy kia vừa sửa, đã tải bản mới nhất. Kiểm tra lại chỗ mày mới sửa.');
      else if (sync.fresh) toast('Đã kết nối, đang dùng chung lịch trình');
      adopt(j);
    } else if (sync.dirty) return push();
    else syncLast = JSON.stringify(trip);
    syncStatus('Đã đồng bộ · ' + new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }));
  } catch (e) { syncBusy = false; syncStatus('Mất mạng, sẽ đồng bộ lại khi có mạng'); }
}
async function push() {
  if (!sync.url) return;
  if (syncBusy) return schedulePush();
  syncBusy = true;
  const body = JSON.stringify(trip);
  try {
    const r = await fetch(sync.url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ baseRev: sync.rev || 0, trip: JSON.parse(body) }) });
    const j = await r.json();
    syncBusy = false;
    if (j.ok) {
      sync.rev = j.rev; syncLast = body; sync.dirty = JSON.stringify(trip) !== body; saveSync();
      if (sync.dirty) schedulePush();
      syncStatus('Đã đồng bộ · ' + new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }));
    } else if (j.conflict) { adopt(j); toast('Máy kia vừa sửa cùng lúc, đã tải bản mới nhất. Kiểm tra lại chỗ mày mới sửa.'); }
    else syncStatus('Lỗi đồng bộ: ' + (j.error || 'không rõ'));
  } catch (e) { syncBusy = false; syncStatus('Mất mạng, sẽ đồng bộ lại khi có mạng'); }
}
function connectSync(url) {
  url = (url || '').trim();
  if (!SYNC_RE.test(url)) { const m = $('#s-msg'); m.textContent = 'Link đồng bộ phải có dạng https://script.google.com/macros/s/…/exec'; m.hidden = false; return; }
  sync = { url, rev: 0, dirty: false, fresh: true }; saveSync(); renderSyncBox(); syncStatus('Đang kết nối…'); pull(true);
}
function renderSyncBox() {
  const on = !!sync.url;
  $('#syncOff').hidden = on; $('#syncOn').hidden = !on;
  $('#syncStatus').textContent = sync.status || (on ? 'Đang kết nối…' : '');
}
function commit() { save(); render(); }

// ---------- Helpers ----------
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const toMin = (hm) => { if (!hm) return null; const [h, m] = hm.split(':').map(Number); return h * 60 + (m || 0); };
const fmt = (min) => { min = Math.round(min); const d = Math.floor(min / 1440); min = ((min % 1440) + 1440) % 1440;
  return `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}${d > 0 ? '⁺¹' : ''}`; };
const dur = (m) => m < 60 ? `${Math.round(m)}'` : `${Math.floor(m / 60)}h${String(Math.round(m % 60)).padStart(2, '0')}`;
const nt = (n) => 'NT$' + Math.round(n).toLocaleString('vi-VN');
const vnd = (n) => Math.round(n / 1000).toLocaleString('vi-VN') + 'k ₫';
const vndFull = (n) => Math.round(n).toLocaleString('vi-VN') + ' ₫';
const hasLoc = (s) => Number.isFinite(+s.lat) && Number.isFinite(+s.lng) && s.lat !== '' && s.lat !== null;
const WD = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
function dayDate(i) { const d = new Date(trip.startDate + 'T00:00:00'); d.setDate(d.getDate() + i); return d; }
const dShort = (d) => `${WD[d.getDay()]} ${d.getDate()}/${d.getMonth() + 1}`;
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

function km(a, b) {
  const R = 6371, r = Math.PI / 180;
  const dLat = (b.lat - a.lat) * r, dLng = (b.lng - a.lng) * r;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}
function autoMode(d) { return d < 1.0 ? 'walk' : d < 18 ? 'metro' : d < 80 ? 'train' : 'hsr'; }
function fare(mode, d) {
  switch (mode) {
    case 'walk': return 0;
    case 'metro': return d <= 5 ? 20 : Math.min(65, 20 + Math.ceil((d - 5) / 3) * 5);
    case 'bus': return d < 8 ? 15 : Math.round(15 + (d - 8) * 2);
    case 'taxi': return Math.round((85 + Math.max(0, d - 1.25) * 25) / 5) * 5 / (trip.pax || 1);
    case 'train': return Math.max(15, Math.round(d * 1.5));
    case 'hsr': return Math.round(d * 4.4 / 10) * 10;
  }
  return 0;
}
function leg(a, b) {
  if (!hasLoc(a) || !hasLoc(b)) return { mode: b.mode || 'auto', km: 0, min: +b.legMin || 0, cost: +b.legCost || 0, unknown: true };
  const straight = km(a, b);
  const mode = (!b.mode || b.mode === 'auto') ? autoMode(straight) : b.mode;
  const M = MODES[mode];
  const d = straight * M.factor;
  let min = M.over + d / M.speed * 60;
  if (mode === 'walk') min = d / M.speed * 60;
  const out = { mode, km: d, min: Math.max(2, Math.round(min / 5) * 5), cost: fare(mode, d), auto: !b.mode || b.mode === 'auto' };
  if (b.legMin !== undefined && b.legMin !== '' && b.legMin !== null) out.min = +b.legMin;
  if (b.legCost !== undefined && b.legCost !== '' && b.legCost !== null) out.cost = +b.legCost;
  return out;
}
function parseHours(h) {
  const m = /(\d{1,2}):(\d{2})\s*[-–~]\s*(\d{1,2}):(\d{2})/.exec(h || '');
  if (!m) return null;
  const o = +m[1] * 60 + +m[2]; let c = +m[3] * 60 + +m[4];
  if (c <= o) c += 1440;
  return { o, c };
}
function computeDay(day) {
  let t = toMin(day.start) ?? 480;
  const rows = []; let kmSum = 0, cost = 0, transit = 0;
  day.stops.forEach((s, i) => {
    let lg = null;
    if (i > 0) { lg = leg(day.stops[i - 1], s); t += lg.min; kmSum += lg.km; cost += lg.cost; transit += lg.min; }
    let arrive = t, wait = 0, late = 0;
    if (s.at) { const lock = toMin(s.at); if (arrive < lock) { wait = lock - arrive; arrive = lock; } else if (arrive > lock + 5) late = arrive - lock; }
    const leave = arrive + (+s.dur || 0);
    const hrs = parseHours(s.hours);
    let closed = null;
    if (hrs) {
      const a = arrive % 1440, l = a + (+s.dur || 0);
      const inRange = (x) => (x >= hrs.o && x <= hrs.c) || (x + 1440 >= hrs.o && x + 1440 <= hrs.c);
      if (!inRange(a)) closed = a < hrs.o ? `Chưa mở (mở ${fmt(hrs.o)})` : 'Đã đóng cửa';
      else if (!inRange(l)) closed = `Đóng ${fmt(hrs.c)}`;
    }
    cost += +s.cost || 0;
    rows.push({ s, i, leg: lg, arrive, leave, wait, late, closed });
    t = leave;
  });
  return { rows, end: t, km: kmSum, cost, transit };
}
function weekdayWarn(s, date) {
  const n = (s.note || '') + ' ' + (s.hours || '');
  if (date.getDay() === 1 && /nghỉ thứ hai|closed mon|đóng cửa thứ hai/i.test(n)) return 'Hôm nay thứ Hai — có thể nghỉ';
  return null;
}
function gmPlace(s) { return hasLoc(s) ? `https://www.google.com/maps/search/?api=1&query=${s.lat},${s.lng}` : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([s.zh || s.en || s.name, s.city, 'Taiwan'].filter(Boolean).join(' '))}`; }
function gmDir(a, b, mode) { return `https://www.google.com/maps/dir/?api=1&origin=${a.lat},${a.lng}&destination=${b.lat},${b.lng}&travelmode=${MODES[mode]?.gm || 'transit'}`; }
function gmDay(stops) {
  const p = stops.filter(hasLoc); if (p.length < 2) return p[0] ? gmPlace(p[0]) : '#';
  const wp = p.slice(1, -1).slice(0, 9).map(s => `${s.lat},${s.lng}`).join('|');
  return `https://www.google.com/maps/dir/?api=1&origin=${p[0].lat},${p[0].lng}&destination=${p.at(-1).lat},${p.at(-1).lng}${wp ? '&waypoints=' + encodeURIComponent(wp) : ''}&travelmode=transit`;
}
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => t.hidden = true, 2600); }

// ---------- Route optimisation ----------
// Khi thứ tự đổi, chặng nào có điểm xuất phát mới thì bỏ phương tiện/giá ghi đè cũ.
function snapshot(stops) { return stops.map(s => s.id); }
function fixLegs(stops, before) {
  stops.forEach((s, i) => {
    const prevNow = i ? stops[i - 1].id : null, j = before.indexOf(s.id), prevThen = j > 0 ? before[j - 1] : null;
    if (j !== -1 && prevNow !== prevThen) { s.mode = 'auto'; delete s.legMin; delete s.legCost; }
  });
}
function insertSmart(stops, p) {
  if (!hasLoc(p) || stops.length < 2) { stops.push(p); return stops.length - 1; }
  let best = stops.length, bestCost = hasLoc(stops.at(-1)) ? km(stops.at(-1), p) : Infinity;
  for (let i = 1; i < stops.length; i++) {
    const a = stops[i - 1], b = stops[i];
    if (!hasLoc(a) || !hasLoc(b)) continue;
    const c = km(a, p) + km(p, b) - km(a, b);
    if (c < bestCost) { bestCost = c; best = i; }
  }
  const nxt = stops[best]; if (nxt) { nxt.mode = 'auto'; delete nxt.legMin; delete nxt.legCost; }
  stops.splice(best, 0, p); return best;
}
function optimize(stops) {
  if (stops.length < 4 || !stops.every(hasLoc)) return false;
  const before = snapshot(stops);
  const first = stops[0], last = stops.at(-1);
  let mid = stops.slice(1, -1), route = [first], cur = first;
  while (mid.length) { let bi = 0; mid.forEach((s, i) => { if (km(cur, s) < km(cur, mid[bi])) bi = i; }); cur = mid.splice(bi, 1)[0]; route.push(cur); }
  route.push(last);
  const len = (r) => r.reduce((a, s, i) => i ? a + km(r[i - 1], s) : 0, 0);
  let improved = true;
  while (improved) {
    improved = false;
    for (let i = 1; i < route.length - 2; i++) for (let k = i + 1; k < route.length - 1; k++) {
      const n = [...route.slice(0, i), ...route.slice(i, k + 1).reverse(), ...route.slice(k + 1)];
      if (len(n) + 1e-9 < len(route)) { route = n; improved = true; }
    }
  }
  stops.splice(0, stops.length, ...route);
  fixLegs(stops, before);
  return true;
}

// ---------- Map ----------
let map, dayLayer, ideaLayer, routeLayer, pickResolve = null;
function initMap() {
  map = L.map('map', { zoomControl: true, attributionControl: true }).setView([25.05, 121.53], 12);
  L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
    maxZoom: 19, subdomains: 'abcd', attribution: '&copy; OpenStreetMap, &copy; CARTO' }).addTo(map);
  routeLayer = L.layerGroup().addTo(map);
  ideaLayer = L.layerGroup().addTo(map);
  dayLayer = L.layerGroup().addTo(map);
  map.on('popupopen', (e) => { const el = e.popup.getElement(); if (el && !el._tw) { el._tw = 1; el.addEventListener('click', onAction); } });
  map.on('click', (e) => {
    if (!ui.pick || !pickResolve) return;
    const r = pickResolve; pickResolve = null; ui.pick = false; $('#pickBanner').hidden = true;
    r({ lat: +e.latlng.lat.toFixed(6), lng: +e.latlng.lng.toFixed(6) });
  });
}
function pinIcon(n, color, done) { return L.divIcon({ className: '', html: `<div class="mk${done ? ' done' : ''}" style="--c:${color}"><span>${n}</span></div>`, iconSize: [28, 28], iconAnchor: [14, 28], popupAnchor: [0, -26] }); }
function dotIcon(color) { return L.divIcon({ className: '', html: `<div class="mk-idea" style="--c:${color}"></div>`, iconSize: [14, 14], iconAnchor: [7, 7] }); }
let lastFitDay = -1;
function renderMapView() {
  $('#mapChips').innerHTML = `<button class="day-chip ${ui.mapAll ? 'on' : ''}" data-action="map-all"><b>Cả chuyến</b><span>${trip.days.length} ngày</span></button>` +
    trip.days.map((d, i) => `<button class="day-chip ${!ui.mapAll && i === ui.day ? 'on' : ''}" data-action="map-day" data-i="${i}"><b>N${i + 1}</b><span>${esc(dayCity(i))}</span></button>`).join('');
  $('#mapLegend').innerHTML = ui.mapAll
    ? trip.days.map((d, k) => `<span><i style="background:${DAY_COLORS[k % DAY_COLORS.length]}"></i>N${k + 1} ${esc(dayCity(k))}</span>`).join('')
    : `<span><i style="background:#D6517E"></i>Đi bộ</span><span><i style="background:#3E8FC4"></i>MRT / tàu / bus</span><span><i style="background:#E39B3F"></i>Taxi / xe tour</span><span><i style="background:#B8B0C4"></i>Đã xong</span>`;
}
function renderMap(force) {
  if (!map) return;
  dayLayer.clearLayers(); routeLayer.clearLayers(); ideaLayer.clearLayers();
  if (ui.mapAll) {
    const all = [];
    trip.days.forEach((d, k) => {
      const col = DAY_COLORS[k % DAY_COLORS.length], pts = d.stops.filter(hasLoc);
      if (pts.length > 1) L.polyline(pts.map(s => [+s.lat, +s.lng]), { color: col, weight: 3, opacity: .85, dashArray: '6 6' }).addTo(routeLayer);
      pts.forEach(s => { all.push([+s.lat, +s.lng]);
        L.marker([s.lat, s.lng], { icon: L.divIcon({ className: '', html: `<div class="mk-dot${s.done ? ' done' : ''}" style="--c:${col}"></div>`, iconSize: [12, 12], iconAnchor: [6, 6] }) })
          .bindPopup(`<b>${esc(s.name)}</b><span class="small">N${k + 1}${s.en ? ' · ' + esc(s.en) : ''}</span><br><button class="btn sm" data-action="goto" data-day="${k}" data-id="${s.id}">Xem trong lịch</button>`).addTo(dayLayer); });
    });
    if ((force || lastFitDay !== 'all') && all.length) { lastFitDay = 'all'; map.fitBounds(L.latLngBounds(all), { padding: [30, 30] }); }
    return;
  }
  const day = trip.days[ui.day]; if (!day) return;
  const pts = day.stops.filter(hasLoc);
  day.stops.forEach((s, i) => {
    if (!hasLoc(s)) return;
    const m = L.marker([s.lat, s.lng], { icon: pinIcon(i + 1, s.done ? '#B8B0C4' : (CATS[s.cat]?.color || '#555'), s.done), draggable: true });
    m.bindPopup(`<b>${i + 1}. ${esc(s.name)}</b>${s.en ? `<span class="en">${esc(s.en)}</span><br>` : ''}<span class="zh">${esc(s.zh || '')}</span><br><span class="muted small">Kéo pin để chỉnh vị trí</span><br><button class="btn sm" data-action="edit" data-day="${ui.day}" data-id="${s.id}">Sửa</button>`);
    m.on('dragend', (e) => { const p = e.target.getLatLng(); s.lat = +p.lat.toFixed(6); s.lng = +p.lng.toFixed(6); save(); renderMap(); toast('Đã cập nhật vị trí'); });
    dayLayer.addLayer(m);
  });
  for (let i = 1; i < day.stops.length; i++) {
    const a = day.stops[i - 1], b = day.stops[i];
    if (!hasLoc(a) || !hasLoc(b)) continue;
    const lg = leg(a, b);
    const style = b.done ? { color: '#B8B0C4', weight: 3, dashArray: '4 6' }
      : lg.mode === 'walk' ? { color: '#D6517E', weight: 3, dashArray: '2 6' }
      : ['taxi', 'tour'].includes(lg.mode) ? { color: '#E39B3F', weight: 3, dashArray: '8 6' }
      : { color: '#3E8FC4', weight: 3, dashArray: null };
    L.polyline([[a.lat, a.lng], [b.lat, b.lng]], { ...style, opacity: .9 }).addTo(routeLayer);
  }
  if ($('#showIdeas').checked) {
    trip.ideas.filter(hasLoc).forEach(s => {
      const m = L.marker([s.lat, s.lng], { icon: dotIcon(CATS[s.cat]?.color || '#555') });
      m.bindPopup(`<b>${esc(s.name)}</b>${s.en ? `<span class="en">${esc(s.en)}</span><br>` : ''}<span class="small">${esc(CATS[s.cat]?.label || '')} · ${s.cost ? nt(s.cost) : 'miễn phí'}</span><br><button class="btn sm" data-action="idea-to-day" data-id="${s.id}" data-target="${ui.day}">+ Thêm vào N${ui.day + 1}</button>`);
      ideaLayer.addLayer(m);
    });
  }
  if ((force || lastFitDay !== ui.day) && pts.length) {
    lastFitDay = ui.day;
    map.fitBounds(L.latLngBounds(pts.map(s => [s.lat, s.lng])), { padding: [36, 36], maxZoom: 15 });
  }
}

// ---------- Icons & tiles ----------
const SV = (d, s = 18) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC = {
  pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  arrow: '<path d="M9 6l6 6-6 6"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  more: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
  grip: '<circle cx="9" cy="6" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="18" r="1"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
};
const CAT_IC = {
  sight: '<path d="M3 19l6-9 4 6 3-4 5 7z"/><circle cx="16.5" cy="6.5" r="2"/>',
  food: '<path d="M4 11h16a8 8 0 0 1-16 0z"/><path d="M9 7.5c0-1.5 1.5-1.5 1.5-3M13.5 7.5c0-1.5 1.5-1.5 1.5-3"/>',
  snack: '<path d="M4 13h16l-1.5 6.5h-13z"/><path d="M6 13a6 6 0 0 1 12 0"/><path d="M12 7V4.5"/><circle cx="12" cy="4" r=".9"/>',
  drink: '<path d="M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path d="M16 10.5h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M8.5 6c0-1 1-1 1-2M12 6c0-1 1-1 1-2"/>',
  tea: '<path d="M7 8h10l-1.4 12H8.4z"/><path d="M6 8h12"/><path d="M12.5 8l2.5-5"/><circle cx="10.5" cy="16.5" r=".9"/><circle cx="13.5" cy="17.5" r=".9"/><circle cx="12" cy="14.5" r=".9"/>',
  market: '<path d="M4 9l1.6-4.5h12.8L20 9"/><path d="M4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0"/><path d="M5.5 12v8h13v-8"/>',
  shop: '<path d="M6 8h12l-1 12H7z"/><path d="M9 8a3 3 0 0 1 6 0"/>',
  hotel: '<path d="M3 19V9M3 15h18v4M21 19v-4a3 3 0 0 0-3-3h-7v3"/><circle cx="7" cy="12" r="1.6"/>',
  transport: '<rect x="6" y="3" width="12" height="13" rx="3"/><path d="M6 10h12M8.5 16L7 20M15.5 16l1.5 4"/><circle cx="9" cy="13" r=".9"/><circle cx="15" cy="13" r=".9"/>',
  plane: '<path d="M10.5 13.5L4 11.5l1-2 7.2 1L16.5 4h2l-2.3 7.3 4.8 2v2l-6-1.2-3 5.4h-2z"/>',
};
function tile(s, size = 40) {
  const col = CATS[s.cat]?.color || '#5F6B66';
  if (s.img) return `<span class="tile" style="--c:${col};--s:${size}px"><img src="${esc(s.img)}" alt="" loading="lazy" referrerpolicy="no-referrer"></span>`;
  const k = /BR381|Airport|sân bay/i.test(s.name + ' ' + (s.en || '')) ? 'plane' : s.cat;
  return `<span class="tile" style="--c:${col};--s:${size}px">${SV(CAT_IC[k] || CAT_IC.sight, Math.round(size * .52))}</span>`;
}
function warnTags(r, date) {
  const s = r.s, w = [];
  if (r.late) w.push(`<span class="tag bad">Trễ ${dur(r.late)} so với ${esc(s.at)}</span>`);
  if (r.closed) w.push(`<span class="tag warn">${esc(r.closed)}</span>`);
  const wd = weekdayWarn(s, date); if (wd) w.push(`<span class="tag warn">${wd}</span>`);
  if (!hasLoc(s)) w.push(`<span class="tag warn">Chưa có vị trí</span>`);
  return w.join('');
}
function dayMeta(i) {
  const d = trip.days[i], c = computeDay(d), wx = weatherFor(i);
  return [`${d.stops.length} điểm`, d.stops.length ? `${fmt(toMin(d.start))}–${fmt(c.end)}` : '', nt(c.cost), wx ? `${wx.lo}–${wx.hi}°C` : ''].filter(Boolean).join(' · ');
}

// ---------- Render: plan ----------
let sortable;
function renderPlan() {
  $('#dayChips').innerHTML = trip.days.map((d, i) => {
    const left = d.stops.filter(s => !s.done).length;
    return `<button class="day-chip ${i === ui.day ? 'on' : ''}" data-action="day" data-i="${i}"><b>N${i + 1}</b><span>${dShort(dayDate(i))}${d.stops.length && !left ? ' · xong' : ''}</span></button>`;
  }).join('') + (ui.edit ? `<button class="day-chip add" data-action="add-day" aria-label="Thêm ngày">+ Ngày</button>` : '');

  const day = trip.days[ui.day];
  if (!day) { $('#dayPanel').innerHTML = `<div class="empty">Chưa có ngày nào. Bấm “Sửa lịch” rồi “+ Ngày”.</div>`; return; }
  const date = dayDate(ui.day), c = computeDay(day);
  const done = c.rows.filter(r => r.s.done), todo = c.rows.filter(r => !r.s.done);
  const nextId = todo[0]?.s.id;
  let html = `
    <div class="day-head">
      <div class="day-head-top">
        <div class="day-head-text">
          <p class="eyebrow">N${ui.day + 1} · ${dShort(date)}</p>
          ${ui.edit ? `<input class="day-title" id="dayTitle" value="${esc(day.title)}" aria-label="Tên ngày">` : `<h2 class="day-title">${esc(day.title)}</h2>`}
          <p class="day-meta-line">${dayMeta(ui.day)}</p>
        </div>
        <details class="menu">
          <summary class="icon-btn" aria-label="Thêm tuỳ chọn">${SV(IC.more, 20)}</summary>
          <div class="menu-pop">
            <button data-action="show-map">Xem ngày này trên bản đồ</button>
            <button data-action="optimize">Tối ưu thứ tự</button>
            <a href="${gmDay(day.stops)}" target="_blank" rel="noopener">Mở route Google Maps</a>
            <button data-action="del-day" class="danger">Xoá ngày</button>
          </div>
        </details>
      </div>
      ${ui.edit ? `<label class="chk start-time">Bắt đầu lúc <input type="time" id="dayStart" value="${esc(day.start)}"></label>` : ''}
      <div class="day-actions">
        <button class="btn sm" data-action="new-stop">${SV(IC.plus, 16)} Thêm</button>
        <button class="btn sm ${ui.edit ? '' : 'ghost'}" data-action="toggle-edit">${ui.edit ? 'Xong' : 'Sửa lịch'}</button>
      </div>
    </div>`;
  if (done.length) html += `
    <div class="done-box">
      <button class="done-fold" data-action="toggle-done">${SV(IC.check, 16)} Đã xong ${done.length} điểm <span>${ui.showDone ? 'Ẩn' : 'Xem'}</span></button>
      ${ui.showDone ? `<ul class="done-list">${done.map(r => `<li><button class="check-btn on" data-action="toggle-stop" data-id="${r.s.id}" aria-label="Bỏ đánh dấu ${esc(r.s.name)}">${SV(IC.check, 16)}</button><span class="t">${fmt(r.arrive)}</span><span>${esc(r.s.name)}</span></li>`).join('')}</ul>` : ''}
    </div>`;
  if (!day.stops.length) html += `<div class="empty">Ngày trống. Bấm “Thêm”, hoặc vào tab Quán để chọn chỗ ăn.</div>`;
  else if (!todo.length) html += `<div class="empty">Xong hết ngày này rồi. Nghỉ thôi.</div>`;
  html += `<ol class="timeline ${ui.edit ? 'editing' : ''}" id="timeline">`;
  todo.forEach(r => {
    const s = r.s, open = ui.open === s.id, prev = day.stops[r.i - 1];
    if (r.leg) {
      const L_ = r.leg;
      const info = `${MODES[L_.mode]?.label || ''} · ${dur(L_.min)}${L_.cost ? ` · ${nt(L_.cost)}` : ''}`;
      const sel = `<select data-action="mode" data-id="${s.id}" aria-label="Phương tiện">${Object.entries(MODES).map(([k, m]) => `<option value="${k}" ${((s.mode || 'auto') === k) ? 'selected' : ''}>${k === 'auto' ? `Tự động (${MODES[L_.mode]?.label || ''})` : m.label}</option>`).join('')}</select>`;
      html += `<li class="leg" data-leg="${s.id}"><div class="leg-line"></div><div class="leg-body">${ui.edit ? sel + `<span>${dur(L_.min)}</span>` : `<span>${info}</span>`}${r.wait ? `<span class="wait">chờ ${dur(r.wait)}</span>` : ''}</div></li>`;
    }
    const warns = warnTags(r, date);
    html += `<li class="stop ${s.id === nextId ? 'next' : ''} ${open ? 'open' : ''}" data-id="${s.id}">
      <div class="stop-time"><b>${fmt(r.arrive)}</b>${s.at ? '<span>cố định</span>' : ''}</div>
      <div class="stop-card">
        <div class="stop-row" data-action="open-stop" data-id="${s.id}" role="button" tabindex="0" aria-expanded="${open}">
          ${ui.edit ? `<span class="drag" aria-label="Kéo để đổi thứ tự">${SV(IC.grip, 18)}</span>` : ''}
          ${tile(s)}
          <div class="stop-name">
            ${s.id === nextId ? '<span class="next-badge">Tiếp theo</span>' : ''}
            <b>${esc(s.name)}${typeof storyOf === 'function' && storyOf(s) ? '<span class="story-dot">story</span>' : ''}</b>
            <span class="sub">${[s.en, s.dur ? dur(+s.dur) : '', +s.cost ? nt(s.cost) : ''].filter(Boolean).map(esc).join(' · ')}</span>
            ${warns ? `<span class="warns">${warns}</span>` : ''}
          </div>
          <button class="check-btn" data-action="toggle-stop" data-id="${s.id}" aria-label="Đánh dấu đã xong ${esc(s.name)}">${SV(IC.check, 18)}</button>
        </div>
        ${open ? `<div class="stop-detail">
          ${s.zh ? `<p class="zh">${esc(s.zh)}</p>` : ''}
          ${s.note ? `<p class="stop-note">${esc(s.note)}</p>` : ''}
          ${s.hours ? `<p class="small muted">Giờ mở cửa ${esc(s.hours)}</p>` : ''}
          <div class="detail-actions">
            ${typeof storyOf === 'function' && storyOf(s) ? `<button class="btn sm story-btn" data-action="story" data-id="${s.id}">📖 Story</button>` : ''}
            ${s.zh ? `<button class="btn sm ghost" data-action="driver" data-day="${ui.day}" data-id="${s.id}">Đưa tài xế</button>` : ''}
            ${prev && hasLoc(prev) && hasLoc(s) ? `<a class="btn sm ghost" href="${gmDir(prev, s, r.leg?.mode)}" target="_blank" rel="noopener">Chỉ đường</a>` : ''}
            <a class="btn sm ghost" href="${gmPlace(s)}" target="_blank" rel="noopener">Bản đồ</a>
            <button class="btn sm ghost" data-action="edit" data-day="${ui.day}" data-id="${s.id}">Sửa</button>
          </div>
        </div>` : ''}
      </div>
    </li>`;
  });
  html += `</ol>`;
  $('#dayPanel').innerHTML = html;

  sortable?.destroy(); sortable = null;
  if (ui.edit && window.Sortable) sortable = Sortable.create($('#timeline'), {
    handle: '.drag', draggable: '.stop', animation: 150, filter: '.leg',
    onEnd: () => {
      const ids = [...document.querySelectorAll('#timeline .stop')].map(el => el.dataset.id);
      const before = snapshot(day.stops), byId = Object.fromEntries(day.stops.map(s => [s.id, s]));
      let k = 0; // chỉ xếp lại các điểm chưa xong, giữ chỗ của điểm đã xong
      day.stops = day.stops.map(s => s.done ? s : byId[ids[k++]]);
      fixLegs(day.stops, before);
      commit(); toast('Đã đổi thứ tự, giờ đã tính lại');
    },
  });
}

// ---------- Render: explore ----------
// Tab Quán: quán để dành + các quán ăn uống đã xếp trong lịch (hiện nhãn ngày, bấm để tới lịch)
const CITY_TAG = { 'Đài Bắc': 'Taipei', 'Đài Nam': 'Tainan', 'A Lý Sơn': 'Alishan', 'Đài Trung': 'Chiayi', 'Cao Hùng': 'Kaohsiung', 'Hoa Liên': 'Hualien' };
const PLACE_CATS = ['food', 'snack', 'tea', 'drink', 'market', 'sight', 'shop'];
function exploreItems() {
  const sched = [];
  trip.days.forEach((d, k) => computeDay(d).rows.forEach(r => {
    const s = r.s;
    if (!PLACE_CATS.includes(s.cat) || !hasLoc(s)) return;
    sched.push({ s, k, t: r.arrive, city: CITY_TAG[nearestCity([+s.lat, +s.lng])] || '' });
  }));
  const ideas = trip.ideas.map(s => ({ s, k: null, city: s.city || '' }));
  return [...sched, ...ideas];
}
function renderExplore() {
  const all = exploreItems();
  if (ui.cat === 'sched' || ui.cat === 'free') ui.cat = 'all';
  $('#catChips').innerHTML = [['all', 'Tất cả'], ...Object.entries(CATS).filter(([k]) => all.some(x => x.s.cat === k)).map(([k, v]) => [k, v.label])]
    .map(([k, l]) => `<button class="chip ${ui.cat === k ? 'on' : ''}" data-action="cat" data-cat="${k}">${l}</button>`).join('');
  const cities = [...new Set(all.map(x => x.city).filter(Boolean))];
  $('#cityChips').innerHTML = cities.length ? [['all', 'Mọi nơi'], ...cities.map(c => [c, c])]
    .map(([k, l]) => `<button class="chip ${ui.city === k ? 'on' : ''}" data-action="city" data-city="${esc(k)}">${esc(l)}</button>`).join('') : '';
  const q = ui.q.trim().toLowerCase();
  const list = all.filter(({ s, k, city }) =>
    (ui.cat === 'all' || s.cat === ui.cat) &&
    (ui.city === 'all' || city === ui.city) &&
    (!q || [s.name, s.en, s.zh, s.note].join(' ').toLowerCase().includes(q)));
  $('#ideaList').innerHTML = list.length ? list.map(({ s, k, t, city }) => {
    const open = ui.openIdea === s.id, inPlan = k !== null;
    const action = inPlan ? '' : `<button class="add-btn" data-action="pick-day" data-id="${s.id}" aria-label="Thêm ${esc(s.name)} vào lịch">${SV(IC.plus, 20)}</button>`;
    const planLine = inPlan ? `<span class="plan-line${s.done ? ' done' : ''}">${s.done ? 'Đã đi · ' : 'Trong lịch · '}N${k + 1} · ${dShort(dayDate(k))} · ${fmt(t)}</span>` : '';
    return `<li class="idea ${open ? 'open' : ''} ${inPlan ? 'in-plan' : ''}">
      <div class="idea-row" data-action="open-idea" data-id="${s.id}" role="button" tabindex="0" aria-expanded="${open}">
        ${tile(s, 44)}
        <div class="idea-name"><b>${esc(s.name)}${typeof storyOf === 'function' && storyOf(s) ? '<span class="story-dot">story</span>' : ''}</b><span class="sub">${[s.en, city, +s.cost ? nt(s.cost) : ''].filter(Boolean).map(esc).join(' · ')}</span>${planLine}</div>
        ${action}
      </div>
      ${open ? `<div class="idea-detail">
        ${s.zh ? `<p class="zh">${esc(s.zh)}</p>` : ''}
        ${s.note ? `<p class="stop-note">${esc(s.note)}</p>` : ''}
        ${s.hours ? `<p class="small muted">Giờ mở cửa ${esc(s.hours)}</p>` : ''}
        <div class="detail-actions">
          ${typeof storyOf === 'function' && storyOf(s) ? `<button class="btn sm story-btn" data-action="story" data-id="${s.id}">📖 Story</button>` : ''}
          ${inPlan ? `<button class="btn sm" data-action="goto" data-day="${k}" data-id="${s.id}">Xem trong lịch N${k + 1}</button>` : ''}
          <a class="btn sm ghost" href="${gmPlace(s)}" target="_blank" rel="noopener">Bản đồ</a>
          <button class="btn sm ghost" data-action="edit" data-day="${inPlan ? k : 'idea'}" data-id="${s.id}">Sửa</button>
        </div>
      </div>` : ''}
    </li>`; }).join('') : `<li class="empty">Không có chỗ nào khớp. Bấm “+ Địa điểm mới” để thêm.</li>`;
}
function openDayPicker(id) {
  const s = trip.ideas.find(x => x.id === id); if (!s) return;
  $('#dayPickTitle').textContent = `Thêm “${s.name}” vào ngày nào?`;
  $('#dayPickList').innerHTML = trip.days.map((d, i) => `<button class="day-pick" data-action="idea-to-day" data-id="${id}" data-target="${i}"><b>N${i + 1} · ${dShort(dayDate(i))}</b><span>${esc(d.title)}</span></button>`).join('');
  $('#dayDlg').showModal();
}

// ---------- Weather ----------
let wxData = {}; // dayIndex -> {hi, lo, rain, code}
const WX = (c) => c == null ? '' : c === 0 ? '☀️' : c <= 2 ? '🌤' : c === 3 ? '☁️' : c <= 48 ? '🌫' : c <= 57 ? '🌦' : c <= 67 ? '🌧' : c <= 77 ? '❄️' : c <= 82 ? '🌧' : '⛈';
const WXT = (c) => c == null ? '' : c === 0 ? 'Nắng' : c <= 2 ? 'Ít mây' : c === 3 ? 'Nhiều mây' : c <= 48 ? 'Sương mù' : c <= 57 ? 'Mưa phùn' : c <= 67 ? 'Mưa' : c <= 77 ? 'Tuyết' : c <= 82 ? 'Mưa rào' : 'Dông';
function dayCity(i) {
  const p = trip.days[i]?.stops.filter(hasLoc) || [];
  const count = {};
  p.forEach(s => { const c = nearestCity([+s.lat, +s.lng]); count[c] = (count[c] || 0) + 1; });
  return Object.entries(count).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Đài Bắc';
}
function dayCenter(i) { return CITIES[dayCity(i)]; }
function nearestCity(c) { let best = 'Đài Bắc', bd = Infinity; for (const [n, p] of Object.entries(CITIES)) { const d = km({ lat: c[0], lng: c[1] }, { lat: p[0], lng: p[1] }); if (d < bd) { bd = d; best = n; } } return best; }
function weatherFor(i) {
  if (wxData[i]) { const w = wxData[i]; return { ...w, icon: WX(w.code) }; }
  const city = dayCity(i); const m = dayDate(i).getMonth();
  const [hi, lo, rd] = CLIMATE[city][m];
  return { hi, lo, rain: Math.round(rd / 30 * 100), clim: true, city, icon: rd > 10 ? '🌦' : '🌤' };
}
async function fetchWeather() {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const idx = trip.days.map((_, i) => i).filter(i => { const diff = (dayDate(i) - today) / 864e5; return diff >= 0 && diff <= 15; });
  if (!idx.length) { renderWeather(); return; }
  try {
    const lats = idx.map(i => dayCenter(i)[0].toFixed(3)).join(','), lngs = idx.map(i => dayCenter(i)[1].toFixed(3)).join(',');
    const start = iso(dayDate(idx[0])), end = iso(dayDate(idx.at(-1)));
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lngs}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FTaipei&start_date=${start}&end_date=${end}`);
    if (!r.ok) throw new Error(r.status);
    let j = await r.json(); if (!Array.isArray(j)) j = [j];
    idx.forEach((di, k) => {
      const d = j[k].daily, at = d.time.indexOf(iso(dayDate(di)));
      if (at >= 0) wxData[di] = { hi: Math.round(d.temperature_2m_max[at]), lo: Math.round(d.temperature_2m_min[at]), rain: d.precipitation_probability_max[at], code: d.weather_code[at], city: dayCity(di) };
    });
  } catch (e) { console.warn('weather', e); }
  render();
}
function clothes(w) {
  const t = [];
  if (w.lo <= 12) t.push('Lạnh: áo giữ nhiệt + áo khoác dày');
  else if (w.lo <= 17) t.push('Mát lạnh: áo khoác nhẹ, mặc nhiều lớp');
  else if (w.hi >= 31) t.push('Nóng ẩm: đồ mỏng, kem chống nắng, uống nhiều nước');
  else t.push('Dễ chịu: áo thun + áo khoác mỏng buổi tối');
  if ((w.rain ?? 0) >= 40) t.push('mang ô/áo mưa');
  return t.join(' · ');
}
function renderWeather() {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const daysAway = Math.round((dayDate(0) - today) / 864e5);
  $('#weatherNote').textContent = daysAway > 15
    ? `Còn ${daysAway} ngày nữa mới đi. Đang hiện số liệu trung bình nhiều năm; dự báo thật sẽ tự hiện khi còn ≤ 16 ngày.`
    : 'Dự báo từ Open-Meteo cho khu vực trung tâm các điểm trong ngày. Ngày ngoài tầm dự báo dùng số liệu trung bình.';
  $('#weatherList').innerHTML = trip.days.map((d, i) => {
    const w = weatherFor(i);
    return `<article class="card"><div><b>N${i + 1} · ${dShort(dayDate(i))}</b><p class="small muted">${esc(d.title)}</p>
      <p class="small">${w.icon} ${w.clim ? `Trung bình tháng · ${w.city}` : `${WXT(w.code)} · ${w.city}`}${w.rain != null ? ` · ${w.clim ? 'khả năng mưa' : 'mưa'} ${w.rain}%` : ''}</p></div>
      <div class="wx-temp">${w.hi}°<br><small>${w.lo}°</small></div>
      <p class="wx-tip">${clothes(w)}</p></article>`;
  }).join('');
}

// ---------- Budget ----------
function renderBudget() {
  const r = trip.rate;
  $('#rateNote').textContent = `Tỷ giá đang dùng: 1 TWD = ${r.toLocaleString('vi-VN')} ₫ · ${trip.pax} người (taxi chia đều). Đổi trong Cài đặt.`;
  let dayTotal = 0;
  const rows = trip.days.map((d, i) => {
    const c = computeDay(d); const tr = c.rows.reduce((a, x) => a + (x.leg?.cost || 0), 0); const st = c.cost - tr; dayTotal += c.cost;
    return `<tr><td>N${i + 1} · ${dShort(dayDate(i))}<br><span class="muted small">${esc(d.title)}</span></td><td class="num">${nt(st)}</td><td class="num">${nt(tr)}</td><td class="num"><b>${nt(c.cost)}</b><br><span class="muted small">${vnd(c.cost * r)}</span></td></tr>`;
  }).join('');
  $('#dayCosts').innerHTML = `<thead><tr><th>Ngày</th><th class="num">Vé & ăn</th><th class="num">Di chuyển</th><th class="num">Tổng</th></tr></thead><tbody>${rows}</tbody>`;
  const fixedVnd = trip.budget.reduce((a, b) => a + (b.cur === 'VND' ? +b.amount : +b.amount * r), 0);
  const grand = fixedVnd + dayTotal * r;
  $('#budgetTotals').innerHTML = `
    <div class="total"><span>Trong lịch trình</span><b>${nt(dayTotal)}</b><small>${vndFull(dayTotal * r)}</small></div>
    <div class="total"><span>Cố định</span><b>${vndFull(fixedVnd)}</b><small>${nt(fixedVnd / r)}</small></div>
    <div class="total grand"><span>Tổng / người</span><b>${vndFull(grand)}</b><small>${nt(grand / r)} · nên dư thêm 10–15%</small></div>
    ${trip.target ? `<div class="total"><span>So với ngân sách ${vndFull(trip.target)}</span><b>${grand <= trip.target ? 'Còn dư ' : 'Vượt '}${vndFull(Math.abs(trip.target - grand))}</b><small>${Math.round(grand / trip.target * 100)}% ngân sách</small></div>` : ''}`;
  $('#fixedCosts').innerHTML = trip.budget.map(b => `
    <div class="cost-row" data-id="${b.id}">
      <input value="${esc(b.label)}" data-bf="label" aria-label="Khoản">
      <input type="number" value="${esc(b.amount)}" data-bf="amount" class="num" aria-label="Số tiền">
      <select data-bf="cur" aria-label="Tiền tệ"><option ${b.cur === 'TWD' ? 'selected' : ''}>TWD</option><option ${b.cur === 'VND' ? 'selected' : ''}>VND</option></select>
      <button class="icon-btn" data-action="del-cost" data-id="${b.id}" aria-label="Xoá">✕</button>
    </div>`).join('');
}

// ---------- Prep ----------
function renderPrep() {
  const todo = trip.checklist.filter(c => !c.done), done = trip.checklist.filter(c => c.done);
  const groups = [...new Set(todo.map(c => c.group || 'Khác'))];
  $('#checklist').innerHTML = (todo.length ? groups.map(g => `
    <div class="check-group"><h4>${esc(g)}</h4>
    ${todo.filter(c => (c.group || 'Khác') === g).map(c => `
      <label class="check"><input type="checkbox" data-action="check" data-id="${c.id}"><span class="box">${SV(IC.check, 14)}</span><span>${esc(c.text)}</span></label>`).join('')}
    </div>`).join('') : '<p class="empty">Xong hết rồi. Giờ chỉ cần ra sân bay.</p>') +
    (done.length ? `<div class="done-box">
      <button class="done-fold" data-action="toggle-done-checks">${SV(IC.check, 16)} Đã xong ${done.length} việc <span>${ui.showDoneChecks ? 'Ẩn' : 'Xem'}</span></button>
      ${ui.showDoneChecks ? `<ul class="done-list">${done.map(c => `<li><label class="check done"><input type="checkbox" data-action="check" data-id="${c.id}" checked><span class="box">${SV(IC.check, 14)}</span><span>${esc(c.text)}</span></label><button type="button" class="x" data-action="del-check" data-id="${c.id}" aria-label="Xoá">✕</button></li>`).join('')}</ul>` : ''}
    </div>` : '');
}

// ---------- Home ----------
const DAY_COLORS = ['#D6517E', '#3E8FC4', '#9B6BD3', '#E39B3F', '#2FA39A', '#E0705A', '#5B7FD6', '#7A7290'];
function tripState() {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const n = trip.days.length, diff = Math.round((dayDate(0) - today) / 864e5);
  const phase = diff > 0 ? 'before' : (-diff < n ? 'during' : 'after');
  const idx = phase === 'before' ? 0 : phase === 'during' ? -diff : Math.max(0, n - 1);
  return { diff, idx, phase, n };
}
// Câu chào: dòng to là câu đùa ngắn, dòng nhỏ là thông tin thật
const GREET = {
  before: [
    'Không muốn đi làm, muốn đi chơi.',
    'Nhìn lịch trình hoài cũng không làm nó tới sớm hơn đâu.',
    'Một ngày 2 ly là ít, 3 ly là vừa, 4 ly thì thôi đừng kể ai.',
    'Danh sách quán trà sữa dài hơn danh sách việc cần làm.',
    'Tiền thì đi rồi, chỉ còn mình chưa đi.',
    'Thẻ tín dụng đang hồi hộp hơn cả mình.',
    'Noel năm nay không ở nhà nha.',
    'Ủa sao chưa tới ngày đi nữa vậy.',
    'Làm việc chăm chỉ để có tiền đi uống trà sữa.',
    'Đơn xin nghỉ phép là văn bản đẹp nhất năm nay.',
    'Ai nói đi làm vui chắc chưa từng đi Đài Loan.',
    'Tuần này dài như một tháng.',
    'Đi bộ 20.000 bước một ngày để có cớ ăn 5 bữa.',
    'Tiền hết có thể kiếm lại, trà sữa Đài Loan thì phải đi mới có.',
    'Uống trà sữa ở nơi phát minh ra nó, như hành hương vậy.',
    'Hứa với bản thân 1 ngày 1 ly.',
    'Ống hút to để trân châu đi thẳng vào tim.',
    'Đi ngang quán trà sữa mà không ghé là bất lịch sự.',
  ],
  days: ['Chưa ngủ cũng phải đi.', 'Noel ở Đài Bắc, sang chưa.', 'Hôm nay ăn súp bò thay gà tây.', 'Lên núi. Mặc hết vali vào.', '4:30 sáng. Ai đặt lịch này vậy.', 'Vali nặng, ví nhẹ.'],
  after: ['Hết rồi. Buồn.', 'Đừng ra cân.'],
};
const greetPick = { b: Math.floor(Math.random() * GREET.before.length), a: Math.floor(Math.random() * GREET.after.length) };
// Bộ câu dùng cả trước và trong chuyến đi (bỏ mấy câu chỉ hợp lúc đang đợi đi)
function tripPool() {
  const preOnly = /chưa tới ngày đi|tới sớm hơn|chỉ còn mình chưa đi|Tuần này dài|Đơn xin nghỉ phép/;
  return GREET.before.filter(s => !preOnly.test(s));
}
function greeting(st) {
  if (st.phase === 'before') {
    const d0 = trip.days[0], first = d0?.stops[0], date = dayDate(0);
    return [GREET.before[greetPick.b], `Còn ${st.diff} ngày · ${first?.at ? `hạ cánh ${first.at}` : `bắt đầu ${d0?.start || ''}`} ngày ${date.getDate()}/${date.getMonth() + 1}`];
  }
  if (st.phase === 'during') {
    const c = computeDay(trip.days[st.idx]), nx = c.rows.find(r => !r.s.done);
    const pool = tripPool();
    return [pool[greetPick.b % pool.length], nx ? `Tiếp theo: ${fmt(nx.arrive)} · ${nx.s.name}` : 'Xong hết hôm nay rồi.'];
  }
  const cities = [...new Set(trip.days.map((_, k) => dayCity(k)))];
  return [GREET.after[greetPick.a], `${st.n} ngày · ${cities.join(' · ')}`];
}
let homeMap, homeLayer;
function renderHome() {
  const st = tripState(), n = st.n;
  const [g1, g2] = greeting(st);
  $('#hello').textContent = g1;
  $('#helloSub').textContent = g2;
  if (!n) { $('#featureCard').innerHTML = '<div class="empty">Chưa có ngày nào.</div>'; return; }

  const i = st.idx, day = trip.days[i], c = computeDay(day), date = dayDate(i);
  const todo = c.rows.filter(r => !r.s.done);
  $('#featureCard').innerHTML = `
    <p class="eyebrow">${st.phase === 'during' ? 'Hôm nay' : st.phase === 'after' ? 'Ngày cuối' : 'Ngày đầu'} · N${i + 1} · ${dShort(date)}</p>
    <h2>${esc(day.title)}</h2>
    <p class="day-meta-line">${dayMeta(i)}</p>
    <ul class="next-list">${todo.slice(0, 4).map(r => `
      <li><button data-action="goto" data-day="${i}" data-id="${r.s.id}"><span class="t">${fmt(r.arrive)}</span>${tile(r.s, 34)}<span class="n">${esc(r.s.name)}</span></button></li>`).join('') || '<li class="muted small">Xong hết ngày này rồi.</li>'}
    </ul>
    <button class="btn" data-action="goto" data-day="${i}">Xem cả ngày ${SV(IC.arrow, 16)}</button>`;

  const w = weatherFor(i);
  $('#wxCard').innerHTML = `
    <div class="wx-top">
      <div class="wx-now"><span class="wx-icon">${w.icon}</span><div><div class="big">${w.hi}°</div><div class="lbl">${w.clim ? 'Trung bình tháng' : WXT(w.code)} · thấp ${w.lo}°</div></div></div>
      <div class="wx-place"><b>${esc(w.city || dayCity(i))}</b>${dShort(date)}</div>
    </div>
    <div class="wx-strip" style="grid-template-columns:repeat(${Math.min(n, 7)},1fr)">${trip.days.slice(0, 7).map((_, k) => { const x = weatherFor(k);
      return `<div class="${k === i ? 'on' : ''}"><span>N${k + 1}</span><span class="i">${x.icon}</span><b>${x.hi}°</b></div>`; }).join('')}</div>
    <p class="wx-tip-home">${esc(clothes(w))}</p>`;

  const now = new Date(), ups = [];
  trip.days.forEach((d, k) => d.stops.forEach(s => {
    if (!s.at || s.cat !== 'transport' || s.done) return;
    const [hh, mm] = s.at.split(':').map(Number), t = dayDate(k); t.setHours(hh, mm);
    if (t >= now) ups.push({ s, k });
  }));
  const pick = (note) => { const m = (note || '').match(/(Tàu \d+[^.]*?ghế \w+|PO-\d+|toa \d+ ghế \w+)/); return m ? m[1] : (note || '').split('.')[0].slice(0, 70); };
  $('#upcomingCard').innerHTML = `<div class="card-title"><h3>Chặng đã đặt sắp tới</h3></div>
    <div class="up-list">${ups.slice(0, 3).map(u => `
      <button class="up" data-action="goto" data-day="${u.k}" data-id="${u.s.id}">
        ${tile(u.s, 44)}
        <div style="min-width:0"><b>${esc(u.s.name)}</b><p><strong>${esc(u.s.at)}</strong> · N${u.k + 1} · ${dShort(dayDate(u.k))}</p><p>${esc(pick(u.s.note))}</p></div>
        <span class="go">${SV(IC.arrow, 16)}</span>
      </button>`).join('') || '<p class="muted small">Không còn chặng nào phía trước.</p>'}</div>`;

  const hl = [];
  trip.days.forEach((d, k) => computeDay(d).rows.forEach(r => { if (['sight', 'market'].includes(r.s.cat) && !r.s.done) hl.push({ s: r.s, k, t: r.arrive }); }));
  $('#highlights').innerHTML = hl.map(h => `
    <button class="hl" data-action="goto" data-day="${h.k}" data-id="${h.s.id}">${tile(h.s, 36)}<span><b>${esc(h.s.name)}</b><span class="sub">N${h.k + 1} · ${fmt(h.t)}</span></span></button>`).join('');

  const done = trip.checklist.filter(x => x.done).length, tot = trip.checklist.length || 1;
  const dayTotal = trip.days.reduce((a, d) => a + computeDay(d).cost, 0) * trip.rate;
  const fixed = trip.budget.reduce((a, b) => a + (b.cur === 'VND' ? +b.amount : +b.amount * trip.rate), 0);
  const grand = dayTotal + fixed, target = trip.target || grand;
  const teas = trip.ideas.filter(s => s.cat === 'tea').length;
  $('#miniRow').innerHTML = `
    <button class="mini" data-view="prep"><span class="eyebrow">Checklist</span><b>Còn ${trip.checklist.length - done} việc</b><div class="bar"><i style="width:${Math.round(done / tot * 100)}%"></i></div></button>
    <button class="mini" data-view="budget"><span class="eyebrow">Ngân sách / người</span><b>${vnd(grand)}</b><div class="bar"><i style="width:${Math.min(100, Math.round(grand / target * 100))}%"></i></div></button>
    <button class="mini" data-view="explore"><span class="eyebrow">Quán để dành</span><b>${trip.ideas.length} chỗ</b><span class="muted small">${teas} quán trà sữa</span></button>`;

}
// ---------- Header & render ----------
function renderHeader() {
  $('#tripName').textContent = trip.name;
  const a = dayDate(0), b = dayDate(Math.max(0, trip.days.length - 1));
  $('#tripDates').textContent = `${a.getDate()}/${a.getMonth() + 1} – ${b.getDate()}/${b.getMonth() + 1}/${b.getFullYear()} · ${trip.days.length} ngày`;
  document.querySelectorAll('#rail [data-view], #moreDlg [data-view]').forEach(b => b.classList.toggle('on', b.dataset.view === ui.view));
  $('#moreBtn')?.classList.toggle('on', ['map', 'prep', 'weather', 'budget'].includes(ui.view));
  document.querySelectorAll('.view').forEach(v => v.hidden = v.id !== 'view-' + ui.view);
}
function render() {
  renderHeader();
  if (ui.view === 'home') renderHome();
  if (ui.view === 'plan') renderPlan();
  if (ui.view === 'map') { renderMapView(); setTimeout(() => { map?.invalidateSize(); renderMap(); }, 0); }
  if (ui.view === 'explore') renderExplore();
  if (ui.view === 'weather') renderWeather();
  if (ui.view === 'budget') renderBudget();
  if (ui.view === 'prep') renderPrep();
}

// ---------- Stop dialog ----------
const dlg = $('#stopDlg');
let editing = null; // { from: 'idea'|dayIndex|null, id, draft }
function findStop(from, id) {
  const list = from === 'idea' ? trip.ideas : trip.days[from]?.stops;
  const i = list ? list.findIndex(s => s.id === id) : -1;
  return { list, i, s: i >= 0 ? list[i] : null };
}
function openStop(from, id, preset = {}) {
  editing = { from, id, draft: {} };
  const s = id ? findStop(from, id).s : { cat: 'food', dur: 45, cost: 0, mode: 'auto', ...preset };
  editing.draft = { lat: s.lat, lng: s.lng };
  $('#stopDlgTitle').textContent = id ? 'Sửa địa điểm' : 'Thêm địa điểm';
  $('#f-name').value = s.name || ''; $('#f-img').value = s.img || ''; $('#f-en').value = s.en || ''; $('#f-zh').value = s.zh || '';
  $('#f-cat').innerHTML = Object.entries(CATS).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join(''); $('#f-cat').value = s.cat || 'food';
  $('#f-target').innerHTML = `<option value="idea">Ý tưởng (chưa xếp ngày)</option>` + trip.days.map((d, i) => `<option value="${i}">N${i + 1} · ${esc(d.title)}</option>`).join('');
  $('#f-target').value = String(id ? from : (preset.target ?? (ui.view === 'plan' ? ui.day : 'idea')));
  $('#f-mode').innerHTML = Object.entries(MODES).map(([k, m]) => `<option value="${k}">${m.label}</option>`).join(''); $('#f-mode').value = s.mode || 'auto';
  $('#f-dur').value = s.dur ?? 45; $('#f-cost').value = s.cost ?? 0; $('#f-hours').value = s.hours || ''; $('#f-at').value = s.at || '';
  $('#f-note').value = s.note || ''; $('#f-insert').value = 'smart'; $('#f-insert').parentElement.hidden = !!id;
  $('#f-search').value = ''; $('#geoResults').innerHTML = ''; $('#f-err').hidden = true;
  $('#f-del').hidden = !id;
  showCoords();
  if (!dlg.open) dlg.showModal();
}
function showCoords() {
  const d = editing.draft;
  $('#f-coords').textContent = hasLoc(d) ? `📍 ${(+d.lat).toFixed(5)}, ${(+d.lng).toFixed(5)}` : 'Chưa có vị trí (vẫn lưu được, nhưng không tính được đường đi)';
}
function parseCoords(txt) {
  const pats = [/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/, /@(-?\d+\.\d+),(-?\d+\.\d+)/, /[?&](?:q|query|ll|destination)=(-?\d+\.\d+)(?:,|%2C)(-?\d+\.\d+)/, /^\s*(-?\d{1,2}\.\d+)\s*[, ]\s*(-?\d{2,3}\.\d+)\s*$/];
  for (const p of pats) { const m = p.exec(txt); if (m) return { lat: +m[1], lng: +m[2] }; }
  return null;
}
async function geoSearch() {
  const q = $('#f-search').value.trim() || $('#f-zh').value.trim() || $('#f-en').value.trim() || $('#f-name').value.trim();
  const box = $('#geoResults');
  if (!q) return;
  const c = parseCoords(q);
  if (c) { editing.draft = c; showCoords(); box.innerHTML = '<p class="small muted">Đã lấy toạ độ từ link/toạ độ.</p>'; return; }
  if (/maps\.app\.goo\.gl|goo\.gl\/maps/.test(q)) { box.innerHTML = '<p class="small err">Link rút gọn không đọc được toạ độ. Mở link trong trình duyệt, copy link dài (có @25.0…,121.5…) hoặc nhấn giữ trên Google Maps để copy toạ độ.</p>'; return; }
  box.innerHTML = '<p class="small muted">Đang tìm…</p>';
  try {
    const r = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=6&countrycodes=tw&accept-language=vi,en,zh-TW&q=${encodeURIComponent(q)}`);
    const j = await r.json();
    if (!j.length) { box.innerHTML = '<p class="small err">Không tìm thấy. Thử tên chữ Hán, tên tiếng Anh, hoặc chọn trên bản đồ.</p>'; return; }
    box.innerHTML = j.map((x, i) => `<button type="button" data-action="geo-pick" data-i="${i}">${esc(x.display_name)}</button>`).join('');
    geoSearch.results = j;
  } catch (e) { box.innerHTML = '<p class="small err">Không kết nối được dịch vụ tìm kiếm. Dán toạ độ hoặc chọn trên bản đồ.</p>'; }
}
function saveStop(e) {
  e.preventDefault();
  const name = $('#f-name').value.trim();
  if (!name) { $('#f-err').textContent = 'Cần nhập tên.'; $('#f-err').hidden = false; return; }
  const data = {
    name, img: $('#f-img').value.trim(), en: $('#f-en').value.trim(), zh: $('#f-zh').value.trim(), cat: $('#f-cat').value, dur: +$('#f-dur').value || 0, cost: +$('#f-cost').value || 0,
    hours: $('#f-hours').value.trim(), at: $('#f-at').value, mode: $('#f-mode').value, note: $('#f-note').value.trim(),
    lat: hasLoc(editing.draft) ? +editing.draft.lat : null, lng: hasLoc(editing.draft) ? +editing.draft.lng : null,
  };
  const tv = $('#f-target').value, target = tv === 'idea' ? 'idea' : +tv;
  const targetList = target === 'idea' ? trip.ideas : trip.days[target].stops;
  if (editing.id) {
    const { list, i, s } = findStop(editing.from, editing.id);
    Object.assign(s, data);
    if (target !== editing.from) { const nx = list[i + 1]; if (nx && editing.from !== 'idea') { nx.mode = 'auto'; delete nx.legMin; delete nx.legCost; } list.splice(i, 1); if (target === 'idea') targetList.push(s); else insertSmart(targetList, s); }
  } else {
    const s = { id: uid(), ...data };
    if (target === 'idea') targetList.push(s);
    else if ($('#f-insert').value === 'smart') insertSmart(targetList, s);
    else targetList.push(s);
  }
  if (target !== 'idea') { ui.day = target; lastFitDay = -1; }
  dlg.close(); commit();
  toast(target === 'idea' ? 'Đã lưu vào danh sách ý tưởng' : `Đã lưu vào N${target + 1} — lịch đã tính lại`);
}

// ---------- Settings ----------
const setDlg = $('#setDlg');
function openSettings() {
  $('#s-name').value = trip.name; $('#s-start').value = trip.startDate; $('#s-pax').value = trip.pax; $('#s-rate').value = trip.rate; $('#s-target').value = trip.target || '';
  $('#importText').value = ''; $('#s-msg').hidden = true; $('#syncUrl').value = ''; renderSyncBox(); setDlg.showModal();
}
function importTrip(txt) {
  try {
    const t = JSON.parse(txt);
    if (!t || !Array.isArray(t.days)) throw new Error('Thiếu "days"');
    trip = normalize(t); ui.day = 0; lastFitDay = -1; wxData = {};
    setDlg.close(); commit(); fetchWeather(); toast('Đã nhập lịch trình');
  } catch (e) { const m = $('#s-msg'); m.textContent = 'File/JSON không hợp lệ: ' + e.message; m.hidden = false; }
}
let resetArmed = false;

// ---------- Events ----------
function onAction(e) {
  if (e._tw) return; e._tw = true;
  document.querySelectorAll('details.menu[open]').forEach(d => { if (!d.contains(e.target) || e.target.closest('.menu-pop')) d.open = false; });
  const el = e.target.closest('[data-action],[data-view]');
  if (!el) return;
  if (el.dataset.view) { document.querySelectorAll('dialog[open]').forEach(d => d.close()); ui.view = el.dataset.view; save(); render(); window.scrollTo(0, 0); return; }
  const a = el.dataset.action, id = el.dataset.id;
  const day = trip.days[ui.day];
  switch (a) {
    case 'day': ui.day = +el.dataset.i; save(); render(); break;
    case 'add-day': trip.days.push({ id: uid(), title: 'Ngày mới', start: '09:00', stops: [] }); ui.day = trip.days.length - 1; commit(); break;
    case 'del-day':
      if (el.dataset.armed) {
        trip.ideas.push(...day.stops); trip.days.splice(ui.day, 1); ui.day = Math.max(0, ui.day - 1); lastFitDay = -1; commit();
        toast('Đã xoá ngày — các điểm đã chuyển về Ý tưởng');
      } else { el.dataset.armed = '1'; el.textContent = 'Bấm lần nữa để xoá'; setTimeout(() => { if (el.isConnected) { delete el.dataset.armed; el.textContent = 'Xoá ngày'; } }, 3000); }
      break;
    case 'new-stop': openStop(null, null, { target: ui.day }); break;
    case 'fab': openStop(null, null, { target: ui.view === 'plan' ? ui.day : (ui.view === 'explore' ? 'idea' : ui.day) }); break;
    case 'goto': ui.view = 'plan'; ui.day = +el.dataset.day; lastFitDay = -1; save(); render(); window.scrollTo(0, 0);
      if (id) setTimeout(() => document.querySelector(`#timeline .stop[data-id="${id}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60);
      break;
    case 'new-idea': openStop(null, null, { target: 'idea', cat: CATS[ui.cat] ? ui.cat : 'food' }); break;
    case 'edit': map?.closePopup(); openStop(el.dataset.day === 'idea' ? 'idea' : +el.dataset.day, id); break;
    case 'close-dlg': el.closest('dialog').close(); break;
    case 'optimize':
      if (optimize(day.stops)) { commit(); toast('Đã sắp lại để đi ít đường nhất (giữ điểm đầu/cuối)'); }
      else toast('Cần ≥ 4 điểm có vị trí để tối ưu');
      break;
    case 'fit': lastFitDay = -1; renderMap(true); break;
    case 'story': {
      const s = [...trip.ideas, ...trip.days.flatMap(d => d.stops)].find(x => x.id === id), st = storyOf(s); if (!st) break;
      $('#storyTitle').textContent = st.t;
      $('#storyBody').innerHTML = (s.zh ? `<p class="zh">${esc(s.zh)}</p>` : '') + st.p.map(x => `<p>${esc(x)}</p>`).join('') +
        (st.look && st.look.length ? `<h4>Để ý khi tới</h4><ul>${st.look.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '');
      $('#storyBody').scrollTop = 0; $('#storyDlg').showModal(); break; }
    case 'driver': {
      const s = findStop(+el.dataset.day, id).s; $('#driverZh').textContent = s.zh; $('#driverVi').textContent = [s.en, s.name].filter(Boolean).join(' · '); $('#driverDlg').showModal(); break; }
    case 'cat': ui.cat = el.dataset.cat; save(); renderExplore(); break;
    case 'map-all': ui.mapAll = true; lastFitDay = -1; renderMapView(); renderMap(true); break;
    case 'map-day': ui.mapAll = false; ui.day = +el.dataset.i; lastFitDay = -1; save(); renderMapView(); renderMap(true); break;
    case 'show-map': ui.view = 'map'; ui.mapAll = false; lastFitDay = -1; save(); render(); break;
    case 'toggle-edit': ui.edit = !ui.edit; render(); break;
    case 'toggle-done': ui.showDone = !ui.showDone; renderPlan(); break;
    case 'toggle-done-checks': ui.showDoneChecks = !ui.showDoneChecks; renderPrep(); break;
    case 'open-stop': ui.open = ui.open === id ? null : id; renderPlan(); break;
    case 'open-idea': ui.openIdea = ui.openIdea === id ? null : id; renderExplore(); break;
    case 'pick-day': openDayPicker(id); break;
    case 'toggle-stop': {
      const s = day?.stops.find(x => x.id === id); if (!s) break;
      s.done = !s.done; if (ui.open === id) ui.open = null; commit();
      const left = day.stops.filter(x => !x.done).length;
      toast(s.done ? (left ? `Xong “${s.name}”. Còn ${left} điểm.` : 'Xong hết ngày này rồi!') : `Đưa “${s.name}” trở lại lịch`);
      break; }
    case 'city': ui.city = el.dataset.city; save(); renderExplore(); break;
    case 'idea-to-day': {
      const i = trip.ideas.findIndex(s => s.id === id); if (i < 0) break;
      const target = el.dataset.target !== undefined ? +el.dataset.target : ui.day;
      const [s] = trip.ideas.splice(i, 1);
      const pos = insertSmart(trip.days[target].stops, s);
      map?.closePopup(); if ($('#dayDlg').open) $('#dayDlg').close(); ui.day = target; commit();
      toast(`Đã chèn “${s.name}” vào N${target + 1}, vị trí #${pos + 1}`);
      break; }
    case 'delete-stop': {
      const { list, i } = findStop(editing.from, editing.id);
      if (el.dataset.armed) { const nx = list[i + 1]; if (nx && editing.from !== 'idea') { nx.mode = 'auto'; delete nx.legMin; delete nx.legCost; } list.splice(i, 1); delete el.dataset.armed; dlg.close(); commit(); toast('Đã xoá'); }
      else { el.dataset.armed = '1'; el.textContent = 'Chắc chắn xoá?'; setTimeout(() => { delete el.dataset.armed; el.textContent = 'Xoá'; }, 3000); }
      break; }
    case 'geo-search': geoSearch(); break;
    case 'geo-pick': { const x = geoSearch.results[+el.dataset.i]; editing.draft = { lat: +(+x.lat).toFixed(6), lng: +(+x.lon).toFixed(6) }; showCoords();
      $('#geoResults').innerHTML = `<p class="small muted">Đã chọn: ${esc(x.display_name)}</p>`; break; }
    case 'pick-map': {
      const keep = { ...editing };
      const vals = Object.fromEntries([...dlg.querySelectorAll('input,select,textarea')].map(f => [f.id, f.value]));
      dlg.close(); ui.view = 'map'; ui.mapAll = false; save(); render(); ui.pick = true; $('#pickBanner').hidden = false;
      $('#map').scrollIntoView({ behavior: 'smooth', block: 'center' });
      pickResolve = (p) => {
        editing = keep; editing.draft = p; dlg.showModal();
        Object.entries(vals).forEach(([k, v]) => { const f = document.getElementById(k); if (f && f.type !== 'file') f.value = v; });
        showCoords();
      };
      break; }
    case 'cancel-pick': ui.pick = false; $('#pickBanner').hidden = true; if (pickResolve) { const r = pickResolve; pickResolve = null; r(editing.draft); } break;
    case 'refresh-weather': wxData = {}; fetchWeather(); toast('Đang cập nhật thời tiết…'); break;
    case 'add-cost': trip.budget.push({ id: uid(), label: 'Khoản mới', amount: 0, cur: 'TWD' }); commit(); break;
    case 'del-cost': trip.budget = trip.budget.filter(b => b.id !== id); commit(); break;
    case 'del-check': e.preventDefault(); trip.checklist = trip.checklist.filter(c => c.id !== id); commit(); break;
    case 'duo-close': closeDuo(); break;
    case 'more': $('#moreDlg').showModal(); break;
    case 'settings': $('#moreDlg').open && $('#moreDlg').close(); openSettings(); break;
    case 'export': {
      const blob = new Blob([JSON.stringify(trip, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob); const link = document.createElement('a');
      link.href = url; link.download = `taiwan-trip-${trip.startDate}.json`; document.body.appendChild(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000); break; }
    case 'copy-json': {
      const txt = JSON.stringify(trip);
      navigator.clipboard?.writeText(txt).then(() => toast('Đã copy JSON'), () => { $('#importText').value = txt; $('#importText').select(); toast('Chọn sẵn rồi, bấm Copy'); });
      break; }
    case 'import-text': importTrip($('#importText').value); break;
    case 'sync-connect': connectSync($('#syncUrl').value); break;
    case 'sync-now': pull(true); break;
    case 'sync-invite': {
      const link = location.origin + location.pathname + '#sync=' + encodeURIComponent(sync.url);
      navigator.clipboard?.writeText(link).then(() => toast('Đã copy link mời, gửi cho Irene'), () => { $('#syncUrl').value = link; $('#syncUrl').select(); toast('Chọn sẵn rồi, bấm Copy'); });
      break; }
    case 'sync-off': sync = {}; syncLast = null; saveSync(); renderSyncBox(); toast('Đã tắt đồng bộ trên máy này'); break;
    case 'reset':
      if (resetArmed) { trip = normalize(clone(window.SAMPLE_TRIP)); ui.day = 0; lastFitDay = -1; resetArmed = false; setDlg.close(); commit(); fetchWeather(); toast('Đã khôi phục lịch mẫu'); }
      else { resetArmed = true; el.textContent = 'Mất hết thay đổi — bấm lần nữa'; setTimeout(() => { resetArmed = false; el.textContent = 'Khôi phục lịch mẫu'; }, 3500); }
      break;
  }
}
document.addEventListener('click', onAction);
document.addEventListener('change', (e) => {
  const t = e.target;
  if (t.dataset.action === 'mode') { const s = trip.days[ui.day].stops.find(x => x.id === t.dataset.id); s.mode = t.value; delete s.legMin; delete s.legCost; commit(); }
  if (t.dataset.action === 'check') { const c = trip.checklist.find(x => x.id === t.dataset.id); c.done = t.checked; commit(); }
  if (t.id === 'dayStart') { trip.days[ui.day].start = t.value || '08:00'; commit(); }
  if (t.id === 'dayTitle') { trip.days[ui.day].title = t.value.trim() || 'Ngày mới'; commit(); }
  if (t.id === 'showIdeas') renderMap();
  if (t.dataset.bf) { const b = trip.budget.find(x => x.id === t.closest('.cost-row').dataset.id); b[t.dataset.bf] = t.dataset.bf === 'amount' ? +t.value || 0 : t.value; commit(); }
  if (t.id === 'importFile' && t.files[0]) { const fr = new FileReader(); fr.onload = () => importTrip(fr.result); fr.readAsText(t.files[0]); t.value = ''; }
});
document.addEventListener('keydown', (e) => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role=button][data-action]')) { e.preventDefault(); e.target.click(); return; } if (e.target.id === 'dayTitle' && e.key === 'Enter') e.target.blur(); if (e.target.id === 'f-search' && e.key === 'Enter') { e.preventDefault(); geoSearch(); } });
$('#ideaSearch').addEventListener('input', (e) => { ui.q = e.target.value; renderExplore(); });
$('#stopForm').addEventListener('submit', saveStop);
$('#addCheck').addEventListener('submit', (e) => { e.preventDefault(); const v = $('#checkText').value.trim(); if (!v) return; trip.checklist.push({ id: uid(), group: 'Của tao', text: v, done: false }); $('#checkText').value = ''; commit(); });
$('#setForm').addEventListener('submit', (e) => {
  e.preventDefault();
  trip.name = $('#s-name').value.trim() || trip.name; trip.startDate = $('#s-start').value || trip.startDate;
  trip.pax = Math.max(1, +$('#s-pax').value || 1); trip.rate = Math.max(1, +$('#s-rate').value || trip.rate); trip.target = Math.max(0, +$('#s-target').value || 0);
  setDlg.close(); wxData = {}; commit(); fetchWeather();
});

// Vuốt ngang trên lịch trình để đổi ngày
(() => {
  let x0 = null, y0 = 0;
  const panel = document.getElementById('view-plan');
  panel.addEventListener('touchstart', (e) => { if (ui.edit || e.touches.length > 1 || e.target.closest('.days, select, input')) { x0 = null; return; } x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  panel.addEventListener('touchend', (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    if (Math.abs(dx) < 70 || Math.abs(dy) > 50) return;
    const nd = ui.day + (dx < 0 ? 1 : -1);
    if (nd < 0 || nd >= trip.days.length) return;
    ui.day = nd; ui.open = null; save(); renderPlan(); window.scrollTo({ top: 0 });
    document.querySelector('#dayChips .day-chip.on')?.scrollIntoView({ inline: 'center', block: 'nearest' });
  }, { passive: true });
})();

// ---------- Popup ảnh Irene & Ngọc ----------
const DUO_PHOTOS = Array.from({ length: 27 }, (_, i) => `photos/${String(i + 1).padStart(2, '0')}.jpg`);
const DUO_LINES = {
  before: ['Irene với Ngọc sắp đi phá Đài Loan.', 'Đài Loan ơi chuẩn bị đi, Irene và Ngọc tới đó.', 'Còn mấy ngày nữa là hai đứa được trốn việc hợp pháp.', 'Hôm nay chưa cãi nhau lần nào, giỏi ghê.',
    'Irene giữ hộ chiếu, Ngọc giữ trà sữa. Ai làm mất là biết tay.', 'Hai đứa này đi đâu cũng phải có ly nước trên tay.', 'Irene với Ngọc: chuyên gia selfie, nghiệp dư soạn vali.',
    'Kế hoạch của hai đứa: ăn, uống, chụp ảnh, lặp lại.', 'Đài Loan chưa biết sắp gặp hai đứa nào đâu.', 'Lè lưỡi chụp ảnh ở Việt Nam đủ rồi, qua Đài Loan lè tiếp.', 'Irene với Ngọc, combo ăn sạch chợ đêm.'],
  during: ['Đài Loan ơi chuẩn bị đi, Irene và Ngọc tới đó.', 'Hôm nay chưa cãi nhau lần nào, giỏi ghê.', 'Selfie hôm nay chụp chưa? Chưa thì chụp liền.', 'Hai đứa này đi đâu cũng phải có ly nước trên tay.', 'Kế hoạch của hai đứa: ăn, uống, chụp ảnh, lặp lại.', 'Irene với Ngọc, combo ăn sạch chợ đêm.'],
  after: ['Hôm nay chưa cãi nhau lần nào, giỏi ghê.', 'Irene với Ngọc sắp đi phá Đài Loan.'],
};
function pickNoRepeat(list, key) {
  let last = -1; try { last = +localStorage.getItem(key); } catch (e) {}
  let i = Math.floor(Math.random() * list.length);
  if (list.length > 1 && i === last) i = (i + 1) % list.length;
  try { localStorage.setItem(key, i); } catch (e) {}
  return list[i];
}
function fireConfetti() {
  if (!window.confetti || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const colors = ['#85CED1', '#4FB3B7', '#23797D', '#C9ECEE', '#FFFFFF'];
  const shot = (x, angle) => confetti({ particleCount: 70, spread: 70, startVelocity: 55, angle, origin: { x, y: 0.95 }, colors, zIndex: 3000, scalar: 1.05 });
  shot(0.05, 60); shot(0.95, 120);
  setTimeout(() => { shot(0.15, 70); shot(0.85, 110); }, 350);
  setTimeout(() => confetti({ particleCount: 90, spread: 120, startVelocity: 35, origin: { x: 0.5, y: 0.35 }, colors, shapes: ['circle', 'square'], zIndex: 3000 }), 700);
}
// Đồng hồ đếm ngược (giờ Đài Loan, UTC+8): trước chuyến đi tới lúc hạ cánh, trong chuyến đi tới chuyến bay về
let duoTimer = null;
function tripMoment(dayIdx, which) {
  const d = trip.days[dayIdx]; if (!d) return null;
  const s = which === 'first' ? d.stops.find(x => x.at) : [...d.stops].reverse().find(x => x.at);
  const hm = s?.at || (which === 'first' ? d.start : '23:59');
  return new Date(`${iso(dayDate(dayIdx))}T${hm}:00+08:00`);
}
function startCountdown() {
  clearInterval(duoTimer);
  const box = $('#duoClock'), lbl = $('#duoClockLabel');
  const start = tripMoment(0, 'first'), end = tripMoment(trip.days.length - 1, 'last');
  const tick = () => {
    const now = Date.now();
    let target, label;
    if (start && now < start) { target = start; label = 'Đếm ngược tới lúc hạ cánh Đài Bắc'; }
    else if (end && now < end) { target = end; label = 'Thời gian còn lại ở Đài Loan'; }
    else { box.parentElement.hidden = true; clearInterval(duoTimer); return; }
    box.parentElement.hidden = false; lbl.textContent = label;
    let s = Math.max(0, Math.floor((target - now) / 1000));
    const v = [Math.floor(s / 86400), Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60), s % 60];
    box.innerHTML = ['ngày', 'giờ', 'phút', 'giây'].map((u, i) => `<div><b>${String(v[i]).padStart(2, '0')}</b><span>${u}</span></div>`).join('');
  };
  tick(); duoTimer = setInterval(tick, 1000);
}
function showDuo() {
  const st = tripState();
  $('#duoImg').src = pickNoRepeat(DUO_PHOTOS, KEY + '-duo-photo');
  const duoAll = [...new Set([...DUO_LINES.before, ...DUO_LINES.during])];
  $('#duoLine').textContent = pickNoRepeat(st.phase === 'after' ? DUO_LINES.after : st.phase === 'during' ? DUO_LINES.during : duoAll, KEY + '-duo-line-' + st.phase);
  $('#duoPop').hidden = false;
  startCountdown();
  requestAnimationFrame(() => $('#duoPop').classList.add('show'));
  setTimeout(fireConfetti, 150);
}
function closeDuo() { clearInterval(duoTimer); const p = $('#duoPop'); p.classList.remove('show'); setTimeout(() => { p.hidden = true; }, 200); }
document.getElementById('duoPop').addEventListener('click', (e) => { if (e.target.id === 'duoPop') closeDuo(); });

// ---------- Boot ----------
try { initMap(); } catch (e) { $('#map').innerHTML = '<p class="empty">Không tải được bản đồ (cần mạng).</p>'; }
render();
fetchWeather();
// showDuo(); // tắt pop up ảnh theo yêu cầu
if (sync.url) { syncStatus(sync.fresh ? 'Đang kết nối…' : 'Đang đồng bộ…'); pull(true); }
setInterval(() => { if (document.visibilityState === 'visible') pull(); }, 20000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') pull(); });
window.addEventListener('online', () => pull());
window.addEventListener('resize', () => map?.invalidateSize());
})();
