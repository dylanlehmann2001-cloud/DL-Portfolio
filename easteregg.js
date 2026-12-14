/* ==========================================================
   EASTER EGG : Espace -> enveloppe holographique -> mini-jeu d'arcade
   Un seul fichier (CSS et HTML injectés). À charger après les autres scripts.
   Contrôles : flèches ou A/D (Q) pour bouger, Espace pour tirer,
   tactile : glisser pour bouger (tir automatique). Échap = quitter.
   ========================================================== */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const TAU = Math.PI * 2;
  const LEVELS = [8, 12, 16, 20, 24]; // soucoupes à abattre par niveau
  const HEART = 'M12 21 3.2 12.2a5.3 5.3 0 0 1 7.5-7.5L12 6l1.3-1.3a5.3 5.3 0 0 1 7.5 7.5z';

  /* ---------- CSS (reprend les variables et les styles du portfolio) ---------- */
  document.head.insertAdjacentHTML('beforeend', `<style>
#egg{position:fixed;inset:0;z-index:8500;display:grid;place-items:center;background:rgba(13,11,20,.92);
  backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);opacity:0;visibility:hidden;
  transition:opacity .4s,visibility 0s .4s;color:var(--text,#f6f3ff);font:400 30px/1.08 var(--body,Dongle,system-ui);overflow:hidden}
#egg.open{opacity:1;visibility:visible;transition:opacity .4s}
#egg.play{background:#0d0b14}
#egg canvas{position:absolute;inset:0;width:100%;height:100%;display:none;touch-action:none}
#egg.play canvas{display:block}

/* Titres : mêmes lettres qui montent que les titres du portfolio, puis calque holographique */
.eh{position:relative;margin:0;font:400 var(--fs,40px)/1.04 var(--display,'Dela Gothic One',system-ui);letter-spacing:-.01em;
  text-align:center;color:var(--text,#f6f3ff);overflow-wrap:break-word}
.eh .w{display:inline-block;white-space:nowrap}
.eh .ch{display:inline-block;opacity:0;animation:eChIn .85s var(--ease,cubic-bezier(.2,.8,.2,1)) calc(var(--c) * 24ms + var(--b,.25s)) both}
@keyframes eChIn{from{opacity:0;transform:translateY(.7em) rotate(8deg);filter:blur(6px)}to{opacity:1;transform:none;filter:blur(0)}}
.eh::before,.eh::after{content:attr(data-t);content:attr(data-t) / "";position:absolute;inset:0;pointer-events:none;opacity:0}
.eh::before{color:transparent;animation:eOv .6s var(--dl,1s) forwards,ehGlitch 2.4s steps(1) infinite}
.eh::after{background:repeating-linear-gradient(0deg,rgba(0,0,0,.2) 0 2px,transparent 2px 4px),
    linear-gradient(105deg,#9ff 0%,#c9f 18%,#ff9fe0 34%,#fff6a8 50%,#8dffd0 66%,#8fb4ff 82%,#9ff 100%);
  background-size:auto,200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;
  animation:eOv .6s var(--dl,1s) forwards,ehShift 4s linear infinite}
@keyframes eOv{to{opacity:1}}
@keyframes ehShift{from{background-position:0 0,0 50%}to{background-position:0 0,200% 50%}}
@keyframes ehGlitch{0%,100%{text-shadow:-2px 0 rgba(0,240,255,.75),2px 0 rgba(255,0,200,.7)}
  30%{text-shadow:3px 0 rgba(0,240,255,.75),-3px 0 rgba(255,0,200,.7)}
  34%{text-shadow:-1px 0 rgba(0,240,255,.5),1px 0 rgba(255,0,200,.5)}
  70%{text-shadow:-4px 0 rgba(0,240,255,.75),4px 0 rgba(255,0,200,.7)}}

/* Enveloppe */
.eEnv{position:relative;width:340px;height:220px;margin-top:-40px;scale:var(--k,1);perspective:900px;opacity:0}
#egg.intro.open .eEnv{animation:eIn .8s var(--ease,cubic-bezier(.2,.8,.2,1)) .1s both}
#egg.closing .eEnv{animation:eOut .35s ease forwards}
#egg.play .eEnv{display:none}
@keyframes eIn{from{opacity:0;transform:translateY(90px) rotate(-6deg) scale(.7)}to{opacity:1;transform:none}}
@keyframes eOut{to{opacity:0;transform:translateY(60px) scale(.8)}}
.eBack{position:absolute;inset:0;z-index:0;border-radius:12px;background:linear-gradient(#1d1336,#150d27);
  border:1px solid rgba(163,106,247,.55);box-shadow:0 30px 80px -30px rgba(163,106,247,.65)}
.eFlap{position:absolute;left:0;right:0;top:0;height:60%;z-index:4;transform-origin:top;
  clip-path:polygon(0 0,100% 0,50% 100%);background:rgba(163,106,247,.75)}
.eFlap::after{content:'';position:absolute;inset:0;clip-path:polygon(2px 0,calc(100% - 2px) 0,50% calc(100% - 3px));
  background:linear-gradient(#2f1b61,#221246)}
#egg.intro.open .eFlap{animation:eFlap .9s .6s forwards}
@keyframes eFlap{0%{transform:rotateX(0);z-index:4}49%{z-index:4}50%{transform:rotateX(90deg);z-index:1}100%{transform:rotateX(180deg);z-index:1}}
.eFront{position:absolute;inset:0;z-index:3;border-radius:12px;overflow:hidden;
  clip-path:polygon(0 0,50% 60%,100% 0,100% 100%,0 100%);background:rgba(163,106,247,.75)}
.eFront::after{content:'';position:absolute;inset:0;clip-path:polygon(0 2px,50% calc(60% + 3px),100% 2px,100% 100%,0 100%);
  background:linear-gradient(#271650,#1a0f33);box-shadow:inset 0 0 0 1px rgba(163,106,247,.55)}
.eLetter{position:absolute;left:28px;right:28px;top:8px;height:214px;z-index:2;padding:16px 12px 14px;display:flex;flex-direction:column;
  align-items:center;justify-content:space-between;text-align:center;border-radius:16px;border:1px solid var(--accent,#a36af7);
  background:radial-gradient(rgba(255,255,255,.13) 1px,transparent 1.5px) 0 0/16px 16px,#140d26;box-shadow:0 0 40px rgba(163,106,247,.35)}
#egg.intro.open .eLetter{animation:eRise 1s 1.35s cubic-bezier(.3,.9,.3,1) forwards}
@keyframes eRise{to{transform:translateY(-160px)}}
.eLetter .eh{--fs:30px}
.eLetter p{margin:0;color:var(--muted,#aaa3bd);font-size:26px;line-height:1.05}
#egg.intro.open .eLetter p,#egg.intro.open .eLetter .eActs{animation:eFade .6s 2.3s both}
@keyframes eFade{from{opacity:0}}
.eActs{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;pointer-events:auto}
#egg .eActs .btn{width:auto}

/* Interface de jeu : même verre dépoli que la barre de navigation */
.eHud{position:absolute;left:0;right:0;top:0;z-index:2;display:none;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;
  padding:max(14px,env(safe-area-inset-top,0px)) max(12px,env(safe-area-inset-right,0px)) 0 max(12px,env(safe-area-inset-left,0px));pointer-events:none}
#egg.play .eHud{display:flex}
.eHud > *{pointer-events:auto}
.eBar,.ePill{border:1px solid var(--line,rgba(255,255,255,.11));background:rgba(255,255,255,.06);
  backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px)}
.eBar{display:flex;align-items:center;gap:clamp(12px,2vw,26px);min-height:48px;padding:4px clamp(14px,2vw,22px) 0;border-radius:999px}
.eHearts{display:flex;gap:6px}
.eHearts svg{width:clamp(20px,2.4vw,26px);margin-top:-3px;fill:var(--accent,#a36af7);filter:drop-shadow(0 0 8px rgba(163,106,247,.8))}
.eHearts svg.lost{fill:none;stroke:rgba(255,255,255,.28);stroke-width:1.6;filter:none}
.eHearts svg.pop{animation:ePop .6s}
@keyframes ePop{30%{transform:scale(1.6) rotate(-12deg)}100%{transform:none}}
.eLvl{color:var(--muted,#aaa3bd);font-weight:700;font-size:clamp(23px,1.8vw,28px);line-height:1}
.eScore{font:400 clamp(16px,1.6vw,22px)/1 var(--display,system-ui);color:var(--accent-soft,#d6c2ff);font-variant-numeric:tabular-nums}
.eScore.bump{animation:eBump .25s}
@keyframes eBump{50%{transform:scale(1.25)}}
.eRight{display:flex;gap:8px}
.ePill{min-height:44px;padding:4px 20px 0;border-radius:999px;color:var(--text,#f6f3ff);font:700 clamp(23px,1.8vw,28px)/1 var(--body,Dongle,system-ui);
  transition:background .3s,color .3s,border-color .3s}
.ePill:hover{background:var(--accent,#a36af7);border-color:var(--accent,#a36af7);color:var(--ink,#140a22)}

/* Messages (niveaux, victoire, défaite) */
.eMsg{position:absolute;inset:0;z-index:3;display:none;align-items:center;justify-content:center;padding:20px;pointer-events:none}
.eMsg.show{display:flex}
.eIn{display:grid;justify-items:center;gap:clamp(12px,2vw,22px);max-width:min(92vw,760px);text-align:center}
.eMsg.card .eIn{padding:clamp(22px,4vw,48px);border-radius:clamp(24px,3vw,34px);background:rgba(13,11,20,.78);
  backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border:1px solid var(--line,rgba(255,255,255,.11))}
.eMsg .eh{--fs:clamp(34px,8vw,88px)}
.eSub{margin:0;color:var(--muted,#aaa3bd);font-size:clamp(26px,2.1vw,33px);line-height:1.08}
.eSub b{color:var(--accent-soft,#d6c2ff)}
</style>`);

  /* ---------- HTML ---------- */
  document.body.insertAdjacentHTML('beforeend', `
<div id="egg" role="dialog" aria-modal="true" aria-label="Easter egg : mini-jeu" inert>
  <canvas id="eCv"></canvas>
  <div class="eHud">
    <div class="eBar"><div class="eHearts" aria-label="Vies"></div><div class="eLvl"></div><div class="eScore">00000</div></div>
    <div class="eRight"><button class="ePill" type="button" data-snd>Son : on</button><button class="ePill" type="button" data-quit>Quitter</button></div>
  </div>
  <div class="eEnv">
    <div class="eBack"></div><div class="eFlap"></div>
    <div class="eLetter">
      <h2 class="eh"></h2>
      <p>Un petit secret caché dans ce portfolio…</p>
      <div class="eActs"><button class="btn" type="button" data-y>Oui</button><button class="btn ghost" type="button" data-n>Non</button></div>
    </div>
    <div class="eFront"></div>
  </div>
  <div class="eMsg"><div class="eIn"><h2 class="eh"></h2><p class="eSub"></p><div class="eActs"></div></div></div>
</div>`);

  const egg = $('#egg'), cv = $('#eCv'), ctx = cv.getContext('2d'), appEl = $('.app');
  const heartsEl = $('.eHearts', egg), lvlEl = $('.eLvl', egg), scoreEl = $('.eScore', egg);
  const msg = $('.eMsg', egg), msgS = $('.eSub', msg), msgA = $('.eActs', msg);
  let msgT = $('.eh', msg), letterT = $('.eLetter .eh', egg);

  /* ---------- Audio : synthwave généré en direct ---------- */
  const A = { c: null, on: true, step: 0, next: 0, timer: 0, bpm: 104 };
  const PROG = [[55, [0, 3, 7]], [43.65, [0, 4, 7]], [65.41, [0, 4, 7]], [49, [0, 4, 7]]]; // Am - F - C - G
  const BASS = [0, 0, 12, 0, 0, 12, 7, 12], ARP = [0, 1, 2, 1, 2, 1, 0, 1];
  const semi = (f, n) => f * Math.pow(2, n / 12);

  function audioStart() {
    if (!A.c) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      A.c = new C();
      A.out = A.c.createGain(); A.out.gain.value = A.on ? .5 : 0; A.out.connect(A.c.destination);
      A.dl = A.c.createDelay(1); A.dl.delayTime.value = .32;
      const fb = A.c.createGain(); fb.gain.value = .35; A.dl.connect(fb); fb.connect(A.dl);
      const dg = A.c.createGain(); dg.gain.value = .3; A.dl.connect(dg); dg.connect(A.out);
      const n = A.c.sampleRate; A.nb = A.c.createBuffer(1, n, n);
      const d = A.nb.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    }
    A.c.resume(); A.step = 0; A.next = A.c.currentTime + .1;
    clearInterval(A.timer); A.timer = setInterval(sched, 30);
  }
  function audioStop() { clearInterval(A.timer); if (A.c && A.c.suspend) A.c.suspend(); }
  function tone(f, t, d, type, v, send) {
    const o = A.c.createOscillator(), g = A.c.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g); g.connect(A.out); if (send) g.connect(A.dl);
    o.start(t); o.stop(t + d + .05);
  }
  function sweep(f1, f2, t, d, type, v) {
    const o = A.c.createOscillator(), g = A.c.createGain();
    o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g); g.connect(A.out); o.start(t); o.stop(t + d + .05);
  }
  function noise(t, d, v, hp) {
    const s = A.c.createBufferSource(), f = A.c.createBiquadFilter(), g = A.c.createGain();
    s.buffer = A.nb; f.type = 'highpass'; f.frequency.value = hp;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    s.connect(f); f.connect(g); g.connect(A.out); s.start(t); s.stop(t + d + .02);
  }
  function pad(f, t, d) {
    const lp = A.c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900;
    const g = A.c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.045, t + .4);
    g.gain.linearRampToValueAtTime(.0001, t + d); lp.connect(g); g.connect(A.out);
    [-8, 8].forEach(dt => { const o = A.c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = dt; o.connect(lp); o.start(t); o.stop(t + d + .05); });
  }
  function sched() {
    const sd = 60 / A.bpm / 4;
    while (A.next < A.c.currentTime + .18) {
      const s = A.step, p = s % 16, [root, ch] = PROG[Math.floor(s / 16) % 4], t = A.next;
      if (p % 4 === 0) { // grosse caisse
        const o = A.c.createOscillator(), g = A.c.createGain();
        o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(40, t + .12);
        g.gain.setValueAtTime(.9, t); g.gain.exponentialRampToValueAtTime(.0001, t + .22);
        o.connect(g); g.connect(A.out); o.start(t); o.stop(t + .25);
      }
      if (p === 4 || p === 12) { noise(t, .18, .35, 1800); tone(190, t, .1, 'triangle', .25); }
      if (p % 2 === 0) noise(t, .04, .12, 7000);
      if (p % 2 === 0) tone(semi(root, BASS[p / 2]), t, sd * 1.8, 'sawtooth', .2);
      if (p === 0) ch.forEach(n => pad(semi(root * 4, n), t, sd * 16));
      tone(semi(root * 8, ch[ARP[s % 8] % 3]), t, sd * 1.4, 'square', .035, true);
      A.next += sd; A.step++;
    }
  }
  function sfx(k) {
    if (!A.c) return; const t = A.c.currentTime;
    if (k === 'shoot') sweep(900, 200, t, .1, 'square', .08);
    else if (k === 'boom') { noise(t, .35, .55, 300); sweep(160, 40, t, .3, 'sawtooth', .3); }
    else if (k === 'hit') { noise(t, .5, .8, 120); sweep(120, 35, t, .5, 'sawtooth', .45); }
    else if (k === 'win') [0, 4, 7, 12, 16].forEach((n, i) => tone(semi(440, n), t + i * .1, .5, 'triangle', .15, true));
    else if (k === 'lose') [0, -3, -7, -12].forEach((n, i) => tone(semi(330, n), t + i * .22, .6, 'sawtooth', .12, true));
  }

  /* ---------- Jeu ---------- */
  let W = 0, H = 0, dpr = 1, stage = 'closed', lastFocus = null, raf = 0, lastT = 0, bannerTO = 0;
  let stars = [], par = [], bul = [], sau = [];
  let lvl = 0, score = 0, lives = 3, total = 0, spawned = 0, spawnT = 0, fireT = 0, inv = 0, shake = 0, t = 0, gridOff = 0;
  let paused = true, over = false, win = false;
  const sh = { x: 0, y: 0 }, keys = new Set(), ptr = { down: false, x: 0 };

  function fit() {
    dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    egg.style.setProperty('--k', Math.min(1, (W - 24) / 340, (H - 40) / 430).toFixed(3));
    stars = Array.from({ length: 90 }, () => ({ x: Math.random() * W, y: Math.random() * H, v: rnd(10, 60), r: rnd(.5, 1.8) }));
    sh.y = H - 70; sh.x = clamp(sh.x || W / 2, 30, W - 30);
  }
  addEventListener('resize', () => { if (stage !== 'closed') fit(); });

  function mkTitle(text, base) {
    const h = document.createElement('h2'); h.className = 'eh';
    let i = 0;
    h.dataset.t = text; h.setAttribute('aria-label', text);
    h.innerHTML = text.split(/\s+/).map(w => `<span class="w" aria-hidden="true">${Array.from(w).map(c => `<span class="ch" style="--c:${Math.min(i++, 30)}">${c}</span>`).join('')}</span>`).join(' ');
    h.style.setProperty('--b', base + 's');
    h.style.setProperty('--dl', (base + Math.min(i, 30) * .024 + .8).toFixed(2) + 's');
    return h;
  }
  function showMsg(title, sub, buttons, card) {
    const h = mkTitle(title, .15); msgT.replaceWith(h); msgT = h;
    msgS.innerHTML = sub || ''; msgA.innerHTML = '';
    buttons.forEach(([label, fn, ghost]) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'btn' + (ghost ? ' ghost' : ''); b.textContent = label;
      b.addEventListener('click', fn); msgA.appendChild(b);
    });
    msg.classList.toggle('card', !!card); msg.classList.add('show');
    const f = $('button', msgA); if (f) f.focus({ preventScroll: true });
  }
  const hideMsg = () => msg.classList.remove('show');

  function drawHearts(popIdx) {
    heartsEl.innerHTML = [0, 1, 2].map(i => `<svg viewBox="0 0 24 24" class="${i >= lives ? 'lost' : ''}${i === popIdx ? ' pop' : ''}"><path d="${HEART}"/></svg>`).join('');
  }
  function setScore(bump) {
    scoreEl.textContent = String(score).padStart(5, '0');
    if (bump) { scoreEl.classList.remove('bump'); void scoreEl.offsetWidth; scoreEl.classList.add('bump'); }
  }

  function startGame() {
    clearTimeout(bannerTO);
    stage = 'play'; egg.className = 'open play'; fit();
    score = 0; lives = 3; lvl = 0; over = false; win = false; par = []; inv = 0; shake = 0;
    sh.x = W / 2; drawHearts(); setScore();
    audioStart(); beginLevel();
    cancelAnimationFrame(raf); lastT = performance.now(); raf = requestAnimationFrame(loop);
  }
  function beginLevel() {
    lvl++; total = LEVELS[lvl - 1]; spawned = 0; spawnT = 1; sau = []; bul = []; paused = true;
    A.bpm = 100 + lvl * 4;
    lvlEl.textContent = `Niveau ${lvl} / 5`;
    showMsg(`Niveau ${lvl}`, lvl === 1 ? 'Flèches ou A / D pour bouger · Espace pour tirer' : 'Niveau précédent terminé · <b>+500</b>', []);
    bannerTO = setTimeout(() => { if (stage === 'play') { hideMsg(); paused = false; } }, 1800);
  }
  function endGame(w) {
    over = true; win = w; paused = true;
    if (w) score += lives * 300;
    setScore(true); sfx(w ? 'win' : 'lose');
    showMsg(w ? 'Victoire' : 'Game over', `Score final : <b>${score}</b>`, [['Rejouer', startGame], ['Fermer', closeEgg, true]], true);
  }
  function explode(x, y, h, n) {
    for (let i = 0; i < n; i++) {
      const a = rnd(0, TAU), v = rnd(60, 320);
      par.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: rnd(.5, 1), m: 1, h: h + rnd(-40, 40) });
    }
  }
  function spawn() {
    const hp = lvl >= 3 && Math.random() < .25 ? 2 : 1;
    sau.push({ x0: rnd(60, W - 60), x: 0, y: -40, t: 0, f: rnd(.8, 1.6), amp: rnd(30, 110), ph: rnd(0, TAU),
      vy: rnd(60, 85) + lvl * 16, hp, mhp: hp, r: hp > 1 ? 31 : 26, dive: lvl >= 2 && Math.random() < .12 * lvl,
      hit: 0, c: Math.random() < .5 ? '#a36af7' : '#d6c2ff' });
    spawned++;
  }

  function update(dt) {
    t += dt; gridOff = (gridOff + dt * (1.5 + lvl * .35)) % 12; shake = shake < .3 ? 0 : shake * .9;
    for (const s of stars) { s.y += s.v * dt; if (s.y > H) { s.y = 0; s.x = Math.random() * W; } }
    for (const p of par) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 120 * dt; p.l -= dt; }
    par = par.filter(p => p.l > 0);
    if (over) { if (win && Math.random() < dt * 3) explode(rnd(80, W - 80), rnd(60, H * .5), rnd(255, 290), 16); return; }
    if (paused) return;

    // vaisseau
    const sp = 560, dir = (keys.has('ArrowRight') || keys.has('KeyD') ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('KeyA') || keys.has('KeyQ') ? 1 : 0);
    if (ptr.down) sh.x += clamp(ptr.x - sh.x, -sp * 1.6 * dt, sp * 1.6 * dt); else sh.x += dir * sp * dt;
    sh.x = clamp(sh.x, 30, W - 30);
    fireT -= dt;
    if ((keys.has('Space') || ptr.down) && fireT <= 0) { bul.push({ x: sh.x, y: sh.y - 26 }); fireT = .2; sfx('shoot'); }
    if (inv > 0) inv -= dt;

    // soucoupes
    spawnT -= dt;
    if (spawned < total && spawnT <= 0 && sau.length < 4 + lvl * 2) { spawn(); spawnT = Math.max(.5, 1.25 - .14 * lvl) * rnd(.8, 1.2); }
    for (const s of sau) {
      s.t += dt; s.y += s.vy * dt; s.hit = Math.max(0, s.hit - dt);
      if (s.dive && s.y > H * .25) s.x0 = clamp(s.x0 + clamp(sh.x - s.x, -1, 1) * (70 + lvl * 18) * dt, 30, W - 30);
      s.x = clamp(s.x0 + Math.sin(s.t * s.f + s.ph) * s.amp, s.r, W - s.r);
      if (s.y > H + 50) s.y = -50; // elle repart en haut : il faut toutes les abattre
    }

    // tirs
    for (const b of bul) b.y -= 820 * dt;
    bul = bul.filter(b => b.y > -20);
    for (const b of bul) {
      for (const s of sau) {
        if (Math.abs(b.x - s.x) < s.r * 1.1 && Math.abs(b.y - s.y) < s.r * .7) {
          b.y = -99; s.hp--; s.hit = .12;
          if (s.hp <= 0) { score += 100 * s.mhp; setScore(true); explode(s.x, s.y, 270, 22); sfx('boom'); }
          break;
        }
      }
    }
    sau = sau.filter(s => s.hp > 0);

    // collision soucoupe / vaisseau
    if (inv <= 0) {
      for (const s of sau) {
        if (Math.hypot(s.x - sh.x, s.y - sh.y) < s.r + 18) {
          s.hp = 0; explode(s.x, s.y, 270, 26); lives--; inv = 1.6; shake = 14; drawHearts(lives); sfx('hit');
          if (lives <= 0) { explode(sh.x, sh.y, 270, 40); endGame(false); return; }
          break;
        }
      }
      sau = sau.filter(s => s.hp > 0);
    }

    // niveau terminé
    if (spawned >= total && sau.length === 0) {
      score += 500; setScore(true);
      if (lvl >= 5) endGame(true); else { sfx('win'); beginLevel(); }
    }
  }

  function drawShip() {
    if (over && !win) return;
    if (inv > 0 && Math.floor(inv * 12) % 2) return;
    ctx.save(); ctx.translate(sh.x, sh.y);
    ctx.fillStyle = 'rgba(214,194,255,.9)'; ctx.beginPath(); ctx.moveTo(-6, 16); ctx.lineTo(0, 22 + Math.random() * 10); ctx.lineTo(6, 16); ctx.fill();
    ctx.shadowColor = '#a36af7'; ctx.shadowBlur = 16; ctx.fillStyle = 'rgba(163,106,247,.3)'; ctx.strokeStyle = '#d6c2ff'; ctx.lineWidth = 2.2; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(0, -28); ctx.lineTo(10, -4); ctx.lineTo(26, 18); ctx.lineTo(10, 12); ctx.lineTo(0, 18); ctx.lineTo(-10, 12); ctx.lineTo(-26, 18); ctx.lineTo(-10, -4);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.shadowBlur = 0; ctx.fillStyle = '#f6f3ff'; ctx.beginPath(); ctx.arc(0, -2, 3, 0, TAU); ctx.fill(); ctx.restore();
  }
  function drawSaucer(s) {
    const r = s.r, col = s.mhp > 1 ? `hsl(${265 + Math.sin(t * 3 + s.ph) * 30},90%,78%)` : (s.hit > 0 ? '#f6f3ff' : s.c);
    ctx.save(); ctx.translate(s.x, s.y); ctx.shadowColor = col; ctx.shadowBlur = 14; ctx.strokeStyle = col; ctx.lineWidth = 2;
    ctx.fillStyle = 'rgba(163,106,247,.18)'; ctx.beginPath(); ctx.arc(0, -r * .12, r * .5, Math.PI, 0); ctx.fill(); ctx.stroke();
    ctx.fillStyle = s.hit > 0 ? '#f6f3ff' : 'rgba(20,10,34,.95)'; ctx.beginPath(); ctx.ellipse(0, 0, r * 1.15, r * .38, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.shadowBlur = 0;
    for (let i = -2; i <= 2; i++) { ctx.fillStyle = `rgba(214,194,255,${(.55 + .45 * Math.sin(t * 6 + i * 1.3)).toFixed(2)})`; ctx.beginPath(); ctx.arc(i * r * .42, r * .05, 2.6, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  let bx = 0, by = 0;
  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#0d0b14'; ctx.fillRect(0, 0, W, H);
    // lueur d'angle + faisceau violet qui suit le vaisseau, comme le fond du portfolio
    let g = ctx.createRadialGradient(W * .08, -H * .1, 0, W * .08, -H * .1, 900);
    g.addColorStop(0, 'rgba(163,106,247,.13)'); g.addColorStop(.6, 'rgba(163,106,247,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    bx += (sh.x - bx) * .1; by += (sh.y - by) * .1;
    g = ctx.createRadialGradient(bx, by, 0, bx, by, 540);
    g.addColorStop(0, 'rgba(163,106,247,.22)'); g.addColorStop(.7, 'rgba(163,106,247,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // points révélés par le faisceau
    const R = 360, step = 30;
    for (let x = Math.floor((bx - R) / step) * step; x < bx + R; x += step) {
      for (let y = Math.floor((by - R) / step) * step; y < by + R; y += step) {
        const d = Math.hypot(x - bx, y - by);
        if (d < R) { ctx.fillStyle = `rgba(255,255,255,${(.45 * (1 - d / R)).toFixed(3)})`; ctx.fillRect(x - .6, y - .6, 1.2, 1.2); }
      }
    }
    // constellation qui défile
    ctx.lineWidth = 1;
    for (let i = 0; i < stars.length; i++) {
      const a = stars[i];
      for (let j = i + 1; j < stars.length; j++) {
        const b = stars[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 110) { ctx.strokeStyle = `rgba(163,106,247,${((1 - d / 110) * .3).toFixed(3)})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      }
    }
    for (const s of stars) { ctx.fillStyle = `rgba(214,194,255,${(.3 + s.r / 4).toFixed(2)})`; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, TAU); ctx.fill(); }

    ctx.save();
    if (shake > 0) ctx.translate(rnd(-shake, shake), rnd(-shake, shake));
    for (const s of sau) drawSaucer(s);
    ctx.shadowColor = '#a36af7'; ctx.shadowBlur = 10; ctx.fillStyle = '#f6f3ff';
    for (const b of bul) ctx.fillRect(b.x - 1.5, b.y - 10, 3, 18);
    ctx.shadowBlur = 0;
    drawShip();
    for (const p of par) { ctx.fillStyle = `hsla(${p.h},90%,74%,${Math.max(p.l / p.m, 0).toFixed(2)})`; ctx.fillRect(p.x, p.y, 3, 3); }
    ctx.restore();
  }
  function loop(now) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min((now - lastT) / 1000, .05); lastT = now;
    update(dt); draw();
  }

  /* ---------- Ouverture / fermeture ---------- */
  function openEgg() {
    if (stage !== 'closed') return;
    lastFocus = document.activeElement; stage = 'intro';
    egg.inert = false; if (appEl) appEl.inert = true;
    egg.className = 'open intro'; fit();
    const lt = mkTitle('Veux-tu jouer ?', 2.4); letterT.replaceWith(lt); letterT = lt;
    setTimeout(() => { if (stage === 'intro') { const y = $('[data-y]', egg); if (y) y.focus({ preventScroll: true }); } }, 2500);
  }
  function closeEgg() {
    if (stage === 'closed') return;
    stage = 'closed'; cancelAnimationFrame(raf); clearTimeout(bannerTO); audioStop();
    keys.clear(); ptr.down = false; hideMsg();
    egg.classList.remove('open'); egg.inert = true; if (appEl) appEl.inert = false;
    setTimeout(() => { if (stage === 'closed') egg.className = ''; }, 450);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  $('[data-y]', egg).addEventListener('click', startGame);
  $('[data-n]', egg).addEventListener('click', () => { egg.classList.add('closing'); setTimeout(closeEgg, 350); });
  $('[data-quit]', egg).addEventListener('click', closeEgg);
  $('[data-snd]', egg).addEventListener('click', e => {
    A.on = !A.on; e.currentTarget.textContent = 'Son : ' + (A.on ? 'on' : 'off');
    if (A.out) A.out.gain.value = A.on ? .5 : 0;
  });

  cv.addEventListener('pointerdown', e => { ptr.down = true; ptr.x = e.clientX; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (ptr.down) ptr.x = e.clientX; });
  ['pointerup', 'pointercancel'].forEach(n => cv.addEventListener(n, () => { ptr.down = false; }));

  /* Clavier : en phase capture, pour passer avant la navigation du portfolio */
  addEventListener('keydown', e => {
    if (stage === 'closed') {
      if (e.code !== 'Space' || e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
      if (e.target.closest && e.target.closest('input,textarea,select,button,video,[contenteditable]')) return;
      if ($('.lightbox.is-open')) return;
      e.preventDefault(); openEgg(); return;
    }
    e.stopImmediatePropagation();
    if (e.key === 'Escape') { e.preventDefault(); closeEgg(); return; }
    if (stage === 'play') {
      keys.add(e.code);
      if (['Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.code) && !(over && e.target.closest && e.target.closest('button'))) e.preventDefault();
    }
  }, true);
  addEventListener('keyup', e => keys.delete(e.code));
  addEventListener('blur', () => keys.clear());

  /* Mobile : trois touches rapides sur « Portfolio © » en bas de page */
  let taps = [];
  const ft = $('footer > div');
  if (ft) ft.addEventListener('click', () => {
    const n = Date.now(); taps = taps.filter(x => n - x < 900).concat(n);
    if (taps.length >= 3) { taps = []; openEgg(); }
  });
})();
