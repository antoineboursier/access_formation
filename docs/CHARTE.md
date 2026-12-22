# Charte graphique

Nom de la direction : **« le sol podotactile »**. Refonte du 22/12/2026.

L'idée : reprendre ce qui guide déjà les personnes aveugles dans la rue. Les **plots** préviennent, les **bandes** guident.
Ces deux textures, croisées avec le personnage du logo Urbilog (deux arches et un disque), habillent tout le site.
Une texture porte toujours un sens : elle n'est jamais là pour remplir.

Le code fait foi : [src/styles/global.css](../src/styles/global.css). Démonstration vivante : la page d'accueil.

## 1. Marque (ce qui change d'un organisme à l'autre)

| Jeton | Urbilog | Rôle |
|---|---|---|
| `--petrole` | `#003A46` | Couleur principale, porte du texte blanc (12,4:1) |
| `--terracotta` | `#A8462D` | Travaux pratiques, porte du texte blanc (5,87:1) |
| `--glacier` | `#77AEB9` | Décor, ou texte sur pétrole (5,04:1) |
| `--rouge` | `#D83629` | Disque du logo. Décor uniquement, jamais en texte |

Le **jaune podotactile** `#FFC93C` est commun à toutes les marques : c'est la couleur du guidage. Texte dessus : `#00252D`.

Une marque personnalisée se saisit dans « Animer une formation ». Elle reste sur l'appareil du formateur.
Garde-fou : une couleur trop claire est foncée automatiquement (7:1 pour la principale, 5,5:1 pour les travaux pratiques).
La forme tirée du logo Urbilog disparaît sous toute autre marque.

## 2. Rôles

Dans les pages, on n'utilise que les rôles, jamais une couleur en dur : `--fond`, `--surface`, `--texte`, `--texte-doux`, `--lien`, `--action`, `--action-texte`, `--trait`, `--bordure`, `--rouge-texte`, `--vert-ok`, `--tp-texte`.

| Texte | Fond | Ratio |
|---|---|---|
| `--texte` `#003A46` | lavande `#FAF8FC` | 11,75:1 |
| `--texte-doux` `#4A5C60` | lavande | plus de 6:1 |
| `--rouge-texte` `#A8101A` | lavande | 7,2:1 |
| `--vert-ok` `#146B3A` | blanc | 6,9:1 |

## 3. Textures

| Texture | Classe | Sens |
|---|---|---|
| Bande de guidage | `.guidage` | Sépare l'en-tête, relie les étapes d'un parcours |
| Plots | `.plots`, `.bandeau-tp` | Attention, on s'arrête : exercice, étape |
| Guides | `.guides` | On suit : structure et navigation |
| Trame | `.trame` | Gêne ou alerte : situations de handicap, encadré d'alerte |

- Toujours ton sur ton, et **jamais derrière un texte courant** : la texture s'efface sous le texte ou reste sur le bord.
- Coupées par « Sans textures » et par le contraste renforcé.

## 4. Typographie

**Atkinson Hyperlegible Next** (Braille Institute, licence OFL), hébergée sur le site. Dessinée pour la basse vision, elle réussit tous les critères de notre testeur.

- Texte courant 18 px, interligne 1,6, 70 caractères par ligne au maximum.
- Titres en graisse 800, de 1,125 à 4 rem. Jusqu'à 5,75 rem sur l'accueil.
- Ni italique, ni texte justifié, ni titres en capitales.

## 5. Ambiances (sélecteur « Affichage »)

Claire, nuit, contraste renforcé (clair ou nuit), interligne large, Verdana espacée, animations coupées, sans textures.
Le jeu de focus et le diaporama suivent les mêmes réglages et la même marque.

## 6. Règles de composition

- Pas de grille de cartes identiques : une bande par chapitre, chacune avec sa couleur **et** sa texture.
- Pas de surtitre au-dessus des titres, pas de bordure colorée sur un seul côté, pas d'emoji en guise d'icône.
- Un seul bouton jaune par écran : l'action du moment.
- Focus : contour de 3 px, décalé de 3 px, doublé d'un halo. Il s'inverse sur fond sombre.
- Pictogrammes du jeu : Fluent Emoji (Microsoft, licence MIT), dans `public/focus/`.

## 7. Logo

`public/marque/`. Aucun SVG n'est disponible sur le site d'Urbilog : le nôtre est **redessiné** d'après leur PNG officiel. À remplacer par le fichier d'origine dès qu'il est fourni.

## 8. Acme Corp

La boutique fictive a sa propre charte ([src/components/acme/](../src/components/acme/)), volontairement différente, pour ne pas confondre la démonstration et le site.
