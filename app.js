
(function(){
'use strict';
const KEY = (typeof window !== 'undefined' && window.JLC_STORAGE_KEY) || 'jlc_wedding_seating_v1';
const STAGE_W = 1600, STAGE_H = 1100;
const GROUP_COLORS = ['#D6336C','#FF6F61','#A61E4D','#E8896B','#C2185B','#B5651D','#8E1B4A','#E05A7A','#9C4A2F','#D98C5F'];
const RSVP = ['attending','pending','declined'];

const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone = o => JSON.parse(JSON.stringify(o));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------------- Sample data ---------------- */
function sampleState(){
  const groups = [
    ['Bride\'s Family'], ['Groom\'s Family'], ['College Friends'], ['Work Friends'], ['Childhood Friends'], ['Family Friends']
  ].map((g, i) => ({ id: 'g' + (i+1), name: g[0], color: GROUP_COLORS[i] }));
  const meals = ['Chicken', 'Beef', 'Fish', 'Vegetarian', 'Kids'];
  const parties = [
    ['Olivia Bennett & Noah Carter','g1',[['Olivia Bennett','attending','Chicken',''],['Noah Carter','attending','Beef','']]],
    ['Margaret & Robert Bennett','g1',[['Margaret Bennett','attending','Fish',''],['Robert Bennett','attending','Beef','']]],
    ['Claire Bennett','g1',[['Claire Bennett','attending','Vegetarian','Gluten-free'],['Guest of Claire Bennett','pending','','']]],
    ['Eleanor Hughes','g1',[['Eleanor Hughes','attending','Chicken','']]],
    ['Daniel & Rachel Bennett','g1',[['Daniel Bennett','attending','Beef',''],['Rachel Bennett','attending','Chicken',''],['Lily Bennett (child)','attending','Kids','Nut allergy']]],
    ['Susan Price','g1',[['Susan Price','attending','Fish','']]],
    ['Mark & Linda Price','g1',[['Mark Price','attending','Beef',''],['Linda Price','attending','Chicken','']]],
    ['Patricia & George Carter','g2',[['Patricia Carter','attending','Chicken',''],['George Carter','attending','Beef','']]],
    ['James & Emily Carter','g2',[['James Carter','attending','Beef',''],['Emily Carter','attending','Fish',''],['Jack Carter (child)','attending','Kids','']]],
    ['Helen Carter','g2',[['Helen Carter','attending','Vegetarian','']]],
    ['Thomas & Diane Walsh','g2',[['Thomas Walsh','declined','',''],['Diane Walsh','declined','','']]],
    ['Kevin & Megan Walsh','g2',[['Kevin Walsh','attending','Beef',''],['Megan Walsh','attending','Chicken','Dairy-free']]],
    ['Brian Walsh','g2',[['Brian Walsh','attending','Beef',''],['Guest of Brian Walsh','attending','Fish','']]],
    ['Sophie Bennett','g3',[['Sophie Bennett','attending','Vegetarian','']]],
    ['Ethan Carter','g3',[['Ethan Carter','attending','Chicken',''],['Mia Bennett','attending','Fish','']]],
    ['Grace Kim','g3',[['Grace Kim','attending','Vegetarian','Vegan']]],
    ['Noah Patel','g3',[['Noah Patel','pending','','']]],
    ['Ava & Liam Brooks','g3',[['Ava Brooks','attending','Chicken',''],['Liam Brooks','attending','Beef','']]],
    ['Chloe Martin','g3',[['Chloe Martin','attending','Fish','']]],
    ['Lucas Reed','g3',[['Lucas Reed','attending','Beef',''],['Guest of Lucas Reed','pending','','']]],
    ['Hannah Lee','g3',[['Hannah Lee','attending','Chicken','']]],
    ['Ryan Cooper','g4',[['Ryan Cooper','attending','Beef',''],['Ella Cooper (child)','attending','Kids','']]],
    ['Natalie Cole','g4',[['Natalie Cole','attending','Vegetarian','']]],
    ['Owen & Tara Murphy','g4',[['Owen Murphy','attending','Chicken',''],['Tara Murphy','attending','Fish','']]],
    ['Zoe Adams','g4',[['Zoe Adams','declined','','']]],
    ['Caleb Turner','g4',[['Caleb Turner','attending','Beef','']]],
    ['Isla Morgan','g4',[['Isla Morgan','pending','',''],['Guest of Isla Morgan','pending','','']]],
    ['Mason & Ruby Hill','g5',[['Mason Hill','attending','Chicken',''],['Ruby Hill','attending','Vegetarian','']]],
    ['Ella Foster','g5',[['Ella Foster','attending','Fish','']]],
    ['Jack & Nora Simmons','g5',[['Jack Simmons','attending','Beef',''],['Nora Simmons','attending','Chicken','']]],
    ['Leo Barnes','g5',[['Leo Barnes','attending','Beef','']]],
    ['Maya & Eli Ross','g5',[['Maya Ross','attending','Chicken',''],['Eli Ross','attending','Fish','']]],
    ['Carol & Frank Dawson','g6',[['Carol Dawson','attending','Fish',''],['Frank Dawson','attending','Beef','']]],
    ['Janet & Paul Reed','g6',[['Janet Reed','attending','Chicken',''],['Paul Reed','attending','Beef','']]],
    ['Diane Walsh Sr.','g6',[['Diane Walsh Sr.','attending','Vegetarian','']]],
    ['Arthur & Joan Ellis','g6',[['Arthur Ellis','attending','Beef',''],['Joan Ellis','attending','Chicken','']]],
    ['Samuel & Ruth Green','g6',[['Samuel Green','pending','',''],['Ruth Green','pending','','']]],
    ['Victor & Nina Lopez','g6',[['Victor Lopez','attending','Beef',''],['Nina Lopez','attending','Fish','']]],
  ];
  const invitations = [], people = [];
  parties.forEach((p, i) => {
    const invId = 'inv' + (i+1);
    invitations.push({ id: invId, name: p[0], groupId: p[1], email: '', phone: '', address: '', stdSent: true, invSent: i % 7 !== 3 });
    p[2].forEach((pp, j) => {
      people.push({ id: 'p' + (i+1) + '_' + (j+1), invId, name: pp[0], rsvp: pp[1], meal: pp[2], dietary: pp[3], child: /child/i.test(pp[0]), plusOne: /^Guest of/.test(pp[0]) });
    });
  });
  const st = {
    version: 1,
    settings: { partner1: 'Olivia', partner2: 'Noah', date: '2027-06-12', venue: 'Rosewood Garden Estate', meals, theme: 'coral', showDeclined: false },
    groups, invitations, people, tables: [], elements: [], rules: [], demo: true
  };
  // Layout: sweetheart + rounds around dance floor
  st.tables.push(mkTable('sweetheart', 800, 150, 'Sweetheart Table', 2));
  const spots = [[330,300],[640,330],[960,330],[1270,300],[300,640],[560,760],[1040,760],[1300,640],[800,930],[160,470],[1440,470]];
  spots.forEach((s, i) => st.tables.push(mkTable('round', s[0], s[1], 'Table ' + (i+1), 8)));
  st.elements.push(mkElem('dance', 800, 600));
  st.elements.push(mkElem('bar', 170, 960));
  st.elements.push(mkElem('dj', 1430, 960));
  st.elements.push(mkElem('cake', 1430, 140));
  st.elements.push(mkElem('gift', 170, 140));
  st.elements.push(mkElem('entrance', 800, 1050));
  // Seat most attending guests by invitation, leave a few unseated for demo
  const seatable = people.filter(p => p.rsvp !== 'declined');
  const leave = new Set(seatable.slice(-6).map(p => p.id));
  let ti = 1, si = 0;
  // couple at sweetheart
  const couple = ['p1_1','p1_2'];
  st.tables[0].assign = couple.slice();
  const rest = seatable.filter(p => !couple.includes(p.id) && !leave.has(p.id));
  for (const p of rest) {
    while (ti < st.tables.length && si >= st.tables[ti].seats) { ti++; si = 0; }
    if (ti >= st.tables.length) break;
    st.tables[ti].assign[si] = p.id; si++;
  }
  const find = n => (people.find(p => p.name === n) || {}).id;
  st.rules.push({ id: uid(), type: 'together', a: find('Sophie Bennett'), b: find('Grace Kim') });
  st.rules.push({ id: uid(), type: 'apart', a: find('Brian Walsh'), b: find('Leo Barnes') });
  return st;
}

function blankState(){
  return { version: 1, settings: { partner1: '', partner2: '', date: '', venue: '', meals: ['Chicken','Beef','Fish','Vegetarian','Kids'], theme: 'coral', showDeclined: false },
    groups: [], invitations: [], people: [], tables: [], elements: [], rules: [], demo: false };
}

const TABLE_DEFAULTS = {
  round: { w: 120, h: 120, seats: 8, name: 'Table' },
  square: { w: 120, h: 120, seats: 8, name: 'Square Table' },
  rect: { w: 220, h: 100, seats: 8, name: 'Long Table' },
  oval: { w: 200, h: 120, seats: 10, name: 'Oval Table' },
  head: { w: 320, h: 80, seats: 8, name: 'Head Table' },
  sweetheart: { w: 130, h: 90, seats: 2, name: 'Sweetheart Table' },
};
const ELEM_DEFAULTS = {
  dance: { w: 260, h: 220, label: 'Dance Floor', round: false },
  stage: { w: 240, h: 90, label: 'Stage', round: false },
  bar: { w: 170, h: 70, label: 'Bar', round: false },
  dj: { w: 120, h: 70, label: 'DJ Booth', round: false },
  buffet: { w: 200, h: 70, label: 'Buffet', round: false },
  cake: { w: 100, h: 100, label: 'Cake Table', round: true },
  photo: { w: 150, h: 110, label: 'Photo Booth', round: false },
  gift: { w: 120, h: 70, label: 'Gift Table', round: false },
  guestbook: { w: 110, h: 70, label: 'Guest Book', round: false },
  cocktail: { w: 64, h: 64, label: 'Cocktail', round: true },
  entrance: { w: 150, h: 50, label: 'Entrance', round: false },
  custom: { w: 150, h: 80, label: 'Custom Area', round: false },
};
function mkTable(shape, x, y, name, seats){
  const d = TABLE_DEFAULTS[shape];
  const n = seats || d.seats;
  return { id: uid(), kind: 'table', shape, name: name || d.name, x, y, w: d.w, h: d.h, rot: 0, seats: n, assign: Array(n).fill(null) };
}
function mkElem(type, x, y){
  const d = ELEM_DEFAULTS[type] || ELEM_DEFAULTS.custom;
  return { id: uid(), kind: 'elem', type, label: d.label, x, y, w: d.w, h: d.h, rot: 0, round: d.round };
}

/* ---------------- State, persistence, undo ---------------- */
let S = load() || ((typeof window !== 'undefined' && window.JLC_START_BLANK) ? blankState() : sampleState());
let undoStack = [], redoStack = [];
let view = 'dashboard';

function load(){
  try { const raw = localStorage.getItem(KEY); if (!raw) return null; const s = JSON.parse(raw); return s && s.people ? s : null; } catch(e){ return null; }
}
let saveTimer = null;
function save(){
  const el = $('#saveState'); if (el) el.textContent = 'Saving…';
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try { localStorage.setItem(KEY, JSON.stringify(S)); if (el) el.textContent = 'Saved'; }
    catch(e){ if (el) el.textContent = 'Not saved'; }
  }, 200);
}
function snapshot(){
  undoStack.push(JSON.stringify(S));
  if (undoStack.length > 60) undoStack.shift();
  redoStack = [];
  updateUndoButtons();
}
function commit(){ save(); setTimeout(renderAll, 0); }
function undo(){
  if (!undoStack.length) return;
  redoStack.push(JSON.stringify(S));
  S = JSON.parse(undoStack.pop());
  save(); renderAll(); toast('Undo');
}
function redo(){
  if (!redoStack.length) return;
  undoStack.push(JSON.stringify(S));
  S = JSON.parse(redoStack.pop());
  save(); renderAll(); toast('Redo');
}
function updateUndoButtons(){
  $('#btnUndo').disabled = !undoStack.length;
  $('#btnRedo').disabled = !redoStack.length;
}

/* ---------------- Helpers ---------------- */
const person = id => S.people.find(p => p.id === id);
const invitation = id => S.invitations.find(i => i.id === id);
const group = id => S.groups.find(g => g.id === id);
function groupOf(p){ const inv = invitation(p.invId); return inv ? group(inv.groupId) : null; }
function coupleTitle(){
  const a = S.settings.partner1.trim(), b = S.settings.partner2.trim();
  if (a && b) return a + ' & ' + b;
  return a || b || 'Our Wedding';
}
function fmtDate(iso){
  if (!iso) return '';
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return iso;
  return m[2] + '/' + m[3] + '/' + m[1];
}
function seatOf(pid){
  for (const t of S.tables) { const i = t.assign.indexOf(pid); if (i >= 0) return { table: t, seat: i }; }
  return null;
}
function activePeople(){ return S.people.filter(p => p.rsvp !== 'declined'); }
function tableLabel(t){ return t.name; }
function mealColor(meal){
  const palette = ['#FF6F61','#D6336C','#E8896B','#A61E4D','#C98A3A','#8E1B4A','#B5651D','#E05A7A'];
  const i = S.settings.meals.indexOf(meal);
  return i < 0 ? '#C9A7B0' : palette[i % palette.length];
}
function initials(name){
  const clean = name.replace(/\(.*?\)/g, '').replace(/^Guest of\s+/i, '').trim();
  const parts = clean.split(/\s+/);
  return ((parts[0] || '')[0] || '') + ((parts.length > 1 ? parts[parts.length-1] : '')[0] || '');
}
function shortName(name){
  const clean = name.replace(/\s*\(child\)/i, '');
  const parts = clean.split(/\s+/);
  if (/^Guest of/i.test(clean)) return 'Guest of ' + (parts[2] || '');
  return parts.length > 1 ? parts[0] + ' ' + parts[parts.length-1][0] + '.' : parts[0];
}

let toastTimer = null;
function toast(msg){
  let t = $('.toast'); if (t) t.remove();
  t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t);
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.remove(), 2200);
}

/* ---------------- Modal ---------------- */
function openModal(html, onMount){
  const root = $('#modalRoot');
  root.innerHTML = '<div class="modal-bg" id="modalBg"><div class="modal" role="dialog" aria-modal="true">' + html + '</div></div>';
  $('#modalBg').addEventListener('pointerdown', e => { if (e.target.id === 'modalBg') closeModal(); });
  if (onMount) onMount($('.modal', root));
}
function closeModal(){ $('#modalRoot').innerHTML = ''; }

