/**
 * Catalogue des outils du site.
 * Alimente l'accueil, le plan du site et la page formateurs.
 * Pour ajouter un outil : ajouter une entrée ici et créer sa page dans src/pages.
 */

export type Chapitre = 'introduction' | 'structurer' | 'presenter' | 'sensibilisation';

export interface Outil {
  slug: string;
  url: string;
  titre: string;
  resume: string;
  chapitre: Chapitre;
  duree: string;
  pagesSupport: string;
  criteres: string[];
  consigneFormateur: string;
}

export const chapitres: Record<Chapitre, { titre: string; description: string }> = {
  sensibilisation: {
    titre: 'Comprendre les situations de handicap',
    description: 'Pour ressentir les obstacles avant de les corriger. Idéal en sensibilisation.',
  },
  introduction: {
    titre: 'Introduction',
    description: 'Poser les bases : UX, UI et accessibilité.',
  },
  structurer: {
    titre: "Structurer l'information",
    description: 'Navigation, liens, focus et ordre de tabulation.',
  },
  presenter: {
    titre: "Présenter l'information",
    description: 'Couleurs, images, lisibilité et typographie.',
  },
};

export const outils: Outil[] = [
  {
    slug: 'simulateur',
    url: '/simulateur/',
    titre: 'Simulateur de situations de handicap',
    resume:
      'Une boutique en ligne classique, vue avec un daltonisme, une basse vision, une dyslexie, un trouble de l\'attention, une surcharge anxieuse, des tremblements ou à travers un lecteur d\'écran.',
    chapitre: 'sensibilisation',
    duree: '10 à 20 min',
    pagesSupport: 'Sensibilisation p.45 à 63, UX/UI p.43 à 47',
    criteres: ['3.2', '3.3', '1.1', '13.8'],
    consigneFormateur:
      'Activer une simulation à la fois, laisser les participant·es essayer d\'ajouter le panier au panier. Puis combiner plusieurs simulations.',
  },
  {
    slug: 'parcours',
    url: '/parcours/',
    titre: 'Le parcours du combattant',
    resume:
      'Un tunnel d\'achat complet où chaque étape impose une situation de handicap face à une interface mal conçue. Saurez-vous aller jusqu\'au bout ?',
    chapitre: 'sensibilisation',
    duree: '10 à 15 min',
    pagesSupport: 'Fin de la sensibilisation',
    criteres: ['3.2', '7.3', '11.1', '13.7'],
    consigneFormateur:
      'À lancer en fin de sensibilisation. Chacun·e joue seul·e, puis on débriefe étape par étape avec la page de fin.',
  },
  {
    slug: 'lecteur-ecran',
    url: '/lecteur-ecran/',
    titre: 'Ce que dit le lecteur d\'écran',
    resume:
      'Sous-titrage en direct de ce qu\'annoncerait un lecteur d\'écran, sans installer NVDA. Pour montrer ce qui est dit, et ce qui ne l\'est pas.',
    chapitre: 'presenter',
    duree: '5 à 10 min',
    pagesSupport: 'p.33-34, p.78 à 83, p.148 à 158',
    criteres: ['1.1', '1.2', '1.3', '6.1', '6.2', '11.9'],
    consigneFormateur:
      'Projeter la page, parcourir au clavier ou en lecture linéaire, et faire deviner ce qui manque. Activer la voix si la salle a du son.',
  },
  {
    slug: 'jeu-focus',
    url: '/focus/',
    titre: 'Jeu de focus',
    resume:
      'Atteindre le café au clavier, à travers 13 niveaux piégés : focus supprimé, peu contrasté ou masqué, ordre de tabulation absurde, pièges clavier, modale, liens d\'évitement.',
    chapitre: 'structurer',
    duree: '10 à 15 min',
    pagesSupport: 'p.93 à 106, p.128',
    criteres: ['10.7', '12.7', '12.8', '12.9', '3.3'],
    consigneFormateur:
      'Remplace Hocus :focus (p.128). Laisser jouer jusqu\'au bout, puis lire le corrigé niveau par niveau sur la page de fin.',
  },
  {
    slug: 'liens-evitement',
    url: '/liens-evitement/',
    titre: 'Liens d\'évitement personnalisés',
    resume:
      'La même fiche produit avec trois approches : sans lien d\'évitement, avec les liens classiques, puis avec des liens personnalisés au contexte de la page.',
    chapitre: 'structurer',
    duree: '5 min',
    pagesSupport: 'p.60 à 66',
    criteres: ['12.7', '12.6', '12.1'],
    consigneFormateur:
      'Remplace paris.fr, sncf.com et fnac.com. Faire appuyer sur Tab dès le chargement de chaque version.',
  },
  {
    slug: 'typo',
    url: '/typo/',
    titre: 'Testeur de typographie',
    resume:
      'Testez n\'importe quelle police (installée, fichier ou Google Fonts) sur les caractères qui se confondent, et obtenez un verdict expliqué.',
    chapitre: 'presenter',
    duree: '5 à 15 min',
    pagesSupport: 'p.206 à 213',
    criteres: ['Bonne pratique'],
    consigneFormateur:
      'Demander à chacun·e de tester la police de son projet ou de sa marque, puis comparer avec Luciole et Arial.',
  },
];

export const ordreChapitres: Chapitre[] = ['sensibilisation', 'structurer', 'presenter'];
