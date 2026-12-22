# Jeu de focus clavier

Fiche de conception. Statut : **réalisé, 12 niveaux** (22/12/2026). La suite de cette fiche garde l'analyse et la proposition de départ (13 niveaux).

Changements après essai par l'utilisateur : niveau des `tabindex` positifs supprimé (redondant), chronomètre général cumulé, thé du niveau 5 qui renvoie au départ, erreur presque invisible au niveau 8, faux liens dans la mise à jour (niveau 10), menu burger de dix entrées au siège social (niveau 11), cent cases au niveau 12 avec un raccourci réservé aux lecteurs d'écran (option de la page d'accueil du jeu).

## Pourquoi

Le support (p.128) envoie les participant·es sur Hocus :focus (https://focus.hteumeuleu.com/), un des exercices préférés des formateurs. On ne sait pas qui l'entretient ni combien de temps il restera en ligne. Il nous faut une version à nous, toujours disponible, sur le même principe mais avec nos propres contenus.

## Analyse de Hocus :focus (référence)

Source : dépôt public https://github.com/hteumeuleu/hocus-focus, **licence MIT**, dernière mise à jour octobre 2024. Site statique (Jekyll), 8 niveaux + page de fin.

### Mécanique de base

- Une grille de 14 tuiles (des `<button>`), plus une case « tableau des scores » (niveau + chrono).
- La tuile **Départ** a le focus au chargement (`autofocus`). Une seule tuile est l'**Arrivée** (badge « Finish »).
- On se déplace uniquement au clavier : `Tab` (suivant), `Shift + Tab` (précédent), `Entrée` ou `Espace` (valider).
- **La souris est neutralisée** (`pointer-events: none` et `mousedown` bloqué) : impossible de tricher en cliquant.
- Valider la bonne tuile envoie au niveau suivant. Valider une mauvaise tuile la fait trembler (erreur), sans pénalité de temps.
- Un **chrono** démarre au premier `Tab` et s'arrête à la validation. Les temps sont cumulés sur tous les niveaux (`sessionStorage`). Score total affiché à la fin, à partager.
- Une phrase d'histoire en haut de chaque niveau annonce le piège du niveau.
- Sur écran tactile, les instructions deviennent des boutons qui simulent Tab, Shift+Tab et Entrée.
- Petit anti-triche : `outline: none !important` pour empêcher les styles de focus personnalisés de l'utilisateur.

### Les 8 niveaux et la notion enseignée

| Niveau | Piège | Notion d'accessibilité | Technique |
|---|---|---|---|
| 1 | Aucun : focus bien visible | Découvrir la navigation au clavier | Classe `has-focus-styles` |
| 2 | **Focus supprimé**. Un flash des bordures au départ montre la grille, puis plus rien | Critère 10.7 : sans focus visible, on est perdu | Pas de style `:focus` |
| 3 | Focus toujours invisible, arrivée plus loin | Il faut compter ses tabulations à l'aveugle | Pas de style `:focus` |
| 4 | Focus invisible + tuiles **sautées** par la tabulation | `tabindex="-1"` retire un élément du parcours clavier | 2 tuiles en `tabindex="-1"` |
| 5 | Idem, l'arrivée est la dernière tuile, un leurre juste avant | Même notion, plus difficile | 3 tuiles en `tabindex="-1"` |
| 6 | Focus visible, mais **ordre visuel mélangé** | Critère 12.8 : l'ordre visuel (CSS `order`) diffère de l'ordre du code | `order` CSS sur chaque tuile |
| 7 | Focus visible, **piège** : la tuile après le trou renvoie le focus en arrière | Piège clavier : il faut faire le tour par `Shift + Tab` | Script qui renvoie le focus |
| 8 | Aucun : tour d'honneur | Fin du jeu | - |

Page de fin : score cumulé, message « Ne soyez pas un monstre, rendez vos sites accessibles au clavier », liens de ressources.

## Notre version

### Principe

Même mécanique (grille, départ, arrivée, clavier seul, chrono, pièges progressifs), mais :

- **Thème, histoire, icônes, textes, niveaux et code entièrement à nous.** On ne copie que les règles du jeu.
- En **français**.
- Des niveaux supplémentaires calés sur le chapitre « Structurer l'information » de la formation.
- Le jeu devient un récapitulatif du chapitre : chaque niveau renvoie à la page du support et au critère RGAA.

### Propositions de thème

| Thème | Idée | Équivalent des « champignons » (`tabindex="-1"`) |
|---|---|---|
| **Le chien qui cherche son os** (recommandé) | Rex doit retrouver son os dans le jardin. Fait le lien avec la carte « panier pour chien » | Chocolat (toxique pour les chiens) |
| Le colis à livrer | Un livreur traverse la ville jusqu'à la bonne porte | Rues barrées |
| L'expédition spatiale | Une fusée doit atteindre la bonne planète | Trous noirs |

Icônes : SVG faits maison (pas d'emoji, dont le rendu change selon le système et qui sont mal vocalisés), chacun avec un nom accessible en français.

### Niveaux proposés

Les 8 premiers reprennent la progression éprouvée. Les suivants ajoutent des notions de la formation.

| N° | Piège | Notion | Lien support |
|---|---|---|---|
| 1 | Aucun | Découvrir Tab, Shift+Tab, Entrée | p.102 |
| 2 | Focus supprimé (flash de la grille au départ) | Focus visible obligatoire | p.95 à 99, critère 10.7 |
| 3 | Focus invisible, arrivée éloignée | Se repérer sans focus | p.98 |
| 4 | Focus invisible + tuiles sautées | `tabindex="-1"` | p.102 |
| 5 | Idem, plus difficile | `tabindex="-1"` | p.102 |
| 6 | Ordre visuel mélangé | Ordre de tabulation cohérent | p.102, critère 12.8 |
| 7 | Piège clavier, faire le tour en arrière | Piège clavier | p.102, p.127 |
| 8 *(nouveau)* | **Focus peu contrasté** : visible mais à 1,3:1 | Contraste du focus au moins 3:1 | p.95 |
| 9 *(nouveau)* | **Focus masqué** par un bandeau fixe qui recouvre une rangée | Focus caché sous un élément `position: fixed` | p.126 |
| 10 *(nouveau)* | **`tabindex` positifs** : quelques tuiles passent avant toutes les autres | Ne jamais utiliser `tabindex` > 0 | p.102 |
| 11 *(nouveau)* | **Modale** : une fenêtre s'ouvre et capture le focus, il faut la fermer avec `Échap` | Gestion du focus dans une modale, cf. cookies | p.106 |
| 12 *(nouveau)* | **Grande grille de 60 tuiles** avec un lien d'évitement caché qui apparaît au 1er Tab | Liens d'évitement | p.60 à 62, critère 12.7 |
| 13 | Aucun : tour d'honneur | Fin | - |

La liste est ouverte : on choisit ensemble combien de niveaux garder (une partie doit rester courte en formation, 5 à 10 minutes).

### Ce qu'on ajoute pour la formation

- **Corrigé par niveau** (affiché à la fin du niveau ou en fin de partie) : ce qui était cassé, le code fautif, la correction, le critère RGAA.
- **Mode formateur** : choisir un niveau directement, afficher le focus de force pour la démonstration au vidéoprojecteur, réinitialiser.
- **Chrono facultatif** : on peut le masquer (le stress du chrono gêne certaines personnes).
- **Choix des niveaux** pour une session courte (sensibilisation 1 h 30) ou complète (formation 1,5 jour).
- Plus tard, avec l'idée 1 (interactivité en direct) : classement des temps de la salle.

### Accessibilité du jeu lui-même

Le jeu casse volontairement le focus **dans la grille**, mais tout le reste doit être exemplaire :

- L'histoire et le piège du niveau sont donnés en texte avant de jouer, et lus par les lecteurs d'écran.
- Chaque tuile a un nom accessible en français (« Os, arrivée », « Chocolat »).
- Les erreurs sont annoncées (région `aria-live`), pas seulement montrées par une animation.
- Animations (tremblement, flash de départ) désactivées si `prefers-reduced-motion`. Le « flash » du niveau 2 n'est pas un flash au sens épilepsie : c'est une seule illumination douce de moins d'une seconde.
- Sortie toujours possible : un lien « Quitter le jeu » hors de la grille, avec un focus bien visible.
- Instructions clavier en `<kbd>`, adaptées à Safari (`Option + Tab`) comme dans l'original.
- Boutons tactiles pour simuler le clavier sur mobile.
- Le blocage de la souris est expliqué à l'écran (« La souris est désactivée : utilisez le clavier »).

### Option de secours en plus (à décider)

La licence MIT autorise à héberger une **copie à l'identique** d'Hocus :focus, à condition de garder la mention de copyright et la licence. On pourrait donc garder, en plus de notre jeu, un miroir de l'original (par exemple `/secours/hocus-focus`), crédité à son auteur, à n'utiliser que si le site original disparaît.
