# Boîte à idées

Toutes les idées, même lointaines. Statuts : `idée` (à creuser), `retenue` (à planifier), `en cours`, `faite`, `abandonnée`.
Référence « p.X » = page du support « Concevoir des interfaces web accessibles » (MAJ 01/2026), sauf mention « Sensib. ».

---

## Idées de l'utilisateur

### 1. Interactivité en direct avec les participant·es (plugin Google Slides ou plateforme) - `faite en version locale`

Pouvoir faire jouer les participant·es en direct pendant la formation : votes, quiz, réponses libres, résultats affichés au formateur.

Deux pistes, à trancher plus tard :

- **Plugin Google Slides** : le support reste le point central, les interactions s'y greffent (module complémentaire Apps Script).
- **Directement sur la plateforme** : une « salle » ouverte par le formateur (code ou QR code affiché à l'écran), les participant·es rejoignent depuis leur téléphone. Temps réel possible via Supabase Realtime ou équivalent. Avantage : on maîtrise totalement l'accessibilité de l'interface de vote, ce qui n'est pas garanti dans Slides.

Premier usage évident : le quiz préparatoire (p.28 à 40) et le quiz de fin de session (p.255).

**Mise à jour du 22/12/2026 : idée précisée et retenue.** Sessions en direct type Kahoot avec Supabase : inscription des participant·es, lancement des jeux par le formateur chez tout le monde, quiz en direct, traçabilité des résultats, quiz de fin intégré (remplace Microsoft Forms), envoi automatique des résultats à la clôture, effacement des e-mails au bout d'un mois. Fiche complète : [sessions-live.md](sessions-live.md).

### 2. Jeu de focus clavier (inspiré du principe de Hocus Focus) - `retenue`, analyse faite

Fiche complète : [jeux/jeu-focus.md](jeux/jeu-focus.md) (analyse des 8 niveaux de l'original, thèmes proposés, 12 niveaux réalisés).

Aujourd'hui le support envoie vers https://focus.hteumeuleu.com/ (p.128). Besoin : une version hébergée chez nous, toujours disponible, avec nos visuels.

Point d'attention : on ne recopie pas le jeu existant (niveaux, textes, visuels). On crée **notre propre jeu sur la même mécanique** (trouver/suivre le focus clavier dans des interfaces piégées), avec nos niveaux calqués sur le contenu de la formation : focus supprimé, focus peu contrasté, ordre de tabulation incohérent, piège clavier, lien d'évitement caché, modale cookies, etc. Ça devient en plus un récapitulatif du chapitre « Structurer l'information ».

### 3. Carte produit e-commerce « panier pour chien » en 3 versions - `retenue`

Remplace avantageusement Luigi's Pizzeria (p.129), jugé peu adapté.

1. **Version inaccessible** : divs cliquables, pas de focus, images sans alt, contrastes faibles, prix barré porté par la couleur seule, bouton icône sans nom, etc.
2. **Version conforme RGAA mais inconfortable** : techniquement conforme, mais verbeuse, ordre de lecture pénible, libellés génériques contextualisés en texte caché, aucune attention au confort.
3. **Version pleinement accessible et confortable** : au-delà du RGAA, audiodescription, vocalisation pensée (« focus fluid », p.112-113), parcours agréable au lecteur d'écran.

Exemples concrets à fournir par l'utilisateur.

### 4. Testeur de typographie « La bonne font » - `retenue`

Source : p.207 à 211 (formation UX/UI). La fiche p.207 compare Arial, Comic Sans MS, Gill Sans, Helvetica, Raleway, Roboto, Times, Verdana sur des groupes de caractères à risque : `1IlijJ`, `rn m`, `MW`, `dpbq`, `B8`, `CO0o`, `ea`.

But : **pas un tableau figé, mais un outil où l'on teste n'importe quelle police** et où on la compare à d'autres.

Sources de polices :

- Police installée sur le poste (saisie du nom, ou API Local Font Access sur Chrome/Edge).
- Fichier glissé-déposé (`.ttf`, `.otf`, `.woff`, `.woff2`), chargé via `FontFace`, rien n'est envoyé au serveur.
- Recherche Google Fonts (catalogue chargé à la demande).
- Polices de référence préchargées : celles de la fiche + Luciole et OpenDyslexic (p.212-213).

Ce que l'outil affiche :

- Les groupes de caractères de la fiche, police par police, côte à côte.
- Les autres critères des fiches : lettres miroirs `dbqp` (p.208), hauteurs majuscules/ascendantes `hL` et espaces `OUI` (p.209), épaisseurs (p.210), rondeurs/orientation (p.211).
- Un texte libre saisi par l'utilisateur, plus un paragraphe de test.

**Verdict automatique « passe / passe pas »** (faisable, à calibrer) :

- Chaque caractère est dessiné dans un `<canvas>`, puis on calcule la ressemblance entre les silhouettes (recouvrement des pixels, type indice de Jaccard, après normalisation).
- Paires confusables : `1/l/I/i/j/J`, `rn/m`, `B/8`, `O/0/o/C`, `e/a`, `M/W` (retournement vertical). Ressemblance au-dessus d'un seuil = ❌.
- Lettres miroirs : on retourne `b` horizontalement et on le compare à `d`, idem `p`/`q` ; `b` retourné verticalement contre `p`. Trop identiques = ❌ (p.208).
- Métriques lues dans le fichier de police (bibliothèque type opentype.js quand le fichier est disponible) : hauteur d'x, écart entre hauteur des capitales et des ascendantes (`hL`), contraste de graisse.
- Calibrage : les seuils sont réglés pour retrouver les verdicts de la fiche p.207 sur les 8 polices de référence, puis exposés à l'écran (« pourquoi ce verdict ») pour rester pédagogiques.
- Rappel affiché en permanence : aucune police ne convient à toutes les formes de dyslexie (p.212). Le verdict est une aide, pas une certification.

Accessibilité de l'outil lui-même : chaque verdict est donné en texte (pas seulement ✅/❌ en couleur), le tableau de comparaison est un vrai `<table>` avec en-têtes, et chaque échantillon a un nom accessible (« Police Raleway, caractères B et 8 : trop proches »).

---

## Idées issues de la lecture des supports

Classées selon le plan de la formation. Chaque idée vise une page TP (terracotta) ou une notion qu'on explique aujourd'hui sans la faire manipuler.

### Introduction

| Idée | Lien support | Description |
|---|---|---|
| Quiz préparatoire interactif | p.28 à 40 | Les 6 questions du quiz, vote à main levée remplacé par un vote en ligne (cf. idée 1), révélation de la réponse « C'est mieux comme ça » |
| Cartes proto-personas | p.48, p.51 | Benoît (aveugle), Marie (dyslexique), Isabelle (trouble autistique) + autres à créer. Tirage aléatoire pour les revues de maquette |
| Atelier des chapeaux de Bono | p.49-50 | Distribution aléatoire des 7 chapeaux (dont le chapeau « Inclusion ») aux participant·es, avec rappel du rôle de chacun |
| Visualisation des chiffres | p.15 à 17, Sensib. p.30 à 32 | Les licornes/chevaux du support animés : « 1 personne sur 5 », « 80 % des handicaps sont invisibles » (avec bouton pause) |
| « Tu as le droit / Tu n'as pas le droit » | Sensib. p.10 et p.16 | Même liste, bascule interactive entre web accessible et inaccessible |

### Structurer l'information

| Idée | Lien support | Description |
|---|---|---|
| Démo liens d'évitement | p.60 à 66 | Page locale avec liens d'évitement masqués (apparaissent à la 1re tabulation), personnalisés au contexte. Stable, contrairement à paris.fr / sncf.com / fnac.com qui changent |
| Explorateur de titres | p.70 à 76 | Page avec une hiérarchie Hn cassée, bouton « Afficher la structure » (plan des titres comme HeadingsMap), exercice : remettre les titres dans l'ordre |
| « Lire la suite » hors contexte | p.78 à 83 | Liste de tous les liens d'une page lue hors contexte (comme la liste de liens d'un lecteur d'écran) : 8 fois « En savoir plus ». Puis version corrigée |
| Modale cookies et ordre de tabulation | p.106 | Démo de bannière cookies qui piège ou casse l'ordre de tabulation, et la bonne version |
| Pièges clavier | p.102, p.127 | Carrousel infini, scroll infini, carte plein écran : essayer d'en sortir au clavier |
| Exercice « focus fluid » | p.112-113 | Même composant vocalisé de façon « utilisable » puis « agréable » |

### Présenter l'information

| Idée | Lien support | Description |
|---|---|---|
| Simulateur de contraste « plein soleil » | p.91, p.131 à 137 | Calcul de contraste + simulation de contexte dégradé (soleil, écran bas de gamme, mode sombre forcé) |
| Simulateur de daltonisme | p.47-48, p.171 | Filtres protanope, deutéranope, tritanope, niveaux de gris appliqués sur n'importe quelle démo du site |
| « Qu'est-ce qui cloche ? » couleur seule | p.168, p.175 à 180 | Exemples interactifs où l'info n'est portée que par la couleur, avec filtre daltonisme pour révéler le problème |
| Graphique accessible | p.169 à 173 | Même graphique : couleurs seules, puis textures, légende lettrée, tableau de données alternatif |
| « Devine l'image » (rejetée le 22/12) | p.152 à 155 | On n'entend que l'alternative vocalisée (synthèse vocale du navigateur) et on devine l'image, puis révélation. Exemples recréés par nous (pas de captures de sites tiers) |
| « Que mettre en alt ? » | p.160-161 | Une image, un contexte : chacun propose son alt, comparaison avec la bonne réponse et explication décorative / informative |
| Quiz pictos sans libellé | p.198 à 203 | Barre d'icônes sans texte : que signifie chaque picto ? Vote, puis révélation |
| Bac à sable lisibilité (rejetée : le testeur de typo suffit) | p.187 à 193 | Curseurs et bascules : justifié, italique, capitales, interlignage, largeur de ligne (75 car.), graisses, Luciole / OpenDyslexic |
| Simulateur de lecture « dys » | p.189 | Texte dont les lettres se mélangent légèrement, pour faire ressentir l'effort (avec avertissement et pause) |
| Atelier FALC | p.194-195 | Texte « à la Adobe » à réécrire en FALC, comparaison avec une proposition et la grille d'évaluation |
| Formulaire à réparer (rejetée : difficile sans NVDA ; repris en partie dans le parcours du combattant) | p.218 à 232 | Formulaire cassé (placeholder comme label, obligatoires en fin, erreurs en couleur seule) à tester au clavier, puis version corrigée |
| Tableaux simple / complexe | p.234 à 239 | Exploration d'un tableau avec ses en-têtes vocalisés, avec et sans `caption` / `th` |
| Contrôle des animations | p.247-251 | Carrousel auto sans pause vs avec pause, respect de `prefers-reduced-motion` |
| Jeu « attrape la cible » | p.119 à 122 | Cliquer des boutons de 24 px puis 44 px, avec tremblement simulé du pointeur (motricité fine, loi de Fitts). Score comparé |
| Geste complexe vs geste simple | p.116-117 | Carrousel au swipe uniquement, puis avec boutons précédent/suivant |
| Sélecteur d'affichage (style switcher) | p.142 | Le composant du support, présent sur tout le site : contraste renforcé, interlignage, Luciole, arrêt des animations |

### Outils transverses

| Idée | Description |
|---|---|
| Mode « sans souris » | Une bascule qui masque et désactive le pointeur pour forcer la navigation clavier pendant un exercice |
| Panneau « ce que dit le lecteur d'écran » | Sous-titrage en direct, à l'écran, de ce qu'annoncerait un lecteur d'écran sur l'élément focalisé. Utile en salle sans NVDA installé, et lisible au vidéoprojecteur |
| Liens courts et QR codes | Chaque outil a une URL courte (`/focus`, `/panier`, `/typo`) et un QR code à coller dans le support |
| Page formateur | Déroulé de la formation avec, pour chaque TP, le lien, la durée, la consigne et le corrigé |
| Quiz de fin de session | p.255 : 20-25 min, score, corrigé détaillé, export des résultats pour le formateur |
| Kit d'annotation Figma | p.109-111, p.254 : composants d'annotation accessibilité à télécharger pour l'exercice d'annotation |
| Fiche « boîte à outils d'audit » | p.259 : liste des extensions avec liens et profil (dev, PO, design, contrib) |

---

## Chantiers à étudier

### 5. Digitaliser la formation elle-même - `audit à faire`

Demande de l'utilisateur (22/12/2026), évoquée aussi avec Mathieu : transformer les supports en site, plus facile à mettre à jour, et relié directement aux outils.

Contrainte forte : **garder le rythme de la formation**. À chaque appui sur une flèche, un nouvel élément apparaît, et le formateur parle au fil de ces apparitions. Ce rythme n'est pas visible dans les PDF.

Pistes à auditer :

- L'API Google Slides donne le contenu et la mise en page, mais **pas les animations** ni l'ordre d'apparition.
- Un **export .pptx** depuis Google Slides contient la chronologie des animations (balise `p:timing` du XML) : un script peut en déduire les « étapes » de chaque diapositive.
- Côté site, une diapositive = une page avec des étapes : la flèche droite révèle l'élément suivant (comme reveal.js « fragments »), avec un mode présentateur (notes, minuteur) et un mode lecture pour les participant·es.
- Accessibilité : chaque étape annoncée, navigation au clavier, contenu complet disponible d'un coup en mode lecture, respect de `prefers-reduced-motion`.
- Bénéfices : mises à jour en Markdown, liens directs vers les outils, versions sensibilisation et UX/UI générées à partir des mêmes contenus.

Livrable attendu : un audit (ce qui se digitalise facilement, ce qui coûte cher, outils possibles, estimation).

Compléments de l'utilisateur pour cet audit :

- **Thème graphique interchangeable** : séparer complètement le contenu du design, pour pouvoir changer de charte selon le contexte de diffusion. Les jetons de couleur et de typographie sont déjà isolés dans `src/styles/global.css` : c'est la base d'un système de thèmes.
- **Variantes par formateur** : chaque formateur (Antoine, Mathieu) a sa version de certaines diapositives (éléments ajoutés, cachés ou affichés), comme dans Google Slides, sans dupliquer toute la formation.
- **Développement à plusieurs** : Mathieu doit pouvoir contribuer sur le dépôt GitHub (l'inviter comme collaborateur).

## Retenues et réalisées le 22/12

- Faux site Acme Corp avec sa charte, liens d'évitement personnalisés : fait (/liens-evitement/).
- Panneau « ce que dit le lecteur d'écran » : fait (/lecteur-ecran/).
- Simulateur de handicaps sur Acme : fait (/simulateur/).
- Parcours du combattant : fait (/parcours/).
- Testeur de typographie avec verdict : fait (/typo/).
- Module diaporama : prototype (/diaporama/), à juger avant d'aller plus loin.
- Panier pour chien en 3 versions : en attente des exemples de l'utilisateur.
- Session en direct complète (inscription, jeux, questions, quiz de fin, clôture) : faite en version locale (/session/, /rejoindre/, /ecran/). Reste : plusieurs appareils et envoi des mails.
- Kit de fin (Excel, bilan PDF, certificats de présence, zip) : fait.
- Changement de marque sur toute la chaîne : fait.
- Sélecteur d'affichage enrichi (nuit, sans textures) : fait.
- Quiz préparatoire et quiz de fin interactifs : le mécanisme est fait, les questions sont provisoires.
