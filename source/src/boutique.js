/* ============================================================
   LUNA'S BOUTIQUE — landing screen, modes, and the Salon
   Loads after app.js; shares its state, doll, panel and sounds.
   ============================================================ */

/* ---------- tool icons (viewBox 0 0 100 100) ---------- */
const bub = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#eef8ff" stroke="#9fd3f5" stroke-width="2.5"/>`;
const drop = (x, y, c = '#5bc0f8') => F(`M${x} ${y - 8} Q${x + 6} ${y} ${x} ${y + 5} Q${x - 6} ${y} ${x} ${y - 8} Z`, c);
const TI = {
  shampoo: () => P('M33 36 H67 V86 Q67 93 60 93 H40 Q33 93 33 86 Z', '#ff9ecf') + P('M41 24 H59 V36 H41 Z', '#a66cff') + P('M44 12 H66 V24 H44 Z', '#a66cff') + C(50, 64, 11, '#fff', 0) + F(heart(50, 64, 6), '#ff4f9a') + bub(22, 30, 8) + bub(14, 50, 5) + bub(82, 22, 6),
  shower: () => Ln('M18 30 Q18 12 34 12 L52 12', '#b9b4c9', 8) + P('M44 14 H80 Q88 14 88 24 V32 H38 V24 Q38 14 44 14 Z', '#5bc0f8') + [[46, 46], [60, 52], [74, 46], [52, 64], [66, 70], [80, 62], [46, 82], [60, 90], [74, 84]].map(([x, y]) => drop(x, y)).join(''),
  dryer: () => P('M30 22 H72 Q90 22 90 40 Q90 58 72 58 H30 Z', '#ff6fb5') + P('M18 30 H30 V50 H18 Q12 50 12 44 V36 Q12 30 18 30 Z', '#c9b6ff') + P('M54 56 L68 56 L72 90 Q72 94 67 94 H60 Q56 94 56 90 Z', '#ff6fb5') + C(74, 40, 11, '#fff') + C(74, 40, 4.5, '#ff6fb5', 0) + Ln('M8 22 Q0 40 8 58', '#9fd3f5', 4) + Ln('M2 30 Q-4 40 2 50', '#9fd3f5', 3),
  scissors: () => P('M44 60 L70 10 L77 14 L53 64 Z', '#dfe2ee') + P('M56 60 L30 10 L23 14 L47 64 Z', '#dfe2ee') + `<circle cx="34" cy="76" r="13" fill="none" stroke="${OL}" stroke-width="10"/><circle cx="34" cy="76" r="13" fill="none" stroke="#ff6fb5" stroke-width="6"/><circle cx="66" cy="76" r="13" fill="none" stroke="${OL}" stroke-width="10"/><circle cx="66" cy="76" r="13" fill="none" stroke="#ff6fb5" stroke-width="6"/>` + C(50, 58, 4, '#ffd84d'),
  grow: () => P('M40 14 H60 V36 Q80 46 80 66 Q80 92 50 92 Q20 92 20 66 Q20 46 40 36 Z', '#d8fbe0') + F('M22 66 Q36 58 50 66 Q64 74 78 66 Q78 90 50 90 Q22 90 22 66 Z', '#5de2b0') + P('M38 6 H62 V16 H38 Z', '#c98e5a') + F(star(34, 52, 6, 2.5), '#fff') + F(star(62, 78, 5, 2), '#fff') + F(star(84, 24, 8, 3.4), '#ffd84d') + F(star(14, 30, 6, 2.6), '#ffd84d'),
  curl: () => `<rect x="40" y="56" width="20" height="38" rx="8" fill="#a66cff" ${ST}/>` + `<rect x="43" y="8" width="14" height="52" rx="7" fill="#dfe2ee" ${ST}/>` + Ln('M36 16 Q50 22 64 16 M36 30 Q50 36 64 30 M36 44 Q50 50 64 44', '#ff9ecf', 6),
  straight: () => P('M26 88 L60 10 L70 14 L38 92 Z', '#ff6fb5') + P('M44 92 L76 16 L86 20 L56 96 Z', '#ff6fb5') + P('M46 50 L60 18 L66 20 L52 52 Z', '#dfe2ee') + P('M62 54 L76 22 L82 24 L68 56 Z', '#dfe2ee'),
  dye: c => P('M32 32 H68 V88 Q68 94 62 94 H38 Q32 94 32 88 Z', c || '#ff6fb5') + P('M36 20 H64 V32 H36 Z', '#dfe2ee') + `<rect x="44" y="10" width="12" height="10" rx="3" fill="#fff" ${ST}/>` + C(26, 14, 4, c || '#ff6fb5', 0) + C(16, 22, 3, c || '#ff6fb5', 0) + C(20, 8, 2.5, c || '#ff6fb5', 0) + `<rect x="40" y="50" width="20" height="24" rx="6" fill="#fff" opacity=".85"/>`,
  streak: c => P('M32 32 H68 V88 Q68 94 62 94 H38 Q32 94 32 88 Z', '#fff') + clip('ti' + uid(), 'M32 32 H68 V88 Q68 94 62 94 H38 Q32 94 32 88 Z', RAINBOW.map((col, i) => `<rect x="${30 + i * 7}" y="30" width="7.2" height="70" fill="${c && c !== 'rainbow' && c !== 'none' ? (i % 2 ? '#fff' : c) : col}"/>`).join('')) + P('M32 32 H68 V88 Q68 94 62 94 H38 Q32 94 32 88 Z', 'none') + P('M36 20 H64 V32 H36 Z', '#dfe2ee') + `<rect x="44" y="10" width="12" height="10" rx="3" fill="#fff" ${ST}/>`,
  shadow: c => `<rect x="10" y="22" width="80" height="58" rx="14" fill="#3b3346" ${ST}/>` + C(32, 40, 11, c || '#c9a8ff', 0) + C(68, 40, 11, '#ff9ecf', 0) + C(32, 64, 9, '#5bc0f8', 0) + C(68, 64, 9, '#ffd84d', 0) + C(50, 52, 6, '#fff', 0),
  lips: c => `<rect x="34" y="56" width="32" height="38" rx="6" fill="#ffd84d" ${ST}/>` + `<rect x="38" y="36" width="24" height="22" rx="4" fill="#e9c34a" ${ST}/>` + P('M40 38 V16 Q40 6 52 6 Q60 8 60 18 V38 Z', c || '#ff4f9a') + Ln('M46 14 L46 30', '#fff', 3, 'opacity=".6"'),
  blush: c => C(66, 68, 24, c || '#ff8fb1') + C(60, 62, 7, '#fff', 0, 'opacity=".5"') + Ln('M14 92 L40 50', OL, 12) + Ln('M14 92 L40 50', '#c98e5a', 7) + P('M36 52 Q30 30 44 16 Q58 22 54 46 Z', '#fff3e0'),
  lashes: () => P('M10 56 Q50 18 90 56 Q50 86 10 56 Z', '#fff') + C(50, 56, 16, '#7b5bff', 0) + C(50, 58, 8, '#3b3346', 0) + C(45, 52, 4, '#fff', 0) + Ln('M10 56 Q50 18 90 56', OL, 5) + Ln('M24 40 L16 26 M38 32 L34 16 M52 30 L52 12 M66 32 L70 16 M80 40 L88 26', OL, 4.5),
  glitter: () => P('M30 34 H70 V88 Q70 94 64 94 H36 Q30 94 30 88 Z', '#c9b6ff') + P('M34 20 H66 V34 H34 Z', '#ffd84d') + [[42, 56], [58, 66], [46, 78], [60, 48]].map(([x, y], i) => F(star(x, y, 6, 2.6), i % 2 ? '#fff' : '#ffd84d')).join('') + F(star(20, 14, 8, 3.4), '#ffd84d') + F(star(82, 10, 6, 2.6), '#ff9ecf') + F(star(86, 30, 4, 1.7), '#fff'),
  sponge: () => `<rect x="14" y="36" width="72" height="50" rx="16" fill="#ffe066" ${ST}/>` + [[32, 54, 5], [56, 62, 6], [72, 50, 4], [40, 72, 4], [66, 76, 3.5]].map(([x, y, r]) => C(x, y, r, '#f2c440', 0)).join('') + bub(30, 22, 9) + bub(54, 16, 6) + bub(74, 24, 8),
  's-heart': c => P(heart(50, 52, 34), c || '#ff4f9a'),
  's-star': c => P(star(50, 54, 42, 19), c || '#ffd84d'),
  's-rainbow': () => RAINBOW.slice(0, 5).map((col, i) => Ln(`M${14 + i * 7} 74 A ${36 - i * 7} ${36 - i * 7} 0 0 1 ${86 - i * 7} 74`, col, 7)).join('') + C(18, 76, 9, '#fff') + C(82, 76, 9, '#fff'),
  's-flower': c => flower(50, 50, 18, c || '#ff9ecf', '#ffd84d'),
  's-butterfly': c => E(32, 36, 22, 18, c || '#a66cff') + E(68, 36, 22, 18, c || '#a66cff') + E(36, 68, 16, 13, c || '#a66cff') + E(64, 68, 16, 13, c || '#a66cff') + E(50, 52, 5, 26, OL, 0) + C(28, 34, 6, '#fff', 0, 'opacity=".7"') + C(72, 34, 6, '#fff', 0, 'opacity=".7"'),
  whiskers: () => C(50, 54, 40, '#f9d2b9') + E(50, 58, 8, 6, '#ff7f9f', 0) + Ln('M38 64 L8 56 M38 70 L6 72 M62 64 L92 56 M62 70 L94 72', OL, 3.5) + C(36, 44, 4, OL, 0) + C(64, 44, 4, OL, 0) + SYM(P('M16 30 L18 2 L40 20 Z', '#f9d2b9'), 50),
  freckles: () => C(50, 54, 40, '#f9d2b9') + C(36, 46, 4.5, OL, 0) + C(64, 46, 4.5, OL, 0) + Ln('M40 70 Q50 78 60 70', '#9b3b55', 3.5) + [[26, 58], [32, 64], [22, 66], [74, 58], [68, 64], [78, 66]].map(([x, y]) => C(x, y, 2.6, '#b0704a', 0)).join(''),
};
TI.eraser = TI.sponge;