/* ---------------- Navigation ---------------- */
function setView(v){
  view = v;
  ['dashboard','guests','seating','rules','print','settings'].forEach(k => $('#view-' + k).classList.toggle('hidden', k !== v));
  $$('.tab, .bottomnav button').forEach(b => b.classList.toggle('active', b.dataset.view === v));
  renderAll();
  if (v === 'seating') setTimeout(fitStage, 30);
}
function renderAll(){
  $('#hdrCouple').textContent = coupleTitle();
  $('#hdrDate').textContent = (fmtDate(S.settings.date) || 'Wedding') + (S.settings.venue ? ' · ' + S.settings.venue : '') + ' · Seating Chart';
  updateUndoButtons();
  if (view === 'dashboard') renderDashboard();
  if (view === 'guests') renderGuests();
  if (view === 'seating') renderSeating();
  if (view === 'rules') renderRules();
  if (view === 'print') renderPrintView();
  if (view === 'settings') renderSettings();
}

/* ---------------- Stats ---------------- */
function stats(){
  const ppl = S.people;
  const attending = ppl.filter(p => p.rsvp === 'attending');
  const declined = ppl.filter(p => p.rsvp === 'declined');
  const pending = ppl.filter(p => p.rsvp === 'pending');
  const kids = ppl.filter(p => p.child && p.rsvp !== 'declined');
  const active = activePeople();
  const seated = active.filter(p => seatOf(p.id));
  const seats = S.tables.reduce((a, t) => a + t.seats, 0);
  const mealCounts = {};
  S.settings.meals.forEach(m => mealCounts[m] = 0);
  let noMeal = 0;
  attending.forEach(p => { if (p.meal && mealCounts[p.meal] != null) mealCounts[p.meal]++; else if (p.meal) mealCounts[p.meal] = 1; else noMeal++; });
  return { invited: ppl.length, invitations: S.invitations.length, attending: attending.length, declined: declined.length, pending: pending.length, kids: kids.length,
    active: active.length, seated: seated.length, unseated: active.length - seated.length, seats, openSeats: seats - S.tables.reduce((a,t)=>a+t.assign.filter(Boolean).length,0), mealCounts, noMeal,
    conflicts: ruleConflicts().length };
}
function ruleConflicts(){
  const out = [];
  S.rules.forEach(r => {
    const a = seatOf(r.a), b = seatOf(r.b);
    if (!a || !b) return;
    if (r.type === 'together' && a.table.id !== b.table.id) out.push(r);
    if (r.type === 'apart' && a.table.id === b.table.id) out.push(r);
  });
  return out;
}
function conflictPeople(){
  const s = new Set();
  ruleConflicts().forEach(r => { s.add(r.a); s.add(r.b); });
  return s;
}

/* ---------------- Dashboard ---------------- */
function renderDashboard(){
  const st = stats();
  const pct = st.active ? Math.round(st.seated / st.active * 100) : 0;
  const maxMeal = Math.max(1, ...Object.values(st.mealCounts));
  const mealBars = Object.entries(st.mealCounts).map(([m, n]) =>
    '<div class="bar"><span>' + esc(m) + '</span><div class="track"><i style="width:' + (n / maxMeal * 100) + '%;background:' + mealColor(m) + '"></i></div><b>' + n + '</b></div>').join('')
    + (st.noMeal ? '<div class="bar"><span>No meal chosen</span><div class="track"><i style="width:' + (st.noMeal / maxMeal * 100) + '%;background:#C9A7B0"></i></div><b>' + st.noMeal + '</b></div>' : '');
  const grpRows = S.groups.map(g => {
    const gp = S.people.filter(p => { const inv = invitation(p.invId); return inv && inv.groupId === g.id; });
    const att = gp.filter(p => p.rsvp === 'attending').length;
    const seated = gp.filter(p => p.rsvp !== 'declined' && seatOf(p.id)).length;
    return '<tr><td><span class="dot" style="background:' + g.color + '"></span> ' + esc(g.name) + '</td><td>' + gp.length + '</td><td>' + att + '</td><td>' + seated + '</td></tr>';
  }).join('') || '<tr><td colspan="4" style="color:var(--muted)">No groups yet.</td></tr>';
  const conflicts = ruleConflicts();
  $('#view-dashboard').innerHTML = '<div class="wrap">'
    + '<div class="hero-card"><div><div style="font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:var(--rasp);font-weight:700">Wedding Seating Chart App</div>'
    + '<h1>' + esc(coupleTitle()) + '</h1><div class="sub">' + esc(fmtDate(S.settings.date) || 'Add your wedding date in Settings') + (S.settings.venue ? ' · ' + esc(S.settings.venue) : '') + (S.demo ? ' · <b>Sample demo data</b>' : '') + '</div>'
    + '<div style="margin-top:14px;font-size:13px;font-weight:700;color:var(--muted)">SEATING PROGRESS · ' + st.seated + ' of ' + st.active + ' guests seated (' + pct + '%)</div><div class="progress" style="width:min(420px,80vw)"><i style="width:' + pct + '%"></i></div></div>'
    + '<div class="row"><button class="btn primary" data-go="seating">Open Seating Chart</button><button class="btn" data-go="guests">Manage Guests</button><button class="btn" id="dashPrint">Print Seating Plan</button></div></div>'
    + '<div class="grid g4">'
    + stat(st.invited, 'Guests invited · ' + st.invitations + ' invitations')
    + stat(st.attending, 'Attending')
    + stat(st.pending, 'Awaiting reply')
    + stat(st.declined, 'Declined')
    + stat(st.kids, 'Children attending / awaiting')
    + stat(st.seated, 'Guests seated')
    + stat(st.unseated, 'Still to seat')
    + stat(st.openSeats, 'Open seats · ' + S.tables.length + ' tables')
    + '</div>'
    + '<div class="grid g2" style="margin-top:16px">'
    + '<div class="card"><h2>Meal Counts <span style="font-size:13px;color:var(--muted);font-family:inherit">(attending guests, for your caterer)</span></h2><div class="bars">' + (mealBars || '<i>No meals yet</i>') + '</div></div>'
    + '<div class="card"><h2>Groups</h2><table class="list"><thead><tr><th>Group</th><th>Invited</th><th>Attending</th><th>Seated</th></tr></thead><tbody>' + grpRows + '</tbody></table></div>'
    + '</div>'
    + '<div class="card" style="margin-top:16px"><h2>Seating Rules Check</h2>'
    + (S.rules.length === 0 ? '<p style="color:var(--muted)">No keep-together or keep-apart rules yet. Add them under Rules.</p>'
      : conflicts.length === 0 ? '<p style="color:var(--ok);font-weight:700">✓ All ' + S.rules.length + ' seating rules are satisfied.</p>'
      : '<p style="color:var(--rasp-deep);font-weight:700">' + conflicts.length + ' rule conflict' + (conflicts.length > 1 ? 's' : '') + ':</p><ul>' + conflicts.map(r => '<li>' + esc((person(r.a)||{}).name) + ' and ' + esc((person(r.b)||{}).name) + ' should sit ' + (r.type === 'together' ? 'together' : 'apart') + '</li>').join('') + '</ul>')
    + '</div></div>';
  $$('#view-dashboard [data-go]').forEach(b => b.onclick = () => setView(b.dataset.go));
  $('#dashPrint').onclick = () => printDoc('plan');
}
function stat(n, l){ return '<div class="stat"><div class="n">' + n + '</div><div class="l">' + esc(l) + '</div></div>'; }

/* ---------------- Guest list ---------------- */
let gFilter = { q: '', rsvp: 'all', group: 'all', seat: 'all' };
function renderGuests(){
  const rows = [];
  const q = gFilter.q.toLowerCase();
  S.invitations.forEach(inv => {
    const ppl = S.people.filter(p => p.invId === inv.id);
    const match = ppl.filter(p => {
      if (q && !(p.name.toLowerCase().includes(q) || inv.name.toLowerCase().includes(q))) return false;
      if (gFilter.rsvp !== 'all' && p.rsvp !== gFilter.rsvp) return false;
      if (gFilter.group !== 'all' && (inv.groupId || '') !== gFilter.group) return false;
      const seated = !!seatOf(p.id);
      if (gFilter.seat === 'seated' && !seated) return false;
      if (gFilter.seat === 'unseated' && (seated || p.rsvp === 'declined')) return false;
      return true;
    });
    if (!match.length) return;
    const g = group(inv.groupId);
    rows.push('<tr class="party"><td colspan="2"><b>' + esc(inv.name) + '</b> <span style="color:var(--muted);font-size:12px">· ' + ppl.length + ' ' + (ppl.length > 1 ? 'people' : 'person') + '</span></td>'
      + '<td>' + (g ? '<span class="pill grp"><span class="dot" style="background:' + g.color + '"></span> ' + esc(g.name) + '</span>' : '<span style="color:var(--muted)">—</span>') + '</td>'
      + '<td class="hide-m" style="font-size:12px">' + (inv.stdSent ? '✓ Save-the-date ' : '') + (inv.invSent ? '✓ Invitation' : '') + '</td>'
      + '<td></td><td></td><td style="text-align:right"><button class="btn sm" data-editinv="' + inv.id + '">Edit</button></td></tr>');
    match.forEach(p => {
      const s = seatOf(p.id);
      rows.push('<tr><td style="padding-left:26px">' + esc(p.name) + (p.child ? ' <span class="pill" style="background:var(--blush2);color:var(--rasp-deep)">Child</span>' : '') + (p.plusOne ? ' <span class="pill" style="background:#FFF1D6;color:#9A6400">Plus-one</span>' : '') + '</td>'
        + '<td><select data-rsvp="' + p.id + '" aria-label="RSVP for ' + esc(p.name) + '">' + RSVP.map(r => '<option value="' + r + '"' + (p.rsvp === r ? ' selected' : '') + '>' + r[0].toUpperCase() + r.slice(1) + '</option>').join('') + '</select></td>'
        + '<td></td>'
        + '<td><select data-meal="' + p.id + '" aria-label="Meal for ' + esc(p.name) + '"><option value="">—</option>' + S.settings.meals.map(m => '<option' + (p.meal === m ? ' selected' : '') + '>' + esc(m) + '</option>').join('') + '</select></td>'
        + '<td class="hide-m" style="font-size:12px;color:var(--muted)">' + esc(p.dietary) + '</td>'
        + '<td>' + (s ? esc(tableLabel(s.table)) : (p.rsvp === 'declined' ? '<span style="color:var(--muted)">—</span>' : '<span style="color:var(--warn);font-weight:700">Not seated</span>')) + '</td>'
        + '<td></td></tr>');
    });
  });
  const st = stats();
  $('#view-guests').innerHTML = '<div class="wrap"><div class="toolbar">'
    + '<button class="btn primary" id="addInv">+ Add Invitation</button>'
    + '<button class="btn" id="importCsv">Import CSV / Excel</button>'
    + '<button class="btn" id="exportCsv">Export CSV</button>'
    + '<button class="btn" id="csvTemplate">CSV Template</button>'
    + '<button class="btn" id="manageGroups">Groups</button>'
    + '<span style="margin-left:auto;color:var(--muted);font-size:13px;font-weight:600">' + st.invited + ' guests · ' + st.attending + ' attending · ' + st.pending + ' awaiting · ' + st.declined + ' declined</span>'
    + '</div><div class="toolbar">'
    + '<input type="search" id="gq" placeholder="Search guests or invitations…" value="' + esc(gFilter.q) + '" style="min-width:220px">'
    + '<select id="grsvp"><option value="all">All RSVPs</option>' + RSVP.map(r => '<option value="' + r + '"' + (gFilter.rsvp === r ? ' selected' : '') + '>' + r[0].toUpperCase() + r.slice(1) + '</option>').join('') + '</select>'
    + '<select id="ggroup"><option value="all">All groups</option>' + S.groups.map(g => '<option value="' + g.id + '"' + (gFilter.group === g.id ? ' selected' : '') + '>' + esc(g.name) + '</option>').join('') + '</select>'
    + '<select id="gseat"><option value="all">Seated &amp; unseated</option><option value="seated"' + (gFilter.seat === 'seated' ? ' selected' : '') + '>Seated</option><option value="unseated"' + (gFilter.seat === 'unseated' ? ' selected' : '') + '>Not seated</option></select>'
    + '</div>'
    + '<div class="card" style="padding:0;overflow:auto"><table class="list"><thead><tr><th>Guest</th><th>RSVP</th><th>Group</th><th>Meal</th><th class="hide-m">Dietary</th><th>Table</th><th></th></tr></thead><tbody>'
    + (rows.join('') || '<tr><td colspan="7" style="text-align:center;color:var(--muted);padding:30px">No guests match. Add an invitation or import a CSV.</td></tr>')
    + '</tbody></table></div></div>';
  $('#addInv').onclick = () => editInvitation(null);
  $('#importCsv').onclick = importDialog;
  $('#exportCsv').onclick = exportGuestsCsv;
  $('#csvTemplate').onclick = downloadTemplate;
  $('#manageGroups').onclick = groupsDialog;
  const gq = $('#gq');
  gq.oninput = () => { gFilter.q = gq.value; const pos = gq.selectionStart; renderGuests(); const n = $('#gq'); n.focus(); n.setSelectionRange(pos, pos); };
  $('#grsvp').onchange = e => { gFilter.rsvp = e.target.value; renderGuests(); };
  $('#ggroup').onchange = e => { gFilter.group = e.target.value; renderGuests(); };
  $('#gseat').onchange = e => { gFilter.seat = e.target.value; renderGuests(); };
  $$('#view-guests [data-editinv]').forEach(b => b.onclick = () => editInvitation(b.dataset.editinv));
  $$('#view-guests [data-rsvp]').forEach(sel => sel.onchange = () => {
    snapshot(); const p = person(sel.dataset.rsvp); p.rsvp = sel.value;
    if (p.rsvp === 'declined') unseat(p.id);
    commit();
  });
  $$('#view-guests [data-meal]').forEach(sel => sel.onchange = () => { snapshot(); person(sel.dataset.meal).meal = sel.value; commit(); });
}
function unseat(pid){ S.tables.forEach(t => { t.assign = t.assign.map(x => x === pid ? null : x); }); }

