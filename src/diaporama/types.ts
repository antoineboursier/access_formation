/**
 * Modèle de données du module diaporama (prototype).
 *
 * Principes :
 * - Le contenu est séparé du design : un diaporama ne contient aucune couleur,
 *   le thème graphique est choisi à l'affichage (voir src/styles/diaporama/themes).
 * - Le rythme de la formation est conservé : chaque bloc peut avoir une « étape ».
 *   Étape 0 = visible dès l'arrivée sur la diapositive, puis chaque appui sur
 *   la flèche droite révèle l'étape suivante (comme les animations « au clic »).
 * - Chaque formateur peut avoir ses variantes : un bloc ou une diapositive
 *   peut être réservé à certains formateurs.
 */

export type Formateur = 'antoine' | 'mathieu';

export const formateurs: Record<Formateur, string> = {
  antoine: 'Antoine',
  mathieu: 'Mathieu',
};

interface BlocCommun {
  /** Étape d'apparition (0 = d'emblée). */
  etape?: number;
  /** Réservé à ces formateurs. Absent = visible pour tous. */
  pour?: Formateur[];
}

export type Bloc = BlocCommun & (
  | { type: 'texte'; texte: string; taille?: 'normale' | 'grande' }
  | { type: 'liste'; elements: { texte: string; etape?: number; pour?: Formateur[] }[]; numerotee?: boolean }
  | { type: 'critere'; numero: string; texte: string }
  | { type: 'citation'; texte: string; auteur?: string }
  | { type: 'image'; src: string; alt: string; legende?: string }
  | { type: 'video'; src: string; sousTitres?: string; titre: string; transcription?: string }
  | { type: 'outil'; href: string; libelle: string; consigne?: string }
  | { type: 'clavier'; touches: { touches: string[]; action: string }[] }
  /**
   * Graphique en barres. Chaque barre peut avoir sa propre étape : le graphique se construit au clic.
   * Dans le PDF, il apparaît toujours dans son état final.
   */
  | { type: 'graphique'; titre: string; unite?: string; source?: string; donnees: { libelle: string; valeur: number; etape?: number }[] }
);

export type Mise = 'couverture' | 'section' | 'contenu' | 'tp' | 'citation';

export interface Diapositive {
  id: string;
  mise: Mise;
  titre: string;
  sousTitre?: string;
  blocs: Bloc[];
  /** Notes du présentateur (jamais affichées aux participant·es). */
  notes?: string;
  /** Diapositive réservée à certains formateurs. */
  pour?: Formateur[];
  /** Sommaire affiché sur une diapositive de section ; l'élément actif est mis en avant. */
  sommaire?: { elements: string[]; actif: number };
  /**
   * Présence dans le PDF envoyé aux participant·es.
   * Absent : oui, sauf pour les diapositives contenant une vidéo (exclues par défaut).
   * Le présentateur peut toujours changer la sélection au moment de l'export.
   */
  pdf?: boolean;
}

/** La diapositive figure-t-elle par défaut dans le PDF ? */
export function dansPdf(d: Diapositive): boolean {
  if (d.pdf !== undefined) return d.pdf;
  return !d.blocs.some((b) => b.type === 'video');
}

export interface Diaporama {
  slug: string;
  titre: string;
  description: string;
  diapositives: Diapositive[];
}

/** Nombre d'étapes d'une diapositive (dernière étape utilisée). */
export function nombreEtapes(d: Diapositive): number {
  let max = 0;
  for (const b of d.blocs) {
    max = Math.max(max, b.etape ?? 0);
    if (b.type === 'liste') for (const e of b.elements) max = Math.max(max, e.etape ?? 0);
    if (b.type === 'graphique') for (const e of b.donnees) max = Math.max(max, e.etape ?? 0);
  }
  return max;
}
