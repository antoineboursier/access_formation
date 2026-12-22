/** Remonte les résultats des jeux vers la session, si la personne en a rejoint une. */
import { lire, modifier, moi, noter } from './magasin';
import { jeux } from '../data/jeux';

const enCours = (ref: string) => {
  const a = lire()?.activite;
  return moi() && a?.type === 'jeu' && a.ref === ref ? a : null;
};
const sur = (slug: string) => jeux.find((j) => j.slug === slug)!.sur;

window.addEventListener('focus-niveau-reussi', () => {
  const a = enCours('jeu-focus');
  if (!a) return;
  const temps: number[] = Object.values(JSON.parse(sessionStorage.getItem('af-focus-temps') || '{}'));
  modifier((s) => {
    // Rejouer ne fait jamais perdre le meilleur parcours
    const deja = s.resultats.find((r) => r.participant === moi() && r.activite === a.id)?.score ?? 0;
    if (temps.length >= deja) noter(s, { participant: moi()!, activite: a.id, ref: a.ref, score: temps.length, sur: sur(a.ref), temps: temps.reduce((x, y) => x + y, 0) });
  });
});

window.addEventListener('parcours-termine', (e) => {
  const a = enCours('parcours');
  if (!a) return;
  const { reussies, erreurs, temps } = (e as CustomEvent<{ reussies: number; erreurs: number; temps: number }>).detail;
  modifier((s) => noter(s, { participant: moi()!, activite: a.id, ref: a.ref, score: reussies, sur: sur(a.ref), temps, detail: `${erreurs} erreur${erreurs > 1 ? 's' : ''}` }));
});
