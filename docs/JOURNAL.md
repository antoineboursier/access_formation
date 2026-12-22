# Journal de suivi

Entrées les plus récentes en haut. Format : date, ce qui a été fait, décisions, à faire.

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
