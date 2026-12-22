# Sessions de formation en direct (type Kahoot)

Fiche de conception. Statut : **faite en version locale** (22/12/2026), un seul navigateur. Reste à brancher : base en ligne et envoi des mails.
Évolution de l'idée 1 de la boîte à idées (interactivité en direct).

## Le besoin, dans les mots de l'utilisateur

- Le formateur **lance une session** au début de la formation.
- Les participant·es **s'inscrivent** : nom, prénom, et adresse e-mail **facultative** (seulement pour recevoir leurs résultats).
- Le formateur **lance les mini-jeux au fur et à mesure**. Le lancement est reçu en même temps chez tout le monde, comme dans Kahoot : les participant·es ne voient pas l'écran du formateur, ils reçoivent l'activité à faire.
- On garde une **traçabilité** : qui a terminé quel jeu, avec quel score. Preuve que la pratique a bien eu lieu.
- Des **quiz ponctuels** en direct : par exemple, sur la lecture d'une bannière, 4 réponses au choix, ou une réponse écrite qui s'affiche en direct à l'écran du formateur.
- Le **quiz de fin**, aujourd'hui sur Microsoft Forms, est intégré au site.
- À la **clôture de la session**, chaque participant·e reçoit automatiquement ses résultats par e-mail.
- **Promesse de confidentialité** : les e-mails sont effacés de la base au bout d'un mois. Ils ne servent qu'à envoyer les résultats, jamais à recontacter.
- Deux usages des outils : les **parties de jeu** (dans la session, notées) et les **parties démo** (support du formateur, hors session).

## Proposition technique

- **Supabase** : base Postgres, authentification anonyme des participant·es, temps réel (Realtime) pour diffuser « le formateur lance tel jeu » et les réponses en direct.
- **Rôles** : formateur (Antoine, Mathieu : comptes authentifiés), participant·e (jeton de session, pas de mot de passe).
- **Rejoindre** : code court à 6 caractères et QR code affichés à l'écran du formateur.
- **Tables (première idée)** :
  - `sessions` (id, code, formation, formateur, état : ouverte / en cours / close, dates)
  - `participants` (id, session, prénom, nom, email facultatif, date d'effacement de l'email)
  - `activites` (id, session, outil, ordre, état : lancée / terminée)
  - `resultats` (participant, activité, réussite, score, temps, réponses)
  - `quiz` et `questions` (choix multiples, réponse libre), `reponses`
- **Sécurité** : règles RLS strictes. Un·e participant·e ne lit que sa session et n'écrit que ses propres résultats.
- **Effacement à un mois** : tâche planifiée (pg_cron) qui vide la colonne email, et la promesse affichée au moment de l'inscription.
- **Envoi des résultats** : fonction serveur (Edge Function) déclenchée à la clôture, via un service d'e-mail transactionnel (à choisir : Resend, Brevo…).
- **RGPD** : mentions d'information au moment de l'inscription, base légale, durée de conservation, droit d'effacement immédiat sur demande.

## Écrans

1. **Formateur** : créer une session, voir les inscrit·es, lancer une activité, voir l'avancement et les réponses en direct, clore la session.
2. **Participant·e** : rejoindre avec le code, attendre, recevoir l'activité, jouer, voir son récapitulatif.
3. **Écran projeté** : code et QR code, réponses en direct (nuage de mots, histogramme des choix), classement facultatif.

Ces écrans doivent être aussi accessibles que le reste du site : les réponses en direct sont annoncées sans voler le focus, le vote se fait au clavier, et aucun minuteur n'est imposé sans moyen de le prolonger.

## Préparation déjà faite dans les outils

Les outils émettent dès maintenant des événements de fin d'activité (par exemple `focus-niveau-reussi`, `acme-ajout`). Le futur module de session n'aura qu'à les écouter pour enregistrer les résultats.

## Fin de formation : kit, PDF, certificats de présence et floquage

Demandes du 22/12, à construire avec les sessions (dépend de Supabase).

### PDF du support (déjà prototypé)

- Export depuis le diaporama : A4 paysage, une diapositive par page, éléments animés dans leur état final, vidéos exclues par défaut (texte de repli si incluses), liens rendus en adresses complètes.
- Le présentateur coche ou décoche les diapositives ; la sélection est mémorisée par diaporama.
- PDF de référence généré par `npm run pdf` (Chrome piloté par Playwright) : PDF balisé, avec signets.

### Kit de fin pour l'organisme de formation

Un seul téléchargement (une archive zip : un navigateur ne peut pas proposer plusieurs fichiers d'un coup de façon fiable), généré dans le navigateur du formateur :

- le PDF du support (sélection de la session) ;
- un classeur Excel : une feuille par usage (participant·es, résultats des jeux comme le jeu de focus, résultats du quiz final avec, pour chaque question, la réponse donnée, la bonne réponse et le résultat) ;
- un PDF de synthèse lisible des mêmes résultats ;
- les certificats de présence demandés (voir plus bas).

Outils pressentis : génération Excel côté navigateur (bibliothèque type SheetJS ou ExcelJS), zip côté navigateur (bibliothèque type fflate). Aucune donnée ne transite par un service tiers.

### Certificat de présence (sur demande)

**Ce n'est ni un diplôme ni une certification** : le document atteste seulement que la personne était présente à la formation. Le vocabulaire doit le refléter partout (jamais « certifié », « diplômé », « réussite » ou « validation des acquis »).


- Délivrées au cas par cas : c'est le formateur qui coche, dans l'écran de clôture, les personnes qui en reçoivent une. Rien d'automatique.
- Contenu : nom de la personne, intitulé et dates de la formation, durée, formateur, mention « a été présent·e à la formation ». Pas de note, pas de résultat de quiz, pas de niveau atteint.
- Formats : PDF A4 paysage, joint au mail de fin de la personne concernée et ajouté au kit de l'organisme.

### Floquage (marque) de toute la chaîne

Une session est rattachée à une **marque**. Toute la chaîne en hérite : diaporama, PDF du support, mails de résultats, Excel, synthèse, certificats de présence.

- Une marque = un nom, un logo, des couleurs (jetons du thème), des polices, une signature de mail, des mentions légales.
- Le support de formation reste le même ; seul l'habillage change.
- **Cloisonnement** : chaque destinataire ne voit que sa marque. Les marques ne sont pas listées publiquement, ne figurent pas dans le code du dépôt public, et aucun document produit ne mentionne une autre marque.
- Stockage envisagé : table `marques` dans Supabase, lisible uniquement par les formateurs connectés (RLS), logos dans un stockage privé. Le thème « neutre » actuel sert de modèle et de repli.
- Mails : gabarit HTML unique, accessible (texte réel, pas d'image de texte, version texte brut), habillé par les jetons de la marque.

## À décider avec l'utilisateur

- [ ] Création du projet Supabase (sur quel compte, quelle région : UE obligatoire pour le RGPD).
- [ ] Service d'envoi d'e-mails.
- [ ] Contenu du quiz de fin (export du Microsoft Forms actuel).
- [ ] Classement visible ou non (la compétition peut stresser certaines personnes : à rendre facultatif).
- Marques : liste des organismes et fourniture des logos et couleurs (hors dépôt public).
- Certificat de présence : intitulé exact et mentions à faire figurer (organisme, numéro de déclaration d'activité le cas échéant).