/* ---------- salon setup ---------- */
const SHADOWS = ['#C9A8FF', '#A66CFF', '#FF9ECF', '#5BC0F8', '#7BD66A', '#FFD93D', '#FFB27A', '#C98E5A'];
const LIPCOLORS = ['#FF6FA5', '#FF4F9A', '#E8505B', '#FF9F43', '#C46BFF', '#FFB3C7', '#A0522D'];
const BLUSHES = ['#FF8FB1', '#FFB27A', '#FF6FA5', '#C9A8FF'];
const STICKC = ['#FF4F9A', '#FF9ECF', '#FFD93D', '#5BC0F8', '#A66CFF', '#7BD66A', '#FFFFFF'];
const STREAKS = ['rainbow', '#FF6FB5', '#5BC0F8', '#A66CFF', '#FFD93D', '#7BD66A', '#FFFFFF', 'none'];
const SALON_TABS = [
  { id: 'wash', color: '#9ED8F5', icon: 'shampoo', tools: ['shampoo', 'shower', 'dryer'] },
  { id: 'hair', color: '#D7C2FF', icon: 'scissors', tools: ['scissors', 'grow', 'curl', 'straight'], styles: true },
  { id: 'color', color: '#FFC59A', icon: 'streak', tools: ['dye', 'streak'] },
  { id: 'makeup', color: '#FFB3DA', icon: 'lips', tools: ['lips', 'shadow', 'blush', 'lashes', 'glitter', 'sponge'] },
  { id: 'face', color: '#BDEBB4', icon: 's-star', tools: ['s-heart', 's-star', 's-flower', 's-butterfly', 's-rainbow', 'whiskers', 'freckles', 'eraser'] },
];
const TARGETS = { hair: [200, 118, 112, 62], eyes: [200, 196, 74, 30], lips: [200, 251, 28, 17], cheeks: [200, 241, 86, 24], face: [200, 222, 82, 56] };
const TOOLS = {
  shampoo: { name: 'Shampoo', target: 'hair' }, shower: { name: 'Rinse', target: 'hair' }, dryer: { name: 'Hair dryer', target: 'hair' },
  scissors: { name: 'Snip snip', target: 'hair' }, grow: { name: 'Grow potion', target: 'hair' }, curl: { name: 'Curly', target: 'hair' }, straight: { name: 'Straight', target: 'hair' },
  dye: { name: 'Hair color', target: 'hair', colors: HAIR_COLORS }, streak: { name: 'Streaks', target: 'hair', colors: STREAKS },
  lips: { name: 'Lipstick', target: 'lips', colors: LIPCOLORS }, shadow: { name: 'Eyeshadow', target: 'eyes', colors: SHADOWS }, blush: { name: 'Blush', target: 'cheeks', colors: BLUSHES },
  lashes: { name: 'Eyelashes', target: 'eyes' }, glitter: { name: 'Glitter', target: 'face' }, sponge: { name: 'Wipe off', target: 'face' },
  's-heart': { name: 'Heart', target: 'face', colors: STICKC }, 's-star': { name: 'Star', target: 'face', colors: STICKC }, 's-flower': { name: 'Flower', target: 'face', colors: STICKC },
  's-butterfly': { name: 'Butterfly', target: 'face', colors: STICKC }, 's-rainbow': { name: 'Rainbow', target: 'face' },
  whiskers: { name: 'Kitty face', target: 'face' }, freckles: { name: 'Freckles', target: 'face' }, eraser: { name: 'Wipe off', target: 'face' },
};
const SHORTER = { pixie: 'pixie', bob: 'pixie', curly: 'bob', wavy: 'curly' };
const LONGER = { pixie: 'bob', bob: 'long', curly: 'wavy', long: 'long', wavy: 'wavy' };
const CURLIER = { long: 'wavy', bob: 'curly', pixie: 'curly', wavy: 'curly', curly: 'curly' };
const STRAIGHTER = { wavy: 'long', curly: 'bob' };
let salonTool = { tool: null }, toolColor = {}, bubbles = [], hintOn = false;

