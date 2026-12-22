/**
 * Jeu de focus : thème « Le café du lundi matin ».
 * Chaque niveau est décrit ici ; les pages sont générées par src/pages/focus/[niveau].astro.
 * Mécanique inspirée du principe d'Hocus :focus (licence MIT), contenus originaux.
 *
 * Pour changer de thème : remplacer le catalogue `objets` et les textes des niveaux.
 * Un objet peut recevoir une image (champ `image`) à la place de l'emoji.
 */

export interface Objet {
  emoji: string;
  nom: string;
  image?: string;
}

export const objets = {
  vous: { emoji: '🥱', nom: 'Vous, pas encore réveillé·e' },
  cafe: { emoji: '☕', nom: 'Machine à café' },
  the: { emoji: '🍵', nom: 'Thé' },
  reunion: { emoji: '📅', nom: 'Réunion surprise' },
  bavard: { emoji: '🗣️', nom: 'Collègue bavard' },
  trombone: { emoji: '📎', nom: 'Trombone' },
  imprimante: { emoji: '🖨️', nom: 'Imprimante en panne' },
  classeur: { emoji: '🗂️', nom: 'Classeur' },
  ordinateur: { emoji: '💻', nom: 'Ordinateur portable' },
  cactus: { emoji: '🌵', nom: 'Cactus du bureau' },
  telephone: { emoji: '☎️', nom: 'Téléphone' },
  courriel: { emoji: '📧', nom: 'Courriel non lu' },
  croissant: { emoji: '🥐', nom: 'Croissant' },
  beignet: { emoji: '🍩', nom: 'Beignet' },
  graphique: { emoji: '📊', nom: 'Graphique des ventes' },
  corbeille: { emoji: '🗑️', nom: 'Corbeille' },
  prise: { emoji: '🔌', nom: 'Prise électrique' },
  biscuit: { emoji: '🍪', nom: 'Biscuit' },
  cle: { emoji: '🔑', nom: 'Clé' },
  colis: { emoji: '📦', nom: 'Colis' },
  crayon: { emoji: '✏️', nom: 'Crayon' },
  punaise: { emoji: '📌', nom: 'Punaise' },
  casque: { emoji: '🎧', nom: 'Casque audio' },
  horloge: { emoji: '⏰', nom: 'Réveil' },
  extincteur: { emoji: '🧯', nom: 'Extincteur' },
  porte: { emoji: '🚪', nom: 'Porte' },
  ciseaux: { emoji: '✂️', nom: 'Ciseaux' },
  blocnotes: { emoji: '🗒️', nom: 'Bloc-notes' },
  loupe: { emoji: '🔍', nom: 'Loupe' },
  ampoule: { emoji: '💡', nom: 'Idée lumineuse' },
  parapluie: { emoji: '🌂', nom: 'Parapluie oublié' },
  calendrier: { emoji: '🗓️', nom: 'Calendrier' },
  souris: { emoji: '🖱️', nom: 'Souris (débranchée)' },
  clavier: { emoji: '⌨️', nom: 'Clavier' },
  batterie: { emoji: '🔋', nom: 'Batterie' },
  sac: { emoji: '🎒', nom: 'Sac à dos' },
  journal: { emoji: '📰', nom: 'Journal' },
  pomme: { emoji: '🍎', nom: 'Pomme' },
  eau: { emoji: '💧', nom: "Fontaine à eau" },
  agrafe: { emoji: '🖇️', nom: 'Trombones attachés' },
  cible: { emoji: '🎯', nom: 'Objectifs trimestriels' },
  trophee: { emoji: '🏆', nom: 'Trophée du meilleur tableur' },
  memo: { emoji: '📝', nom: 'Mémo' },
  ballon: { emoji: '🎈', nom: "Ballon d'anniversaire" },
  gateau: { emoji: '🎂', nom: "Gâteau d'anniversaire" },
  menu: { emoji: '☰', nom: 'Menu' },
} satisfies Record<string, Objet>;

export type CleObjet = keyof typeof objets;

export type TypeTuile =
  | 'depart'
  | 'arrivee'
  | 'normale'
  | 'saute' /* tabindex="-1" */
  | 'piege' /* renvoie le focus en arrière */
  | 'leurre' /* validé, il renvoie au départ */
  | 'modale' /* ouvre une fenêtre à la prise de focus */
  | 'menu'; /* validé, il remplace la grille par le menu du niveau */

export interface Tuile {
  objet: CleObjet;
  type: TypeTuile;
  tabindex?: number;
  ordre?: number;
}

