/* ============================================================
   cmd/colors.js : change la couleur d'accent (violet) du portfolio

   Commandes : red · blue · orange · green · pink · yellow
               (+ violet pour revenir à la couleur d'origine)

   Comment ça marche
   1. Les variables --accent, --accent-soft, --accent-deep et leurs
      versions « r,g,b » sont animées image par image (transition fluide).
   2. Au démarrage, les feuilles de style sont parcourues une fois :
      toutes les occurrences du violet écrit « en dur » (rgba(163,106,247,.2),
      #a36af7, #d6c2ff, #7b3fe0…) sont remplacées par ces variables.
      Cela couvre index.html ET les fichiers .css liés.
   ============================================================ */
(() => {
  'use strict';

  const PALETTES = {
    violet: ['#a36af7', '#d6c2ff', '#7b3fe0'],   // [accent, accent clair, accent foncé]
    red:    ['#ff4d5a', '#ffc2c7', '#d6283a'],
    blue:   ['#4d8dff', '#bcd4ff', '#2a5fd9'],
    orange: ['#ff9a3d', '#ffd8b0', '#e0701a'],
    green:  ['#3ddc84', '#b8f2d0', '#1fa85a'],
    pink:   ['#ff6fb5', '#ffc4e1', '#e0368d'],
    yellow: ['#ffd93d', '#fff0a6', '#e0b412']
  };
  const DURATION = 900; // ms

  const root = document.documentElement;
  const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  const PAL = Object.fromEntries(Object.entries(PALETTES).map(([k, v]) => [k, v.map(rgb)]));

  let current = PAL.violet.map(c => c.slice());
  let raf = 0;

  /* ---------- 1. Variables ---------- */
  function paint(c) {
    const [a, s, d] = c.map(v => v.map(Math.round));
    const set = (n, v) => root.style.setProperty(n, v);
    set('--accent', `rgb(${a})`);
    set('--accent-soft', `rgb(${s})`);
    set('--accent-deep', `rgb(${d})`);
    set('--accent-rgb', a.join(','));
    set('--accent-soft-rgb', s.join(','));
    set('--accent-deep-rgb', d.join(','));
  }

  /* ---------- 2. Remplacement du violet « en dur » dans les CSS ---------- */
  const REPLACERS = [
    [/rgba?\(\s*163\s*,\s*106\s*,\s*247\s*(?:,\s*([\d.]+)\s*)?\)/gi, (m, al) => al == null ? 'rgb(var(--accent-rgb))' : `rgba(var(--accent-rgb),${al})`],
    [/rgba?\(\s*214\s*,\s*194\s*,\s*255\s*(?:,\s*([\d.]+)\s*)?\)/gi, (m, al) => al == null ? 'rgb(var(--accent-soft-rgb))' : `rgba(var(--accent-soft-rgb),${al})`],
    [/rgba?\(\s*123\s*,\s*63\s*,\s*224\s*(?:,\s*([\d.]+)\s*)?\)/gi, (m, al) => al == null ? 'rgb(var(--accent-deep-rgb))' : `rgba(var(--accent-deep-rgb),${al})`],
    [/#a36af7\b/gi, 'rgb(var(--accent-rgb))'],
    [/#d6c2ff\b/gi, 'rgb(var(--accent-soft-rgb))'],
    [/#7b3fe0\b/gi, 'rgb(var(--accent-deep-rgb))']
  ];
  const rewrite = v => REPLACERS.reduce((s, [re, to]) => s.replace(re, to), v);

  function patchStyle(st) {
    for (let i = 0; i < st.length; i++) {
      const prop = st[i];
      if (prop.startsWith('--')) continue;              // on ne touche pas aux variables elles-mêmes
      const val = st.getPropertyValue(prop);
      if (!val) continue;
      const next = rewrite(val);
      if (next !== val) st.setProperty(prop, next, st.getPropertyPriority(prop));
    }
  }
  function patchRules(rules) {
    for (const r of rules) {
      if (r.style) patchStyle(r.style);