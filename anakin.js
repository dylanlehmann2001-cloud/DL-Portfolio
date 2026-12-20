/* ==========================================================
   EASTER EGG « ANAKIN » : tape a, n, a, k, i, n à la suite -> un sabre laser bleu
   traverse l'écran et le scie en deux, façon Mustafar, puis le site se ressoude.
   Un seul fichier (CSS et HTML injectés). Échap = interrompre.
   ========================================================== */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const WORD = 'anakin';
  const T = { ign: 600, saw: 1500, split: 800, hold: 1800, join: 800 };

  /* ---------- CSS ---------- */
  document.head.insertAdjacentHTML('beforeend', `<style>
#anWrap{position:fixed;inset:0;z-index:8960;overflow:hidden;visibility:hidden}
#anWrap.on{visibility:visible;pointer-events:auto}
.anLava{position:absolute;inset:0;opacity:0;animation:anLava 1.1s ease-in-out infinite alternate;
  background:radial-gradient(ellipse 85% 55% at 50% 50%,#ffe9a8 0%,#ff7a18 22%,#c21e00 48%,#4a0a00 75%,#140200 100%)}
@keyframes anLava{to{filter:brightness(1.25) hue-rotate(-8deg)}}
.anHalf{position:absolute;inset:0;background:#0d0b14;overflow:hidden;will-change:transform}
.anHalf *{animation-duration:0s!important;animation-delay:0s!important;transition:none!important}
#anFx{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.anFlash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;mix-blend-mode:screen}
</style>`);

  /* ---------- HTML ---------- */
  document.body.insertAdjacentHTML('beforeend', `
<div id="anWrap" aria-hidden="true">
  <div class="anLava"></div>
  <canvas id="anFx"></canvas>
  <div class="anFlash"></div>
</div>`);
  const wrap = $('#anWrap'), lava = $('.anLava', wrap), cv = $('#anFx'), ctx = cv.getContext('2d'),
        flashEl = $('.anFlash', wrap);
  /* ---------- Sons : sabre laser généré en direct ---------- */
  let au = null;
  function audioInit() {
    try {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      const c = new C(); c.resume(); au = { c };
      au.m = c.createGain(); au.m.gain.value = .55; au.m.connect(c.destination);
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1100; lp.connect(au.m);
      au.g = c.createGain(); au.g.gain.value = 0; au.g.connect(lp);
      au.o = [[100, 'sawtooth', .5], [103, 'sawtooth', .5], [200, 'square', .1]].map(([f, ty, v]) => {
        const o = c.createOscillator(), og = c.createGain();
        o.type = ty; o.frequency.value = f; og.gain.value = v; o.connect(og); og.connect(au.g); o.start(); return o;
      });
      const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 17; lg.gain.value = .03;
      lfo.connect(lg); lg.connect(au.g.gain); lfo.start(); au.lfo = lfo;
      const n = c.sampleRate; au.nb = c.createBuffer(1, n, n);
      const d = au.nb.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    } catch (e) { au = null; }
  }
  function burst(d, v, f0, f1, type) {
    if (!au) return;
    const c = au.c, t = c.currentTime, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = au.nb; f.type = type; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    s.connect(f); f.connect(g); g.connect(au.m); s.start(t); s.stop(t + d + .02);
  }
  function hum(vol, pitch) {
    if (!au) return;
    const t = au.c.currentTime;
    au.g.gain.setTargetAtTime(vol, t, .05);
    au.o.forEach((o, i) => o.frequency.setTargetAtTime(pitch * [1, 1.03, 2][i], t, .08));
  }
  function audioClose() {
    if (!au) return; const a = au; au = null;
    try { a.g.gain.setTargetAtTime(0, a.c.currentTime, .05); } catch (e) { /* rien */ }
    setTimeout(() => { try { a.c.close(); } catch (e) { /* rien */ } }, 400);
  }

  /* ---------- Animation ---------- */
  let on = false, raf = 0, t0 = 0, W = 0, H = 0, dpr = 1, yL = 0, yR = 0, ang = 0, L = 0, hilt = 0;
  let splitT = 0, joinT = 0, halfTop = null, halfBot = null, spark = [], ember = [], appEl = null;
  const yAt = x => yL + (yR - yL) * (x / W);

  function fit() {
    dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    yL = H * .4; yR = H * .6; ang = Math.atan2(yR - yL, W);
    L = clamp(W * .22, 170, 340); hilt = clamp(W * .06, 50, 90);
  }

  function makeHalf(cls, clip) {
    const bg = $('#bg'), h = document.createElement('div');
    h.className = 'anHalf ' + cls; h.setAttribute('aria-hidden', 'true'); h.inert = true;
    const b = bg ? bg.cloneNode(true) : document.createElement('div'), a = appEl.cloneNode(true);
    h.append(b, a);
    h.querySelectorAll('[id]').forEach(e => e.removeAttribute('id'));
    h.style.clipPath = clip;
    wrap.insertBefore(h, lava.nextSibling);
    // recopie le canvas de constellation et les positions de défilement
    const oc = bg && $('canvas', bg), cc = $('canvas', b);
    if (oc && cc) { try { cc.getContext('2d').drawImage(oc, 0, 0); } catch (e) { /* rien */ } }
    const os = $$('.pageInner', appEl), cs = $$('.pageInner', a);
    os.forEach((o, i) => { if (cs[i]) cs[i].scrollTop = o.scrollTop; });
    return h;
  }

  function start() {
    if (on) return;
    on = true; appEl = $('.app'); fit();
    halfTop = makeHalf('top', `polygon(0 0,${W}px 0,${W}px ${yR + 1}px,0 ${yL + 1}px)`);
    halfBot = makeHalf('bot', `polygon(0 ${yL}px,${W}px ${yR}px,${W}px ${H}px,0 ${H}px)`);
    appEl.style.visibility = 'hidden';
    wrap.classList.add('on');
    splitT = joinT = 0; spark = []; ember = [];
    audioInit(); burst(.5, .5, 300, 4000, 'bandpass');
    t0 = performance.now(); raf = requestAnimationFrame(frame);
  }
  function cleanup() {
    cancelAnimationFrame(raf);
    $$('.anHalf', wrap).forEach(h => h.remove());
    wrap.classList.remove('on'); lava.style.opacity = 0; flashEl.style.opacity = 0;
    ctx.clearRect(0, 0, cv.width, cv.height);
    if (appEl) appEl.style.visibility = '';
    audioClose(); on = false;
  }

  function edge(dx, dy, a) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    ctx.shadowColor = '#ff7a18'; ctx.shadowBlur = 24; ctx.strokeStyle = `rgba(255,140,40,${a})`; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(dx, yL + dy); ctx.lineTo(W + dx, yR + dy); ctx.stroke();
    ctx.shadowBlur = 0; ctx.strokeStyle = `rgba(255,240,200,${a})`; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(dx, yL + dy); ctx.lineTo(W + dx, yR + dy); ctx.stroke(); ctx.restore();
  }
  function drawSaber(tipX, tipY, len) {
    const fl = reduce ? 1 : 1 + Math.random() * .08;
    ctx.save(); ctx.translate(tipX, tipY); ctx.rotate(ang);
    // manche
    const hx = -(len + hilt), g = ctx.createLinearGradient(0, -7, 0, 7);
    g.addColorStop(0, '#cfd4dc'); g.addColorStop(.5, '#555c69'); g.addColorStop(1, '#cfd4dc');
    ctx.fillStyle = g; ctx.fillRect(hx, -7, hilt, 14);
    ctx.fillStyle = '#20232b'; for (let i = 1; i < 5; i++) ctx.fillRect(hx + i * hilt / 5 - 2, -7, 4, 14);
    // lame
    ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    [['#2f7bff', 14 * fl, 40], ['#8fc1ff', 8 * fl, 18], ['#ffffff', 4, 0]].forEach(([col, w, blur]) => {
      ctx.shadowColor = '#2f7bff'; ctx.shadowBlur = blur; ctx.strokeStyle = col; ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(-len, 0); ctx.lineTo(0, 0); ctx.stroke();
    });
    ctx.restore();
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const e = now - t0, dt = 1 / 60;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);

    // position du sabre
    let len, xB, k = 0;
    if (e < T.ign) { len = L * ease(e / T.ign); xB = -hilt - 20; }
    else { len = L; k = clamp((e - T.ign) / T.saw, 0, 1); xB = lerp(-hilt - 20, W + 20, Math.pow(k, 1.5)); }
    const tip = xB + hilt + len, tipY = yAt(tip);
    if (!splitT && tip >= W) splitT = e;

    // avancement de la coupure puis de la soudure
    let split = 0;
    if (splitT) split = ease(clamp((e - splitT) / T.split, 0, 1));
    const holdEnd = splitT + T.split + T.hold;
    if (splitT && e > holdEnd) {
      if (!joinT) { joinT = e; burst(.3, .5, 200, 2000, 'bandpass'); }
      split = 1 - ease(clamp((e - joinT) / T.join, 0, 1));
      if (e - joinT >= T.join) { cleanup(); return; }
    }

    // tremblement
    const sh = reduce ? 0 : (splitT && e - splitT < 500 ? 8 * (1 - (e - splitT) / 500) : (e > T.ign && !splitT ? 2 : 0));
    const jx = rnd(-sh, sh), jy = rnd(-sh, sh);
    const dx = W * .02 * split, dy = H * .09 * split;
    halfTop.style.transform = `translate3d(${-dx + jx}px,${-dy + jy}px,0)`;
    halfBot.style.transform = `translate3d(${dx + jx}px,${dy + jy}px,0)`;
    lava.style.opacity = split > 0 ? 1 : 0;

    // lumière bleue projetée sur la page
    if (tip > -L && xB < W + 40) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const cx = clamp(xB + hilt + len * .5, 0, W), cy = yAt(cx), g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 380);
      g.addColorStop(0, 'rgba(47,123,255,.22)'); g.addColorStop(1, 'rgba(47,123,255,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
    }

    // trait fondu derrière la lame, puis bords incandescents des deux moitiés
    if (!splitT) {
      const x1 = clamp(tip, 0, W);
      if (x1 > 0) {
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
        ctx.shadowColor = '#ff7a18'; ctx.shadowBlur = 20; ctx.strokeStyle = 'rgba(255,140,40,.9)'; ctx.lineWidth = 7;
        ctx.beginPath(); ctx.moveTo(0, yL); ctx.lineTo(x1, yAt(x1)); ctx.stroke();
        ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(255,240,200,.95)'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(0, yL); ctx.lineTo(x1, yAt(x1)); ctx.stroke(); ctx.restore();
      }
    } else if (split > .005) {
      const a = clamp(1 - (e - splitT) / 3500, .45, 1) * (joinT ? split : 1);
      edge(-dx + jx, -dy + jy, a); edge(dx + jx, dy + jy, a);
    }

    // étincelles à la pointe
    if (!reduce && e > T.ign && tip > 0 && tip < W) {
      for (let i = 0; i < 4; i++) {
        const a = ang + Math.PI + rnd(-1.3, 1.3), v = rnd(100, 440);
        spark.push({ x: tip, y: tipY, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, l: rnd(.3, .8), m: .8, h: rnd(20, 50) });
      }
      if (Math.random() < .3) burst(.04, .25, 2000, 6000, 'highpass');
    }
    // braises de lave quand l'écran est ouvert
    if (!reduce && split > .3 && !joinT) {
      for (let i = 0; i < 2; i++) { const x = rnd(0, W); ember.push({ x, y: yAt(x) + rnd(-20, 20), vx: rnd(-20, 20), vy: -rnd(40, 150), l: rnd(1.5, 3), m: 3, s: rnd(1.5, 3.2) }); }
    }

    // déplacement et dessin des particules
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (const p of spark) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 700 * dt; p.l -= dt;
      ctx.strokeStyle = `hsla(${p.h},100%,${60 + 30 * (p.l / p.m)}%,${Math.max(p.l / p.m, 0).toFixed(2)})`; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * .03, p.y - p.vy * .03); ctx.stroke();
    }
    for (const p of ember) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.l -= dt;
      ctx.fillStyle = `rgba(255,${Math.round(120 + 80 * (p.l / p.m))},40,${Math.max(p.l / p.m, 0).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, 6.2832); ctx.fill();
    }
    ctx.restore();
    spark = spark.filter(p => p.l > 0); ember = ember.filter(p => p.l > 0);

    drawSaber(tip, tipY, len);

    // éclairs blancs à la coupure et à la soudure
    let fl = 0;
    if (!reduce) {
      if (splitT) fl = Math.max(fl, .55 * Math.max(0, 1 - (e - splitT) / 260));
      if (joinT) fl = Math.max(fl, .5 * Math.max(0, 1 - Math.abs((e - joinT) - T.join) / 200));
    }
    flashEl.style.opacity = fl.toFixed(2);

    // sons
    if (au) {
      const vol = e < T.ign ? .16 * (e / T.ign) : (joinT ? .05 : (splitT ? .09 : .17));
      hum(vol, 96 + 70 * k);
      if (splitT && !au.boomed) { au.boomed = true; burst(.6, .8, 800, 60, 'lowpass'); }
    }
  }

  function abort() { cleanup(); }

  /* ---------- Détection de « anakin » ---------- */
  let buf = '', last = 0;
  addEventListener('keydown', e => {
    if (on) {
      e.stopImmediatePropagation();
      if (e.key === 'Escape') { e.preventDefault(); abort(); }
      else if (e.key.indexOf('Arrow') === 0 || e.code === 'Space') e.preventDefault();
      return;
    }
    if (e.ctrlKey || e.altKey || e.metaKey || e.key.length !== 1) return;
    const t = e.target;
    if (t.closest && t.closest('input,textarea,select,[contenteditable]')) return;
    const egg = document.getElementById('egg'), bug = document.getElementById('bugFx');
    if ((egg && egg.classList.contains('open')) || (bug && bug.classList.contains('on'))) { buf = ''; return; }
    const n = Date.now(); if (n - last > 1500) buf = ''; last = n;
    buf = (buf + e.key.toLowerCase()).slice(-WORD.length);
    if (buf === WORD) { buf = ''; start(); }
  }, true);
  addEventListener('resize', () => { if (on) abort(); });
})();
