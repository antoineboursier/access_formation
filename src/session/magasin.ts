/**
 * Stockage de la session. Version locale : tout reste dans ce navigateur, les onglets se parlent
 * entre eux. Pour passer en ligne, seul ce fichier change (lire, ecrire, modifier, ecouter).
 */
import type { Session } from './types';

const CLE = 'af-session';
const EVENEMENT = 'af-session-maj';
export const UN_MOIS = 30 * 24 * 3600 * 1000;
export const nouvelId = () => Math.random().toString(36).slice(2, 10);

export function lire(): Session | null {
  try {
    const s = JSON.parse(localStorage.getItem(CLE) ?? 'null') as Session | null;
    // Promesse faite aux participant·es : les adresses disparaissent au bout d'un mois
    if (s && Date.now() > s.effacement && s.participants.some((p) => p.email)) {
      s.participants.forEach((p) => { delete p.email; });
      localStorage.setItem(CLE, JSON.stringify(s));
    }
    return s;
  } catch { return null; }
}
export function ecrire(s: Session | null) {
  if (s) localStorage.setItem(CLE, JSON.stringify(s));
  else localStorage.removeItem(CLE);
  window.dispatchEvent(new Event(EVENEMENT));
}
export function modifier(fn: (s: Session) => void) {
  const s = lire();
  if (!s) return;
  fn(s);
  ecrire(s);
}
export function ecouter(fn: (s: Session | null) => void) {
  window.addEventListener('storage', (e) => { if (e.key === CLE || e.key === null) fn(lire()); });
  window.addEventListener(EVENEMENT, () => fn(lire()));
  fn(lire());
}

/** Identité de la personne dans cet onglet (sessionStorage : un onglet = une personne). */
export const moi = () => sessionStorage.getItem('af-participant');

/** Enregistre (ou remplace) le résultat d'une personne pour une activité. */
export function noter(s: Session, r: Omit<Session['resultats'][number], 'fait'>) {
  s.resultats = s.resultats.filter((x) => !(x.participant === r.participant && x.activite === r.activite));
  s.resultats.push({ ...r, fait: Date.now() });
}

export const formaterTemps = (ms: number) => {
  const t = Math.round(ms / 1000);
  return `${Math.floor(t / 60)} min ${String(t % 60).padStart(2, '0')} s`;
};
export const nomComplet = (p: { prenom: string; nom: string }) => `${p.prenom} ${p.nom}`;
export const formaterDate = (iso: string) =>
  new Date(`${iso}T12:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
export const aujourdhui = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
