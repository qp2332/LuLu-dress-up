/* ============================================================
   CHIBI DRESS-UP — ART, WAVE 2 (doubles every category)
   Uses primitives and shared shapes from art.js.
   ============================================================ */
function dotGrid(x0, y0, x1, y1, step, r, col) {
  let s = '', row = 0;
  for (let y = y0; y <= y1; y += step, row++) for (let x = x0 + (row % 2 ? step / 2 : 0); x <= x1; x += step) s += C(x.toFixed(1), y.toFixed(1), r, col, 0);
  return s;
}
function scatter(seed, n, x0, y0, x1, y1, fn) { const r = rng(seed); let s = ''; for (let i = 0; i < n; i++) s += fn(x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), i, r); return s; }
function snowflake(x, y, r, col, w = 2) { return [0, 60, 120].map(a => { const t = a * Math.PI / 180, dx = Math.cos(t) * r, dy = Math.sin(t) * r; return Ln(`M${(x - dx).toFixed(1)} ${(y - dy).toFixed(1)} L${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)}`, col, w); }).join(''); }
const GOWN = 'M168 346 Q148 420 116 512 Q158 530 200 526 Q242 530 284 512 Q252 420 232 346 Z';
const PANTS = 'M165 350 L235 350 L240 528 Q222 532 205 529 L202 392 L198 392 L195 529 Q178 532 160 528 Z';
const DRESS_A = 'M178 283 Q189 296 200 296 Q211 296 222 283 Q236 285 243 298 L238 340 L262 432 Q200 446 138 432 L162 340 L157 298 Q164 285 178 283 Z';
const MERMAID = 'M166 350 L234 350 Q238 420 222 470 Q252 512 264 532 Q200 548 136 532 Q148 512 178 470 Q162 420 166 350 Z';
const CAPE = 'M174 286 Q200 296 226 286 L272 516 Q236 532 200 528 Q164 532 128 516 Z';
const STRAPS = c => SYM(Ln('M178 284 L175 303', OL, 7) + Ln('M178 284 L175 303', c, 3.5));
const scales = (col) => { let s = ''; for (let y = 362, r = 0; y < 540; y += 12, r++) for (let x = 130 + (r % 2 ? 7 : 0); x < 272; x += 14) s += Ln(`M${x} ${y} q7 8 14 0`, col, 2); return s; };

