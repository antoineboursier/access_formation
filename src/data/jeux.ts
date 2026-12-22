/** Activités que le formateur peut lancer chez tout le monde pendant une session. */
import { outils } from './outils';
import { totalNiveaux } from './focus';

/** `sur` : score maximal, pour les jeux qui remontent un résultat chiffré. */
const scores: Record<string, number> = { 'jeu-focus': totalNiveaux, parcours: 5 };
export const jeux = outils.map((o) => ({ slug: o.slug, titre: o.titre, url: o.url, duree: o.duree, sur: scores[o.slug] }));
