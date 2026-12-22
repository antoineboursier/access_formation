/** Petite fabrique d'éléments, pour ne jamais injecter de HTML venant d'une saisie. */
import type { Activite, Session } from './types';
import { question } from '../data/quiz';

type Enfant = Node | string | null | undefined | false;
export function el<K extends keyof HTMLElementTagNameMap>(balise: K, attrs: Record<string, unknown> = {}, ...enfants: Enfant[]): HTMLElementTagNameMap[K] {
  const n = document.createElement(balise);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) n.addEventListener(k.slice(2), v as EventListener);
    else n.setAttribute(k, v === true ? '' : String(v));
  }
  n.append(...enfants.filter((e): e is Node | string => !!e));
  return n;
}
export const $ = <T extends HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s)!;

/** Redessine un bloc sans perdre le focus clavier (repéré par data-cle ou id). */
export function redessiner(hote: HTMLElement, ...contenu: Enfant[]) {
  const actif = hote.contains(document.activeElement) ? (document.activeElement as HTMLElement) : null;
  const cle = actif?.dataset.cle;
  hote.replaceChildren(...contenu.filter((e): e is Node | string => !!e));
  if (cle) hote.querySelector<HTMLElement>(`[data-cle="${cle}"]`)?.focus();
}

/** Résultats d'une question : barres chiffrées et texturées (jamais la couleur seule), ou réponses libres. */
export function resultatsQuestion(s: Session, a: Activite, montrerBonne: boolean): HTMLElement {
  const q = question(a.ref)!;
  const rep = s.reponses.filter((r) => r.activite === a.id);
  if (!q.choix) {
    if (!rep.length) return el('p', {}, 'Les réponses s\'afficheront ici.');
    return el('ul', { class: 'mots', role: 'list' }, ...rep.map((r) => el('li', {}, r.valeur)));
  }
  return el('ul', { class: 'barres', role: 'list' }, ...q.choix.map((c, i) => {
    const n = rep.filter((r) => Number(r.valeur) === i).length;
    const bonne = montrerBonne && i === q.bonne;
    return el('li', { class: bonne ? 'est-bonne' : undefined, style: `--part:${rep.length ? n / rep.length : 0}` },
      el('span', { class: 'barres__texte' }, `${'ABCD'[i]}. ${c}`, bonne && el('strong', {}, ' (bonne réponse)')),
      el('span', { class: 'barres__nombre' }, String(n), el('span', { class: 'sr-only' }, n > 1 ? ' réponses' : ' réponse')),
      el('span', { class: 'barres__trait', 'aria-hidden': 'true' }));
  }));
}
