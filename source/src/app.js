/* ============================================================
   CHIBI DRESS-UP — APP
   ============================================================ */
const PALETTE = ['#FF6FB5', '#FF4F9A', '#FF5A5F', '#FF9F43', '#FFD93D', '#7BD66A', '#5DE2B0', '#5BC0F8', '#4D7CFE', '#A66CFF', '#CDB4FF', '#FFFFFF', '#C98E5A', '#3B3346'];
const HAIR_COLORS = ['#A66CFF', '#FF6FB5', '#FFD36E', '#F2A65A', '#8B5A3C', '#4A3328', '#2E2A36', '#D9534F', '#5BA8FF', '#5DE2B0', '#E8E6F0', '#FF9ECF'];
const SKINS = ['#FFE6D6', '#F9D2B9', '#EDB98F', '#D49A6A', '#A8693F', '#6E4127'];
const EYES = ['#7B5BFF', '#4DA3FF', '#2BB673', '#8B5A3C', '#3B3346', '#FF5FA2', '#F2A900', '#E0475B'];
const NAME = 'Luna';
const SPARK = ['#ff6fb5', '#ffd84d', '#a66cff', '#5bc0f8', '#7bd66a', '#ff9f43'];

const TABS = [
  { id: 'me', color: '#FFC2D4' },
  { id: 'hair', color: '#D7C2FF' },
  { id: 'tops', color: '#A8DEFF', slot: 'top', pre: ['t-', 'j-'], icon: 't-star', removable: true, slots: ['top', 'jacket'] },
  { id: 'bottoms', color: '#FFE07A', slot: 'bottom', pre: ['b-'], icon: 'b-pleat', removable: true },
  { id: 'dresses', color: '#FFB3DA', slot: 'dress', pre: ['d-'], icon: 'd-gown', removable: true },
  { id: 'shoes', color: '#FFC59A', slot: 'shoes', pre: ['s-'], icon: 's-sneak', removable: true },
  { id: 'hats', color: '#C9BFFF', slot: 'hat', pre: ['h-'], icon: 'h-crown', removable: true },
  { id: 'bling', color: '#FFA8C5', pre: ['g-', 'n-', 'w-', 'i-'], icon: 'i-wand', removable: true, slots: ['glasses', 'neck', 'back', 'hand'] },
  { id: 'pets', color: '#BDEBB4', slot: 'pet', pre: ['p-'], icon: 'p-kitty', removable: true },
  { id: 'places', color: '#9ED8F5' },
];
const ANCHOR = { hair: [200, 130], skin: [200, 190], eye: [200, 208], top: [200, 330], bottom: [200, 390], dress: [200, 400], jacket: [200, 330], shoes: [200, 535], hat: [200, 80], glasses: [200, 208], neck: [200, 305], back: [200, 330], hand: [272, 350], pet: [330, 510] };
const REMOVABLE = new Set(['top', 'bottom', 'dress', 'jacket', 'shoes', 'hat', 'glasses', 'neck', 'back', 'hand', 'pet']);

/* ---------- item registry ---------- */
const ITEMS = [];
SKINS.forEach((v, i) => ITEMS.push({ id: 'skin-' + i, tab: 'me', slot: 'skin', value: v }));
EYES.forEach((v, i) => ITEMS.push({ id: 'eye-' + i, tab: 'me', slot: 'eye', value: v }));
Object.keys(HAIR).forEach(st => ITEMS.push({ id: 'hair-' + st, tab: 'hair', slot: 'hair', style: st }));
for (const [id, art] of Object.entries(ART)) {
  const tab = TABS.find(t => t.pre && t.pre.some(p => id.startsWith(p)));
  ITEMS.push({ id, tab: tab.id, slot: art.slot || tab.slot, art });
}
Object.keys(SCENES).forEach(s => ITEMS.push({ id: 'bg-' + s, tab: 'places', slot: 'bg', scene: s }));
const byId = Object.fromEntries(ITEMS.map(i => [i.id, i]));

