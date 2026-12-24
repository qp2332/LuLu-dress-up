/* ============================================================
   CHIBI DRESS-UP — ART
   All art is SVG drawn in doll space: viewBox 0 20 400 580.
   Doll center x=200. Head ~95..276, torso 284..393, feet ~550.
   ============================================================ */
const OL = '#3d2846';
const ST = `stroke="${OL}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
let __u = 0; const uid = () => 'u' + (++__u);

function sh(hex, amt) {
  let c = hex.replace('#', ''); if (c.length === 3) c = c.split('').map(x => x + x).join('');
  const n = parseInt(c, 16), rgb = [n >> 16 & 255, n >> 8 & 255, n & 255];
  const f = v => Math.max(0, Math.min(255, Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt)));
  return '#' + rgb.map(v => f(v).toString(16).padStart(2, '0')).join('');
}
function lum(hex) { const c = hex.replace('#', ''); const n = parseInt(c, 16); return ((n >> 16 & 255) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11) / 255; }
function cs(c) {
  if (lum(c) > .9) return { c, d: '#e3d7f2', dd: '#b9a6d9', l: '#ffffff', ll: '#ffffff' };
  return { c, d: sh(c, -.22), dd: sh(c, -.45), l: sh(c, .45), ll: sh(c, .75) };
}

/* ---------- primitives ---------- */
const P = (d, f, x = '') => `<path d="${d}" fill="${f}" ${ST} ${x}/>`;
const F = (d, f, o) => `<path d="${d}" fill="${f}"${o != null ? ` opacity="${o}"` : ''}/>`;
const Ln = (d, c, w = 3, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const E = (cx, cy, rx, ry, f, s = 1, x = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}" ${s ? ST : ''} ${x}/>`;
const C = (cx, cy, r, f, s = 1, x = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${f}" ${s ? ST : ''} ${x}/>`;
const MIR = (s, ax = 200) => `<g transform="matrix(-1 0 0 1 ${2 * ax} 0)">${s}</g>`;
const SYM = (s, ax = 200) => s + MIR(s, ax);
const clip = (id, d, inner) => `<clipPath id="k${id}"><path d="${d}"/></clipPath><g clip-path="url(#k${id})">${inner}</g>`;
const patch = (id, d, f, inner) => P(d, f) + clip(id, d, inner) + P(d, 'none');

function star(cx, cy, R, r, n = 5, rot = -90) {
  let d = '';
  for (let i = 0; i < 2 * n; i++) {
    const a = (rot + i * 180 / n) * Math.PI / 180, rr = i % 2 ? r : R;
    d += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1);
  }
  return d + 'Z';
}
function heart(cx, cy, s) {
  return `M${cx} ${cy + s * .9} C${cx - s * 1.4} ${cy + s * .1} ${cx - s * .9} ${cy - s * .95} ${cx} ${cy - s * .3} C${cx + s * .9} ${cy - s * .95} ${cx + s * 1.4} ${cy + s * .1} ${cx} ${cy + s * .9}Z`;
}
function bowAt(x, y, s, c) {
  return P(`M${x} ${y} Q${x - 1.7 * s} ${y - 1.3 * s} ${x - 1.9 * s} ${y} Q${x - 1.7 * s} ${y + 1.3 * s} ${x} ${y}Z`, c)
    + P(`M${x} ${y} Q${x + 1.7 * s} ${y - 1.3 * s} ${x + 1.9 * s} ${y} Q${x + 1.7 * s} ${y + 1.3 * s} ${x} ${y}Z`, c)
    + C(x, y, s * .45, sh(c, -.2));
}
// bumps hanging down from x2 back to x1 along y (path continues from (x2,y))
function scallop(x1, x2, y, n, dep) {
  let s = ''; const w = (x2 - x1) / n;
  for (let i = 0; i < n; i++) { const a = x2 - i * w, b = x2 - (i + 1) * w; s += ` Q${((a + b) / 2).toFixed(1)} ${y + dep} ${b.toFixed(1)} ${y}`; }
  return s;
}
function flower(x, y, r, petal, center = '#ffe066', s = 1) {
  x = +x; y = +y; let d = '';
  for (let i = 0; i < 5; i++) { const a = (i * 72 - 90) * Math.PI / 180; d += C((x + r * Math.cos(a)).toFixed(1), (y + r * Math.sin(a)).toFixed(1), r * .85, petal, s); }
  return d + C(x, y, r * .6, center, s);
}
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ---------- BODY ---------- */
const SK = 'var(--skin)', SKD = 'var(--skinD)';
const TORSO = 'M176 284 Q161 287 159 301 L166 345 Q160 368 162 393 L238 393 Q240 368 234 345 L241 301 Q239 287 224 284 Z';

