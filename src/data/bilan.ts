/** Avancement du projet, affiché sur /bilan/. À tenir à jour avec docs/JOURNAL.md. */
export const bilan = {
  pret: [
    ['Session complète sur un ordinateur', 'Ouverture, code et QR code, inscriptions, jeux, questions en direct, quiz de fin, clôture.', '/session/'],
    ['Écran du ou de la participant·e', 'Inscription, activités reçues en direct, quiz, résultats et corrections.', '/rejoindre/'],
    ['Écran de la salle', 'Le code en géant, les réponses, la bonne réponse quand vous décidez de la montrer.', '/ecran/'],
    ['Documents de fin', 'Excel, bilan PDF, certificats de présence, aperçu des mails, kit zip.', '/session/#clore'],
    ['Changement de marque', 'Nom, logo et couleurs d\'un organisme, avec contrôle du contraste.', '/session/#preparer'],
    ['Six outils', 'Simulateur, parcours du combattant, lecteur d\'écran, jeu de focus, liens d\'évitement, typographie.', '/outils/'],
    ['Diaporama web', 'Clic par clic, notes, variantes par formateur, export PDF. Démonstration seulement.', '/diaporama/'],
  ],
  attente: [
    ['Plusieurs appareils en même temps', 'Il faut une base en ligne (Supabase). Aujourd\'hui, tout se passe dans un seul navigateur.'],
    ['Envoi réel des mails', 'Les mails sont prêts et visibles. Il manque un service d\'envoi.'],
    ['Vos vraies questions de quiz', 'Celles du site sont provisoires, rédigées pour la démonstration.'],
    ['Vos vraies diapositives', 'Les gabarits doivent partir de vos fichiers Google Slides.'],
    ['La fiche panier pour chien en trois versions', 'En attente des exemples concrets.'],
  ],
  apres: [
    ['Mise en ligne sur Vercel', 'Une fois le dépôt privé et la base branchée.'],
    ['Audit d\'accessibilité complet du site', 'Avec un vrai lecteur d\'écran et des utilisateur·ices.'],
    ['Audit de la formation à digitaliser', 'Diapositive par diapositive : garder, animer, ou transformer en exercice.'],
  ],
};
