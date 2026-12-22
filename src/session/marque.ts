/**
 * Marque (« floquage ») : tout ce qui habille la chaîne, du site aux documents de fin.
 * Les marques des organismes sont saisies dans l'espace d'animation et restent sur l'appareil
 * du formateur : aucune n'est écrite dans le dépôt.
 */
export interface Marque {
  id: string;
  nom: string;
  principale: string; // fond sombre, porte du texte blanc
  accent: string;     // décor
  tp: string;         // travaux pratiques, porte du texte blanc
  clair: string;      // décor sur fond sombre
  logo?: string;      // URL ou image encodée, pour fond clair
  logoSombre?: string;
  signature: string;  // pied des mails et des documents
}

export const MARQUES: Record<string, Marque> = {
  urbilog: {
    id: 'urbilog', nom: 'Urbilog', principale: '#003a46', accent: '#d83629', tp: '#a8462d', clair: '#77aeb9',
    logo: '/marque/urbilog.svg', logoSombre: '/marque/urbilog-blanc.svg', signature: 'L\'équipe formation Urbilog',
  },
  neutre: {
    id: 'neutre', nom: 'Access Formation', principale: '#2b2d5b', accent: '#e0a526', tp: '#7a3e6d', clair: '#a9add8',
    signature: 'L\'équipe de formation',
  },
};

export const CLE_MARQUE = 'af-marque';

export function lireMarque(): Marque {
  try {
    const m = JSON.parse(localStorage.getItem(CLE_MARQUE) ?? 'null');
    if (m?.nom && m?.principale) return m;
  } catch { /* marque illisible : retour à la marque par défaut */ }
  return MARQUES.urbilog;
}

export function enregistrerMarque(m: Marque) {
  localStorage.setItem(CLE_MARQUE, JSON.stringify(m));
}

/* ---------- Contraste : une marque ne peut pas casser l'accessibilité ---------- */
const canaux = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const luminance = (h: string) => {
  const [r, g, b] = canaux(h).map((v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contraste = (a: string, b: string) => {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};
/** Fonce une couleur jusqu'à ce que le texte blanc y soit lisible. */
export function assurerFonce(couleur: string, ratio: number): string {
  let c = couleur;
  while (contraste(c, '#ffffff') < ratio) {
    c = `#${canaux(c).map((v) => Math.floor(v * 0.94).toString(16).padStart(2, '0')).join('')}`;
  }
  return c;
}
