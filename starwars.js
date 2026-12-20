/* ==========================================================
   EASTER EGG « STARWARS » : tape s, t, a, r, w, a, r, s à la suite -> une page s'ouvre :
   casque sombre qui dit « Welcome to the dark side », liste de tous les films, puis,
   au clic sur un film, un défilement de personnages, véhicules, objets et lieux.
   Un seul fichier (CSS et HTML injectés). Échap = retour / quitter.
   Le casque est un dessin vectoriel simplifié, aux couleurs du portfolio
   (remplace VADER_IMG par le chemin d'une de tes images pour en utiliser une à toi).
   ========================================================== */
(() => {
  'use strict';
  const VADER_IMG = ''; // ex. 'IMG/vador.png' (laisse vide pour garder le dessin vectoriel)
  const WORD = 'starwars';
  const SAY = 'Welcome to the dark side';

  /* ---------- Données : tous les films ---------- */
  // p = personnage · v = véhicule / vaisseau · o = objet · l = lieu
  const FILMS = [
    { n: 'Épisode I', t: 'La Menace fantôme', y: 1999, i: [
      ['p', 'Qui-Gon Jinn', 'Maître Jedi qui repère le jeune Anakin sur Tatooine et le croit promis à un grand destin.'],
      ['p', 'Dark Maul', 'Apprenti Sith au visage tatoué, redoutable avec sa lame double.'],
      ['v', 'Vaisseau royal de Naboo', 'Yacht chromé et élancé qui emmène la reine Amidala loin de la blocus.'],
      ['v', 'Podracer d’Anakin', 'Bolide à deux moteurs géants avec lequel il gagne la course de Tatooine.'],
      ['o', 'Sabre laser à double lame', 'Arme de Dark Maul : deux lames rouges reliées par un seul manche.'],
      ['o', 'Droïdes de combat', 'Armée fragile mais innombrable de la Fédération du commerce.']] },
    { n: 'Épisode II', t: 'L’Attaque des clones', y: 2002, i: [
      ['p', 'Jango Fett', 'Chasseur de primes dont l’ADN sert de modèle à toute l’armée de clones.'],
      ['p', 'Comte Dooku', 'Ancien Jedi passé du côté obscur, élégant et manipulateur.'],
      ['v', 'Slave I', 'Vaisseau de Jango Fett, bardé d’armes et de pièges pour ses cibles.'],
      ['v', 'Chasseur Delta-7', 'Petit intercepteur Jedi qui poursuit l’ennemi à travers un champ d’astéroïdes.'],
      ['o', 'Sabre laser incurvé', 'Le manche courbé de Dooku, pensé pour un duel d’escrime.'],
      ['l', 'Usines de Kamino', 'Planète océanique où des cuves fabriquent des soldats clones à la chaîne.']] },
    { n: 'Épisode III', t: 'La Revanche des Sith', y: 2005, i: [
      ['p', 'Anakin Skywalker', 'Jedi brillant dont la peur de perdre ceux qu’il aime le fait basculer.'],
      ['p', 'Général Grievous', 'Cyborg collectionneur de sabres lasers, chef des armées séparatistes.'],
      ['v', 'Invisible Hand', 'Immense vaisseau amiral de Grievous, théâtre d’une audacieuse mission de sauvetage.'],
      ['v', 'Chasseur ARC-170', 'Chasseur robuste de la République, piloté en escadrille au-dessus de Coruscant.'],
      ['o', 'Sabre laser bleu', 'La lame d’Anakin, qu’il transmettra bien plus tard à son fils.'],
      ['l', 'Mustafar', 'Planète volcanique aux fleuves de lave, décor d’un duel mémorable.']] },
    { n: 'Épisode IV', t: 'Un nouvel espoir', y: 1977, i: [
      ['p', 'Luke Skywalker', 'Jeune fermier de Tatooine qui rêve d’aventure et rejoint la Rébellion.'],
      ['p', 'Dark Vador', 'Seigneur Sith en armure noire, bras droit de l’Empereur.'],
      ['v', 'Faucon Millenium', 'Cargo YT-1300 rapide et rafistolé, le vaisseau de Han Solo.'],
      ['v', 'X-wing', 'Chasseur rebelle aux ailes en X, héros de l’assaut final.'],
      ['o', 'Plans de l’Étoile de la Mort', 'Les données qui révèlent le point faible de la station impériale.'],
      ['l', 'Étoile de la Mort', 'Station de la taille d’une lune, capable de détruire une planète.']] },
    { n: 'Épisode V', t: 'L’Empire contre-attaque', y: 1980, i: [
      ['p', 'Yoda', 'Minuscule maître Jedi vivant en exil dans les marais de Dagobah.'],
      ['p', 'Lando Calrissian', 'Joueur élégant devenu administrateur de la Cité des nuages.'],
      ['v', 'Marcheur AT-AT', 'Mastodonte blindé à quatre pattes qui écrase les défenses de Hoth.'],
      ['v', 'Executor', 'Super destroyer stellaire, vaisseau amiral de la flotte impériale.'],
      ['o', 'Cryogénisation du carbonite', 'Procédé qui fige Han Solo dans un bloc pour le livrer à Jabba.'],
      ['l', 'Cité des nuages', 'Cité suspendue dans l’atmosphère de la géante gazeuse Bespin.']] },
    { n: 'Épisode VI', t: 'Le Retour du Jedi', y: 1983, i: [
      ['p', 'Empereur Palpatine', 'Maître des Sith, tapi dans l’ombre depuis le début de l’histoire.'],
      ['p', 'Jabba le Hutt', 'Gangster énorme et rusé qui règne depuis son palais de Tatooine.'],
      ['v', 'Speeder bike', 'Moto volante ultra-rapide qui file entre les arbres géants d’Endor.'],
      ['v', 'Étoile de la Mort II', 'Seconde station, encore en chantier, protégée par un bouclier planétaire.'],
      ['o', 'Sabre laser vert', 'L’arme que Luke s’est construite lui-même.'],
      ['l', 'Endor', 'Lune forestière habitée par les Ewoks, théâtre de la bataille finale.']] },
    { n: 'Épisode VII', t: 'Le Réveil de la Force', y: 2015, i: [
      ['p', 'Rey', 'Récupératrice du désert de Jakku dont le destin bascule après une rencontre fortuite.'],
      ['p', 'Kylo Ren', 'Guerrier au masque sombre, déchiré entre deux héritages.'],
      ['v', 'Chasseur X-wing T-70', 'Version modernisée du chasseur rebelle, aux lignes plus affûtées.'],
      ['o', 'BB-8', 'Petit droïde rond et courageux qui roule plus vite que tout le monde.'],
      ['o', 'Sabre laser à garde croisée', 'Lame instable rouge au cœur crépitant, arme de Kylo Ren.'],
      ['l', 'Starkiller Base', 'Planète transformée en arme capable d’absorber l’énergie d’une étoile.']] },
    { n: 'Épisode VIII', t: 'Les Derniers Jedi', y: 2017, i: [
      ['p', 'Rose Tico', 'Technicienne de la Résistance, pleine de cran et d’idéal.'],
      ['p', 'Suprême Leader Snoke', 'Dirigeant du Premier Ordre, imposant et cruel.'],
      ['v', 'Supremacy', 'Gigantesque vaisseau amiral du Premier Ordre.'],
      ['v', 'Raddus', 'Croiseur de la Résistance, poursuivi sans relâche à travers l’espace.'],
      ['o', 'Porgs', 'Petites créatures à grands yeux qui peuplent l’île de Luke.'],
      ['l', 'Crait', 'Planète couverte de sel blanc qui révèle une surface rouge sous les pas.']] },
    { n: 'Épisode IX', t: 'L’Ascension de Skywalker', y: 2019, i: [
      ['p', 'Palpatine', 'Le Sith est revenu, et il prépare sa revanche depuis des années.'],
      ['p', 'Zorii Bliss', 'Contrebandière masquée, ancienne amie de Poe Dameron.'],
      ['v', 'Destroyers Xyston', 'Flotte de destroyers gigantesques équipés d’armes planétaires.'],
      ['o', 'D-O', 'Petit droïde à une roue, timide et très attachant.'],
      ['o', 'Navigateur sith', 'Objet ancien qui indique la route vers la planète cachée des Sith.'],
      ['l', 'Exegol', 'Monde sombre et tempétueux, repaire secret des Sith.']] },
    { n: 'Histoire annexe', t: 'Rogue One', y: 2016, i: [
      ['p', 'Jyn Erso', 'Fille d’un ingénieur de l’Étoile de la Mort, entraînée dans la Rébellion.'],
      ['p', 'K-2SO', 'Droïde impérial reprogrammé, au franc-parler très sec.'],
      ['v', 'U-wing', 'Transport de troupes rebelle qui s’ouvre comme une paire d’ailes.'],
      ['o', 'Plans de la station', 'Les données volées qui donneront l’espoir à toute une galaxie.'],
      ['l', 'Scarif', 'Planète tropicale qui abrite l’archive impériale.'],
      ['l', 'Jedha', 'Ville sainte occupée, ancien lieu de pèlerinage des Jedi.']] },
    { n: 'Histoire annexe', t: 'Solo', y: 2018, i: [
      ['p', 'Han Solo', 'Jeune débrouillard qui rêve de ciel et d’indépendance.'],
      ['p', 'Qi’ra', 'Survivante rusée, liée à son passé sur Corellia.'],
      ['v', 'Faucon Millenium', 'Le vaisseau change de mains lors d’une partie de cartes.'],
      ['o', 'L3-37', 'Droïde copilote engagée dans la lutte pour les droits des machines.'],
      ['o', 'Dés dorés', 'Porte-bonheur de Han, qui le suivra toute sa vie.'],
      ['l', 'Kessel', 'Planète des mines d’épice, point de départ d’un parcours célèbre.']] },
    { n: 'Film d’animation', t: 'The Clone Wars', y: 2008, i: [
      ['p', 'Ahsoka Tano', 'Jeune padawan d’Anakin, aussi vive que têtue.'],
      ['p', 'Capitaine Rex', 'Clone loyal et commandant respecté de ses troupes.'],
      ['p', 'Asajj Ventress', 'Assassine redoutable au service de Dooku.'],
      ['v', 'Canonnière LAAT', 'Transport armé de la République qui largue les troupes au cœur des combats.'],
      ['v', 'Droïde vautour', 'Chasseur robotisé qui se transforme en marcheur au sol.'],
      ['o', 'Sabres lasers d’Ahsoka', 'Un sabre principal et un plus court, tenu à l’envers.']] }
  ];
  const TYPE = { p: 'Personnage', v: 'Véhicule', o: 'Objet', l: 'Lieu' };
  const ICON = {
    p: '<circle cx="50" cy="34" r="16"/><path d="M18 90c0-22 14-34 32-34s32 12 32 34"/>',
    v: '<path d="M50 8l12 38 28 26-28-6-12 16-12-16-28 6 28-26z"/>',
    o: '<path d="M50 10l30 40-30 40-30-40z"/><path d="M20 50h60M50 10v80"/>',
    l: '<circle cx="50" cy="50" r="24"/><ellipse cx="50" cy="50" rx="44" ry="11" transform="rotate(-20 50 50)"/>'
  };
  const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>';
  const ARROW_R = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';

  /* Casque stylisé : formes simples, tracé violet du portfolio */
  const HELM = `<svg viewBox="0 0 300 380" class="swVader" role="img" aria-label="Casque sombre stylisé">
    <path class="sh" d="M0 380C14 316 64 292 100 280h100c36 12 86 36 100 100z"/>
    <path class="hl" d="M60 250C48 150 80 40 150 36c70 4 102 114 90 214-10 52-48 74-90 74s-80-22-90-74z"/>
    <path class="ln" d="M150 36v132M72 186c34-20 122-20 156 0"/>
    <path class="ey" d="M90 204l48 10-6 24-38-8zM210 204l-48 10 6 24 38-8z"/>
    <path class="ln" d="M150 234l-11 30h22zM90 266l20 22M210 266l-20 22"/>
    <path class="ln" d="M116 286h68M122 298h56M130 310h40"/>
  </svg>`;

  /* ---------- CSS ---------- */
  document.head.insertAdjacentHTML('beforeend', `<style>
#sw{--g:clamp(14px,4vw,64px);position:fixed;inset:0;z-index:8500;background:#0d0b14;color:var(--text,#f6f3ff);overflow:hidden;
  font:400 clamp(26px,1.9vw,31px)/1.08 var(--body,Dongle,system-ui);opacity:0;visibility:hidden;transition:opacity .45s,visibility 0s .45s}
#sw.open{opacity:1;visibility:visible;transition:opacity .45s}
#sw::before{content:'';position:absolute;inset:0;pointer-events:none;
  background:radial-gradient(900px circle at 8% -10%,rgba(163,106,247,.13),transparent 60%),
    radial-gradient(540px circle at var(--mx,50%) var(--my,30%),rgba(163,106,247,.22),transparent 70%)}
#sw::after{content:'';position:absolute;inset:0;pointer-events:none;opacity:.75;background:radial-gradient(rgba(255,255,255,.6) 1.2px,transparent 1.7px) 0 0/30px 30px;
  -webkit-mask-image:radial-gradient(360px circle at var(--mx,50%) var(--my,30%),#000,transparent 70%);mask-image:radial-gradient(360px circle at var(--mx,50%) var(--my,30%),#000,transparent 70%)}
#swStars{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.swHud{position:absolute;z-index:4;top:max(14px,env(safe-area-inset-top,0px));right:max(12px,env(safe-area-inset-right,0px));display:flex;gap:8px}
.swPill{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:4px 20px 0;border-radius:999px;cursor:pointer;color:var(--text,#f6f3ff);
  border:1px solid var(--line,rgba(255,255,255,.11));background:rgba(255,255,255,.06);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);
  font:700 clamp(23px,1.8vw,28px)/1 var(--body,Dongle,system-ui);text-decoration:none;transition:background .3s,color .3s,border-color .3s}
.swPill svg{width:20px;height:20px;margin-top:-2px}
.swPill:hover:not(:disabled){background:var(--accent,#a36af7);border-color:var(--accent,#a36af7);color:var(--ink,#140a22)}
.swPill:disabled{opacity:.35;cursor:default}

/* Pages qui glissent, comme dans le portfolio */
.swPages{position:absolute;inset:0;z-index:2;display:flex;width:200%;transition:transform .75s cubic-bezier(.77,0,.18,1)}
#sw.film .swPages{transform:translateX(-50%)}
.swPage{flex:0 0 50%;min-width:0;height:100%;overflow-y:auto;overflow-x:hidden;scrollbar-width:none;overscroll-behavior:contain}
.swPage::-webkit-scrollbar{display:none}

/* Titres : lettres qui montent + calque holographique */
.swh{position:relative;margin:0;font:400 var(--fs,40px)/1.04 var(--display,'Dela Gothic One',system-ui);letter-spacing:-.01em;color:var(--text,#f6f3ff);overflow-wrap:break-word}
.swh .w{display:inline-block;white-space:nowrap}
.swh .ch{display:inline-block;opacity:0;animation:swChIn .85s var(--ease,cubic-bezier(.2,.8,.2,1)) calc(var(--c) * 24ms + var(--b,.25s)) both}
@keyframes swChIn{from{opacity:0;transform:translateY(.7em) rotate(8deg);filter:blur(6px)}to{opacity:1;transform:none;filter:blur(0)}}
.swh::before,.swh::after{content:attr(data-t);content:attr(data-t) / "";position:absolute;inset:0;pointer-events:none;opacity:0}
.swh::before{color:transparent;animation:swOv .6s var(--dl,1s) forwards,swGl 2.4s steps(1) infinite}
.swh::after{background:repeating-linear-gradient(0deg,rgba(0,0,0,.2) 0 2px,transparent 2px 4px),
    linear-gradient(105deg,#9ff 0%,#c9f 18%,#ff9fe0 34%,#fff6a8 50%,#8dffd0 66%,#8fb4ff 82%,#9ff 100%);
  background-size:auto,200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;
  animation:swOv .6s var(--dl,1s) forwards,swSh 4s linear infinite}
@keyframes swOv{to{opacity:1}}
@keyframes swSh{from{background-position:0 0,0 50%}to{background-position:0 0,200% 50%}}
@keyframes swGl{0%,100%{text-shadow:-2px 0 rgba(0,240,255,.75),2px 0 rgba(255,0,200,.7)}30%{text-shadow:3px 0 rgba(0,240,255,.75),-3px 0 rgba(255,0,200,.7)}
  34%{text-shadow:-1px 0 rgba(0,240,255,.5),1px 0 rgba(255,0,200,.5)}70%{text-shadow:-4px 0 rgba(0,240,255,.75),4px 0 rgba(255,0,200,.7)}}

/* Accueil : casque + bulle + liste des films */
.swHome{display:grid;grid-template-columns:minmax(220px,360px) minmax(0,1fr);gap:clamp(24px,5vw,80px);align-items:start;
  max-width:1280px;margin:0 auto;padding:clamp(72px,9vh,96px) var(--g) 64px}
.swHead{position:sticky;top:clamp(72px,9vh,96px);width:100%;aspect-ratio:4/5;overflow:hidden;display:grid;place-items:end center;
  border-radius:32px 32px 120px 32px;outline:2px solid var(--accent,#a36af7);outline-offset:10px;background:var(--panel,rgba(255,255,255,.045))}
.swHead img{width:100%;height:100%;object-fit:cover;display:block}
.swVader{width:92%;display:block;overflow:visible}
.swVader .sh{fill:#140d26;stroke:rgba(163,106,247,.55);stroke-width:2}
.swVader .hl{fill:#1a1030;stroke:#a36af7;stroke-width:3;filter:drop-shadow(0 0 14px rgba(163,106,247,.55))}
.swVader .ln{fill:none;stroke:#a36af7;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
.swVader .ey{fill:#d6c2ff;stroke:#f6f3ff;stroke-width:2;stroke-linejoin:round;filter:drop-shadow(0 0 10px #d6c2ff);animation:swBreath 4.2s ease-in-out infinite}
@keyframes swBreath{0%,100%{opacity:.45}40%{opacity:1}}
.swVader{animation:swFloat 4.2s ease-in-out infinite}
@keyframes swFloat{50%{transform:translateY(-6px)}}
.swSpeech{position:relative;padding:clamp(18px,3vw,34px);border-radius:28px;background:var(--panel,rgba(255,255,255,.045));border:1px solid var(--line,rgba(255,255,255,.11))}
.swSpeech::before{content:'';position:absolute;left:-9px;top:44px;width:16px;height:16px;transform:rotate(45deg);
  background:#15101f;border-left:1px solid var(--line,rgba(255,255,255,.11));border-bottom:1px solid var(--line,rgba(255,255,255,.11))}
.swSpeech .swh{--fs:clamp(28px,4.4vw,62px)}
.swList{margin-top:clamp(28px,4vw,52px);padding:clamp(18px,3vw,42px);border-radius:clamp(24px,3vw,34px);background:var(--panel,rgba(255,255,255,.045));border:1px solid var(--line,rgba(255,255,255,.11))}
.swH3{margin:0 0 clamp(18px,2.4vw,28px);font:400 clamp(16px,1.6vw,22px)/1.1 var(--display,system-ui);color:var(--accent-soft,#d6c2ff)}
.swTl{list-style:none;margin:0;padding:0 0 0 36px;position:relative}
.swTl::before{content:'';position:absolute;left:7px;top:8px;bottom:30px;width:3px;border-radius:3px;background:linear-gradient(var(--accent,#a36af7),rgba(163,106,247,.08));
  transform:scaleY(0);transform-origin:top;transition:transform 1.5s var(--ease,ease)}
.swTl.in::before{transform:scaleY(1)}
.swTl li{position:relative;padding-bottom:6px;opacity:0;transform:translateX(-14px);transition:opacity .6s ease,transform .7s var(--ease,ease);transition-delay:calc(var(--i) * .08s)}
.swTl.in li{opacity:1;transform:none}
.swTl li::before{content:'';position:absolute;left:-36px;top:15px;width:17px;height:17px;border-radius:50%;background:#0d0b14;border:3px solid var(--accent,#a36af7);
  box-shadow:0 0 14px rgba(163,106,247,.6);transition:background .3s}
.swTl li:hover::before,.swTl li:focus-within::before{background:var(--accent,#a36af7)}
.swFb{display:grid;grid-template-columns:1fr auto;align-items:center;gap:12px;width:100%;padding:8px 0 8px;background:none;border:0;color:inherit;font:inherit;text-align:left;cursor:pointer}
.swFb h4{margin:0;font-weight:700;font-size:clamp(26px,2.1vw,32px);line-height:1;transition:color .3s}
.swFb time{display:block;color:var(--muted,#aaa3bd);margin-top:4px}
.swFb svg{width:22px;height:22px;color:var(--accent-soft,#d6c2ff);opacity:0;transform:translateX(-8px);transition:opacity .3s,transform .4s var(--ease,ease)}
.swFb:hover h4,.swFb:focus-visible h4{color:var(--accent-soft,#d6c2ff)}
.swFb:hover svg,.swFb:focus-visible svg{opacity:1;transform:none}

/* Page d'un film : défilement horizontal de cartes */
.swFilm{display:flex;flex-direction:column;gap:clamp(14px,2vw,24px);min-height:100%;padding:max(14px,env(safe-area-inset-top,0px)) 0 clamp(20px,3vw,36px)}
.swBar{padding:0 var(--g)}
.swFHead{display:grid;gap:12px;justify-items:start;padding:0 var(--g)}
.swTag{display:inline-block;padding:4px 16px 2px;border-radius:999px;background:rgba(163,106,247,.18);color:var(--accent-soft,#d6c2ff);font-weight:700;line-height:1.1}
.swFHead .swh{--fs:clamp(28px,4.2vw,60px)}
.swFS{margin:0;color:var(--muted,#aaa3bd);font-size:clamp(26px,2.1vw,33px);max-width:60ch}
.swCar{display:flex;gap:clamp(12px,1.6vw,20px);overflow-x:auto;scroll-snap-type:x mandatory;scroll-padding-left:var(--g);padding:10px var(--g) 18px;
  scrollbar-width:none;overscroll-behavior-x:contain;outline:none}
.swCar::-webkit-scrollbar{display:none}
.swCard{position:relative;flex:0 0 min(78vw,340px);scroll-snap-align:start;display:grid;gap:12px;align-content:start;padding:clamp(16px,2vw,24px);border-radius:28px;
  background:var(--panel,rgba(255,255,255,.045));border:1px solid var(--line,rgba(255,255,255,.11));transition:border-color .3s,transform .5s var(--ease,ease),box-shadow .5s;
  opacity:0;transform:translateX(60px)}
.swFilmOn .swCard{opacity:1;transform:none;transition:opacity .7s ease calc(var(--i) * .09s + .5s),transform .9s var(--ease,ease) calc(var(--i) * .09s + .5s),border-color .3s,box-shadow .5s}
.swCard:hover{border-color:var(--accent,#a36af7);box-shadow:0 22px 50px -20px rgba(163,106,247,.6)}
.swIdx{font:400 clamp(34px,4vw,54px)/1 var(--display,system-ui);color:transparent;-webkit-text-stroke:1.5px rgba(255,255,255,.55)}
.swIco{--gx:50%;--gy:50%;position:relative;display:grid;place-items:center;aspect-ratio:4/3;border-radius:20px;overflow:hidden;border:1px solid var(--line,rgba(255,255,255,.11));
  background:radial-gradient(rgba(255,255,255,.2) 1px,transparent 1.5px) 0 0/16px 16px,#140d26}
.swIco::after{content:'';position:absolute;inset:0;pointer-events:none;background:radial-gradient(200px circle at var(--gx) var(--gy),rgba(163,106,247,.35),transparent 70%)}
.swIco svg{position:relative;z-index:1;width:46%;fill:rgba(163,106,247,.16);stroke:#d6c2ff;stroke-width:2.4;stroke-linejoin:round;stroke-linecap:round;filter:drop-shadow(0 0 10px rgba(163,106,247,.7))}
.swType{justify-self:start;padding:4px 16px 2px;border-radius:999px;background:rgba(163,106,247,.18);color:var(--accent-soft,#d6c2ff);font-weight:700;line-height:1.1}
.swCard h3{margin:0;font:400 clamp(18px,1.9vw,24px)/1.1 var(--display,system-ui)}
.swCard p{margin:0;color:var(--muted,#aaa3bd)}
.swNav{display:flex;align-items:center;gap:16px;padding:0 var(--g)}
.swProg{flex:1;height:14px;border-radius:999px;background:rgba(255,255,255,.07);overflow:hidden}
.swProg i{display:block;height:100%;width:100%;border-radius:inherit;transform-origin:left;transform:scaleX(.1);transition:transform .25s ease;
  background:linear-gradient(90deg,#7b3fe0,var(--accent,#a36af7) 60%,var(--accent-soft,#d6c2ff));box-shadow:0 0 18px rgba(163,106,247,.55)}
.swCount{color:var(--accent-soft,#d6c2ff);font-weight:700;font-variant-numeric:tabular-nums;min-width:3.2em;text-align:right}

@media (max-width:860px){
  .swHome{grid-template-columns:1fr;padding-top:76px}
  .swHead{position:static;max-width:240px}
  .swSpeech::before{left:36px;top:-9px;border-left:1px solid var(--line,rgba(255,255,255,.11));border-top:1px solid var(--line,rgba(255,255,255,.11));border-bottom:0}
}
@media (prefers-reduced-motion:reduce){.swVader,.swVader .ey{animation:none}}
</style>`);

  /* ---------- HTML ---------- */
  document.body.insertAdjacentHTML('beforeend', `
<div id="sw" role="dialog" aria-modal="true" aria-label="Star Wars : les films" inert>
  <canvas id="swStars" aria-hidden="true"></canvas>
  <div class="swHud"><button class="swPill" type="button" data-snd>Son : on</button><button class="swPill" type="button" data-quit>Quitter</button></div>
  <div class="swPages">
    <section class="swPage" data-pg="home" aria-label="Accueil"><div class="swHome">
      <div class="swHead">${VADER_IMG ? `<img src="${VADER_IMG}" alt="">` : HELM}</div>
      <div>
        <div class="swSpeech"><h2 class="swh" id="swSay"></h2></div>
        <div class="swList"><h3 class="swH3">Les films</h3>
          <ol class="swTl">${FILMS.map((f, i) => `<li style="--i:${i}"><button class="swFb" type="button" data-f="${i}"><span><h4>${f.n} · ${f.t}</h4><time>${f.y}</time></span>${ARROW_R}</button></li>`).join('')}</ol>
        </div>
      </div>
    </div></section>
    <section class="swPage" data-pg="film" aria-label="Film"><div class="swFilm">
      <div class="swBar"><button class="swPill" type="button" data-back>${ARROW}Les films</button></div>
      <div class="swFHead"><span class="swTag"></span><h2 class="swh" id="swFT"></h2><p class="swFS"></p></div>
      <div class="swCar" tabindex="0" aria-label="Personnages, véhicules, objets et lieux du film"></div>
      <div class="swNav"><div class="swProg"><i></i></div><span class="swCount"></span>
        <button class="swPill" type="button" data-prev aria-label="Précédent">${ARROW}</button><button class="swPill" type="button" data-next aria-label="Suivant">${ARROW_R}</button></div>
    </div></section>
  </div>
</div>`);

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;

  const root = $('#sw'), pagesHome = $('[data-pg="home"]', root), pagesFilm = $('[data-pg="film"]', root),
        tl = $('.swTl', root), car = $('.swCar', root), prog = $('.swProg i', root), count = $('.swCount', root),
        tag = $('.swTag', root), fs = $('.swFS', root), cv = $('#swStars'), ctx = cv.getContext('2d'), appEl = $('.app');
  let sayEl = $('#swSay'), ftEl = $('#swFT');

  function mkTitle(text, base, id) {
    const h = document.createElement('h2'); h.className = 'swh'; if (id) h.id = id;
    let i = 0;
    h.dataset.t = text; h.setAttribute('aria-label', text);
    h.innerHTML = text.split(/\s+/).map(w => `<span class="w" aria-hidden="true">${Array.from(w).map(c => `<span class="ch" style="--c:${Math.min(i++, 30)}">${esc(c)}</span>`).join('')}</span>`).join(' ');
    h.style.setProperty('--b', base + 's');
    h.style.setProperty('--dl', (base + Math.min(i, 30) * .024 + .8).toFixed(2) + 's');
    return h;
  }

  /* ---------- Étoiles : champ d'étoiles + saut en hyperespace ---------- */
  let stars = [], speed = .3, target = .3, W = 0, H = 0, dpr = 1, raf = 0, lastT = 0;
  function fit() {
    dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    stars = Array.from({ length: 170 }, () => ({ a: rnd(0, 6.2832), d: Math.random(), v: rnd(.015, .06) }));
  }
  function warp(ms) {
    if (reduce) return;
    target = 45; setTimeout(() => { target = .3; }, ms);
  }
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min((now - lastT) / 1000, .05); lastT = now;
    speed += (target - speed) * .08;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const cx = W / 2, cy = H / 2, D = Math.hypot(cx, cy);
    ctx.lineCap = 'round';
    for (const s of stars) {
      const dd = s.v * speed * dt * (1 + s.d * 3);
      s.d += dd;
      if (s.d > 1.05) { s.d = rnd(.01, .12); s.a = rnd(0, 6.2832); }
      const cs = Math.cos(s.a), sn = Math.sin(s.a), x = cx + cs * s.d * D, y = cy + sn * s.d * D;
      const trail = speed > 4 ? Math.min(dd * 7, s.d) : 0;
      ctx.strokeStyle = `rgba(214,194,255,${clamp(.15 + s.d * .6, 0, .85).toFixed(2)})`;
      ctx.lineWidth = speed > 4 ? 1.6 : 1.2;
      ctx.beginPath(); ctx.moveTo(x - cs * trail * D, y - sn * trail * D); ctx.lineTo(x + .6, y + .6); ctx.stroke();
    }
  }

  /* ---------- Sons : respiration et ronronnement graves, voix grave ---------- */
  let au = null, muted = false, speakTO = 0;
  function audioStart() {
    try {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      const c = new C(); c.resume(); au = { c };
      au.m = c.createGain(); au.m.gain.value = muted ? 0 : .6; au.m.connect(c.destination);
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 220; lp.connect(au.m);
      const dg = c.createGain(); dg.gain.value = .07; dg.connect(lp);
      [55, 55.5, 110].forEach(f => { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(dg); o.start(); });
      const n = c.sampleRate * 2; au.nb = c.createBuffer(1, n, c.sampleRate);
      const d = au.nb.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      const breathe = () => {
        const t = c.currentTime, s = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain();
        s.buffer = au.nb; s.loop = true; bp.type = 'bandpass'; bp.Q.value = 1.4;
        bp.frequency.setValueAtTime(500, t); bp.frequency.linearRampToValueAtTime(1300, t + 1.6);
        bp.frequency.setValueAtTime(1100, t + 2); bp.frequency.linearRampToValueAtTime(450, t + 3.9);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.38, t + 1.5); g.gain.linearRampToValueAtTime(0, t + 1.9);
        g.gain.linearRampToValueAtTime(.48, t + 2.7); g.gain.linearRampToValueAtTime(0, t + 4);
        s.connect(bp); bp.connect(g); g.connect(au.m); s.start(t); s.stop(t + 4.2);
      };
      breathe(); au.t = setInterval(breathe, 4200);
    } catch (e) { au = null; }
  }
  function speak() {
    try {
      const s = window.speechSynthesis; if (!s || muted) return;
      s.cancel();
      const u = new SpeechSynthesisUtterance(SAY); u.lang = 'en-GB'; u.pitch = 0; u.rate = .55; u.volume = 1;
      const v = (s.getVoices() || []).find(x => /^en/i.test(x.lang) && /male|daniel|george|david|mark/i.test(x.name));
      if (v) u.voice = v;
      speakTO = setTimeout(() => s.speak(u), 1300);
    } catch (e) { /* la voix est facultative */ }
  }
  function audioStop() {
    clearTimeout(speakTO);
    try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) { /* rien */ }
    if (!au) return; const a = au; au = null; clearInterval(a.t);
    try { a.m.gain.setTargetAtTime(0, a.c.currentTime, .1); } catch (e) { /* rien */ }
    setTimeout(() => { try { a.c.close(); } catch (e) { /* rien */ } }, 500);
  }

  /* ---------- Navigation ---------- */
  let stage = 'closed', lastFocus = null, tlTO = 0, curFilm = -1;
  const setPages = () => { pagesHome.inert = stage !== 'home'; pagesFilm.inert = stage !== 'film'; };

  function openSW() {
    if (stage !== 'closed') return;
    lastFocus = document.activeElement; stage = 'home';
    root.inert = false; if (appEl) appEl.inert = true;
    root.classList.remove('film'); root.classList.add('open'); setPages();
    fit(); lastT = performance.now(); raf = requestAnimationFrame(frame);
    speed = reduce ? .3 : 40; target = .3;
    const h = mkTitle(SAY, .5, 'swSay'); sayEl.replaceWith(h); sayEl = h;
    tl.classList.remove('in'); clearTimeout(tlTO); tlTO = setTimeout(() => tl.classList.add('in'), 1100);
    pagesHome.scrollTop = 0;
    audioStart(); speak();
    setTimeout(() => { const b = $('.swFb', root); if (b && stage === 'home') b.focus({ preventScroll: true }); }, 1500);
  }
  function closeSW() {
    if (stage === 'closed') return;
    stage = 'closed'; clearTimeout(tlTO); cancelAnimationFrame(raf); audioStop();
    root.classList.remove('open'); root.inert = true; if (appEl) appEl.inert = false;
    setTimeout(() => { if (stage === 'closed') root.classList.remove('film'); }, 500);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  function openFilm(i) {
    const f = FILMS[i]; curFilm = i; stage = 'film'; setPages();
    tag.textContent = f.n; fs.textContent = `${f.y} · ${f.i.length} éléments à explorer : personnages, véhicules, objets et lieux. Fais défiler.`;
    const h = mkTitle(f.t, .7, 'swFT'); ftEl.replaceWith(h); ftEl = h;
    car.classList.remove('swFilmOn');
    car.innerHTML = f.i.map(([ty, name, desc], k) => `<article class="swCard" style="--i:${k}"><div class="swIdx">${String(k + 1).padStart(2, '0')}</div>
      <div class="swIco"><svg viewBox="0 0 100 100" aria-hidden="true">${ICON[ty]}</svg></div><span class="swType">${TYPE[ty]}</span><h3>${esc(name)}</h3><p>${esc(desc)}</p></article>`).join('');
    car.scrollLeft = 0; pagesFilm.scrollTop = 0; updateProg();
    root.classList.add('film'); warp(850);
    void car.offsetWidth; setTimeout(() => car.classList.add('swFilmOn'), 60);
    setTimeout(() => { if (stage === 'film') car.focus({ preventScroll: true }); }, 900);
  }
  function backHome() {
    if (stage !== 'film') return;
    stage = 'home'; setPages(); root.classList.remove('film'); warp(500);
    const b = $(`.swFb[data-f="${curFilm}"]`, root); setTimeout(() => { if (b && stage === 'home') b.focus({ preventScroll: true }); }, 800);
  }

  /* ---------- Carrousel : molette, glisser, flèches ---------- */
  function step() { const c = $('.swCard', car); return c ? c.getBoundingClientRect().width + parseFloat(getComputedStyle(car).columnGap || 16) : 300; }
  function updateProg() {
    const max = car.scrollWidth - car.clientWidth, n = FILMS[curFilm] ? FILMS[curFilm].i.length : 1;
    const k = max > 2 ? car.scrollLeft / max : 1;
    prog.style.transform = `scaleX(${clamp(max > 2 ? .08 + .92 * k : 1, 0, 1).toFixed(3)})`;
    count.textContent = `${clamp(Math.round(car.scrollLeft / step()) + 1, 1, n)} / ${n}`;
    $('[data-prev]', root).disabled = car.scrollLeft < 4;
    $('[data-next]', root).disabled = max <= 2 || car.scrollLeft > max - 4;
  }
  car.addEventListener('scroll', updateProg, { passive: true });
  car.addEventListener('wheel', e => {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && car.scrollWidth > car.clientWidth) { e.preventDefault(); car.scrollBy({ left: e.deltaY * 1.2, behavior: 'auto' }); }
  }, { passive: false });
  let drag = null;
  car.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse') return;
    drag = { x: e.clientX, l: car.scrollLeft }; car.style.scrollSnapType = 'none'; car.setPointerCapture(e.pointerId);
  });
  car.addEventListener('pointermove', e => { if (drag) car.scrollLeft = drag.l - (e.clientX - drag.x); });
  ['pointerup', 'pointercancel'].forEach(n => car.addEventListener(n, () => {
    if (!drag) return; drag = null; car.style.scrollSnapType = '';
    car.scrollTo({ left: Math.round(car.scrollLeft / step()) * step(), behavior: 'smooth' });
  }));
  car.addEventListener('pointermove', e => {
    const ico = e.target.closest && e.target.closest('.swCard');
    if (!ico) return; const i = $('.swIco', ico), r = i.getBoundingClientRect();
    i.style.setProperty('--gx', (e.clientX - r.left) + 'px'); i.style.setProperty('--gy', (e.clientY - r.top) + 'px');
  });

  root.addEventListener('click', e => {
    const fb = e.target.closest('[data-f]');
    if (fb) { openFilm(+fb.dataset.f); return; }
    if (e.target.closest('[data-quit]')) closeSW();
    else if (e.target.closest('[data-back]')) backHome();
    else if (e.target.closest('[data-prev]')) car.scrollBy({ left: -step(), behavior: 'smooth' });
    else if (e.target.closest('[data-next]')) car.scrollBy({ left: step(), behavior: 'smooth' });
    else if (e.target.closest('[data-snd]')) {
      muted = !muted; e.target.closest('[data-snd]').textContent = 'Son : ' + (muted ? 'off' : 'on');
      if (au) au.m.gain.value = muted ? 0 : .6;
      if (muted) { try { window.speechSynthesis.cancel(); } catch (err) { /* rien */ } }
    }
  });
  addEventListener('pointermove', e => {
    if (stage === 'closed') return;
    root.style.setProperty('--mx', e.clientX + 'px'); root.style.setProperty('--my', e.clientY + 'px');
  }, { passive: true });
  addEventListener('resize', () => { if (stage !== 'closed') { fit(); updateProg(); } });

  /* ---------- Détection de « starwars » ---------- */
  let buf = '', last = 0;
  addEventListener('keydown', e => {
    if (stage !== 'closed') {
      e.stopImmediatePropagation();
      if (e.key === 'Escape') { e.preventDefault(); if (stage === 'film') backHome(); else closeSW(); }
      else if (stage === 'film' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !(e.target.closest && e.target.closest('button'))) {
        e.preventDefault(); car.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * step(), behavior: 'smooth' });
      } else if ((e.key.indexOf('Arrow') === 0 || e.code === 'Space') && !(e.target.closest && e.target.closest('button'))) e.preventDefault();
      return;
    }
    if (e.ctrlKey || e.altKey || e.metaKey || e.key.length !== 1) return;
    const t = e.target;
    if (t.closest && t.closest('input,textarea,select,[contenteditable]')) return;
    const others = ['egg', 'bugFx', 'anWrap', 'chess'].map(id => document.getElementById(id));
    if (others.some(el => el && (el.classList.contains('open') || el.classList.contains('on')))) { buf = ''; return; }
    const n = Date.now(); if (n - last > 1500) buf = ''; last = n;
    buf = (buf + e.key.toLowerCase()).slice(-WORD.length);
    if (buf === WORD) { buf = ''; openSW(); }
  }, true);
})();