/* ---------- state ---------- */
const DEFAULT = {
  skin: 'skin-1', eye: 'eye-0', hair: 'hair-braid', hairColor: '#A66CFF',
  top: 't-star', bottom: 'b-pleat', dress: null, jacket: null, shoes: 's-sneak', hat: null,
  glasses: null, neck: null, back: null, hand: null, pet: null, bg: 'bg-studio',
  colors: {}, active: {}, tab: 'tops', sound: true, salonTab: 'wash',
  mk: { shadow: { c: '#C9A8FF', a: 0 }, lips: { c: '#FF6FA5', a: 0 }, blush: { c: '#FF8FB1', a: 0 }, lashes: 0, glitter: 0, freckles: 0, whiskers: 0, stickers: [], streak: null },
};
let MODE = 'home';
const KEY = 'chibi-dressup-v1';
let state = load();
function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.skin) { const m = Object.assign(JSON.parse(JSON.stringify(DEFAULT)), s); m.mk = Object.assign(JSON.parse(JSON.stringify(DEFAULT.mk)), s.mk || {}); return m; } } catch (e) { }
  return JSON.parse(JSON.stringify(DEFAULT));
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { } }
const undoStack = [];
function pushUndo() { undoStack.push(JSON.stringify(state)); if (undoStack.length > 40) undoStack.shift(); }

const colorOf = it => (state.colors && state.colors[it.id]) || (it.art && it.art.color) || '#ff6fb5';
const isOn = it => state[it.slot] === it.id;
const pick = a => a[Math.floor(Math.random() * a.length)];
const $ = s => document.querySelector(s);
const mk = (tag, cls) => { const e = document.createElement(tag); if (cls) e.className = cls; return e; };

/* ---------- DOM ---------- */
const dollSvg = $('#doll'), bgSvg = $('#bg'), stage = $('#stage'), fx = $('#fx');
const dollRoot = $('#dollRoot'), petLayer = $('#L-pet');
const tabsEl = $('#tabs'), gridEl = $('#grid'), swEl = $('#swatches'), wardrobe = $('#wardrobe'), panel = $('#panel');
const L = {}; ['back', 'hairBack', 'body', 'undies', 'shoes', 'bottom', 'top', 'dress', 'jacket', 'neck', 'cape', 'head', 'hairFront', 'salon', 'glasses', 'hat', 'hand'].forEach(n => L[n] = $('#L-' + n));

/* ---------- rendering ---------- */
function setVars() {
  const r = document.documentElement.style;
  const skin = byId[state.skin].value, eyeC = byId[state.eye].value, hc = state.hairColor;
  r.setProperty('--skin', skin); r.setProperty('--skinD', sh(skin, -.16));
  r.setProperty('--hair', hc); r.setProperty('--hairD', sh(hc, lum(hc) < .25 ? .25 : -.28)); r.setProperty('--hairL', sh(hc, .5));
  r.setProperty('--eye', eyeC); r.setProperty('--eyeD', sh(eyeC, -.5)); r.setProperty('--eyeL', sh(eyeC, .55));
}
const drawItem = id => { if (!id) return ''; const it = byId[id]; return it.art.draw(cs(colorOf(it)), uid()); };
let curBg = null;
function renderDoll() {
  setVars();
  const style = byId[state.hair].style;
  L.back.innerHTML = drawItem(state.back);
  L.hairBack.innerHTML = hairBack(style, uid());
  L.shoes.innerHTML = drawItem(state.shoes);
  L.bottom.innerHTML = drawItem(state.bottom);
  L.top.innerHTML = drawItem(state.top);
  L.dress.innerHTML = drawItem(state.dress);
  L.jacket.innerHTML = drawItem(state.jacket);
  L.neck.innerHTML = drawItem(state.neck);
  L.hairFront.innerHTML = hairFront(style, uid(), state.mk && state.mk.streak);
  L.head.innerHTML = drawHead(state.mk);
  L.glasses.innerHTML = drawItem(state.glasses);
  L.hat.innerHTML = drawItem(state.hat);
  L.hand.innerHTML = drawItem(state.hand);
  petLayer.innerHTML = drawItem(state.pet);
  const bgKey = MODE === 'salon' ? 'salonroom' : byId[state.bg].scene;
  if (curBg !== bgKey) { curBg = bgKey; bgSvg.innerHTML = SCENES[bgKey](uid()); }
}
function faceThumb(v) {
  return `<circle cx="50" cy="50" r="40" fill="${v}" ${ST}/>` + E(30, 60, 8, 4.5, '#ff8fb1', 0, 'opacity=".55"') + E(70, 60, 8, 4.5, '#ff8fb1', 0, 'opacity=".55"')
    + Ln('M27 48 Q35 38 43 48', OL, 4) + Ln('M57 48 Q65 38 73 48', OL, 4) + Ln('M42 64 Q50 72 58 64', '#9b3b55', 3.5);
}
function thumbArt(it) {
  switch (it.slot) {
    case 'hair': return hairBack(it.style, uid()) + drawHead() + hairFront(it.style, uid());
    case 'skin': return faceThumb(it.value);
    case 'eye': return eye(50, 50, 1, it.value, sh(it.value, -.5), sh(it.value, .55));
    case 'bg': return SCENES[it.scene](uid());
    default: return it.art.draw(cs(colorOf(it)), uid());
  }
}
const vbCache = {};
function fit(svg, key) {
  if (vbCache[key]) { svg.setAttribute('viewBox', vbCache[key]); return; }
  const g = svg.querySelector('g.fit'); let b;
  try { b = g.getBBox(); } catch (e) { return; }
  if (!b || !b.width) return;
  const pad = Math.max(b.width, b.height) * .07 + 4;
  const vb = `${(b.x - pad).toFixed(1)} ${(b.y - pad).toFixed(1)} ${(b.width + 2 * pad).toFixed(1)} ${(b.height + 2 * pad).toFixed(1)}`;
  vbCache[key] = vb; svg.setAttribute('viewBox', vb);
}