Object.assign(ART, {
  /* ---------- TOPS ---------- */
  't-heart': { color: '#FF9ECF', draw: k => SYM(P(SL_L, k.c) + P(CUFF, k.d)) + P(TEE, k.c) + P('M160 366 Q200 374 240 366 L240 377 Q200 385 160 377 Z', k.d) + P(heart(200, 334, 20), '#fff') + P(heart(200, 334, 10), '#ff4f9a') + Ln('M180 286 Q200 304 220 286', k.d, 4.5) },
  't-polka': { color: '#FF5A5F', draw: (k, u) => SYM(patch(u + 's', SL_S, k.c, dotGrid(128, 286, 176, 344, 14, 3.5, '#fff'))) + patch(u + 'b', TEE, k.c, dotGrid(150, 292, 252, 386, 16, 4, '#fff')) + Ln('M180 286 Q200 304 220 286', '#fff', 4.5) },
  't-collar': { color: '#B98CFF', draw: k => SYM(P(SL_S, k.c) + Ln('M139 325 Q151 332 165 330', k.l, 4)) + P(TEE, k.c) + SYM(P('M200 300 Q188 298 177 286 Q168 300 178 311 Q190 318 200 306 Z', '#fff')) + C(200, 326, 3, '#fff') + C(200, 344, 3, '#fff') + C(200, 362, 3, '#fff') + bowAt(200, 302, 5, '#ff6fb5') },
  't-sparkle': { color: '#4D7CFE', draw: (k, u) => STRAPS(k.c) + patch(u, TANK, k.c, dotGrid(158, 302, 244, 382, 9, 2.4, k.l) + scatter(4, 9, 166, 310, 234, 370, (x, y) => F(star(x, y, 5, 2.2), '#fff'))) },
  't-kitty': { color: '#CDB4FF', draw: k => SYM(P(SL_S, k.d)) + P(TEE, k.c) + SYM(P('M186 326 L184 306 L198 318 Z', '#fff')) + E(200, 336, 22, 18, '#fff') + SYM(E(192, 334, 2.6, 3.2, OL, 0) + Ln('M178 340 L168 338 M178 345 L168 347', OL, 1.5)) + F('M197 341 L203 341 L200 344 Z', '#ff7f9f') + Ln('M196 346 Q198 349 200 346 Q202 349 204 346', OL, 1.6) + Ln('M180 286 Q200 304 220 286', k.d, 4.5) },
  't-ruffle': { color: '#5DE2B0', draw: k => P('M162 304 L238 304 L236 345 Q239 362 238 374 Q200 382 162 374 Q161 362 164 345 Z', k.c) + P(`M150 296 Q200 306 250 296 L252 310${scallop(148, 252, 310, 8, 9)} Z`, k.l) + flower(200, 340, 6, '#fff', '#ffd84d') + Ln('M164 366 Q200 374 236 366', k.d, 3) },

  /* ---------- JACKETS ---------- */
  'j-leather': { slot: 'jacket', color: '#3B3346', draw: k => SYM(P(SL_L, k.c) + P(CUFF, k.l) + P(JK, k.c) + P('M178 281 L194 302 L184 320 L168 292 Z', k.l) + Ln('M162 352 L178 340', '#ff6fb5', 3) + C(170, 306, 2.4, '#d8dbe8', 0) + C(160, 370, 2.4, '#d8dbe8', 0)) + Ln('M190 306 L190 384', '#ff6fb5', 2.5, 'stroke-dasharray="2 3"') },
  'j-sequin': { slot: 'jacket', color: '#FFD23F', draw: (k, u) => SYM(P(SL_L, k.c) + P(CUFF, k.d) + patch(u, JK, k.c, dotGrid(150, 282, 196, 390, 8, 2.2, k.l)) + P(star(172, 334, 8, 3.5), '#fff')) },
  'j-teddy': { slot: 'jacket', color: '#F2DCC2', draw: (k, u) => SYM(patch(u + 's', SL_L, k.c, dotGrid(124, 290, 172, 376, 9, 3, k.d)) + patch(u + 'b', JK_LONG(404), k.c, dotGrid(150, 286, 196, 406, 9, 3, k.d)) + C(184, 328, 5, k.dd) + C(184, 360, 5, k.dd)) + [[172, 284], [181, 294], [191, 299], [200, 300], [209, 299], [219, 294], [228, 284]].map(([x, y]) => C(x, y, 9, k.l)).join('') },
  'j-bolero': { slot: 'jacket', color: '#FF9ECF', draw: k => SYM(P(SL_L, k.c) + P(CUFF, k.l) + P('M178 281 Q162 284 156 298 L158 322 Q176 328 187 312 Q189 296 178 281 Z', k.c) + Ln('M159 320 Q176 326 186 311', k.l, 3)) + bowAt(200, 314, 6, k.d) },
  'j-blazer': { slot: 'jacket', color: '#4D7CFE', draw: k => SYM(P(SL_L, k.c) + P(CUFF, k.d) + P(JK, k.c) + P('M178 281 L195 304 L189 332 L174 298 Z', k.d) + P('M161 358 L184 358 L184 364 L161 364 Z', k.d) + C(186, 350, 3, '#ffd84d')) + P('M164 318 L178 318 L178 330 Q171 338 164 330 Z', '#ffd84d') + F(star(171, 326, 4, 1.8), '#fff') },

  /* ---------- BOTTOMS ---------- */
  'b-skater': { color: '#FF6FB5', draw: k => P('M166 350 L234 350 Q262 392 270 416 Q200 430 130 416 Q138 392 166 350 Z', k.c) + Ln('M184 360 Q170 392 160 422 M200 360 L200 426 M216 360 Q230 392 240 422', k.d, 2.5) + [[172, 396], [212, 404], [236, 384], [186, 380], [154, 410], [248, 410]].map(([x, y]) => F(heart(x, y, 5), '#fff')).join('') + BAND(k.d) },
  'b-maxi': { color: '#5BC0F8', draw: (k, u) => patch(u, 'M166 350 L234 350 L262 516 Q200 528 138 516 Z', k.c, scatter(8, 16, 146, 366, 254, 510, (x, y) => flower(x, y, 4.5, '#fff', '#ffd84d', 0))) + Ln('M142 506 Q200 518 258 506', k.l, 4) + BAND(k.d) },
  'b-denimskirt': { color: '#5B7FD6', draw: k => P('M166 350 L234 350 L247 414 Q200 420 153 414 Z', k.c) + Ln('M200 358 L200 416', k.d, 2.5) + Ln('M172 362 Q178 376 190 374 M228 362 Q222 376 210 374', k.d, 2.5) + Ln('M155 408 Q200 414 245 408', k.l, 3, 'stroke-dasharray="3 3"') + BAND(k.d) + C(200, 352, 3.5, '#ffd84d') },
  'b-joggers': { color: '#CDB4FF', draw: k => P('M165 350 L235 350 L236 512 L234 526 L205 526 L203 512 L202 392 L198 392 L197 512 L195 526 L166 526 L164 512 Z', k.c) + Ln('M168 362 L167 510 M232 362 L233 510', '#fff', 3.5) + P('M165 512 L196 512 L195 527 L166 527 Z', k.d) + P('M204 512 L235 512 L234 527 L205 527 Z', k.d) + BAND(k.d) + Ln('M196 358 L194 374 M204 358 L206 374', '#fff', 2.5) },
  'b-rainbowskirt': { color: '#FFFFFF', draw: (k, u) => patch(u, SKIRT, RAINBOW[0], RAINBOW.map((c, i) => `<rect x="130" y="${350 + i * 14}" width="140" height="15" fill="${c}"/>`).join('')) + BAND(k.c) + P(star(200, 352, 7, 3), '#ffd84d') },
  'b-mermaid': { color: '#5DE2B0', draw: (k, u) => patch(u, MERMAID, k.c, scales(k.d) + F('M178 470 Q148 512 136 532 Q200 548 264 532 Q252 512 222 470 Q200 482 178 470 Z', k.l, .6)) + BAND(k.d) },
  'b-flares': { color: '#FF9F43', draw: k => P('M165 350 L235 350 L238 470 L250 528 Q226 534 204 530 L202 392 L198 392 L196 530 Q174 534 150 528 L162 470 Z', k.c) + flower(176, 432, 6, '#fff', '#ffd84d') + flower(226, 470, 6, '#fff', '#ff6fb5') + flower(212, 410, 5, k.ll, '#fff') + BAND(k.d) },

  /* ---------- DRESSES ---------- */
  'd-winter': { color: '#B5A8FF', draw: k => SYM(P(SL_L, k.l) + P(CUFF, '#fff')) + P(GOWN, k.c) + [[160, 440, 8], [236, 420, 7], [196, 476, 8], [140, 494, 6], [258, 486, 7], [214, 380, 6], [178, 400, 5]].map(([x, y, r]) => snowflake(x, y, r, '#fff')).join('') + [...Array(13)].map((_, i) => { const x = 120 + i * 13.3; return C(x.toFixed(1), (520 + Math.sin(Math.PI * (x - 116) / 168) * 7).toFixed(1), 9, '#fff'); }).join('') + [...Array(13)].map((_, i) => { const x = 120 + i * 13.3; return C(x.toFixed(1), (520 + Math.sin(Math.PI * (x - 116) / 168) * 7).toFixed(1), 7.5, '#fff', 0); }).join('') + P(BODICE, k.d) + P('M164 344 Q200 353 236 344 L236 357 Q200 366 164 357 Z', '#fff') + snowflake(200, 324, 7, '#fff', 2.5) },
  'd-mermaid': { color: '#4FC3D9', draw: (k, u) => patch(u, MERMAID, k.c, scales(k.d) + F('M178 470 Q148 512 136 532 Q200 548 264 532 Q252 512 222 470 Q200 482 178 470 Z', k.l, .6)) + STRAPS('#ff9ecf') + P('M163 300 Q200 308 237 300 L235 350 Q200 357 165 350 Z', '#ff9ecf') + SYM(P('M186 318 L174 304 Q186 294 198 304 Z', '#fff') + Ln('M186 318 L182 302 M186 318 L190 300', '#ffc2dc', 1.5)) + C(200, 336, 4, '#fff') },
  'd-ballerina': { color: '#FFC2DC', draw: k => tier(350, 394, 35, 72, 10, k.l) + tier(350, 386, 35, 62, 9, '#fff') + tier(350, 380, 35, 54, 8, k.c) + STRAPS(k.c) + P('M163 300 Q200 308 237 300 L235 352 Q200 359 165 352 Z', k.c) + bowAt(200, 352, 7, k.d) + [[176, 372], [222, 368], [150, 388], [250, 386], [200, 378]].map(([x, y]) => F(star(x, y, 4, 1.7), '#fff')).join('') },
  'd-pajamas': { color: '#A8DEFF', draw: (k, u) => patch(u + 'p', PANTS, k.c, scatter(12, 14, 158, 396, 242, 522, (x, y, i) => i % 3 ? F(star(x, y, 5, 2.2), '#fff') : C(x.toFixed(1), y.toFixed(1), 2.4, '#ffd84d', 0))) + P('M160 516 L195 517 L195 529 Q178 532 160 528 Z', k.d) + P('M240 516 L205 517 L205 529 Q222 532 240 528 Z', k.d) + SYM(P(SL_L, k.c) + P(CUFF, k.d)) + patch(u + 'b', TEE, k.c, scatter(13, 10, 160, 300, 240, 378, (x, y, i) => i % 3 ? F(star(x, y, 5, 2.2), '#fff') : F(`M${x} ${y - 6} a6 6 0 1 0 6 8 a5 5 0 1 1 -6 -8 Z`, '#ffd84d'))) + Ln('M180 286 Q200 304 220 286', k.d, 5) + C(200, 316, 3, '#fff') + C(200, 340, 3, '#fff') },
  'd-strawberry': { color: '#FF5A5F', draw: (k, u) => SYM(P(SL_S, k.c)) + patch(u, DRESS_A, k.c, scatter(17, 30, 140, 300, 260, 440, (x, y) => E(x.toFixed(1), y.toFixed(1), 1.8, 3, '#ffe066', 0))) + SYM(P('M200 298 Q186 310 172 292 Q186 286 200 298 Z', '#5cc45a')) + P('M194 300 L200 288 L206 300 L200 308 Z', '#5cc45a') + Ln('M142 424 Q200 438 258 424', k.l, 4) },
  'd-starry': { color: '#2E3A7A', draw: (k, u) => SYM(E(155, 301, 18, 15, k.l)) + patch(u, DRESS_A, k.c, scatter(23, 16, 140, 296, 260, 440, (x, y, i) => i % 4 ? F(star(x, y, 4.5, 2), '#ffe066') : C(x.toFixed(1), y.toFixed(1), 2, '#fff', 0)) + F('M224 316 a9 9 0 1 0 9 12 a7 7 0 1 1 -9 -12 Z', '#fff6c4')) + P('M162 342 Q200 350 238 342 L239 354 Q200 362 161 354 Z', '#ffd84d') + Ln('M140 424 Q200 438 260 424', k.l, 3.5) },

  /* ---------- SHOES ---------- */
  's-sandal': { color: '#FFD93D', draw: k => SYM(P(SOLE, k.d) + Ln('M163 539 Q178 528 195 539', OL, 8) + Ln('M163 539 Q178 528 195 539', k.c, 4) + Ln('M168 524 L197 524', OL, 7) + Ln('M168 524 L197 524', k.c, 3) + flower(186, 533, 4, '#fff', '#ff6fb5')) },
  's-sparkle': { color: '#CDB4FF', draw: k => SYM(P('M163 533 Q179 526 196 533 Q202 541 199 550 L161 551 Q156 545 163 533 Z', k.c) + P(heart(180, 535, 5), '#ff6fb5') + F(star(168, 543, 3.5, 1.5), '#fff') + F(star(192, 544, 3, 1.3), '#fff')) },
  's-cowboy': { color: '#C98E5A', draw: k => SYM(P('M163 468 Q172 476 180 470 Q188 476 199 468 L196 534 Q202 540 199 549 L161 551 Q156 545 164 535 Z', k.c) + Ln('M170 488 Q180 500 190 488 Q180 512 170 500', k.ll, 2.5) + F(star(180, 520, 6, 2.6), '#ffd84d') + P('M159 545 L200 544 Q202 552 197 556 L162 557 Q157 553 159 545 Z', k.dd)) },
  's-lowtop': { color: '#FFFFFF', draw: (k, u) => SYM(P('M163 524 Q178 516 196 524 L197 534 Q202 540 199 548 L161 550 Q156 545 163 535 Z', k.c) + Ln('M170 526 L190 524 M171 532 L191 530', '#c9b6ff', 2.5) + patch(u, SOLE, RAINBOW[0], RAINBOW.map((c, i) => `<rect x="${156 + i * 8}" y="540" width="8.5" height="20" fill="${c}"/>`).join(''))) },
  's-snowboot': { color: '#FF9ECF', draw: k => SYM(P(SHOE_L(486), k.c) + [164, 172, 180, 188, 196].map(x => C(x, 484, 7, '#fff')).join('') + [164, 172, 180, 188, 196].map(x => C(x, 484, 5.5, '#fff', 0)).join('') + C(180, 500, 4, '#fff') + P(SOLE, k.dd)) },
  's-skates': { color: '#5BC0F8', draw: k => SYM(P(SHOE_L(490), k.c) + Ln('M171 502 L189 500 M171 512 L190 510', '#fff', 3) + Ln('M164 528 L197 526', '#fff', 4) + `<rect x="158" y="548" width="44" height="7" rx="3" fill="#c9c3d6" ${ST}/>` + C(168, 561, 7, '#ffd84d') + C(192, 561, 7, '#ff6fb5') + C(168, 561, 2.4, '#fff', 0) + C(192, 561, 2.4, '#fff', 0)) },
  's-frog': { color: '#7BD66A', draw: k => SYM(P(SHOE_L(488), k.c) + P('M162 482 L199 482 L199 493 L162 493 Z', k.d) + C(167, 530, 6, '#fff') + C(179, 528, 6, '#fff') + C(167, 531, 2.6, OL, 0) + C(179, 529, 2.6, OL, 0) + Ln('M166 541 Q174 546 182 540', OL, 2) + P(SOLE, k.dd)) },

  /* ---------- HATS ---------- */
  'h-tiara': { color: '#C9B6FF', draw: k => P('M172 92 L182 58 L194 78 L200 48 L206 78 L218 58 L228 92 Z', k.c) + P('M134 116 Q200 76 266 116 L258 126 Q200 90 142 126 Z', k.c) + Ln('M146 112 Q200 84 254 112', k.l, 3) + P(heart(200, 88, 8), '#ff6fb5') + C(168, 104, 4.5, '#5bc0f8') + C(232, 104, 4.5, '#5bc0f8') + C(182, 58, 4, '#fff') + C(218, 58, 4, '#fff') + C(200, 48, 4.5, '#ffd84d') },
  'h-party': { color: '#FF6FB5', draw: k => P('M212 94 L244 26 L270 98 Q240 106 212 94 Z', k.c) + Ln('M226 66 L252 76 M218 82 L262 94', '#ffd84d', 4) + C(236, 52, 3.5, '#fff', 0) + C(248, 86, 3.5, '#fff', 0) + [[244, 22, 10], [234, 16, 8], [254, 16, 8]].map(([x, y, r]) => C(x, y, r, '#ffd84d')).join('') },
  'h-bunny': { color: '#FFFFFF', draw: k => SYM(P('M160 100 Q144 40 160 24 Q178 38 176 98 Z', k.c) + F('M163 92 Q153 48 162 36 Q171 48 170 90 Z', '#ffb3c7')) + Ln('M108 170 Q110 92 200 86 Q290 92 292 170', OL, 10) + Ln('M108 170 Q110 92 200 86 Q290 92 292 170', k.c, 5) + bowAt(232, 92, 6, '#ff6fb5') },
  'h-cap': { color: '#FF5A5F', draw: k => P('M104 152 C100 84 150 60 200 60 C250 60 300 84 296 152 Z', k.c) + Ln('M200 62 L200 136 M150 74 Q140 110 144 140 M250 74 Q260 110 256 140', k.d, 2.5) + P('M108 148 Q200 122 292 148 Q302 168 280 170 Q200 150 120 170 Q98 168 108 148 Z', k.d) + C(200, 60, 6, k.d) + P(star(200, 108, 13, 6), '#fff') },
  'h-flowerclip': { color: '#FF9F43', draw: k => E(244, 112, 10, 5, '#5cc45a', 1, 'transform="rotate(-30 244 112)"') + E(280, 124, 10, 5, '#5cc45a', 1, 'transform="rotate(30 280 124)"') + flower(262, 112, 14, k.c, '#ffe066') + flower(240, 128, 7, k.l, '#fff') },
  'h-earmuffs': { color: '#CDB4FF', draw: k => Ln('M104 194 Q94 66 200 62 Q306 66 296 194', OL, 11) + Ln('M104 194 Q94 66 200 62 Q306 66 296 194', '#fff', 6) + SYM([[100, 190, 14], [90, 208, 14], [102, 226, 14], [114, 208, 14], [100, 208, 12]].map(([x, y, r]) => C(x, y, r, k.c)).join('') + [[100, 190, 12], [90, 208, 12], [102, 226, 12], [114, 208, 12], [100, 208, 12]].map(([x, y, r]) => C(x, y, r, k.c, 0)).join('') + C(96, 200, 3, '#fff', 0)) },
  'h-bear': { color: '#C98E5A', draw: k => SYM(C(140, 98, 22, k.c) + C(140, 98, 12, k.l, 0)) + Ln('M108 170 Q110 92 200 86 Q290 92 292 170', OL, 10) + Ln('M108 170 Q110 92 200 86 Q290 92 292 170', k.c, 5) },
  'h-starclips': { color: '#FFD23F', draw: k => P(star(140, 120, 18, 8), k.c) + P(star(262, 104, 16, 7), k.c) + P(star(282, 136, 12, 5.5), '#ff9ecf') + C(135, 115, 2.6, '#fff', 0) + C(257, 99, 2.4, '#fff', 0) },
  'h-beret': { color: '#FF5A5F', draw: k => `<ellipse cx="212" cy="96" rx="82" ry="30" fill="${k.c}" ${ST} transform="rotate(-8 212 96)"/>` + Ln('M140 112 Q210 124 286 96', k.d, 3) + P('M218 66 L222 56 L228 66 Z', k.d) + Ln('M176 84 Q210 74 248 80', k.l, 4, 'opacity=".6"') },

  /* ---------- BLING ---------- */
  'g-cateye': { slot: 'glasses', color: '#FF6FB5', draw: k => { const lens = 'M214 202 Q210 188 222 190 L262 192 Q274 184 272 198 Q268 228 240 228 Q216 228 214 202 Z'; const one = `<path d="${lens}" fill="#3b3346" fill-opacity=".78" stroke="${OL}" stroke-width="9" stroke-linejoin="round"/><path d="${lens}" fill="none" stroke="${k.c}" stroke-width="5" stroke-linejoin="round"/>` + Ln('M228 200 L238 194', '#fff', 3) + C(268, 191, 3, '#fff'); return SYM(one) + Ln('M186 204 Q200 198 214 204', k.c, 5); } },
  'g-shades': { slot: 'glasses', color: '#5BC0F8', draw: k => { const one = `<rect x="212" y="190" width="56" height="38" rx="14" fill="${k.l}" fill-opacity=".6" stroke="${OL}" stroke-width="9"/><rect x="212" y="190" width="56" height="38" rx="14" fill="none" stroke="${k.c}" stroke-width="5"/>` + Ln('M222 200 L232 196', '#fff', 3); return SYM(one) + Ln('M188 204 L212 204', k.c, 5); } },
  'g-mask': { slot: 'glasses', color: '#A66CFF', draw: k => `<path d="M118 196 Q160 168 200 196 Q240 168 282 196 Q286 234 244 238 Q214 238 200 216 Q186 238 156 238 Q114 234 118 196 Z M142 208 a18 14 0 1 0 36 0 a18 14 0 1 0 -36 0 Z M222 208 a18 14 0 1 0 36 0 a18 14 0 1 0 -36 0 Z" fill="${k.c}" fill-rule="evenodd" ${ST}/>` + C(200, 200, 4, '#ffd84d') + P('M276 196 Q300 160 290 128 Q314 160 284 204 Z', '#ff9ecf') + F(star(130, 222, 4, 1.7), '#fff') },
  'n-bowtie': { slot: 'neck', color: '#FF4F9A', draw: k => bowAt(200, 294, 12, k.c) + C(193, 289, 1.8, '#fff', 0) + C(207, 289, 1.8, '#fff', 0) },
  'n-lei': { slot: 'neck', color: '#FF9ECF', draw: k => [...Array(7)].map((_, i) => { const t = i / 6; return flower(175 + 50 * t, 286 + 112 * t * (1 - t), 5.5, [k.c, '#fff', '#ffd84d'][i % 3], '#ff9f43'); }).join('') },
  'n-stars': { slot: 'neck', color: '#FFD23F', draw: k => Ln('M182 287 Q200 314 218 287', '#f4c542', 2.5) + P(star(190, 306, 6, 2.6), k.c) + P(star(200, 315, 8, 3.4), k.c) + P(star(210, 306, 6, 2.6), k.c) },
  'w-angel': { slot: 'back', color: '#FFFFFF', draw: k => SYM(P('M198 316 C160 250 96 236 84 270 C78 296 96 312 120 318 C100 330 104 350 128 350 C116 366 132 380 156 370 C170 364 190 344 198 332 Z', k.c) + Ln('M120 290 Q150 300 180 312 M124 334 Q156 334 186 326 M150 360 Q170 348 192 336', k.d, 2.5)) },
  'w-dragon': { slot: 'back', color: '#7BD66A', draw: k => SYM(P('M198 318 Q170 246 118 232 L128 258 Q98 246 72 256 L92 278 Q62 280 46 302 Q76 298 90 318 Q108 298 126 322 Q144 304 160 330 Q176 316 198 334 Z', k.c) + Ln('M194 322 L120 238 M194 326 L76 260 M194 330 L50 302', k.d, 2.5) + C(118, 232, 4, k.l)) },
  'w-starcape': { slot: 'back', color: '#7B5BFF', draw: (k, u) => patch(u, CAPE, k.c, scatter(31, 18, 124, 300, 276, 520, (x, y, i) => F(star(x, y, i % 3 ? 5 : 8, i % 3 ? 2.2 : 3.4), '#ffe066'))) },
  'i-purse': { slot: 'hand', color: '#FF6FB5', draw: k => Ln('M262 384 Q262 368 272 370 Q286 374 284 398', k.d, 3.5) + P(heart(278, 414, 17), k.c) + C(278, 402, 3.5, '#ffd84d') + F(star(272, 418, 4, 1.7), '#fff') + HAND },
  'i-bouquet': { slot: 'hand', color: '#FF9ECF', draw: k => Ln('M258 392 L262 340 M258 392 L280 346 M258 392 L250 350 M258 392 L272 326', '#4caf50', 3) + E(244, 360, 8, 4, '#5cc45a', 1, 'transform="rotate(-40 244 360)"') + E(286, 364, 8, 4, '#5cc45a', 1, 'transform="rotate(40 286 364)"') + flower(250, 348, 7, k.l, '#ffd84d') + flower(282, 346, 8, '#fff', '#ff9f43') + flower(272, 326, 8, '#ffd84d', '#fff') + flower(262, 342, 9, k.c, '#ffe066') + P('M248 368 L270 368 L264 392 L254 392 Z', '#fff') + HAND },
  'i-lollipop': { slot: 'hand', color: '#FF6FB5', draw: k => Ln('M259 394 L278 326', OL, 7) + Ln('M259 394 L278 326', '#fff', 3.5) + C(282, 306, 24, k.c) + Ln('M282 306 m-4 0 a4 4 0 0 1 8 0 a8 8 0 0 1 -16 0 a12 12 0 0 1 24 0 a16 16 0 0 1 -32 0', '#fff', 3.5) + E(272, 294, 5, 3, '#fff', 0, 'opacity=".7"') + HAND },
  'i-umbrella': { slot: 'hand', color: '#5BC0F8', draw: k => Ln('M259 388 L300 248', OL, 6) + Ln('M259 388 L300 248', '#c9c3d6', 2.5) + P('M244 254 Q300 172 356 254 Q342 246 328 254 Q314 246 300 254 Q286 246 272 254 Q258 246 244 254 Z', k.c) + Ln('M300 254 L300 200 M272 254 Q280 212 300 196 M328 254 Q320 212 300 196', k.d, 2) + C(262, 226, 3, '#fff', 0) + C(338, 228, 3, '#fff', 0) + C(300, 214, 3, '#fff', 0) + C(300, 190, 4, k.d) + HAND },
  'i-cupcake': { slot: 'hand', color: '#FF9ECF', draw: k => P('M245 358 L273 358 L268 386 L250 386 Z', '#ffd84d') + Ln('M252 360 L254 384 M259 360 L259 384 M266 360 L264 384', '#e0b020', 2) + C(250, 352, 9, k.c) + C(268, 352, 9, k.c) + C(259, 340, 11, k.c) + C(259, 340, 9, k.c, 0) + C(250, 352, 7, k.c, 0) + C(268, 352, 7, k.c, 0) + C(260, 326, 5, '#ff4f5f') + [[252, 344, '#5bc0f8'], [266, 346, '#ffd84d'], [258, 352, '#7bd66a']].map(([x, y, c]) => `<rect x="${x}" y="${y}" width="6" height="2.6" rx="1.3" fill="${c}" transform="rotate(${x % 2 ? 30 : -30} ${x} ${y})"/>`).join('') + HAND },

  /* ---------- PETS ---------- */
  'p-panda': { color: '#FFFFFF', draw: k => C(306, 478, 10, '#3b3346') + C(354, 478, 10, '#3b3346') + E(330, 540, 26, 23, k.c) + E(319, 561, 9, 6, '#3b3346') + E(341, 561, 9, 6, '#3b3346') + E(330, 500, 30, 25, k.c) + SYM(E(318, 502, 8, 10, '#3b3346', 0, 'transform="rotate(25 318 502)"') + C(319, 501, 3.4, '#fff', 0) + C(319.5, 501.5, 1.8, OL, 0) + E(312, 514, 4, 2.5, '#ff9fb6', 0, 'opacity=".7"'), 330) + E(330, 511, 4.5, 3.2, OL, 0) + Ln('M325 517 Q330 521 335 517', OL, 2) },
  'p-chick': { color: '#FFD93D', draw: k => Ln('M320 556 L317 567 M340 556 L343 567', '#ff9f43', 3.5) + E(330, 528, 30, 33, k.c) + SYM(E(302, 534, 8, 14, k.d, 1, 'transform="rotate(20 302 534)"'), 330) + Ln('M330 496 Q326 484 318 488 M330 496 Q334 482 342 486', k.d, 3) + SYM(E(320, 522, 4, 5, OL, 0) + C(318.6, 520.5, 1.5, '#fff', 0) + E(314, 532, 5, 3, '#ff9fb6', 0, 'opacity=".6"'), 330) + P('M324 529 L336 529 L330 537 Z', '#ff9f43') },
  'p-fox': { color: '#FF9F43', draw: k => P('M350 556 Q392 548 386 498 Q384 478 370 476 Q376 520 346 538 Z', k.c) + P('M371 477 Q385 479 387 500 Q378 494 371 477 Z', '#fff') + E(330, 540, 26, 23, k.c) + E(330, 538, 12, 14, '#fff', 0) + E(319, 561, 8, 6, k.dd) + E(341, 561, 8, 6, k.dd) + SYM(P('M308 490 L304 458 L326 478 Z', k.c) + F('M308 482 L306 467 L318 477 Z', '#3b3346'), 330) + E(330, 500, 30, 25, k.c) + F('M304 503 Q312 524 330 524 Q348 524 356 503 Q344 512 330 508 Q316 512 304 503 Z', '#fff') + SYM(E(319, 499, 4.5, 5.5, OL, 0) + C(317.5, 497, 1.6, '#fff', 0), 330) + E(330, 510, 4, 3, OL, 0) + Ln('M325 515 Q330 519 335 515', OL, 2) },
  'p-dino': { color: '#7BD66A', draw: k => P('M350 552 Q390 558 398 530 Q380 542 348 536 Z', k.c) + [[306, 482], [302, 502], [304, 522], [322, 470], [334, 468], [346, 472]].map(([x, y]) => P(`M${x - 6} ${y + 4} L${x} ${y - 9} L${x + 6} ${y + 4} Z`, k.l)).join('') + E(328, 540, 28, 24, k.c) + E(330, 546, 16, 15, '#fff3c4', 0) + E(316, 562, 9, 6, k.c) + E(342, 562, 9, 6, k.c) + E(334, 496, 28, 24, k.c) + E(314, 528, 5, 8, k.c) + E(346, 528, 5, 8, k.c) + E(324, 494, 4.5, 5.5, OL, 0) + E(344, 494, 4.5, 5.5, OL, 0) + C(322.5, 492, 1.6, '#fff', 0) + C(342.5, 492, 1.6, '#fff', 0) + Ln('M326 508 Q334 514 342 508', OL, 2) + E(318, 504, 4, 2.5, '#ff9fb6', 0, 'opacity=".6"') + E(350, 504, 4, 2.5, '#ff9fb6', 0, 'opacity=".6"') },
  'p-penguin': { color: '#3B3346', draw: k => E(320, 564, 8, 4, '#ff9f43') + E(340, 564, 8, 4, '#ff9f43') + SYM(E(304, 532, 7, 16, k.c, 1, 'transform="rotate(18 304 532)"'), 330) + E(330, 530, 27, 34, k.c) + E(330, 540, 19, 23, '#fff', 0) + E(330, 508, 19, 14, '#fff', 0) + SYM(E(322, 506, 3.5, 4.5, OL, 0) + C(321, 504.5, 1.3, '#fff', 0) + E(317, 514, 4, 2.5, '#ff9fb6', 0, 'opacity=".6"'), 330) + P('M325 512 L335 512 L330 519 Z', '#ff9f43') },
});