/* ---------- salon panel ---------- */
function salonRender() { salonRenderTabs(); salonRenderPanel(); }
function salonRenderTabs() {
  tabsEl.innerHTML = '';
  for (const t of SALON_TABS) {
    const b = mk('button', 'tab' + (state.salonTab === t.id ? ' on' : ''));
    b.style.setProperty('--tc', t.color); b.setAttribute('aria-label', t.id);
    b.innerHTML = `<svg viewBox="-4 -4 108 108">${TI[t.icon]()}</svg>`;
    b.addEventListener('click', () => salonSwitchTab(t.id));
    tabsEl.append(b);
  }
}
function salonTab() { return SALON_TABS.find(t => t.id === state.salonTab) || SALON_TABS[0]; }
function salonRenderPanel() {
  const tab = salonTab();
  wardrobe.style.setProperty('--tc', tab.color);
  panel.style.setProperty('--pc', sh(tab.color, .82));
  if (!tab.tools.includes(salonTool.tool)) selectTool(tab.tools[0], true);
  // colors for the selected tool
  swEl.innerHTML = '';
  const info = TOOLS[salonTool.tool];
  if (info && info.colors) for (const c of info.colors) {
    const b = mk('button', 'sw' + (c === salonTool.color ? ' on' : ''));
    b.style.background = c === 'rainbow' ? 'conic-gradient(#ff6b6b,#ffa94d,#ffe066,#69db7c,#4dabf7,#9775fa,#ff6b6b)' : c === 'none' ? 'linear-gradient(135deg,#fff 42%,#ff5a5f 42%,#ff5a5f 58%,#fff 58%)' : c;
    b.addEventListener('click', () => { salonTool.color = toolColor[salonTool.tool] = c; salonRenderPanel(); sfx.swatch(); showHint(); });
    swEl.append(b);
  }
  // tool buttons
  gridEl.innerHTML = '';
  for (const id of tab.tools) {
    const b = mk('button', 'item tool' + (salonTool.tool === id ? ' on' : ''));
    b.setAttribute('aria-label', TOOLS[id].name);
    b.innerHTML = `<svg viewBox="-6 -6 112 112">${TI[id](toolColor[id] || (TOOLS[id].colors && TOOLS[id].colors[0]))}</svg>`;
    b.addEventListener('click', () => { selectTool(id); salonRenderPanel(); b.classList.add('pop'); });
    gridEl.append(b);
  }
  if (tab.styles) {
    gridEl.append(mk('div', 'sep'));
    for (const it of ITEMS.filter(i => i.slot === 'hair')) {
      const b = mk('button', 'item' + (isOn(it) ? ' on' : ''));
      b.innerHTML = `<svg><g class="fit">${thumbArt(it)}</g></svg>`;
      b.addEventListener('click', () => { pushUndo(); state.hair = it.id; renderDoll(); save(); salonRenderPanel(); sfx.pop(); burstAt([200, 130], 10); happy(900); });
      gridEl.append(b); fit(b.firstChild, it.id);
    }
  }
}
function selectTool(id, quiet) {
  if (typeof endStroke === 'function') endStroke();
  salonTool.tool = id;
  const info = TOOLS[id];
  salonTool.color = info.colors ? (toolColor[id] || info.colors[0]) : null;
  if (!quiet) { sfx.tab(); say(info.name, false); }
  showHint();
}
function salonSwitchTab(id) {
  if (state.salonTab === id) return;
  state.salonTab = id; save(); sfx.tab();
  selectTool(salonTab().tools[0], true);
  salonRenderTabs(); salonRenderPanel(); gridEl.scrollTop = 0;
}

/* ---------- hint ring + ghost tool ---------- */
const hintEl = $('#hint'), ghostEl = $('#ghost'), cursorEl = $('#cursor');
function showHint() {
  if (MODE !== 'salon' || !salonTool.tool) return hideHint();
  const [x, y, rx, ry] = TARGETS[TOOLS[salonTool.tool].target];
  const a = dollToStage(x - rx, y - ry), b = dollToStage(x + rx, y + ry);
  Object.assign(hintEl.style, { left: a.x + 'px', top: a.y + 'px', width: (b.x - a.x) + 'px', height: (b.y - a.y) + 'px' });
  ghostEl.innerHTML = `<svg viewBox="-6 -6 112 112">${TI[salonTool.tool](salonTool.color)}</svg>`;
  Object.assign(ghostEl.style, { left: (b.x - 20) + 'px', top: (a.y - 30) + 'px' });
  hintEl.classList.add('on'); ghostEl.classList.add('on'); hintOn = true;
}
function hideHint() { hintEl.classList.remove('on'); ghostEl.classList.remove('on'); hintOn = false; }
addEventListener('resize', () => { if (hintOn) setTimeout(showHint, 60); });

/* ---------- particles ---------- */
function pt(x, y, html, dx, dy, dur, size = 22) {
  const d = mk('div', 'pt'); d.innerHTML = html;
  Object.assign(d.style, { left: x + 'px', top: y + 'px', width: size + 'px', height: size + 'px', animationDuration: dur + 's' });
  d.style.setProperty('--dx', dx + 'px'); d.style.setProperty('--dy', dy + 'px');
  fx.append(d); setTimeout(() => d.remove(), dur * 1000 + 80);
}
const rnd = (a, b) => a + Math.random() * (b - a);
const svgp = (inner, vb = '0 0 20 20') => `<svg viewBox="${vb}" width="100%" height="100%">${inner}</svg>`;
function fxDrops(x, y) { for (let i = 0; i < 4; i++) pt(x + rnd(-30, 30), y + rnd(-10, 10), svgp(drop(10, 10)), rnd(-8, 8), rnd(90, 150), .7); }
function fxWind(x, y) { for (let i = 0; i < 3; i++) pt(x + rnd(-10, 10), y + rnd(-25, 25), svgp(Ln('M2 10 Q10 4 18 10', '#9fd3f5', 3)), rnd(-120, -70), rnd(-20, 20), .5, 30); }
function fxMist(x, y, c) { for (let i = 0; i < 8; i++) pt(x + rnd(-14, 14), y + rnd(-14, 14), svgp(C(10, 10, rnd(4, 8).toFixed(1), c === 'rainbow' ? pick(RAINBOW) : c, 0, 'opacity=".75"')), rnd(-60, 60), rnd(-60, 60), .7, 16); }
function fxHair(x, y) { const c = getComputedStyle(document.documentElement).getPropertyValue('--hair').trim() || '#a66cff'; for (let i = 0; i < 5; i++) pt(x + rnd(-20, 20), y, svgp(Ln('M4 4 Q14 8 8 16', c, 3.5)), rnd(-40, 40), rnd(140, 220), .9, 20); }
function fxSparkle(x, y, c) { for (let i = 0; i < 6; i++) pt(x, y, svgp(`<path d="${star(10, 10, 9, 4)}" fill="${c || pick(SPARK)}" stroke="#fff" stroke-width="1.5"/>`), rnd(-70, 70), rnd(-70, 70), .7, 22); }