function renderTabs() {
  tabsEl.innerHTML = '';
  for (const t of TABS) {
    const b = mk('button', 'tab' + (state.tab === t.id ? ' on' : '') + (t.id === 'places' ? ' scene' : ''));
    b.style.setProperty('--tc', t.color);
    b.setAttribute('aria-label', t.id);
    let art, key = 'tab-' + t.id, scene = false;
    if (t.id === 'me') { art = faceThumb(byId[state.skin].value); }
    else if (t.id === 'hair') { const st = byId[state.hair].style; art = thumbArt(byId[state.hair]); key += st; }
    else if (t.id === 'places') { art = SCENES.park(uid()); scene = true; }
    else { const it = byId[t.icon]; art = it.art.draw(cs(it.art.color), uid()); }
    b.innerHTML = scene
      ? `<svg viewBox="160 60 480 480" preserveAspectRatio="xMidYMid slice">${art}</svg>`
      : `<svg><g class="fit">${art}</g></svg>`;
    b.addEventListener('click', () => switchTab(t.id));
    tabsEl.append(b);
    if (!scene) fit(b.firstChild, key);
  }
}
function curTab() { return TABS.find(t => t.id === state.tab); }
function renderGrid() {
  const tab = curTab();
  wardrobe.style.setProperty('--tc', tab.color);
  panel.style.setProperty('--pc', sh(tab.color, .82));
  gridEl.innerHTML = '';
  if (tab.removable) {
    const b = mk('button', 'item off');
    b.setAttribute('aria-label', 'take off');
    b.innerHTML = `<svg viewBox="0 0 120 100">${ICONS.hanger}</svg>`;
    b.addEventListener('click', () => takeOff(tab, b));
    gridEl.append(b);
  }
  const list = ITEMS.filter(i => i.tab === tab.id);
  if (tab.slots) list.sort((a, b) => tab.slots.indexOf(a.slot) - tab.slots.indexOf(b.slot));
  for (const it of list) {
    const b = mk('button', 'item' + (it.slot === 'bg' ? ' scene' : '') + (isOn(it) ? ' on' : ''));
    b.dataset.id = it.id;
    b.innerHTML = it.slot === 'bg'
      ? `<svg viewBox="140 40 520 520" preserveAspectRatio="xMidYMid slice">${thumbArt(it)}</svg>`
      : `<svg><g class="fit">${thumbArt(it)}</g></svg>`;
    b.addEventListener('click', () => tapItem(it, b));
    gridEl.append(b);
    if (it.slot !== 'bg') fit(b.firstChild, it.id);
  }
  renderSwatches();
}
function refreshGrid(recolor) {
  gridEl.querySelectorAll('.item[data-id]').forEach(b => {
    const it = byId[b.dataset.id];
    b.classList.toggle('on', isOn(it));
    if (recolor && it.art) b.querySelector('g.fit').innerHTML = thumbArt(it);
  });
}
function activeWorn(tabId) {
  const a = state.active[tabId];
  if (a && byId[a] && isOn(byId[a])) return a;
  const w = ITEMS.find(i => i.tab === tabId && i.art && isOn(i));
  return w ? w.id : null;
}
function renderSwatches() {
  swEl.innerHTML = '';
  let list, cur, setC, slot;
  if (state.tab === 'hair') { list = HAIR_COLORS; cur = state.hairColor; setC = c => state.hairColor = c; slot = 'hair'; }
  else if (state.tab !== 'me' && state.tab !== 'places') {
    const id = activeWorn(state.tab); if (!id) return;
    list = PALETTE; cur = colorOf(byId[id]); setC = c => state.colors[id] = c; slot = byId[id].slot;
  } else return;
  for (const c of list) {
    const b = mk('button', 'sw' + (c.toLowerCase() === String(cur).toLowerCase() ? ' on' : ''));
    b.style.background = c;
    b.addEventListener('click', () => {
      pushUndo(); setC(c); renderDoll(); renderSwatches(); refreshGrid(true);
      if (state.tab === 'hair') renderTabs();
      save(); sfx.swatch(); burstAt(ANCHOR[slot], 8); boing();
    });
    swEl.append(b);
  }
}
function renderAll() { renderDoll(); if (MODE === 'house') House.render(); else if (MODE === 'salon' && typeof salonRender === 'function') salonRender(); else { renderTabs(); renderGrid(); } }

