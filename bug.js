/* ==========================================================
   EASTER EGG « BUG » : tape b, u, g à la suite -> le site glitche et plante,
   puis redémarre. Un seul fichier (CSS et HTML injectés).
   Échap = interrompre. Avec « réduire les animations » : pas de clignotements,
   seulement l'écran de plantage.
   ========================================================== */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const SYM = '#%&@$?!*/\\<>{}01';
  const WINS = ['Impossible de charger le talent', 'Pixel introuvable (x : NaN, y : undefined)', 'Trop de violet détecté',
    'Mémoire créative saturée', 'Police Dela Gothic One en surchauffe', 'Le curseur s’est enfui',
    'Erreur 418 : je suis une théière créative', 'Alignement impossible : marge négative'];
  const LOG = ['> ERREUR FATALE : débordement de créativité', '> à Dylan.concevoir (index.html:404)', '> à Pixel.aligner (undefined:NaN)',
    '> mémoire 0x00FF4F2A corrompue', '> trop de violet détecté, refroidissement…', '> tentative de récupération…'];

  /* ---------- CSS ---------- */
  document.head.insertAdjacentHTML('beforeend', `<style>
#bugFx{position:fixed;inset:0;z-index:8900;pointer-events:none;overflow:hidden;visibility:hidden}
#bugFx.on{visibility:visible;pointer-events:auto}
.bugScan{position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(0,0,0,.28) 0 1px,transparent 1px 3px);opacity:.8}
.bugScan::after{content:'';position:absolute;left:0;right:0;height:18vh;top:-20vh;
  background:linear-gradient(transparent,rgba(163,106,247,.18),transparent);animation:bugRoll 1.6s linear infinite}
@keyframes bugRoll{to{top:110vh}}
.bugBar{position:absolute;left:0;right:0;background:#a36af7;mix-blend-mode:difference}
.bugWin{position:absolute;width:min(300px,70vw);padding:12px 16px 10px;border-radius:18px;border:1px solid var(--accent,#a36af7);
  background:rgba(20,10,34,.88);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);
  box-shadow:0 18px 40px -16px rgba(163,106,247,.7);color:var(--text,#f6f3ff);animation:bugPop .25s steps(3)}
.bugWin b{display:block;margin-bottom:6px;font:400 14px/1 var(--display,system-ui);color:var(--accent-soft,#d6c2ff)}
.bugWin span{font:400 26px/1.05 var(--body,Dongle,system-ui)}
@keyframes bugPop{from{transform:scale(.6);opacity:0}}

html.bug-on .app{animation:bugShake .18s steps(2,end) infinite}
html.bug-on .app *{text-shadow:-2px 0 rgba(0,240,255,.7),2px 0 rgba(255,0,200,.6)}
html.bug-freeze .app{animation:none;filter:grayscale(1) contrast(1.25)}
html.bug-freeze .app *{text-shadow:none}
@keyframes bugShake{
  0%{transform:translate(0,0);filter:none}
  25%{transform:translate(-6px,2px) skewX(1.5deg);filter:hue-rotate(40deg) saturate(2)}
  50%{transform:translate(5px,-3px);filter:invert(.12) contrast(1.4)}
  75%{transform:translate(-3px,4px) skewX(-2deg);filter:hue-rotate(-60deg)}
  100%{transform:translate(2px,-2px);filter:none}}

/* Écran de plantage, aux couleurs du portfolio */
#bugCrash{position:fixed;inset:0;z-index:8950;display:none;place-items:center;padding:20px;overflow:auto;
  background:radial-gradient(900px circle at 8% -10%,rgba(163,106,247,.2),transparent 60%),#0d0b14;
  color:var(--text,#f6f3ff);font:400 30px/1.08 var(--body,Dongle,system-ui)}
#bugCrash.on{display:grid;animation:bcOn .25s steps(3)}
#bugCrash::before{content:'';position:absolute;inset:0;opacity:.6;background-image:radial-gradient(rgba(255,255,255,.35) 1.2px,transparent 1.7px);
  background-size:30px 30px;-webkit-mask-image:radial-gradient(520px circle at 50% 45%,#000,transparent 70%);mask-image:radial-gradient(520px circle at 50% 45%,#000,transparent 70%)}
.bcIn{position:relative;display:grid;gap:clamp(12px,2vw,22px);width:min(720px,100%);justify-items:center;text-align:center}
.bcT{position:relative;margin:0;font:400 clamp(34px,7vw,90px)/1.04 var(--display,system-ui);letter-spacing:-.01em}
.bcT::before,.bcT::after{content:attr(data-t);content:attr(data-t) / "";position:absolute;inset:0;pointer-events:none}
/* Effet holographique : décalage cyan / magenta qui saute + dégradé irisé à lignes de balayage */
.bcT::before{color:transparent;animation:bcGlitch 2.4s steps(1) infinite}
.bcT::after{background:repeating-linear-gradient(0deg,rgba(0,0,0,.2) 0 2px,transparent 2px 4px),
    linear-gradient(105deg,#9ff 0%,#c9f 18%,#ff9fe0 34%,#fff6a8 50%,#8dffd0 66%,#8fb4ff 82%,#9ff 100%);
  background-size:auto,200% 100%;-webkit-background-clip:text;background-clip:text;
  color:transparent;-webkit-text-fill-color:transparent;animation:bcShift 4s linear infinite}
@keyframes bcShift{from{background-position:0 0,0 50%}to{background-position:0 0,200% 50%}}
@keyframes bcGlitch{
  0%,100%{clip-path:inset(0);text-shadow:-3px 0 rgba(0,240,255,.8),3px 0 rgba(255,0,200,.75)}
  20%{clip-path:inset(15% 0 55% 0);text-shadow:6px 0 rgba(0,240,255,.8),-6px 0 rgba(255,0,200,.75)}
  24%{clip-path:inset(0);text-shadow:-2px 0 rgba(0,240,255,.6),2px 0 rgba(255,0,200,.6)}
  55%{clip-path:inset(60% 0 10% 0);text-shadow:-7px 0 rgba(0,240,255,.8),7px 0 rgba(255,0,200,.75)}
  60%{clip-path:inset(0);text-shadow:-4px 0 rgba(0,240,255,.8),4px 0 rgba(255,0,200,.75)}
  80%{clip-path:inset(35% 0 35% 0);text-shadow:8px 0 rgba(0,240,255,.8),-8px 0 rgba(255,0,200,.75)}}
.bcSub{margin:0;color:var(--muted,#aaa3bd);font-size:clamp(26px,2.1vw,33px)}
.bcLog{justify-self:stretch;margin:0;min-height:7.5em;padding:clamp(14px,2.4vw,24px);border-radius:clamp(20px,3vw,30px);
  background:var(--panel,rgba(255,255,255,.045));border:1px solid var(--line,rgba(255,255,255,.11));text-align:left;
  color:var(--accent-soft,#d6c2ff);font:400 clamp(24px,2vw,30px)/1.1 var(--body,Dongle,system-ui);white-space:pre-wrap}
.bcBar{justify-self:stretch;height:14px;border-radius:999px;background:rgba(255,255,255,.07);overflow:hidden}
.bcBar i{display:block;height:100%;width:0;border-radius:inherit;
  background:linear-gradient(90deg,#7b3fe0,var(--accent,#a36af7) 60%,var(--accent-soft,#d6c2ff));box-shadow:0 0 18px rgba(163,106,247,.55)}
.bcPct{font:400 clamp(18px,2vw,26px)/1 var(--display,system-ui);color:var(--accent-soft,#d6c2ff)}
#bugCrash.off{animation:bcOut .7s cubic-bezier(.7,0,.3,1) forwards}
@keyframes bcOn{from{opacity:0}}
@keyframes bcOut{0%{clip-path:inset(0)}55%{clip-path:inset(49.6% 0 49.6% 0);filter:brightness(2)}100%{clip-path:inset(49.6% 50% 49.6% 50%);opacity:0}}
@media (prefers-reduced-motion:reduce){.bugScan::after,.bcT::before,.bcT::after{animation:none}.bcT::before{display:none}}
</style>`);

  /* ---------- HTML ---------- */
  document.body.insertAdjacentHTML('beforeend', `
<div id="bugFx" aria-hidden="true"><div class="bugScan"></div></div>
<div id="bugCrash" role="alert" aria-hidden="true"><div class="bcIn">
  <h2 class="bcT" data-t="Erreur fatale">Erreur fatale</h2>
  <p class="bcSub">Le portfolio a rencontré un problème et doit redémarrer.</p>
  <pre class="bcLog"></pre>
  <div class="bcBar"><i></i></div><div class="bcPct">0%</div>
</div></div>`);
  const fx = $('#bugFx'), crashEl = $('#bugCrash'), logEl = $('.bcLog', crashEl), subEl = $('.bcSub', crashEl),
        barEl = $('.bcBar i', crashEl), pctEl = $('.bcPct', crashEl), root = document.documentElement;

  /* ---------- Sons (générés, aucun fichier) ---------- */
  const au = { c: null };
  function sfx(kind) {
    try {
      if (!au.c) {
        const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
        au.c = new C(); const n = au.c.sampleRate; au.nb = au.c.createBuffer(1, n, n);
        const d = au.nb.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      }
      const c = au.c, t = c.currentTime; c.resume();
      const burst = (at, d, v, hp) => {
        const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
        s.buffer = au.nb; f.type = 'highpass'; f.frequency.value = hp;
        g.gain.setValueAtTime(v, at); g.gain.exponentialRampToValueAtTime(.0001, at + d);
        s.connect(f); f.connect(g); g.connect(c.destination); s.start(at); s.stop(at + d + .02);
      };
      const tone = (f1, f2, at, d, type, v) => {
        const o = c.createOscillator(), g = c.createGain();
        o.type = type; o.frequency.setValueAtTime(f1, at); o.frequency.exponentialRampToValueAtTime(f2, at + d);
        g.gain.setValueAtTime(v, at); g.gain.exponentialRampToValueAtTime(.0001, at + d);
        o.connect(g); g.connect(c.destination); o.start(at); o.stop(at + d + .05);
      };
      if (kind === 'glitch') { for (let i = 0; i < 14; i++) burst(t + i * .18 + Math.random() * .1, rnd(.03, .12), rnd(.12, .3), rnd(400, 4000)); tone(60, 50, t, 2.6, 'sawtooth', .06); }
      else if (kind === 'crash') { tone(500, 30, t, .9, 'sawtooth', .18); burst(t, .5, .4, 200); }
      else if (kind === 'boot') { tone(880, 880, t, .12, 'square', .06); tone(1320, 1320, t + .14, .18, 'square', .06); }
    } catch (e) { /* le son est facultatif */ }
  }

  /* ---------- Texte corrompu ---------- */
  let nodes = [];
  const orig = new Map();
  function collect() {
    nodes = []; orig.clear();
    const w = document.createTreeWalker($('.app'), NodeFilter.SHOW_TEXT, {
      acceptNode: n => n.nodeValue.trim() && !/^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP
    });
    while (w.nextNode()) { nodes.push(w.currentNode); orig.set(w.currentNode, w.currentNode.nodeValue); }
  }
  function scramble() {
    if (!nodes.length) return;
    for (let i = 0, n = Math.max(8, nodes.length * .1); i < n; i++) {
      const nd = pick(nodes), o = orig.get(nd);
      nd.nodeValue = Math.random() < .35 ? o : o.replace(/\S/g, c => Math.random() < .4 ? pick(SYM) : c);
    }
  }
  const restore = () => nodes.forEach(n => { n.nodeValue = orig.get(n); });

  /* ---------- Déroulé ---------- */
  let active = false, timers = [], scramT = 0, barT = 0, winT = 0, progT = 0, buf = '', last = 0;
  const later = (fn, ms) => { const id = setTimeout(fn, ms); timers.push(id); return id; };
  const clearAll = () => { timers.forEach(clearTimeout); timers = []; clearInterval(scramT); clearInterval(barT); clearInterval(winT); clearInterval(progT); };
  const clearFx = () => fx.querySelectorAll('.bugBar,.bugWin').forEach(e => e.remove());

  function bar() {
    const b = document.createElement('div'); b.className = 'bugBar';
    b.style.top = rnd(0, 100) + 'vh'; b.style.height = rnd(3, 70) + 'px'; b.style.opacity = rnd(.3, .9).toFixed(2);
    fx.appendChild(b); setTimeout(() => b.remove(), 110);
  }
  function win(m) {
    const w = document.createElement('div'); w.className = 'bugWin';
    w.style.left = rnd(3, 62) + '%'; w.style.top = rnd(12, 72) + '%';
    w.innerHTML = `<b>Erreur</b><span>${m}</span>`; fx.appendChild(w);
  }

  function start() {
    if (active) return;
    active = true; collect(); fx.classList.add('on');
    if (reduce) { later(crash, 300); return; }
    root.classList.add('bug-on'); sfx('glitch');
    scramT = setInterval(scramble, 90); barT = setInterval(bar, 70);
    let n = 0;
    later(() => { winT = setInterval(() => { if (n < 8) win(WINS[n++ % WINS.length]); }, 300); }, 700);
    later(() => { clearInterval(scramT); clearInterval(barT); clearInterval(winT); root.classList.add('bug-freeze'); }, 2700);
    later(crash, 3500);
  }

  function crash() {
    clearInterval(scramT); clearInterval(barT); clearInterval(winT);
    clearFx(); root.classList.remove('bug-on', 'bug-freeze'); restore();
    crashEl.classList.add('on'); crashEl.setAttribute('aria-hidden', 'false'); sfx('crash');
    logEl.textContent = ''; barEl.style.width = '0%'; pctEl.textContent = '0%';
    LOG.forEach((l, i) => later(() => { logEl.textContent += l + '\n'; }, 500 + i * 450));
    let p = 0;
    later(() => {
      progT = setInterval(() => {
        p = Math.min(100, p + (Math.random() < .2 ? 0 : rnd(2, 9)));
        barEl.style.width = p + '%'; pctEl.textContent = Math.round(p) + '%';
        if (p >= 100) { clearInterval(progT); subEl.textContent = 'Redémarrage…'; later(reboot, 800); }
      }, 140);
    }, 1200);
  }

  function reboot() {
    clearInterval(progT);
    sfx('boot');
    crashEl.classList.add('off');
    // le site réapparaît : les animations d'entrée se rejouent
    root.classList.remove('ready');
    const pg = $('.page.is-current'); if (pg) pg.classList.remove('is-current');
    later(() => { root.classList.add('ready'); if (pg) pg.classList.add('is-current'); }, 250);
    later(done, 750);
  }
  function done() {
    crashEl.classList.remove('on', 'off'); crashEl.setAttribute('aria-hidden', 'true');
    subEl.textContent = 'Le portfolio a rencontré un problème et doit redémarrer.';
    fx.classList.remove('on'); clearFx();
    if (au.c) { au.c.close(); au.c = null; }
    active = false;
  }
  function abort() {
    clearAll(); clearFx(); root.classList.remove('bug-on', 'bug-freeze'); restore();
    crashEl.classList.remove('on', 'off'); fx.classList.remove('on'); root.classList.add('ready');
    const pg = $('.page.is-current'); if (pg) pg.classList.add('is-current');
    subEl.textContent = 'Le portfolio a rencontré un problème et doit redémarrer.';
    if (au.c) { au.c.close(); au.c = null; }
    active = false;
  }

  /* ---------- Détection de la séquence b, u, g ---------- */
  addEventListener('keydown', e => {
    if (active) {
      e.stopImmediatePropagation();
      if (e.key === 'Escape') { e.preventDefault(); abort(); }
      else if (e.key.indexOf('Arrow') === 0 || e.code === 'Space') e.preventDefault();
      return;
    }
    if (e.ctrlKey || e.altKey || e.metaKey || e.key.length !== 1) return;
    const t = e.target;
    if (t.closest && t.closest('input,textarea,select,[contenteditable]')) return;
    const egg = document.getElementById('egg');
    if (egg && egg.classList.contains('open')) { buf = ''; return; }
    const n = Date.now(); if (n - last > 1500) buf = ''; last = n;
    buf = (buf + e.key.toLowerCase()).slice(-3);
    if (buf === 'bug') { buf = ''; start(); }
  }, true);
})();