/* ---------- salon sounds ---------- */
let NOISE = null;
const LOOPS = new Set();
function stopLoops() { [...LOOPS].forEach(l => l.stop()); LOOPS.clear(); dollSvg.classList.remove('drying'); }
function noiseSrc() {
  const a = ac(); if (!a) return null;
  if (!NOISE) { NOISE = a.createBuffer(1, a.sampleRate, a.sampleRate); const d = NOISE.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = a.createBufferSource(); s.buffer = NOISE; s.loop = true; return s;
}
function noise(kind, dur) {
  if (!state.sound) return null; const a = ac(); if (!a) return null;
  const s = noiseSrc(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime;
  const cfg = { shower: ['bandpass', 2600, .09], dryer: ['lowpass', 1100, .12], spray: ['highpass', 3800, .1], sizzle: ['highpass', 5200, .07] }[kind];
  f.type = cfg[0]; f.frequency.value = cfg[1]; f.Q.value = .8;
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(cfg[2], t + .05);
  s.connect(f); f.connect(g); g.connect(MASTER); s.start(t);
  let hum = null;
  if (kind === 'dryer') { hum = a.createOscillator(); const hg = a.createGain(); hum.type = 'triangle'; hum.frequency.value = 150; hg.gain.value = .025; hum.connect(hg); hg.connect(MASTER); hum.start(t); }
  let done = false;
  const h = { stop() { if (done) return; done = true; LOOPS.delete(h); const n = a.currentTime; try { g.gain.cancelScheduledValues(n); g.gain.setTargetAtTime(.0001, n, .04); s.stop(n + .3); if (hum) hum.stop(n + .05); } catch (e) { } } };
  if (dur) setTimeout(() => h.stop(), dur * 1000); else LOOPS.add(h);
  return h;
}
const sfx2 = {
  snip() { tone(2600, .025, { type: 'square', vol: .05 }); tone(2000, .03, { type: 'square', when: .06, vol: .05 }); },
  squish() { tone(320, .12, { to: 180, vol: .12 }); tone(900, .05, { when: .08, to: 1500, vol: .06 }); },
  grow() { tone(300, .5, { to: 1200, vol: .12 }); [1047, 1319, 1568].forEach((f, i) => tone(f, .16, { type: 'triangle', when: .35 + i * .07, vol: .07 })); },
  curl() { tone(220, .32, { to: 660, vol: .13 }); tone(660, .2, { when: .25, to: 440, vol: .08 }); },
  done() { [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, .18, { type: 'triangle', when: i * .07, vol: .08 })); },
  sticker() { tone(700, .08, { to: 1200, vol: .14 }); },
};

/* ---------- applying tools ---------- */
const inEll = (p, cx, cy, rx, ry) => ((p.x - cx) / rx) ** 2 + ((p.y - cy) / ry) ** 2 <= 1;
const onHead = p => inEll(p, 200, 175, 140, 132) || (p.y > 200 && p.y < 470 && Math.abs(p.x - 200) < 140);
const onFace = p => inEll(p, 200, 210, 98, 86);
const MK = () => state.mk;
let stroke = null;
function clientToDoll(x, y) { const q = dollSvg.createSVGPoint(); q.x = x; q.y = y; return q.matrixTransform(dollSvg.getScreenCTM().inverse()); }
function changed() { if (stroke && !stroke.pushed) { undoStack.push(stroke.before); if (undoStack.length > 40) undoStack.shift(); stroke.pushed = true; } }
function renderFace() { L.head.innerHTML = drawHead(state.mk); }
function renderBubbles() { L.salon.innerHTML = bubbles.map(b => `<circle cx="${b.x.toFixed(1)}" cy="${b.y.toFixed(1)}" r="${b.r.toFixed(1)}" fill="#fff" fill-opacity=".9" stroke="#bfe3ff" stroke-width="2"/><circle cx="${(b.x - b.r * .35).toFixed(1)}" cy="${(b.y - b.r * .35).toFixed(1)}" r="${(b.r * .25).toFixed(1)}" fill="#dff1ff"/>`).join(''); }
function popBubbles(p, r) { const n = bubbles.length; bubbles = bubbles.filter(b => Math.hypot(b.x - p.x, b.y - p.y) > r); if (bubbles.length !== n) renderBubbles(); }
function finished(target) { const [x, y] = TARGETS[target]; burstAt([x, y], 12); sfx2.done(); happy(1000); if (Math.random() < .45) say(pick(['So pretty!', 'Beautiful!', 'Ooh, fancy!', 'I love it!', `Gorgeous, ${NAME}!`])); hideHint(); }
function rub(key, inc, target) {
  const m = MK()[key], before = m.a; m.c = salonTool.color; m.a = Math.min(1, m.a + inc); changed(); renderFace();
  if (before < 1 && m.a >= 1) finished(target);
}
function setStyle(map, fallback) {
  const cur = byId[state.hair].style, next = map[cur] || fallback || cur;
  if (next === cur) return false;
  changed(); state.hair = 'hair-' + next; renderDoll(); return true;
}
function applyAt(p, first, sx, sy) {
  const t = salonTool.tool, mk = MK();
  switch (t) {
    case 'shampoo': if (!onHead(p)) return;
      for (let i = 0; i < 2 && bubbles.length < 80; i++) bubbles.push({ x: p.x + rnd(-16, 16), y: p.y + rnd(-16, 16), r: rnd(6, 15) });
      renderBubbles(); if (first || Math.random() < .2) sfx2.squish(); if (hintOn) hideHint(); return;
    case 'shower': fxDrops(sx, sy); popBubbles(p, 48); if (hintOn) hideHint(); return;
    case 'dryer': fxWind(sx, sy); popBubbles(p, 70); if (hintOn) hideHint(); return;
    case 'scissors': if (!onHead(p)) return;
      if (first || (stroke.dist += 1) % 4 === 0) {
        sfx2.snip(); fxHair(sx, sy); stroke.snips = (stroke.snips || 0) + 1;
        if (stroke.snips === 3) { if (setStyle(SHORTER, 'bob')) { burstAt([200, 140], 8); happy(800); } stroke.snips = 0; }
        if (hintOn) hideHint();
      } return;
    case 'grow': case 'curl': case 'straight': if (!first || !onHead(p)) return;
      { const ok = setStyle(t === 'grow' ? LONGER : t === 'curl' ? CURLIER : STRAIGHTER, t === 'grow' ? 'long' : t === 'curl' ? 'wavy' : null);
        t === 'grow' ? sfx2.grow() : t === 'curl' ? sfx2.curl() : noise('sizzle', .35);
        fxSparkle(sx, sy, t === 'grow' ? '#5de2b0' : null); if (ok) { burstAt([200, 140], 10); happy(900); } hideHint(); }
      return;
    case 'dye': if (!onHead(p)) return;
      fxMist(sx, sy, salonTool.color);
      if (first) { noise('spray', .3); if (state.hairColor !== salonTool.color) { changed(); state.hairColor = salonTool.color; renderDoll(); burstAt([200, 130], 8); happy(800); } hideHint(); }
      return;
    case 'streak': if (!onHead(p)) return;
      fxMist(sx, sy, salonTool.color === 'none' ? '#ffffff' : salonTool.color);
      if (first) { noise('spray', .3); const v = salonTool.color === 'none' ? null : salonTool.color; if (mk.streak !== v) { changed(); mk.streak = v; renderDoll(); burstAt([200, 130], 8); happy(800); } hideHint(); }
      return;
    case 'lips': if (onFace(p)) rub('lips', first ? .34 : .07, 'lips'); return;
    case 'shadow': if (onFace(p)) rub('shadow', first ? .34 : .07, 'eyes'); return;
    case 'blush': if (onFace(p)) rub('blush', first ? .34 : .07, 'cheeks'); return;
    case 'lashes': if (first && onFace(p) && !mk.lashes) { changed(); mk.lashes = 1; renderFace(); finished('eyes'); } return;
    case 'glitter': if (!onFace(p)) return;
      { const before = mk.glitter; mk.glitter = Math.min(1, mk.glitter + (first ? .25 : .03)); changed(); renderFace(); fxSparkle(sx, sy, '#fff'); if (before < 1 && mk.glitter >= 1) finished('face'); else if (first) tone(1800, .1, { type: 'triangle', vol: .07 }); }
      return;
    case 'sponge': case 'eraser': if (!onFace(p) && !onHead(p)) return;
      { const d = first ? .34 : .05; let any = false;
        for (const k of ['lips', 'shadow', 'blush']) if (mk[k].a > 0) { mk[k].a = Math.max(0, mk[k].a - d); any = true; }
        if (mk.glitter > 0) { mk.glitter = Math.max(0, mk.glitter - d); any = true; }
        if (mk.lashes && Math.abs(p.y - 200) < 40) { mk.lashes = 0; any = true; }
        if ((mk.whiskers || mk.freckles) && inEll(p, 200, 240, 96, 44)) { mk.whiskers = 0; mk.freckles = 0; any = true; }
        const n = mk.stickers.length; mk.stickers = mk.stickers.filter(s => Math.hypot(s.x - p.x, s.y - p.y) > 30); if (mk.stickers.length !== n) any = true;
        bubbles.push({ x: p.x + rnd(-10, 10), y: p.y + rnd(-10, 10), r: rnd(5, 10) }); if (bubbles.length > 40) bubbles.shift(); renderBubbles();
        if (any) { changed(); renderFace(); } if (first) sfx2.squish(); if (hintOn) hideHint(); }
      return;
    case 'whiskers': case 'freckles': if (first && onFace(p) && !mk[t]) { changed(); mk[t] = 1; renderFace(); sfx2.sticker(); finished('face'); } return;
    default: // stickers
      if (!first || !onFace(p)) return;
      changed(); mk.stickers.push({ t: t.slice(2), x: +p.x.toFixed(1), y: +Math.max(172, p.y).toFixed(1), c: salonTool.color || '#ff4f9a' });
      if (mk.stickers.length > 14) mk.stickers.shift();
      renderFace(); sfx2.sticker(); fxSparkle(sx, sy); happy(600); hideHint();
  }
}
stage.addEventListener('pointerdown', e => {
  if (MODE !== 'salon' || document.body.classList.contains('show') || !salonTool.tool) return;
  if (e.target.closest('.btn, #logo')) return;
  if (stroke) return; // a second finger doesn't start a second tool
  stopLoops();
  stroke = { id: e.pointerId, before: JSON.stringify(state), pushed: false, last: null, dist: 0 };
  try { stage.setPointerCapture(e.pointerId); } catch (err) { }
  cursorEl.innerHTML = `<svg viewBox="-6 -6 112 112">${TI[salonTool.tool](salonTool.color)}</svg>`;
  cursorEl.classList.add('on');
  if (salonTool.tool === 'shower' || salonTool.tool === 'dryer') { noise(salonTool.tool); if (salonTool.tool === 'dryer') dollSvg.classList.add('drying'); }
  handle(e, true);
});
stage.addEventListener('pointermove', e => { if (stroke && e.pointerId === stroke.id) handle(e, false); });
function endStroke() {
  stopLoops(); cursorEl.classList.remove('on');
  if (!stroke) return;
  stroke = null; save();
}
// any finger lifting anywhere (or the app losing focus) ends the stroke and silences the tools
['pointerup', 'pointercancel'].forEach(ev => document.addEventListener(ev, e => { if (!stroke || e.pointerId === stroke.id) endStroke(); }, true));
stage.addEventListener('lostpointercapture', e => { if (stroke && e.pointerId === stroke.id) endStroke(); });
['blur', 'pagehide'].forEach(ev => addEventListener(ev, endStroke));
document.addEventListener('visibilitychange', () => { if (document.hidden) endStroke(); });
setInterval(() => { if (LOOPS.size && !stroke) stopLoops(); }, 400); // safety net
function handle(e, first) {
  const r = stage.getBoundingClientRect(), sx = e.clientX - r.left, sy = e.clientY - r.top;
  cursorEl.style.left = sx + 'px'; cursorEl.style.top = sy + 'px';
  const p = clientToDoll(e.clientX, e.clientY);
  if (!first && stroke.last && Math.hypot(p.x - stroke.last.x, p.y - stroke.last.y) < 5) return;
  stroke.last = p;
  applyAt(p, first, sx, sy);
}

function salonTrash(btn) {
  const mk = state.mk, clean = !mk.streak && !mk.lashes && !mk.glitter && !mk.whiskers && !mk.freckles && !mk.stickers.length && !bubbles.length && ['lips', 'shadow', 'blush'].every(k => !mk[k].a);
  btn.classList.remove('wiggle'); void btn.offsetWidth; btn.classList.add('wiggle');
  if (clean) return;
  pushUndo();
  state.mk = JSON.parse(JSON.stringify(DEFAULT.mk));
  bubbles = []; renderBubbles(); renderDoll(); save();
  noise('shower', .45); tone(500, .25, { to: 120, vol: .14 }); tone(900, .1, { type: 'triangle', when: .3, to: 1400, vol: .08 });
  const q = dollToStage(200, 200);
  for (let i = 0; i < 14; i++) pt(q.x + rnd(-110, 110), q.y + rnd(-110, 80), svgp(bub(10, 10, 8), '0 0 20 20'), rnd(-30, 30), rnd(-140, -60), 1.1, rnd(16, 34));
  happy(1000);
  if (Math.random() < .6) say(pick(['All clean!', 'Fresh face!', `Squeaky clean, ${NAME}!`]), true);
}

/* ---------- salon room + cape ---------- */
SCENES.salonroom = u => {
  let d = grad('g' + u, '#f6e6ff', '#ffe3f1');
  for (let x = 20; x < 800; x += 60) d += `<rect x="${x}" y="0" width="22" height="470" fill="#fff" opacity=".35"/>`;
  d += `<rect x="190" y="40" width="420" height="440" rx="200" fill="#fff"/><rect x="206" y="56" width="388" height="408" rx="186" fill="#dff3ff"/><rect x="206" y="56" width="388" height="408" rx="186" fill="url(#m${u})"/>`;
  d += `<defs><linearGradient id="m${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>`;
  for (let i = 0; i < 16; i++) { const a = Math.PI * (i / 15), x = 400 - Math.cos(a) * 214, y = 250 - Math.sin(a) * 214; if (y < 470) d += C(x.toFixed(1), y.toFixed(1), 11, '#fff6c4', 0, 'stroke="#ffd84d" stroke-width="3"'); }
  d += `<rect x="40" y="260" width="120" height="12" rx="6" fill="#d9a066"/><rect x="640" y="260" width="120" height="12" rx="6" fill="#d9a066"/>`;
  d += `<g transform="translate(46 196) scale(.6)">${TI.shampoo()}</g><g transform="translate(100 206) scale(.5)">${TI.glitter()}</g><g transform="translate(646 200) scale(.56)">${TI.lips('#ff4f9a')}</g><g transform="translate(696 196) scale(.6)">${TI.dye('#5bc0f8')}</g>`;
  d += `<rect y="470" width="800" height="150" fill="#e8d4f5"/>` + [0, 1, 2, 3, 4, 5, 6, 7].map(i => `<rect x="${i * 100 + (i % 2) * 0}" y="${470 + 50 * 0}" width="50" height="50" fill="#f6ecff"/><rect x="${i * 100 + 50}" y="520" width="50" height="50" fill="#f6ecff"/><rect x="${i * 100}" y="570" width="50" height="50" fill="#f6ecff"/>`).join('');
  return d;
};
const SALON_CAPE = P('M178 279 Q200 297 222 279 L298 318 Q320 330 322 362 L330 640 L70 640 L78 362 Q80 330 102 318 Z', '#ff9ecf')
  + [[120, 360], [160, 400], [240, 390], [280, 360], [200, 440], [130, 460], [270, 470], [200, 360]].map(([x, y]) => C(x, y, 6, '#fff', 0, 'opacity=".8"')).join('')
  + P('M174 277 Q200 300 226 277 L232 289 Q200 316 168 289 Z', '#fff');

/* ---------- view zoom ---------- */
const VB = { dress: [0, 20, 400, 580], salon: [46, 40, 308, 368] };
let vbRAF = 0;
function setView(kind, instant) {
  const to = VB[kind], from = (dollSvg.getAttribute('viewBox') || '0 20 400 580').split(/\s+/).map(Number);
  dollSvg.setAttribute('preserveAspectRatio', kind === 'salon' ? 'xMidYMid meet' : 'xMidYMax meet');
  cancelAnimationFrame(vbRAF);
  if (instant) { dollSvg.setAttribute('viewBox', to.join(' ')); return; }
  const t0 = performance.now(), D = 480;
  const step = now => {
    const k = Math.min(1, (now - t0) / D), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    dollSvg.setAttribute('viewBox', from.map((v, i) => (v + (to[i] - v) * e).toFixed(1)).join(' '));
    if (k < 1) vbRAF = requestAnimationFrame(step); else if (MODE === 'salon') showHint();
  };
  vbRAF = requestAnimationFrame(step);
}

/* ---------- modes ---------- */
function setMode(m, place) {
  endShow(); hideHint(); endStroke();
  const from = MODE === 'house' ? (document.body.dataset.place === 'yard' ? 'playground' : 'house') : null;
  if (MODE === 'house') House.leave();
  MODE = m; document.body.dataset.mode = m;
  if (m === 'home') { bubbles = []; L.salon.innerHTML = ''; L.cape.innerHTML = ''; paintSalonWindow(); House.paintDoor(); return; }
  if (m === 'house') { bubbles = []; L.salon.innerHTML = ''; L.cape.innerHTML = ''; renderDoll(); House.enter(place); bHome.innerHTML = ICONS.map; return; }
  if (m === 'map') { bubbles = []; L.salon.innerHTML = ''; L.cape.innerHTML = ''; renderDoll(); Neighborhood.enter(from || 'shop'); return; }
  bHome.innerHTML = ICONS.home;
  if (m === 'dress') { bubbles = []; L.salon.innerHTML = ''; L.cape.innerHTML = ''; setView('dress'); renderAll(); return; }
  if (m === 'salon') { L.cape.innerHTML = SALON_CAPE; setView('salon'); renderAll(); }
}
bHome.addEventListener('click', () => { tone(660, .12, { to: 880, type: 'triangle', vol: .1 }); setMode(MODE === 'house' ? 'map' : 'home'); });

/* ---------- Luna's own chibi (drawn from her photo: pigtails, red bow headband, pink flower jacket, jeans, pink clogs, hands on cheeks) ---------- */
function lunaChibi() {
  const SKN = '#F8DCC8', SKD2 = '#E9BFA6', HR = '#5A3A2E', HRD = '#3E271E', HRL = '#8F6450', EYEC = '#7FA3C8';
  const JK = '#FBD3E6', JKD = '#F47EB0', ZIP = '#FF3D8B', TEEC = '#FFD6E4', RED = '#D8323F', JN = '#A7C0E3', JND = '#7F9CC8', JNL = '#C9D8EF', CLG = '#FFB3CB', CLGD = '#EE8CAE', STR = '#F1E3D3', BOW = '#D7263D', BOWD = '#A3172B';
  const u = uid();
  const pig = P('M112 148 Q82 136 70 158 Q62 178 78 198 Q88 210 82 228 Q100 214 106 194 Q112 172 112 148 Z', HR) + Ln('M96 158 Q80 178 88 206', HRD, 2.5) + E(106, 156, 7, 9, BOW);
  const back = P('M200 84 C126 84 98 148 100 226 Q104 252 120 262 L280 262 Q296 252 300 226 C302 148 274 84 200 84 Z', HR);
  const jeans = P('M164 376 L236 376 L248 528 Q226 534 206 530 L202 420 L198 420 L194 530 Q174 534 152 528 Z', JN) + Ln('M200 386 L200 420', JND, 2.5) + F('M168 440 Q176 430 186 440 Q178 470 170 466 Z', JNL, .8) + F('M232 440 Q224 430 214 440 Q222 470 230 466 Z', JNL, .8) + P('M152 518 L194 520 L194 530 Q174 534 152 528 Z', JNL) + P('M248 518 L206 520 L206 530 Q226 534 248 528 Z', JNL);
  const clog = P('M152 530 Q176 518 200 530 Q206 542 201 554 L154 556 Q146 543 152 530 Z', CLG) + [[166, 538], [178, 534], [190, 538], [172, 546]].map(([x, y]) => F(heart(x, y, 3.2), CLGD)).join('') + Ln('M156 530 Q160 520 168 518', '#fff', 0) + [[156, 528, '#5bc0f8'], [161, 523, '#ffd84d'], [167, 520, '#7bd66a'], [173, 519, '#a66cff'], [179, 520, '#ff6fb5']].map(([x, y, c]) => C(x, y, 2.6, c, 0)).join('');
  const tee = P('M176 284 Q200 302 224 284 L242 300 L240 394 Q200 402 160 394 L158 300 Z', TEEC) + `<ellipse cx="200" cy="330" rx="11" ry="10" fill="none" stroke="${RED}" stroke-width="3"/>` + Ln('M193 330 Q200 336 207 330', RED, 2) + Ln('M176 352 Q200 344 224 352', RED, 4.5) + Ln('M182 362 L218 362', RED, 2.5);
  const panel = 'M176 282 Q158 286 154 302 L156 398 L184 402 L186 330 Q187 300 176 282 Z';
  const flowers = (x0, x1) => { let f = ''; for (let y = 292, r = 0; y < 404; y += 18, r++) for (let x = x0 + (r % 2 ? 9 : 0); x < x1; x += 18) f += flower(x, y, 3.6, JKD, '#fff', 0); return f; };
  const jacket = SYM(patch(u + 'j', panel, JK, flowers(146, 196)) + Ln('M186 330 L184 402', ZIP, 5) + Ln('M187 330 Q187 300 176 282', ZIP, 5));
  const straps = SYM(Ln('M172 288 L170 398', OL, 12) + Ln('M172 288 L170 398', STR, 7));
  const teddy = Ln('M230 398 L232 410', '#c9c3d6', 2.5) + C(226, 414, 4, '#ff9ecf') + C(238, 414, 4, '#ff9ecf') + C(232, 422, 8, '#ff9ecf') + E(232, 436, 7, 8, '#ff9ecf') + C(229, 421, 1.3, OL, 0) + C(235, 421, 1.3, OL, 0);
  const head = SYM(E(106, 204, 12, 16, SKN) + Ln('M108 197 Q100 205 107 212', SKD2, 3)) + E(200, 188, 95, 88, SKN)
    + E(140, 238, 18, 10, '#ff8fa8', 0, 'opacity=".55"') + E(260, 238, 18, 10, '#ff8fa8', 0, 'opacity=".55"')
    + eye(160, 206, -1, EYEC, sh(EYEC, -.55), sh(EYEC, .55)) + eye(240, 206, 1, EYEC, sh(EYEC, -.55), sh(EYEC, .55))
    + Ln('M142 236 Q160 242 178 236', SKD2, 2.5, 'opacity=".8"') + Ln('M222 236 Q240 242 258 236', SKD2, 2.5, 'opacity=".8"')
    + Ln('M197.5 232 Q200 235 202.5 232', SKD2, 2.5)
    + P('M178 244 Q200 276 222 244 Q200 252 178 244 Z', '#b83a55') + F('M183 246 Q200 253 217 246 L215 253 Q200 258 185 253 Z', '#fff') + F('M190 264 Q200 258 210 264 Q200 270 190 264 Z', '#ff9db3');
  const front = P('M102 212 C88 130 140 82 200 82 C260 82 312 130 298 212 Q292 208 288 198 Q286 152 258 132 Q234 120 207 124 L200 116 L193 124 Q166 120 142 132 Q114 152 112 198 Q108 208 102 212 Z', HR)
    + Ln('M186 122 Q180 132 182 142', HR, 3) + Ln('M214 122 Q222 130 218 140', HR, 3) + Ln('M160 128 Q150 140 150 152', HR, 2.5) + Ln('M240 128 Q250 140 250 152', HR, 2.5)
    + Ln('M200 86 Q190 100 182 112', HRD, 2.5) + Ln('M200 86 Q212 100 220 112', HRD, 2.5) + Ln('M130 112 Q200 82 270 112', HRL, 8, 'opacity=".55"')
    + Ln('M118 176 Q110 196 116 214', HR, 3) + Ln('M282 176 Q290 196 284 214', HR, 3);
  const band = Ln('M114 156 Q128 98 200 92 Q272 98 286 156', OL, 12) + Ln('M114 156 Q128 98 200 92 Q272 98 286 156', BOW, 7);
  const bow = (x, y) => { let b = ''; for (let i = 0; i < 8; i++) { const a = i * 45; b += `<ellipse cx="${x}" cy="${y - 12}" rx="7" ry="13" fill="${i % 2 ? BOWD : BOW}" ${ST} transform="rotate(${a} ${x} ${y})"/>`; } for (let i = 0; i < 6; i++) b += `<ellipse cx="${x}" cy="${y - 7}" rx="5" ry="8" fill="${BOW}" stroke="${BOWD}" stroke-width="1.5" transform="rotate(${i * 60 + 30} ${x} ${y})"/>`; return b + C(x, y, 5, BOW) + C(x - 2, y - 2, 1.8, '#ff9aa8', 0); };
  const arm = side => {
    const sleeve = 'M168 300 Q114 340 142 272';
    let fl = ''; for (let i = 1; i < 6; i++) { const t = i / 6, x = (1 - t) * (1 - t) * 168 + 2 * (1 - t) * t * 114 + t * t * 142, y = (1 - t) * (1 - t) * 300 + 2 * (1 - t) * t * 340 + t * t * 272; fl += flower(x, y, 3.3, JKD, '#fff', 0); }
    return `<path d="${sleeve}" fill="none" stroke="${OL}" stroke-width="33" stroke-linecap="round"/><path d="${sleeve}" fill="none" stroke="${JK}" stroke-width="27" stroke-linecap="round"/>` + fl
      + `<ellipse cx="143" cy="270" rx="16" ry="9" fill="${JKD}" ${ST} transform="rotate(-25 143 270)"/>`
      + `<ellipse cx="149" cy="252" rx="13" ry="17" fill="${SKN}" ${ST} transform="rotate(-18 149 252)"/>` + Ln('M144 244 L150 240 M146 252 L153 248', SKD2, 2);
  };
  return `<g id="lunaChar">` + E(200, 560, 96, 13, '#3d2846', 0, 'opacity=".12"')
    + SYM(pig) + back + jeans + SYM(clog) + tee + jacket + straps + teddy + head + front + band + bow(166, 100) + bow(234, 100) + SYM(arm()) + `</g>`;
}
function paintHero() {
  const sp = [[40, 120, '#ffd84d', 14], [360, 90, '#ff9ecf', 12], [60, 420, '#c9b6ff', 10], [350, 380, '#ffd84d', 11], [330, 210, '#fff', 9], [70, 260, '#fff', 8]].map(([x, y, c, r]) => `<path class="hsp" d="${star(x, y, r, r * .45)}" fill="${c}" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>`).join('');
  $('#hero').innerHTML = `<svg viewBox="30 40 340 534" preserveAspectRatio="xMidYMax meet"><ellipse cx="200" cy="300" rx="170" ry="250" fill="#fff" opacity=".35"/>${sp}${lunaChibi()}</svg>`;
}

/* ---------- landing screen ---------- */
const landing = $('#landing');
(function paintLanding() {
  let aw = '';
  for (let i = 0; i < 20; i++) { const x = i * 50; aw += `<path d="M${x} 0 H${x + 50} V70 Q${x + 25} 106 ${x} 70 Z" fill="${i % 2 ? '#fff' : '#ff7eb6'}"/>`; }
  $('#awning').innerHTML = aw + `<rect width="1000" height="14" fill="#e85a9c"/>`;
  const cols = ['#ff4f9a', '#a66cff', '#4da3ff', '#ffb020', '#2bb673', '#ff6b6b'];
  const title = `${NAME}'s Boutique`;
  const spans = [...title].map((ch, i) => ch === ' ' ? ' ' : `<tspan fill="${cols[i % cols.length]}">${ch.replace(/[<&>]/g, '')}</tspan>`).join('');
  const t = (y, extra) => `<text x="330" y="${y}" text-anchor="middle" font-family="ui-rounded, 'SF Pro Rounded', 'Arial Rounded MT Bold', Nunito, system-ui, sans-serif" font-size="66" font-weight="900" letter-spacing="1" ${extra}>`;
  $('#sign').innerHTML = `<svg viewBox="0 0 660 130">
    <rect x="8" y="10" width="644" height="112" rx="56" fill="#fff" stroke="#ff9ecf" stroke-width="7"/>
    ${t(94, 'fill="#e3c4f5"')}${title.replace(/[<&>]/g, '')}</text>
    ${t(88, 'stroke="#fff" stroke-width="10" stroke-linejoin="round" paint-order="stroke"')}${spans}</text>
    <path d="${star(46, 66, 20, 9)}" fill="#ffd84d" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>
    <path d="${star(614, 66, 20, 9)}" fill="#ff9ecf" stroke="#fff" stroke-width="4" stroke-linejoin="round"/></svg>`;
  $('#goDress .lbl').innerHTML = `<svg viewBox="0 0 120 100">${ICONS.hanger.replace('#c9bcd9', '#fff')}</svg>Dress Up`;
  $('#goSalon .lbl').innerHTML = `<svg viewBox="-6 -6 112 112">${TI.dryer()}</svg>Salon`;
  $('#goHouse .lbl').innerHTML = `<svg viewBox="0 0 48 48">${ICONS.home.replace(/<\/?svg[^>]*>/g, '')}</svg>House`;
  let sp = ''; for (let i = 0; i < 12; i++) sp += `<svg class="tw" style="left:${(4 + Math.random() * 92).toFixed(1)}%;top:${(20 + Math.random() * 70).toFixed(1)}%;animation-delay:${(-Math.random() * 3).toFixed(2)}s" viewBox="0 0 20 20"><path d="${star(10, 10, 9, 4)}" fill="${pick(['#fff', '#ffd84d', '#ff9ecf', '#c9b6ff'])}"/></svg>`;
  $('#lfx').innerHTML = sp;
})();
function paintSalonWindow() {
  $('#salonWin').innerHTML = `<rect x="0" y="0" width="400" height="600" fill="#f6e6ff"/>
    <ellipse cx="200" cy="200" rx="150" ry="168" fill="#fff"/><ellipse cx="200" cy="200" rx="138" ry="156" fill="#dff3ff"/>
    ${[...Array(14)].map((_, i) => { const a = Math.PI * 2 * i / 14; return C((200 + Math.cos(a) * 150).toFixed(1), (200 + Math.sin(a) * 168).toFixed(1), 9, '#fff6c4', 0, 'stroke="#ffd84d" stroke-width="3"'); }).join('')}
    <use href="#dollRoot"/>${SALON_CAPE}
    <g transform="translate(36 70) scale(.62)">${TI.dryer()}</g>
    <g transform="translate(300 250) scale(.6) rotate(15 50 50)">${TI.lips('#ff4f9a')}</g>
    <g transform="translate(290 74) scale(.5)">${TI.scissors()}</g>`;
}
paintSalonWindow();
paintHero();
$('#hero').addEventListener('click', () => {
  ac(); const g = $('#lunaChar'); g.classList.remove('hop'); void g.getBBox(); g.classList.add('hop'); sfx.giggle();
  say(pick([`Hi ${NAME}!`, `That's you, ${NAME}!`, `Hee hee! Hi ${NAME}!`]), true);
  const r = $('#hero').getBoundingClientRect();
  for (let i = 0; i < 9; i++) { const s = mk('div', 'spark'); s.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height * .4}px;position:fixed;z-index:40`; s.style.setProperty('--dx', rnd(-150, 150) + 'px'); s.style.setProperty('--dy', rnd(-130, 60) + 'px'); s.innerHTML = `<svg viewBox="0 0 28 28"><path d="${heart(14, 15, 9)}" fill="${pick(['#ff6fb5', '#ff4f9a', '#ff9ecf'])}" stroke="#fff" stroke-width="2"/></svg>`; document.body.append(s); setTimeout(() => s.remove(), 1000); }
});
function choose(m, el) {
  el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
  ac(); sfx2.done();
  say(m === 'dress' ? `Let's play dress up, ${NAME}!` : m === 'map' ? `Where should we go, ${NAME}?` : `Welcome to the salon, ${NAME}!`, true);
  setTimeout(() => setMode(m), 320);
}
$('#goDress').addEventListener('click', e => choose('dress', e.currentTarget));
$('#goSalon').addEventListener('click', e => choose('salon', e.currentTarget));
$('#goHouse').addEventListener('click', e => choose('map', e.currentTarget));
$('#sign').addEventListener('click', () => { ac(); sfx.swatch(); say(`${NAME}'s Boutique!`, true); const r = $('#sign').getBoundingClientRect(); for (let i = 0; i < 10; i++) { const s = mk('div', 'spark'); s.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;position:fixed;z-index:40`; s.style.setProperty('--dx', rnd(-160, 160) + 'px'); s.style.setProperty('--dy', rnd(-40, 120) + 'px'); s.innerHTML = `<svg viewBox="0 0 28 28"><path d="${star(14, 14, 13, 5.5)}" fill="${pick(SPARK)}" stroke="#fff" stroke-width="2"/></svg>`; document.body.append(s); setTimeout(() => s.remove(), 1000); } });