/* ---------- interactions ---------- */
let lastTap = { id: null, t: 0 };
function tapItem(it, el) {
  const now = performance.now();
  if (lastTap.id === it.id && now - lastTap.t < 450) return; // guard toddler double-taps
  lastTap = { id: it.id, t: now };
  pushUndo();
  const slot = it.slot; let removed = false;
  if (REMOVABLE.has(slot) && state[slot] === it.id) { state[slot] = null; removed = true; }
  else {
    state[slot] = it.id;
    if (slot === 'dress') { state.top = null; state.bottom = null; }
    if (slot === 'top' || slot === 'bottom') state.dress = null;
  }
  state.active[it.tab] = it.id;
  renderDoll(); refreshGrid(false); renderSwatches();
  if (slot === 'skin' || slot === 'hair') renderTabs();
  save();
  el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
  if (removed) { sfx.off(); return; }
  if (slot === 'bg') { sfx.whoosh(); for (let i = 0; i < 4; i++) setTimeout(() => burstAt([60 + Math.random() * 280, 120 + Math.random() * 360], 8), i * 90); return; }
  if (slot === 'pet') { petSound(it.id); petLayer.classList.remove('petboing'); void petLayer.getBBox(); petLayer.classList.add('petboing'); }
  else sfx.pop();
  burstAt(ANCHOR[slot] || [200, 300]); boing(); maybeSay();
}
function takeOff(tab, el) {
  const slots = tab.slots || [tab.slot];
  if (!slots.some(s => state[s])) { el.classList.remove('wiggle'); void el.offsetWidth; el.classList.add('wiggle'); return; }
  pushUndo(); slots.forEach(s => state[s] = null);
  renderDoll(); refreshGrid(false); renderSwatches(); save(); sfx.off(); boing();
}
function switchTab(id) {
  if (state.tab === id) return;
  state.tab = id; save(); sfx.tab();
  tabsEl.querySelectorAll('.tab').forEach((b, i) => b.classList.toggle('on', TABS[i].id === id));
  renderGrid(); gridEl.scrollTop = 0;
}
function undo(btn) {
  const s = undoStack.pop();
  if (!s) { btn.classList.remove('wiggle'); void btn.offsetWidth; btn.classList.add('wiggle'); return; }
  const keepTab = state.tab; state = JSON.parse(s); state.tab = keepTab;
  renderAll(); save(); sfx.undo(); boing();
}
function surprise(btn) {
  pushUndo();
  const of = s => ITEMS.filter(i => i.slot === s), rid = s => pick(of(s)).id, maybe = (p, s) => Math.random() < p ? rid(s) : null;
  state.hair = rid('hair'); state.hairColor = pick(HAIR_COLORS);
  if (Math.random() < .4) { state.dress = rid('dress'); state.top = state.bottom = null; }
  else { state.dress = null; state.top = rid('top'); state.bottom = rid('bottom'); }
  state.jacket = maybe(.3, 'jacket'); state.shoes = rid('shoes'); state.hat = maybe(.55, 'hat');
  state.glasses = maybe(.22, 'glasses'); state.neck = maybe(.3, 'neck'); state.back = maybe(.25, 'back');
  state.hand = maybe(.4, 'hand'); state.pet = maybe(.5, 'pet'); state.bg = rid('bg');
  for (const s of ['top', 'bottom', 'dress', 'jacket', 'shoes', 'hat', 'glasses', 'neck', 'back', 'hand', 'pet']) if (state[s] && Math.random() < .5) state.colors[state[s]] = pick(PALETTE);
  renderAll(); save();
  btn.classList.remove('spin'); void btn.offsetWidth; btn.classList.add('spin');
  sfx.dice(); jump();
  [[200, 120], [200, 330], [200, 520], [120, 250], [280, 250]].forEach((p, i) => setTimeout(() => burstAt(p, 9), 250 + i * 70));
  if (Math.random() < .6) setTimeout(() => say(pick(['Surprise!', `Surprise, ${NAME}!`]), true), 350);
}