export interface Corrige {
  probleme: string;
  code?: string;
  correction: string;
  codeCorrige?: string;
  reference: string;
}

export interface Niveau {
  numero: number;
  titre: string;
  histoire: string;
  focus: 'visible' | 'aucun' | 'faible';
  tuiles: Tuile[];
  lueurDepart?: boolean;
  bandeau?: string;
  evitement?: string;
  modale?: { titre: string; texte: string; fauxLiens: string[] };
  /** Seconde grille, ouverte par la tuile « menu » (même page, même chronomètre). */
  menu?: { titre: string; tuiles: Tuile[] };
  /** Lien vers l'arrivée réservé aux lecteurs d'écran, présent si l'option est cochée. */
  evitementLecteur?: string;
  grille?: 'normale' | 'geante';
  corrige: Corrige;
}

/** Construit une liste de tuiles à partir de clés, la première est le départ. */
function tuiles(cles: CleObjet[], special: Record<number, Partial<Tuile>> = {}): Tuile[] {
  return cles.map((objet, i) => ({
    objet,
    type: i === 0 ? 'depart' : 'normale',
    ...special[i],
  }));
}

const remplissage: CleObjet[] = [
  'trombone', 'imprimante', 'classeur', 'ordinateur', 'cactus', 'telephone', 'courriel', 'croissant',
  'beignet', 'graphique', 'corbeille', 'prise', 'biscuit', 'cle', 'colis', 'crayon', 'punaise', 'casque',
  'horloge', 'extincteur', 'porte', 'ciseaux', 'blocnotes', 'loupe', 'ampoule', 'parapluie', 'calendrier',
  'souris', 'clavier', 'batterie', 'sac', 'journal', 'pomme', 'eau', 'agrafe', 'cible', 'trophee', 'memo',
  'ballon', 'gateau',
];

/** Longue suite de tuiles : départ, remplissage, et quelques tuiles spéciales. */
function longueGrille(total: number, special: Record<number, Tuile>): Tuile[] {
  return Array.from({ length: total }, (_, i): Tuile =>
    i === 0
      ? { objet: 'vous', type: 'depart' }
      : special[i] ?? { objet: remplissage[(i * 7) % remplissage.length], type: 'normale' });
}

