# Architecture

> Statut : **validé par l'utilisateur** (22/12/2026). Condition posée : accessibilité au clavier irréprochable, c'est le cœur des exercices.

## Forme du site : un « atelier », pas un Linktree

Un Linktree serait une liste de liens sortants. Le besoin est différent : des outils **hébergés chez nous**, stables, qu'on enrichit au fil des formations.

Proposition :

- **Accueil** : présentation courte et accès par thème, dans l'ordre du plan de formation (Introduction, Structurer l'information, Présenter l'information, Quiz).
- **Une page par outil**, avec une URL courte facile à taper ou à scanner en salle (`/focus`, `/typo`, `/simulateur`).
- Chaque page d'outil suit le même gabarit : bandeau TP, objectif, durée, consigne, l'outil lui-même, corrigé dépliable, critères RGAA liés, renvoi à la page du support.
- **Page formateur** : déroulé complet avec liens, QR codes et corrigés.
- Plan du site + recherche simple : deux moyens de navigation (critère 12.1).

## Stack proposée : Astro

| Besoin | Réponse d'Astro |
|---|---|
| Accessibilité maximale | Génère du HTML statique pur, sémantique, sans JavaScript par défaut |
| Jeux interactifs | « Îlots » : on n'ajoute du JS que sur les composants qui en ont besoin |
| Ajouter facilement un outil | Collections de contenu en Markdown/MDX : un fichier = une fiche |
| Code lisible par les participant·es | HTML et CSS de sortie propres, inspectables dans les outils de dev |
| Vercel | Déploiement natif, aperçu automatique par branche |
| Évolution vers l'interactivité live (idée 1) | Possible d'ajouter des routes serveur plus tard sans changer de framework |

Détails :

- **Langage** : TypeScript.
- **CSS** : CSS natif avec propriétés personnalisées (jetons de la charte), pas de framework utilitaire, pour garder un code de démonstration lisible.
- **Interactivité** : TypeScript natif ou Web Components dans les îlots. Pas de React tant qu'aucun besoin ne l'impose.
- **Tests** : Playwright + axe-core sur toutes les pages, validation HTML, lancés en CI (GitHub Actions) avant chaque déploiement.
- **Hébergement** : Vercel, branche `main` en production.

Alternatives écartées :

- HTML/CSS/JS sans outil : simple, mais duplication des gabarits dès 10 pages.
- Next.js : plus lourd, envoie du JavaScript partout, inutile pour un site majoritairement statique.

## Arborescence

```
src/
├─ pages/          une page par outil, plus session, rejoindre, ecran, bilan
├─ layouts/        Base (site), Outil (exercice), Jeu (jeu de focus)
├─ components/     Logo, Amorce (préférences avant rendu), ListeOutils, BandeauSession...
├─ data/           contenus : outils, niveaux, quiz, diaporamas, déroulé, avancement
├─ session/        moteur de la formation en direct (voir ci-dessous)
├─ scripts/        logique de chaque page
└─ styles/         global (jetons), session, diaporama, simulations
tests/             toute la chaîne de formation, et axe sur chaque page
docs/              documentation du projet
formations/        PDF sources, ignorés par git (droits réservés)
```

## Le moteur de session (`src/session/`)

| Fichier | Rôle |
|---|---|
| `magasin.ts` | Lire, écrire, écouter la session. **Le seul fichier à remplacer pour passer à Supabase** |
| `types.ts` | Forme des données |
| `marque.ts` | Marques, contrôle du contraste |
| `bilan.ts` | Lecture des résultats, source unique pour l'écran, les mails, l'Excel et les PDF |
| `fictifs.ts` | Personnes fictives et session de démonstration |
| `suivi.ts` | Remonte les scores des jeux dans la session |
| `courriel.ts`, `xlsx.ts`, `documents.ts` | Mails, Excel, PDF balisés, kit zip |

Aujourd'hui, la session vit dans le `localStorage` : les onglets d'un même navigateur se synchronisent entre eux. L'identité d'une personne est dans le `sessionStorage` : un onglet = une personne.

## Commandes

`npm run dev`, `npm run build`, `npm run check` (types), `npm test` (après un build, avec Chrome installé), `npm run pdf` (support en PDF).

## Décisions

| Date | Décision | Statut |
|---|---|---|
| 22/12/2026 | Site « atelier » avec une page par outil et URL courtes | Validé |
| 22/12/2026 | Astro + TypeScript + CSS natif, déployé sur Vercel | Validé |
| 22/12/2026 | PDF de formation déplacés dans `formations/` et ignorés par git (le dépôt GitHub est public) | Validé, fait |
| 22/12/2026 | Toute la chaîne de formation en version locale d'abord, derrière un magasin remplaçable | Fait |
| 22/12/2026 | Documents fabriqués dans le navigateur (pdfkit, fflate), sans serveur | Fait |