function trashReset(btn) {
  pushUndo();
  Object.assign(state, { top: 't-basic', bottom: 'b-basic', dress: null, jacket: null, shoes: null, hat: null, glasses: null, neck: null, back: null, hand: null, pet: null });
  delete state.colors['t-basic']; delete state.colors['b-basic'];
  state.active.tops = 't-basic'; state.active.bottoms = 'b-basic';
  renderAll(); save();
  btn.classList.remove('wiggle'); void btn.offsetWidth; btn.classList.add('wiggle');
  tone(500, .25, { to: 120, vol: .16 }); tone(900, .1, { type: 'triangle', when: .2, to: 1400, vol: .08 });
  [[200, 330], [200, 420], [200, 520], [150, 360], [250, 360]].forEach((p, i) => setTimeout(() => burstAt(p, 7), i * 50));
  boing();
  if (Math.random() < .5) say(pick(['All clean!', 'Fresh and new!', 'Ready for a new outfit!']), true);
}

/* ---------- doll life ---------- */
function retrigger(el, cls) { el.classList.remove(cls); void el.getBBox(); el.classList.add(cls); }
function boing() { if (!document.body.classList.contains('show')) retrigger(dollRoot, 'boing'); }
function jump() { retrigger(dollRoot, 'jump'); }
dollRoot.addEventListener('animationend', e => { if (e.animationName !== 'dance') dollRoot.classList.remove('boing', 'jump'); });
petLayer.addEventListener('animationend', () => petLayer.classList.remove('petboing'));
let happyT = null;
function happy(ms) { dollSvg.classList.add('happy'); clearTimeout(happyT); happyT = setTimeout(() => { if (!document.body.classList.contains('show')) dollSvg.classList.remove('happy'); }, ms); }
(function blinkLoop() {
  setTimeout(() => {
    if (!dollSvg.classList.contains('happy')) { dollSvg.classList.add('blink'); setTimeout(() => dollSvg.classList.remove('blink'), 150); }
    blinkLoop();
  }, 2200 + Math.random() * 3200);
})();
dollRoot.addEventListener('pointerdown', e => {
  if (document.body.classList.contains('show')) return;
  if (MODE === 'salon' && typeof salonTool !== 'undefined' && salonTool.tool) return;
  happy(1300); jump(); sfx.giggle();
  const r = stage.getBoundingClientRect();
  heartsAt(e.clientX - r.left, e.clientY - r.top);
  if (Math.random() < .5) say(pick(['Hee hee!', 'That tickles!', `Hi ${NAME}!`, `Hee hee, ${NAME}!`]), false);
});
petLayer.addEventListener('pointerdown', () => {
  if (document.body.classList.contains('show') || !state.pet) return;
  petSound(state.pet); retrigger(petLayer, 'petboing'); burstAt(ANCHOR.pet, 8);
});