/* ---------- PLACES ---------- */
function fish(x, y, s, col, flip) { const g = C(x + 6 * s, y - 2 * s, 1.6 * s, OL, 0); const body = E(x, y, 14 * s, 9 * s, col, 0) + F(`M${x - 12 * s} ${y} L${x - 24 * s} ${y - 8 * s} L${x - 24 * s} ${y + 8 * s} Z`, col) + g; return flip ? MIR(body, x) : body; }
function lolli(x, y, r, col) { return `<rect x="${x - 4}" y="${y}" width="8" height="${620 - y}" fill="#fff"/>` + C(x, y, r, col, 0) + Ln(`M${x} ${y} m-${r * .2} 0 a${r * .2} ${r * .2} 0 0 1 ${r * .4} 0 a${r * .45} ${r * .45} 0 0 1 -${r * .85} 0 a${r * .7} ${r * .7} 0 0 1 ${r * 1.35} 0`, '#fff', r * .12, 'opacity=".85"'); }
function leaf(x, y, s, rot, col) { return `<path d="M0 -10 Q8 -4 0 10 Q-8 -4 0 -10 Z" fill="${col}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(0)}) scale(${s})"/>`; }
Object.assign(SCENES, {
  ocean(u) {
    let d = grad('g' + u, '#62d4ea', '#1f73ad');
    d += F('M220 0 L300 0 L420 620 L260 620 Z', '#fff', .08) + F('M480 0 L540 0 L620 620 L470 620 Z', '#fff', .08);
    d += F('M0 520 Q200 490 400 520 T800 520 V620 H0 Z', '#f3d9a4');
    d += [[90, 600], [140, 600], [690, 600], [740, 600]].map(([x, y], i) => Ln(`M${x} ${y} Q${x - 20} ${y - 60} ${x} ${y - 120} Q${x + 20} ${y - 180} ${x} ${y - 240}`, i % 2 ? '#3fae6a' : '#5cc45a', 14)).join('');
    d += Ln('M620 560 L620 470 M620 520 L590 480 M620 500 L650 450 M590 480 L580 455 M650 450 L668 440', '#ff8fa8', 12);
    d += fish(240, 200, 1.2, '#ffd84d') + fish(560, 300, 1, '#ff9f43', 1) + fish(180, 380, .9, '#ff6fb5', 1) + fish(650, 150, 1.1, '#c9b6ff');
    d += scatter(9, 16, 40, 40, 760, 480, (x, y, i, r) => `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(3 + r() * 8).toFixed(1)}" fill="none" stroke="#fff" stroke-width="2.5" opacity=".6"/>`);
    d += F(star(200, 560, 18, 8), '#ff9f43') + E(520, 586, 14, 9, '#ffc2dc', 0);
    return d;
  },
  candy(u) {
    let d = grad('g' + u, '#ffd6f0', '#fff0d6');
    d += cloud(120, 110, .9, '#ffc2e2') + cloud(520, 80, .8, '#d6ccff');
    d += E(160, 520, 260, 120, '#c9f0d8', 0) + E(640, 520, 260, 120, '#ffd6a8', 0);
    d += lolli(110, 330, 52, '#ff6fb5') + lolli(700, 300, 46, '#a66cff') + lolli(600, 400, 30, '#5bc0f8');
    d += `<rect x="226" y="290" width="14" height="330" fill="#fff"/>` + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => F(`M226 ${300 + i * 34} L240 ${292 + i * 34} L240 ${306 + i * 34} L226 ${314 + i * 34} Z`, '#ff5a5f')).join('') + Ln('M233 290 Q233 250 262 250 Q290 250 290 278', '#fff', 14) + Ln('M233 290 Q233 250 262 250 Q290 250 290 278', '#ff5a5f', 14, 'stroke-dasharray="10 10"');
    d += F('M0 500 Q100 480 200 500 T400 500 T600 500 T800 500 V620 H0 Z', '#ffb3d9') + F('M0 500 Q100 480 200 500 T400 500 T600 500 T800 500 L800 512 Q700 528 600 512 T400 512 T200 512 T0 512 Z', '#fff', .7);
    d += scatter(14, 40, 10, 520, 790, 610, (x, y, i) => `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="10" height="3.5" rx="1.7" fill="${SPARK_C[i % 5]}" transform="rotate(${(i * 37) % 180} ${x.toFixed(0)} ${y.toFixed(0)})"/>`);
    return d;
  },
  garden(u) {
    let d = grad('g' + u, '#bfe9ff', '#f0fbff') + C(680, 100, 40, '#ffe066', 0) + cloud(140, 90, .9);
    d += '<rect y="470" width="800" height="150" fill="#8fd47f"/>';
    for (let x = 0; x < 800; x += 36) d += F(`M${x + 4} 500 L${x + 4} 420 L${x + 16} 406 L${x + 28} 420 L${x + 28} 500 Z`, '#fff');
    d += '<rect y="440" width="800" height="10" fill="#fff"/><rect y="476" width="800" height="10" fill="#fff"/>';
    const big = (x, y, col) => Ln(`M${x} 620 Q${x - 10} ${y + 80} ${x} ${y}`, '#4caf50', 8) + E(x - 18, y + 70, 16, 7, '#5cc45a', 0, `transform="rotate(-30 ${x - 18} ${y + 70})"`) + flower(x, y, 24, col, '#ffd84d', 0);
    d += big(90, 330, '#ff9ecf') + big(160, 400, '#c9b6ff') + big(700, 320, '#ffd84d') + big(630, 410, '#ff8fa8');
    const bfly = (x, y, col) => E(x - 9, y - 6, 10, 8, col, 0) + E(x + 9, y - 6, 10, 8, col, 0) + E(x - 7, y + 6, 7, 6, col, 0) + E(x + 7, y + 6, 7, 6, col, 0) + E(x, y, 2.5, 9, '#3b3346', 0);
    d += bfly(260, 180, '#ff9f43') + bfly(560, 240, '#a66cff') + bfly(420, 120, '#5bc0f8');
    d += scatter(19, 24, 0, 510, 800, 612, (x, y, i) => flower(x, y, 5, ['#fff', '#ff9ecf', '#ffd84d'][i % 3], '#ff9f43', 0));
    d += E(520, 560, 22, 13, '#ff5a5f', 0) + `<rect x="514" y="560" width="12" height="20" rx="4" fill="#fff4e0"/>` + C(512, 556, 3, '#fff', 0) + C(526, 552, 3, '#fff', 0);
    return d;
  },
  autumn(u) {
    let d = grad('g' + u, '#ffd8a8', '#fff3e0') + cloud(420, 90, .8);
    const atree = (x, y, s) => `<rect x="${x - 10 * s}" y="${y - 90 * s}" width="${20 * s}" height="${92 * s}" rx="${6 * s}" fill="#9a6a45"/>` + C(x - 38 * s, y - 96 * s, 36 * s, '#ff9f43', 0) + C(x + 38 * s, y - 96 * s, 36 * s, '#ff6b4a', 0) + C(x, y - 124 * s, 52 * s, '#ffb347', 0);
    d += E(200, 520, 380, 140, '#f6c98a', 0) + E(660, 520, 360, 150, '#eeb874', 0) + '<rect y="500" width="800" height="120" fill="#e8b46b"/>';
    d += atree(110, 480, 1.2) + atree(700, 490, 1.3);
    d += scatter(27, 34, 0, 60, 800, 610, (x, y, i, r) => leaf(x, y, 1 + r(), r() * 360, ['#ff9f43', '#ff6b4a', '#ffd84d', '#c96a3a'][i % 4]));
    const pumpkin = (x, y, s) => E(x - 12 * s, y, 16 * s, 18 * s, '#ff8c2e', 0) + E(x + 12 * s, y, 16 * s, 18 * s, '#ff8c2e', 0) + E(x, y, 16 * s, 20 * s, '#ffa040', 0) + `<rect x="${x - 3 * s}" y="${y - 28 * s}" width="${6 * s}" height="${12 * s}" rx="2" fill="#6b8e3a"/>`;
    d += pumpkin(180, 560, 1.2) + pumpkin(620, 570, 1) + pumpkin(660, 580, .7);
    return d;
  },
});
const SPARK_C = ['#ff6fb5', '#ffd84d', '#a66cff', '#5bc0f8', '#7bd66a'];