function drawBody() {
  const leg = (a, b, col, w) => `<path d="M${a} 380 L${b} 532" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
  const armO = `<path d="M166 296 L143 368" stroke="${OL}" stroke-width="24" stroke-linecap="round"/>`;
  const armI = `<path d="M166 296 L143 368" stroke="${SK}" stroke-width="18" stroke-linecap="round"/>`;
  return leg(182, 183, OL, 31) + leg(218, 217, OL, 31)
    + E(177, 541, 15, 9.5, SK) + E(223, 541, 15, 9.5, SK)
    + leg(182, 183, SK, 25) + leg(218, 217, SK, 25)
    + SYM(armO + E(141, 377, 11.5, 12.5, SK) + armI)
    + P(TORSO, SK)
    + `<rect x="189" y="244" width="22" height="46" fill="${SK}"/>` + Ln('M189 250 L189 287', OL) + Ln('M211 250 L211 287', OL)
    + F('M189 268 Q200 284 211 268 L211 279 Q200 293 189 279 Z', SKD, .55);
}
function drawUndies() {
  return SYM(Ln('M177 285 L172 303', OL, 7) + Ln('M177 285 L172 303', '#ffd1e6', 3.5))
    + P('M164 302 Q200 310 236 302 L234 352 Q200 358 166 352 Z', '#fff')
    + Ln('M166 306 Q200 314 234 306', '#ff9ccb', 3)
    + P('M163 348 L237 348 L240 394 Q222 400 204 396 L200 385 L196 396 Q178 400 160 394 Z', '#ffd1e6')
    + Ln('M164 353 L236 353', '#ff9ccb', 3)
    + bowAt(200, 311, 5, '#ff7eb6');
}

/* ---------- HEAD ---------- */
function eye(cx, cy, out, ir = 'url(#irisG)', pu = 'var(--eyeD)', gl = 'var(--eyeL)') {
  const open = E(cx, cy, 21, 25, '#fff', 0) + `<ellipse cx="${cx}" cy="${cy}" rx="21" ry="25" fill="none" stroke="${OL}" stroke-width="2"/>`
    + `<ellipse cx="${cx}" cy="${cy + 3}" rx="17" ry="21.5" fill="${ir}"/>`
    + `<ellipse cx="${cx}" cy="${cy + 5}" rx="9" ry="11" fill="${pu}"/>`
    + `<ellipse cx="${cx}" cy="${cy + 15}" rx="10" ry="5" fill="${gl}" opacity=".75"/>`
    + C(cx - 6, cy - 6, 6.5, '#fff', 0) + C(cx + 7, cy + 11, 3, '#fff', 0) + C(cx + 9, cy - 2, 2, '#fff', 0)
    + Ln(`M${cx - 23} ${cy - 4} Q${cx - 19} ${cy - 29} ${cx} ${cy - 29} Q${cx + 19} ${cy - 29} ${cx + 23} ${cy - 4}`, OL, 5.5)
    + Ln(`M${cx + out * 20} ${cy - 13} L${cx + out * 30} ${cy - 20}`, OL, 4.5);
  const closed = Ln(`M${cx - 21} ${cy + 3} Q${cx} ${cy + 14} ${cx + 21} ${cy + 3}`, OL, 4.5) + Ln(`M${cx + out * 19} ${cy + 5} L${cx + out * 27} ${cy + 1}`, OL, 3.5);
  const happy = Ln(`M${cx - 19} ${cy + 8} Q${cx} ${cy - 15} ${cx + 19} ${cy + 8}`, OL, 5.5);
  return `<g class="eo">${open}</g><g class="ec">${closed}</g><g class="eh">${happy}</g>`;
}
const LIPS = 'M187 248 Q193 242 200 246 Q207 242 213 248 Q207 259 200 259 Q193 259 187 248 Z';
function sticker(st) {
  const { t, x, y, c } = st, W = `stroke="#fff" stroke-width="2" stroke-linejoin="round"`;
  if (t === 'heart') return `<path d="${heart(x, y, 9)}" fill="${c}" ${W}/>`;
  if (t === 'star') return `<path d="${star(x, y, 11, 5)}" fill="${c}" ${W}/>`;
  if (t === 'flower') return flower(x, y, 5, c, '#ffd84d', 0);
  if (t === 'rainbow') return ['#ff6b6b', '#ffd84d', '#5bc0f8'].map((col, i) => Ln(`M${x - 13 + i * 3.5} ${y + 5} A ${13 - i * 3.5} ${13 - i * 3.5} 0 0 1 ${x + 13 - i * 3.5} ${y + 5}`, col, 3)).join('');
  if (t === 'butterfly') return E(x - 6, y - 4, 7, 6, c, 0) + E(x + 6, y - 4, 7, 6, c, 0) + E(x - 5, y + 5, 5, 4, c, 0) + E(x + 5, y + 5, 5, 4, c, 0) + E(x, y, 1.8, 7, OL, 0);
  return '';
}
function drawHead(mk) {
  mk = mk || {};
  const ear = E(106, 204, 12, 16, SK) + Ln('M108 197 Q100 205 107 212', SKD, 3);
  const bl = mk.blush && mk.blush.a > 0 ? mk.blush : null;
  const bc = bl ? bl.c : '#ff8fb1', bo = bl ? .55 + .4 * bl.a : .55, brx = bl ? 15 + 6 * bl.a : 15, bry = bl ? 8 + 3 * bl.a : 8;
  let s = SYM(ear) + E(200, 188, 95, 88, SK)
    + E(141, 241, brx, bry, bc, 0, `opacity="${bo.toFixed(2)}"`) + E(259, 241, brx, bry, bc, 0, `opacity="${bo.toFixed(2)}"`);
  if (mk.freckles) s += SYM([[132, 230], [142, 226], [150, 232], [138, 236], [148, 240]].map(([x, y]) => C(x, y, 2.2, '#b0704a', 0, 'opacity=".55"')).join(''));
  if (mk.shadow && mk.shadow.a > 0) s += [160, 240].map(cx => F(`M${cx - 25} 206 Q${cx - 24} 164 ${cx} 164 Q${cx + 24} 164 ${cx + 25} 206 Q${cx} 178 ${cx - 25} 206 Z`, mk.shadow.c, (mk.shadow.a * .85).toFixed(2))).join('');
  s += eye(160, 208, -1) + eye(240, 208, 1);
  if (mk.lashes) s += `<g class="eo">` + [[-1, 160], [1, 240]].map(([o, cx]) => Ln(`M${cx - 14} 182 L${cx - 19} 172 M${cx - 3} 179 L${cx - 4} 168 M${cx + 9} 180 L${cx + 12} 170 M${cx + o * 22} 190 L${cx + o * 34} 186`, OL, 3.2)).join('') + `</g>`;
  s += Ln('M197.5 233 Q200 236 202.5 233', SKD, 2.5);
  const lp = mk.lips && mk.lips.a > 0 ? mk.lips : null;
  s += `<g class="mn">${lp ? F(LIPS, lp.c, Math.min(1, lp.a).toFixed(2)) + Ln('M190 249 Q200 255 210 249', sh(lp.c, -.35), 2.6) : Ln('M190 248 Q200 257 210 248', '#9b3b55', 3.2)}</g>`
    + `<g class="mh">${P('M186 246 Q200 268 214 246 Q200 251 186 246 Z', lp && lp.a > .5 ? sh(lp.c, -.1) : '#d9456b')}${F('M193 257 Q200 264 207 257 Q200 253 193 257 Z', '#ff9db3')}</g>`;
  if (mk.whiskers) s += E(200, 231, 6, 4.5, '#ff7f9f', 0) + SYM(Ln('M152 240 L120 234 M152 247 L118 248 M152 254 L122 262', OL, 2.4, 'opacity=".85"'));
  if (mk.glitter > 0) { const r = rng(42); const n = Math.round(mk.glitter * 16); for (let i = 0; i < n; i++) { const side = i % 2 ? 1 : -1, x = 200 + side * (38 + r() * 36), y = 172 + r() * 80; s += F(star(x, y, 3 + r() * 2.5, 1.3), i % 3 ? '#fff' : '#ffd84d', .95); } }
  if (mk.stickers) s += mk.stickers.map(sticker).join('');
  return s;
}

/* ---------- HAIR ---------- */
const HAIR = {
  long: { bang: 'swept', lock: 250 },
  braid: { bang: 'part', lock: 236 },
  pigtails: { bang: 'straight', lock: 232 },
  bun: { bang: 'swept', lock: 238 },
  bob: { bang: 'straight', lock: 278 },
  pony: { bang: 'swept', lock: 232 },
  curly: { bang: 'curly', lock: 246 },
  spacebuns: { bang: 'straight', lock: 234 },
  wavy: { bang: 'swept', lock: 252 },
  twinbraids: { bang: 'straight', lock: 236 },
  pixie: { bang: 'swept', lock: 214 },
  sidepony: { bang: 'part', lock: 232 },
};
function braidStrand(x0, y0, dx, len) {
  const pts = []; for (let i = 0; i < 9; i++) { const t = i / 8; pts.push([x0 + t * dx + Math.sin(t * 3) * 5, y0 + t * len]); }
  let b = '';
  pts.forEach(([x, y], i) => {
    b += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="17" ry="19" fill="${HV}" ${ST} transform="rotate(${i % 2 ? 26 : -26} ${x.toFixed(1)} ${y.toFixed(1)})"/>`
      + Ln(`M${(x - 8).toFixed(1)} ${(y - 5).toFixed(1)} Q${x.toFixed(1)} ${(y + 3).toFixed(1)} ${(x + 8).toFixed(1)} ${(y - 5).toFixed(1)}`, HD, 2.5);
  });
  const [ex, ey] = pts[8];
  return b + P(`M${ex - 12} ${ey + 14} Q${ex - 4} ${ey + 46} ${ex + 2} ${ey + 58} Q${ex + 10} ${ey + 42} ${ex + 14} ${ey + 14} Z`, HV) + E(ex.toFixed(1), (ey + 14).toFixed(1), 13, 7, TIE);
}
const BANGS = {
  straight: 'Q270 148 256 160 Q243 145 228 160 Q214 145 200 160 Q186 145 172 160 Q157 145 144 160 Q130 148 117 172',
  swept: 'Q262 150 248 118 Q236 152 198 162 Q160 168 138 142 Q128 160 117 172',
  part: 'Q270 150 248 162 Q238 150 226 165 Q214 140 204 104 L200 113 L196 104 Q186 140 174 165 Q162 150 152 162 Q130 150 117 172',
  curly: 'Q281 186 266 168 Q257 184 242 166 Q231 182 218 164 Q206 180 193 164 Q181 182 169 166 Q157 184 143 168 Q129 186 117 172',
};
const HV = 'var(--hair)', HD = 'var(--hairD)', HL = 'var(--hairL)';
const TIE = '#ff7eb6';