/* ---------- FX ---------- */
function dollToStage(x, y) {
  const pt = dollSvg.createSVGPoint(); pt.x = x; pt.y = y;
  const q = pt.matrixTransform(dollSvg.getScreenCTM()); const r = stage.getBoundingClientRect();
  return { x: q.x - r.left, y: q.y - r.top };
}
function sparkEl(x, y, shape, col, dist) {
  const s = mk('div', 'spark'); const a = Math.random() * Math.PI * 2, d = dist * (.6 + Math.random() * .7);
  s.style.left = x + 'px'; s.style.top = y + 'px';
  s.style.setProperty('--dx', (Math.cos(a) * d).toFixed(0) + 'px'); s.style.setProperty('--dy', (Math.sin(a) * d).toFixed(0) + 'px');
  s.style.animationDelay = (Math.random() * .08).toFixed(2) + 's';
  s.innerHTML = shape === 'heart'
    ? `<svg viewBox="0 0 28 28"><path d="${heart(14, 15, 9)}" fill="${col}" stroke="#fff" stroke-width="2"/></svg>`
    : `<svg viewBox="0 0 28 28"><path d="${star(14, 14, 13, 5.5)}" fill="${col}" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>`;
  fx.append(s); setTimeout(() => s.remove(), 1100);
}
function burstAt(p, n = 12) { if (!p) return; const q = dollToStage(p[0], p[1]); for (let i = 0; i < n; i++) sparkEl(q.x, q.y, Math.random() < .75 ? 'star' : 'heart', pick(SPARK), 110); }
function heartsAt(x, y) { for (let i = 0; i < 7; i++) sparkEl(x, y, 'heart', pick(['#ff6fb5', '#ff4f9a', '#ff9ecf']), 90); }
function confetti(on) {
  fx.querySelectorAll('.confetti').forEach(c => c.remove());
  if (!on) return;
  for (let i = 0; i < 70; i++) {
    const c = mk('div', 'confetti');
    c.style.left = (Math.random() * 100).toFixed(1) + '%';
    c.style.background = pick(SPARK.concat(['#fff', '#ffd6ec']));
    c.style.animationDuration = (2.6 + Math.random() * 2.6).toFixed(2) + 's';
    c.style.animationDelay = (-Math.random() * 5).toFixed(2) + 's';
    c.style.setProperty('--dx', (Math.random() * 140 - 70).toFixed(0) + 'px');
    if (Math.random() < .35) { c.style.borderRadius = '50%'; c.style.width = c.style.height = '14px'; }
    fx.append(c);
  }
}

/* ---------- show-off mode ---------- */
let showT0 = 0, showTimer = null;
function showOff() {
  if (document.body.classList.contains('show')) return;
  document.body.classList.add('show'); showT0 = Date.now();
  dollSvg.classList.add('happy'); dollRoot.classList.remove('boing', 'jump'); dollRoot.classList.add('dance');
  petLayer.classList.add('pethop'); confetti(true); music.start(); say(`Ta-da! ${NAME}, you're a star!`, true);
  showTimer = setTimeout(endShow, 18000);
}
function endShow() {
  if (!document.body.classList.contains('show')) return;
  clearTimeout(showTimer); document.body.classList.remove('show');
  dollRoot.classList.remove('dance'); petLayer.classList.remove('pethop'); dollSvg.classList.remove('happy');
  confetti(false); music.stop();
}
document.addEventListener('pointerdown', () => { if (document.body.classList.contains('show') && Date.now() - showT0 > 700) endShow(); });

