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

  /* ---------- CSS : identité visuelle du portfolio ---------- */
  document.head.insertAdjacentHTML('beforeend', `<style>
#egg{
  --egg-bg:#0d0b14;--egg-panel:rgba(255,255,255,.045);--egg-line:rgba(255,255,255,.11);
  --egg-accent:#a36af7;--egg-soft:#d6c2ff;--egg-text:#f6f3ff;--egg-muted:#aaa3bd;
  position:fixed;inset:0;z-index:9999;display:grid;place-items:center;overflow:hidden;
  color:var(--egg-text);font:400 30px/1.08 var(--body,'Dongle','Trebuchet MS',system-ui);
  background:rgba(13,11,20,.84);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);
  opacity:0;visibility:hidden;transition:opacity .45s var(--ease,cubic-bezier(.2,.8,.2,1)),visibility 0s .45s;
}
#egg::before,#egg::after{content:"";position:absolute;pointer-events:none;border-radius:50%;filter:blur(2px)}
#egg::before{width:min(70vw,760px);height:min(70vw,760px);left:-18%;top:-28%;background:radial-gradient(circle,rgba(163,106,247,.19),transparent 68%)}
#egg::after{width:min(60vw,620px);height:min(60vw,620px);right:-20%;bottom:-30%;background:radial-gradient(circle,rgba(163,106,247,.13),transparent 70%)}
#egg.open{opacity:1;visibility:visible;transition:opacity .45s var(--ease,cubic-bezier(.2,.8,.2,1))}
#egg.play,#egg.end{background:#0d0b14}
#egg *{cursor:default!important;box-sizing:border-box}
#egg button{cursor:pointer!important}
#egg canvas{position:absolute;inset:0;width:100%;height:100%;display:none;touch-action:none}
#egg.play canvas{display:block}

/* Titres : même display massif que les titres du portfolio, sans effet holographique */
.eh{position:relative;margin:0;color:var(--egg-text);font:400 var(--fs,clamp(38px,5vw,64px))/1.02 var(--display,'Dela Gothic One',system-ui,sans-serif);
  text-align:center;letter-spacing:-.035em;text-wrap:balance}
.eh::after{content:"";display:block;width:46px;height:3px;margin:18px auto 0;border-radius:99px;background:var(--egg-accent);box-shadow:0 0 22px rgba(163,106,247,.55)}
.eh.in{animation:eggTitleIn .7s var(--ease,cubic-bezier(.2,.8,.2,1)) both}
@keyframes eggTitleIn{from{opacity:0;transform:translateY(18px) scale(.98);filter:blur(8px)}to{opacity:1;transform:none;filter:blur(0)}}

/* Carte d'introduction : verre dépoli, bordure fine, accent violet */
.eEnv{position:relative;width:min(540px,calc(100vw - 36px));min-height:330px;margin:0;scale:var(--k,1);
  border:1px solid var(--egg-line);border-radius:30px;perspective:900px;opacity:0;
  background:linear-gradient(145deg,rgba(255,255,255,.085),rgba(255,255,255,.025));
  box-shadow:0 34px 100px rgba(0,0,0,.42),0 0 0 1px rgba(163,106,247,.08),0 0 70px rgba(163,106,247,.12);
  backdrop-filter:blur(24px);-webkit-backdrop-filter:blur(24px)}
.eEnv::before{content:"";position:absolute;inset:0 0 auto;height:3px;border-radius:30px 30px 0 0;background:linear-gradient(90deg,transparent,var(--egg-accent),var(--egg-soft),transparent);opacity:.9}
#egg.intro.open .eEnv{animation:eggCardIn .75s var(--ease,cubic-bezier(.2,.8,.2,1)) .08s both}
#egg.closing .eEnv{animation:eggCardOut .32s ease forwards}
#egg.play .eEnv{display:none}
@keyframes eggCardIn{from{opacity:0;transform:translateY(35px) scale(.96)}to{opacity:1;transform:none}}
@keyframes eggCardOut{to{opacity:0;transform:translateY(22px) scale(.98)}}
.eBack,.eFlap,.eFront{display:none}
.eLetter{position:relative;z-index:1;min-height:330px;padding:38px clamp(22px,5vw,54px) 34px;
  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;text-align:center}
.eLetter::before{content:"PORTFOLIO / D. LEHMANN";display:block;color:var(--egg-muted);font:700 11px/1 var(--body,'Dongle',sans-serif);letter-spacing:.2em}
.eLetter .eh{order:1}
.eLetter p{order:2;max-width:34ch;margin:0;color:var(--egg-muted);font:400 29px/1.02 var(--body,'Dongle',sans-serif)}
.eLetter .eActs{order:3;margin-top:8px}
.eActs{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;pointer-events:auto}
#egg .eActs .btn{--tx:0px;--ty:0px;width:auto;min-height:52px;padding:2px 28px 0;border-radius:999px;
  border:1px solid transparent;font:700 28px/1 var(--body,'Dongle',sans-serif);text-decoration:none;
  color:var(--egg-bg);background:linear-gradient(var(--egg-accent),var(--egg-accent)) no-repeat 0 100%/100% 100%,#fff;
  transition:background-size .35s var(--ease),color .25s,border-color .25s,transform .25s var(--ease)}
#egg .eActs .btn:hover{background-size:100% 0%,#fff;color:var(--egg-bg);transform:translateY(-2px)}
#egg .eActs .btn.ghost{color:var(--egg-text);background:transparent;border-color:var(--egg-line)}
#egg .eActs .btn.ghost:hover{border-color:var(--egg-accent);background:rgba(163,106,247,.12);color:var(--egg-soft)}

/* Interface de jeu */
.eHud{position:absolute;left:0;right:0;top:0;z-index:2;display:none;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;
  padding:max(18px,env(safe-area-inset-top,0px)) max(20px,env(safe-area-inset-right,0px)) 0 max(20px,env(safe-area-inset-left,0px));
  font:700 clamp(20px,2.2vw,29px)/1 var(--body,'Dongle',sans-serif);pointer-events:none}
#egg.play .eHud{display:flex}
.eHud > *{pointer-events:auto}
.eHearts{display:flex;gap:7px;padding:9px 13px;border:1px solid var(--egg-line);border-radius:999px;background:rgba(255,255,255,.055);backdrop-filter:blur(14px)}
.eHearts svg{width:clamp(19px,2.4vw,27px);fill:var(--egg-accent);filter:drop-shadow(0 0 7px rgba(163,106,247,.45))}
.eHearts svg.lost{fill:rgba(255,255,255,.13);filter:none}
.eHearts svg.pop{animation:ePop .6s}
@keyframes ePop{30%{transform:scale(1.5) rotate(-12deg)}100%{transform:none}}
.eLvl,.eScore{padding:10px 15px;border:1px solid var(--egg-line);border-radius:999px;background:rgba(255,255,255,.055);backdrop-filter:blur(14px)}
.eLvl{color:var(--egg-muted)}
.eScore{color:var(--egg-soft);font-variant-numeric:tabular-nums}
.eScore.bump{animation:eBump .25s}
@keyframes eBump{50%{transform:scale(1.15)}}
.eRight{display:flex;gap:8px}
.ePill{min-height:42px;padding:3px 18px 0;border-radius:999px;border:1px solid var(--egg-line);
  background:rgba(255,255,255,.07);color:var(--egg-text);font:700 25px/1 var(--body,'Dongle',sans-serif);
  transition:background .25s,border-color .25s,color .25s,transform .25s}
.ePill:hover{background:var(--egg-accent);border-color:var(--egg-accent);color:var(--egg-bg);transform:translateY(-2px)}

/* Messages de niveau / victoire / défaite */
.eMsg{position:absolute;inset:0;z-index:3;display:none;flex-direction:column;align-items:center;justify-content:center;gap:18px;
  padding:24px;text-align:center;pointer-events:none;background:rgba(13,11,20,.56);backdrop-filter:blur(8px)}
.eMsg.show{display:flex}
.eMsg .eh{--fs:clamp(38px,8vw,86px)}
.eSub{margin:0;color:var(--egg-muted);font:400 clamp(25px,3vw,34px)/1.08 var(--body,'Dongle',sans-serif)}
.eSub b{color:var(--egg-soft)}
.eMsg .eActs{pointer-events:auto;margin-top:8px}
@media(max-width:600px){
  .eEnv{min-height:300px;border-radius:24px}
  .eLetter{min-height:300px;padding:30px 22px}
  .eLetter .eh{--fs:clamp(31px,9vw,44px)}
  .eHud{justify-content:center;gap:7px;padding-top:max(12px,env(safe-area-inset-top,0px))}
  .eRight{width:100%;justify-content:center}
  .ePill{min-height:38px}
}
@media(prefers-reduced-motion:reduce){#egg *,#egg *::before,#egg *::after{animation-duration:.01ms!important;transition-duration:.01ms!important}}
</style>`);

  /* ---------- HTML ---------- */
  document.body.insertAdjacentHTML('beforeend', `
<div id="egg" role="dialog" aria-modal="true" aria-label="Easter egg : mini-jeu" inert>
  <canvas id="eCv"></canvas>
  <div class="eHud">
    <div class="eHearts" aria-label="Vies"></div><div class="eLvl"></div><div class="eScore">0</div>
    <div class="eRight"><button class="ePill" type="button" data-snd>Son : on</button><button class="ePill" type="button" data-quit>Quitter</button></div>
  </div>
  <div class="eEnv">
    <div class="eBack"></div><div class="eFlap"></div>
    <div class="eLetter">
      <h2 class="eh" data-t="Un petit secret ?" style="--fs:clamp(36px,5vw,58px)">Un petit secret ?</h2>
      <p>Tu as trouvé une expérience cachée dans mon portfolio. Prêt à relever le défi ?</p>
      <div class="eActs"><button class="btn" type="button" data-y>Oui</button><button class="btn ghost" type="button" data-n>Non</button></div>
    </div>
    <div class="eFront"></div>
  </div>
  <div class="eMsg"><h2 class="eh"></h2><p class="eSub"></p><div class="eActs"></div></div>
</div>`);

  const egg = $('#egg'), cv = $('#eCv'), ctx = cv.getContext('2d'), appEl = $('.app');
  const heartsEl = $('.eHearts', egg), lvlEl = $('.eLvl', egg), scoreEl = $('.eScore', egg);
  const msg = $('.eMsg', egg), msgT = $('.eh', msg), msgS = $('.eSub', msg), msgA = $('.eActs', msg);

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
    egg.style.setProperty('--k', Math.min(1, (W - 28) / 540, (H - 48) / 360).toFixed(3));
    stars = Array.from({ length: 90 }, () => ({ x: Math.random() * W, y: Math.random() * H, v: rnd(10, 60), r: rnd(.5, 1.8) }));
    sh.y = H - 70; sh.x = clamp(sh.x || W / 2, 30, W - 30);
  }
  addEventListener('resize', () => { if (stage !== 'closed') fit(); });

  function showMsg(title, sub, buttons) {
    msgT.dataset.t = title; msgT.textContent = title;
    msgT.classList.remove('in'); void msgT.offsetWidth; msgT.classList.add('in');
    msgS.innerHTML = sub || ''; msgA.innerHTML = '';
    buttons.forEach(([label, fn, ghost]) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'btn' + (ghost ? ' ghost' : ''); b.textContent = label;
      b.addEventListener('click', fn); msgA.appendChild(b);
    });
    msg.classList.add('show');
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
    showMsg(w ? 'Victoire' : 'Game over', `Score final : <b>${score}</b>`, [['Rejouer', startGame], ['Fermer', closeEgg, true]]);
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
    if (over) { if (win && Math.random() < dt * 3) explode(rnd(80, W - 80), rnd(60, H * .5), rnd(150, 330), 16); return; }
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
          if (s.hp <= 0) { score += 100 * s.mhp; setScore(true); explode(s.x, s.y, s.c === '#ff7ad9' ? 320 : 270, 22); sfx('boom'); }
          break;
        }
      }
    }
    sau = sau.filter(s => s.hp > 0);

    // collision soucoupe / vaisseau
    if (inv <= 0) {
      for (const s of sau) {
        if (Math.hypot(s.x - sh.x, s.y - sh.y) < s.r + 18) {
          s.hp = 0; explode(s.x, s.y, 330, 26); lives--; inv = 1.6; shake = 14; drawHearts(lives); sfx('hit');
          if (lives <= 0) { explode(sh.x, sh.y, 200, 40); endGame(false); return; }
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
    ctx.shadowColor = '#a36af7'; ctx.shadowBlur = 18; ctx.fillStyle = 'rgba(163,106,247,.28)'; ctx.strokeStyle = '#d6c2ff'; ctx.lineWidth = 2.2; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(0, -28); ctx.lineTo(10, -4); ctx.lineTo(26, 18); ctx.lineTo(10, 12); ctx.lineTo(0, 18); ctx.lineTo(-10, 12); ctx.lineTo(-26, 18); ctx.lineTo(-10, -4);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.shadowBlur = 0; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, -2, 3, 0, TAU); ctx.fill(); ctx.restore();
  }
  function drawSaucer(s) {
    const r = s.r, col = s.mhp > 1 ? `hsl(${(t * 90) % 360},95%,72%)` : (s.hit > 0 ? '#fff' : s.c);
    ctx.save(); ctx.translate(s.x, s.y); ctx.shadowColor = col; ctx.shadowBlur = 14; ctx.strokeStyle = col; ctx.lineWidth = 2;
    ctx.fillStyle = 'rgba(214,194,255,.25)'; ctx.beginPath(); ctx.arc(0, -r * .12, r * .5, Math.PI, 0); ctx.fill(); ctx.stroke();
    ctx.fillStyle = s.hit > 0 ? '#fff' : 'rgba(28,18,48,.96)'; ctx.beginPath(); ctx.ellipse(0, 0, r * 1.15, r * .38, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.shadowBlur = 0;
    for (let i = -2; i <= 2; i++) { ctx.fillStyle = i % 2 ? '#d6c2ff' : '#a36af7'; ctx.beginPath(); ctx.arc(i * r * .42, r * .05, 2.6, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#0d0b14'; ctx.fillRect(0, 0, W, H);
    const hz = H * .66;
    let g = ctx.createRadialGradient(W * .5, H * .24, 0, W * .5, H * .24, Math.max(W, H) * .72);
    g.addColorStop(0, 'rgba(91,48,145,.30)'); g.addColorStop(.58, 'rgba(42,25,68,.16)'); g.addColorStop(1, '#0d0b14');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (const s of stars) { ctx.fillStyle = `rgba(246,243,255,${.22 + s.r / 3})`; ctx.fillRect(s.x, s.y, s.r, s.r); }

    // Halo violet discret, dans l'esprit du fond interactif du portfolio
    const halo = ctx.createRadialGradient(W * .5, hz * .72, 0, W * .5, hz * .72, Math.min(W, H) * .55);
    halo.addColorStop(0, 'rgba(163,106,247,.13)'); halo.addColorStop(1, 'rgba(13,11,20,0)');
    ctx.fillStyle = halo; ctx.fillRect(0, 0, W, H);

    // Grille fine violette : on conserve la lecture arcade sans le soleil synthwave
    ctx.strokeStyle = 'rgba(163,106,247,.20)'; ctx.lineWidth = 1;
    ctx.beginPath();
    for (let j = -12; j <= 12; j++) { ctx.moveTo(W / 2 + j * 14, hz); ctx.lineTo(W / 2 + j * W * .11, H); }
    ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const u = ((i + gridOff) % 12) / 12, y = hz + (H - hz) * u * u;
      ctx.strokeStyle = `rgba(163,106,247,${(.035 + u * .18).toFixed(2)})`; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    ctx.save();
    if (shake > 0) ctx.translate(rnd(-shake, shake), rnd(-shake, shake));
    for (const s of sau) drawSaucer(s);
    ctx.shadowColor = '#a36af7'; ctx.shadowBlur = 10; ctx.fillStyle = '#fff';
    for (const b of bul) ctx.fillRect(b.x - 1.5, b.y - 10, 3, 18);
    ctx.shadowBlur = 0;
    drawShip();
    for (const p of par) { ctx.fillStyle = `hsla(${p.h},95%,70%,${Math.max(p.l / p.m, 0).toFixed(2)})`; ctx.fillRect(p.x, p.y, 3, 3); }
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