const STREAK_PATHS = ['M200 84 Q186 118 172 156', 'M236 90 Q246 124 244 156', 'M160 96 Q140 126 134 160', 'M116 190 Q110 214 114 238', 'M284 190 Q290 214 286 238', 'M218 86 Q222 120 214 152', 'M180 88 Q166 122 156 156', 'M256 100 Q270 130 268 160'];
function hairFront(st, id, streak) {
  const S = HAIR[st], y = S.lock;
  const d = `M104 ${y} C84 130 140 80 200 80 C260 80 316 130 296 ${y} Q290 ${y - 4} 284 ${y - 16} L283 172 ${BANGS[S.bang]} L116 ${y - 16} Q110 ${y - 4} 104 ${y} Z`;
  const inner = Ln('M200 84 Q186 118 172 156', HD, 2.5) + Ln('M236 90 Q246 124 244 156', HD, 2.5) + Ln('M160 96 Q140 126 134 160', HD, 2.5)
    + Ln('M116 190 Q110 214 114 238', HD, 2.5) + Ln('M284 190 Q290 214 286 238', HD, 2.5)
    + (streak ? STREAK_PATHS.map((d, i) => Ln(d, streak === 'rainbow' ? RAINBOW[i % 6] : streak, 8, 'opacity=".9"')).join('') : '')
    + Ln('M130 118 Q200 86 270 118', HL, 9, 'opacity=".55"') + Ln('M150 106 L157 121', '#fff', 3, 'opacity=".65"');
  let extra = '';
  if (st === 'pigtails') extra = SYM(E(99, 150, 10, 13, TIE));
  if (st === 'pony') extra = E(266, 98, 11, 9, TIE);
  if (st === 'spacebuns') extra = SYM(E(140, 96, 12, 7, TIE, 1, 'transform="rotate(-35 140 96)"'));
  if (st === 'bun') extra = E(200, 88, 22, 7, TIE);
  if (st === 'sidepony') extra = E(100, 138, 11, 13, TIE);
  if (st === 'pixie') extra = P(star(252, 140, 11, 5), '#ffd84d');
  return P(d, HV) + clip(id, d, inner) + P(d, 'none') + extra;
}
const BACK_SHORT = 'M200 82 C124 82 94 148 98 232 Q100 262 116 272 L284 272 Q300 262 302 232 C306 148 276 82 200 82 Z';
function hairBack(st, id) {
  const short = P(BACK_SHORT, HV);
  switch (st) {
    case 'long': {
      const d = 'M200 82 C118 82 90 150 96 232 C100 300 84 362 92 434 Q121 448 150 436 Q175 448 200 438 Q225 448 250 436 Q279 448 308 434 C316 362 300 300 304 232 C310 150 282 82 200 82 Z';
      return P(d, HV) + clip(id, d, F('M146 250 Q200 300 254 250 L262 450 L138 450 Z', HD, .85)
        + Ln('M112 270 Q104 350 116 428', HD, 2.5) + Ln('M288 270 Q296 350 284 428', HD, 2.5)
        + Ln('M128 300 Q124 380 134 432', HD, 2.5) + Ln('M272 300 Q276 380 266 432', HD, 2.5)) + P(d, 'none');
    }
    case 'braid': return short + braidStrand(292, 236, 22, 232);
    case 'twinbraids': return short + SYM(braidStrand(292, 236, 14, 214));
    case 'pigtails': {
      const t = P('M108 146 C66 126 34 170 42 230 C48 282 68 318 58 354 C90 336 110 296 108 250 C107 214 116 176 108 146 Z', HV)
        + Ln('M82 172 Q62 230 72 310', HD, 2.5);
      return short + SYM(t);
    }
    case 'bun':
      return short + C(200, 64, 36, HV) + Ln('M180 66 Q200 42 220 62 Q208 86 190 72', HD, 2.5);
    case 'bob': {
      const d = 'M200 82 C120 82 88 150 94 236 Q96 272 108 288 Q150 296 200 294 Q250 296 292 288 Q304 272 306 236 C312 150 280 82 200 82 Z';
      return P(d, HV) + clip(id, d, F('M150 250 Q200 290 250 250 L250 300 L150 300 Z', HD, .85)) + P(d, 'none');
    }
    case 'pony':
      return short + P('M262 96 C322 80 356 136 348 200 C342 250 354 300 338 350 C318 302 300 262 298 216 C296 170 286 122 262 96 Z', HV)
        + Ln('M318 130 Q330 200 326 300', HD, 2.5) + Ln('M302 150 Q312 220 318 290', HD, 2.5);
    case 'curly': {
      const cc = [[200, 80, 46], [140, 100, 42], [260, 100, 42], [104, 156, 40], [296, 156, 40], [94, 218, 40], [306, 218, 40], [102, 278, 38], [298, 278, 38], [138, 318, 36], [262, 318, 36], [200, 330, 36]];
      return cc.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${HV}" stroke="${OL}" stroke-width="6"/>`).join('')
        + cc.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${HV}"/>`).join('')
        + F('M146 250 Q200 300 254 250 L262 350 L138 350 Z', HD, .85)
        + [[96, 250], [304, 250], [112, 300], [288, 300], [140, 330], [260, 330]].map(([x, y]) => Ln(`M${x - 10} ${y} q10 -12 20 0`, HD, 2.5)).join('');
    }
    case 'spacebuns':
      return short + SYM(C(128, 80, 30, HV) + Ln('M114 82 Q128 62 142 78', HD, 2.5));
    case 'wavy': {
      const d = 'M200 82 C118 82 90 150 96 232 Q82 262 98 292 Q84 322 100 352 Q84 382 100 412 Q94 442 120 448 Q150 458 170 442 Q200 454 230 442 Q250 458 280 448 Q306 442 300 412 Q316 382 300 352 Q316 322 302 292 Q318 262 304 232 C310 150 282 82 200 82 Z';
      return P(d, HV) + clip(id, d, F('M146 250 Q200 300 254 250 L262 460 L138 460 Z', HD, .85)
        + Ln('M110 262 Q100 292 112 322 Q100 352 112 382 Q102 412 116 436', HD, 2.5) + Ln('M290 262 Q300 292 288 322 Q300 352 288 382 Q298 412 284 436', HD, 2.5)
        + Ln('M130 300 Q122 330 132 360 Q122 392 134 426', HD, 2.5) + Ln('M270 300 Q278 330 268 360 Q278 392 266 426', HD, 2.5)) + P(d, 'none');
    }
    case 'pixie':
      return P('M200 82 C124 82 96 148 100 220 Q104 244 118 252 L282 252 Q296 244 300 220 C304 148 276 82 200 82 Z', HV);
    case 'sidepony':
      return short + P('M112 132 C60 120 40 180 58 240 C70 284 60 330 74 370 C96 330 104 286 98 240 C94 200 106 164 112 132 Z', HV) + Ln('M76 170 Q66 240 76 330', HD, 2.5) + Ln('M92 180 Q84 240 88 310', HD, 2.5);
  }
  return short;
}

/* ---------- shared clothing shapes ---------- */
const TEE = 'M178 283 Q189 296 200 296 Q211 296 222 283 Q236 285 243 298 L238 345 Q241 362 240 376 Q200 384 160 376 Q159 362 162 345 L157 298 Q164 285 178 283 Z';
const SL_S = 'M164 286 Q149 290 145 304 L137 331 Q150 339 164 336 L170 310 Z';
const SL_L = 'M164 286 Q149 290 145 304 L127 366 Q141 377 156 372 L170 316 Z';
const CUFF = 'M129 359 Q142 368 158 365 L156 372 Q141 377 127 366 Z';
const TANK = 'M163 300 Q200 308 237 300 L235 345 Q239 362 238 374 Q200 382 162 374 Q161 362 165 345 Z';
const BODICE = 'M161 297 Q181 291 200 302 Q219 291 239 297 L234 350 Q200 357 166 350 Z';
const SKIRT = 'M166 350 L234 350 L256 422 Q200 433 144 422 Z';
const BAND = (f) => P('M164 345 L236 345 L237 359 L163 359 Z', f);
const JK = 'M178 281 Q162 284 156 298 L160 345 L158 384 L191 386 L189 302 Q187 290 178 281 Z';
const JK_LONG = (y) => `M178 281 Q162 284 156 298 L159 345 L${y > 405 ? 152 : 156} ${y} L192 ${y + 2} L189 302 Q187 290 178 281 Z`;
const RAINBOW = ['#ff6b6b', '#ffa94d', '#ffe066', '#69db7c', '#4dabf7', '#9775fa'];
const tier = (y0, y1, w0, w1, n, f) => P(`M${200 - w0} ${y0} L${200 + w0} ${y0} L${200 + w1} ${y1}${scallop(200 - w1, 200 + w1, y1, n, 11)} Z`, f);
const SHOE_L = (top) => `M164 ${top} L197 ${top} L196 534 Q202 540 199 549 L161 551 Q156 545 164 535 Z`;
const SOLE = 'M159 545 L200 544 Q202 552 197 556 L162 557 Q157 553 159 545 Z';
const HAND = E(259, 377, 11.5, 12.5, SK);

