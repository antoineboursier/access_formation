# Règles du projet

Règles à appliquer à chaque développement. Toute nouvelle règle donnée par l'utilisateur est ajoutée ici, datée.

## 1. Règles de rédaction (absolues)

- **Jamais de tiret cadratin ni demi-cadratin**, nulle part : contenus, titres, libellés, code, commentaires, commits, docs. Tiret simple `-`, ou virgule, deux-points, parenthèses, point.
- Français correct avec tous les accents, y compris sur les capitales (« É », « À »), cf. support p.192.
- Écriture inclusive au point médian, comme dans les supports (participant·es, utilisateur·rices). Elle est contestée pour la lecture vocale : à rediscuter avec l'utilisateur.
- Phrases courtes, une idée par phrase, inspiré du FALC (p.194). Pas de métaphores dans les consignes.
- Liens et boutons explicites hors contexte : jamais « Cliquez ici », « En savoir plus » seul, « OK » (p.78, p.223).
- Fin de formation : on délivre un **certificat de présence**, jamais un diplôme ni une certification. Ne jamais écrire « certifié », « diplômé », « réussite » ou « validation » à son sujet.
- Floquage : un document ou un mail produit pour un organisme ne mentionne jamais un autre organisme. Aucun nom d'organisme client dans le dépôt tant qu'il est public.

## 2. Priorité absolue : le clavier

Règle donnée par l'utilisateur (22/12/2026) : le site doit être **parfaitement utilisable au clavier**, parce que c'est le but même des exercices. Quand on demande aux participant·es de tester le focus, tout ce qui entoure l'exercice doit être irréprochable.

- Chaque élément interactif est atteignable avec `Tab`, dans un ordre logique, et activable avec `Entrée` ou `Espace`.
- Focus toujours visible et très contrasté, jamais masqué par un élément fixe.
- Aucun piège clavier, hors des pièges volontaires des exercices, qui sont annoncés et dont on peut toujours sortir.
- Les composants complexes suivent les modèles d'interaction de l'APG du W3C (flèches dans les onglets et menus, `Échap` pour fermer).
- Tester chaque page au clavier seul avant de la livrer.

## 2 bis. Niveau d'accessibilité visé

Le site est un **support de formation à l'accessibilité** : il doit être exemplaire.

- Socle : RGAA 4.1 niveau AA, 100 % des critères applicables.
- Au-delà du socle, par défaut :
  - Contraste texte au moins 4,5:1 **même pour les grands textes** (règle du formateur, p.204), viser 7:1 pour le texte courant.
  - Éléments d'interface et focus : au moins 3:1, viser 4,5:1.
  - Cibles tactiles d'au moins 44 x 44 px (p.119), espacées.
  - Texte jamais sous 14 px, courant à 18 px, interlignage 1,5 minimum, 70 caractères par ligne maximum.
  - Pas de texte justifié, pas d'italique en paragraphe, pas de capitales dans le HTML.
  - Toute animation : respect de `prefers-reduced-motion` + bouton pause si elle dure plus de 5 s ou boucle.
  - Aucun flash.
  - Tout fonctionne au clavier, sans piège, avec un ordre de tabulation logique.
  - Le site reste utilisable à 400 % de zoom et en largeur 320 px, en mode contraste forcé de Windows et en mode sombre.
  - Langue déclarée (`lang="fr"`) et changements de langue signalés.
  - Titre de page unique et pertinent sur chaque page.

## 3. Règles HTML / code

- **HTML sémantique d'abord** : `<button>` pour une action, `<a href>` pour une navigation, `<nav>`, `<main>`, `<header>`, `<footer>`, titres Hn hiérarchiques sans saut.
- ARIA uniquement si aucun élément natif ne convient. Première règle d'ARIA : ne pas utiliser ARIA.
- Chaque page : lien d'évitement « Aller au contenu » en premier élément focalisable, au moins deux moyens de navigation (menu + plan du site ou recherche), titre de page, landmarks.
- Images : `alt` toujours présent ; vide pour les images décoratives ; pertinent pour les images informatives ; description longue à proximité pour les images complexes.
- SVG décoratifs : `aria-hidden="true"` et `focusable="false"`.
- Icône seule interdite sans nom accessible ; de préférence texte visible à côté (p.196).
- Liens externes et nouvel onglet signalés (picto + texte caché accessible). Téléchargements : nom, format et poids (p.86).
- Formulaires : `<label>` visible et associé, placeholder jamais utilisé comme label, champs obligatoires signalés en début de formulaire, erreurs explicites en texte et reliées au champ (`aria-describedby`), messages persistants (p.218 à 227).
- Changements dynamiques annoncés (région `aria-live` polie), sans voler le focus.
- Focus : jamais supprimé, design renforcé (voir CHARTE.md).
- Le code produit doit rester **lisible dans les outils de développement** : les participant·es inspecteront nos démos. Classes CSS lisibles, pas de soupe de classes utilitaires.
- JavaScript : amélioration progressive. Le contenu informatif doit exister sans JS. Les jeux peuvent exiger JS, avec un message clair sinon.

## 4. Démonstrations « mauvaises » (versions volontairement inaccessibles)

- Elles sont isolées dans leur propre page ou dans une zone clairement délimitée.
- Elles sont annoncées **avant** d'y entrer, en texte (« Version volontairement inaccessible, pour l'exercice »).
- Une sortie accessible est toujours disponible (lien d'évitement vers la version corrigée ou vers la suite), pour ne jamais piéger une personne qui utilise réellement une technologie d'assistance.
- Aucun contenu dangereux, même en version « mauvaise » : pas de flash, pas de son automatique fort.
- Chaque défaut est listé dans un corrigé, avec le critère RGAA concerné.

## 5. Vérifications avant de livrer une page

1. Tests automatiques : axe-core (via Playwright) sans erreur.
2. Parcours complet au clavier seul (Tab, Shift+Tab, Entrée, Espace, Échap, flèches).
3. Zoom 200 % et 400 %, largeur 320 px.
4. Lecteur d'écran : NVDA + Firefox au minimum ; VoiceOver iOS pour les pages mobiles.
5. Mode contraste forcé Windows.
6. `prefers-reduced-motion` actif.
7. Validation HTML W3C.
8. Contrastes recalculés si une couleur a changé, et consignés dans CHARTE.md.

## 6. Contenus tiers et droits

- Les supports PDF sont « Tous droits réservés » : jamais publiés, jamais committés. Ils servent de contexte uniquement.
- Pas de captures de sites tiers dans les démos : on recrée nos propres exemples.
- Pas de copie de jeux ou d'outils existants : on peut reprendre une **mécanique**, avec nos propres contenus, niveaux et visuels.
- Polices et images : licence libre vérifiée et consignée.

## 7. Sessions, données et documents

- Le document de fin s'appelle « certificat de présence ». Jamais diplôme, certification, réussite ou validation.
- L'email est facultatif, sert uniquement à l'envoi des résultats, et disparaît au bout d'un mois. Il ne figure jamais dans le kit.
- L'écran de la salle n'affiche que les prénoms.
- Aucun nom d'organisme client dans le dépôt. Chaque marque ne voit que la sienne, à l'écran comme dans les documents.
- Dans les pages, uniquement les jetons de rôle de `global.css`, jamais une couleur en dur.
- `npm test` doit passer avant chaque publication.

## 8. Suivi

- Chaque session de travail est consignée dans JOURNAL.md.
- Chaque idée nouvelle va dans IDEES.md.
- Chaque décision technique structurante va dans ARCHITECTURE.md (section « Décisions »).
