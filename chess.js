/* ==========================================================
   EASTER EGG « CHESS » : tape c, h, e, s, s à la suite -> partie d'échecs contre
   l'ordinateur, 3 niveaux. Moteur complet (roque, prise en passant, promotion,
   échec et mat, pat, nulles). Un seul fichier (CSS et HTML injectés).
   Échap = quitter. Tu joues les blancs (en bas).
   ========================================================== */
(() => {
  'use strict';

  /* ENGINE START */
  const P = 1, N = 2, B = 3, R = 4, Q = 5, K = 6;
  const VAL = [0, 100, 320, 330, 500, 900, 0];
  const RAYD = [], RAYO = [], KN = [], KG = [];
  for (let s = 0; s < 64; s++) {
    const r = s >> 3, c = s & 7;
    const ray = (dr, dc) => { const a = []; let y = r + dr, x = c + dc; while (y >= 0 && y < 8 && x >= 0 && x < 8) { a.push(y * 8 + x); y += dr; x += dc; } return a; };
    const step = l => { const a = []; for (const [dr, dc] of l) { const y = r + dr, x = c + dc; if (y >= 0 && y < 8 && x >= 0 && x < 8) a.push(y * 8 + x); } return a; };
    RAYD.push([ray(-1, -1), ray(-1, 1), ray(1, -1), ray(1, 1)]);
    RAYO.push([ray(-1, 0), ray(1, 0), ray(0, -1), ray(0, 1)]);
    KN.push(step([[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]]));
    KG.push(step([[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]]));
  }
  const CRM = new Int8Array(64).fill(15);
  CRM[0] = 7; CRM[7] = 11; CRM[56] = 13; CRM[63] = 14; CRM[60] = 12; CRM[4] = 3;

  function newPos() {
    const b = new Int8Array(64), back = [R, N, B, Q, K, B, N, R];
    for (let c = 0; c < 8; c++) { b[c] = -back[c]; b[8 + c] = -P; b[48 + c] = P; b[56 + c] = back[c]; }
    return { b, turn: 1, cr: 15, ep: -1, hist: [], kp: [60, 4] };
  }
  function attacked(pos, sq, by) {
    const b = pos.b, r = sq >> 3, c = sq & 7, pr = r + by;
    if (pr >= 0 && pr < 8) { if (c > 0 && b[pr * 8 + c - 1] === by * P) return true; if (c < 7 && b[pr * 8 + c + 1] === by * P) return true; }
    for (const s of KN[sq]) if (b[s] === by * N) return true;
    for (const s of KG[sq]) if (b[s] === by * K) return true;
    for (const ray of RAYD[sq]) for (const s of ray) { const p = b[s]; if (p) { if (p === by * B || p === by * Q) return true; break; } }
    for (const ray of RAYO[sq]) for (const s of ray) { const p = b[s]; if (p) { if (p === by * R || p === by * Q) return true; break; } }
    return false;
  }
  const inCheck = pos => attacked(pos, pos.kp[pos.turn > 0 ? 0 : 1], -pos.turn);

  function gen(pos, caps) {
    const b = pos.b, t = pos.turn, mv = [];
    const add = (f, to, fl, pr) => mv.push(f | (to << 6) | ((pr || 0) << 12) | ((fl || 0) << 15));
    for (let f = 0; f < 64; f++) {
      const p = b[f]; if (!p || (p > 0) !== (t > 0)) continue;
      const a = p * t;
      if (a === P) {
        const r = f >> 3, c = f & 7, dir = -t, nr = r + dir, promo = nr === 0 || nr === 7;
        if (nr < 0 || nr > 7) continue;
        if (!caps || promo) {
          const o = nr * 8 + c;
          if (!b[o]) {
            if (promo) for (const q of [5, 4, 3, 2]) add(f, o, 0, q);
            else { add(f, o); if (!caps && r === (t > 0 ? 6 : 1) && !b[o + dir * 8]) add(f, o + dir * 8, 3); }
          }
        }
        for (const dc of [-1, 1]) {
          const x = c + dc; if (x < 0 || x > 7) continue;
          const o = nr * 8 + x, q = b[o];
          if (q && (q > 0) !== (t > 0)) { if (promo) for (const pp of [5, 4, 3, 2]) add(f, o, 0, pp); else add(f, o); }
          else if (!q && o === pos.ep) add(f, o, 1);
        }
      } else if (a === N || a === K) {
        for (const o of (a === N ? KN : KG)[f]) { const q = b[o]; if (!q) { if (!caps) add(f, o); } else if ((q > 0) !== (t > 0)) add(f, o); }
        if (a === K && !caps) {
          const opp = -t;
          if (t > 0 && f === 60) {
            if ((pos.cr & 1) && !b[61] && !b[62] && b[63] === R && !attacked(pos, 60, opp) && !attacked(pos, 61, opp) && !attacked(pos, 62, opp)) add(60, 62, 2);
            if ((pos.cr & 2) && !b[59] && !b[58] && !b[57] && b[56] === R && !attacked(pos, 60, opp) && !attacked(pos, 59, opp) && !attacked(pos, 58, opp)) add(60, 58, 2);
          } else if (t < 0 && f === 4) {
            if ((pos.cr & 4) && !b[5] && !b[6] && b[7] === -R && !attacked(pos, 4, opp) && !attacked(pos, 5, opp) && !attacked(pos, 6, opp)) add(4, 6, 2);
            if ((pos.cr & 8) && !b[3] && !b[2] && !b[1] && b[0] === -R && !attacked(pos, 4, opp) && !attacked(pos, 3, opp) && !attacked(pos, 2, opp)) add(4, 2, 2);
          }
        }
      } else {
        const sets = a === B ? [RAYD[f]] : a === R ? [RAYO[f]] : [RAYD[f], RAYO[f]];
        for (const set of sets) for (const ray of set) for (const o of ray) {
          const q = b[o];
          if (!q) { if (!caps) add(f, o); } else { if ((q > 0) !== (t > 0)) add(f, o); break; }
        }
      }
    }
    return mv;
  }
  function make(pos, m) {
    const f = m & 63, t = (m >> 6) & 63, pr = (m >> 12) & 7, fl = (m >> 15) & 3, b = pos.b, p = b[f], tn = pos.turn;
    let cap = b[t];
    if (fl === 1) { const cs = t + tn * 8; cap = b[cs]; b[cs] = 0; }
    pos.hist.push(cap, pos.cr, pos.ep);
    b[t] = pr ? tn * pr : p; b[f] = 0;
    if (fl === 2) { if (t > f) { b[f + 1] = b[f + 3]; b[f + 3] = 0; } else { b[f - 1] = b[f - 4]; b[f - 4] = 0; } }
    if (p === tn * K) pos.kp[tn > 0 ? 0 : 1] = t;
    pos.cr &= CRM[f] & CRM[t];
    pos.ep = fl === 3 ? (f + t) >> 1 : -1;
    pos.turn = -tn;
  }
  function unmake(pos, m) {
    const f = m & 63, t = (m >> 6) & 63, pr = (m >> 12) & 7, fl = (m >> 15) & 3, b = pos.b;
    pos.ep = pos.hist.pop(); pos.cr = pos.hist.pop(); const cap = pos.hist.pop();
    const tn = -pos.turn; pos.turn = tn;
    const p = pr ? tn * P : b[t];
    b[f] = p;
    if (fl === 1) { b[t] = 0; b[t + tn * 8] = cap; } else b[t] = cap;
    if (fl === 2) { if (t > f) { b[f + 3] = b[f + 1]; b[f + 1] = 0; } else { b[f - 4] = b[f - 1]; b[f - 1] = 0; } }
    if (p === tn * K) pos.kp[tn > 0 ? 0 : 1] = f;
  }
  function legalMoves(pos) {
    const out = [], me = pos.turn;
    for (const m of gen(pos, false)) {
      make(pos, m);
      if (!attacked(pos, pos.kp[me > 0 ? 0 : 1], -me)) out.push(m);
      unmake(pos, m);
    }
    return out;
  }
  function perft(pos, d) {
    if (!d) return 1;
    let n = 0; const me = pos.turn;
    for (const m of gen(pos, false)) {
      make(pos, m);
      if (!attacked(pos, pos.kp[me > 0 ? 0 : 1], -me)) n += perft(pos, d - 1);
      unmake(pos, m);
    }
    return n;
  }

  /* --- Intelligence artificielle --- */
  const INF = 1e6, MATE = 1e5;
  let nodes = 0, deadline = 0, stop = false;
  function evalPos(pos) {
    const b = pos.b; let s = 0;
    for (let q = 0; q < 64; q++) {
      const p = b[q]; if (!p) continue;
      const a = p > 0 ? p : -p, w = p > 0, r = q >> 3, f = q & 7, adv = w ? 7 - r : r;
      const cen = (3.5 - Math.abs(f - 3.5)) + (3.5 - Math.abs(r - 3.5));
      let v = VAL[a];
      if (a === 1) v += adv * adv * 3 + cen * 2;
      else if (a === 2 || a === 3) v += cen * 6 - (adv === 0 ? 12 : 0);
      else if (a === 4) v += adv === 6 ? 20 : 0;
      else if (a === 5) v += cen * 1.5;
      else v += adv === 0 ? 20 + ((f === 6 || f === 2) ? 15 : 0) : -adv * 12;
      s += w ? v : -v;
    }
    return pos.turn > 0 ? s : -s;
  }
  function order(pos, ms) {
    const b = pos.b;
    return ms.map(m => {
      const cp = b[(m >> 6) & 63], p = b[m & 63]; let s = 0;
      if (cp) s = 100 + 10 * Math.abs(cp) - Math.abs(p); else if (((m >> 15) & 3) === 1) s = 105;
      if ((m >> 12) & 7) s += 50;
      return [s, m];
    }).sort((x, y) => y[0] - x[0]).map(x => x[1]);
  }
  function qs(pos, alpha, beta, d) {
    if (++nodes % 2048 === 0 && performance.now() > deadline) stop = true;
    if (stop) return 0;
    const st = evalPos(pos);
    if (d >= 4 || st >= beta) return st;
    if (st > alpha) alpha = st;
    const me = pos.turn;
    for (const m of order(pos, gen(pos, true))) {
      make(pos, m);
      if (attacked(pos, pos.kp[me > 0 ? 0 : 1], -me)) { unmake(pos, m); continue; }
      const s = -qs(pos, -beta, -alpha, d + 1);
      unmake(pos, m);
      if (stop) return 0;
      if (s >= beta) return s;
      if (s > alpha) alpha = s;
    }
    return alpha;
  }
  function search(pos, depth, alpha, beta, ply) {
    if (++nodes % 2048 === 0 && performance.now() > deadline) stop = true;
    if (stop) return 0;
    if (depth <= 0) return qs(pos, alpha, beta, 0);
    const me = pos.turn; let best = -INF, legal = 0;
    for (const m of order(pos, gen(pos, false))) {
      make(pos, m);
      if (attacked(pos, pos.kp[me > 0 ? 0 : 1], -me)) { unmake(pos, m); continue; }
      legal++;
      const s = -search(pos, depth - 1, -beta, -alpha, ply + 1);
      unmake(pos, m);
      if (stop) return 0;
      if (s > best) best = s;
      if (best > alpha) alpha = best;
      if (alpha >= beta) break;
    }
    if (!legal) return inCheck(pos) ? -MATE + ply : 0;
    return best;
  }
  const CFG = [null, { d: 1, noise: 140, ms: 500 }, { d: 3, noise: 35, ms: 1000 }, { d: 6, noise: 0, ms: 1800 }];
  function think(pos, lv) {
    const cfg = CFG[lv], legal = legalMoves(pos);
    if (!legal.length) return 0;
    if (lv === 1 && Math.random() < .2) return legal[Math.floor(Math.random() * legal.length)];
    nodes = 0; stop = false; deadline = performance.now() + cfg.ms;
    let ordered = order(pos, legal), best = ordered[0];
    const wide = cfg.noise > 10; // niveaux faciles : fenêtre complète + imprécision volontaire
    for (let d = 1; d <= cfg.d; d++) {
      let bs = -INF, bm = ordered[0], alpha = -INF; const scored = [];
      for (const m of ordered) {
        make(pos, m);
        let s = -search(pos, d - 1, -INF, wide ? INF : -alpha, 1);
        unmake(pos, m);
        if (stop) break;
        if (wide) s += (Math.random() - .5) * 2 * cfg.noise; // le hasard ne s'applique qu'aux scores exacts
        scored.push([s, m]);
        if (s > bs) { bs = s; bm = m; }
        if (!wide && s > alpha) alpha = s;
      }
      if (stop) break;
      best = bm;
      ordered = scored.sort((x, y) => y[0] - x[0]).map(x => x[1]);
      if (bs > MATE - 100) break;
    }
    return best;
  }
  /* ENGINE END */
  if (typeof document === 'undefined') { globalThis.__engine = { newPos, make, unmake, legalMoves, perft, gen, think, inCheck, attacked }; return; }

  /* ---------- Interface ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const GL = { 1: '♟', 2: '♞', 3: '♝', 4: '♜', 5: '♛', 6: '♚' };
  const FR = { 2: 'C', 3: 'F', 4: 'T', 5: 'D', 6: 'R' };
  const LV = [null,
    { n: 'Facile', d: 'Il joue vite et se trompe souvent. Idéal pour s’échauffer.' },
    { n: 'Moyen', d: 'Il voit deux coups d’avance et punit les erreurs simples.' },
    { n: 'Difficile', d: 'Il calcule en profondeur et exploite la moindre faiblesse.' }];
  const sqName = s => 'abcdefgh'[s & 7] + (8 - (s >> 3));
  const WORD = 'chess';

  document.head.insertAdjacentHTML('beforeend', `<style>
#chess{position:fixed;inset:0;z-index:8500;background:rgba(13,11,20,.95);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);
  opacity:0;visibility:hidden;transition:opacity .4s,visibility 0s .4s;color:var(--text,#f6f3ff);font:400 30px/1.08 var(--body,Dongle,system-ui);overflow:hidden}
#chess.open{opacity:1;visibility:visible;transition:opacity .4s}
#chess::before{content:'';position:absolute;inset:0;pointer-events:none;
  background:radial-gradient(900px circle at 8% -10%,rgba(163,106,247,.16),transparent 60%),
    radial-gradient(rgba(255,255,255,.3) 1.2px,transparent 1.7px) 0 0/30px 30px;
  -webkit-mask-image:radial-gradient(600px circle at 50% 40%,#000,transparent 75%);mask-image:radial-gradient(600px circle at 50% 40%,#000,transparent 75%)}
.cMenu,.cGame,.cMsg{position:absolute;inset:0;display:none}
#chess.menu .cMenu{display:grid;place-items:center;padding:20px;overflow:auto}
#chess.game .cGame{display:flex;flex-direction:column;align-items:center;gap:14px;overflow:auto;
  padding:max(14px,env(safe-area-inset-top,0px)) max(12px,env(safe-area-inset-right,0px)) 16px max(12px,env(safe-area-inset-left,0px))}
.cMsg.show{display:grid;place-items:center;padding:20px;z-index:5;background:rgba(13,11,20,.55)}

/* Titres : lettres qui montent + calque holographique (comme les titres du portfolio) */
.ceh{position:relative;margin:0;font:400 var(--fs,40px)/1.04 var(--display,'Dela Gothic One',system-ui);letter-spacing:-.01em;text-align:center;color:var(--text,#f6f3ff);overflow-wrap:break-word}
.ceh .w{display:inline-block;white-space:nowrap}
.ceh .ch{display:inline-block;opacity:0;animation:cChIn .85s var(--ease,cubic-bezier(.2,.8,.2,1)) calc(var(--c) * 24ms + var(--b,.25s)) both}
@keyframes cChIn{from{opacity:0;transform:translateY(.7em) rotate(8deg);filter:blur(6px)}to{opacity:1;transform:none;filter:blur(0)}}
.ceh::before,.ceh::after{content:attr(data-t);content:attr(data-t) / "";position:absolute;inset:0;pointer-events:none;opacity:0}
.ceh::before{color:transparent;animation:cOv .6s var(--dl,1s) forwards,cGlitch 2.4s steps(1) infinite}
.ceh::after{background:repeating-linear-gradient(0deg,rgba(0,0,0,.2) 0 2px,transparent 2px 4px),
    linear-gradient(105deg,#9ff 0%,#c9f 18%,#ff9fe0 34%,#fff6a8 50%,#8dffd0 66%,#8fb4ff 82%,#9ff 100%);
  background-size:auto,200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;
  animation:cOv .6s var(--dl,1s) forwards,cShift 4s linear infinite}
@keyframes cOv{to{opacity:1}}
@keyframes cShift{from{background-position:0 0,0 50%}to{background-position:0 0,200% 50%}}
@keyframes cGlitch{0%,100%{text-shadow:-2px 0 rgba(0,240,255,.75),2px 0 rgba(255,0,200,.7)}30%{text-shadow:3px 0 rgba(0,240,255,.75),-3px 0 rgba(255,0,200,.7)}
  34%{text-shadow:-1px 0 rgba(0,240,255,.5),1px 0 rgba(255,0,200,.5)}70%{text-shadow:-4px 0 rgba(0,240,255,.75),4px 0 rgba(255,0,200,.7)}}

/* Menu : choix du niveau */
.cCard{display:grid;justify-items:center;gap:clamp(14px,2vw,24px);width:min(860px,100%);padding:clamp(20px,4vw,48px);
  border-radius:clamp(24px,3vw,34px);background:var(--panel,rgba(255,255,255,.045));border:1px solid var(--line,rgba(255,255,255,.11))}
.cCard .ceh{--fs:clamp(30px,6vw,64px)}
.cSub{margin:0;color:var(--muted,#aaa3bd);font-size:clamp(26px,2.1vw,33px);line-height:1.08;text-align:center}
.cLevels{display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(10px,1.6vw,18px);width:100%}
.cLv{display:grid;gap:10px;align-content:start;text-align:left;padding:clamp(16px,2vw,24px);border-radius:24px;cursor:pointer;
  border:1px solid var(--line,rgba(255,255,255,.11));background:rgba(255,255,255,.04);color:inherit;font:inherit;
  transition:border-color .3s,transform .4s var(--ease,ease),background .3s}
.cLv:hover,.cLv:focus-visible{border-color:var(--accent,#a36af7);transform:translateY(-3px);background:rgba(163,106,247,.1)}
.cLvT{font:400 clamp(17px,1.8vw,24px)/1.1 var(--display,system-ui);color:var(--accent-soft,#d6c2ff)}
.cLvD{color:var(--muted,#aaa3bd);font-size:clamp(24px,1.8vw,28px);line-height:1.05}
.cMeter{display:flex;gap:6px}
.cMeter i{width:34px;height:8px;border-radius:999px;background:rgba(255,255,255,.1)}
.cMeter i.on{background:linear-gradient(90deg,#7b3fe0,var(--accent,#a36af7));box-shadow:0 0 12px rgba(163,106,247,.6)}

/* Barre du haut : même verre dépoli que la navigation */
.cBar{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;width:min(1040px,100%)}
.cInfo,.cPill{border:1px solid var(--line,rgba(255,255,255,.11));background:rgba(255,255,255,.06);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px)}
.cInfo{display:flex;align-items:center;gap:12px;min-height:48px;padding:4px 20px 0;border-radius:999px;font-weight:700;font-size:clamp(23px,1.8vw,28px);line-height:1}
.cDot{width:10px;height:10px;margin-top:-3px;border-radius:50%;background:var(--accent,#a36af7);box-shadow:0 0 12px var(--accent,#a36af7)}
.cInfo.think .cDot{animation:cPulse .7s ease-in-out infinite alternate}
@keyframes cPulse{to{transform:scale(1.6);opacity:.4}}
.cLvl{color:var(--muted,#aaa3bd)}
.cBtns{display:flex;gap:8px;flex-wrap:wrap}
.cPill{min-height:44px;padding:4px 20px 0;border-radius:999px;color:var(--text,#f6f3ff);font:700 clamp(23px,1.8vw,28px)/1 var(--body,Dongle,system-ui);cursor:pointer;transition:background .3s,color .3s,border-color .3s}
.cPill:hover:not(:disabled){background:var(--accent,#a36af7);border-color:var(--accent,#a36af7);color:var(--ink,#140a22)}
.cPill:disabled{opacity:.4;cursor:default}

/* Plateau */
.cMain{display:flex;flex-wrap:wrap;justify-content:center;align-items:flex-start;gap:clamp(14px,2.4vw,32px);--bs:min(92vw,calc(100dvh - 150px),640px)}
.cBoard{position:relative;width:var(--bs);height:var(--bs);display:grid;grid-template:repeat(8,1fr)/repeat(8,1fr);overflow:hidden;
  border-radius:clamp(14px,2vw,22px);background:#140d26;border:1px solid var(--line,rgba(255,255,255,.11));box-shadow:0 30px 80px -30px rgba(163,106,247,.55)}
.cBoard.enter .sq{animation:cSq .5s var(--ease,ease) calc((var(--r) + var(--c)) * 35ms) both}
@keyframes cSq{from{opacity:0;transform:scale(.7)}}
.sq{position:relative;display:grid;place-items:center;font-size:calc(var(--bs) / 8 * .74);line-height:1;cursor:pointer}
.sq.l{background-color:rgba(163,106,247,.14)}
.sq.d{background-color:rgba(163,106,247,.38)}
.sq.lm{background-image:linear-gradient(rgba(214,194,255,.22),rgba(214,194,255,.22))}
.sq.sel{box-shadow:inset 0 0 0 3px var(--accent-soft,#d6c2ff)}
.sq.chk{animation:cChk .9s ease-in-out infinite alternate}
@keyframes cChk{to{box-shadow:inset 0 0 24px 6px rgba(255,255,255,.55)}}
.sq.tg::after{content:'';position:absolute;width:26%;height:26%;border-radius:50%;background:rgba(214,194,255,.6);pointer-events:none}
.sq.tg.cap::after{width:90%;height:90%;background:transparent;border:3px solid rgba(214,194,255,.85)}
.rk,.fl{position:absolute;font:700 clamp(12px,1.5vw,18px)/1 var(--body,Dongle,system-ui);font-style:normal;color:rgba(246,243,255,.5);pointer-events:none}
.rk{top:4px;left:5px}.fl{bottom:3px;right:5px}
.pc{width:100%;height:100%;display:grid;place-items:center;pointer-events:none;
  font-family:'Segoe UI Symbol','Noto Sans Symbols 2','Apple Symbols','DejaVu Sans',sans-serif;font-variant-emoji:text}
.pc.w{color:#f6f3ff;-webkit-text-stroke:1px #a36af7;text-shadow:0 0 14px rgba(214,194,255,.5)}
.pc.b{color:#1a0f33;-webkit-text-stroke:1px #d6c2ff;text-shadow:0 0 12px rgba(163,106,247,.55)}
.pc.mv{position:relative;z-index:2;animation:cSlide .3s var(--ease,ease)}
@keyframes cSlide{from{transform:translate(calc(var(--dx) * 100%),calc(var(--dy) * 100%))}}

/* Panneau latéral */
.cSide{display:grid;grid-template-rows:auto 1fr auto;gap:12px;width:min(300px,92vw);height:var(--bs)}
.cBox{padding:clamp(12px,1.6vw,18px);border-radius:22px;background:var(--panel,rgba(255,255,255,.045));border:1px solid var(--line,rgba(255,255,255,.11));min-height:0}
.cBox h3{margin:0 0 8px;font:400 14px/1.1 var(--display,system-ui);color:var(--accent-soft,#d6c2ff)}
.cCap{display:flex;flex-wrap:wrap;gap:2px;min-height:30px;font-size:26px;line-height:1;font-family:'Segoe UI Symbol','Noto Sans Symbols 2','Apple Symbols',sans-serif}
.cCap .w{color:#f6f3ff}.cCap .b{color:#a36af7}
.cMoves{display:flex;flex-direction:column}
.cList{margin:0;padding:0;list-style:none;overflow-y:auto;flex:1;scrollbar-width:thin;scrollbar-color:var(--accent,#a36af7) transparent;
  display:grid;grid-template-columns:auto 1fr 1fr;gap:2px 10px;align-content:start;font-size:26px;line-height:1.05}
.cList .n{color:var(--muted,#aaa3bd)}
.cPromo{position:absolute;inset:0;z-index:4;display:none;place-items:center;background:rgba(13,11,20,.75)}
.cPromo.show{display:grid}
.cPromo div{display:flex;gap:10px;padding:14px;border-radius:22px;background:rgba(20,13,38,.95);border:1px solid var(--accent,#a36af7)}
.cPromo button{width:calc(var(--bs) / 8 * 1.1);height:calc(var(--bs) / 8 * 1.1);border-radius:16px;border:1px solid var(--line,rgba(255,255,255,.11));
  background:rgba(255,255,255,.05);color:#f6f3ff;-webkit-text-stroke:1px #a36af7;font-size:calc(var(--bs) / 8 * .8);cursor:pointer;
  font-family:'Segoe UI Symbol','Noto Sans Symbols 2','Apple Symbols',sans-serif;transition:border-color .3s,background .3s}
.cPromo button:hover{border-color:var(--accent,#a36af7);background:rgba(163,106,247,.18)}
.cBoardWrap{position:relative}

/* Fin de partie */
.cEnd{display:grid;justify-items:center;gap:clamp(12px,2vw,22px);max-width:min(92vw,720px);text-align:center;padding:clamp(22px,4vw,48px);
  border-radius:clamp(24px,3vw,34px);background:rgba(13,11,20,.82);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border:1px solid var(--line,rgba(255,255,255,.11))}
.cEnd .ceh{--fs:clamp(34px,8vw,88px)}
.cActs{display:flex;flex-wrap:wrap;justify-content:center;gap:12px}
#chess .cActs .btn{width:auto}

@media (max-width:860px){.cSide{height:auto;grid-template-rows:none}.cList{max-height:130px}.cLevels{grid-template-columns:1fr}}
</style>`);

  document.body.insertAdjacentHTML('beforeend', `
<div id="chess" role="dialog" aria-modal="true" aria-label="Partie d’échecs" inert>
  <div class="cMenu"><div class="cCard">
    <h2 class="ceh" id="cMenuT"></h2>
    <p class="cSub">Choisis ton niveau. Tu joues les blancs.</p>
    <div class="cLevels">${[1, 2, 3].map(i => `<button class="cLv" type="button" data-lv="${i}"><span class="cLvT">${LV[i].n}</span>
      <span class="cMeter">${[1, 2, 3].map(k => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</span><span class="cLvD">${LV[i].d}</span></button>`).join('')}</div>
    <div class="cActs"><button class="btn ghost" type="button" data-quit>Quitter</button></div>
  </div></div>
  <div class="cGame">
    <div class="cBar">
      <div class="cInfo"><span class="cDot"></span><span class="cStatus"></span><span class="cLvl"></span></div>
      <div class="cBtns"><button class="cPill" type="button" data-undo>Annuler</button><button class="cPill" type="button" data-menu>Niveau</button><button class="cPill" type="button" data-quit>Quitter</button></div>
    </div>
    <div class="cMain">
      <div class="cBoardWrap"><div class="cBoard" role="grid" aria-label="Échiquier"></div><div class="cPromo"><div></div></div></div>
      <aside class="cSide">
        <div class="cBox"><h3>Pièces prises par toi</h3><div class="cCap" data-cap="me"></div></div>
        <div class="cBox cMoves"><h3>Coups</h3><ol class="cList"></ol></div>
        <div class="cBox"><h3>Pièces prises par l’ordinateur</h3><div class="cCap" data-cap="cpu"></div></div>
      </aside>
    </div>
  </div>
  <div class="cMsg"><div class="cEnd"><h2 class="ceh"></h2><p class="cSub"></p><div class="cActs"></div></div></div>
</div>`);

  const root = $('#chess'), board = $('.cBoard', root), promo = $('.cPromo', root), list = $('.cList', root),
        info = $('.cInfo', root), stat = $('.cStatus', root), lvlEl = $('.cLvl', root), msg = $('.cMsg', root),
        msgSub = $('.cSub', msg), msgActs = $('.cActs', msg), appEl = $('.app');
  let msgT = $('.ceh', msg), menuT = $('#cMenuT');

  function mkTitle(text, base) {
    const h = document.createElement('h2'); h.className = 'ceh';
    let i = 0;
    h.dataset.t = text; h.setAttribute('aria-label', text);
    h.innerHTML = text.split(/\s+/).map(w => `<span class="w" aria-hidden="true">${Array.from(w).map(c => `<span class="ch" style="--c:${Math.min(i++, 30)}">${c}</span>`).join('')}</span>`).join(' ');
    h.style.setProperty('--b', base + 's');
    h.style.setProperty('--dl', (base + Math.min(i, 30) * .024 + .8).toFixed(2) + 's');
    return h;
  }

  /* ---------- Son : petit « tac » à chaque coup ---------- */
  let ac = null;
  function tick(big) {
    try {
      if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); }
      ac.resume();
      const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
      o.type = 'triangle'; o.frequency.setValueAtTime(big ? 220 : 340, t); o.frequency.exponentialRampToValueAtTime(90, t + .09);
      g.gain.setValueAtTime(.18, t); g.gain.exponentialRampToValueAtTime(.0001, t + .12);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + .14);
    } catch (e) { /* le son est facultatif */ }
  }

  /* ---------- Partie ---------- */
  let stage = 'closed', pos = null, level = 1, legal = [], sel = -1, targets = [], hist = [], keys = [], half = 0,
      last = -1, anim = null, busy = false, over = false, pendingPromo = null, lastFocus = null, endTO = 0, thinkTO = 0;

  const key = p => p.b.join('') + p.turn + p.cr + p.ep;

  function setStage(s) { stage = s; root.classList.remove('menu', 'game'); root.classList.add(s); }
  function openChess() {
    if (stage !== 'closed') return;
    lastFocus = document.activeElement; if (appEl) appEl.inert = true; root.inert = false;
    root.classList.add('open'); showMenu();
  }
  function showMenu() {
    clearTimeout(endTO); clearTimeout(thinkTO); busy = false; hideMsg();
    setStage('menu');
    const h = mkTitle('Une partie d’échecs ?', .2); menuT.replaceWith(h); menuT = h;
    setTimeout(() => { const f = $('.cLv', root); if (f && stage === 'menu') f.focus({ preventScroll: true }); }, 400);
  }
  function closeChess() {
    if (stage === 'closed') return;
    clearTimeout(endTO); clearTimeout(thinkTO); stage = 'closed'; busy = false;
    root.classList.remove('open'); root.inert = true; if (appEl) appEl.inert = false;
    setTimeout(() => { if (stage === 'closed') { root.classList.remove('menu', 'game'); hideMsg(); } }, 450);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  function newGame(lv) {
    clearTimeout(endTO); clearTimeout(thinkTO); hideMsg();
    level = lv; pos = newPos(); hist = []; keys = [key(pos)]; half = 0; last = -1; anim = null; sel = -1; targets = [];
    busy = false; over = false; legal = legalMoves(pos); pendingPromo = null; promo.classList.remove('show');
    lvlEl.textContent = '· ' + LV[lv].n;
    setStage('game');
    board.classList.add('enter'); render(); setTimeout(() => board.classList.remove('enter'), 1200);
  }

  function capList(cap) {
    const arr = hist.filter(e => (cap === 'me' ? e.cap < 0 : e.cap > 0)).map(e => Math.abs(e.cap)).sort((a, b) => b - a);
    return arr.map(a => `<span class="${cap === 'me' ? 'b' : 'w'}">${GL[a]}\uFE0E</span>`).join('');
  }
  function render() {
    const b = pos.b, chkSq = inCheck(pos) ? pos.kp[pos.turn > 0 ? 0 : 1] : -1;
    let h = '';
    for (let s = 0; s < 64; s++) {
      const r = s >> 3, c = s & 7, p = b[s];
      let cls = 'sq ' + ((r + c) & 1 ? 'd' : 'l');
      if (last >= 0 && (s === (last & 63) || s === ((last >> 6) & 63))) cls += ' lm';
      if (s === sel) cls += ' sel';
      if (s === chkSq) cls += ' chk';
      if (targets.some(m => ((m >> 6) & 63) === s)) cls += p ? ' tg cap' : ' tg';
      let inner = '';
      if (p) {
        let st = '', mv = '';
        if (anim && anim.t === s) { st = ` style="--dx:${(anim.f & 7) - c};--dy:${(anim.f >> 3) - r}"`; mv = ' mv'; }
        inner = `<span class="pc ${p > 0 ? 'w' : 'b'}${mv}"${st}>${GL[Math.abs(p)]}\uFE0E</span>`;
      }
      h += `<div class="${cls}" data-s="${s}" style="--r:${r};--c:${c}">${c === 0 ? `<i class="rk">${8 - r}</i>` : ''}${r === 7 ? `<i class="fl">${'abcdefgh'[c]}</i>` : ''}${inner}</div>`;
    }
    board.innerHTML = h; anim = null;
    stat.textContent = over ? 'Partie terminée' : busy ? 'L’ordinateur réfléchit…' : (inCheck(pos) ? 'Échec ! À toi de jouer' : 'À toi de jouer');
    info.classList.toggle('think', busy);
    $('[data-cap="me"]', root).innerHTML = capList('me');
    $('[data-cap="cpu"]', root).innerHTML = capList('cpu');
    let l = '';
    for (let i = 0; i < hist.length; i += 2) l += `<li class="n">${i / 2 + 1}.</li><li>${hist[i].san}</li><li>${hist[i + 1] ? hist[i + 1].san : ''}</li>`;
    list.innerHTML = l; list.scrollTop = list.scrollHeight;
    $('[data-undo]', root).disabled = busy || !hist.length;
  }

  function play(m) {
    const f = m & 63, t = (m >> 6) & 63, pr = (m >> 12) & 7, fl = (m >> 15) & 3, p = pos.b[f], a = Math.abs(p);
    let cap = pos.b[t]; if (fl === 1) cap = -p;
    let san = fl === 2 ? (t > f ? 'O-O' : 'O-O-O') : (a === 1 ? '' : FR[a]) + sqName(f) + (cap ? 'x' : '-') + sqName(t) + (pr ? '=' + FR[pr] : '');
    const entry = { m, cap, half };
    make(pos, m);
    half = (a === 1 || cap) ? 0 : half + 1;
    legal = legalMoves(pos);
    if (inCheck(pos)) san += legal.length ? '+' : '#';
    entry.san = san; hist.push(entry); keys.push(key(pos));
    last = m; anim = { f, t }; sel = -1; targets = [];
    tick(!!cap); render();
    if (!checkEnd() && pos.turn === -1) computerTurn();
  }
  function insufficient() {
    const mins = []; for (let s = 0; s < 64; s++) { const a = Math.abs(pos.b[s]); if (a && a !== 6) { if (a === 2 || a === 3) mins.push(a); else return false; } }
    return mins.length <= 1;
  }
  function checkEnd() {
    if (!legal.length) { end(inCheck(pos) ? (pos.turn === -1 ? 'win' : 'lose') : 'stale'); return true; }
    if (half >= 100) { end('draw', 'Règle des 50 coups.'); return true; }
    const k = keys[keys.length - 1];
    if (keys.filter(x => x === k).length >= 3) { end('draw', 'Triple répétition de la position.'); return true; }
    if (insufficient()) { end('draw', 'Matériel insuffisant pour mater.'); return true; }
    return false;
  }
  function computerTurn() {
    busy = true; render();
    thinkTO = setTimeout(() => {
      if (stage !== 'game') return;
      const m = think(pos, level); busy = false; play(m);
    }, 120);
  }

  /* ---------- Fin de partie ---------- */
  function hideMsg() { msg.classList.remove('show'); }
  function end(kind, reason) {
    over = true; busy = false;
    const T = { win: ['Victoire', 'Échec et mat ! Bien joué.'], lose: ['Défaite', 'Échec et mat. L’ordinateur gagne cette fois.'],
      stale: ['Pat', 'Aucun coup légal, mais pas d’échec : match nul.'], draw: ['Match nul', reason] }[kind];
    render();
    endTO = setTimeout(() => {
      if (stage !== 'game') return;
      const h = mkTitle(T[0], .15); msgT.replaceWith(h); msgT = h;
      msgSub.textContent = T[1]; msgActs.innerHTML = '';
      [['Rejouer', () => newGame(level)], ['Changer de niveau', showMenu, true], ['Fermer', closeChess, true]].forEach(([label, fn, ghost]) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'btn' + (ghost ? ' ghost' : ''); b.textContent = label;
        b.addEventListener('click', fn); msgActs.appendChild(b);
      });
      msg.classList.add('show');
      const f = $('button', msgActs); if (f) f.focus({ preventScroll: true });
    }, 800);
  }
  function undo() {
    if (busy || !hist.length) return;
    clearTimeout(endTO); hideMsg(); over = false;
    do { const e = hist.pop(); unmake(pos, e.m); keys.pop(); half = e.half; } while (pos.turn !== 1 && hist.length);
    last = hist.length ? hist[hist.length - 1].m : -1; anim = null; legal = legalMoves(pos); sel = -1; targets = [];
    render();
  }

  /* ---------- Interactions ---------- */
  function clickSq(s) {
    if (busy || over || pos.turn !== 1 || pendingPromo) return;
    if (sel !== -1) {
      const ms = legal.filter(m => (m & 63) === sel && ((m >> 6) & 63) === s);
      if (ms.length > 1) { // promotion : choix de la pièce
        pendingPromo = ms; promo.firstElementChild.innerHTML = ms.map(m => `<button type="button" data-m="${m}" aria-label="${FR[(m >> 12) & 7]}">${GL[(m >> 12) & 7]}\uFE0E</button>`).join('');
        promo.classList.add('show'); return;
      }
      if (ms.length === 1) { play(ms[0]); return; }
    }
    if (pos.b[s] > 0) { sel = s; targets = legal.filter(m => (m & 63) === s); } else { sel = -1; targets = []; }
    render();
  }
  board.addEventListener('click', e => { const q = e.target.closest('.sq'); if (q) clickSq(+q.dataset.s); });
  promo.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    pendingPromo = null; promo.classList.remove('show'); play(+b.dataset.m);
  });
  root.addEventListener('click', e => {
    const lv = e.target.closest('[data-lv]');
    if (lv) { tick(false); newGame(+lv.dataset.lv); return; }
    if (e.target.closest('[data-quit]')) closeChess();
    else if (e.target.closest('[data-menu]')) showMenu();
    else if (e.target.closest('[data-undo]')) undo();
  });

  /* ---------- Détection de « chess » ---------- */
  let buf = '', lastKey = 0;
  addEventListener('keydown', e => {
    if (stage !== 'closed') {
      e.stopImmediatePropagation();
      if (e.key === 'Escape') {
        e.preventDefault();
        if (pendingPromo) { pendingPromo = null; promo.classList.remove('show'); } else closeChess();
      } else if ((e.key.indexOf('Arrow') === 0 || e.code === 'Space') && !(e.target.closest && e.target.closest('button'))) e.preventDefault();
      return;
    }
    if (e.ctrlKey || e.altKey || e.metaKey || e.key.length !== 1) return;
    const t = e.target;
    if (t.closest && t.closest('input,textarea,select,[contenteditable]')) return;
    const busyEl = ['egg', 'bugFx', 'anWrap'].map(id => document.getElementById(id));
    if (busyEl.some(el => el && (el.classList.contains('open') || el.classList.contains('on')))) { buf = ''; return; }
    const n = Date.now(); if (n - lastKey > 1500) buf = ''; lastKey = n;
    buf = (buf + e.key.toLowerCase()).slice(-WORD.length);
    if (buf === WORD) { buf = ''; openChess(); }
  }, true);
})();