/* ---------- ITEMS ---------- */
const ART = {
  /* BASICS (trash-can reset) */
  't-basic': { color: '#FFFFFF', draw: k => SYM(P(SL_S, k.c)) + P(TEE, k.c) + Ln('M180 286 Q200 304 220 286', k.d, 3.5) },
  'b-basic': { color: '#FFFFFF', draw: k => P('M164 350 L236 350 L243 404 Q224 410 205 406 L200 380 L195 406 Q176 410 157 404 Z', k.c) + Ln('M165 358 L235 358', k.d, 3) },
  /* TOPS */
  't-star': { color: '#A66CFF', draw: k => SYM(P(SL_S, k.c) + Ln('M139 325 Q151 332 165 330', '#fff', 4)) + P(TEE, '#fff') + Ln('M161 368 Q200 377 239 368', k.c, 5) + Ln('M180 286 Q200 304 220 286', k.c, 4.5) + P(star(200, 334, 22, 10), k.c) },
  't-hoodie': { color: '#7BD66A', draw: k => SYM(P(SL_L, k.c) + P(CUFF, k.d)) + P(TEE, k.c) + P('M160 364 Q200 373 240 364 L240 377 Q200 385 160 377 Z', k.d) + P('M176 342 L224 342 L230 362 L170 362 Z', k.d) + P(heart(200, 322, 12), '#ff6fa5') + P('M174 283 Q200 306 226 283 Q234 294 222 301 Q200 313 178 301 Q166 294 174 283 Z', k.l) + Ln('M193 304 L191 324', '#fff', 3) + Ln('M207 304 L209 324', '#fff', 3) },
  't-stripe': { color: '#5BA8FF', draw: (k, u) => SYM(patch(u + 's', SL_L, k.c, Ln('M110 334 L180 334', '#fff', 7) + Ln('M110 352 L180 352', '#fff', 7)) + P(CUFF, k.d)) + patch(u + 'b', TEE, k.c, [306, 324, 342, 360, 378].map(y => Ln(`M140 ${y} L260 ${y}`, '#fff', 8)).join('')) + Ln('M180 286 Q200 304 220 286', k.d, 4.5) },
  't-tank': { color: '#FF7EB6', draw: k => SYM(Ln('M178 284 L175 303', OL, 7) + Ln('M178 284 L175 303', k.c, 3.5)) + P(TANK, k.c) + P(`M162 368 Q200 376 238 368 L240 380${scallop(160, 240, 380, 8, 9)} Z`, k.l) + bowAt(200, 308, 7, k.d) },
  't-puff': { color: '#FFD93D', draw: k => P(TANK, k.c) + P(star(200, 336, 20, 9), '#ff6fb5') + Ln('M166 306 Q200 313 234 306', '#3b3346', 4) + SYM(E(155, 301, 19, 16, k.c) + Ln('M140 310 Q155 320 171 312', '#3b3346', 4.5) + Ln('M182 287 L177 303', '#3b3346', 4)) },
  't-rainbow': { color: '#CDB4FF', draw: (k, u) => SYM(P(SL_L, k.c) + P(CUFF, k.d)) + patch(u, TEE, RAINBOW[0], RAINBOW.map((c, i) => `<rect x="140" y="${284 + i * 17}" width="120" height="18" fill="${c}"/>`).join('')) + Ln('M180 286 Q200 304 220 286', '#fff', 4.5) },

  /* BOTTOMS */
  'b-pleat': { color: '#FFD93D', draw: k => P(SKIRT, k.c) + ['M180 360 L171 425', 'M193 360 L189 429', 'M207 360 L211 429', 'M220 360 L229 425'].map(d => Ln(d, k.d, 2.5)).join('') + Ln('M148 415 Q200 426 252 415', k.l, 4) + BAND('#3b3346') + P(heart(200, 352, 7), '#ff7eb6') },
  'b-tutu': { color: '#FF9ECF', draw: k => tier(350, 400, 35, 66, 8, k.l) + tier(350, 388, 35, 55, 7, k.c) + BAND(k.d) + [[180, 372], [214, 378], [196, 366], [230, 368], [168, 382], [204, 384]].map(([x, y]) => C(x, y, 2.3, '#fff', 0)).join('') },
  'b-shorts': { color: '#3B3346', draw: k => P('M164 350 L236 350 L243 404 Q224 410 205 406 L200 380 L195 406 Q176 410 157 404 Z', k.c) + Ln('M159 396 Q176 402 196 398', k.l, 3) + Ln('M241 396 Q224 402 204 398', k.l, 3) + BAND('#ff7eb6') + `<rect x="193" y="344" width="14" height="16" rx="3" fill="#ffd84d" ${ST}/>` + Ln('M214 362 Q226 378 236 366', '#d8dbe8', 3, 'stroke-dasharray="4 4"') },
  'b-jeans': { color: '#5B7FD6', draw: k => P('M165 350 L235 350 L240 528 Q222 532 205 529 L202 392 L198 392 L195 529 Q178 532 160 528 Z', k.c) + Ln('M200 360 L200 392', k.d, 2.5) + Ln('M172 360 Q178 373 191 373', k.d, 2.5) + Ln('M228 360 Q222 373 209 373', k.d, 2.5) + P('M160 516 L195 517 L195 529 Q178 532 160 528 Z', k.l) + P('M240 516 L205 517 L205 529 Q222 532 240 528 Z', k.l) + BAND(k.d) + C(200, 352, 3.5, '#ffd84d') },
  'b-plaid': { color: '#E8505B', draw: (k, u) => patch(u, SKIRT, k.c, [168, 186, 204, 222, 240].map(x => Ln(`M${x} 340 L${x + (x - 200) * .35} 440`, k.dd, 7, 'opacity=".45"')).join('') + [372, 398].map(y => Ln(`M130 ${y} L270 ${y}`, k.dd, 7, 'opacity=".45"')).join('') + [177, 213].map(x => Ln(`M${x} 340 L${x + (x - 200) * .35} 440`, '#fff', 1.5, 'opacity=".7"')).join('')) + BAND('#3b3346') + bowAt(232, 366, 7, '#ff7eb6') },
  'b-leggings': { color: '#A66CFF', draw: k => `<path d="M182 352 L183 526 M218 352 L217 526" stroke="${OL}" stroke-width="31"/><path d="M182 352 L183 523 M218 352 L217 523" stroke="${k.c}" stroke-width="25"/>` + P('M163 349 L237 349 L238 394 Q220 402 200 398 Q180 402 162 394 Z', k.c) + [[178, 420], [186, 460], [176, 498], [222, 440], [214, 480], [224, 510], [190, 372], [212, 380]].map(([x, y]) => F(star(x, y, 5, 2.2), '#fff', .9)).join('') },

  /* DRESSES */
  'd-gown': { color: '#FF9ECF', draw: k => P('M168 346 Q148 420 116 512 Q158 530 200 526 Q242 530 284 512 Q252 420 232 346 Z', k.c) + F('M186 352 Q180 430 176 522 L224 522 Q220 430 214 352 Z', k.l, .55) + P(`M118 506 Q200 524 282 506 L286 518${scallop(114, 286, 518, 10, 10)} Z`, k.l) + P(BODICE, k.d) + SYM(E(154, 300, 20, 17, k.l) + Ln('M140 308 Q154 316 170 309', k.c, 3)) + P('M164 344 Q200 353 236 344 L236 357 Q200 366 164 357 Z', '#fff') + C(200, 352, 6, '#ffe066') + [[160, 466, 7], [240, 450, 6], [196, 486, 5], [140, 500, 5], [262, 494, 6], [214, 410, 5], [176, 404, 4]].map(([x, y, r]) => F(star(x, y, r, r * .42), '#fff', .95)).join('') },
  'd-sun': { color: '#FFD93D', draw: (k, u) => SYM(Ln('M178 284 L175 303', OL, 7) + Ln('M178 284 L175 303', k.c, 3.5)) + patch(u, 'M166 346 L234 346 L262 440 Q200 452 138 440 Z', k.c, [[160, 380], [200, 398], [240, 384], [176, 424], [224, 428], [146, 432], [254, 434], [200, 360], [212, 446]].map(([x, y]) => flower(x, y, 6, '#fff', '#ff9f43', 0)).join('')) + P('M163 300 Q200 308 237 300 L235 350 L165 350 Z', k.c) + P('M164 342 L236 342 L236 355 L164 355 Z', '#fff') + flower(200, 324, 7, '#fff', '#ff9f43') },
  'd-party': { color: '#B98CFF', draw: k => tier(402, 436, 54, 68, 8, k.c) + tier(374, 410, 45, 58, 7, k.l) + tier(346, 382, 36, 48, 6, k.c) + P(BODICE, k.c) + SYM(E(155, 301, 18, 15, k.l)) + bowAt(200, 349, 9, '#ff7eb6') },
  'd-rainbow': { color: '#FFFFFF', draw: k => [5, 4, 3, 2, 1, 0].map(i => tier(346 + i * 16, 370 + i * 16, 36 + i * 5, 42 + i * 6, 6 + i, RAINBOW[i])).join('') + P(BODICE, k.c) + SYM(E(155, 301, 18, 15, k.c)) + P(star(200, 322, 10, 4.5), '#ffd84d') },
  'd-pinafore': { color: '#5B7FD6', draw: k => SYM(P(SL_S, '#fff')) + P(TEE, '#fff') + P('M166 344 L234 344 L254 432 Q200 442 146 432 Z', k.c) + P('M176 300 L224 300 L228 350 L172 350 Z', k.c) + SYM(Ln('M178 302 L172 285', OL, 8) + Ln('M178 302 L172 285', k.c, 4) + C(180, 307, 3.5, '#ffd84d')) + P(heart(200, 326, 9), '#ff6fa5') + P('M186 388 L214 388 L212 410 L188 410 Z', k.d) },

  /* JACKETS */
  'j-varsity': { slot: 'jacket', color: '#A66CFF', draw: k => SYM(P(SL_L, '#fff') + P(CUFF, k.c) + P(JK, k.c) + P('M157 374 L191 376 L191 387 L157 385 Z', '#fff') + Ln('M158 380 L190 382', k.c, 2.5) + P('M178 281 Q187 290 189 302 L183 304 Q178 291 170 285 Z', '#fff') + C(184, 322, 2.6, '#fff', 0) + C(184, 342, 2.6, '#fff', 0) + C(184, 362, 2.6, '#fff', 0)) + P(star(170, 330, 9, 4), '#ffd84d') },
  'j-denim': { slot: 'jacket', color: '#6C8FD8', draw: k => SYM(P(SL_L, k.c) + P(CUFF, k.d) + P(JK, k.c) + P('M178 281 L196 300 L186 308 L172 288 Z', k.d) + P('M164 316 L184 316 L184 330 L165 330 Z', k.d) + C(184, 346, 2.8, '#ffd84d') + C(184, 366, 2.8, '#ffd84d') + Ln('M160 376 L190 378', k.l, 2, 'stroke-dasharray="3 4"')) },
  'j-cardigan': { slot: 'jacket', color: '#5DE2B0', draw: k => SYM(P(SL_L, k.c) + P(CUFF, k.d) + P(JK_LONG(412), k.c) + P('M156 400 L192 402 L192 414 L156 412 Z', k.d) + C(185, 320, 3.2, '#fff') + C(185, 345, 3.2, '#fff') + C(185, 370, 3.2, '#fff') + Ln('M170 300 L168 396', k.d, 2, 'stroke-dasharray="2 6"')) + P(heart(170, 372, 6), '#ff6fa5') },
  'j-rain': { slot: 'jacket', color: '#FFD93D', draw: k => SYM(P(SL_L, k.c) + P(CUFF, k.d) + P(JK_LONG(420), k.c) + P('M152 408 L192 410 L192 422 L152 420 Z', k.d) + `<rect x="180" y="318" width="9" height="15" rx="3" fill="${k.d}" ${ST}/><rect x="180" y="352" width="9" height="15" rx="3" fill="${k.d}" ${ST}/>`) + P('M172 280 Q200 300 228 280 Q236 290 226 298 Q200 312 174 298 Q164 290 172 280 Z', k.c) },
  'j-puffer': { slot: 'jacket', color: '#FF7EB6', draw: (k, u) => SYM(P(SL_L, k.c) + Ln('M145 316 L163 320', k.d, 2.5) + Ln('M139 338 L159 342', k.d, 2.5) + P(CUFF, '#fff') + patch(u, JK_LONG(400), k.c, [320, 342, 364, 386].map(y => Ln(`M140 ${y} Q170 ${y + 6} 196 ${y}`, k.d, 2.5)).join(''))) + [[172, 284], [181, 294], [191, 299], [200, 300], [209, 299], [219, 294], [228, 284]].map(([x, y]) => C(x, y, 9, '#fff')).join('') + [[172, 284], [181, 294], [191, 299], [200, 300], [209, 299], [219, 294], [228, 284]].map(([x, y]) => C(x, y, 7.5, '#fff', 0)).join('') },

  /* SHOES */
  's-sneak': { color: '#A66CFF', draw: k => SYM(P(SHOE_L(508), k.c) + P('M163 503 L197 503 L197 513 L163 513 Z', '#fff') + Ln('M170 521 L190 519', '#fff', 3) + Ln('M170 528 L191 526', '#fff', 3) + P(star(178, 539, 6.5, 2.8), '#ffd84d') + P(SOLE, '#fff')) },
  's-boots': { color: '#6B4FA0', draw: k => SYM(P(SHOE_L(466), k.c) + P('M161 460 L200 460 L199 474 L162 474 Z', k.l) + Ln('M172 484 L188 494 M188 484 L172 494 M172 502 L188 512 M188 502 L172 512', k.ll, 2.5) + P(SOLE, k.dd)) },
  's-mary': { color: '#FF6FA5', draw: k => SYM(`<path d="M182 468 L183 530" stroke="${OL}" stroke-width="31"/><path d="M182 468 L183 530" stroke="#fff" stroke-width="25"/>` + P(`M166 464 L198 464 L198 474${scallop(166, 198, 474, 4, 6)} Z`, '#fff') + P('M163 533 Q179 526 196 533 Q202 541 199 550 L161 551 Q156 545 163 533 Z', k.c) + Ln('M168 532 L193 530', k.dd, 3.5) + C(192, 531, 2.6, '#fff') + Ln('M167 540 Q174 536 182 538', '#fff', 2.5, 'opacity=".7"')) },
  's-rain': { color: '#FF5A5F', draw: k => SYM(P(SHOE_L(488), k.c) + P('M162 482 L199 482 L199 493 L162 493 Z', k.d) + C(172, 506, 3.2, '#fff', 0) + C(187, 517, 3.2, '#fff', 0) + C(173, 528, 3.2, '#fff', 0) + C(189, 538, 2.6, '#fff', 0) + P(SOLE, k.dd)) },
  's-bunny': { color: '#FFC2DC', draw: k => SYM(P('M166 534 Q150 506 158 498 Q170 504 175 530 Z', k.c) + F('M166 529 Q156 510 160 505 Q168 510 171 527 Z', '#ff8fb1') + P('M183 532 Q186 502 197 501 Q200 512 190 533 Z', k.c) + E(179, 543, 21, 13, k.c) + C(172, 540, 2.2, OL, 0) + C(186, 540, 2.2, OL, 0) + E(179, 546, 3, 2, '#ff6f9f', 0)) },
  's-ballet': { color: '#FFB3D1', draw: k => SYM(Ln('M169 530 L195 504 M195 530 L169 504 M170 504 L194 480 M194 504 L170 480', k.d, 3.5) + P('M164 534 Q179 529 195 534 Q201 541 198 550 L161 551 Q157 545 164 534 Z', k.c) + bowAt(180, 533, 4, k.d)) },

  /* HATS */
  'h-bow': { color: '#FF4F9A', draw: k => P('M254 100 Q226 70 218 92 Q214 116 254 100 Z', k.c) + P('M254 100 Q282 70 290 92 Q294 116 254 100 Z', k.c) + Ln('M254 100 Q232 86 226 96', k.d, 2.5) + Ln('M254 100 Q276 86 282 96', k.d, 2.5) + P('M248 104 L240 132 L250 128 L256 106 Z', k.c) + P('M260 104 L270 132 L262 128 L254 106 Z', k.c) + E(254, 100, 9, 10, k.d) },
  'h-crown': { color: '#FFD23F', draw: k => P('M160 92 L166 52 L184 74 L200 44 L216 74 L234 52 L240 92 Q200 100 160 92 Z', k.c) + Ln('M161 86 Q200 94 239 86', k.d, 4) + C(166, 52, 4.5, k.l) + C(200, 44, 5.5, k.l) + C(234, 52, 4.5, k.l) + P(heart(200, 78, 7), '#ff4f9a') + C(178, 84, 4, '#5bc0f8') + C(222, 84, 4, '#7bd66a') },
  'h-flowers': { color: '#FF9ECF', draw: k => [[146, 104], [176, 88], [224, 88], [254, 104]].map(([x, y]) => E(x, y, 9, 5, '#7bd66a', 1, `transform="rotate(${x < 200 ? -30 : 30} ${x} ${y})"`)).join('') + [[118, 130], [134, 108], [160, 92], [200, 84], [240, 92], [266, 108], [282, 130]].map(([x, y], i) => flower(x, y, 8, [k.c, '#fff', k.l][i % 3], '#ffe066')).join('') },
  'h-beanie': { color: '#5BA8FF', draw: k => P('M100 150 C96 84 146 54 200 54 C254 54 304 84 300 150 Z', k.c) + Ln('M150 70 L146 140 M180 58 L178 138 M220 58 L222 138 M250 70 L254 140', k.d, 2.5) + P('M96 136 Q200 118 304 136 L306 160 Q200 142 94 160 Z', k.d) + [[188, 44, 12], [212, 44, 12], [200, 32, 12], [200, 50, 11]].map(([x, y, r]) => C(x, y, r, '#fff')).join('') + [[188, 44, 10], [212, 44, 10], [200, 32, 10], [200, 50, 9]].map(([x, y, r]) => C(x, y, r, '#fff', 0)).join('') },
  'h-cat': { color: '#3B3346', draw: k => Ln('M108 170 Q110 92 200 86 Q290 92 292 170', OL, 10) + Ln('M108 170 Q110 92 200 86 Q290 92 292 170', k.c, 5) + SYM(P('M122 126 L116 66 L164 98 Z', k.c) + F('M127 116 L124 82 L152 100 Z', '#ff9ccb')) },
  'h-sunhat': { color: '#FF7EB6', draw: k => E(200, 116, 138, 30, '#ffe3a0') + Ln('M90 120 Q200 150 310 120', '#e9c578', 2.5) + P('M138 112 C140 56 260 56 262 112 Z', '#ffe3a0') + P('M139 98 Q200 90 261 98 L262 113 Q200 105 138 113 Z', k.c) + flower(252, 100, 8, '#fff', '#ffd84d') },
  'h-phones': { color: '#FF6FB5', draw: k => Ln('M104 194 Q94 66 200 62 Q306 66 296 194', OL, 13) + Ln('M104 194 Q94 66 200 62 Q306 66 296 194', k.c, 7.5) + SYM(E(101, 208, 18, 27, k.c) + E(101, 208, 10, 18, k.l) + P(star(101, 208, 8, 3.5), '#ffd84d')) },
  'h-unicorn': { color: '#FFB3E6', draw: k => Ln('M110 168 Q112 94 200 88 Q288 94 290 168', OL, 10) + Ln('M110 168 Q112 94 200 88 Q288 94 290 168', k.c, 5) + P('M186 92 L200 24 L214 92 Z', '#ffd84d') + Ln('M189 80 L210 72 M192 64 L207 58 M195 48 L204 44', '#f2a900', 2.5) + SYM(P('M150 102 L140 70 L172 92 Z', '#fff') + F('M152 96 L147 80 L164 92 Z', k.c)) + flower(166, 96, 7, k.c, '#fff') + flower(234, 96, 7, '#c9b6ff', '#fff') },

  /* BLING: glasses */
  'g-heart': { slot: 'glasses', color: '#FF4F9A', draw: k => { const hl = x => `<path d="${heart(x, 212, 26)}" fill="${k.l}" fill-opacity=".45" stroke="${OL}" stroke-width="9" stroke-linejoin="round"/><path d="${heart(x, 212, 26)}" fill="none" stroke="${k.c}" stroke-width="5" stroke-linejoin="round"/>`; return hl(160) + hl(240) + Ln('M186 207 Q200 199 214 207', OL, 8) + Ln('M186 207 Q200 199 214 207', k.c, 4) + SYM(Ln('M134 202 L110 198', OL, 7) + Ln('M134 202 L110 198', k.c, 3)); } },
  'g-round': { slot: 'glasses', color: '#3B3346', draw: k => { const r = x => `<circle cx="${x}" cy="208" r="28" fill="#fff" fill-opacity=".18" stroke="${OL}" stroke-width="9"/><circle cx="${x}" cy="208" r="28" fill="none" stroke="${k.c}" stroke-width="5"/>` + Ln(`M${x - 14} 196 L${x - 4} 188`, '#fff', 3, 'opacity=".8"'); return r(160) + r(240) + Ln('M188 205 Q200 198 212 205', k.c, 5) + SYM(Ln('M132 202 L110 198', k.c, 4)); } },
  'g-star': { slot: 'glasses', color: '#FFD23F', draw: k => { const s = x => `<path d="${star(x, 210, 34, 17)}" fill="#3b3346" fill-opacity=".8" stroke="${OL}" stroke-width="9" stroke-linejoin="round"/><path d="${star(x, 210, 34, 17)}" fill="none" stroke="${k.c}" stroke-width="5" stroke-linejoin="round"/>` + Ln(`M${x - 12} 202 L${x - 4} 196`, '#fff', 3); return s(160) + s(240) + Ln('M190 206 L210 206', k.c, 5); } },
  /* BLING: neck */
  'n-heart': { slot: 'neck', color: '#FF4F9A', draw: k => Ln('M182 287 Q200 316 218 287', '#f4c542', 2.5) + P(heart(200, 316, 9), k.c) + C(197, 312, 1.8, '#fff', 0) },
  'n-pearls': { slot: 'neck', color: '#FFFFFF', draw: k => { let s = ''; for (let i = 0; i <= 8; i++) { const t = i / 8; s += `<circle cx="${181 + 38 * t}" cy="${288 + 84 * t * (1 - t)}" r="4.6" fill="${k.c}" stroke="${OL}" stroke-width="1.5"/>`; } return s; } },
  'n-scarf': { slot: 'neck', color: '#5BA8FF', draw: k => P('M178 276 Q200 292 222 276 L227 296 Q200 312 173 296 Z', k.c) + P('M204 298 L218 296 L226 346 L208 350 Z', k.c) + Ln('M206 316 L220 314 M207 332 L222 330', k.l, 4) + Ln('M210 350 L210 358 M216 349 L217 357 M222 347 L224 355', k.c, 2.5) },
  /* BLING: back */
  'w-fairy': { slot: 'back', color: '#A8E6FF', draw: k => SYM(`<path d="M198 318 C150 246 86 248 92 300 C96 338 150 344 198 330 Z" fill="${k.c}" fill-opacity=".75" ${ST}/><path d="M198 330 C162 350 118 392 138 414 C160 428 190 382 200 340 Z" fill="${k.l}" fill-opacity=".85" ${ST}/>` + Ln('M194 322 Q150 290 112 292', k.d, 2) + Ln('M194 336 Q160 370 146 402', k.d, 2) + C(120, 300, 4, '#fff', 0) + C(150, 386, 3, '#fff', 0) + C(140, 282, 2.5, '#fff', 0)) },
  'w-butterfly': { slot: 'back', color: '#FF9F43', draw: k => SYM(P('M198 316 C140 220 60 240 80 300 C92 340 150 346 198 330 Z', k.c) + P('M198 330 C150 340 100 380 124 416 C150 440 188 390 200 340 Z', k.c) + C(112, 286, 11, k.ll, 0) + C(146, 268, 7, '#fff', 0) + C(138, 394, 9, k.ll, 0) + Ln('M196 320 Q140 270 92 290', k.d, 2.5)) },
  'w-cape': { slot: 'back', color: '#FF5A5F', draw: k => P('M174 286 Q200 296 226 286 L272 516 Q236 532 200 528 Q164 532 128 516 Z', k.c) + F('M204 300 L236 520 L204 526 Z', k.d, .5) + F('M196 300 L164 520 L196 526 Z', k.l, .25) },
  /* BLING: hand */
  'i-wand': { slot: 'hand', color: '#FFD23F', draw: k => Ln('M256 394 L288 300', OL, 8) + Ln('M256 394 L288 300', '#fff', 4) + Ln('M289 300 Q308 322 300 344', '#ff7eb6', 3) + Ln('M287 302 Q274 328 282 346', '#5bc0f8', 3) + P(star(291, 284, 24, 11), k.c) + C(284, 277, 3, '#fff', 0) + F(star(322, 258, 7, 2.6), '#fff') + F(star(262, 262, 5, 2), '#fff') + HAND },
  'i-mic': { slot: 'hand', color: '#A66CFF', draw: (k, u) => P('M250 392 L264 332 L280 336 L266 396 Z', k.c) + P('M261 330 L284 336 L282 346 L259 340 Z', k.d) + patch(u, 'M258 320 a18 18 0 1 0 36 0 a18 18 0 1 0 -36 0 Z', '#d9d6ea', Ln('M250 312 L300 326 M252 300 L302 314 M250 324 L300 338 M266 296 L262 346 M278 298 L274 348 M290 300 L286 348', '#a9a3c4', 2)) + bowAt(270, 356, 6, '#ff7eb6') + HAND },
  'i-balloon': { slot: 'hand', color: '#FF4F9A', draw: k => Ln('M262 372 Q300 300 320 212', '#9d8aa8', 2) + P(heart(322, 180, 30), k.c) + E(308, 170, 6, 10, '#fff', 0, 'opacity=".7" transform="rotate(30 308 170)"') + P('M318 207 L326 207 L322 215 Z', k.c) + HAND },
  'i-teddy': { slot: 'hand', color: '#C98E5A', draw: k => C(262, 356, 8, k.c) + C(290, 356, 8, k.c) + C(262, 356, 4, k.l, 0) + C(290, 356, 4, k.l, 0) + E(276, 408, 16, 20, k.c) + C(276, 372, 18, k.c) + E(276, 379, 8, 6, k.l) + C(269, 367, 2.4, OL, 0) + C(283, 367, 2.4, OL, 0) + E(276, 376, 3, 2.2, OL, 0) + bowAt(276, 392, 6, '#ff6fa5') + HAND },
  'i-icecream': { slot: 'hand', color: '#FF9ECF', draw: k => P('M247 368 L273 368 L260 414 Z', '#e8a85c') + Ln('M252 378 L266 392 M258 372 L270 384 M268 378 L254 392', '#c07f3c', 2) + C(260, 352, 17, k.c) + P('M244 356 Q248 372 254 364 Q258 374 264 364 Q270 374 276 356 Z', k.c) + [[252, 344, '#5bc0f8'], [264, 340, '#ffd84d'], [270, 352, '#7bd66a'], [256, 354, '#fff']].map(([x, y, c]) => `<rect x="${x}" y="${y}" width="6" height="2.6" rx="1.3" fill="${c}" transform="rotate(${x % 3 * 30 - 30} ${x} ${y})"/>`).join('') + C(262, 333, 6, '#ff4f5f') + Ln('M263 327 Q266 318 272 316', '#4caf50', 2) + HAND },

  /* PETS (sit at x≈330, ground y≈565) */
  'p-kitty': { color: '#FFB870', draw: k => Ln('M352 552 Q386 540 378 500', OL, 13) + Ln('M352 552 Q386 540 378 500', k.c, 8) + E(330, 540, 26, 23, k.c) + E(319, 561, 8, 6, k.c) + E(341, 561, 8, 6, k.c) + SYM(P('M308 492 L306 462 L328 480 Z', k.c) + F('M311 486 L310 470 L322 480 Z', '#ffb3c7'), 330) + E(330, 500, 30, 25, k.c) + Ln('M322 478 L324 488 M330 476 L330 487 M338 478 L336 488', k.d, 3) + SYM(E(319, 502, 4.5, 5.5, OL, 0) + C(317.5, 500, 1.6, '#fff', 0) + Ln('M306 508 L294 505 M306 513 L294 515', OL, 1.8) + E(313, 512, 5, 3, '#ff9fb6', 0, 'opacity=".6"'), 330) + F('M327 510 L333 510 L330 514 Z', '#ff7f9f') + Ln('M324 515 Q327 519 330 515 Q333 519 336 515', OL, 2) },
  'p-puppy': { color: '#D9A066', draw: k => Ln('M354 548 Q374 540 372 522', OL, 11) + Ln('M354 548 Q374 540 372 522', k.c, 6) + E(330, 540, 27, 23, k.c) + E(319, 561, 8, 6, k.c) + E(341, 561, 8, 6, k.c) + E(330, 498, 30, 26, k.c) + E(342, 486, 9, 7, k.l, 0) + SYM(P('M306 482 Q290 492 296 520 Q308 526 312 506 Z', k.d) + E(319, 500, 4.5, 5.5, OL, 0) + C(317.5, 498, 1.6, '#fff', 0), 330) + E(330, 510, 12, 9, k.l, 0) + E(330, 507, 5, 4, OL, 0) + P('M326 516 Q330 528 334 516 Z', '#ff7f9f') },
  'p-bunny': { color: '#FFFFFF', draw: k => SYM(P('M318 482 Q304 432 316 424 Q330 430 328 480 Z', k.c) + F('M318 474 Q310 440 316 434 Q324 440 324 472 Z', '#ffb3c7'), 330) + C(356, 552, 9, k.c) + E(330, 542, 26, 22, k.c) + E(319, 562, 8, 5.5, k.c) + E(341, 562, 8, 5.5, k.c) + E(330, 502, 27, 24, k.c) + SYM(E(320, 502, 4.5, 5.5, OL, 0) + C(318.5, 500, 1.6, '#fff', 0) + E(313, 512, 5, 3, '#ff9fb6', 0, 'opacity=".7"'), 330) + E(330, 511, 3.5, 2.5, '#ff7f9f', 0) + Ln('M326 516 Q330 520 334 516', OL, 2) },
  'p-unicorn': { color: '#FFFFFF', draw: k => Ln('M302 540 Q280 548 284 570', '#ff9ecf', 9) + Ln('M302 534 Q276 530 282 556', '#a66cff', 8) + E(328, 540, 30, 23, k.c) + P('M314 548 L314 566 L326 566 L326 548 Z', k.c) + P('M332 548 L332 566 L344 566 L344 548 Z', k.c) + E(320, 566, 6, 3, '#c9b6ff', 0) + E(338, 566, 6, 3, '#c9b6ff', 0) + P('M318 476 L314 456 L330 470 Z', k.c) + E(326, 496, 24, 22, k.c) + E(342, 506, 14, 11, '#ffd6e8') + C(346, 504, 1.8, OL, 0) + E(324, 494, 4.5, 5.5, OL, 0) + C(322.5, 492, 1.6, '#fff', 0) + P('M326 476 L332 440 L340 474 Z', '#ffd84d') + Ln('M328 466 L337 462 M330 456 L336 453', '#f2a900', 2) + [[306, 478, '#ff9ecf'], [301, 494, '#a66cff'], [303, 510, '#5bc0f8'], [311, 523, '#7bd66a']].map(([x, y, c]) => C(x, y, 9, c)).join('') + E(316, 504, 5, 3, '#ff9fb6', 0, 'opacity=".6"') },
};

