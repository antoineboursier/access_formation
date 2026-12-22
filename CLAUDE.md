# Access Formation - instructions pour Claude

Site d'outils, de jeux et de démonstrations pour les formations en accessibilité numérique (charte Urbilog).
Dépôt : https://github.com/antoineboursier/access_formation (déploiement prévu sur Vercel).

## Avant tout développement

Lire, dans cet ordre :

1. [docs/REGLES.md](docs/REGLES.md) : règles d'accessibilité, de code et de rédaction. Non négociables.
2. [docs/CHARTE.md](docs/CHARTE.md) : couleurs, typographie, composants.
3. [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) : stack, arborescence, conventions.
4. [docs/FORMATION.md](docs/FORMATION.md) : contenu des formations et carte des travaux pratiques.

## Après chaque session de travail

- Ajouter une entrée datée en haut de [docs/JOURNAL.md](docs/JOURNAL.md) (ce qui a été fait, décidé, reste à faire).
- Toute nouvelle idée évoquée va dans [docs/IDEES.md](docs/IDEES.md).
- Toute nouvelle règle donnée par l'utilisateur va dans [docs/REGLES.md](docs/REGLES.md).

## Rappels absolus

- Jamais de tiret cadratin ni demi-cadratin, nulle part (code, contenus, commits, docs). Tiret simple uniquement.
- L'accessibilité du site lui-même vise au-delà du RGAA AA : c'est un site de formation, il doit être exemplaire.
- Exception : les versions volontairement « mauvaises » des démonstrations, isolées et signalées comme telles.
- Les PDF de formation (dossier `formations/`, ignoré par git) sont la source de contexte. Ils sont « Tous droits réservés » : ne jamais les publier ni les committer.
