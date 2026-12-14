/* ==========================================================
   ANIMATIONS ADDITIONNELLES : à charger APRÈS le script principal
   (défini en fin de <body>, avec l'attribut defer)
   ========================================================== */
(() => {
  'use strict';
  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
  const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* Barre de progression : fonctionne même en mouvement réduit */
  const prog = document.createElement('div');
  prog.className = 'progress'; prog.setAttribute('aria-hidden', 'true'); prog.innerHTML = '<i></i>';
  document.body.appendChild(prog);
  const pbar = prog.firstChild;
  const syncProg = el => {
    el = el || $('.page.is-current .pageInner');
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    pbar.style.transform = `scaleX(${max > 2 ? clamp(el.scrollTop / max, 0, 1) : 0})`;
  };

  /* Bandeau qui s'incline selon la vitesse de défilement */
  const mq = $('.marquee');
  let skew = 0, skewT = 0, running = false;
  const skewLoop = () => {
    skew += (skewT - skew) * 0.18; skewT *= 0.88;
    if (Math.abs(skew) < 0.02 && Math.abs(skewT) < 0.02) { skew = skewT = 0; mq.style.transform = ''; running = false; return; }
    mq.style.transform = `skewX(${skew.toFixed(2)}deg)`;
    requestAnimationFrame(skewLoop);
  };
  document.addEventListener('scroll', e => {
    const el = e.target;
    if (!el.classList || !el.classList.contains('pageInner') || !el.parentElement.classList.contains('is-current')) return;
    syncProg(el);
    if (reduce || !mq) return;
    const d = el.scrollTop - (el._lt || 0); el._lt = el.scrollTop;
    skewT = clamp(-d * 0.25, -9, 9);
    if (!running) { running = true; requestAnimationFrame(skewLoop); }
  }, true);
  new MutationObserver(() => syncProg()).observe($('#pages'), { attributes: true, attributeFilter: ['class'], subtree: true });
  addEventListener('resize', () => syncProg());
  syncProg();

  if (reduce) return; // tout ce qui suit est du mouvement décoratif

  /* Halos de fond */
  const bg = $('#bg');
  if (bg) bg.insertAdjacentHTML('beforeend', '<i class="orb a"></i><i class="orb b"></i>');

  /* Titres : découpage en lettres (le texte reste lisible pour les lecteurs d'écran) */
  $$('h1.title').forEach(h => {
    const txt = h.textContent.trim();
    let i = 0;
    h.setAttribute('aria-label', txt);
    h.innerHTML = txt.split(/\s+/).map(w =>
      `<span class="w" aria-hidden="true">${Array.from(w).map(c => `<span class="ch" style="--c:${Math.min(i++, 36)}">${esc(c)}</span>`).join('')}</span>`
    ).join(' ');
  });

  /* Apparition progressive des blocs au fil du défilement */
  const SEL = '.journey,.skillGroup,.projectHead > *,.shot,.videoWrap,.pager a,.aboutText > *,.portrait,.contactCard,.pageInner > p.lead';
  $$('.page').forEach(pg => {
    const inner = $('.pageInner', pg);
    const io = new IntersectionObserver(es => es.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    }), { root: inner, threshold: 0.12, rootMargin: '0px 0px -4% 0px' });
    $$(SEL, pg).forEach((el, i) => {
      el.classList.add('reveal');
      el.style.setProperty('--d', ((el.classList.contains('shot') ? i % 3 : Math.min(i, 6)) * 0.08) + 's');
      io.observe(el);
    });
  });

  /* Visionneuse : petite animation à chaque image */
  const lbImg = $('#lbImg');
  if (lbImg) new MutationObserver(() => {
    lbImg.classList.remove('swap'); void lbImg.offsetWidth; lbImg.classList.add('swap');
  }).observe(lbImg, { attributes: true, attributeFilter: ['src'] });

  /* Effets réservés aux appareils à souris */
  if (!fine) return;

  // Cartes projets : inclinaison 3D + halo
  const gallery = $('#projectsGallery');
  const resetTilt = th => ['--rx', '--ry'].forEach(p => th.style.setProperty(p, '0deg'));
  gallery.addEventListener('pointermove', e => {
    const th = e.target.closest('.thumb'); if (!th) return;
    const r = th.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    th.style.setProperty('--ry', ((x - 0.5) * 10).toFixed(2) + 'deg');
    th.style.setProperty('--rx', ((0.5 - y) * 10).toFixed(2) + 'deg');
    th.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
    th.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
  });
  gallery.addEventListener('pointerout', e => {
    const th = e.target.closest('.thumb');
    if (th && !th.contains(e.relatedTarget)) resetTilt(th);
  });

  // Parallaxe douce : titre d'accueil, bannière et portrait suivent la souris
  const title = $('.heroTitle'), banner = $('.heroBanner'), portrait = $('.portrait');
  let tx = 0, ty = 0, cx = 0, cy = 0;
  addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5;
  }, { passive: true });
  (function parallax() {
    cx += (tx - cx) * 0.07; cy += (ty - cy) * 0.07;
    if (Math.abs(tx - cx) + Math.abs(ty - cy) > 0.0005) {
      if (title) title.style.translate = `${(-cx * 22).toFixed(1)}px ${(-cy * 12).toFixed(1)}px`;
      if (banner) banner.style.objectPosition = `${50 + cx * 20}% ${50 + cy * 36}%`;
      if (portrait) portrait.style.transform = `perspective(900px) rotateY(${(cx * 8).toFixed(2)}deg) rotateX(${(-cy * 6).toFixed(2)}deg)`;
    }
    requestAnimationFrame(parallax);
  })();

  // Curseur : pression + onde au clic
  const ring = $('#cursorRing');
  addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch') return;
    const b = document.createElement('i');
    b.className = 'burst'; b.style.left = e.clientX + 'px'; b.style.top = e.clientY + 'px';
    b.addEventListener('animationend', () => b.remove());
    document.body.appendChild(b);
    if (ring) ring.classList.add('press');
  });
  addEventListener('pointerup', () => ring && ring.classList.remove('press'));
})();