export const niveaux: Niveau[] = [
  {
    numero: 1,
    titre: 'Premier café',
    histoire: 'Lundi, 8 h 59. Il vous faut un café, vite. Rejoignez la machine à café avec la touche Tab, puis validez avec Entrée.',
    focus: 'visible',
    tuiles: tuiles(
      ['vous', 'trombone', 'cactus', 'imprimante', 'courriel', 'classeur', 'telephone', 'cafe', 'croissant', 'graphique', 'corbeille', 'ordinateur', 'prise', 'beignet'],
      { 7: { type: 'arrivee' } },
    ),
    corrige: {
      probleme: 'Aucun piège : c\'est l\'échauffement. Sans souris, Tab avance, Maj + Tab recule, Entrée ou Espace valide.',
      correction: 'Tout ce qui se clique à la souris doit pouvoir s\'atteindre et s\'activer au clavier, avec un focus bien visible.',
      reference: 'RGAA 7.3 et 10.7, support p.93 et p.102',
    },
  },
  {
    numero: 2,
    titre: 'Le focus a disparu',
    histoire: 'Catastrophe ! Pendant le week-end, quelqu\'un a ajouté « outline: none » dans la feuille de style. Le focus est devenu invisible. Retrouvez quand même la machine à café.',
    focus: 'aucun',
    lueurDepart: true,
    tuiles: tuiles(
      ['vous', 'classeur', 'telephone', 'cafe', 'cactus', 'beignet', 'courriel', 'imprimante', 'trombone', 'prise', 'graphique', 'croissant', 'corbeille', 'ordinateur'],
      { 3: { type: 'arrivee' } },
    ),
    corrige: {
      probleme: 'Le style de focus a été supprimé. Sans indicateur, impossible de savoir où l\'on se trouve dans la page.',
      code: ':focus {\n  outline: none;\n}',
      correction: 'Ne jamais supprimer le focus sans le remplacer. On peut le designer : contour épais, décalé et contrasté.',
      codeCorrige: ':focus-visible {\n  outline: 3px solid #003a46;\n  outline-offset: 3px;\n}',
      reference: 'RGAA 10.7, support p.95 à 99',
    },
  },
  {
    numero: 3,
    titre: 'À l\'aveugle',
    histoire: 'Toujours aucun focus visible. Et la machine à café a été déplacée plus loin. Comptez bien vos tabulations.',
    focus: 'aucun',
    tuiles: tuiles(
      ['vous', 'prise', 'beignet', 'croissant', 'imprimante', 'cactus', 'telephone', 'corbeille', 'classeur', 'courriel', 'cafe', 'graphique', 'trombone', 'ordinateur'],
      { 10: { type: 'arrivee' } },
    ),
    corrige: {
      probleme: 'Sans focus visible, il faut compter ses tabulations. Dans une vraie page de 80 liens, personne n\'y arrive : on abandonne.',
      correction: 'Un focus visible sur chaque élément interactif, sur tous les fonds. Il profite aussi aux personnes qui ont des troubles de l\'attention ou de la mémoire.',
      reference: 'RGAA 10.7, support p.98',
    },
  },
  {
    numero: 4,
    titre: 'Réunions surprises',
    histoire: 'Attention aux réunions surprises : elles ont un tabindex="-1". La tabulation saute par-dessus sans jamais s\'y arrêter. Le focus est toujours invisible.',
    focus: 'aucun',
    tuiles: tuiles(
      ['vous', 'courriel', 'cactus', 'classeur', 'reunion', 'telephone', 'imprimante', 'beignet', 'croissant', 'trombone', 'reunion', 'corbeille', 'cafe', 'graphique'],
      { 4: { type: 'saute', tabindex: -1 }, 10: { type: 'saute', tabindex: -1 }, 12: { type: 'arrivee' } },
    ),
    corrige: {
      probleme: 'Les éléments en tabindex="-1" sont retirés du parcours clavier. Un bouton visible mais inatteignable au clavier est inutilisable sans souris.',
      code: '<button tabindex="-1">Réunion</button>',
      correction: 'Ne mettre tabindex="-1" que sur des éléments qu\'on rend focalisables par script (titre d\'une modale, zone cible d\'un lien d\'évitement), jamais sur un contrôle qu\'on doit pouvoir utiliser.',
      codeCorrige: '<button>Réunion</button>',
      reference: 'RGAA 7.3 et 12.8, support p.102',
    },
  },
  {
    numero: 5,
    titre: 'Réunion de crise',
    histoire: 'Encore plus de réunions surprises, toujours sans focus visible. La machine à café est tout au fond, juste après le thé. Si vous vous trompez de boisson, retour au départ.',
    focus: 'aucun',
    tuiles: tuiles(
      ['vous', 'corbeille', 'reunion', 'imprimante', 'cactus', 'reunion', 'beignet', 'classeur', 'courriel', 'telephone', 'croissant', 'reunion', 'the', 'cafe'],
      { 2: { type: 'saute', tabindex: -1 }, 5: { type: 'saute', tabindex: -1 }, 11: { type: 'saute', tabindex: -1 }, 12: { type: 'leurre' }, 13: { type: 'arrivee' } },
    ),
    corrige: {
      probleme: 'Même piège qu\'au niveau 4, en pire : plus d\'éléments sautés, et un leurre juste avant l\'arrivée.',
      correction: 'Dans une interface réelle, ces sauts arrivent avec des composants « maison » (div cliquables, icônes) ou des bibliothèques mal configurées. Tester chaque écran au clavier seul.',
      reference: 'RGAA 7.3, support p.102',
    },
  },
  {
    numero: 6,
    titre: 'L\'open space réorganisé',
    histoire: 'Pendant la nuit, l\'open space a été réorganisé avec la propriété CSS « order ». À l\'écran, tout a changé de place. Dans le code, rien n\'a bougé. Le focus est revenu, suivez-le.',
    focus: 'visible',
    tuiles: tuiles(
      ['vous', 'telephone', 'croissant', 'classeur', 'trombone', 'cactus', 'graphique', 'imprimante', 'courriel', 'prise', 'beignet', 'corbeille', 'ordinateur', 'cafe'],
      {
        0: { ordre: 1 }, 1: { ordre: 11 }, 2: { ordre: 5 }, 3: { ordre: 14 }, 4: { ordre: 8 }, 5: { ordre: 3 }, 6: { ordre: 12 },
        7: { ordre: 6 }, 8: { ordre: 9 }, 9: { ordre: 13 }, 10: { ordre: 4 }, 11: { ordre: 10 }, 12: { ordre: 7 }, 13: { ordre: 2, type: 'arrivee' },
      },
    ),
    corrige: {
      probleme: 'L\'ordre visuel ne correspond plus à l\'ordre du code. Le focus saute d\'un coin à l\'autre de l\'écran : on perd le fil.',
      code: '.tuile:nth-child(2) { order: 11; }\n.tuile:nth-child(14) { order: 2; }',
      correction: 'Garder l\'ordre visuel identique à l\'ordre du code source. Attention à order, flex-direction: row-reverse, au placement en grille et aux positions absolues. Même effet avec un tabindex supérieur à 0 : l\'élément passe avant tous les autres. À ne jamais utiliser.',
      reference: 'RGAA 12.8, support p.102',
    },
  },
  {
    numero: 7,
    titre: 'Le collègue bavard',
    histoire: 'Le collègue bavard vous ramène toujours en arrière dans la conversation : impossible de le dépasser. Trouvez un autre chemin. Et si vous faisiez le tour par l\'autre côté ?',
    focus: 'visible',
    tuiles: tuiles(
      ['vous', 'imprimante', 'cactus', 'courriel', 'trombone', 'classeur', 'bavard', 'telephone', 'beignet', 'croissant', 'graphique', 'prise', 'corbeille', 'cafe'],
      { 6: { type: 'piege' }, 13: { type: 'arrivee' } },
    ),
    corrige: {
      probleme: 'Un script renvoie le focus en arrière : c\'est un piège clavier. On ne peut plus avancer, et parfois plus sortir du tout (carrousel infini, carte, scroll infini, modale sans fermeture).',
      code: 'suivant.addEventListener(\'focus\', () => {\n  bavard.focus();\n});',
      correction: 'Ne jamais forcer le focus sans action de l\'utilisateur. Toujours pouvoir avancer avec Tab et reculer avec Maj + Tab.',
      reference: 'RGAA 12.9, support p.102 et p.127',
    },
  },
  {
    numero: 8,
    titre: 'Focus en sourdine',
    histoire: 'Bonne nouvelle : le focus est revenu ! Mauvaise nouvelle : le design system l\'a voulu « discret ». Gris sur gris. Plissez les yeux.',
    focus: 'faible',
    tuiles: tuiles(
      ['vous', 'beignet', 'courriel', 'cactus', 'telephone', 'trombone', 'graphique', 'imprimante', 'croissant', 'cafe', 'classeur', 'corbeille', 'prise', 'ordinateur'],
      { 9: { type: 'arrivee' } },
    ),
    corrige: {
      probleme: 'Le focus existe, mais son contraste avec le fond est d\'environ 1,2:1. Au vidéoprojecteur, en plein soleil ou avec une basse vision, il est invisible.',
      code: '.tuile:focus {\n  border-color: #34646f; /* sur une bordure #2c5560 */\n}',
      correction: 'Un indicateur de focus contrasté à 3:1 minimum avec ce qui l\'entoure, 4,5:1 c\'est mieux. Épaisseur d\'au moins 2 px.',
      codeCorrige: '.tuile:focus-visible {\n  outline: 3px solid #ffd23f;\n  outline-offset: 3px;\n}',
      reference: 'RGAA 3.3 et 10.7, WCAG 1.4.11, support p.95',
    },
  },
  {
    numero: 9,
    titre: 'Notification envahissante',
    histoire: 'Une notification géante s\'est collée sur l\'écran et ne se ferme pas. La machine à café est cachée juste en dessous, au milieu. Le focus aussi disparaît quand il passe derrière.',
    focus: 'visible',
    bandeau: '💬 Messagerie : 99+ messages non lus. Votre réunion commence dans 1 minute. Avez-vous rempli votre note de frais ?',
    tuiles: tuiles(
      ['vous', 'cactus', 'classeur', 'courriel', 'trombone', 'telephone', 'imprimante', 'cafe', 'beignet', 'croissant', 'graphique', 'prise', 'corbeille', 'ordinateur'],
      { 7: { type: 'arrivee' } },
    ),
    corrige: {
      probleme: 'Un élément fixe (bandeau de cookies, en-tête collant, chat, notification) recouvre l\'élément qui a le focus. Le focus est techniquement là, mais personne ne le voit.',
      code: '.notification {\n  position: fixed;\n  bottom: 0;\n}',
      correction: 'Éviter les éléments fixes, ou réserver leur place (scroll-padding) et les rendre refermables au clavier. Le focus ne doit jamais être masqué.',
      codeCorrige: 'html {\n  scroll-padding-bottom: 6rem;\n}',
      reference: 'WCAG 2.2 critère 2.4.11 (pas encore dans le RGAA 4.1), support p.126',
    },
  },
  {
    numero: 10,
    titre: 'Mise à jour obligatoire',
    histoire: 'Votre ordinateur veut absolument se mettre à jour : une fenêtre surgit dès que vous passez devant lui. Une touche universelle permet de fermer les fenêtres.',
    focus: 'visible',
    modale: {
      titre: 'Mise à jour obligatoire',
      texte: 'Votre ordinateur doit redémarrer pour installer 47 mises à jour. Cela ne prendra que 3 heures.',
      fauxLiens: [
        'Voir le détail des 47 mises à jour',
        'Lire les conditions d\'utilisation (312 pages)',
        'Pourquoi cette fenêtre ?',
        'Fermer les autres fenêtres',
        'Découvrir la version Premium',
        'Donner votre avis sur cette mise à jour',
        'S\'abonner aux nouvelles de l\'éditeur',
        'Contacter le support (réponse sous 12 jours)',
        'Politique de confidentialité',
      ],
    },
    tuiles: tuiles(
      ['vous', 'trombone', 'courriel', 'cactus', 'classeur', 'ordinateur', 'telephone', 'beignet', 'imprimante', 'cafe', 'croissant', 'graphique', 'prise', 'corbeille'],
      { 5: { type: 'modale' }, 9: { type: 'arrivee' } },
    ),
    corrige: {
      probleme: 'Une fenêtre s\'ouvre à la simple prise de focus : un changement de contexte que personne n\'a demandé. Et le bouton qui la ferme arrive en tout dernier, après neuf liens inutiles.',
      correction: 'Ouvrir une modale seulement sur action (clic, Entrée). Une modale accessible : focus placé dedans et gardé tant qu\'elle est ouverte, fermeture par Échap et par un bouton visible, facile à atteindre, retour du focus sur l\'élément d\'origine. L\'élément HTML dialog avec showModal() fait presque tout.',
      codeCorrige: 'bouton.addEventListener(\'click\', () => {\n  dialogue.showModal();\n});',
      reference: 'RGAA 7.4 et 12.9, support p.106',
    },
  },
  {
    numero: 11,
    titre: 'Le siège social',
    histoire: 'Bienvenue au siège social : 60 bureaux, et la machine à café est rangée quelque part dans un menu. Heureusement, les habitués connaissent un raccourci. Appuyez une seule fois sur Tab pour le découvrir.',
    focus: 'visible',
    grille: 'geante',
    evitement: 'Aller directement à la machine à café',
    tuiles: longueGrille(60, { 30: { objet: 'menu', type: 'menu' } }),
    menu: {
      titre: 'Menu du siège social',
      tuiles: [
        ...(['calendrier', 'telephone', 'graphique', 'imprimante', 'cle', 'colis', 'casque', 'journal', 'corbeille', 'the'] as CleObjet[])
          .map((objet): Tuile => ({ objet, type: 'normale' })),
        { objet: 'cafe', type: 'arrivee' },
      ],
    },
    corrige: {
      probleme: 'Sans lien d\'évitement, il faut traverser 30 cases, ouvrir le menu, puis passer encore 10 entrées. Et sur un vrai site, on recommence à chaque page. Ici, le lien caché apparaît à la première tabulation.',
      correction: 'Un lien d\'évitement vers le contenu principal en tout début de page, visible au moins à la prise de focus. Bonus UX : des liens personnalisés au contexte de la page.',
      codeCorrige: '<a href="#contenu" class="evitement">\n  Aller au contenu\n</a>',
      reference: 'RGAA 12.7, support p.60 à 62',
    },
  },
  {
    numero: 12,
    titre: 'Enfin le café',
    histoire: 'Dernière ligne droite. Pas de piège, promis. Juste 100 cases, et le café tout au bout.',
    focus: 'visible',
    grille: 'geante',
    evitementLecteur: 'Aller directement à la machine à café, sans parcourir les 98 cases',
    tuiles: longueGrille(100, { 99: { objet: 'cafe', type: 'arrivee' } }),
    corrige: {
      probleme: 'Aucun élément n\'est cassé, mais il y en a trop. C\'est le quotidien au clavier sur une page très chargée : tout est accessible, et pourtant épuisant.',
      correction: 'Proposer un raccourci juste avant la longue liste. L\'option « raccourci pour lecteurs d\'écran » du jeu en montre un, masqué à l\'écran mais vocalisé. Encore mieux : le rendre visible à la prise de focus, car les personnes voyantes qui naviguent au clavier en ont autant besoin.',
      codeCorrige: '<a href="#arrivee" class="sr-only">\n  Aller directement à l\'arrivée\n</a>',
      reference: 'RGAA 12.7, support p.60 à 62 et p.102',
    },
  },
];

export const totalNiveaux = niveaux.length;