function editInvitation(invId){
  const inv = invId ? clone(invitation(invId)) : { id: uid(), name: '', groupId: '', email: '', phone: '', address: '', stdSent: false, invSent: false };
  let ppl = invId ? clone(S.people.filter(p => p.invId === invId)) : [{ id: uid(), invId: inv.id, name: '', rsvp: 'pending', meal: '', dietary: '', child: false, plusOne: false }];
  const draw = () => {
    openModal('<h2>' + (invId ? 'Edit Invitation' : 'Add Invitation') + '</h2>'
      + '<div class="grid g2"><label class="f">Invitation / household name<input type="text" id="invName" value="' + esc(inv.name) + '" placeholder="e.g. Daniel &amp; Rachel Bennett"></label>'
      + '<label class="f">Group<select id="invGroup"><option value="">— none —</option>' + S.groups.map(g => '<option value="' + g.id + '"' + (inv.groupId === g.id ? ' selected' : '') + '>' + esc(g.name) + '</option>').join('') + '</select></label>'
      + '<label class="f">Email<input type="email" id="invEmail" value="' + esc(inv.email) + '"></label>'
      + '<label class="f">Phone<input type="tel" id="invPhone" value="' + esc(inv.phone) + '"></label></div>'
      + '<label class="f" style="margin-top:10px">Mailing address<input type="text" id="invAddr" value="' + esc(inv.address) + '"></label>'
      + '<div class="row" style="margin-top:10px"><label><input type="checkbox" id="invStd"' + (inv.stdSent ? ' checked' : '') + '> Save-the-date sent</label><label><input type="checkbox" id="invInv"' + (inv.invSent ? ' checked' : '') + '> Invitation sent</label></div>'
      + '<h3 style="margin:16px 0 8px">People on this invitation</h3><div id="pplRows"></div>'
      + '<div class="row"><button class="btn sm soft" id="addPerson">+ Add person</button><button class="btn sm soft" id="addPlus">+ Add plus-one</button><button class="btn sm soft" id="addChild">+ Add child</button></div>'
      + '<div class="foot">' + (invId ? '<button class="btn danger" id="delInv" style="margin-right:auto">Delete invitation</button>' : '') + '<button class="btn" id="cancelInv">Cancel</button><button class="btn primary" id="saveInv">Save</button></div>',
      m => {
        const sync = () => {
          inv.name = $('#invName').value; inv.groupId = $('#invGroup').value; inv.email = $('#invEmail').value; inv.phone = $('#invPhone').value; inv.address = $('#invAddr').value;
          inv.stdSent = $('#invStd').checked; inv.invSent = $('#invInv').checked;
          $$('.person-row', m).forEach(r => {
            const p = ppl.find(x => x.id === r.dataset.pid); if (!p) return;
            p.name = $('[data-k=name]', r).value; p.rsvp = $('[data-k=rsvp]', r).value; p.meal = $('[data-k=meal]', r).value; p.dietary = $('[data-k=dietary]', r).value;
          });
        };
        const drawRows = () => {
          $('#pplRows').innerHTML = ppl.map(p => '<div class="person-row" data-pid="' + p.id + '">'
            + '<input type="text" data-k="name" value="' + esc(p.name) + '" placeholder="Guest name" aria-label="Guest name">'
            + '<select data-k="rsvp" aria-label="RSVP">' + RSVP.map(r => '<option value="' + r + '"' + (p.rsvp === r ? ' selected' : '') + '>' + r[0].toUpperCase() + r.slice(1) + '</option>').join('') + '</select>'
            + '<select data-k="meal" aria-label="Meal"><option value="">Meal…</option>' + S.settings.meals.map(mm => '<option' + (p.meal === mm ? ' selected' : '') + '>' + esc(mm) + '</option>').join('') + '</select>'
            + '<input type="text" data-k="dietary" value="' + esc(p.dietary) + '" placeholder="Dietary note" aria-label="Dietary note">'
            + '<label style="font-size:12px"><input type="checkbox" data-k="child"' + (p.child ? ' checked' : '') + '> Child</label>'
            + '<button class="btn sm danger" data-rm="' + p.id + '" aria-label="Remove person">✕</button></div>').join('');
          $$('[data-rm]').forEach(b => b.onclick = () => { sync(); ppl = ppl.filter(p => p.id !== b.dataset.rm); drawRows(); });
          $$('[data-k=child]').forEach(c => c.onchange = () => { const r = c.closest('.person-row'); const p = ppl.find(x => x.id === r.dataset.pid); if (p) p.child = c.checked; });
        };
        drawRows();
        $('#addPerson').onclick = () => { sync(); ppl.push({ id: uid(), invId: inv.id, name: '', rsvp: 'pending', meal: '', dietary: '', child: false, plusOne: false }); drawRows(); };
        $('#addPlus').onclick = () => { sync(); ppl.push({ id: uid(), invId: inv.id, name: 'Guest of ' + (ppl[0] ? ppl[0].name : ''), rsvp: 'pending', meal: '', dietary: '', child: false, plusOne: true }); drawRows(); };
        $('#addChild').onclick = () => { sync(); ppl.push({ id: uid(), invId: inv.id, name: '', rsvp: 'pending', meal: S.settings.meals.includes('Kids') ? 'Kids' : '', dietary: '', child: true, plusOne: false }); drawRows(); };
        $('#cancelInv').onclick = closeModal;
        if ($('#delInv')) $('#delInv').onclick = () => {
          if (!confirm('Delete this invitation and everyone on it?')) return;
          snapshot();
          const ids = S.people.filter(p => p.invId === invId).map(p => p.id);
          ids.forEach(unseat);
          S.rules = S.rules.filter(r => !ids.includes(r.a) && !ids.includes(r.b));
          S.people = S.people.filter(p => p.invId !== invId);
          S.invitations = S.invitations.filter(i => i.id !== invId);
          closeModal(); commit(); toast('Invitation deleted');
        };
        $('#saveInv').onclick = () => {
          sync();
          ppl = ppl.filter(p => p.name.trim());
          if (!ppl.length) { alert('Add at least one guest name.'); return; }
          if (!inv.name.trim()) inv.name = ppl.map(p => p.name).join(' & ');
          snapshot();
          if (invId) {
            Object.assign(invitation(invId), inv);
            const keep = new Set(ppl.map(p => p.id));
            S.people.filter(p => p.invId === invId && !keep.has(p.id)).forEach(p => { unseat(p.id); S.rules = S.rules.filter(r => r.a !== p.id && r.b !== p.id); });
            S.people = S.people.filter(p => p.invId !== invId || keep.has(p.id));
            ppl.forEach(p => { const ex = person(p.id); if (ex) Object.assign(ex, p); else S.people.push(p); if (p.rsvp === 'declined') unseat(p.id); });
          } else {
            S.invitations.push(inv); ppl.forEach(p => S.people.push(p));
          }
          S.demo = false;
          closeModal(); commit(); toast('Saved');
        };
      });
  };
  draw();
}

function groupsDialog(){
  const draw = () => openModal('<h2>Groups</h2><p style="color:var(--muted);margin-top:0">Groups (Bride\'s family, College friends…) are kept together by Auto-Seat when possible.</p><div id="grpList"></div>'
    + '<div class="row" style="margin-top:10px"><input type="text" id="newGrp" placeholder="New group name" style="flex:1"><button class="btn soft" id="addGrp">+ Add group</button></div>'
    + '<div class="foot"><button class="btn primary" id="doneGrp">Done</button></div>', () => {
      $('#grpList').innerHTML = S.groups.map(g => {
        const n = S.invitations.filter(i => i.groupId === g.id).length;
        return '<div class="row" style="align-items:center;margin-bottom:6px"><input type="color" data-gc="' + g.id + '" value="' + g.color + '" style="width:40px;height:36px;border:0;background:none">'
          + '<input type="text" data-gn="' + g.id + '" value="' + esc(g.name) + '" style="flex:1"><span style="font-size:12px;color:var(--muted)">' + n + ' invitations</span>'
          + '<button class="btn sm danger" data-gd="' + g.id + '">Delete</button></div>';
      }).join('') || '<p style="color:var(--muted)">No groups yet.</p>';
      $$('[data-gn]').forEach(i => i.onchange = () => { snapshot(); group(i.dataset.gn).name = i.value.trim() || 'Group'; commit(); });
      $$('[data-gc]').forEach(i => i.onchange = () => { snapshot(); group(i.dataset.gc).color = i.value; commit(); });
      $$('[data-gd]').forEach(b => b.onclick = () => { snapshot(); S.groups = S.groups.filter(g => g.id !== b.dataset.gd); S.invitations.forEach(i => { if (i.groupId === b.dataset.gd) i.groupId = ''; }); commit(); draw(); });
      $('#addGrp').onclick = () => { const v = $('#newGrp').value.trim(); if (!v) return; snapshot(); S.groups.push({ id: uid(), name: v, color: GROUP_COLORS[S.groups.length % GROUP_COLORS.length] }); commit(); draw(); };
      $('#doneGrp').onclick = () => { closeModal(); renderAll(); };
    });
  draw();
}

