/* ============================================================
   LUNA'S HOUSE — decorate a kitchen, a bedroom and a bathroom.
   Tap a thing in the drawer to put it in the room. Drag it anywhere:
   little things land on tables and shelves, dolls sit in seats, snacks get eaten.
   Tap a thing in the room to use it. Saved in state.house.
   ============================================================ */
const House = (() => {
  const FLOOR = 420;
  const ROOMS = { kitchen: { k: 'k', icon: 'stove', color: '#FFE07A', name: 'Kitchen' }, bedroom: { k: 'b', icon: 'bed', color: '#FFB3DA', name: 'Bedroom' }, bathroom: { k: 'B', icon: 'tub', color: '#9ED8F5', name: 'Bathroom' },
    playground: { k: 'p', icon: 'swings', color: '#BDEBB4', name: 'Playground', w: 1800 } };
  const INSIDE = ['kitchen', 'bedroom', 'bathroom'];
  const yard = () => H.room === 'playground', W = () => ROOMS[H.room].w || 1000;
  const HTABS = [
    { id: 'ride', color: '#D7C2FF', icon: 'swings', only: ['playground'] },
    { id: 'big', color: '#FFC59A', icon: { kitchen: 'fridge', bedroom: 'wardrobe', bathroom: 'toilet', playground: 'appletree' } },
    { id: 'small', color: '#C9BFFF', icon: { kitchen: 'toaster', bedroom: 'teddy', bathroom: 'duck', playground: 'bucket' } },
    { id: 'food', color: '#FFE07A', icon: { kitchen: 'cupcake', playground: 'icecream' }, only: ['kitchen', 'playground'] },
    { id: 'wall', color: '#A8DEFF', icon: { kitchen: 'window', bedroom: 'window', bathroom: 'window', playground: 'kite' } },
    { id: 'friends', color: '#FFB3DA' },
    { id: 'paint', color: '#BDEBB4' },
  ];
  const WALLC = ['#FFE3F1', '#FFC2DC', '#E9DDFF', '#CFEAFF', '#C9F5E4', '#DDF5C8', '#FFF3C4', '#FFDCC2', '#FFFFFF', '#B9A8E0', '#7FB8E8', '#FF9ECF'];
  const FLOORC = ['#F4CFA4', '#D9A066', '#B07A4F', '#FFC2DC', '#CDB4FF', '#A8DEFF', '#A8EBCB', '#FFE07A', '#F3EEF8', '#C9C3D6'];
  const PETS = Object.keys(ART).filter(i => i.startsWith('p-'));
  const CH = .46, PS = .66;
  const svg = $('#room'), drawer = gridEl;
  let H, drag = null, sel = null, busy = new Map(), happyN = new Set(), blinkOn = false, lastPaint = 'wall', suppressClick = false;

  /* ---------- state ---------- */
  let nn = Date.now() % 1e9;
  const I = (id, x, y, more) => Object.assign({ n: ++nn, id, x, y }, more);
  function starter() {
    const table = I('table', 740, 604), counter = I('counter', 552, 474), night = I('nightstand', 76, 474), bath = I('bathsink', 660, 474), bed = I('bed', 232, 500), tub = I('tub', 190, 520);
    return {
      room: 'kitchen', tab: 'big', rooms: {
        kitchen: { wall: 'dots', wallC: '#FFF3C4', floor: 'checker', floorC: '#FFC2DC', items: [I('window', 262, 268), I('clock', 552, 232), I('fridge', 82, 474), I('sink', 262, 474), I('stove', 418, 474), counter, table, I('toaster', 530, 321, { p: counter.n }), I('fruitbowl', 790, 492, { p: table.n }), I('doll', 560, 620)] },
        bedroom: { wall: 'stars', wallC: '#E9DDFF', floor: 'wood', floorC: '#F4CFA4', items: [I('roundrug', 560, 620, { c: '#A8DEFF' }), I('window', 500, 290), I('picture', 232, 236), night, bed, I('wardrobe', 860, 476), I('lamp', 76, 384, { p: night.n }), I('doll', 560, 596), I('p-kitty', 690, 604)] },
        bathroom: { wall: 'tiles', wallC: '#CFEAFF', floor: 'tile', floorC: '#C9F5E4'.replace('C9F5E4', 'A8EBCB'), items: [I('mirror', 660, 282), I('mat', 480, 610), I('window', 190, 262, { c: '#5BC0F8' }), tub, I('toilet', 450, 474), bath, I('duck', 252, 418, { p: tub.n }), I('soap', 720, 348, { p: bath.n }), I('doll', 600, 604)] },
      },
    };
  }
  function parkStarter() {
    const sw = I('swings', 330, 508), pic = I('picnictable', 1070, 494);
    return { wall: 'sunny', floor: 'meadow', wallC: '#fff', floorC: '#fff', items: [I('hotairballoon', 1180, 236), I('suncloud', 640, 150), I('butterfly', 560, 330), I('pond', 1540, 612), sw, I('slide', 720, 500), pic, I('appletree', 1330, 480), I('icecreamcart', 1540, 480), I('basket', 1080, 392, { p: pic.n }), I('seesaw', 1070, 622), I('ball', 560, 622), I('doll', 330, 508, { p: sw.n, sit: 1 }), I('p-puppy', 640, 618)] };
  }
  function ensure() { // adds what is missing and never touches a room she already decorated
    const h = state.house;
    if (!h || !h.rooms) state.house = starter();
    H = state.house; let fresh = null;
    for (const r in ROOMS) if (!H.rooms[r] || !Array.isArray(H.rooms[r].items)) H.rooms[r] = r === 'playground' ? parkStarter() : (fresh = fresh || starter()).rooms[r];
    if (!ROOMS[H.room]) H.room = 'kitchen';
    for (const r in ROOMS) H.rooms[r].items = H.rooms[r].items.filter(i => def(i.id));
  }
  const room = () => H.rooms[H.room];
  const items = () => room().items;
  const get = n => items().find(i => i.n === n);
  const kids = it => items().filter(i => i.p === it.n);

  /* ---------- definitions (furniture, pets and dolls share one shape) ---------- */
  const petDef = {};
  function def(id) {
    if (HOUSE[id]) return HOUSE[id];
    if (id === 'doll' || id === 'luna') return { name: id === 'luna' ? NAME : 'My doll', kind: 'char', w: 110, h: 226, max: 1, act: 'char' };
    if (ART[id] && id.startsWith('p-')) return petDef[id] || (petDef[id] = { name: id.slice(2), kind: 'pet', w: 64, h: 82, c: ART[id].color, max: 1, act: 'pet' });
    return null;
  }
  const layer = it => ({ wall: 0, rug: 1 })[def(it.id).kind] ?? 2;
  const seatsOf = d => d.seats || (d.seat ? [d.seat] : []);
  const rider = (it, i) => items().find(c => c.p === it.n && c.sit === i + 1 && !(drag && drag.it === c));
  const seatPos = c => { const f = get(c.p), q = seatsOf(def(f.id))[c.sit - 1] || seatsOf(def(f.id))[0]; return { f, q, x: f.x + q.x, y: f.y + q.y }; };
  const loose = d => d.kind === 'small' || d.kind === 'food' || d.kind === 'pet';

  /* ---------- drawing ---------- */
  const noIds = s => s.replace(/ id="(L-[A-Za-z]+|dollBreath|dollRoot|lunaChar)"/g, '');
  function charArt(id) { return id === 'luna' ? noIds(lunaChibi()) : noIds(dollRoot.innerHTML); }
  // doll art: feet at (200,556), hips at y=388, chin at y=276
  function drawChar(it, seat) {
    const cls = ['hib', 'hchar', happyN.has(it.n) ? 'happy' : '', blinkOn ? 'blink' : '', seat && seat.m === 'tuck' ? 'sleep' : ''].join(' ');
    const u = uid(), A = { sit: 392, tuck: 300, bath: 296 };
    let g, extra = '';
    if (!seat || seat.m === 'stand') g = `<g transform="scale(${CH}) translate(-200 -556)">${charArt(it.id)}</g>`;
    else {
      const cut = A[seat.m];
      g = `<g transform="scale(${CH}) translate(-200 ${-cut + 4})"><clipPath id="k${u}"><rect x="-200" y="-200" width="800" height="${200 + cut}"/></clipPath><g clip-path="url(#k${u})">${charArt(it.id)}</g></g>`;
      if (seat.m === 'sit' && !seat.noLegs) { const f = it.id === 'luna' ? '#A7C0E3' : 'var(--skin)', s = it.id === 'luna' ? '#FFB3CB' : '#fff'; extra = SYM(HR(2, -5, 15, 40, 7, f) + E(10, 37, 10, 7, s), 0); }
      if (seat.m === 'tuck') extra = [[34, -92, 1], [50, -112, .75], [62, -130, .5]].map(([x, y, s], i) => `<g class="h-zz" style="animation-delay:${i * .5}s">${HT(x, y, s, Ln('M-8 -8 H8 L-8 8 H8', OL, 9) + Ln('M-8 -8 H8 L-8 8 H8', '#fff', 5))}</g>`).join('');
    }
    return { body: `<g class="${cls}">${g}</g>`, extra };
  }
  const colr = it => it.c || def(it.id).c;
  function drawPart(it, part) {
    const d = def(it.id), on = !!it.on !== !!busy.get(it.n), fn = d[part]; // busy flips the look while an action plays
    return fn ? fn(cs(colr(it)), on, uid(), it.i || 0) : '';
  }
  function drawIt(it, atX = it.x, atY = it.y) {
    const d = def(it.id), open = `<g class="hi" data-n="${it.n}" transform="translate(${atX.toFixed(1)} ${atY.toFixed(1)})">`;
    if (d.kind === 'char') return open + `<ellipse cx="0" cy="-1" rx="46" ry="7" fill="${OL}" opacity=".14"/>` + drawChar(it).body + '</g>';
    if (d.kind === 'pet') return open + `<rect x="-36" y="-80" width="72" height="82" fill="transparent"/><g class="hib"><g transform="scale(${PS}) translate(-330 -567)">${ART[it.id].draw(cs(colr(it)), uid())}</g></g></g>`;
    let pad = '';
    if (d.kind !== 'big' && d.kind !== 'rug') { const w = Math.max(d.w, 62), h = Math.max(Math.min(d.h, 200), 58); pad = `<rect x="${-w / 2}" y="${-(d.h + h) / 2}" width="${w}" height="${h}" fill="transparent"/>`; }
    const run = busy.get(it.n) && d.cls ? ' ' + d.cls : '';
    const S = seatsOf(d), who = S.map((q, i) => rider(it, i));
    let s = open + pad + `<g class="hib${run}">` + drawPart(it, 'draw');
    if (d.move) return s + moving(d, cs(colr(it)), S, i => who[i] ? seated(who[i], S[i]) : '', rides.get(it.n) || rest(it)) + '<g class="mvend"></g>' + drawPart(it, 'front') + '</g></g>';
    const legs = [];
    who.forEach((c, i) => {
      if (!c) return; const q = S[i];
      if (def(c.id).kind === 'pet') { s += seated(c, q); return; }
      const a = drawChar(c, q); s += `<g data-n="${c.n}" transform="translate(${q.x} ${q.y})">${a.body}</g>`;
      legs.push(q.m === 'sit' ? `<g data-n="${c.n}"><g transform="translate(${q.x} ${q.y + 6})">${a.extra}</g></g>` : `<g transform="translate(${q.x} ${q.y})">${a.extra}</g>`);
    });
    s += drawPart(it, 'front') + legs.join('');
    if (who[0] && it.id === 'tub' && !it.on) s += suds([[-90, -102, 13], [-66, -108, 15], [-40, -98, 14], [-14, -94, 15], [12, -98, 14], [38, -106, 15], [66, -104, 14], [92, -102, 11]]);
    return s + '</g></g>';
  }
  function petBody(c) { return `<rect x="-36" y="-80" width="72" height="82" fill="transparent"/><g class="hib"><g transform="scale(${PS}) translate(-330 -567)">${ART[c.id].draw(cs(colr(c)), uid())}</g></g>`; }
  function seated(c, q) { // a rider in a seat, legs in front
    if (def(c.id).kind === 'pet') return `<g data-n="${c.n}" transform="translate(${q.x} ${q.y + (q.m === 'bath' ? 22 : 4)})">${petBody(c)}</g>`;
    const a = drawChar(c, q); return `<g data-n="${c.n}"><g transform="translate(${q.x} ${q.y})">${a.body}</g>` + (q.m === 'sit' ? `<g transform="translate(${q.x} ${q.y + 6})">${a.extra}</g>` : '') + '</g>';
  }

  /* ---------- rides: how each one moves. e = energy 0..1, ph = phase, run = 0..1 along a path ---------- */
  const rides = new Map(), D = Math.PI / 180;
  const rest = it => { const l = rider(it, 0), r = rider(it, 1); return { e: 0, ph: 0, run: null, rest: l && !r ? -14 : r && !l ? 14 : -14, d: def(it.id) }; };
  const motion = {
    swing: (d, m, r) => { const q = d.seats[m]; return `rotate(${(r.e * 54 * Math.sin(r.ph)).toFixed(2)} ${q.px} ${q.py})`; },
    seesaw: (d, m, r) => { const k = Math.min(1, r.e * 2.4); return `rotate(${((r.rest || -14) * (1 - k) + 15 * k * Math.sin(r.ph)).toFixed(2)} 0 -58)`; },
    merry: (d, m, r) => { const mid = String(m)[0] === 'p', a = r.ph + (mid ? m.slice(1) * 60 : m * 120 + 30) * D, R = mid ? 140 : 88, z = Math.sin(a); return `translate(${(Math.cos(a) * R).toFixed(1)} ${(z * (mid ? 25 : 14)).toFixed(1)})` + (mid ? '' : ` scale(${(.95 + z * .07).toFixed(3)})`); },
    bounce: (d, m, r) => `translate(0 ${(-Math.abs(Math.sin(r.ph + m * 1.1)) * d.lift * r.e).toFixed(1)})`,
    spring: (d, m, r) => `rotate(${(17 * r.e * Math.sin(r.ph)).toFixed(2)} 0 -14)`,
    path: (d, m, r) => { if (r.run == null) return ''; const P = d.path, q = d.seats[0]; let i = 1; while (i < P.length - 1 && P[i][0] < r.run) i++; const a = P[i - 1], b = P[i], k = clampN((r.run - a[0]) / (b[0] - a[0]), 0, 1), v = j => a[j] + (b[j] - a[j]) * k; return `translate(${(v(1) - q.x).toFixed(1)} ${(v(2) - q.y).toFixed(1)}) rotate(${v(3).toFixed(1)} ${q.x} ${q.y})`; },
  };
  const SPEED = { swing: 2.5, seesaw: 3.1, bounce: 4.6, spring: 7.5 };
  function moving(d, k, S, body, r) {
    let s = ''; for (let i = 0; i < (d.mids || 0); i++) s += `<g class="mv" data-m="p${i}" transform="${motion[d.move](d, 'p' + i, r)}">${d.mid(k, i)}</g>`;
    S.forEach((q, i) => { s += `<g class="mv" data-m="${i}" transform="${motion[d.move](d, i, r)}">${d.seatBack ? d.seatBack(k, i) : ''}${body(i)}${d.seatFront ? d.seatFront(k, i) : ''}</g>`; });
    return s;
  }
  function whole(id, c) { const d = HOUSE[id], k = cs(c || d.c); return d.draw(k, false, uid(), 0) + (d.move ? moving(d, k, d.seats, () => '', { e: 0, ph: 0, run: null }) : '') + (d.front ? d.front(k, false, uid(), 0) : ''); }
  let raf = 0, lastT = 0;
  function push(it, soft) { // one tap = one push; keep tapping to go higher
    const d = def(it.id); let r = rides.get(it.n); if (!r) { r = rest(it); rides.set(it.n, r); }
    r.rest = rest(it).rest;
    if (d.move === 'path') { if (r.run == null || r.run > .9) { r.run = 0; r.said = 0; r.e = 1; tone(330, .1, { to: 500, vol: .1 }); [0, .22, .44, .66].forEach((w, i) => tone(360 + i * 60, .06, { type: 'square', vol: .035, when: w })); } }
    else {
      const was = r.e; r.e = Math.min(1, r.e + (soft ? .3 : .24)); if (was < .02) r.ph = 0;
      tone(300 + r.e * 260, .22, { to: 520 + r.e * 420, vol: .1 });
      if (r.e >= .98 && was < .98) { say(d.move === 'swing' ? pick([`So high, ${NAME}!`, 'Wheee! I can touch the clouds!']) : pick(d.yell), true); [523, 659, 784, 1047].forEach((f, i) => tone(f, .16, { type: 'triangle', vol: .07, when: i * .07 })); }
      else if (Math.random() < .35) say(pick(d.yell));
    }
    if (!raf) { lastT = performance.now(); raf = requestAnimationFrame(tick); }
  }
  function tick(now) {
    raf = 0; const dt = Math.min(.05, (now - lastT) / 1000); lastT = now;
    if (MODE !== 'house') { rides.clear(); return; }
    for (const [n, r] of rides) {
      const it = get(n); if (!it) { rides.delete(n); continue; }
      const d = r.d, was = r.ph, sit = seatsOf(d).map((q, i) => rider(it, i)).filter(Boolean);
      if (d.move === 'path') {
        r.run += dt / d.dur;
        if (it.id === 'slide' && r.run > .52 && !r.said) { r.said = 1; tone(900, .9, { to: 220, vol: .12 }); if (sit.length) say(pick(d.yell), true); }
        if (r.run >= 1) { const q = d.seats[0]; r.run = null; r.e = 0; if (sit.length) { sparkRoom(it.x + q.x, it.y + q.y - 40, 10); if (it.id !== 'slide') say(pick(d.yell), true); } tone(200, .14, { to: 520, vol: .12 }); }
      } else {
        r.ph += dt * (d.move === 'merry' ? r.e * 4.4 : SPEED[d.move]); r.e = Math.max(0, r.e - dt * (d.move === 'swing' ? .038 : .055)); if (r.e < .03 && d.move !== 'merry') r.e = Math.max(0, r.e - dt * .1);
        const half = Math.floor(r.ph / Math.PI) !== Math.floor(was / Math.PI);
        if (half && r.e > .1) { if (d.move === 'bounce') tone(170, .22, { to: 420 + r.e * 260, vol: .06 + r.e * .06 }); else if (d.move === 'swing') tone(210, .42, { to: 330 + r.e * 200, vol: .03 + r.e * .05 }); else if (d.move === 'seesaw') tone(150, .1, { to: 90, vol: .12 }); else if (d.move === 'spring') tone(300, .08, { to: 460, vol: .05 }); else tone(520, .1, { type: 'triangle', to: 660, vol: .05 }); }
        if (d.move === 'swing' && r.e > .72 && Math.random() < .3) seatsOf(d).forEach((q, i) => { if (!rider(it, i)) return; const a = r.e * 54 * Math.sin(r.ph) * D, L = q.y - q.py; sparkRoom(it.x + q.px - Math.sin(a) * L, it.y + q.py + Math.cos(a) * L + 20, 1); });
      }
      const g = svg.querySelector(`.hi[data-n="${n}"] > .hib`);
      if (g) {
        const ms = [...g.querySelectorAll(':scope > .mv')]; ms.forEach(m => { const v = m.dataset.m; m.setAttribute('transform', motion[d.move](d, v[0] === 'p' ? v : +v, r)); });
        ms.forEach(m => m.querySelectorAll('.hchar').forEach(c => c.classList.toggle('happy', r.e > .2)));
        if (d.move === 'merry') { const z = m => Math.sin(r.ph + (m.dataset.m[0] === 'p' ? m.dataset.m.slice(1) * 60 : m.dataset.m * 120 + 30) * D), o = ms.slice().sort((a, b) => z(a) - z(b)); if (o.some((m, i) => m !== ms[i])) { const end = g.querySelector(':scope > .mvend'); o.forEach(m => g.insertBefore(m, end)); } }
      }
      if (r.e <= 0 && r.run == null) rides.delete(n);
    }
    if (rides.size) raf = requestAnimationFrame(tick);
  }
  function withKids(it) { return drawIt(it) + kids(it).filter(k => !k.sit).map(drawIt0).join(''); }
  const drawIt0 = i => drawIt(i);
  function roomSvg(r) { // walls and floor, or sky and ground
    if (YSKY[r.wall] && r.floorC === '#fff') return YSKY[r.wall](uid()) + (YGROUND[r.floor] || YGROUND.grass)();
    const u = uid(), w = cs(r.wallC), f = cs(r.floorC);
    return `<rect x="-900" y="-900" width="2800" height="1330" fill="${r.wallC}"/>` + (HWALLS[r.wall] || HWALLS.plain)(w, u)
      + `<rect x="-900" y="${FLOOR}" width="2800" height="700" fill="${r.floorC}"/>` + (HFLOORS[r.floor] || HFLOORS.wood)(f, u + 'f')
      + `<rect x="-900" y="${FLOOR - 13}" width="2800" height="15" fill="#fff"/><rect x="-900" y="${FLOOR + 2}" width="2800" height="8" fill="${OL}" opacity=".08"/>`;
  }
  function order() {
    const roots = items().filter(i => !i.p || !get(i.p)), rank = new Map(items().map((i, n) => [i, n]));
    return roots.sort((a, b) => layer(a) - layer(b) || (layer(a) === 2 ? a.y - b.y : 0) || rank.get(a) - rank.get(b));
  }
  function paintRoom() { $('#rBg').innerHTML = roomSvg(room()); }
  function paintItems() {
    const moving = drag && drag.live ? drag.it : null;
    $('#rItems').innerHTML = order().filter(i => i !== moving).map(i => drawIt(i) + kids(i).filter(k => !k.sit && k !== moving).map(drawIt0).join('')).join('');
    $('#rDrag').innerHTML = moving ? withKids(moving) : '';
    paintLight();
  }
  function paintLight() {
    const dark = items().some(i => i.id === 'ceiling' && i.on) || (yard() && room().wall === 'night');
    const u = uid(), glows = items().filter(i => i.on && def(i.id).glow).map(i => { const [x, y, r] = def(i.id).glow; return `<circle cx="${i.x + x}" cy="${i.y + y}" r="${r * (dark ? 1.35 : 1)}" fill="url(#hg${u})"/>`; }).join('');
    $('#rLight').innerHTML = `<defs><radialGradient id="hg${u}"><stop offset="0" stop-color="#fff3a8" stop-opacity=".75"/><stop offset="1" stop-color="#fff3a8" stop-opacity="0"/></radialGradient></defs>` + (dark ? `<rect x="-900" y="-900" width="3800" height="2100" fill="#1d1550" opacity="${yard() ? .2 : .5}"/>` : '') + glows;
  }

  /* ---------- drawer: tabs, colors, things ---------- */
  const list = tab => Object.entries(HOUSE).filter(([, d]) => d.in.includes(ROOMS[H.room].k) && (tab === 'ride' ? d.ride : tab === 'big' ? (d.kind === 'big' && !d.ride) || d.kind === 'rug' : d.kind === tab)).sort((a, b) => a[1].in.length - b[1].in.length).map(([id]) => id);
  function thumb(id) {
    const d = def(id);
    if (d.kind === 'char') return `<svg viewBox="40 40 320 530">${charArt(id)}</svg>`;
    if (d.kind === 'pet') return `<svg viewBox="276 444 116 128">${ART[id].draw(cs(d.c), uid())}</svg>`;
    const w = d.w + 14, top = d.h + 12, m = Math.max(w, top + 6);
    return `<svg viewBox="${-m / 2} ${-(top + m - 6) / 2} ${m} ${m}">${id === 'ceiling' ? clip('t' + uid(), 'M-60 -118 H60 V12 H-60 Z', d.draw(cs(d.c), false, uid(), 0)) : whole(id)}</svg>`;
  }
  function tabs() { return HTABS.filter(t => !t.only || t.only.includes(H.room)); }
  function renderTabsH() {
    if (!tabs().some(t => t.id === H.tab)) H.tab = tabs()[0].id;
    tabsEl.innerHTML = '';
    for (const t of tabs()) {
      const b = mk('button', 'tab' + (H.tab === t.id ? ' on' : '')); b.style.setProperty('--tc', t.color); b.setAttribute('aria-label', t.id);
      b.innerHTML = t.id === 'friends' ? `<svg viewBox="92 70 216 216" style="overflow:hidden">${charArt('doll')}</svg>` : t.id === 'paint' ? `<svg viewBox="0 0 100 100">${HR(14, 12, 60, 26, 9, '#ff7eb6') + Ln('M74 25 H88 V50 H48 V60', OL, 6) + HR(41, 60, 14, 32, 6, WOOD) + F('M22 38 q2 14 6 0 Z M40 38 q4 24 9 0 Z', '#ff7eb6')}</svg>` : thumb(typeof t.icon === 'string' ? t.icon : t.icon[H.room]);
      b.addEventListener('click', () => { if (H.tab === t.id) return; H.tab = t.id; sel = null; save(); sfx.tab(); renderDrawer(); });
      tabsEl.append(b);
    }
    $('#rooms').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.r === H.room));
  }
  function renderDrawer() {
    renderTabsH();
    const t = HTABS.find(x => x.id === H.tab);
    for (const el of [wardrobe, panel]) { el.style.setProperty('--tc', t.color); el.style.setProperty('--pc', sh(t.color, .82)); }
    drawer.innerHTML = '';
    if (t.id === 'paint') {
      for (const [kind, set] of yard() ? [['wall', YSKY], ['floor', YGROUND]] : [['wall', HWALLS], ['floor', HFLOORS]]) for (const p in set) {
        const b = mk('button', 'item scene' + (room()[kind] === p ? ' on' : '')); b.setAttribute('aria-label', p + ' ' + kind); b.dataset.k = kind; b.dataset.p = p;
        const c = room()[kind + 'C'];
        b.innerHTML = yard() ? `<svg viewBox="${kind === 'wall' ? '760 -20 460 460' : '200 430 260 260'}" preserveAspectRatio="xMidYMid slice">${set[p](uid())}</svg>` : kind === 'wall' ? `<svg viewBox="${p === 'rainbow' ? '0 -30 1000 1000' : '0 0 190 190'}" preserveAspectRatio="xMidYMid slice"><rect x="-900" y="-900" width="2800" height="2800" fill="${c}"/>${set[p](cs(c), uid())}</svg>` : `<svg viewBox="0 430 180 180" preserveAspectRatio="xMidYMid slice"><rect x="0" y="400" width="400" height="300" fill="${c}"/>${set[p](cs(c), uid())}</svg>`;
        b.addEventListener('click', () => { pushUndo(); room()[kind] = p; lastPaint = kind; paintRoom(); save(); renderDrawer(); sfx.whoosh(); sparkRoom(cam + 500, kind === 'wall' ? 200 : 530, 14); });
        drawer.append(b);
      }
    } else for (const id of t.id === 'friends' ? ['doll', 'luna', ...PETS] : list(t.id)) {
      const b = mk('button', 'item'); b.dataset.h = id; b.setAttribute('aria-label', def(id).name); b.innerHTML = thumb(id);
      b.addEventListener('click', () => { if (suppressClick) { suppressClick = false; return; } tapDrawer(id, b); });
      b.addEventListener('pointerdown', e => { suppressClick = false; pull = { id, x: e.clientX, y: e.clientY, pid: e.pointerId }; });
      drawer.append(b);
    }
    marks(); renderSw();
  }
  function marks() { drawer.querySelectorAll('[data-h]').forEach(b => { const d = def(b.dataset.h); b.classList.toggle('on', d.max === 1 && items().some(i => i.id === b.dataset.h)); }); }
  function renderSw() {
    swEl.innerHTML = '';
    let colors, cur, set;
    if (H.tab === 'paint' && yard()) return;
    if (H.tab === 'paint') { colors = lastPaint === 'wall' ? WALLC : FLOORC; cur = room()[lastPaint + 'C']; set = c => { room()[lastPaint + 'C'] = c; paintRoom(); renderDrawer(); }; }
    else {
      const it = sel && get(sel); if (!it || !def(it.id).c) return;
      colors = PALETTE; cur = colr(it); set = c => { it.c = c; paintItems(); hop(it, 'h-pop'); renderSw(); };
    }
    for (const c of colors) {
      const b = mk('button', 'sw' + (c.toLowerCase() === String(cur).toLowerCase() ? ' on' : '')); b.style.background = c; b.setAttribute('aria-label', 'color ' + c);
      b.addEventListener('click', () => { pushUndo(); set(c); save(); sfx.swatch(); });
      swEl.append(b);
    }
  }
  function choose(it) { sel = it ? it.n : null; renderSw(); }

  /* ---------- finding a good spot ---------- */
  const box = (it, x = it.x, y = it.y) => { const d = def(it.id); return [x - d.w / 2, y - d.h, x + d.w / 2, y]; };
  const over = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
  function tops(except) { // every flat top in the room, in room coordinates
    const out = [];
    for (const f of items()) { if (except && (f === except || f.p === except.n)) continue; const d = def(f.id); if (d.surf && !seatsOf(d).some((q, i) => q.m === 'sit' && rider(f, i))) for (const [a, b, y] of d.surf) out.push({ f, a: f.x + a, b: f.x + b, y: f.y + y }); }
    return out;
  }
  function spot(id, wide) {
    const d = def(id), fake = { id }, others = items().filter(i => layer(i) === (d.kind === 'wall' ? 0 : d.kind === 'rug' ? 1 : 2) && !i.sit);
    let best = null;
    const see = x => yard() && !wide ? Math.max(0, cam + 40 + d.w / 2 - x, x - (cam + 960 - d.w / 2)) * 40 : 0;
    const test = (x, y, extra, p) => { const b = box(fake, x, y); let s = extra + see(x) + (d.kind === 'big' ? 0 : Math.random() * 120); for (const o of others) if (o.n !== p) s += over(b, box(o)); if (d.kind === 'wall') for (const o of items()) if (def(o.id).kind === 'big') s += over(b, box(o)) * .9; if (!best || s < best.s) best = { s, x, y, p }; };
    if (loose(d)) {
      for (const t of tops()) for (let x = t.a + Math.min(d.w / 2, (t.b - t.a) / 2); x <= t.b - Math.min(d.w / 2, (t.b - t.a) / 2) + 1; x += 14) test(x, t.y, (t.b - t.a < d.w ? 900 : 0) + (d.kind === 'pet' ? 4000 : 0) + (def(t.f.id).kind === 'wall' && d.kind === 'food' ? 500 : 0) + (t.f.y + 0 - t.y > 220 ? 700 : 0), t.f.n);
      for (let x = 90; x <= W() - 90; x += 40) test(x, 620, 300);
    } else if (d.kind === 'wall') { for (let x = d.w / 2 + 20; x <= W() - d.w / 2 - 20; x += 25) for (const y of d.top ? [128] : [Math.max(d.h + 30, 190), 290]) test(x, y, y === 290 ? 60 : 0); }
    else if (d.kind === 'char') for (let x = 120; x <= W() - 120; x += 40) test(x, 616, Math.abs(x - cam - 500) * .5);
    else { for (let x = d.w / 2 + 10; x <= W() - d.w / 2 - 10; x += 20) { test(x, 474, 0); test(x, 610, d.kind === 'rug' ? Math.abs(x - cam - 500) - 900 : yard() ? 700 : 1500 + (d.h > 200 ? 9000 : 0)); } }
    return best;
  }

  /* ---------- putting in / taking out ---------- */
  function add(id, x, y, p) { const it = I(id, x, y, p ? { p } : null); items().push(it); return it; }
  function full(id) { const d = def(id), same = items().filter(i => i.id === id).length; return same >= (d.max || (d.kind === 'big' || d.kind === 'rug' ? 2 : 5)) || items().length >= 60; }
  function tapDrawer(id, b) {
    const now = performance.now(); if (lastTap.id === 'h' + id && now - lastTap.t < 380) return; lastTap = { id: 'h' + id, t: now };
    b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
    const d = def(id), there = items().filter(i => i.id === id);
    if (d.max === 1 && there.length) { pushUndo(); remove(there[0]); sfx.off(); save(); return; }
    if (full(id)) { b.classList.remove('pop'); b.classList.add('wiggle'); setTimeout(() => b.classList.remove('wiggle'), 420); there.forEach(i => hop(i, 'h-pop')); tone(300, .12, { to: 220, vol: .1 }); return; }
    pushUndo();
    const s = spot(id), it = add(id, s.x, s.y, s.p);
    if (yard()) panTo(it); paintItems(); choose(it); marks(); save(); fall(it, 60);
    if (d.kind === 'pet') petSound(id); else sfx.pop();
    say(d.name + '!', true); sparkRoom(it.x, it.y - d.h / 2, 8);
  }
  function remove(it) {
    const k = kids(it); room().items = items().filter(i => i !== it);
    k.forEach(c => { if (c.sit) { c.x = it.x + (seatsOf(def(it.id))[c.sit - 1] || { x: 0 }).x; c.sit = 0; c.y = Math.min(632, it.y + 14); } delete c.p; settle(c); });
    if (sel === it.n) choose(null);
    busy.delete(it.n); paintItems(); marks();
  }
  function clearRoom(btn) {
    btn.classList.remove('wiggle'); void btn.offsetWidth; btn.classList.add('wiggle');
    if (!items().length) return;
    pushUndo(); room().items = []; choose(null); paintItems(); marks(); save();
    tone(500, .25, { to: 120, vol: .16 }); say('All cleaned up! Undo brings it back.', true);
    for (let i = 0; i < 6; i++) setTimeout(() => sparkRoom(cam + 120 + i * 150, 300 + (i % 2) * 180, 7), i * 60);
  }

  /* ---------- landing after a drop ---------- */
  const clampN = (v, a, b) => Math.max(a, Math.min(b, v));
  function shift(it, x, y) { const dx = x - it.x, dy = y - it.y; it.x = x; it.y = y; kids(it).forEach(k => { if (!k.sit) shift(k, k.x + dx, k.y + dy); }); }
  function inFront(it, y) { // never let a toy or doll vanish behind furniture
    let yy = y; const d = def(it.id);
    for (const f of items()) { const q = def(f.id); if (f === it || q.kind !== 'big') continue; if (it.x > f.x - q.w / 2 - d.w * .2 && it.x < f.x + q.w / 2 + d.w * .2 && yy <= f.y && f.y - q.h < yy) yy = Math.max(yy, f.y + 6); }
    return Math.min(yy, 634);
  }
  function settle(it) { // returns how far it falls
    const d = def(it.id), was = it.y; let x = clampN(it.x, Math.min(d.w / 2, 60), W() - Math.min(d.w / 2, 60)), y = it.y;
    delete it.p; it.sit = 0;
    if (d.kind === 'wall') { y = d.top ? clampN(y, 100, 260) : clampN(y, d.h + 8, FLOOR - 16); x = clampN(it.x, d.w / 2, W() - d.w / 2); }
    else if (d.kind === 'rug') y = clampN(y, 500, 636);
    else if (d.kind === 'big') y = clampN(y, 452, 634);
    else {
      let best = null;
      if (loose(d)) for (const t of tops(it)) { if (x < t.a - 8 || x > t.b + 8) continue; const gap = t.y - y; if (gap > -44 && (!best || gap < best.gap) && (gap < 44 || y < FLOOR)) best = { gap, t }; }
      if (best) { it.p = best.t.f.n; x = clampN(x, best.t.a + 8, best.t.b - 8); y = best.t.y; }
      else y = inFront(Object.assign({}, it, { x }), clampN(y, d.kind === 'char' ? 480 : 456, 632));
    }
    shift(it, x, y);
    return y - was;
  }
  function node(it) { return svg.querySelector(`.hi[data-n="${it.n}"] > .hib`) || svg.querySelector(`[data-n="${it.n}"] .hib`); }
  function fall(it, dist) {
    const e = node(it); if (!e || !e.animate || Math.abs(dist) < 3) return;
    const t = clampN(Math.sqrt(Math.abs(dist)) * 24, 120, 480);
    e.animate([{ transform: `translateY(${-dist}px)`, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: 'translateY(0)', offset: .72 }, { transform: 'translateY(-9px)', offset: .86 }, { transform: 'translateY(0)' }], { duration: t * 1.4 });
  }
  function hop(it, cls) { const e = node(it); if (!e) return; e.classList.remove(cls); void e.getBBox(); e.classList.add(cls); setTimeout(() => e.classList.remove(cls), 700); }

  /* ---------- touch: drag, drop, tap ---------- */
  let pull = null;
  function at(cx, cy) { const q = svg.createSVGPoint(); q.x = cx; q.y = cy; return q.matrixTransform(svg.getScreenCTM().inverse()); }
  function toStage(x, y) { const q = svg.createSVGPoint(); q.x = x; q.y = y; const s = q.matrixTransform(svg.getScreenCTM()), r = stage.getBoundingClientRect(); return { x: s.x - r.left, y: s.y - r.top }; }
  function sparkRoom(x, y, n = 10, shape) { const q = toStage(x, y); for (let i = 0; i < n; i++) sparkEl(q.x, q.y, shape || (Math.random() < .75 ? 'star' : 'heart'), pick(SPARK), 90); }
  function lift(e) { // the finger has moved: pick the thing up
    const it = drag.it, d = def(it.id), p = at(e.clientX, e.clientY);
    if (drag.before) { undoStack.push(drag.before); if (undoStack.length > 40) undoStack.shift(); }
    if (it.sit || drag.fresh) { it.x = p.x; it.y = p.y + (d.kind === 'char' ? 130 : d.h / 2); }
    drag.home = { x: it.x, y: it.y, p: it.p }; delete it.p; it.sit = 0;
    items().push(items().splice(items().indexOf(it), 1)[0]);
    drag.live = true; drag.x0 = p.x; drag.y0 = p.y; drag.ix = it.x; drag.iy = it.y; busy.delete(it.n);
    document.body.classList.add('hdrag'); choose(it); paintItems(); tone(520, .09, { to: 760, vol: .12 });
  }
  /* the park is wider than the screen: swipe the grass, use the arrows, or carry something to the edge */
  let cam = 0, camRAF = 0, pan = null;
  function setCam(x) { cam = yard() ? clampN(x, 0, W() - 1000) : 0; svg.setAttribute('viewBox', `${cam.toFixed(1)} 0 1000 640`); if (yard()) { $('#goL').classList.toggle('end', cam < 4); $('#goR').classList.toggle('end', cam > W() - 1004); } }
  function glide(to) { cancelAnimationFrame(camRAF); const a = cam, b = clampN(to, 0, W() - 1000), t0 = performance.now(); const f = t => { const k = Math.min(1, (t - t0) / 420); setCam(a + (b - a) * (1 - (1 - k) ** 3)); if (k < 1) camRAF = requestAnimationFrame(f); }; camRAF = requestAnimationFrame(f); }
  function panTo(it) { const d = def(it.id); if (it.x - d.w / 2 < cam + 10 || it.x + d.w / 2 > cam + 990) glide(it.x - 500); }
  $('#goL').addEventListener('click', () => { sfx.tab(); glide(cam - 480); }); $('#goR').addEventListener('click', () => { sfx.tab(); glide(cam + 480); });
  setInterval(() => {
    if (!drag || !drag.live || drag.lx == null || !yard()) return; const r = stage.getBoundingClientRect(), t = bTrash.getBoundingClientRect();
    if (drag.ly > r.bottom || (Math.abs(drag.lx - t.left - 30) < 110 && Math.abs(drag.ly - t.top - 30) < 120)) return;
    const dir = drag.lx < r.left + 70 ? -1 : drag.lx > r.right - 70 ? 1 : 0; if (!dir) return; setCam(cam + dir * 13); moveDrag(drag.lx, drag.ly);
  }, 30);
  svg.addEventListener('pointerdown', e => {
    if (MODE !== 'house' || document.body.classList.contains('show') || drag) return;
    const g = e.target.closest('[data-n]'), it = g && get(+g.dataset.n);
    if (!it) { if (H.tab !== 'paint') choose(null); if (yard() && !pan) { cancelAnimationFrame(camRAF); pan = { pid: e.pointerId, x: e.clientX, cam, k: svg.getScreenCTM().a }; } return; }
    drag = { it, pid: e.pointerId, cx: e.clientX, cy: e.clientY, before: JSON.stringify(state) };
    try { svg.setPointerCapture(e.pointerId); } catch (err) { }
  });
  document.addEventListener('pointermove', e => {
    if (pan && e.pointerId === pan.pid && !drag) { setCam(pan.cam - (e.clientX - pan.x) / pan.k); return; }
    if (pull && e.pointerId === pull.pid && !drag && MODE === 'house') { // pulling something up out of the drawer
      const dx = e.clientX - pull.x, dy = e.clientY - pull.y;
      if (matchMedia('(orientation: landscape)').matches && dy < -16 && Math.abs(dy) > Math.abs(dx) * 1.1) {
        const { id, pid } = pull; pull = null; suppressClick = true;
        if (full(id)) return;
        const before = JSON.stringify(state), q = at(e.clientX, e.clientY);
        drag = { it: add(id, q.x, q.y), pid, before, fresh: true }; lift(e);
        try { svg.setPointerCapture(pid); } catch (err) { }
      }
      return;
    }
    if (!drag || e.pointerId !== drag.pid) return;
    if (!drag.live) { if (Math.hypot(e.clientX - drag.cx, e.clientY - drag.cy) < 13) return; lift(e); }
    moveDrag(e.clientX, e.clientY);
  });
  function moveDrag(cx, cy) {
    const p = at(cx, cy), it = drag.it;
    shift(it, drag.ix + p.x - drag.x0, drag.iy + p.y - drag.y0); drag.lx = cx; drag.ly = cy;
    $('#rDrag').setAttribute('transform', `translate(${(p.x - drag.x0).toFixed(1)} ${(p.y - drag.y0).toFixed(1)})`);
    bTrash.classList.toggle('hot', overTrash());
  }
  function overTrash() { const r = bTrash.getBoundingClientRect(); return drag.lx > r.left - 26 && drag.lx < r.right + 26 && drag.ly > r.top - 26 && drag.ly < r.bottom + 26; }
  function putBack() { return overTrash() || drag.ly > wardrobe.getBoundingClientRect().top + 36; }
  function finish(e, cancelled) {
    if (pull && e && !cancelled && !drag && e.pointerId === pull.pid && Math.hypot(e.clientX - pull.x, e.clientY - pull.y) < 14) { const t = drawer.querySelector(`[data-h="${pull.id}"]`); if (t) tapDrawer(pull.id, t); } // the click that follows is ignored by the double-tap guard
    pull = null; if (!e || (pan && e.pointerId === pan.pid)) pan = null; setTimeout(() => { suppressClick = false; }, 60);
    if (!drag || (e && e.pointerId !== drag.pid)) return;
    const { it, live } = drag, gone = live && !cancelled && drag.lx != null && putBack(), home = drag.home;
    drag = null; $('#rDrag').setAttribute('transform', ''); document.body.classList.remove('hdrag'); bTrash.classList.remove('hot');
    if (!live) { if (!cancelled) use(it); return; }
    if (gone) { remove(it); save(); sfx.off(); say('Bye bye!', false); return; }
    drop(it, home); save();
  }
  document.addEventListener('pointerup', e => finish(e), true);
  document.addEventListener('pointercancel', e => finish(e, true), true);
  addEventListener('blur', () => finish(null, true));

  function face(c) { // where a doll's or pet's mouth is
    if (c.sit) { const o = seatPos(c); return { x: o.x, y: o.y - (def(c.id).kind === 'pet' ? 40 : ({ sit: 74, tuck: 34, bath: 32, stand: 158 })[o.q.m]) }; }
    return def(c.id).kind === 'char' ? { x: c.x, y: c.y - 158 } : { x: c.x, y: c.y - 44 };
  }
  function drop(it, home) {
    const d = def(it.id), mid = { x: it.x, y: it.y - d.h / 2 };
    if (d.kind === 'food' || d.care) {
      const who = items().filter(i => ['char', 'pet'].includes(def(i.id).kind)).map(c => { const f = face(c); return { c, f, r: Math.hypot(f.x - mid.x, f.y - mid.y) }; }).sort((a, b) => a.r - b.r)[0];
      if (who && who.r < (def(who.c.id).kind === 'char' ? 82 : 58)) return d.kind === 'food' ? eat(it, who) : care(it, who, d.care, home);
    }
    if (d.kind === 'char' || d.kind === 'pet') { // sit, bathe, sleep, ride
      const free = [];
      for (const f of items()) { const q = def(f.id); if (f === it || (d.kind === 'pet' && !q.ride && f.id !== 'bench')) continue;
        seatsOf(q).forEach((seat, i) => { if (rider(f, i)) return; const dx = f.x + seat.x - it.x, inside = q.ride && Math.abs(f.x - it.x) < q.w / 2 && mid.y > f.y - q.h - 30 && mid.y < f.y + 20; let r = Math.hypot(dx, (f.y + seat.y - 40 - mid.y) * .8); if (inside) r *= .45; if ((inside || Math.abs(dx) < Math.max(62, q.seats ? 0 : q.w * .42)) && r < 125) free.push({ f, q, seat, i, r }); }); }
      const s = free.sort((a, b) => a.r - b.r)[0];
      if (s) {
        it.p = s.f.n; it.sit = s.i + 1; it.x = s.f.x + s.seat.x; it.y = s.f.y; paintItems(); hop(it, 'h-pop');
        const m = s.seat.m, id = s.f.id;
        if (s.q.move) { push(s.f, true); if (d.kind === 'pet') petSound(it.id); const v = face(it); sparkRoom(v.x, v.y, 8); return; }
        if (d.kind === 'pet') { petSound(it.id); return; }
        if (s.q.ride) { sfx.pop(); if (m === 'bath') snd.water(); smile(it, 1600); say(pick(s.q.yell), true); return; }
        if (m === 'tuck') { snd.lullaby(); say('Night night!', true); }
        else if (m === 'bath') { snd.water(); say('Bath time! Splish splash!', true); smile(it, 1800); }
        else if (id === 'shower') { snd.shower(); s.f.on = true; paintItems(); say('Scrub a dub dub!', true); smile(it, 1800); }
        else if (id === 'rockinghorse') { use(s.f); say('Giddy up!', true); }
        else { sfx.pop(); smile(it, 1200); if (id === 'toilet' || id === 'potty') say('Potty time!', true); }
        const f = face(it); sparkRoom(f.x, f.y, 8); return;
      }
    }
    const dist = settle(it); paintItems(); fall(it, dist); hopSound(d, dist);
  }
  function hopSound(d, dist) { setTimeout(() => d.kind === 'big' ? tone(170, .12, { to: 90, vol: .2 }) : tone(420, .09, { to: 260, vol: .14 }), clampN(Math.sqrt(Math.max(0, dist)) * 24, 30, 340)); }
  function smile(c, ms) { happyN.add(c.n); paintItems(); setTimeout(() => { happyN.delete(c.n); if (MODE === 'house' && !(drag && drag.live)) paintItems(); }, ms); }
  function eat(it, who) {
    remove(it); smile(who.c, 1500); hop(who.c, 'h-chomp'); snd.munch();
    for (let i = 0; i < 3; i++) setTimeout(() => sparkRoom(who.f.x, who.f.y, 4, 'heart'), i * 170);
    setTimeout(() => say(pick(['Yummy!', 'Mmm, so good!', 'More please!', `Thank you, ${NAME}!`, 'Nom nom nom!']), true), 480);
  }
  function care(it, who, kind, home) {
    Object.assign(it, { x: home.x, y: home.y }); if (home.p && get(home.p)) it.p = home.p; else settle(it);
    paintItems(); smile(who.c, 1700); hop(who.c, 'h-chomp');
    const q = toStage(who.f.x, who.f.y);
    if (kind === 'teeth') { snd.brush(); setTimeout(() => { sparkRoom(who.f.x, who.f.y, 8); say('Sparkly teeth!', true); }, 500); }
    else if (kind === 'wind') { snd.wind(); fxWind(q.x + 40, q.y - 30); fxWind(q.x + 40, q.y - 50); say('All dry!', true); }
    else if (kind === 'brush') { snd.brush(); sparkRoom(who.f.x, who.f.y - 40, 9); say('So pretty!', true); }
    else { snd.squish(); for (let i = 0; i < 14; i++) pt(q.x + rnd(-50, 50), q.y + rnd(-60, 30), svgp(bub(10, 10, 8)), rnd(-30, 30), rnd(-110, -40), 1.1, rnd(14, 30)); say('Squeaky clean!', true); }
  }

  /* ---------- sounds (all short, so nothing can get stuck on) ---------- */
  const seq = (fs, gap, o) => fs.forEach((f, i) => tone(f, (o && o.d) || .16, Object.assign({ type: 'triangle', vol: .09, when: i * gap }, o)));
  const snd = {
    door() { tone(180, .16, { to: 320, vol: .13 }); noise('sizzle', .08); }, drawer() { noise('sizzle', .12); tone(240, .08, { vol: .1, when: .1 }); }, lid() { tone(700, .07, { to: 1000, vol: .1 }); tone(420, .08, { vol: .1, when: .09 }); },
    knock() { tone(230, .06, { type: 'square', vol: .06 }); tone(200, .06, { type: 'square', vol: .06, when: .12 }); }, clink() { tone(2100, .1, { type: 'triangle', vol: .08 }); tone(2600, .14, { type: 'triangle', vol: .06, when: .08 }); }, click() { tone(1500, .03, { type: 'square', vol: .05 }); },
    water() { noise('shower', 1.1); }, shower() { noise('shower', 1.5); }, swish() { noise('shower', 1.8); seq([300, 340, 300, 340], .4, { type: 'sine', vol: .06 }); }, wash() { noise('shower', 2); seq([140, 170, 140, 170, 140, 170], .33, { type: 'sine', vol: .12 }); }, wind() { noise('dryer', 1.1); },
    oven() { noise('sizzle', .5); setTimeout(() => seq([1568, 1568, 2093], .13), 900); }, micro() { tone(220, 1, { vol: .06 }); setTimeout(() => seq([1760, 1760, 1760], .16), 1000); }, toast() { setTimeout(() => { tone(300, .14, { to: 1200, vol: .16 }); tone(1900, .16, { type: 'triangle', vol: .07, when: .1 }); }, 650); }, sizzle() { noise('sizzle', 1.2); tone(300, .2, { to: 800, vol: .1, when: .3 }); },
    blend() { tone(150, 1.3, { type: 'sawtooth', to: 260, vol: .045 }); noise('dryer', 1.2); }, whistle() { noise('sizzle', .7); tone(900, .9, { to: 1900, vol: .07, when: .5 }); }, bubble() { [0, .15, .32, .45, .62, .8, 1].forEach(w => tone(rnd(260, 420), .09, { to: 700, vol: .1, when: w })); },
    sweep() { noise('sizzle', .16); setTimeout(() => noise('sizzle', .16), 260); }, squish() { sfx2.squish(); }, pop() { sfx.pop(); }, crunch() { [0, .12, .26].forEach(w => setTimeout(() => noise('sizzle', .05), w * 1000)); }, munch() { [0, .16, .32, .48].forEach((w, i) => { tone(i % 2 ? 210 : 260, .08, { to: 140, type: 'square', vol: .06, when: w }); setTimeout(() => noise('sizzle', .05), w * 1000); }); },
    boing() { tone(200, .3, { to: 620, vol: .16 }); tone(560, .2, { to: 260, vol: .1, when: .24 }); }, magic() { seq([784, 988, 1175, 1568, 1976], .07); }, squeak() { tone(900, .1, { to: 1500, vol: .11 }); tone(1500, .1, { to: 900, vol: .09, when: .12 }); }, ring() { for (let i = 0; i < 10; i++) tone(i % 2 ? 1760 : 1480, .07, { type: 'triangle', vol: .09, when: i * .09 }); },
    beep() { tone(520, .13, { type: 'square', vol: .05 }); tone(520, .16, { type: 'square', vol: .05, when: .2 }); }, whee() { tone(500, .4, { to: 1400, vol: .1 }); }, coin() { tone(988, .08, { type: 'square', vol: .05 }); tone(1319, .25, { type: 'square', vol: .05, when: .08 }); }, tv() { tone(1200, .05, { vol: .08 }); seq([523, 659, 784, 659, 1047], .13, { when: 0 }); },
    gallop() { for (let i = 0; i < 5; i++) { tone(300, .05, { type: 'square', vol: .06, when: i * .36 }); tone(240, .05, { type: 'square', vol: .06, when: i * .36 + .11 }); } }, lullaby() { [[659, 0], [784, .5], [659, 1], [784, 1.5], [659, 2], [784, 2.3], [1047, 2.6], [988, 3]].forEach(([f, w]) => tone(f, .5, { type: 'sine', vol: .1, when: w })); },
    flush() { noise('shower', 1.5); tone(420, 1.4, { to: 90, vol: .12 }); }, brush() { [0, .14, .28, .42].forEach(w => setTimeout(() => noise('spray', .07), w * 1000)); }, plunge() { tone(180, .12, { to: 90, vol: .2 }); tone(140, .16, { to: 420, vol: .18, when: .22 }); }, quack() { tone(620, .13, { type: 'sawtooth', to: 380, vol: .06 }); tone(620, .16, { type: 'sawtooth', to: 340, vol: .06, when: .19 }); },
    jingle() { [784, 988, 1175, 988, 1319, 1175].forEach((f, i) => tone(f, .16, { type: 'triangle', vol: .08, when: i * .13 })); }, party() { [523, 659, 784, 659, 698, 880, 1047, 880, 784, 659, 587, 523].forEach((f, i) => { tone(f, .2, { type: 'triangle', vol: .08, when: i * .26 }); if (i % 2 === 0) tone(i % 4 ? 196 : 131, .16, { vol: .14, when: i * .26 }); }); }, ribbit() { tone(190, .1, { type: 'square', to: 300, vol: .06 }); tone(190, .16, { type: 'square', to: 340, vol: .06, when: .15 }); }, tweet() { [0, .14, .28].forEach(w => tone(2100, .1, { to: 2900, vol: .06, when: w })); },
    ding() { tone(1568, .3, { type: 'triangle', vol: .1 }); }, tick() { for (let i = 0; i < 6; i++) tone(i % 2 ? 1100 : 1500, .03, { type: 'square', vol: .04, when: i * .2 }); }, roll() { for (let i = 0; i < 9; i++) tone(300 + i * 30, .04, { vol: .08, when: i * .06 }); },
  };

  /* ---------- tapping a thing uses it ---------- */
  function run(it, ms, then) { busy.set(it.n, 1); paintItems(); setTimeout(() => { busy.delete(it.n); if (then) then(); if (MODE === 'house' && !(drag && drag.live)) paintItems(); }, ms); }
  function use(it) {
    const d = def(it.id); choose(it); if (busy.has(it.n)) return;
    if ((d.act === 'char' || d.act === 'pet') && it.sit && def(get(it.p).id).move) { push(get(it.p)); return; }
    if (d.act === 'ride') { push(it); return; }
    if (d.act === 'char') {
      if (it.sit && seatPos(it).q.m === 'tuck') { const f = get(it.p); it.sit = 0; delete it.p; it.x = clampN(f.x + def(f.id).w / 2 + 50, 60, W() - 60); it.y = f.y + 10; settle(it); paintItems(); smile(it, 1200); hop(it, 'jump'); sfx.giggle(); say('Good morning!', true); save(); return; }
      smile(it, 1300); hop(it, it.sit ? 'h-pop' : 'jump'); sfx.giggle(); const f = face(it); sparkRoom(f.x, f.y, 6, 'heart'); say(pick(['Hee hee!', `Hi ${NAME}!`, 'I love this house!', 'Can I have a snack?', 'That tickles!'])); return;
    }
    if (d.act === 'pet') { petSound(it.id); hop(it, 'jump'); sparkRoom(it.x, it.y - 50, 5, 'heart'); return; }
    if (d.kind === 'food') { hop(it, 'h-pop'); sfx.pop(); say(d.name + '!'); return; }
    if (d.kind === 'rug' && !d.act) { hop(it, 'h-pop'); sfx.pop(); return; }
    const s = snd[d.snd] || sfx.pop;
    if (d.act === 'toggle') { it.on = it.on ? 0 : 1; paintItems(); hop(it, 'h-nudge'); (it.on || d.snd !== 'water' && d.snd !== 'shower' ? s : snd.click)(); if (it.id === 'ceiling' && it.on) say('Night night!'); save(); return; }
    if (d.act === 'bubbles') { s(); hop(it, 'h-nudge'); const q = toStage(it.x + 20, it.y - 66); for (let i = 0; i < 26; i++) setTimeout(() => pt(q.x + rnd(-8, 8), q.y + rnd(-8, 8), svgp(bub(10, 10, 8)), rnd(-190, 190), rnd(-300, -60), rnd(1.6, 3), rnd(16, 46)), i * 55); if (Math.random() < .5) say('Bubbles!', true); return; }
    if (d.act === 'splash') { s(); noise('shower', .3); hop(it, 'h-nudge'); const q = toStage(it.x, it.y - 24); for (let i = 0; i < 16; i++) pt(q.x + rnd(-40, 40), q.y, svgp(drop(10, 10)), rnd(-90, 90), rnd(-130, 40), .7, 22); say('Splash!', true); return; }
    if (d.act === 'cycle') { it.i = ((it.i || 0) + 1) % d.n; paintItems(); hop(it, 'h-pop'); s(); save(); return; }
    s();
    if (d.act === 'pulse') return run(it, d.ms);
    if (d.act === 'say') { hop(it, 'h-pop'); say(pick(d.lines), true); return; }
    if (d.act === 'give') return run(it, 1250, () => give(it, d));
    hop(it, d.cls || 'h-nudge');
  }
  function give(src, d) { // a snack or a toy hops out and lands beside it
    if (!get(src.n) || MODE !== 'house') return;
    const id = pick(d.gives), nd = def(id); if (items().filter(i => ['food', 'small'].includes(def(i.id).kind) && !i.p && i.gift).length >= 8 || items().length >= 60) { say('Eat your snacks first!', true); return; }
    const up = d.kind === 'small' && src.p && get(src.p);
    const it = add(id, 0, 0); it.gift = 1;
    const dir = src.x > W() - 200 ? -1 : src.x < 200 ? 1 : pick([-1, 1]);
    it.x = up ? src.x + dir * (d.w / 2 + nd.w / 2 + 4) : src.x + dir * rnd(0, d.w * .4); it.y = up ? src.y : Math.min(630, src.y + rnd(26, 60));
    settle(it); paintItems(); marks(); save();
    const e = node(it), dx = src.x - it.x, dy = src.y - d.h * .5 - it.y;
    if (e && e.animate) e.animate([{ transform: `translate(${dx}px,${dy}px) scale(.3)` }, { transform: `translate(${dx * .4}px,${Math.min(dy, 0) - 60}px) scale(1.1)`, offset: .5 }, { transform: 'none' }], { duration: 520, easing: 'ease-out' });
    sfx.pop(); say(nd.name + '!', true);
  }

  /* ---------- dice: decorate the whole room ---------- */
  function surpriseRoom(btn) {
    pushUndo(); const r = room(), rk = H.room, take = (arr, n) => arr.slice().sort(() => Math.random() - .5).slice(0, n);
    r.items = []; rides.clear();
    if (yard()) { r.wall = pick(Object.keys(YSKY)); r.floor = r.wall === 'snowy' ? 'snow' : pick(['grass', 'meadow', 'sand', 'leaves']); }
    else { r.wall = pick(Object.keys(HWALLS)); r.wallC = pick(WALLC); r.floor = pick(Object.keys(HFLOORS)); r.floorC = pick(FLOORC); }
    const must = { kitchen: ['fridge', 'sink', 'stove', 'table'], bedroom: [pick(['bed', 'princessbed']), 'wardrobe', 'nightstand'], bathroom: ['tub', 'toilet', 'bathsink'], playground: [pick(['swings', 'swings', 'treeswing'])] }[rk];
    const put = id => { const s = spot(id, 1); const it = add(id, s.x, s.y, s.p); if (def(id).c && Math.random() < .7 && !['food', 'pet'].includes(def(id).kind) && !/pond|puddle|snowman|tree$|bush|rainbow/.test(id)) it.c = pick(PALETTE.slice(0, 12)); };
    const kindOf = k => Object.keys(HOUSE).filter(i => HOUSE[i].in.includes(ROOMS[rk].k) && HOUSE[i].kind === k);
    must.forEach(put);
    if (yard()) { take(kindOf('big').filter(i => HOUSE[i].ride && !must.includes(i)), 3).forEach(put); take(kindOf('big').filter(i => !HOUSE[i].ride && !/stool|bin|chair|tent|snowman/.test(i)), 3).forEach(put); if (r.wall === 'snowy') put('snowman'); }
    else take(kindOf('big').filter(i => !must.includes(i) && !/bed$|stool/.test(i)), 2).forEach(put); take(kindOf('rug'), 1).forEach(put);
    take(kindOf('wall'), 3).forEach(put); take(kindOf('small'), 4).forEach(put); if (rk === 'kitchen' || yard()) take(kindOf('food'), 2).forEach(put);
    put('doll'); put(pick(PETS));
    choose(null); render(); save();
    btn.classList.remove('spin'); void btn.offsetWidth; btn.classList.add('spin'); sfx.dice(); say(pick(['Surprise!', `Ta-da! A new ${ROOMS[rk].name.toLowerCase()}!`]), true);
    items().forEach((it, i) => fall(it, 40 + i * 5)); for (let i = 0; i < 5; i++) setTimeout(() => sparkRoom(cam + 120 + i * 190, 260 + (i % 2) * 200, 8), 150 + i * 80);
  }

  /* ---------- rooms ---------- */
  function goRoom(r) {
    if (H.room === r) return; H.room = r; busy.clear(); rides.clear(); sel = null; undoStack.length = 0; save(); sfx.whoosh(); render();
    svg.classList.remove('slide'); void svg.getBoundingClientRect(); svg.classList.add('slide'); say(ROOMS[r].name + '!', true); drawer.scrollLeft = drawer.scrollTop = 0;
  }
  function render() { ensure(); paintRoom(); paintItems(); renderDrawer(); }
  function enter(place) {
    undoStack.length = 0; sel = null; rides.clear(); $('#rooms').innerHTML = ''; ensure();
    if (place === 'playground') { if (H.room !== 'playground') H.inside = H.room; H.room = 'playground'; H.tab = 'ride'; } else if (H.room === 'playground') H.room = INSIDE.includes(H.inside) ? H.inside : 'kitchen';
    document.body.dataset.place = yard() ? 'yard' : 'home'; const first = yard() && items().find(i => HOUSE[i.id] && HOUSE[i.id].move === 'swing'); setCam(first ? first.x - 500 : 0);
    for (const r of INSIDE) { const b = mk('button', 'rb'); b.dataset.r = r; b.style.setProperty('--tc', ROOMS[r].color); b.setAttribute('aria-label', ROOMS[r].name); b.innerHTML = thumb(ROOMS[r].icon); b.addEventListener('click', () => goRoom(r)); $('#rooms').append(b); } render(); }
  function leave() { finish(null, true); busy.clear(); rides.clear(); undoStack.length = 0; }
  setInterval(() => { if (MODE !== 'house' || (drag && drag.live)) return; svg.querySelectorAll('.hchar:not(.sleep):not(.happy)').forEach(e => { e.classList.add('blink'); setTimeout(() => e.classList.remove('blink'), 150); }); }, 3700);
  function paintDoor() { // little live dollhouse for the landing button
    ensure(); const now = H.room;
    const mini = (r, x, y, w, h) => { H.room = r; const s = `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 1000 640" preserveAspectRatio="xMidYMax slice">${roomSvg(H.rooms[r])}${order().map(i => drawIt(i) + kids(i).filter(k => !k.sit).map(drawIt0).join('')).join('')}</svg>`; return s; };
    const s = `<rect x="22" y="112" width="276" height="218" fill="#fff" stroke="${OL}" stroke-width="4"/>` + mini('bedroom', 30, 120, 260, 98) + mini('kitchen', 30, 226, 148, 98) + mini('bathroom', 186, 226, 104, 98)
      + HR(236, 30, 26, 70, 4, '#a66cff') + P('M4 116 L160 18 L316 116 Z', '#ff7eb6') + Ln('M4 116 L160 18 L316 116', '#fff', 5) + P(heart(160, 82, 17), '#fff');
    H.room = now; $('#houseWin').innerHTML = s;
  }
  return { charArt, whole, push, get rides() { return rides; }, get cam() { return cam; }, setCam, enter, leave, render, clearRoom, surpriseRoom, paintDoor, use, drop, get items() { return items(); }, get H() { return H; }, toStage, at };
})();