/* ---------- PLACES (viewBox 0 0 800 620, no outlines) ---------- */
function cloud(x, y, s, f = '#fff') { return C(x, y, 26 * s, f, 0) + C(x + 30 * s, y - 12 * s, 30 * s, f, 0) + C(x + 62 * s, y, 24 * s, f, 0) + E(x + 30 * s, y + 10 * s, 52 * s, 16 * s, f, 0); }
function tree(x, y, s) { return `<rect x="${x - 10 * s}" y="${y - 90 * s}" width="${20 * s}" height="${92 * s}" rx="${6 * s}" fill="#b07a4f"/>` + C(x - 38 * s, y - 96 * s, 36 * s, '#7bd66a', 0) + C(x + 38 * s, y - 96 * s, 36 * s, '#7bd66a', 0) + C(x, y - 124 * s, 52 * s, '#6cc46a', 0) + C(x - 20 * s, y - 130 * s, 6 * s, '#ff6b6b', 0) + C(x + 24 * s, y - 104 * s, 6 * s, '#ff6b6b', 0) + C(x - 34 * s, y - 92 * s, 6 * s, '#ff6b6b', 0); }
function pine(x, y, s) { return `<rect x="${x - 7 * s}" y="${y - 20 * s}" width="${14 * s}" height="${22 * s}" fill="#9a6a45"/>` + [0, 1, 2].map(i => F(`M${x - (60 - i * 14) * s} ${y - 20 * s - i * 40 * s} L${x} ${y - 90 * s - i * 40 * s} L${x + (60 - i * 14) * s} ${y - 20 * s - i * 40 * s} Z`, '#4fae7b') + F(`M${x - 20 * s} ${y - 70 * s - i * 40 * s} L${x} ${y - 90 * s - i * 40 * s} L${x + 20 * s} ${y - 70 * s - i * 40 * s} Q${x} ${y - 62 * s - i * 40 * s} ${x - 20 * s} ${y - 70 * s - i * 40 * s} Z`, '#fff')).join(''); }
const grad = (id, a, b) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="800" height="620" fill="url(#${id})"/>`;

const SCENES = {
  studio(u) {
    const r = rng(7); let d = '';
    for (let i = 0; i < 46; i++) { const x = r() * 800, y = r() * 470, k = r(), col = ['#ffffff', '#ffd6ec', '#dcd2ff', '#c9efff'][i % 4]; d += k < .45 ? F(star(x, y, 9 + r() * 6, 4 + r() * 2), col, .9) : k < .75 ? F(heart(x, y, 8 + r() * 5), col, .9) : C(x.toFixed(1), y.toFixed(1), (3 + r() * 3).toFixed(1), col, 0); }
    return grad('g' + u, '#dff4ff', '#fde4f3') + d + E(400, 600, 360, 80, '#fff', 0, 'opacity=".5"') + E(400, 590, 190, 30, '#fff', 0, 'opacity=".7"');
  },
  bedroom(u) {
    let d = '<rect width="800" height="620" fill="#ffe4f1"/>';
    for (let j = 0; j < 10; j++) for (let i = 0; i < 18; i++) d += C(i * 48 + (j % 2 ? 24 : 0) + 10, j * 48 + 20, 6, '#ffd0e5', 0);
    d += '<rect x="96" y="96" width="196" height="180" rx="18" fill="#fff"/><rect x="108" y="108" width="172" height="156" rx="10" fill="#bfe6ff"/>' + C(238, 150, 22, '#fff6c4', 0) + C(248, 143, 18, '#bfe6ff', 0) + F(star(140, 140, 7, 3), '#fff') + F(star(170, 220, 5, 2), '#fff') + F(star(250, 230, 6, 2.5), '#fff') + '<rect x="190" y="108" width="8" height="156" fill="#fff"/><rect x="108" y="182" width="172" height="8" fill="#fff"/>';
    d += F('M84 84 L150 84 Q130 180 150 300 L84 300 Z', '#ff9ecf') + F('M304 84 L238 84 Q258 180 238 300 L304 300 Z', '#ff9ecf') + '<rect x="76" y="76" width="236" height="14" rx="7" fill="#c98ec0"/>';
    d += Ln('M0 36 Q400 96 800 36', '#c98ec0', 3);
    for (let i = 0; i < 16; i++) { const t = (i + .5) / 16, x = 800 * t, y = (1 - t) * (1 - t) * 36 + 2 * (1 - t) * t * 96 + t * t * 36; d += F(`M${x - 18} ${y} L${x + 18} ${y} L${x} ${y + 30} Z`, ['#ff7eb6', '#ffd84d', '#5bc0f8', '#7bd66a', '#a66cff'][i % 5]); }
    d += '<rect x="530" y="232" width="200" height="12" rx="6" fill="#d9a066"/><rect x="552" y="196" width="34" height="36" rx="6" fill="#5bc0f8"/><rect x="592" y="208" width="26" height="24" rx="5" fill="#ffd84d"/>' + E(672, 212, 20, 20, '#fff', 0) + E(662, 186, 6, 16, '#fff', 0) + E(682, 186, 6, 16, '#fff', 0) + C(666, 210, 2.5, OL, 0) + C(678, 210, 2.5, OL, 0) + '<rect x="700" y="204" width="22" height="28" rx="4" fill="#ff9ecf"/>' + C(711, 190, 14, '#7bd66a', 0);
    d += '<rect y="466" width="800" height="12" fill="#fff"/><rect y="476" width="800" height="144" fill="#f4cfa4"/><path d="M0 522 H800 M0 572 H800" stroke="#e5b88a" stroke-width="3"/>' + E(400, 570, 270, 44, '#d9c6ff', 0) + E(400, 570, 238, 34, '#e9ddff', 0);
    return d;
  },
  park(u) {
    const r = rng(3); let d = grad('g' + u, '#9fdcff', '#e8f8ff');
    for (let i = 0; i < 12; i++) { const a = i * 30 * Math.PI / 180; d += Ln(`M${660 + Math.cos(a) * 60} ${120 + Math.sin(a) * 60} L${660 + Math.cos(a) * 80} ${120 + Math.sin(a) * 80}`, '#ffe066', 8); }
    d += C(660, 120, 46, '#ffe066', 0) + cloud(140, 110, 1.1) + cloud(430, 70, .85);
    d += E(180, 520, 380, 150, '#b5e8a6', 0) + E(660, 530, 360, 160, '#a5df95', 0) + '<rect y="500" width="800" height="120" fill="#8fd47f"/>';
    d += tree(110, 480, 1.2) + tree(700, 490, 1.3);
    for (let i = 0; i < 26; i++) { const x = r() * 800, y = 515 + r() * 95; d += flower(x.toFixed(0), y.toFixed(0), 5, ['#fff', '#ff9ecf', '#ffd84d', '#c9b6ff'][i % 4], '#ff9f43', 0); }
    return d;
  },
  beach(u) {
    let d = grad('g' + u, '#8ed8ff', '#fff0d6') + C(150, 120, 44, '#ffd84d', 0) + cloud(470, 90, .9);
    d += '<rect y="356" width="800" height="130" fill="#4fc3f7"/><rect y="356" width="800" height="22" fill="#81d4fa"/>';
    for (let y = 396; y < 470; y += 30) { let p = `M0 ${y}`; for (let x = 0; x < 800; x += 40) p += ` q20 -10 40 0`; d += Ln(p, '#fff', 3, 'opacity=".7"'); }
    d += F('M0 470 Q100 452 200 470 T400 470 T600 470 T800 470 V620 H0 Z', '#ffe2a6');
    d += '<rect x="646" y="300" width="8" height="230" rx="4" fill="#fff"/>' + F('M550 322 Q650 222 750 322 Z', '#ff6f91') + F('M616 322 Q636 250 650 246 Q664 250 684 322 Z', '#fff');
    d += '<rect x="100" y="498" width="90" height="44" fill="#f6c878"/><rect x="114" y="470" width="28" height="30" fill="#f6c878"/><rect x="152" y="470" width="28" height="30" fill="#f6c878"/>' + F('M128 470 L128 444 L146 452 L128 458', '#ff6f91') + F(star(560, 560, 18, 8), '#ff9f43') + E(250, 590, 14, 9, '#ffc2dc', 0) + E(700, 580, 12, 8, '#fff', 0);
    return d;
  },
  stage(u) {
    const r = rng(11); let d = grad('g' + u, '#2d1b4e', '#6b3fa0');
    for (let i = 0; i < 34; i++) d += F(star(r() * 800, r() * 430, 3 + r() * 4, 1.4 + r() * 1.5), '#ffe8a3', .8);
    d += F('M250 0 L330 0 L470 620 L210 620 Z', '#fff', .10) + F('M480 0 L560 0 L600 620 L340 620 Z', '#ffe8a3', .10);
    const cur = 'M0 0 L190 0 Q150 120 172 260 Q140 400 116 620 L0 620 Z';
    d += F(cur, '#e2475b') + Ln('M60 30 Q50 300 40 610 M120 30 Q104 300 84 610', '#b8323f', 6) + MIR(F(cur, '#e2475b') + Ln('M60 30 Q50 300 40 610 M120 30 Q104 300 84 610', '#b8323f', 6), 400);
    d += F(`M0 0 H800 V54${scallop(0, 800, 54, 10, 24)} Z`, '#c43347') + Ln(`M800 54${scallop(0, 800, 54, 10, 24)}`, '#ffd84d', 4);
    d += '<rect y="486" width="800" height="134" fill="#c98e5a"/><path d="M0 530 H800 M0 576 H800" stroke="#a8713f" stroke-width="3"/><rect y="478" width="800" height="12" fill="#a8713f"/>';
    for (let x = 60; x < 800; x += 120) d += C(x, 604, 8, '#ffe066', 0);
    return d;
  },
  castle(u) {
    let d = grad('g' + u, '#ffd1ec', '#d8e6ff');
    RAINBOW.forEach((c, i) => { const R = 330 - i * 14; d += `<path d="M${400 - R} 480 A ${R} ${R * .9} 0 0 1 ${400 + R} 480" fill="none" stroke="${c}" stroke-width="14" opacity=".55"/>`; });
    d += cloud(80, 130, .9) + cloud(600, 90, .8);
    const tw = (x, y, w, h, roof) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff0fa"/>` + F(`M${x - 8} ${y} L${x + w / 2} ${y - w * 1.1} L${x + w + 8} ${y} Z`, roof) + Ln(`M${x + w / 2} ${y - w * 1.1} L${x + w / 2} ${y - w * 1.1 - 26}`, '#c98ec0', 3) + F(`M${x + w / 2} ${y - w * 1.1 - 26} L${x + w / 2 + 18} ${y - w * 1.1 - 20} L${x + w / 2} ${y - w * 1.1 - 14} Z`, '#ff7eb6') + `<rect x="${x + w / 2 - 7}" y="${y + 22}" width="14" height="22" rx="7" fill="#c9b6ff"/>`;
    d += tw(600, 300, 50, 200, '#c9a8ff') + tw(720, 320, 44, 180, '#ff9ecf') + '<rect x="640" y="380" width="90" height="120" fill="#ffe6f6"/>' + F('M668 500 L668 450 Q685 430 702 450 L702 500 Z', '#c98ec0') + tw(60, 330, 46, 170, '#ff9ecf');
    d += E(200, 540, 420, 110, '#bdf0b0', 0) + E(640, 550, 360, 100, '#aeeaa0', 0) + '<rect y="530" width="800" height="90" fill="#aeeaa0"/>';
    for (let i = 0; i < 14; i++) d += flower(40 + i * 56, 560 + (i % 3) * 18, 5, ['#fff', '#ff9ecf', '#c9b6ff'][i % 3], '#ffd84d', 0);
    return d;
  },
  space(u) {
    const r = rng(21); let d = grad('g' + u, '#12133d', '#3b2a7a');
    for (let i = 0; i < 110; i++) d += C((r() * 800).toFixed(0), (r() * 480).toFixed(0), (0.8 + r() * 1.8).toFixed(1), '#fff', 0, `opacity="${(.4 + r() * .6).toFixed(2)}"`);
    for (let i = 0; i < 10; i++) d += F(star(r() * 800, r() * 440, 6, 2), '#ffe8a3');
    d += C(150, 170, 48, '#ff9ecf', 0) + C(136, 156, 12, '#ffc2e2', 0) + `<ellipse cx="150" cy="170" rx="80" ry="16" fill="none" stroke="#ffd6f0" stroke-width="8" transform="rotate(-18 150 170)"/>`;
    d += C(660, 120, 40, '#fff6c4', 0) + C(648, 108, 8, '#f0e3a0', 0) + C(672, 132, 6, '#f0e3a0', 0) + C(560, 270, 18, '#5bc0f8', 0) + C(260, 300, 10, '#7bd66a', 0);
    d += F('M0 490 Q200 460 400 490 T800 490 V620 H0 Z', '#b9a8e0') + E(140, 540, 40, 10, '#a493d2', 0) + E(620, 560, 54, 12, '#a493d2', 0) + E(420, 600, 30, 7, '#a493d2', 0);
    return d;
  },
  snow(u) {
    const r = rng(5); let d = grad('g' + u, '#cfe8ff', '#f4f9ff');
    d += E(200, 520, 380, 130, '#ffffff', 0) + E(650, 520, 360, 140, '#f3f8ff', 0) + '<rect y="510" width="800" height="110" fill="#fff"/>';
    d += pine(110, 500, 1.2) + pine(720, 500, 1.1) + pine(220, 470, .8);
    d += C(640, 520, 40, '#fff', 0, 'stroke="#cfe0f5" stroke-width="3"') + C(640, 458, 30, '#fff', 0, 'stroke="#cfe0f5" stroke-width="3"') + C(633, 452, 3, OL, 0) + C(647, 452, 3, OL, 0) + F('M640 460 L662 464 L640 468 Z', '#ff9f43') + Ln('M612 484 Q640 494 668 484', '#ff5a5f', 8) + '<rect x="620" y="408" width="40" height="22" rx="3" fill="#3b3346"/><rect x="612" y="426" width="56" height="7" rx="3" fill="#3b3346"/>';
    for (let i = 0; i < 60; i++) d += C((r() * 800).toFixed(0), (r() * 600).toFixed(0), (2 + r() * 3).toFixed(1), '#fff', 0, 'opacity=".9"');
    return d;
  },
};