/* ---------- sound ---------- */
let AC = null, MASTER = null;
function ac() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); MASTER = AC.createGain(); MASTER.gain.value = .9; MASTER.connect(AC.destination); } catch (e) { return null; } }
  if (AC.state === 'suspended') AC.resume();
  return AC;
}
function note(f, dur, type, vol, t, to) {
  const o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g); g.connect(MASTER); o.start(t); o.stop(t + dur + .03);
}
function tone(f, dur, o = {}) { if (!state.sound) return; const a = ac(); if (!a) return; note(f, dur, o.type || 'sine', o.vol || .18, a.currentTime + (o.when || 0), o.to); }
const sfx = {
  pop() { tone(440, .16, { to: 880, vol: .22 }); tone(1320, .12, { type: 'triangle', when: .07, vol: .08 }); tone(1760, .14, { type: 'triangle', when: .13, vol: .06 }); },
  off() { tone(660, .2, { to: 300, vol: .16 }); },
  tab() { tone(990, .07, { type: 'triangle', vol: .1 }); },
  swatch() { tone(700, .1, { to: 1050, vol: .14 }); tone(1400, .08, { type: 'triangle', when: .06, vol: .06 }); },
  whoosh() { tone(220, .4, { to: 1400, vol: .1 }); [784, 988, 1175, 1568].forEach((f, i) => tone(f, .18, { type: 'triangle', when: .2 + i * .07, vol: .07 })); },
  undo() { tone(700, .12, { to: 500, vol: .14 }); tone(520, .12, { when: .1, to: 400, vol: .12 }); },
  dice() { for (let i = 0; i < 6; i++) tone(260 + Math.random() * 500, .05, { type: 'square', when: i * .05, vol: .035 }); [523, 659, 784, 1047].forEach((f, i) => tone(f, .2, { type: 'triangle', when: .34 + i * .08, vol: .1 })); },
  giggle() { [0, .1, .2, .3].forEach((w, i) => tone(i % 2 ? 1150 : 950, .09, { when: w, to: i % 2 ? 980 : 1100, vol: .13 })); },
};
function petSound(id) {
  if (!state.sound) return; const a = ac(); if (!a) return; const t = a.currentTime;
  if (id === 'p-kitty') { const o = a.createOscillator(), g = a.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(620, t); o.frequency.linearRampToValueAtTime(980, t + .14); o.frequency.linearRampToValueAtTime(560, t + .45); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.16, t + .04); g.gain.exponentialRampToValueAtTime(.0001, t + .5); o.connect(g); g.connect(MASTER); o.start(t); o.stop(t + .55); }
  else if (id === 'p-puppy') { note(340, .12, 'square', .07, t, 170); note(360, .14, 'square', .07, t + .2, 160); }
  else if (id === 'p-bunny') { note(300, .18, 'sine', .18, t, 900); note(500, .14, 'sine', .12, t + .16, 1100); }
  else { [784, 988, 1175, 1568, 1976].forEach((f, i) => note(f, .22, 'triangle', .08, t + i * .07)); }
}
const music = {
  timer: null, step: 0, next: 0,
  mel: [523, 0, 659, 784, 880, 0, 784, 659, 698, 0, 659, 587, 659, 0, 523, 0, 523, 0, 659, 784, 880, 0, 1047, 880, 784, 0, 659, 587, 523, 0, 0, 0],
  bass: [131, 175, 147, 196],
  start() { if (!state.sound || !ac()) return; this.step = 0; this.next = AC.currentTime + .08; clearInterval(this.timer); this.timer = setInterval(() => this.tick(), 40); },
  stop() { clearInterval(this.timer); this.timer = null; },
  tick() {
    const spb = 60 / 138 / 2;
    while (this.next < AC.currentTime + .15) {
      const s = this.step, t = this.next, f = this.mel[s];
      if (f) note(f, .22, 'triangle', .09, t);
      if (s % 4 === 0) note(this.bass[(s / 8 | 0) % 4], .34, 'sine', .17, t);
      if (s % 2 === 1) note(5200, .025, 'square', .01, t);
      this.step = (s + 1) % 32; this.next += spb;
    }
  },
};
let lastSay = 0, voice = null;
function pickVoice() {
  if (voice || !('speechSynthesis' in window)) return voice;
  const vs = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang));
  voice = vs.find(v => /samantha|karen|moira|tessa|kate|serena/i.test(v.name)) || vs[0] || null;
  return voice;
}
function say(text, force) {
  if (!state.sound || !('speechSynthesis' in window)) return;
  const now = Date.now(); if (!force && now - lastSay < 5000) return; lastSay = now;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.pitch = 1.6; u.rate = 1; u.volume = .9; const v = pickVoice(); if (v) u.voice = v; speechSynthesis.speak(u); } catch (e) { }
}
function maybeSay() { if (Math.random() < .3) say(pick(['So pretty!', 'I love it!', 'Ooh, sparkly!', 'So cute!', 'Yay!', 'Fancy!', 'Beautiful!', 'Wow!', `Good choice, ${NAME}!`, `I love it, ${NAME}!`, `So pretty, ${NAME}!`])); }
let greeted = false;
function greet() { if (greeted) return; greeted = true; setTimeout(() => say(`Hi ${NAME}! Let's play dress up!`, true), 250); }

