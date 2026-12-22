/**
 * Questions en direct et quiz de fin.
 * Contenu rédigé pour le site (fictif, à remplacer par les vrais quiz quand le dépôt sera privé).
 */
export interface Question {
  id: string;
  enonce: string;
  /** Absent : réponse libre. */
  choix?: string[];
  bonne?: number;
  explication: string;
  contexte?: string;
}

export const questionsDirect: Question[] = [
  {
    id: 'd-banniere', enonce: 'Que dit un lecteur d\'écran devant cette bannière ?',
    contexte: 'Une image « Soldes d\'hiver, -30 % avec le code CHIEN30 », avec pour alternative « Bannière promo ».',
    choix: ['Soldes d\'hiver, -30 %, code CHIEN30', 'Bannière promo, image', 'Rien du tout', 'Le nom du fichier image'],
    bonne: 1, explication: 'Il lit l\'alternative, pas l\'image. L\'offre et le code promo sont perdus.',
  },
  {
    id: 'd-chiffre', enonce: 'Quelle part des handicaps est invisible ?',
    choix: ['20 %', '40 %', '60 %', '80 %'], bonne: 3, explication: 'Environ 80 % des handicaps ne se voient pas.',
  },
  {
    id: 'd-alt', enonce: 'Quelle alternative écririez-vous pour le logo d\'Acme Corp, qui mène à l\'accueil ?',
    explication: 'Le lien doit dire où il mène : « Acme Corp, accueil » suffit.',
  },
  {
    id: 'd-focus', enonce: 'Le designer trouve le contour de focus « moche ». Que faire ?',
    choix: ['Le supprimer', 'Le garder seulement sur les formulaires', 'Le redessiner, épais et contrasté', 'L\'afficher au survol'],
    bonne: 2, explication: 'Le focus se dessine, il ne se supprime pas : au moins 3:1 de contraste.',
  },
  {
    id: 'd-mot', enonce: 'En un mot, l\'accessibilité, pour vous, c\'est quoi ?',
    explication: 'Pas de bonne réponse : on lit les mots ensemble.',
  },
];

export const quizFinal: Question[] = [
  { id: 'f1', enonce: 'Quel contraste minimum faut-il pour un texte courant ?', choix: ['2:1', '3:1', '4,5:1', '10:1'], bonne: 2, explication: '4,5:1 pour le texte courant, 3:1 pour les grands textes.' },
  { id: 'f2', enonce: 'À quoi sert un lien d\'évitement ?', choix: ['À éviter les publicités', 'À atteindre directement une zone de la page', 'À quitter le site', 'À masquer le menu'], bonne: 1, explication: 'Il évite de retraverser le menu à chaque page.' },
  { id: 'f3', enonce: 'Que faire d\'une image purement décorative ?', choix: ['Une alternative détaillée', 'Une alternative vide', 'Le mot « décoration »', 'Une légende'], bonne: 1, explication: 'Une alternative vide (alt="") permet au lecteur d\'écran de l\'ignorer.' },
  { id: 'f4', enonce: 'Quel intitulé de lien reste clair hors contexte ?', choix: ['Cliquez ici', 'En savoir plus', 'Télécharger le guide (PDF, 2 Mo)', 'Lien'], bonne: 2, explication: 'On doit comprendre où mène le lien sans lire ce qui l\'entoure.' },
  { id: 'f5', enonce: 'Quelle valeur de tabindex faut-il éviter ?', choix: ['0', '-1', 'Toute valeur supérieure à 0', 'Aucune, tout est permis'], bonne: 2, explication: 'Un tabindex positif passe avant tout le reste et casse l\'ordre de tabulation.' },
  { id: 'f6', enonce: 'Un champ en erreur est signalé par une bordure rouge. Est-ce suffisant ?', choix: ['Oui', 'Oui, si le rouge est foncé', 'Non, il faut aussi un message en texte', 'Oui, avec une icône seule'], bonne: 2, explication: 'L\'information ne passe jamais par la couleur seule. Le message dit quoi corriger.' },
  { id: 'f7', enonce: 'Qu\'est-ce qui peut remplacer l\'étiquette visible d\'un champ ?', choix: ['Le placeholder', 'Une icône', 'La couleur du champ', 'Rien, elle doit rester visible'], bonne: 3, explication: 'Le placeholder disparaît à la saisie. L\'étiquette doit rester.' },
  { id: 'f8', enonce: 'Comment ferme-t-on une fenêtre modale au clavier ?', choix: ['Avec Échap et un bouton visible', 'Seulement avec la souris', 'En rechargeant la page', 'Avec F5'], bonne: 0, explication: 'Échap et un bouton facile à atteindre, puis le focus revient à son point de départ.' },
  { id: 'f9', enonce: 'Quelle mise en forme aide les personnes dyslexiques ?', choix: ['Un texte justifié', 'Tout en capitales', 'Un texte aligné à gauche, bien interligné', 'De l\'italique'], bonne: 2, explication: 'Des espaces réguliers et un interlignage confortable facilitent le repérage.' },
  { id: 'f10', enonce: 'Un carrousel défile tout seul. Que faut-il au minimum ?', choix: ['Une musique', 'Un bouton pour l\'arrêter', 'Cinq images', 'Un effet de fondu'], bonne: 1, explication: 'Un mouvement automatique de plus de 5 secondes doit pouvoir être mis en pause.' },
];

export const question = (id: string) => [...questionsDirect, ...quizFinal].find((q) => q.id === id);
