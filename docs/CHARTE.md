# Charte graphique

Inspirée des supports de formation Urbilog (« Concevoir des interfaces web accessibles », MAJ 01/2026, et « Sensibilisation AN 1h30 »).
Relevé effectué sur les PDF le 22/12/2026 (couleurs et polices extraites, contrastes recalculés).

## Couleurs

### Palette de la charte

| Rôle | Nom | Hex | Usage dans les supports |
|---|---|---|---|
| Primaire | Pétrole | `#003A46` | Titres, fonds des pages de section, texte principal |
| Accent | Rouge Urbilog | `#DE171F` | Mots-clés mis en avant, puces, forme ronde du logo |
| Travaux pratiques | Terracotta | `#A8462D` | Fond de toutes les pages « Travaux pratiques », quiz, alertes |
| Texte secondaire | Gris ardoise | `#657A7E` | Sous-titres, texte d'accompagnement |
| Secondaire | Bleu glacier | `#77AEB9` | Filets, sommaire de section sur fond pétrole |
| Fond | Lavande pâle | `#FAF8FC` | Fond de couverture |
| Fond | Crème | `#F8F6F1` | Fond alternatif (support sensibilisation) |
| Fond | Blanc | `#FFFFFF` | Fond des pages de contenu |
| Encadré | Gris clair | `#EEEEEE` | Encadrés de critères RGAA |

### Contrastes vérifiés (WCAG 2.x)

| Texte | Fond | Ratio | Verdict |
|---|---|---|---|
| Pétrole `#003A46` | Blanc | 12,4:1 | OK partout (AAA) |
| Pétrole `#003A46` | Lavande `#FAF8FC` | 11,75:1 | OK partout (AAA) |
| Blanc | Terracotta `#A8462D` | 5,87:1 | OK texte courant (AA) |
| Bleu glacier `#77AEB9` | Pétrole `#003A46` | 5,04:1 | OK texte courant (AA) |
| Rouge `#DE171F` | Blanc | 4,94:1 | OK texte courant (AA), limite |
| Gris ardoise `#657A7E` | Blanc | 4,53:1 | Limite : OK sur blanc pur uniquement |
| Gris ardoise `#657A7E` | Lavande `#FAF8FC` | 4,29:1 | **Échec** : interdit en texte |
| Bleu glacier `#77AEB9` | Blanc | 2,46:1 | **Échec** : décoratif uniquement |
| Rouge `#DE171F` | Pétrole `#003A46` | 2,51:1 | **Échec** : décoratif uniquement |

### Ajustements pour le site (au-delà du minimum)

La règle du formateur dans le support (« ne jamais être sous 4,5 ») s'applique à **tous** les textes, y compris les grands.
Pour garder une marge confortable, le site utilise des variantes renforcées :

| Jeton | Hex | Remplace | Pourquoi |
|---|---|---|---|
| `--color-text-muted` | `#4F6266` (à valider au rendu) | `#657A7E` | Viser au moins 6:1 sur tous les fonds clairs |
| `--color-accent-text` | `#B8121A` (à valider au rendu) | `#DE171F` | Rouge utilisé en texte : viser au moins 6:1 |

Le rouge et le bleu glacier d'origine restent utilisés pour les formes, filets et décors.
Les valeurs exactes seront calculées et consignées ici à l'initialisation du code.

## Typographie

| Usage | Police dans les supports | Choix pour le site |
|---|---|---|
| Titres | Tahoma Bold / Arial Bold | Pile système : `Tahoma, Verdana, "Segoe UI", sans-serif` en gras |
| Texte courant | Arial | `Arial, "Helvetica Neue", Helvetica, sans-serif` |
| Option lisibilité | - | Luciole (police libre conçue pour la basse vision), proposée dans le sélecteur d'affichage |

Pas de police web obligatoire à charger : conforme aux supports et léger (éco-conception, cf. support p.191).

Échelle (en `rem`, jamais en `px` figés pour le texte) :

- Texte courant : 1,125 rem (18 px) minimum, interlignage 1,6
- Petits textes (mentions) : 0,875 rem minimum (jamais sous 14 px, plus strict que le support qui tolère 12 px)
- Titres : de 1,5 rem (H3) à 2,75 rem (H1)
- Largeur de paragraphe : 70 caractères maximum (`max-width: 70ch`)
- Pas d'italique en paragraphe, pas de texte justifié, pas de titres en capitales dans le HTML (capitales via CSS si besoin visuel, avec accents)

## Formes et repères visuels

- Forme signature : demi-cercle/arche pétrole avec disque rouge (couverture). À utiliser en décor de la page d'accueil, en SVG `aria-hidden`.
- Pages de section : fond pétrole plein, titre blanc en capitales, sommaire en bleu glacier, point rouge sous l'élément actif.
- Pages TP : fond terracotta, titre blanc gras, encadré pointillé blanc pour les consignes clavier, touches clavier en « pastilles » sombres (`<kbd>`).
- Encadrés de critère RGAA : fond gris clair, coins arrondis, texte pétrole.

## Composants récurrents (à créer dans le site)

| Composant | Inspiration support | Notes |
|---|---|---|
| Carte d'outil | - | Titre, durée, objectif, critères RGAA liés, lien court |
| Bandeau TP | Pages terracotta | En-tête des pages d'exercice |
| Encadré consigne clavier | p.64 | `<kbd>` stylés, bordure pointillée |
| Encadré critère RGAA | p.58, p.93 | Numéro et intitulé officiel du critère |
| Bascule avant/après | p.140 « Mauvais exemple / Bon exemple » | Bouton à état (`aria-pressed`), annonce du changement |
| Sélecteur d'affichage (style switcher) | p.142 | Contraste renforcé, interlignage, police Luciole, arrêt des animations |
| Focus | p.95 à 97 | Outline épais 3 px, décalé, contraste au moins 4,5:1 sur tous les fonds |

## Focus visible

- `outline: 3px solid` + `outline-offset: 3px`, couleur adaptée au fond : pétrole sur fond clair, blanc sur pétrole et terracotta.
- Doublé d'un halo (`box-shadow`) de la couleur inverse pour rester visible sur tous les fonds.
- Jamais `outline: none` sans remplacement équivalent.
