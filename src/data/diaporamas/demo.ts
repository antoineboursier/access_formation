/**
 * Diaporama de démonstration du module (prototype).
 * Contenus repris et résumés du chapitre « Structurer l'information » de la formation.
 */
import type { Diaporama } from '../../diaporama/types';

export const demo: Diaporama = {
  slug: 'demo',
  titre: 'Démonstration du module diaporama',
  description: 'Sept diapositives pour tester le rythme clic par clic, les variantes par formateur, les thèmes, les notes, la vidéo et le mode lecture.',
  diapositives: [
    {
      id: 'couverture',
      mise: 'couverture',
      titre: 'Concevoir des interfaces web accessibles',
      sousTitre: 'Pour designers, 1,5 jour',
      blocs: [],
      notes: 'Accueil. Rappeler l\'émargement. Présentation des formateurs.',
    },
    {
      id: 'section-structurer',
      mise: 'section',
      titre: 'Structurer l\'information',
      blocs: [],
      sommaire: {
        elements: ['Navigation', 'Hiérarchie et apparence des titres', 'Textes de liens et boutons', 'Nature des liens', 'Survol et focus', 'Ordre de tabulation'],
        actif: 0,
      },
      notes: 'Annoncer le plan du chapitre. On commence par la navigation.',
    },
    {
      id: 'liens-evitement',
      mise: 'contenu',
      titre: 'Liens d\'évitement',
      blocs: [
        { type: 'texte', texte: 'Prévoir dans chaque page des liens d\'accès rapide vers les zones importantes.', taille: 'grande' },
        {
          type: 'liste',
          elements: [
            { texte: 'Aller au contenu', etape: 1 },
            { texte: 'Aller au menu', etape: 2 },
            { texte: 'Aller à la recherche', etape: 3 },
            { texte: 'Aller au pied de page (contact)', etape: 4 },
          ],
        },
        { type: 'critere', numero: '12.7', texte: 'Dans chaque page web, un lien d\'évitement ou d\'accès rapide à la zone de contenu principal est-il présent ?', etape: 5 },
      ],
      notes: 'Révéler les liens un par un. Demander : qui a déjà vu un lien d\'évitement ? Puis le critère.',
    },
    {
      id: 'qui-utilise',
      mise: 'contenu',
      titre: 'Qui utilise ces liens cachés ?',
      blocs: [
        {
          type: 'liste',
          elements: [
            { texte: 'Les personnes aveugles, dont le lecteur d\'écran lit la page de façon linéaire.', etape: 1 },
            { texte: 'Les personnes avec un handicap moteur qui naviguent au clavier.', etape: 2 },
            { texte: 'Les personnes malvoyantes qui utilisent une loupe d\'écran.', etape: 3 },
            { texte: 'Tous les initiés pressés, surtout sur ordinateur.', etape: 4 },
          ],
        },
        { type: 'texte', texte: 'Variante d\'Antoine : exemple vécu en audit, un site de mairie avec 140 liens avant le contenu.', etape: 5, pour: ['antoine'] },
        { type: 'texte', texte: 'Variante de Mathieu : démonstration en direct avec NVDA.', etape: 5, pour: ['mathieu'] },
      ],
      notes: 'Le bloc de l\'étape 5 change selon le formateur choisi dans la barre d\'outils.',
    },
    {
      id: 'tp-evitement',
      mise: 'tp',
      titre: 'Travaux pratiques',
      blocs: [
        { type: 'texte', texte: 'Trouvez les liens d\'évitement de la boutique Acme, puis comparez les trois versions.', taille: 'grande' },
        { type: 'outil', href: '/liens-evitement/', libelle: 'Ouvrir l\'exercice des liens d\'évitement', consigne: 'S\'ouvre dans un nouvel onglet.' },
        {
          type: 'clavier',
          etape: 1,
          touches: [
            { touches: ['Tab'], action: 'pour avancer' },
            { touches: ['Maj', 'Tab'], action: 'pour reculer' },
            { touches: ['Entrée'], action: 'pour valider' },
          ],
        },
      ],
      notes: '5 minutes. Faire compter les tabulations dans la version sans lien.',
    },
    {
      id: 'graphique',
      mise: 'contenu',
      titre: 'Un graphique qui se construit au clic',
      blocs: [
        { type: 'texte', texte: 'Chaque trimestre apparaît au clic. Le PDF, lui, montre le graphique complet.' },
        {
          type: 'graphique',
          titre: 'Défauts d\'accessibilité corrigés par trimestre',
          unite: 'défauts',
          source: 'Données fictives, pour la démonstration.',
          donnees: [
            { libelle: '1er trimestre', valeur: 12, etape: 1 },
            { libelle: '2e trimestre', valeur: 27, etape: 2 },
            { libelle: '3e trimestre', valeur: 41, etape: 3 },
            { libelle: '4e trimestre', valeur: 58, etape: 4 },
          ],
        },
      ],
      notes: 'Montrer que le rythme est conservé à l\'écran, et que le PDF restitue l\'état final.',
    },
    {
      id: 'video',
      mise: 'contenu',
      titre: 'Lire une vidéo dans le diaporama',
      blocs: [
        {
          type: 'video',
          src: '/diaporama/demo.mp4',
          sousTitres: '/diaporama/demo.vtt',
          titre: 'Vidéo de démonstration, 9 secondes',
          transcription: 'Son léger et continu. Texte à l\'écran : « Vidéo de démonstration », puis « Les sous-titres sont activables », puis « La transcription est sous la vidéo ».',
        },
      ],
      notes: 'La vidéo ne démarre jamais seule. Espace ou Entrée sur le lecteur pour lancer.',
    },
    {
      id: 'citation',
      mise: 'citation',
      titre: 'Conclusion',
      blocs: [
        { type: 'citation', texte: 'L\'accessibilité, c\'est un changement de perception, pas une liste à cocher.' },
      ],
      notes: 'Laisser un silence. Puis passer au quiz.',
    },
  ],
};

export const diaporamas = [demo];