/* ---------- name logo ---------- */
const logo = $('#logo');
function paintLogo() {
  const cols = ['#ff4f9a', '#a66cff', '#4da3ff', '#ffb020', '#2bb673', '#ff6b6b'];
  const spans = [...NAME].map((ch, i) => `<tspan fill="${cols[i % cols.length]}">${ch.replace(/[<&>]/g, '')}</tspan>`).join('');
  const t = (y, extra) => `<text x="150" y="${y}" text-anchor="middle" font-family="ui-rounded, 'SF Pro Rounded', 'Arial Rounded MT Bold', Nunito, system-ui, sans-serif" font-size="64" font-weight="900" letter-spacing="2" ${extra}>`;
  logo.innerHTML = `<svg viewBox="0 0 300 84">
    ${t(66, 'fill="#c79ce6" stroke="#c79ce6" stroke-width="14" stroke-linejoin="round"')}${NAME}</text>
    ${t(60, 'stroke="#fff" stroke-width="12" stroke-linejoin="round" paint-order="stroke"')}${spans}</text>
    <path d="${star(34, 30, 17, 7.5)}" fill="#ffd84d" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>
    <path d="${star(268, 50, 13, 5.5)}" fill="#ff9ecf" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>
    <path d="${heart(258, 16, 8)}" fill="#a66cff" stroke="#fff" stroke-width="3"/>
  </svg>`;
}
paintLogo();
logo.addEventListener('click', e => {
  e.stopPropagation(); if (document.body.classList.contains('show')) return;
  const r = logo.getBoundingClientRect(), sr = stage.getBoundingClientRect();
  for (let i = 0; i < 12; i++) sparkEl(r.left - sr.left + r.width / 2, r.top - sr.top + r.height / 2, Math.random() < .7 ? 'star' : 'heart', pick(SPARK), 120);
  sfx.swatch(); say(pick([`${NAME}!`, `That's you, ${NAME}!`, `Hi ${NAME}!`]), true);
});

/* ---------- buttons ---------- */
const bUndo = $('#bUndo'), bDice = $('#bDice'), bShow = $('#bShow'), bSound = $('#bSound'), bTrash = $('#bTrash'), bHome = $('#bHome');
bUndo.innerHTML = ICONS.undo; bDice.innerHTML = ICONS.dice; bShow.innerHTML = ICONS.star; bTrash.innerHTML = ICONS.trash; bHome.innerHTML = ICONS.home;
bTrash.addEventListener('click', () => MODE === 'house' ? House.clearRoom(bTrash) : MODE === 'salon' ? salonTrash(bTrash) : trashReset(bTrash));
function paintSound() { bSound.innerHTML = state.sound ? ICONS.soundOn : ICONS.soundOff; bSound.style.background = state.sound ? '#8fd3ff' : '#c9c3d6'; }
bUndo.addEventListener('click', () => undo(bUndo));
bDice.addEventListener('click', () => MODE === 'house' ? House.surpriseRoom(bDice) : surprise(bDice));
bShow.addEventListener('click', e => { e.stopPropagation(); showOff(); });
bSound.addEventListener('click', () => { state.sound = !state.sound; if (!state.sound) { music.stop(); try { speechSynthesis.cancel(); } catch (e) { } } paintSound(); save(); tone(880, .1, { type: 'triangle', vol: .1 }); });

/* ---------- iPad niceties ---------- */
document.addEventListener('pointerdown', () => ac(), { once: true });
['gesturestart', 'gesturechange', 'dblclick'].forEach(ev => document.addEventListener(ev, e => e.preventDefault(), { passive: false }));
document.addEventListener('touchmove', e => { if (!e.target.closest('#grid, #tabs, #swatches')) e.preventDefault(); }, { passive: false });
document.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('visibilitychange', () => { if (document.hidden) { music.stop(); endShow(); } });
if ('speechSynthesis' in window) speechSynthesis.onvoiceschanged = () => { voice = null; pickVoice(); };

/* ---------- go ---------- */
L.body.innerHTML = drawBody();
L.undies.innerHTML = drawUndies();
paintSound();
renderAll();
try {
  const hot = window.claude && window.claude.hot;
  if (hot) {
    if (hot.snapshot) hot.snapshot(() => state);
    if (hot.ready) hot.ready(d => { if (d && d.skin) { state = Object.assign({}, DEFAULT, d); paintSound(); renderAll(); } });
  }
} catch (e) { }
