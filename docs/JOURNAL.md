# Journal de suivi

Entrées les plus récentes en haut. Format : date, ce qui a été fait, décisions, à faire.

---

## 22/12/2026 (soir) - Nouvelle charte et formation complète à l'écran

**Fait**

- Charte refaite : direction « le sol podotactile » (voir CHARTE.md), police Atkinson Hyperlegible Next, ambiance nuit, option sans textures, accueil et pages d'outils refondus. Logo Urbilog redessiné en SVG.
- Jeu de focus : 12 niveaux, cases plus grandes, chronomètre général cumulé, thé qui renvoie au départ (niveau 5), erreur presque invisible (niveau 8), mise à jour avec faux liens (niveau 10), menu burger de dix entrées (niveau 11), cent cases et raccourci réservé aux lecteurs d'écran (niveau 12).
- Espace d'animation (/session/) : préparer, accueillir, animer, évaluer, clore, sur une seule page.
- Écran des participant·es (/rejoindre/) et écran de la salle (/ecran/).
- Questions en direct (4 choix ou réponse libre), quiz de fin de 10 questions, scores des jeux remontés automatiquement.
- Clôture : aperçu des mails, certificats de présence au choix, Excel, bilan PDF, kit zip sans aucune adresse email.
- Marque Urbilog, neutre ou personnalisée, appliquée partout.
- Page d'avancement (/bilan/).
- Tests : toute la chaîne de formation, effacement des emails, axe sur 19 pages dans 5 modes. 7 tests sur 7 réussis.

**Décidé**

- Certificat de **présence** uniquement : ni diplôme, ni certification.
- Le support PDF Urbilog n'entre pas dans le kit d'une autre marque.
- Avant la révélation, l'écran de la salle ne montre ni les votes ni la bonne réponse.

**À faire**

- Ouvrir le fichier Excel dans Excel (vérifié seulement par sa structure).
- Test avec un vrai lecteur d'écran (NVDA) et avec de vraies personnes.
- Brancher Supabase et l'envoi des mails, après accord. Remplacer les questions provisoires.

---

## 22/12/2026 (fin de journée) - Acme, simulateur, parcours, typo, diaporama

**Fait**

- Faux site Acme Corp (charte propre), liens d'évitement en trois versions, panneau du lecteur d'écran, simulateur de handicaps.
- Parcours du combattant : tunnel d'achat en cinq étapes (daltonisme, dyslexie, attention et anxiété, tremblements, cécité), bouton « passer » après deux erreurs ou 40 s, Échap coupe les animations, débriefing avec corrections et références.
- Testeur de typographie : police système, Google Fonts ou fichier local ; verdict calculé par comparaison de glyphes en canevas (I/l/1, O/0, rn/m, b/d et p/q miroirs, hauteur d'x) ; comparaison avec des polices de référence.
- Prototype du module diaporama : données séparées du thème, étapes au clic, variantes Antoine et Mathieu, thèmes Urbilog et neutre, notes, vue présentateur synchronisée, vidéo sous-titrée, mode lecture.
- Diaporama : cadre fixe 16:9 (tout est proportionnel à la scène, rien ne se réorganise, rien ne dépasse). En mode préparation, une diapositive qui déborde est signalée pour être scindée. Le plein écran garde le format avec des bandes noires.
- Correctif global : l'attribut hidden l'emporte sur les display des composants.
- Build complet : 29 pages.

**Décidé**

- Le diaporama doit se comporter comme des diapositives (format imposé), pas comme des pages web à faire défiler. Seul le mode lecture se réorganise librement.

**À faire**

- Analyser la structure réelle des diapositives (gabarits récurrents) pour définir les mises en page du module.
- Tests Playwright et axe, déploiement Vercel, mise à jour de CHARTE.md (valeurs #4A5C60, #A8101A, charte Acme).

---

## 22/12/2026 (suite) - Validation et analyse d'Hocus :focus

**Fait**

- Structure et stack validées par l'utilisateur (site « atelier » + Astro), avec une condition forte : accessibilité clavier irréprochable. Ajoutée dans REGLES.md (section 2).
- Le site servira aux deux formateurs, Antoine et Mathieu, qui animent à tour de rôle.
- Analyse complète d'Hocus :focus (dépôt public, licence MIT) : moteur, 8 niveaux, pièges. Fiche de conception de notre jeu : docs/jeux/jeu-focus.md (thèmes proposés, 13 niveaux proposés, mode formateur, corrigés).
- PDF rangés dans `formations/`, `.gitignore` créé. Le dépôt GitHub est **public** : PDF exclus, nom de famille du co-formateur retiré de la doc.
- Dépôt git initialisé, relié à GitHub, premier commit local (pas encore poussé).

**À décider**

- [ ] Thème du jeu de focus (recommandé : le chien qui cherche son os).
- [ ] Liste des niveaux à garder.
- [ ] Héberger ou non un miroir crédité de l'original en secours (permis par la licence MIT).
- [ ] Choix des premières idées à développer dans la boîte à idées.

---

## 22/12/2026 - Cadrage du projet

**Fait**

- Lecture complète des deux supports PDF (UX/UI MAJ 01/2026, 266 pages ; Sensibilisation MAJ 03/2025, 75 pages).
- Relevé de la charte graphique (couleurs, polices) et calcul des contrastes : voir CHARTE.md. Deux couleurs de la charte échouent en texte sur certains fonds (gris ardoise sur lavande, bleu glacier sur blanc) : variantes renforcées prévues.
- Création de la documentation : CLAUDE.md, README.md, docs/JOURNAL.md, docs/REGLES.md, docs/CHARTE.md, docs/ARCHITECTURE.md, docs/FORMATION.md, docs/IDEES.md.
- Carte des travaux pratiques du support, avec un outil prévu pour chacun (FORMATION.md).
- Boîte à idées : 4 idées de l'utilisateur (interactivité live / plugin Slides, jeu de focus, panier pour chien en 3 versions, testeur de typographie) et une trentaine d'idées tirées des supports.

**Décisions proposées (à valider)**

- Forme : site « atelier » avec une page par outil et des URL courtes, pas un Linktree.
- Stack : Astro + TypeScript + CSS natif, tests Playwright + axe, déploiement Vercel.
- Jeu de focus : mécanique inspirée de Hocus Focus mais contenu, niveaux et visuels entièrement originaux.

**À faire**

- [ ] Valider la stack et la forme du site.
- [ ] Déplacer les PDF dans `formations/` et les ignorer dans git.
- [ ] Initialiser le dépôt git, relier https://github.com/antoineboursier/access_formation, premier commit.
- [ ] Initialiser Astro, jetons de la charte, gabarits de base (accueil, page outil, page démo « mauvaise »).
- [ ] Relier le projet à Vercel.
- [ ] Recevoir de l'utilisateur : lien et exemples concrets du jeu de focus, maquettes ou exemples du panier pour chien.
- [ ] Trancher : écriture inclusive au point médian ou formulations neutres (impact lecteur d'écran).