/* ---------- small UI icons ---------- */
const ICONS = {
  undo: `<svg viewBox="0 0 48 48"><path d="M18 12 L8 22 L18 32" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M9 22 H28 Q40 22 40 32 Q40 40 30 40 H22" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/></svg>`,
  dice: `<svg viewBox="0 0 48 48"><rect x="6" y="6" width="36" height="36" rx="9" fill="#fff"/><circle cx="16" cy="16" r="4" fill="#ff4f9a"/><circle cx="32" cy="16" r="4" fill="#ffb24d"/><circle cx="24" cy="24" r="4" fill="#a66cff"/><circle cx="16" cy="32" r="4" fill="#5bc0f8"/><circle cx="32" cy="32" r="4" fill="#7bd66a"/></svg>`,
  star: `<svg viewBox="0 0 48 48"><path d="${star(24, 25, 21, 9.5)}" fill="#fff" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg>`,
  soundOn: `<svg viewBox="0 0 48 48"><path d="M8 18 H16 L26 9 V39 L16 30 H8 Z" fill="#fff" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><path d="M32 17 Q37 24 32 31 M37 12 Q45 24 37 36" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>`,
  soundOff: `<svg viewBox="0 0 48 48"><path d="M8 18 H16 L26 9 V39 L16 30 H8 Z" fill="#fff" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><path d="M32 18 L42 30 M42 18 L32 30" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>`,
  home: `<svg viewBox="0 0 48 48"><path d="M7 23 L24 8 L41 23" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 21 V40 H36 V21" fill="#fff" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><path d="M20 40 V30 Q24 26 28 30 V40 Z" fill="#a66cff"/></svg>`,
  map: `<svg viewBox="0 0 48 48"><path d="M6 12 L18 7 L30 12 L42 7 V36 L30 41 L18 36 L6 41 Z" fill="#fff" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><path d="M18 8 V35 M30 13 V40" stroke="#d7c2ff" stroke-width="2.5"/><path d="M11 31 Q18 22 24 27 T35 18" fill="none" stroke="#ffb24d" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="1 6"/><path d="M35 13 q5 0 5 5 q0 4 -5 8 q-5 -4 -5 -8 q0 -5 5 -5 Z" fill="#ff4f9a"/></svg>`,
  trash: `<svg viewBox="0 0 48 48"><rect x="8" y="11" width="32" height="6" rx="3" fill="#fff"/><rect x="19" y="6" width="10" height="6" rx="2" fill="#fff"/><path d="M11 19 H37 L34 42 Q34 44 32 44 H16 Q14 44 14 42 Z" fill="#fff"/><path d="M19 24 L20 38 M24 24 L24 38 M29 24 L28 38" stroke="#7e8fc4" stroke-width="2.6" stroke-linecap="round"/></svg>`,
  hanger: `<g><path d="M50 30 Q50 18 60 18 Q70 18 70 28 Q70 36 60 40 L60 46 L18 76 Q12 82 20 84 H100 Q108 82 102 76 L60 46" fill="none" stroke="#c9bcd9" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g>`,
};