/* ---------------- CSV ---------------- */
function parseCSV(text){
  const rows = []; let row = [], cur = '', q = false;
  text = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i+1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true;
    else if (c === ',' || c === ';' || c === '\t') { row.push(cur); cur = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i+1] === '\n') i++; row.push(cur); rows.push(row); row = []; cur = ''; }
    else cur += c;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  return rows.filter(r => r.some(c => c.trim()));
}
const csvCell = v => { v = String(v == null ? '' : v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
function download(name, content, type){
  const blob = content instanceof Blob ? content : new Blob([content], { type: type || 'text/plain' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
const CSV_HEADERS = ['Invitation','Guest Name','Group','RSVP','Meal','Dietary','Child','Plus One','Email','Phone','Address','Save the Date Sent','Invitation Sent','Table'];
function guestsCsvRows(){
  const rows = [CSV_HEADERS];
  S.invitations.forEach(inv => {
    const g = group(inv.groupId);
    S.people.filter(p => p.invId === inv.id).forEach(p => {
      const s = seatOf(p.id);
      rows.push([inv.name, p.name, g ? g.name : '', p.rsvp, p.meal, p.dietary, p.child ? 'Yes' : 'No', p.plusOne ? 'Yes' : 'No', inv.email, inv.phone, inv.address, inv.stdSent ? 'Yes' : 'No', inv.invSent ? 'Yes' : 'No', s ? s.table.name : '']);
    });
  });
  return rows;
}
function exportGuestsCsv(){ download('wedding_guest_list.csv', '\uFEFF' + guestsCsvRows().map(r => r.map(csvCell).join(',')).join('\n'), 'text/csv'); toast('Guest list CSV exported'); }
function downloadTemplate(){
  const rows = [CSV_HEADERS.slice(0, 13),
    ['Julia & Sam Warren', 'Julia Warren', 'Bride\'s Family', 'Attending', 'Chicken', '', 'No', 'No', '', '', '', 'Yes', 'Yes'],
    ['Julia & Sam Warren', 'Sam Warren', 'Bride\'s Family', 'Attending', 'Beef', '', 'No', 'No', '', '', '', 'Yes', 'Yes'],
    ['Julia & Sam Warren', 'Max Warren (child)', 'Bride\'s Family', 'Attending', 'Kids', 'Nut allergy', 'Yes', 'No', '', '', '', 'Yes', 'Yes'],
    ['Nina Ford', 'Nina Ford', 'College Friends', 'Pending', '', '', 'No', 'No', '', '', '', 'Yes', 'No']];
  download('guest_list_template.csv', '\uFEFF' + rows.map(r => r.map(csvCell).join(',')).join('\n'), 'text/csv');
}
function normRsvp(v){
  v = String(v || '').trim().toLowerCase();
  if (!v) return 'pending';
  if (/^(y|yes|attending|accept|accepted|coming|confirmed|going|true|1)/.test(v)) return 'attending';
  if (/^(n|no|declined|decline|not attending|regret|unable|false|0)/.test(v)) return 'declined';
  return 'pending';
}
const yes = v => /^(y|yes|true|1|x|child|kid)/i.test(String(v || '').trim());
function guessMap(headers){
  const h = headers.map(x => x.trim().toLowerCase());
  const find = (...pats) => { for (const p of pats) { const i = h.findIndex(x => p.test(x)); if (i >= 0) return i; } return -1; };
  return {
    invitation: find(/^invitation/, /household/, /^party/, /^family/),
    full: find(/^guest name/, /^full name/, /^name$/, /^guest$/),
    first: find(/first.?name/, /^first$/),
    last: find(/last.?name/, /^last$/, /surname/),
    group: find(/group/, /relationship/, /^side/),
    rsvp: find(/rsvp/, /attend/, /response/),
    meal: find(/meal/, /entree/, /entrée/, /menu/, /dinner/),
    dietary: find(/dietary/, /allerg/, /restriction/),
    child: find(/child/, /^kid/),
    plus: find(/plus/),
    email: find(/e-?mail/),
    phone: find(/phone/, /mobile/),
    address: find(/address/, /street/),
  };
}

/* ---------------- XLSX reader (no external library) ---------------- */
async function inflateRaw(bytes){
  if (typeof DecompressionStream === 'undefined') throw new Error('This browser cannot open .xlsx files. Please save the file as CSV.');
  const ds = new DecompressionStream('deflate-raw');
  const stream = new Blob([bytes]).stream().pipeThrough(ds);
  return new Uint8Array(await new Response(stream).arrayBuffer());
}
async function unzipEntries(buf){
  const u8 = new Uint8Array(buf); const dv = new DataView(buf);
  let eocd = -1;
  for (let i = u8.length - 22; i >= Math.max(0, u8.length - 66000); i--) { if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; } }
  if (eocd < 0) throw new Error('Not a valid .xlsx file');
  const count = dv.getUint16(eocd + 10, true);
  let off = dv.getUint32(eocd + 16, true);
  const out = {};
  const dec = new TextDecoder();
  for (let n = 0; n < count; n++) {
    if (dv.getUint32(off, true) !== 0x02014b50) break;
    const method = dv.getUint16(off + 10, true);
    const csize = dv.getUint32(off + 20, true);
    const nlen = dv.getUint16(off + 28, true), xlen = dv.getUint16(off + 30, true), clen = dv.getUint16(off + 32, true);
    const lho = dv.getUint32(off + 42, true);
    const name = dec.decode(u8.subarray(off + 46, off + 46 + nlen));
    const lnlen = dv.getUint16(lho + 26, true), lxlen = dv.getUint16(lho + 28, true);
    const start = lho + 30 + lnlen + lxlen;
    const data = u8.subarray(start, start + csize);
    out[name] = method === 8 ? await inflateRaw(data) : data.slice();
    off += 46 + nlen + xlen + clen;
  }
  return out;
}
function xmlDoc(bytes){ return new DOMParser().parseFromString(new TextDecoder().decode(bytes), 'application/xml'); }
function colIndex(ref){ const m = /^([A-Z]+)/.exec(ref || ''); if (!m) return -1; let n = 0; for (const ch of m[1]) n = n * 26 + (ch.charCodeAt(0) - 64); return n - 1; }
async function parseXLSX(buf){
  const files = await unzipEntries(buf);
  if (!files['xl/workbook.xml']) throw new Error('Not a valid .xlsx file');
  let sheetPath = 'xl/worksheets/sheet1.xml';
  try {
    const wb = xmlDoc(files['xl/workbook.xml']);
    const first = wb.getElementsByTagName('sheet')[0];
    const rid = first && (first.getAttribute('r:id') || first.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id'));
    if (rid && files['xl/_rels/workbook.xml.rels']) {
      const rels = xmlDoc(files['xl/_rels/workbook.xml.rels']).getElementsByTagName('Relationship');
      for (const r of rels) if (r.getAttribute('Id') === rid) { let t = r.getAttribute('Target'); t = t.replace(/^\//, ''); sheetPath = t.startsWith('xl/') ? t : 'xl/' + t; }
    }
  } catch (e) {}
  if (!files[sheetPath]) { const alt = Object.keys(files).find(k => /^xl\/worksheets\/sheet\d+\.xml$/.test(k)); if (!alt) throw new Error('No worksheet found'); sheetPath = alt; }
  const shared = [];
  if (files['xl/sharedStrings.xml']) {
    const sst = xmlDoc(files['xl/sharedStrings.xml']);
    for (const si of sst.getElementsByTagName('si')) {
      let txt = '';
      for (const t of si.getElementsByTagName('t')) {
        if (t.parentNode && t.parentNode.nodeName === 'rPh') continue;
        txt += t.textContent;
      }
      shared.push(txt);
    }
  }
  const doc = xmlDoc(files[sheetPath]);
  const rows = [];
  for (const row of doc.getElementsByTagName('row')) {
    const arr = [];
    let auto = 0;
    for (const c of row.getElementsByTagName('c')) {
      let idx = colIndex(c.getAttribute('r'));
      if (idx < 0) idx = auto;
      auto = idx + 1;
      const type = c.getAttribute('t');
      let v = '';
      if (type === 'inlineStr') { v = Array.from(c.getElementsByTagName('t')).map(t => t.textContent).join(''); }
      else {
        const ve = c.getElementsByTagName('v')[0];
        v = ve ? ve.textContent : '';
        if (type === 's') v = shared[+v] != null ? shared[+v] : '';
        else if (type === 'b') v = v === '1' ? 'Yes' : 'No';
      }
      arr[idx] = v;
    }
    for (let i = 0; i < arr.length; i++) if (arr[i] == null) arr[i] = '';
    if (arr.some(x => String(x).trim())) rows.push(arr.map(x => String(x)));
  }
  const width = Math.max(0, ...rows.map(r => r.length));
  rows.forEach(r => { while (r.length < width) r.push(''); });
  return rows;
}

function importDialog(){
  let rows = [], headers = [], map = null, fileName = '';
  const fields = [['invitation','Invitation / household'],['full','Full name'],['first','First name'],['last','Last name'],['group','Group'],['rsvp','RSVP'],['meal','Meal'],['dietary','Dietary'],['child','Child'],['plus','Plus-one'],['email','Email'],['phone','Phone'],['address','Address']];
  const build = () => {
    const body = !rows.length
      ? '<div style="border:2px dashed var(--rose);border-radius:16px;padding:30px;text-align:center;background:var(--blush)"><p>Choose a <b>.csv</b> or <b>.xlsx</b> file exported from your RSVP website, Google Sheets or Excel.</p><input type="file" id="csvFile" accept=".csv,.xlsx,text/csv,text/plain,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"><p style="font-size:13px;color:var(--muted)">One row per guest. For .xlsx files, the first sheet is read.</p><button class="btn sm" id="tplInModal">Download CSV template</button></div>'
      : '<p style="margin-top:0">Read <b>' + esc(fileName) + '</b>: ' + (rows.length - 1) + ' rows, ' + headers.length + ' columns.</p>'
        + '<h3 style="margin-bottom:8px">Match your columns</h3><div class="grid g3">' + fields.map(([k, l]) => '<label class="f">' + l + '<select data-map="' + k + '"><option value="-1">— none —</option>' + headers.map((h, i) => '<option value="' + i + '"' + (map[k] === i ? ' selected' : '') + '>' + esc(h) + '</option>').join('') + '</select></label>').join('') + '</div>'
        + '<div class="row" style="margin-top:12px"><label><input type="radio" name="imode" value="add" checked> Add to my current list</label><label><input type="radio" name="imode" value="replace"> Replace my current list</label><label><input type="checkbox" id="skipDup" checked> Skip guests already on my list</label></div>'
        + '<h3 style="margin:14px 0 6px">Preview</h3><div id="impPreview" style="max-height:220px;overflow:auto;border:1px solid var(--line);border-radius:12px"></div>';
    openModal('<h2>Import Guests from CSV or Excel</h2>' + body + '<div class="foot"><button class="btn" id="impCancel">Cancel</button>' + (rows.length ? '<button class="btn primary" id="impGo">Import</button>' : '') + '</div>', () => {
      $('#impCancel').onclick = closeModal;
      if ($('#tplInModal')) $('#tplInModal').onclick = downloadTemplate;
      if ($('#csvFile')) $('#csvFile').onchange = e => {
        const f = e.target.files[0]; if (!f) return;
        const rd = new FileReader();
        const finish = parsed => { rows = parsed; if (rows.length < 2) { alert('That file has no guest rows.'); rows = []; return; } headers = rows[0]; map = guessMap(headers); fileName = f.name; build(); };
        if (/\.xlsx$/i.test(f.name)) {
          rd.onload = async () => { try { finish(await parseXLSX(rd.result)); } catch (err) { alert('Could not read this Excel file: ' + (err && err.message ? err.message : 'unknown error') + '. You can also save it as CSV and import that.'); } };
          rd.readAsArrayBuffer(f);
        } else if (/\.xls$/i.test(f.name)) {
          alert('Old .xls files are not supported. Please save the file as .xlsx or .csv.');
        } else {
          rd.onload = () => finish(parseCSV(String(rd.result)));
          rd.readAsText(f);
        }
      };
      if (rows.length) {
        $$('[data-map]').forEach(s => s.onchange = () => { map[s.dataset.map] = +s.value; preview(); });
        preview();
        $('#impGo').onclick = () => {
          const mode = ($('input[name=imode]:checked') || {}).value || 'add';
          const skip = $('#skipDup').checked;
          const recs = parsedRecords();
          if (!recs.length) { alert('No guest names found. Check the name column mapping.'); return; }
          snapshot();
          if (mode === 'replace') { S.invitations = []; S.people = []; S.groups = []; S.rules = []; S.tables.forEach(t => t.assign = t.assign.map(() => null)); }
          let added = 0, skipped = 0;
          const existing = new Set(S.people.map(p => p.name.trim().toLowerCase()));
          const invByName = {};
          S.invitations.forEach(i => invByName[i.name.trim().toLowerCase()] = i);
          recs.forEach(r => {
            if (skip && existing.has(r.name.toLowerCase())) { skipped++; return; }
            let g = null;
            if (r.group) { g = S.groups.find(x => x.name.toLowerCase() === r.group.toLowerCase()); if (!g) { g = { id: uid(), name: r.group, color: GROUP_COLORS[S.groups.length % GROUP_COLORS.length] }; S.groups.push(g); } }
            const key = r.invitation.toLowerCase();
            let inv = invByName[key];
            if (!inv) { inv = { id: uid(), name: r.invitation, groupId: g ? g.id : '', email: r.email, phone: r.phone, address: r.address, stdSent: false, invSent: false }; S.invitations.push(inv); invByName[key] = inv; }
            else if (g && !inv.groupId) inv.groupId = g.id;
            if (r.meal && !S.settings.meals.some(m => m.toLowerCase() === r.meal.toLowerCase())) S.settings.meals.push(r.meal);
            const meal = r.meal ? S.settings.meals.find(m => m.toLowerCase() === r.meal.toLowerCase()) : '';
            S.people.push({ id: uid(), invId: inv.id, name: r.name, rsvp: r.rsvp, meal, dietary: r.dietary, child: r.child, plusOne: r.plus });
            existing.add(r.name.toLowerCase()); added++;
          });
          S.demo = false;
          closeModal(); commit(); toast('Imported ' + added + ' guests' + (skipped ? ' · skipped ' + skipped + ' duplicates' : ''));
        };
      }
    });
  };
  const parsedRecords = () => {
    const get = (r, k) => map[k] >= 0 ? String(r[map[k]] || '').trim() : '';
    const out = [];
    rows.slice(1).forEach(r => {
      let name = get(r, 'full');
      if (!name) name = [get(r, 'first'), get(r, 'last')].filter(Boolean).join(' ');
      if (!name) return;
      const invitationName = get(r, 'invitation') || name;
      out.push({ invitation: invitationName, name, group: get(r, 'group'), rsvp: normRsvp(get(r, 'rsvp')), meal: get(r, 'meal'), dietary: get(r, 'dietary'),
        child: yes(get(r, 'child')) || /\(child\)|\(kid\)/i.test(name), plus: yes(get(r, 'plus')) || /^guest of/i.test(name), email: get(r, 'email'), phone: get(r, 'phone'), address: get(r, 'address') });
    });
    return out;
  };
  const preview = () => {
    const recs = parsedRecords();
    $('#impPreview').innerHTML = '<table class="list"><thead><tr><th>Invitation</th><th>Guest</th><th>Group</th><th>RSVP</th><th>Meal</th></tr></thead><tbody>'
      + recs.slice(0, 50).map(r => '<tr><td>' + esc(r.invitation) + '</td><td>' + esc(r.name) + '</td><td>' + esc(r.group) + '</td><td><span class="pill ' + r.rsvp + '">' + r.rsvp + '</span></td><td>' + esc(r.meal) + '</td></tr>').join('')
      + '</tbody></table><div style="padding:6px 10px;font-size:12px;color:var(--muted)">' + recs.length + ' guests found' + (recs.length > 50 ? ' (showing first 50)' : '') + '</div>';
    const go = $('#impGo'); if (go) go.textContent = 'Import ' + recs.length + ' guests';
  };
  build();
}

window.__seating = { get state(){ return S; }, stats, ruleConflicts, setView: v => setView(v), seatOf };

/* ---------------- Seating chart ---------------- */
let cam = { x: 0, y: 0, z: 0.6 };
let selected = null; // {kind:'table'|'elem', id}
let pickedGuest = null; // tap-to-seat
let sideFilter = 'unseated';
let sideQuery = '';

function applyCam(){ const st = $('#stage'); st.style.transform = 'translate(' + cam.x + 'px,' + cam.y + 'px) scale(' + cam.z + ')'; }
function fitStage(){
  const w = $('#stageWrap'); if (!w) return;
  const r = w.getBoundingClientRect();
  if (!r.width || !r.height) return;
  let minX = 0, minY = 0, maxX = STAGE_W, maxY = STAGE_H;
  const objs = [...S.tables, ...S.elements];
  if (objs.length) {
    minX = Math.min(...objs.map(o => o.x - Math.max(o.w, o.h) / 2 - 60));
    minY = Math.min(...objs.map(o => o.y - Math.max(o.w, o.h) / 2 - 60));
    maxX = Math.max(...objs.map(o => o.x + Math.max(o.w, o.h) / 2 + 60));
    maxY = Math.max(...objs.map(o => o.y + Math.max(o.w, o.h) / 2 + 60));
  }
  const z = clamp(Math.min(r.width / (maxX - minX), r.height / (maxY - minY)), 0.2, 1.2);
  cam.z = z;
  cam.x = (r.width - (maxX - minX) * z) / 2 - minX * z;
  cam.y = (r.height - (maxY - minY) * z) / 2 - minY * z;
  applyCam();
}
function zoomAt(factor, cx, cy){
  const r = $('#stageWrap').getBoundingClientRect();
  if (cx == null) { cx = r.width / 2; cy = r.height / 2; }
  const nz = clamp(cam.z * factor, 0.2, 2.2);
  const k = nz / cam.z;
  cam.x = cx - (cx - cam.x) * k; cam.y = cy - (cy - cam.y) * k; cam.z = nz;
  applyCam();
}
function screenToStage(cx, cy){
  const r = $('#stageWrap').getBoundingClientRect();
  return { x: (cx - r.left - cam.x) / cam.z, y: (cy - r.top - cam.y) / cam.z };
}

function seatPositions(t){
  const pts = [];
  const n = t.seats;
  const rot = (t.rot || 0) * Math.PI / 180;
  const place = (lx, ly) => ({ x: t.x + lx * Math.cos(rot) - ly * Math.sin(rot), y: t.y + lx * Math.sin(rot) + ly * Math.cos(rot) });
  const off = 30;
  if (t.shape === 'round' || t.shape === 'oval' || t.shape === 'sweetheart') {
    const rx = t.w / 2 + off, ry = t.h / 2 + off;
    for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i + 0.5) * 2 * Math.PI / n - (n === 2 ? Math.PI / 2 : 0); pts.push(place(rx * Math.cos(a) * (n === 2 ? 0.0 : 1) + (n === 2 ? (i === 0 ? -rx : rx) : 0), ry * Math.sin(a) * (n === 2 ? 0 : 1))); }
    if (n === 2 && (t.shape === 'sweetheart')) { return [place(-rx, 0), place(rx, 0)]; }
  } else if (t.shape === 'head') {
    for (let i = 0; i < n; i++) pts.push(place(-t.w / 2 + (i + 0.5) * t.w / n, t.h / 2 + off));
  } else if (t.shape === 'square') {
    const per = Math.ceil(n / 4);
    for (let i = 0; i < n; i++) {
      const side = Math.floor(i / per), k = i % per, cnt = Math.min(per, n - side * per);
      const f = (k + 0.5) / cnt - 0.5;
      if (side === 0) pts.push(place(f * t.w, -t.h / 2 - off));
      else if (side === 1) pts.push(place(t.w / 2 + off, f * t.h));
      else if (side === 2) pts.push(place(-f * t.w, t.h / 2 + off));
      else pts.push(place(-t.w / 2 - off, -f * t.h));
    }
  } else { // rect: seats on long sides
    const top = Math.ceil(n / 2), bot = n - top;
    for (let i = 0; i < top; i++) pts.push(place(-t.w / 2 + (i + 0.5) * t.w / top, -t.h / 2 - off));
    for (let i = 0; i < bot; i++) pts.push(place(-t.w / 2 + (i + 0.5) * t.w / bot, t.h / 2 + off));
  }
  return pts;
}

function renderTools(){
  $('#seatTools').innerHTML =
    '<button class="btn sm soft" data-add="round">+ Round</button>'
    + '<button class="btn sm soft" data-add="rect">+ Long</button>'
    + '<button class="btn sm soft" data-add="square">+ Square</button>'
    + '<button class="btn sm soft" data-add="oval">+ Oval</button>'
    + '<button class="btn sm soft" data-add="head">+ Head</button>'
    + '<button class="btn sm soft" data-add="sweetheart">+ Sweetheart</button>'
    + '<span class="sep"></span>'
    + '<select id="addElem" class="btn sm" aria-label="Add venue element"><option value="">+ Venue element…</option>'
    + Object.keys(ELEM_DEFAULTS).map(k => '<option value="' + k + '">' + esc(ELEM_DEFAULTS[k].label) + '</option>').join('') + '</select>'
    + '<span class="sep"></span>'
    + '<button class="btn sm" id="layoutsBtn">Starter Layouts</button>'
    + '<button class="btn sm primary" id="autoSeatBtn">✨ Auto-Seat</button>'
    + '<button class="btn sm" id="clearSeatsBtn">Clear Seats</button>';
  $$('#seatTools [data-add]').forEach(b => b.onclick = () => addTable(b.dataset.add));
  $('#addElem').onchange = e => { if (e.target.value) addElem(e.target.value); e.target.value = ''; };
  $('#layoutsBtn').onclick = layoutsDialog;
  $('#autoSeatBtn').onclick = autoSeatDialog;
  $('#clearSeatsBtn').onclick = () => { if (!confirm('Remove every guest from their seats?')) return; snapshot(); S.tables.forEach(t => t.assign = t.assign.map(() => null)); commit(); };
}
function viewCenter(){
  const r = $('#stageWrap').getBoundingClientRect();
  const c = screenToStage(r.left + r.width / 2, r.top + r.height / 2);
  return { x: clamp(c.x, 100, STAGE_W - 100), y: clamp(c.y, 100, STAGE_H - 100) };
}
function freeSpot(c){
  const objs = [...S.tables, ...S.elements];
  const clear = (x, y) => x > 90 && y > 90 && x < STAGE_W - 90 && y < STAGE_H - 90 && objs.every(o => Math.hypot(o.x - x, o.y - y) > (Math.max(o.w, o.h) + 150) / 2 + 40);
  if (clear(c.x, c.y)) return c;
  for (let r = 80; r < 1200; r += 60) {
    for (let k = 0; k < 16; k++) {
      const a = k * Math.PI / 8;
      const x = c.x + r * Math.cos(a), y = c.y + r * Math.sin(a);
      if (clear(x, y)) return { x: Math.round(x), y: Math.round(y) };
    }
  }
  return c;
}
function addTable(shape){
  snapshot();
  const c = viewCenter();
  const count = S.tables.filter(t => t.shape !== 'head' && t.shape !== 'sweetheart').length;
  const name = (shape === 'head' || shape === 'sweetheart') ? TABLE_DEFAULTS[shape].name : 'Table ' + (count + 1);
  const spot = freeSpot(c);
  const t = mkTable(shape, spot.x, spot.y, name);
  S.tables.push(t); selected = { kind: 'table', id: t.id };
  commit();
}
function addElem(type){
  snapshot();
  const c = viewCenter();
  const sp = freeSpot(c);
  const e = mkElem(type, sp.x, sp.y);
  if (type === 'custom') { const l = prompt('Label for this area:', 'Lounge'); if (l) e.label = l; }
  S.elements.push(e); selected = { kind: 'elem', id: e.id };
  commit();
}

function renderStage(){
  const stage = $('#stage');
  const conflicts = conflictPeople();
  let html = '';
  S.elements.forEach(e => {
    html += '<div class="elem ' + (e.round ? 'round ' : '') + (e.type === 'dance' ? 'dance ' : '') + (selected && selected.id === e.id ? 'selected' : '') + '" data-elem="' + e.id + '" style="left:' + (e.x - e.w / 2) + 'px;top:' + (e.y - e.h / 2) + 'px;width:' + e.w + 'px;height:' + e.h + 'px;transform:rotate(' + (e.rot || 0) + 'deg)">' + esc(e.label) + '</div>';
  });
  S.tables.forEach(t => {
    const filled = t.assign.filter(Boolean).length;
    html += '<div class="tbl ' + t.shape + (selected && selected.id === t.id ? ' selected' : '') + '" data-table="' + t.id + '" style="left:' + (t.x - t.w / 2) + 'px;top:' + (t.y - t.h / 2) + 'px;width:' + t.w + 'px;height:' + t.h + 'px;transform:rotate(' + (t.rot || 0) + 'deg)"><div><div class="tname">' + esc(t.name) + '</div><div class="tcount">' + filled + '/' + t.seats + '</div></div></div>';
    const pts = seatPositions(t);
    pts.forEach((p, i) => {
      const pid = t.assign[i];
      const gp = pid ? person(pid) : null;
      const g = gp ? groupOf(gp) : null;
      const bg = gp ? (g ? g.color : '#D6336C') : '#fff';
      html += '<div class="seat ' + (gp ? 'filled' : 'empty') + (gp && conflicts.has(gp.id) ? ' conflict' : '') + '" data-seat-table="' + t.id + '" data-seat="' + i + '" title="' + esc(gp ? gp.name : 'Empty seat') + '" style="left:' + (p.x - 23) + 'px;top:' + (p.y - 23) + 'px;background:' + bg + '">' + (gp ? esc(shortName(gp.name)) : (i + 1)) + '</div>';
    });
  });
  // handles for selection
  const sel = selected ? (selected.kind === 'table' ? S.tables.find(t => t.id === selected.id) : S.elements.find(e => e.id === selected.id)) : null;
  if (sel) {
    const hw = sel.w / 2 + (sel.kind === 'table' ? 62 : 10), hh = sel.h / 2 + (sel.kind === 'table' ? 62 : 10);
    html += '<div class="handle" id="hResize" title="Resize" style="left:' + (sel.x + hw - 13) + 'px;top:' + (sel.y + hh - 13) + 'px">⤡</div>';
    html += '<div class="handle" id="hRotate" title="Rotate" style="left:' + (sel.x - 13) + 'px;top:' + (sel.y - hh - 13) + 'px">⟳</div>';
  }
  stage.innerHTML = html;
  renderSelBar(sel);
  const st = stats();
  $('#legend').innerHTML = '<b>' + st.seated + '/' + st.active + ' seated</b><span>' + st.openSeats + ' open seats</span>' + (st.conflicts ? '<span style="color:#B0003A;font-weight:700">⚠ ' + st.conflicts + ' rule conflict' + (st.conflicts > 1 ? 's' : '') + '</span>' : '')
    + (pickedGuest && person(pickedGuest) ? '<span style="color:var(--rasp-deep);font-weight:700">Tap a seat for ' + esc(person(pickedGuest).name) + '</span>' : '');
}
function renderSelBar(sel){
  const bar = $('#selbar');
  if (!sel) { bar.classList.add('hidden'); return; }
  bar.classList.remove('hidden');
  if (sel.kind === 'table') {
    bar.innerHTML = '<b style="align-self:center;padding:0 6px;color:var(--rasp-deep)">' + esc(sel.name) + '</b>'
      + '<button class="btn sm" data-act="minus" aria-label="Fewer seats">− seat</button><span style="align-self:center;font-weight:700">' + sel.seats + '</span><button class="btn sm" data-act="plus" aria-label="More seats">+ seat</button>'
      + '<button class="btn sm" data-act="rotl">⟲</button><button class="btn sm" data-act="rotr">⟳</button>'
      + '<button class="btn sm" data-act="edit">Edit</button><button class="btn sm" data-act="dup">Duplicate</button><button class="btn sm danger" data-act="del">Delete</button>';
  } else {
    bar.innerHTML = '<b style="align-self:center;padding:0 6px;color:var(--rasp-deep)">' + esc(sel.label) + '</b>'
      + '<button class="btn sm" data-act="rotl">⟲</button><button class="btn sm" data-act="rotr">⟳</button>'
      + '<button class="btn sm" data-act="edit">Rename</button><button class="btn sm" data-act="dup">Duplicate</button><button class="btn sm danger" data-act="del">Delete</button>';
  }
  $$('[data-act]', bar).forEach(b => b.onclick = () => selAction(sel, b.dataset.act));
}
function setSeats(t, n){
  n = clamp(n, 1, 20);
  const cur = t.assign.slice();
  const next = Array(n).fill(null);
  const overflow = [];
  cur.forEach((pid, i) => { if (!pid) return; if (i < n) next[i] = pid; else overflow.push(pid); });
  for (const pid of overflow) { const j = next.indexOf(null); if (j >= 0) next[j] = pid; }
  t.seats = n; t.assign = next;
}
function selAction(sel, act){
  if (act === 'edit') {
    if (sel.kind === 'table') {
      openModal('<h2>Edit Table</h2><div class="grid g2"><label class="f">Table name / number<input type="text" id="tName" value="' + esc(sel.name) + '"></label>'
        + '<label class="f">Seats (1–20)<input type="text" id="tSeats" value="' + sel.seats + '"></label>'
        + '<label class="f">Shape<select id="tShape">' + Object.keys(TABLE_DEFAULTS).map(s => '<option value="' + s + '"' + (sel.shape === s ? ' selected' : '') + '>' + s[0].toUpperCase() + s.slice(1) + '</option>').join('') + '</select></label>'
        + '<label class="f">Rotation (degrees)<input type="text" id="tRot" value="' + (sel.rot || 0) + '"></label></div>'
        + '<h3 style="margin:14px 0 6px">Guests at this table</h3><ol style="margin:0;padding-left:20px">' + (sel.assign.filter(Boolean).map(pid => '<li>' + esc((person(pid) || {}).name || '') + '</li>').join('') || '<li style="color:var(--muted)">No guests yet</li>') + '</ol>'
        + '<div class="foot"><button class="btn" id="tCancel">Cancel</button><button class="btn primary" id="tSave">Save</button></div>', () => {
          $('#tCancel').onclick = closeModal;
          $('#tSave').onclick = () => {
            snapshot();
            sel.name = $('#tName').value.trim() || sel.name;
            const ns = $('#tShape').value;
            if (ns !== sel.shape) { const d = TABLE_DEFAULTS[ns]; sel.shape = ns; sel.w = d.w; sel.h = d.h; }
            setSeats(sel, parseInt($('#tSeats').value, 10) || sel.seats);
            sel.rot = ((parseInt($('#tRot').value, 10) || 0) % 360 + 360) % 360;
            closeModal(); commit();
          };
        });
    } else {
      const l = prompt('Rename this area:', sel.label); if (l == null) return;
      snapshot(); sel.label = l.trim() || sel.label; commit();
    }
    return;
  }
  snapshot();
  if (act === 'minus' && sel.kind === 'table') setSeats(sel, sel.seats - 1);
  if (act === 'plus' && sel.kind === 'table') setSeats(sel, sel.seats + 1);
  if (act === 'rotl') sel.rot = ((sel.rot || 0) - 15 + 360) % 360;
  if (act === 'rotr') sel.rot = ((sel.rot || 0) + 15) % 360;
  if (act === 'dup') {
    const c = clone(sel); c.id = uid(); c.x += 60; c.y += 60;
    if (sel.kind === 'table') { c.assign = Array(c.seats).fill(null); c.name = sel.name + ' copy'; S.tables.push(c); }
    else S.elements.push(c);
    selected = { kind: sel.kind, id: c.id };
  }
  if (act === 'del') {
    if (sel.kind === 'table') S.tables = S.tables.filter(t => t.id !== sel.id);
    else S.elements = S.elements.filter(e => e.id !== sel.id);
    selected = null;
  }
  commit();
}

function renderSide(){
  const q = sideQuery.toLowerCase();
  let list = S.people.filter(p => p.rsvp !== 'declined' || S.settings.showDeclined);
  if (sideFilter === 'unseated') list = list.filter(p => !seatOf(p.id) && p.rsvp !== 'declined');
  if (sideFilter === 'seated') list = list.filter(p => seatOf(p.id));
  if (q) list = list.filter(p => p.name.toLowerCase().includes(q));
  const st = stats();
  $('#sideCount').textContent = st.unseated + ' to seat · ' + st.seated + ' seated';
  $$('[data-sidefilter]').forEach(b => { b.classList.toggle('soft', b.dataset.sidefilter === sideFilter); });
  $('#sideList').innerHTML = list.map(p => {
    const g = groupOf(p); const s = seatOf(p.id);
    return '<div class="gitem' + (pickedGuest === p.id ? ' sel' : '') + (s ? ' seated' : '') + '" data-guest="' + p.id + '"><span class="dot" style="background:' + (g ? g.color : '#E8B4BE') + '"></span>'
      + '<span class="nm">' + esc(p.name) + (p.rsvp === 'pending' ? ' <span class="pill pending" style="font-size:10px">?</span>' : '') + '</span>'
      + '<span class="tb">' + (s ? esc(s.table.name) : '') + '</span></div>';
  }).join('') || '<p style="color:var(--muted);padding:10px;font-size:13px">No guests here.</p>';
}
function renderSeating(){
  if (!$('#seatTools').children.length) renderTools();
  renderSide();
  renderStage();
}

/* pointer interactions: drag guests, move tables, pan, pinch */
const pointers = new Map();
let drag = null;
let pinch = null;

function initStageEvents(){
  const wrap = $('#stageWrap');
  const side = $('#sideList');

  side.addEventListener('pointerdown', e => {
    const item = e.target.closest('.gitem'); if (!item) return;
    drag = { type: 'guest', pid: item.dataset.guest, sx: e.clientX, sy: e.clientY, moved: false, ghost: null, pointerId: e.pointerId, from: 'side' };
  });

  wrap.addEventListener('pointerdown', e => {
    if (e.target.closest('.zoomctl') || e.target.closest('.selbar') || e.target.closest('#openSide')) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2) {
      const pts = [...pointers.values()];
      pinch = { d: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y), z: cam.z };
      drag = null; return;
    }
    const handle = e.target.closest('.handle');
    const seat = e.target.closest('.seat');
    const tbl = e.target.closest('.tbl');
    const elem = e.target.closest('.elem');
    if (handle && selected) {
      const obj = selected.kind === 'table' ? S.tables.find(t => t.id === selected.id) : S.elements.find(x => x.id === selected.id);
      snapshot();
      drag = { type: handle.id === 'hResize' ? 'resize' : 'rotate', obj, sx: e.clientX, sy: e.clientY, w: obj.w, h: obj.h, rot: obj.rot || 0, moved: false };
    } else if (seat) {
      const pid = (() => { const t = S.tables.find(t => t.id === seat.dataset.seatTable); return t ? t.assign[+seat.dataset.seat] : null; })();
      if (pid) drag = { type: 'guest', pid, sx: e.clientX, sy: e.clientY, moved: false, ghost: null, from: 'seat', seatEl: seat };
      else drag = { type: 'seatTap', seatEl: seat, sx: e.clientX, sy: e.clientY };
    } else if (tbl || elem) {
      const obj = tbl ? S.tables.find(t => t.id === tbl.dataset.table) : S.elements.find(x => x.id === elem.dataset.elem);
      selected = { kind: tbl ? 'table' : 'elem', id: obj.id };
      snapshot();
      drag = { type: 'move', obj, sx: e.clientX, sy: e.clientY, ox: obj.x, oy: obj.y, moved: false, snapped: false };
      renderStage();
    } else {
      drag = { type: 'pan', sx: e.clientX, sy: e.clientY, cx: cam.x, cy: cam.y, moved: false };
    }
    try { wrap.setPointerCapture(e.pointerId); } catch (err) {}
  });

  window.addEventListener('pointermove', e => {
    if (pointers.has(e.pointerId)) pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && pointers.size === 2) {
      const pts = [...pointers.values()];
      const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const r = wrap.getBoundingClientRect();
      const cx = (pts[0].x + pts[1].x) / 2 - r.left, cy = (pts[0].y + pts[1].y) / 2 - r.top;
      const target = clamp(pinch.z * d / pinch.d, 0.2, 2.2);
      zoomAt(target / cam.z, cx, cy);
      return;
    }
    if (!drag) return;
    const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
    if (!drag.moved && Math.hypot(dx, dy) > 6) drag.moved = true;
    if (!drag.moved) return;
    if (drag.type === 'guest') {
      if (!drag.ghost) {
        drag.ghost = document.createElement('div');
        drag.ghost.className = 'gitem';
        drag.ghost.style.cssText = 'position:fixed;z-index:200;pointer-events:none;background:var(--rasp);color:#fff;border-color:var(--rasp);box-shadow:0 10px 24px rgba(0,0,0,.25);max-width:220px';
        drag.ghost.textContent = (person(drag.pid) || {}).name || '';
        document.body.appendChild(drag.ghost);
        if (drag.from === 'side') $('#side').classList.remove('open');
      }
      drag.ghost.style.left = (e.clientX + 12) + 'px'; drag.ghost.style.top = (e.clientY + 12) + 'px';
      $$('.seat.over, .tbl.over').forEach(x => x.classList.remove('over'));
      const under = document.elementFromPoint(e.clientX, e.clientY);
      const ts = under && (under.closest('.seat') || under.closest('.tbl'));
      if (ts) ts.classList.add('over');
      if (e.cancelable) e.preventDefault();
    } else if (drag.type === 'move') {
      if (!drag.snapped) { drag.snapped = true; }
      drag.obj.x = clamp(drag.ox + dx / cam.z, 40, STAGE_W - 40);
      drag.obj.y = clamp(drag.oy + dy / cam.z, 40, STAGE_H - 40);
      renderStage();
    } else if (drag.type === 'resize') {
      const k = 1 + (dx + dy) / 200;
      drag.obj.w = clamp(drag.w * k, 50, 700); drag.obj.h = clamp(drag.h * k, 40, 700);
      renderStage();
    } else if (drag.type === 'rotate') {
      const p = screenToStage(e.clientX, e.clientY);
      const a = Math.atan2(p.y - drag.obj.y, p.x - drag.obj.x) * 180 / Math.PI + 90;
      drag.obj.rot = Math.round(((a % 360) + 360) % 360 / 5) * 5 % 360;
      renderStage();
    } else if (drag.type === 'pan' || drag.type === 'seatTap') {
      if (drag.type === 'seatTap') drag.type = 'pan';
      cam.x = drag.cx + dx; cam.y = drag.cy + dy; applyCam();
    }
  }, { passive: false });

  const end = e => {
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinch = null;
    if (!drag) return;
    const d = drag; drag = null;
    if (d.ghost) d.ghost.remove();
    $$('.seat.over, .tbl.over').forEach(x => x.classList.remove('over'));
    if (d.type === 'guest') {
      if (!d.moved) {
        // tap
        if (d.from === 'side') { pickedGuest = pickedGuest === d.pid ? null : d.pid; if (pickedGuest && window.innerWidth <= 900) $('#side').classList.remove('open'); renderSeating(); }
        else seatMenu(d.pid);
        return;
      }
      const under = document.elementFromPoint(e.clientX, e.clientY);
      if (!under) return;
      const seat = under.closest('.seat');
      const tbl = under.closest('.tbl');
      if (under.closest('#side')) { if (d.from === 'seat') { snapshot(); unseat(d.pid); commit(); toast('Returned to guest list'); } return; }
      if (seat) { placeGuest(d.pid, seat.dataset.seatTable, +seat.dataset.seat); return; }
      if (tbl) { placeGuestOnTable(d.pid, tbl.dataset.table); return; }
      if (d.from === 'seat' && under.closest('#stageWrap')) { snapshot(); unseat(d.pid); commit(); }
      return;
    }
    if (d.type === 'seatTap' && !d.moved) {
      const t = S.tables.find(t => t.id === d.seatEl.dataset.seatTable);
      if (pickedGuest && t) { placeGuest(pickedGuest, t.id, +d.seatEl.dataset.seat); pickedGuest = null; }
      return;
    }
    if ((d.type === 'move' || d.type === 'resize' || d.type === 'rotate')) {
      if (!d.moved) { undoStack.pop(); updateUndoButtons(); if (d.type === 'move' && d.obj.kind === 'table') { /* keep selection */ } }
      else save();
      renderStage();
      return;
    }
    if (d.type === 'pan' && !d.moved) { selected = null; pickedGuest = null; renderSeating(); }
  };
  window.addEventListener('pointerup', end);
  window.addEventListener('pointercancel', e => { pointers.delete(e.pointerId); if (drag && drag.ghost) drag.ghost.remove(); drag = null; pinch = null; });

  wrap.addEventListener('wheel', e => { e.preventDefault(); const r = wrap.getBoundingClientRect(); zoomAt(e.deltaY < 0 ? 1.1 : 0.9, e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  wrap.addEventListener('dblclick', e => { const t = e.target.closest('.tbl'); if (t) { selected = { kind: 'table', id: t.dataset.table }; selAction(S.tables.find(x => x.id === t.dataset.table), 'edit'); } });
}

function placeGuest(pid, tableId, seatIdx){
  const t = S.tables.find(t => t.id === tableId); if (!t) return;
  const p = person(pid); if (!p) return;
  if (p.rsvp === 'declined') { toast('This guest declined — change RSVP first'); return; }
  snapshot();
  const occupant = t.assign[seatIdx];
  const prev = seatOf(pid);
  unseat(pid);
  if (occupant && occupant !== pid && prev) prev.table.assign[prev.seat] = occupant; // swap
  t.assign[seatIdx] = pid;
  commit();
  checkConflictToast(pid);
}
function placeGuestOnTable(pid, tableId){
  const t = S.tables.find(t => t.id === tableId); if (!t) return;
  const cur = seatOf(pid);
  if (cur && cur.table.id === t.id) return;
  const j = t.assign.indexOf(null);
  if (j < 0) { toast(t.name + ' is full'); return; }
  placeGuest(pid, t.id, j);
}
function checkConflictToast(pid){
  const c = ruleConflicts().filter(r => r.a === pid || r.b === pid);
  if (c.length) toast('⚠ This breaks a ' + (c[0].type === 'together' ? 'keep-together' : 'keep-apart') + ' rule');
}
function seatMenu(pid){
  const p = person(pid); const s = seatOf(pid);
  openModal('<h2>' + esc(p.name) + '</h2><p style="color:var(--muted);margin-top:0">' + (s ? 'Seated at ' + esc(s.table.name) + ', seat ' + (s.seat + 1) : 'Not seated') + (p.meal ? ' · ' + esc(p.meal) : '') + (p.dietary ? ' · ' + esc(p.dietary) : '') + '</p>'
    + '<label class="f">Move to table<select id="mvTable"><option value="">— choose —</option>' + S.tables.map(t => '<option value="' + t.id + '">' + esc(t.name) + ' (' + t.assign.filter(Boolean).length + '/' + t.seats + ')</option>').join('') + '</select></label>'
    + '<div class="foot">' + (s ? '<button class="btn danger" id="mvUnseat" style="margin-right:auto">Remove from seat</button>' : '') + '<button class="btn" id="mvPick">Pick, then tap a seat</button><button class="btn" id="mvClose">Close</button></div>', () => {
      $('#mvClose').onclick = closeModal;
      if ($('#mvUnseat')) $('#mvUnseat').onclick = () => { snapshot(); unseat(pid); closeModal(); commit(); };
      $('#mvPick').onclick = () => { pickedGuest = pid; closeModal(); renderSeating(); };
      $('#mvTable').onchange = e => { if (e.target.value) { closeModal(); placeGuestOnTable(pid, e.target.value); } };
    });
}

/* ---------------- Starter layouts ---------------- */
function layoutsDialog(){
  const opts = [
    ['rounds', 'Rounds around the dance floor'],
    ['ushape', 'Long tables in a U shape'],
    ['rows', 'Long table rows (banquet)'],
    ['grid', 'Grid of round tables'],
  ];
  openModal('<h2>Starter Layouts</h2><p style="color:var(--muted);margin-top:0">Tables are sized to your guest count (' + activePeople().length + ' guests to seat). This replaces the current tables and clears seating; venue elements stay.</p>'
    + '<div class="grid g2">' + opts.map(o => '<button class="btn soft" data-layout="' + o[0] + '" style="justify-content:center;padding:18px">' + o[1] + '</button>').join('') + '</div>'
    + '<div class="foot"><button class="btn" id="layClose">Cancel</button></div>', () => {
      $('#layClose').onclick = closeModal;
      $$('[data-layout]').forEach(b => b.onclick = () => { closeModal(); applyLayout(b.dataset.layout); });
    });
}
function applyLayout(kind){
  snapshot();
  const n = Math.max(8, activePeople().length);
  const per = 8;
  const count = Math.ceil(n / per);
  S.tables = [];
  const hasDance = S.elements.some(e => e.type === 'dance');
  if (kind === 'rounds') {
    if (!hasDance) S.elements.push(mkElem('dance', 800, 560));
    const rx = 520, ry = 360;
    for (let i = 0; i < count; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / count; S.tables.push(mkTable('round', 800 + rx * Math.cos(a), 560 + ry * Math.sin(a), 'Table ' + (i + 1), per)); }
  } else if (kind === 'ushape') {
    const longSeats = 12;
    const cnt = Math.max(3, Math.ceil(n / longSeats));
    const side = Math.ceil((cnt - 1) / 2);
    const top = mkTable('rect', 800, 220, 'Head Table', longSeats); top.shape = 'head'; top.w = 420; S.tables.push(top);
    for (let i = 0; i < side; i++) { const t = mkTable('rect', 560, 420 + i * 200, 'Table ' + (i + 1), longSeats); t.rot = 90; S.tables.push(t); }
    for (let i = 0; i < cnt - 1 - side; i++) { const t = mkTable('rect', 1040, 420 + i * 200, 'Table ' + (side + i + 1), longSeats); t.rot = 90; S.tables.push(t); }
  } else if (kind === 'rows') {
    const cnt = Math.max(2, Math.ceil(n / 10));
    const cols = Math.ceil(Math.sqrt(cnt));
    for (let i = 0; i < cnt; i++) { const r = Math.floor(i / cols), c = i % cols; S.tables.push(mkTable('rect', 800 + (c - (cols - 1) / 2) * 340, 260 + r * 220, 'Table ' + (i + 1), 10)); }
  } else {
    const cols = Math.ceil(Math.sqrt(count));
    for (let i = 0; i < count; i++) { const r = Math.floor(i / cols), c = i % cols; S.tables.push(mkTable('round', 800 + (c - (cols - 1) / 2) * 300, 240 + r * 290, 'Table ' + (i + 1), per)); }
  }
  // move venue elements that would sit under a table to a free spot
  const hits = (e, t) => Math.abs(e.x - t.x) < (e.w + t.w) / 2 + 60 && Math.abs(e.y - t.y) < (e.h + t.h) / 2 + 60;
  S.elements.forEach(e => {
    if (!S.tables.some(t => hits(e, t))) return;
    const spots = [[150, 140], [1450, 140], [150, 960], [1450, 960], [800, 1010], [150, 560], [1450, 560], [800, 90]];
    const free = spots.find(([x, y]) => { const c = { x, y, w: e.w, h: e.h }; return !S.tables.some(t => hits(c, t)) && !S.elements.some(o => o !== e && Math.abs(o.x - x) < (o.w + e.w) / 2 && Math.abs(o.y - y) < (o.h + e.h) / 2); });
    if (free) { e.x = free[0]; e.y = free[1]; }
  });
  selected = null;
  commit(); fitStage(); toast('Layout applied');
}

/* ---------------- Auto-seat ---------------- */
function autoSeatDialog(){
  openModal('<h2>Auto-Seat Guests</h2><p style="color:var(--muted);margin-top:0">Auto-Seat keeps invitations and groups together, honors keep-together and keep-apart rules, and skips declined guests.</p>'
    + '<label style="display:block;margin:8px 0"><input type="radio" name="amode" value="fill" checked> Seat only guests who are not seated yet</label>'
    + '<label style="display:block;margin:8px 0"><input type="radio" name="amode" value="all"> Reseat everyone from scratch</label>'
    + '<label style="display:block;margin:8px 0"><input type="checkbox" id="aPending" checked> Include guests still awaiting a reply</label>'
    + '<div class="foot"><button class="btn" id="aCancel">Cancel</button><button class="btn primary" id="aGo">Auto-Seat</button></div>', () => {
      $('#aCancel').onclick = closeModal;
      $('#aGo').onclick = () => { const mode = $('input[name=amode]:checked').value; const pend = $('#aPending').checked; closeModal(); autoSeat(mode, pend); };
    });
}
function autoSeat(mode, includePending){
  if (!S.tables.length) { toast('Add tables first'); return; }
  snapshot();
  if (mode === 'all') S.tables.forEach(t => t.assign = t.assign.map(() => null));
  const eligible = p => p.rsvp === 'attending' || (includePending && p.rsvp === 'pending');
  const pool = S.people.filter(p => eligible(p) && !seatOf(p.id));
  const poolIds = new Set(pool.map(p => p.id));
  // units: invitations (household) — merge invitations linked by keep-together rules
  const unitOf = {};
  S.invitations.forEach(inv => { unitOf[inv.id] = inv.id; });
  const root = x => { while (unitOf[x] !== x) x = unitOf[x]; return x; };
  S.rules.filter(r => r.type === 'together').forEach(r => {
    const a = person(r.a), b = person(r.b); if (!a || !b) return;
    unitOf[root(a.invId)] = root(b.invId);
  });
  const units = {};
  pool.forEach(p => { const u = root(p.invId); (units[u] = units[u] || []).push(p); });
  const apart = {};
  S.rules.filter(r => r.type === 'apart').forEach(r => { (apart[r.a] = apart[r.a] || []).push(r.b); (apart[r.b] = apart[r.b] || []).push(r.a); });
  const together = {};
  S.rules.filter(r => r.type === 'together').forEach(r => { (together[r.a] = together[r.a] || []).push(r.b); (together[r.b] = together[r.b] || []).push(r.a); });
  const groupKey = u => { const inv = invitation(u) || invitation((units[u][0] || {}).invId); return inv ? (inv.groupId || '') : ''; };
  const unitList = Object.keys(units).map(u => ({ u, members: units[u], g: groupKey(u) }));
  // order by group, largest units first
  unitList.sort((a, b) => (a.g < b.g ? -1 : a.g > b.g ? 1 : 0) || b.members.length - a.members.length);
  const free = t => t.assign.filter(x => !x).length;
  const tableGuests = t => t.assign.filter(Boolean);
  const violatesApart = (t, members) => members.some(m => (apart[m.id] || []).some(o => tableGuests(t).includes(o)));
  let seatedCount = 0, left = 0;
  const placeUnit = (members, t) => { members.forEach(m => { const j = t.assign.indexOf(null); if (j >= 0) { t.assign[j] = m.id; seatedCount++; } }); };
  for (const unit of unitList) {
    let members = unit.members.slice();
    // preferred table: where a keep-together partner or same invitation/group already sits
    let best = null, bestScore = -Infinity;
    for (const t of S.tables) {
      if (free(t) < members.length) continue;
      if (violatesApart(t, members)) continue;
      let score = 0;
      const tg = tableGuests(t);
      members.forEach(m => {
        (together[m.id] || []).forEach(o => { if (tg.includes(o)) score += 50; });
        tg.forEach(o => { const op = person(o); if (!op) return; if (op.invId === m.invId) score += 30; const oi = invitation(op.invId); if (unit.g && oi && oi.groupId === unit.g) score += 10; });
      });
      score += (t.seats - free(t)) === 0 ? 1 : 3; // prefer partially filled tables to avoid scattered singles
      score -= free(t) - members.length > 4 ? 1 : 0;
      if (score > bestScore) { bestScore = score; best = t; }
    }
    if (best) { placeUnit(members, best); continue; }
    // split unit across tables if needed
    members.sort((a, b) => 0);
    while (members.length) {
      let t = S.tables.filter(t => free(t) > 0 && !violatesApart(t, members.slice(0, 1))).sort((a, b) => free(b) - free(a))[0];
      if (!t) { left += members.length; break; }
      const take = members.splice(0, free(t));
      placeUnit(take, t);
    }
  }
  commit();
  toast('Auto-Seat placed ' + seatedCount + ' guests' + (left ? ' · ' + left + ' could not be seated (add seats)' : ''));
}

/* ---------------- Rules ---------------- */
function renderRules(){
  const opts = S.people.map(p => '<option value="' + p.id + '">' + esc(p.name) + '</option>').join('');
  const conflicts = new Set(ruleConflicts().map(r => r.id));
  const rows = S.rules.map(r => {
    const a = person(r.a), b = person(r.b);
    const sa = seatOf(r.a), sb = seatOf(r.b);
    return '<tr><td><span class="pill ' + (r.type === 'together' ? 'attending' : 'declined') + '">' + (r.type === 'together' ? 'Keep together' : 'Keep apart') + '</span></td>'
      + '<td>' + esc(a ? a.name : '?') + '</td><td>' + esc(b ? b.name : '?') + '</td>'
      + '<td class="hide-m">' + (sa ? esc(sa.table.name) : '—') + ' / ' + (sb ? esc(sb.table.name) : '—') + '</td>'
      + '<td>' + (conflicts.has(r.id) ? '<span style="color:#B0003A;font-weight:700">⚠ Conflict</span>' : (sa && sb ? '<span style="color:var(--ok);font-weight:700">✓ OK</span>' : '<span style="color:var(--muted)">Not both seated</span>')) + '</td>'
      + '<td><button class="btn sm danger" data-ruledel="' + r.id + '">Delete</button></td></tr>';
  }).join('') || '<tr><td colspan="6" style="text-align:center;color:var(--muted);padding:24px">No rules yet.</td></tr>';
  $('#view-rules').innerHTML = '<div class="wrap"><div class="card"><h2>Keep-Together &amp; Keep-Apart Rules</h2>'
    + '<p style="color:var(--muted);margin-top:0">Tell Auto-Seat who should share a table (e.g. grandparents and their caregivers) and who should not (e.g. guests who prefer not to sit together). Conflicts are highlighted on the seating chart.</p>'
    + '<div class="row"><label class="f">Rule<select id="ruleType"><option value="together">Keep together</option><option value="apart">Keep apart</option></select></label>'
    + '<label class="f">Guest A<select id="ruleA">' + opts + '</select></label><label class="f">Guest B<select id="ruleB">' + opts + '</select></label>'
    + '<button class="btn primary" id="ruleAdd">+ Add Rule</button></div></div>'
    + '<div class="card" style="margin-top:16px;padding:0;overflow:auto"><table class="list"><thead><tr><th>Rule</th><th>Guest A</th><th>Guest B</th><th class="hide-m">Tables</th><th>Status</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div></div>';
  const rb = $('#ruleB'); if (rb.options.length > 1) rb.selectedIndex = 1;
  $('#ruleAdd').onclick = () => {
    const a = $('#ruleA').value, b = $('#ruleB').value, type = $('#ruleType').value;
    if (!a || !b || a === b) { toast('Choose two different guests'); return; }
    if (S.rules.some(r => (r.a === a && r.b === b) || (r.a === b && r.b === a))) { toast('That rule already exists'); return; }
    snapshot(); S.rules.push({ id: uid(), type, a, b }); commit(); toast('Rule added');
  };
  $$('[data-ruledel]').forEach(b => b.onclick = () => { snapshot(); S.rules = S.rules.filter(r => r.id !== b.dataset.ruledel); commit(); });
}

/* ---------------- Print & cards ---------------- */
function renderPrintView(){
  const st = stats();
  $('#view-print').innerHTML = '<div class="wrap"><div class="hero-card"><div><h1>Print &amp; Cards</h1><div class="sub">Print directly or choose “Save as PDF” in the print dialog. Paper size: US Letter or A4, chosen in the print dialog.</div></div></div>'
    + '<div class="grid g3">'
    + printCard('plan', 'Seating Plan for Venue &amp; Caterer', 'Floor plan with meal-colored seats and meal key, plus every table’s guests with meals and dietary notes.', st.seated + ' seated')
    + printCard('alpha', 'Alphabetical Guest List', 'Every attending guest A–Z with their table and seat — perfect for the welcome table.', '')
    + printCard('escort', 'Escort Cards', 'Folded tent cards with guest name and table number, 8 per page with cut guides.', '')
    + printCard('place', 'Place Cards', 'Folded tent cards with guest name, table and meal, 8 per page with cut guides.', '')
    + printCard('tables', 'Table Cards &amp; Meal Summary', 'One card per table listing guests, plus caterer meal totals per table.', S.tables.length + ' tables')
    + printCard('meals', 'Meal Count Sheet', 'Meal totals and dietary notes for your caterer.', st.attending + ' attending')
    + '</div></div>';
  $$('#view-print [data-print]').forEach(b => b.onclick = () => printDoc(b.dataset.print));
}
function printCard(kind, title, desc, badge){
  return '<div class="card"><h2 style="font-size:20px">' + title + '</h2><p style="color:var(--muted);min-height:62px">' + desc + '</p>'
    + (badge ? '<div class="pill grp" style="margin-bottom:10px">' + esc(badge) + '</div><br>' : '')
    + '<button class="btn primary" data-print="' + kind + '">Print / Save PDF</button></div>';
}
function setPageStyle(css){
  let s = $('#pageStyle'); if (!s) { s = document.createElement('style'); s.id = 'pageStyle'; document.head.appendChild(s); }
  s.textContent = css;
}
const PRINT_CSS = 'font-family:Georgia,serif;color:#2B1B22;';
function headerHtml(sub){
  return '<div style="display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #D6336C;padding-bottom:8px;margin-bottom:12px">'
    + '<div><div style="font-size:26px;font-family:Georgia,serif;color:#A61E4D">' + esc(coupleTitle()) + '</div><div style="font-size:12px;color:#7A626B;font-family:Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase">' + esc(sub) + '</div></div>'
    + '<div style="text-align:right;font-size:12px;color:#7A626B;font-family:Arial,sans-serif">' + esc(fmtDate(S.settings.date)) + (S.settings.venue ? '<br>' + esc(S.settings.venue) : '') + '</div></div>';
}
function printName(name){ const c = name.replace(/\s*\(child\)/i, '').replace(/^Guest of\s+/i, 'Guest '); const parts = c.split(/\s+/); return parts.length > 1 ? parts[0] + ' ' + parts[parts.length - 1] : parts[0]; }
function floorPlanSvg(W, H){
  const objs = [...S.tables, ...S.elements];
  let minX = 0, minY = 0, maxX = STAGE_W, maxY = STAGE_H;
  if (objs.length) {
    minX = Math.min(...objs.map(o => o.x - Math.max(o.w, o.h) / 2 - 70));
    minY = Math.min(...objs.map(o => o.y - Math.max(o.w, o.h) / 2 - 70));
    maxX = Math.max(...objs.map(o => o.x + Math.max(o.w, o.h) / 2 + 70));
    maxY = Math.max(...objs.map(o => o.y + Math.max(o.w, o.h) / 2 + 70));
  }
  let s = '<svg viewBox="' + minX + ' ' + minY + ' ' + (maxX - minX) + ' ' + (maxY - minY) + '" width="' + W + '" height="' + H + '" xmlns="http://www.w3.org/2000/svg" style="display:block;margin:0 auto">';
  s += '<rect x="' + minX + '" y="' + minY + '" width="' + (maxX - minX) + '" height="' + (maxY - minY) + '" fill="#FFF8F6"/>';
  S.elements.forEach(e => {
    const tr = ' transform="rotate(' + (e.rot || 0) + ' ' + e.x + ' ' + e.y + ')"';
    s += e.round ? '<ellipse cx="' + e.x + '" cy="' + e.y + '" rx="' + e.w / 2 + '" ry="' + e.h / 2 + '" fill="#FFE3DD" stroke="#D6336C" stroke-dasharray="8 6" stroke-width="2"' + tr + '/>'
      : '<rect x="' + (e.x - e.w / 2) + '" y="' + (e.y - e.h / 2) + '" width="' + e.w + '" height="' + e.h + '" rx="12" fill="#FFE3DD" stroke="#D6336C" stroke-dasharray="8 6" stroke-width="2"' + tr + '/>';
    s += '<text x="' + e.x + '" y="' + (e.y + 5) + '" text-anchor="middle" font-family="Arial" font-size="16" font-weight="700" fill="#A61E4D">' + esc(e.label) + '</text>';
  });
  S.tables.forEach(t => {
    const tr = ' transform="rotate(' + (t.rot || 0) + ' ' + t.x + ' ' + t.y + ')"';
    const fill = (t.shape === 'head' || t.shape === 'sweetheart') ? '#FFD2C9' : '#FFFFFF';
    if (t.shape === 'round' || t.shape === 'oval' || t.shape === 'sweetheart') s += '<ellipse cx="' + t.x + '" cy="' + t.y + '" rx="' + t.w / 2 + '" ry="' + t.h / 2 + '" fill="' + fill + '" stroke="#FF6F61" stroke-width="3"' + tr + '/>';
    else s += '<rect x="' + (t.x - t.w / 2) + '" y="' + (t.y - t.h / 2) + '" width="' + t.w + '" height="' + t.h + '" rx="12" fill="' + fill + '" stroke="#FF6F61" stroke-width="3"' + tr + '/>';
    s += '<text x="' + t.x + '" y="' + (t.y - 2) + '" text-anchor="middle" font-family="Georgia" font-size="16" font-weight="700" fill="#A61E4D">' + esc(t.name) + '</text>';
    s += '<text x="' + t.x + '" y="' + (t.y + 16) + '" text-anchor="middle" font-family="Arial" font-size="12" fill="#7A626B">' + t.assign.filter(Boolean).length + '/' + t.seats + '</text>';
    seatPositions(t).forEach((p, i) => {
      const gp = t.assign[i] ? person(t.assign[i]) : null;
      s += '<circle cx="' + p.x + '" cy="' + p.y + '" r="27" fill="' + (gp ? mealColor(gp.meal) : '#FFFFFF') + '" stroke="#FFD2C9" stroke-width="2"/>';
      if (gp) {
        const nm = printName(gp.name);
        const words = nm.split(/\s+/);
        let l1 = nm, l2 = '';
        if (words.length > 1 && nm.length > 8) { l2 = words[words.length - 1]; l1 = words.slice(0, -1).join(' '); }
        const longest = Math.max(l1.length, l2.length);
        const fs = longest > 11 ? 8.5 : longest > 9 ? 9.5 : longest > 7 ? 10.5 : 12;
        if (l2) {
          s += '<text x="' + p.x + '" y="' + (p.y - 1) + '" text-anchor="middle" font-family="Arial" font-size="' + fs + '" font-weight="700" fill="#FFFFFF">' + esc(l1) + '</text>';
          s += '<text x="' + p.x + '" y="' + (p.y + fs + 1) + '" text-anchor="middle" font-family="Arial" font-size="' + fs + '" font-weight="700" fill="#FFFFFF">' + esc(l2) + '</text>';
        } else {
          s += '<text x="' + p.x + '" y="' + (p.y + 4) + '" text-anchor="middle" font-family="Arial" font-size="' + fs + '" font-weight="700" fill="#FFFFFF">' + esc(l1) + '</text>';
        }
      }
    });
  });
  return s + '</svg>';
}
function mealKeyHtml(){
  return '<div style="display:flex;gap:16px;flex-wrap:wrap;justify-content:center;font-family:Arial,sans-serif;font-size:12px;margin-top:8px">'
    + S.settings.meals.map(m => '<span><span style="display:inline-block;width:11px;height:11px;border-radius:50%;background:' + mealColor(m) + ';margin-right:5px"></span>' + esc(m) + '</span>').join('')
    + '<span><span style="display:inline-block;width:11px;height:11px;border-radius:50%;background:#C9A7B0;margin-right:5px"></span>No meal chosen</span></div>';
}
function tableListHtml(t){
  const guests = t.assign.map((pid, i) => ({ pid, i })).filter(x => x.pid);
  const mc = {};
  guests.forEach(x => { const m = (person(x.pid) || {}).meal || 'No meal'; mc[m] = (mc[m] || 0) + 1; });
  return '<div style="break-inside:avoid;margin-bottom:12px;border:1px solid #F1D9D4;border-radius:10px;overflow:hidden">'
    + '<div style="background:#A61E4D;color:#fff;padding:6px 10px;display:flex;justify-content:space-between;font-family:Arial,sans-serif;font-size:13px"><b>' + esc(t.name) + '</b><span>' + guests.length + '/' + t.seats + '</span></div>'
    + '<table style="width:100%;border-collapse:collapse;font-family:Arial,sans-serif;font-size:11.5px">' + guests.map(x => { const p = person(x.pid); return '<tr><td style="padding:3px 8px;border-bottom:1px solid #F6E4E0">' + (x.i + 1) + '. ' + esc(p.name) + '</td><td style="padding:3px 6px;border-bottom:1px solid #F6E4E0;color:#7A626B">' + esc(p.meal || '') + (p.dietary ? ' · ' + esc(p.dietary) : '') + '</td></tr>'; }).join('') + '</table>'
    + '<div style="padding:4px 8px;font-family:Arial,sans-serif;font-size:10.5px;color:#A61E4D">' + Object.entries(mc).map(([m, n]) => esc(m) + ' ' + n).join(' · ') + '</div></div>';
}
function buildPrint(kind){
  const area = $('#printArea');
  const pageL = 'width:11in;height:8.2in;padding:0.4in;';
  const pageP = 'width:8.2in;height:10.9in;padding:0.45in;';
  let html = '';
  if (kind === 'plan') {
    setPageStyle('@page{size:letter landscape;margin:0}');
    const st = stats();
    html += '<div class="pp" style="' + pageL + PRINT_CSS + '">' + headerHtml('Seating Plan · ' + st.seated + ' of ' + st.active + ' guests seated') + floorPlanSvg('10.1in', '6.2in') + mealKeyHtml() + '</div>';
    const tables = S.tables.slice();
    const perPage = 9;
    for (let i = 0; i < tables.length; i += perPage) {
      html += '<div class="pp" style="' + pageL + PRINT_CSS + '">' + headerHtml('Tables · Guests with Meals') + '<div style="column-count:3;column-gap:16px">' + tables.slice(i, i + perPage).map(tableListHtml).join('') + '</div></div>';
    }
  } else if (kind === 'alpha') {
    setPageStyle('@page{size:letter portrait;margin:0}');
    const list = S.people.filter(p => p.rsvp !== 'declined').slice().sort((a, b) => {
      const la = a.name.replace(/\s*\([^)]*\)/g, '').replace(/^Guest of\s+/i, '').trim().split(/\s+/).slice(-1)[0].toLowerCase();
      const lb = b.name.replace(/\s*\([^)]*\)/g, '').replace(/^Guest of\s+/i, '').trim().split(/\s+/).slice(-1)[0].toLowerCase();
      return la.localeCompare(lb) || a.name.localeCompare(b.name);
    });
    const perPage = 64;
    for (let i = 0; i < Math.max(1, list.length); i += perPage) {
      html += '<div class="pp" style="' + pageP + PRINT_CSS + '">' + headerHtml('Alphabetical Guest List · Find Your Table')
        + '<div style="column-count:2;column-gap:26px;font-family:Arial,sans-serif;font-size:12px">'
        + list.slice(i, i + perPage).map(p => { const s = seatOf(p.id); return '<div style="display:flex;justify-content:space-between;border-bottom:1px dotted #E8B4BE;padding:4px 2px;break-inside:avoid"><span>' + esc(p.name) + '</span><b style="color:#A61E4D">' + (s ? esc(s.table.name) + ' · Seat ' + (s.seat + 1) : 'TBA') + '</b></div>'; }).join('')
        + '</div></div>';
    }
  } else if (kind === 'escort' || kind === 'place') {
    setPageStyle('@page{size:letter portrait;margin:0}');
    const list = S.people.filter(p => p.rsvp !== 'declined').slice().sort((a, b) => {
      const sa = seatOf(a.id), sb = seatOf(b.id);
      return ((sa ? S.tables.indexOf(sa.table) : 999) - (sb ? S.tables.indexOf(sb.table) : 999)) || a.name.localeCompare(b.name);
    });
    for (let i = 0; i < Math.max(1, list.length); i += 8) {
      const cards = list.slice(i, i + 8);
      html += '<div class="pp" style="width:8.2in;height:10.9in;padding:0.2in;">'
        + '<div style="display:grid;grid-template-columns:1fr 1fr;grid-template-rows:repeat(4,1fr);height:10.5in">'
        + Array.from({ length: 8 }).map((_, k) => {
          const p = cards[k];
          if (!p) return '<div style="border:1px dashed #F1D9D4"></div>';
          const s = seatOf(p.id);
          const face = '<div style="text-align:center">'
            + '<div style="font-size:10px;letter-spacing:.2em;text-transform:uppercase;color:#D6336C;font-family:Arial,sans-serif">' + esc(coupleTitle()) + '</div>'
            + '<div style="font-family:Georgia,serif;font-size:24px;color:#2B1B22;margin:6px 0">' + esc(p.name) + '</div>'
            + '<div style="font-family:Arial,sans-serif;font-size:13px;color:#A61E4D;font-weight:700">' + (s ? esc(s.table.name) : 'Table TBA') + (kind === 'place' && p.meal ? ' · ' + esc(p.meal) : '') + '</div></div>';
          return '<div style="border:1px dashed #E8B4BE;display:grid;grid-template-rows:1fr 1fr;position:relative">'
            + '<div style="display:grid;place-items:center;transform:rotate(180deg);border-bottom:1px dashed #F1D9D4">' + face + '</div>'
            + '<div style="display:grid;place-items:center">' + face + '</div></div>';
        }).join('')
        + '</div></div>';
    }
  } else if (kind === 'tables') {
    setPageStyle('@page{size:letter portrait;margin:0}');
    const tables = S.tables.slice();
    for (let i = 0; i < Math.max(1, tables.length); i += 6) {
      html += '<div class="pp" style="' + pageP + PRINT_CSS + '">' + headerHtml('Table Cards') + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">' + tables.slice(i, i + 6).map(tableListHtml).join('') + '</div></div>';
    }
  } else if (kind === 'meals') {
    setPageStyle('@page{size:letter portrait;margin:0}');
    const st = stats();
    const diet = S.people.filter(p => p.dietary && p.rsvp !== 'declined');
    html += '<div class="pp" style="' + pageP + PRINT_CSS + '">' + headerHtml('Meal Count Sheet for the Caterer')
      + '<table style="width:100%;border-collapse:collapse;font-family:Arial,sans-serif;font-size:13px"><tr style="background:#A61E4D;color:#fff"><th style="text-align:left;padding:6px">Meal</th><th style="padding:6px">Attending Guests</th></tr>'
      + Object.entries(st.mealCounts).map(([m, n]) => '<tr><td style="padding:6px;border-bottom:1px solid #F1D9D4">' + esc(m) + '</td><td style="padding:6px;text-align:center;border-bottom:1px solid #F1D9D4">' + n + '</td></tr>').join('')
      + '<tr><td style="padding:6px;border-bottom:1px solid #F1D9D4">No meal chosen</td><td style="padding:6px;text-align:center;border-bottom:1px solid #F1D9D4">' + st.noMeal + '</td></tr>'
      + '<tr style="font-weight:700"><td style="padding:6px">Total attending</td><td style="padding:6px;text-align:center">' + st.attending + '</td></tr></table>'
      + '<h3 style="margin:18px 0 8px;color:#A61E4D">Meals by Table</h3><table style="width:100%;border-collapse:collapse;font-family:Arial,sans-serif;font-size:12px"><tr style="background:#FFE3DD"><th style="text-align:left;padding:5px">Table</th>' + S.settings.meals.map(m => '<th style="padding:5px">' + esc(m) + '</th>').join('') + '<th style="padding:5px">Guests</th></tr>'
      + S.tables.map(t => { const gs = t.assign.filter(Boolean).map(person); return '<tr><td style="padding:5px;border-bottom:1px solid #F1D9D4">' + esc(t.name) + '</td>' + S.settings.meals.map(m => '<td style="text-align:center;padding:5px;border-bottom:1px solid #F1D9D4">' + gs.filter(p => p.meal === m).length + '</td>').join('') + '<td style="text-align:center;padding:5px;border-bottom:1px solid #F1D9D4">' + gs.length + '</td></tr>'; }).join('') + '</table>'
      + '<h3 style="margin:18px 0 8px;color:#A61E4D">Dietary Notes</h3><div style="font-family:Arial,sans-serif;font-size:12px">' + (diet.map(p => { const s = seatOf(p.id); return esc(p.name) + ' — ' + esc(p.dietary) + (s ? ' (' + esc(s.table.name) + ')' : ''); }).join('<br>') || 'None recorded') + '</div></div>';
  }
  area.innerHTML = html;
  return area.children.length;
}
function printDoc(kind){
  const n = buildPrint(kind);
  window.__lastPrint = { kind, pages: n };
  setTimeout(() => window.print(), 80);
}

/* ---------------- Settings ---------------- */
function renderSettings(){
  const s = S.settings;
  $('#view-settings').innerHTML = '<div class="wrap"><div class="grid g2">'
    + '<div class="card"><h2>Couple &amp; Wedding Details</h2><div class="grid g2">'
    + '<label class="f">Partner 1<input type="text" id="setP1" value="' + esc(s.partner1) + '"></label>'
    + '<label class="f">Partner 2<input type="text" id="setP2" value="' + esc(s.partner2) + '"></label>'
    + '<label class="f">Wedding date<input type="date" id="setDate" value="' + esc(s.date) + '"></label>'
    + '<label class="f">Venue<input type="text" id="setVenue" value="' + esc(s.venue) + '"></label></div>'
    + '<p style="font-size:13px;color:var(--muted)">Names and date appear in the header and on every printed chart and card. Dates print in US format (MM/DD/YYYY).</p>'
    + '<label style="font-size:14px"><input type="checkbox" id="setDecl"' + (s.showDeclined ? ' checked' : '') + '> Show declined guests in the seating side list</label></div>'
    + '<div class="card"><h2>Meal Choices</h2><div id="mealList">' + s.meals.map((m, i) => '<div class="row" style="align-items:center;margin-bottom:6px"><span class="dot" style="background:' + mealColor(m) + '"></span><input type="text" data-mealname="' + i + '" value="' + esc(m) + '" style="flex:1"><button class="btn sm danger" data-mealdel="' + i + '">Delete</button></div>').join('') + '</div>'
    + '<div class="row"><input type="text" id="newMeal" placeholder="New meal choice" style="flex:1"><button class="btn soft" id="addMeal">+ Add meal</button></div></div>'
    + '<div class="card"><h2>Backup &amp; Save</h2><p style="color:var(--muted);margin-top:0">Your plan saves automatically in this browser on this device. Export a backup to keep it safe or move it to another device.</p>'
    + '<div class="row"><button class="btn primary" id="expJson">Export Backup (JSON)</button><button class="btn" id="impJson">Import Backup</button><input type="file" id="impJsonFile" accept=".json,application/json" class="hidden"><button class="btn" id="expCsv2">Export Guest List (CSV)</button></div></div>'
    + '<div class="card"><h2>Sample Data &amp; Reset</h2><p style="color:var(--muted);margin-top:0">' + (S.demo ? 'You are viewing the sample wedding (Olivia &amp; Noah). ' : '') + 'Load the sample wedding to explore, or start fresh with an empty plan.</p>'
    + '<div class="row"><button class="btn soft" id="loadDemo">Load Sample Wedding</button><button class="btn danger" id="startFresh">Start Fresh (Empty Plan)</button><button class="btn danger" id="clearAllSeats">Clear All Seats</button></div></div>'
    + '</div><p style="text-align:center;color:var(--muted);font-size:12px;margin-top:20px">Wedding Seating Chart App · JoyfulLaneCo · Works on phone, tablet &amp; laptop · Created with the help of AI.</p></div>';
  const bind = (id, fn) => { const el = $(id); el.onchange = () => { snapshot(); fn(el); S.demo = false; commit(); }; };
  bind('#setP1', el => s.partner1 = el.value);
  bind('#setP2', el => s.partner2 = el.value);
  bind('#setDate', el => s.date = el.value);
  bind('#setVenue', el => s.venue = el.value);
  $('#setDecl').onchange = e => { s.showDeclined = e.target.checked; save(); };
  $$('[data-mealname]').forEach(i => i.onchange = () => {
    const idx = +i.dataset.mealname; const old = s.meals[idx]; const nv = i.value.trim(); if (!nv) return;
    snapshot(); s.meals[idx] = nv; S.people.forEach(p => { if (p.meal === old) p.meal = nv; }); commit();
  });
  $$('[data-mealdel]').forEach(b => b.onclick = () => { const idx = +b.dataset.mealdel; const old = s.meals[idx]; snapshot(); s.meals.splice(idx, 1); S.people.forEach(p => { if (p.meal === old) p.meal = ''; }); commit(); });
  $('#addMeal').onclick = () => { const v = $('#newMeal').value.trim(); if (!v) return; snapshot(); s.meals.push(v); commit(); };
  $('#expJson').onclick = () => { download('wedding_seating_backup.json', JSON.stringify(S, null, 2), 'application/json'); toast('Backup exported'); };
  $('#expCsv2').onclick = exportGuestsCsv;
  $('#impJson').onclick = () => $('#impJsonFile').click();
  $('#impJsonFile').onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    const rd = new FileReader();
    rd.onload = () => { try { const d = JSON.parse(String(rd.result)); if (!d.people || !d.tables) throw new Error('bad'); snapshot(); S = d; commit(); toast('Backup restored'); } catch (err) { alert('That file is not a valid backup.'); } };
    rd.readAsText(f);
  };
  $('#loadDemo').onclick = () => { if (!confirm('Load the sample wedding? Your current plan will be replaced (Undo can restore it).')) return; snapshot(); S = sampleState(); commit(); fitStage(); toast('Sample wedding loaded'); };
  $('#startFresh').onclick = () => { if (!confirm('Start fresh with an empty plan? Export a backup first if you want to keep this plan.')) return; snapshot(); const keep = { partner1: s.partner1, partner2: s.partner2, date: s.date }; S = blankState(); Object.assign(S.settings, keep); commit(); toast('Started fresh'); };
  $('#clearAllSeats').onclick = () => { if (!confirm('Remove every guest from their seats?')) return; snapshot(); S.tables.forEach(t => t.assign = t.assign.map(() => null)); commit(); };
}

/* ---------------- Init ---------------- */
function init(){
  $$('.tab, .bottomnav button').forEach(b => b.onclick = () => setView(b.dataset.view));
  $('#btnUndo').onclick = undo;
  $('#btnRedo').onclick = redo;
  window.addEventListener('keydown', e => {
    const tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) { e.preventDefault(); undo(); }
    if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'y' || (e.key.toLowerCase() === 'z' && e.shiftKey))) { e.preventDefault(); redo(); }
    if ((e.key === 'Delete' || e.key === 'Backspace') && selected && view === 'seating') {
      const obj = selected.kind === 'table' ? S.tables.find(t => t.id === selected.id) : S.elements.find(x => x.id === selected.id);
      if (obj) selAction(obj, 'del');
    }
    if (e.key === 'Escape') { closeModal(); pickedGuest = null; }
  });
  $('#zoomIn').onclick = () => zoomAt(1.2);
  $('#zoomOut').onclick = () => zoomAt(0.83);
  $('#zoomFit').onclick = fitStage;
  $('#openSide').onclick = () => $('#side').classList.add('open');
  $('#closeSide').onclick = () => $('#side').classList.remove('open');
  $('#sideSearch').oninput = e => { sideQuery = e.target.value; renderSide(); };
  $$('[data-sidefilter]').forEach(b => b.onclick = () => { sideFilter = b.dataset.sidefilter; renderSide(); });
  initStageEvents();
  window.addEventListener('resize', () => { if (view === 'seating') fitStage(); });
  setView('dashboard');
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
}
document.addEventListener('DOMContentLoaded', init);
})();
