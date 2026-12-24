/* ============================================================
   LUNA'S NEIGHBORHOOD — a bird's-eye map. Tap anywhere and the doll walks there
   with her pet behind her. Tap a building to go in. Little surprises on the way.
   To add a place: draw it in PLACES, give it a spot in both LAYOUT entries.
   ============================================================ */
const Neighborhood = (() => {
  const box = $('#map'), svg = $('#mapSvg');
  const FONT = `font-family="ui-rounded, 'SF Pro Rounded', 'Arial Rounded MT Bold', Nunito, system-ui, sans-serif" font-weight="900"`;
  const sign = (x, y, w, text, c) => HR(x - w / 2, y - 40, w, 44, 16, '#fff') + `<text x="${x}" y="${y - 8}" text-anchor="middle" ${FONT} font-size="29" fill="${c}">${text}</text>`;
  const PLACES = {
    house: { to: 'house', say: `Home sweet home!`, w: 300, h: 300, art: () => HR(56, -262, 34, 70, 4, '#a66cff') + `<g class="h-steam">${C(74, -276, 11, '#fff', 0, 'opacity=".9"') + C(88, -296, 15, '#fff', 0, 'opacity=".8"')}</g>` + HR(-112, -156, 224, 156, 8, '#fff3e0') + P('M-140 -150 L0 -262 L140 -150 Z', '#ff7eb6') + Ln('M-96 -166 H96 M-60 -194 H60 M-26 -222 H26', '#ff9ecf', 6) + P(heart(0, -196, 15), '#fff') + HS(HR(44, -122, 52, 48, 7, '#a8deff') + Ln('M70 -122 V-74 M44 -98 H96', '#fff', 5) + HR(40, -72, 60, 12, 5, '#c98e5a') + [50, 70, 90].map((x, i) => flower(x, -78, 4.5, ['#ff4f9a', '#ffd84d', '#a66cff'][i], '#fff', 0)).join('')) + P('M-28 0 V-74 Q0 -106 28 -74 V0 Z', '#5bc0f8') + C(16, -40, 4.5, '#ffd84d') + P(heart(0, -66, 9), '#fff') + HR(-44, -8, 88, 12, 5, '#d8d2e4') + sign(0, 40, 116, 'House', '#ff4f9a') },
    playground: { to: 'playground', say: `Let's play!`, w: 360, h: 250, art: () => E(0, -28, 180, 52, '#ffe2a6') + HT(-84, -50, .5, House.whole('castle', '#CDB4FF')) + HT(84, -44, .5, House.whole('slide')) + HT(-20, -22, .5, House.whole('swings')) + HT(120, -8, .42, House.whole('springduck')) + HT(-138, -6, .4, House.whole('bush')) + POST('M-60 4 V-34 M60 4 V-34', '#ff7eb6', 9) + sign(0, 6, 190, 'Playground', '#2b9f5b') },
    shop: { to: 'home', say: `Back to the boutique!`, w: 260, h: 250, art: () => HR(-104, -190, 208, 190, 8, '#ffe6f2') + HR(-88, -112, 76, 72, 8, '#dff4ff') + HT(-50, -44, .34, ART['d-party'].draw(cs('#B98CFF')).replace(/^/, '<g transform="translate(-200 -436)">') + '</g>') + P('M14 0 V-92 Q14 -106 28 -106 H72 Q86 -106 86 -92 V0 Z', '#a66cff') + HR(26, -92, 48, 46, 7, '#dff4ff') + C(28, -34, 4.5, '#ffd84d') + [0, 1, 2, 3, 4, 5].map(i => P(`M${-117 + i * 39} -196 H${-78 + i * 39} V-150 Q${-97.5 + i * 39} -128 ${-117 + i * 39} -150 Z`, i % 2 ? '#fff' : '#ff7eb6')).join('') + HR(-120, -208, 240, 18, 7, '#e85a9c') + P(star(0, -226, 24, 11), '#ffd84d') + sign(0, 40, 148, 'Boutique', '#a14fd6') },
  };
  const FUN = {
    pond: { near: [150, 24], art: () => HT(0, 48, 1, HOUSE.pond.draw(cs('#7CCBF2'), false)) },
    mailbox: { near: [-46, 14], art: () => HR(-5, -52, 10, 52, 4, WOOD) + P('M-26 -50 V-76 Q-26 -92 -8 -92 H12 Q28 -92 28 -76 V-50 Z', '#5bc0f8') + `<g class="flag">${Ln('M28 -70 V-102', OL, 5) + HR(27, -108, 18, 14, 3, '#ff5a5f')}</g>` + F(heart(0, -70, 8), '#fff') },
    puddle: { near: [0, -6], art: () => HT(0, 26, 1, HOUSE.puddle.draw(cs('#8FD8FF'))) },
    flowersA: { near: [70, 14], art: () => HT(0, 0, .8, HOUSE.flowerbed.draw(cs('#FF7EB6'))) },
    flowersB: { near: [-80, 14], art: () => HT(0, 0, .8, HOUSE.flowerbed.draw(cs('#5BC0F8'))) },
    treeA: { near: [70, 16], art: () => HT(0, 0, .62, HOUSE.appletree.draw(cs('#7BD66A'))) },
    treeB: { near: [-70, 16], art: () => HT(0, 0, .62, HOUSE.appletree.draw(cs('#6CC46A'))) },
    treeC: { near: [70, 16], art: () => HT(0, 0, .6, HOUSE.pinetree.draw(cs('#4FAE7B'))) },
    frog: { near: [70, 4], art: () => HT(0, 0, .9, HOUSE.frog.draw(cs('#7BD66A'))) },
    butterfly: { near: [0, 60], art: () => HT(0, 0, .9, HOUSE.butterfly.draw(cs('#A66CFF'))) },
  };
  const LAYOUT = {
    wide: { w: 1000, h: 700, hub: [500, 420], house: [500, 300], playground: [812, 376], shop: [170, 326], pond: [236, 560], mailbox: [652, 492], puddle: [560, 612], flowersA: [742, 650], flowersB: [900, 556], treeA: [330, 246], treeB: [60, 520], treeC: [955, 230], frog: [420, 650], butterfly: [772, 530] },
    tall: { w: 700, h: 1000, hub: [350, 480], house: [350, 340], playground: [488, 690], shop: [150, 590], pond: [204, 846], mailbox: [540, 352], puddle: [486, 836], flowersA: [580, 440], flowersB: [596, 936], treeA: [72, 250], treeB: [634, 270], treeC: [56, 740], frog: [410, 960], butterfly: [330, 720] },
  };
  let L = LAYOUT.wide, me = { x: 0, y: 0 }, pal = { x: 0, y: 0 }, goal = null, raf = 0, last = 0, step = 0, going = null, at = 'house';
  const pet = () => state.pet || 'p-puppy';
  const door = p => ({ x: L[p][0], y: L[p][1] + 62 });

  function ground() {
    const r = rng(12), W = L.w, HH = L.h; let d = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#a4e08f"/>`;
    for (let i = 0; i < 26; i++) d += E((-700 + r() * (W + 1400)).toFixed(0), (-500 + r() * (HH + 1000)).toFixed(0), 90 + r() * 90, 36 + r() * 30, '#98d683', 0);
    const h = L.hub, lane = ['house', 'playground', 'shop'].map(p => { const q = door(p); return `M${q.x} ${q.y - 30} Q${(q.x * .55 + h[0] * .45).toFixed(0)} ${(h[1] + 40).toFixed(0)} ${h[0]} ${h[1]}`; }).join(' ') + ` M${h[0]} ${h[1]} Q${h[0] - 20} ${h[1] + 110} ${L.pond[0] + 160} ${L.pond[1] + 24} M${h[0]} ${h[1]} Q${h[0] + 60} ${h[1] + 90} ${L.puddle[0]} ${L.puddle[1]}`;
    d += Ln(lane, '#d9b877', 62) + Ln(lane, '#f7dfae', 52) + Ln(lane, '#fff2d2', 5, 'stroke-dasharray="1 24"');
    for (let i = 0; i < 54; i++) { const x = -640 + r() * (W + 1280), y = -420 + r() * (HH + 840); d += flower(x.toFixed(0), y.toFixed(0), 5, ['#fff', '#ff9ecf', '#ffd84d', '#c9b6ff'][i % 4], '#ff9f43', 0); }
    const outside = []; for (let i = 0; i < 90; i++) { const x = -640 + r() * (W + 1280), y = -340 + r() * (HH + 760); if (x < -70 || x > W + 70 || y < -20 || y > HH + 170) outside.push([x, y, .5 + r() * .25, i]); }
    return d + outside.sort((a, b) => a[1] - b[1]).map(([x, y, s, i]) => HT(x.toFixed(0), y.toFixed(0), s.toFixed(2), HOUSE[i % 3 ? 'appletree' : 'pinetree'].draw(cs(i % 3 ? '#7BD66A' : '#4FAE7B')))).join('');
  }
  function paint() {
    L = innerWidth > innerHeight ? LAYOUT.wide : LAYOUT.tall;
    svg.setAttribute('viewBox', `0 0 ${L.w} ${L.h}`);
    const things = [...Object.keys(PLACES), ...Object.keys(FUN)].map(k => ({ k, y: L[k][1], p: PLACES[k] })).sort((a, b) => a.y - b.y);
    svg.innerHTML = `<g id="mBg">${ground()}</g><g id="mObj">` + things.map(t => `<g class="mt" data-y="${t.k === 'pond' || t.k === 'puddle' ? t.y - 60 : t.y}" ${t.p ? 'data-go' : 'data-do'}="${t.k}" transform="translate(${L[t.k][0]} ${L[t.k][1]})">` + (t.p ? `<rect x="${-t.p.w / 2}" y="${-t.p.h + 30}" width="${t.p.w}" height="${t.p.h + 16}" fill="transparent"/>` : '<ellipse cx="0" cy="-26" rx="56" ry="46" fill="transparent"/>') + `<g class="mi">${(t.p || FUN[t.k]).art()}</g></g>`).join('')
      + `<g class="mt walker" id="mPet"><g class="mi"></g></g><g class="mt walker" id="mMe"><g class="mi"></g></g></g>`;
    $('#mMe .mi').innerHTML = `<g transform="scale(.27) translate(-200 -556)">${E(200, 556, 96, 16, OL, 0, 'opacity=".16"')}${House.charArt('doll')}</g>`;
    $('#mPet .mi').innerHTML = `<g transform="scale(.42) translate(-330 -567)">${ART[pet()].draw(cs(colorOf(byId[pet()])), uid())}</g>`;
  }
  const obj = () => $('#mObj');
  function put(el, x, y) { // place a walker and keep it in front of what is behind it
    el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    let next = null; for (const o of obj().children) if (o !== el && !o.classList.contains('walker') && +o.dataset.y > y) { next = o; break; }
    if (el.nextElementSibling !== next && !(next && el.nextElementSibling && el.nextElementSibling.classList.contains('walker') && el.nextElementSibling.nextElementSibling === next)) obj().insertBefore(el, next);
  }
  function show() { put($('#mPet'), pal.x, pal.y); put($('#mMe'), me.x, me.y); }
  function walk(x, y, then) {
    goal = { x: clamp(x, 20, L.w - 20), y: clamp(y, 40, L.h + 40), then };
    goal.v = Math.max(300, Math.hypot(goal.x - me.x, goal.y - me.y) / 1.5); // never more than about a second and a half
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function tick(now) {
    raf = 0; const dt = Math.min(.05, (now - last) / 1000); last = now; if (MODE !== 'map') return;
    let busy = false; step += dt;
    if (goal) {
      const dx = goal.x - me.x, dy = goal.y - me.y, d = Math.hypot(dx, dy), s = goal.v * dt; busy = true;
      if (d <= s) { me.x = goal.x; me.y = goal.y; const f = goal.then; goal = null; if (f) f(); }
      else { me.x += dx / d * s; me.y += dy / d * s; if (Math.floor(step * 6) !== Math.floor((step - dt) * 6)) tone(340, .035, { to: 260, vol: .05 }); }
    }
    const px = me.x - pal.x, py = me.y - pal.y, pd = Math.hypot(px, py), pv = Math.max(260, goal ? goal.v : 0) * 1.02 * dt;
    if (pd > 62) { const m = Math.min(pv, pd - 60); pal.x += px / pd * m; pal.y += py / pd * m; busy = true; }
    show();
    const bob = (a, k) => `translate(0 ${(-Math.abs(Math.sin(step * 11 + a)) * 9 * k).toFixed(1)}) rotate(${(Math.sin(step * 11 + a) * 5 * k).toFixed(1)})`;
    $('#mMe .mi').setAttribute('transform', goal ? bob(0, 1) : ''); $('#mPet .mi').setAttribute('transform', pd > 64 ? bob(1, .8) : '');
    if (busy) raf = requestAnimationFrame(tick);
  }
  function burst(el, n = 10, shape) { const r = el.getBoundingClientRect(); for (let i = 0; i < n; i++) { const s = mk('div', 'spark'); s.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height * .4}px`; s.style.setProperty('--dx', rnd(-110, 110) + 'px'); s.style.setProperty('--dy', rnd(-110, 60) + 'px'); s.innerHTML = `<svg viewBox="0 0 28 28"><path d="${shape === 'heart' ? heart(14, 15, 9) : star(14, 14, 13, 5.5)}" fill="${pick(SPARK)}" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>`; box.append(s); setTimeout(() => s.remove(), 1000); } }
  function wig(el, cls = 'h-boing') { const e = el.querySelector('.mi'); e.classList.remove('h-boing', 'h-pop', 'h-leap', 'h-loop', 'h-nudge'); void e.getBBox(); e.classList.add(cls); }
  function surprise(k, el) {
    const [x, y] = L[k], n = FUN[k].near, go = then => walk(x + n[0], y + n[1], then);
    if (k === 'pond') { go(); tone(620, .13, { type: 'sawtooth', to: 380, vol: .06 }); tone(620, .16, { type: 'sawtooth', to: 340, vol: .06, when: .19 }); const d = el.querySelector('.h-drift, .h-hopx'); if (d) { d.setAttribute('class', 'h-hopx'); setTimeout(() => d.setAttribute('class', 'h-drift'), 1800); } say('Quack quack!'); }
    else if (k === 'mailbox') { go(); wig(el); sfx2.done(); burst(el, 12, 'heart'); say(pick([`A letter for ${NAME}! It says, you are amazing!`, `A letter for ${NAME}! It says, I love you!`, `You got mail, ${NAME}!`]), true); }
    else if (k === 'puddle') go(() => { noise('shower', .35); tone(180, .12, { to: 90, vol: .2 }); const r = $('#mMe').getBoundingClientRect(); for (let i = 0; i < 14; i++) { const s = mk('div', 'pt'); s.style.cssText = `left:${r.left + r.width / 2}px;top:${r.bottom}px;width:20px;height:20px;animation-duration:.7s;position:fixed`; s.style.setProperty('--dx', rnd(-90, 90) + 'px'); s.style.setProperty('--dy', rnd(-120, 30) + 'px'); s.innerHTML = svgp(drop(10, 10)); box.append(s); setTimeout(() => s.remove(), 800); } wig($('#mMe'), 'h-leap'); say('Splash!', true); });
    else if (k === 'frog') { go(); wig(el, 'h-leap'); tone(190, .1, { type: 'square', to: 300, vol: .06 }); tone(190, .16, { type: 'square', to: 340, vol: .06, when: .15 }); }
    else if (k === 'butterfly') { go(); wig(el, 'h-loop'); sfx.swatch(); burst(el, 6); }
    else if (k.startsWith('flowers')) { go(); wig(el, 'h-pop'); [784, 988, 1175, 1568].forEach((f, i) => tone(f, .16, { type: 'triangle', vol: .08, when: i * .07 })); burst(el, 10); }
    else { go(); wig(el, 'h-nudge'); noise('sizzle', .2); [0, .14, .28].forEach(w => tone(2100, .1, { to: 2900, vol: .06, when: w + .15 })); burst(el, 6); }
  }
  function enterPlace(k, el) {
    const p = PLACES[k]; wig(el, 'h-pop'); sfx.pop();
    if (going === k) { arrive(k); return; } // a second tap goes straight in
    going = k; say(p.say, true); const q = door(k); walk(q.x, q.y, () => arrive(k));
  }
  function arrive(k) {
    if (MODE !== 'map' || going !== k) return; going = null; goal = null; at = k; sfx2.done();
    const r = svg.getBoundingClientRect(), m = svg.getScreenCTM(); svg.style.transformOrigin = `${L[k][0] * m.a + m.e - r.left}px ${(L[k][1] - 60) * m.d + m.f - r.top}px`; box.classList.add('zoom');
    setTimeout(() => { if (MODE === 'map') setMode(PLACES[k].to === 'playground' ? 'house' : PLACES[k].to, PLACES[k].to === 'playground' ? 'playground' : 'home'); box.classList.remove('zoom'); }, 380);
  }
  svg.addEventListener('pointerdown', e => {
    if (MODE !== 'map' || box.classList.contains('zoom') || !e.isPrimary) return;
    if (e.target.closest('.walker')) { const w = e.target.closest('.walker'); wig(w, 'h-leap'); if (w.id === 'mPet') petSound(pet()); else { sfx.giggle(); say(pick(['Hee hee!', `Hi ${NAME}!`, 'Where to next?'])); } burst(w, 6, 'heart'); return; }
    const g = e.target.closest('[data-go]'); if (g) return enterPlace(g.dataset.go, g);
    going = null; const f = e.target.closest('[data-do]'); if (f) return surprise(f.dataset.do, f);
    const q = svg.createSVGPoint(); q.x = e.clientX; q.y = e.clientY; const p = q.matrixTransform(svg.getScreenCTM().inverse()); tone(660, .07, { to: 880, vol: .07 }); walk(p.x, p.y);
  });
  function enter(from) {
    if (from) at = from; goal = null; going = null; box.classList.remove('zoom'); paint();
    const d = door(at); me = { x: d.x + 96, y: d.y + 6 }; pal = { x: d.x + 156, y: d.y + 14 }; show();
  }
  addEventListener('resize', () => { if (MODE === 'map') { const l = L; paint(); if (l !== L) enter(); else show(); } });
  $('#mHome').innerHTML = ICONS.home; $('#mHome').addEventListener('click', () => { tone(660, .12, { to: 880, type: 'triangle', vol: .1 }); setMode('home'); });
  $('#mSound').addEventListener('click', () => { bSound.click(); paintSnd(); });
  function paintSnd() { $('#mSound').innerHTML = bSound.innerHTML; $('#mSound').style.background = bSound.style.background; }
  return { enter(f) { paintSnd(); enter(f); }, get me() { return me; }, get L() { return L; } };
})();
