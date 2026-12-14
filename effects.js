/* ==========================================================
   CONSTELLATION + EFFET HOLOGRAPHIQUE : à placer après animations.js
   ========================================================== */
(() => {
  'use strict';
  const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* ---------- 1. Constellation animée ---------- */
  const bg = document.getElementById('bg');
  if (bg) {
    const cv = document.createElement('canvas');
    cv.className = 'constellation';
    cv.setAttribute('aria-hidden', 'true');
    bg.insertBefore(cv, bg.firstChild);
    const ctx = cv.getContext('2d');

    const LINK = 130, MOUSE = 170;
    let w = 0, h = 0, pts = [], mx = -9999, my = -9999, raf = 0;

    const spawn = () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - .5) * .28, vy: (Math.random() - .5) * .28,
      r: Math.random() * 1.4 + .6, t: Math.random() * 6.28
    });

    function size() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = innerWidth; h = innerHeight;
      cv.width = w * dpr; cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = clamp(Math.round(w * h / 20000), 28, w < 700 ? 40 : 85);
      while (pts.length < n) pts.push(spawn());
      pts.length = n;
    }

    function frame() {
      ctx.clearRect(0, 0, w, h);
      for (const p of pts) {
        if (!reduce) {
          p.x += p.vx; p.y += p.vy; p.t += .03;
          if (p.x < -20) p.x = w + 20; else if (p.x > w + 20) p.x = -20;
          if (p.y < -20) p.y = h + 20; else if (p.y > h + 20) p.y = -20;
          const dx = p.x - mx, dy = p.y - my, d = Math.hypot(dx, dy);
          if (d < MOUSE && d > 0) { const f = (1 - d / MOUSE) * 1.1; p.x += dx / d * f; p.y += dy / d * f; }
        }
      }
      ctx.lineWidth = 1;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        for (let j = i + 1; j < pts.length; j++) {
          const b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < LINK) {
            ctx.strokeStyle = `rgba(163,106,247,${((1 - d / LINK) * .38).toFixed(3)})`;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
        const dm = Math.hypot(a.x - mx, a.y - my);
        if (dm < MOUSE) {
          ctx.strokeStyle = `rgba(214,194,255,${((1 - dm / MOUSE) * .55).toFixed(3)})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mx, my); ctx.stroke();
        }
      }
      for (const p of pts) {
        ctx.fillStyle = `rgba(214,194,255,${(.55 + .35 * Math.sin(p.t)).toFixed(3)})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill();
      }
      if (!reduce) raf = requestAnimationFrame(frame);
    }

    size();
    frame();
    let rz;
    addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { size(); if (reduce) frame(); }, 120); });
    addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });
    document.addEventListener('pointerleave', () => { mx = my = -9999; });
    document.addEventListener('visibilitychange', () => {
      if (reduce) return;
      if (document.hidden) cancelAnimationFrame(raf); else raf = requestAnimationFrame(frame);
    });
  }

  /* ---------- 2. Effet holographique sur le titre d'accueil ---------- */
  const t = document.querySelector('.heroTitle');
  if (t) {
    t.querySelectorAll('.line > span').forEach(s => { s.dataset.t = s.textContent; });
    let off;
    const reset = () => ['--hp', '--hx', '--rx', '--ry'].forEach(p => t.style.removeProperty(p));
    t.addEventListener('pointerenter', () => { clearTimeout(off); t.classList.add('holo'); });
    t.addEventListener('pointermove', e => {
      const r = t.getBoundingClientRect();
      const x = clamp((e.clientX - r.left) / r.width, 0, 1), y = clamp((e.clientY - r.top) / r.height, 0, 1);
      t.style.setProperty('--hp', (x * 100).toFixed(1) + '%');
      t.style.setProperty('--hx', ((x - .5) * 2).toFixed(2));
      t.style.setProperty('--ry', ((x - .5) * 10).toFixed(2) + 'deg');
      t.style.setProperty('--rx', ((.5 - y) * 8).toFixed(2) + 'deg');
    });
    const leave = e => {
      off = setTimeout(() => t.classList.remove('holo'), e.pointerType === 'touch' ? 900 : 0);
      reset();
    };
    t.addEventListener('pointerleave', leave);
    t.addEventListener('pointercancel', leave);
  }

  /* ---------- 3. Effet holographique sur les titres des pages ---------- */
  document.querySelectorAll('h1.title').forEach(h => {
    h.dataset.t = h.textContent.trim();
    const range = document.createRange();
    let off;
    const reset = () => ['--hp', '--hx'].forEach(p => h.style.removeProperty(p));
    const track = e => {
      range.selectNodeContents(h);
      const b = range.getBoundingClientRect(); // zone réelle du texte, pas toute la largeur du bloc
      const inside = e.clientX >= b.left - 12 && e.clientX <= b.right + 12 &&
                     e.clientY >= b.top - 12 && e.clientY <= b.bottom + 12;
      if (!inside) { h.classList.remove('holo'); reset(); return; }
      clearTimeout(off);
      h.classList.add('holo');
      const x = clamp((e.clientX - b.left) / Math.max(b.width, 1), 0, 1);
      h.style.setProperty('--hp', (x * 100).toFixed(1) + '%');
      h.style.setProperty('--hx', ((x - .5) * 2).toFixed(2));
    };
    const leave = e => {
      off = setTimeout(() => h.classList.remove('holo'), e.pointerType === 'touch' ? 900 : 0);
      reset();
    };
    h.addEventListener('pointerdown', track);
    h.addEventListener('pointermove', track);
    h.addEventListener('pointerleave', leave);
    h.addEventListener('pointercancel', leave);
  });
})();
