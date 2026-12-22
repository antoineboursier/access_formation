/** Participant·es fictif·ves : répondent tout seuls, pour montrer la chaîne sans public. */
import type { Activite, Participant, Session } from './types';
import { aujourdhui, modifier, nouvelId, noter, UN_MOIS } from './magasin';
import { quizFinal, questionsDirect, question } from '../data/quiz';
import { jeux } from '../data/jeux';
import { MARQUES, type Marque } from './marque';

const NOMS = [['Camille', 'Martin'], ['Yanis', 'Benali'], ['Louise', 'Petit'], ['Thomas', 'Leroy'], ['Inès', 'Garcia'], ['Hugo', 'Moreau'], ['Awa', 'Diallo'], ['Paul', 'Nguyen']];
const LIBRES: Record<string, string[]> = {
  'd-alt': ['Acme Corp, accueil', 'Logo', 'Accueil Acme Corp', 'Acme', 'Retour à l\'accueil', 'Logo Acme Corp', 'Acme Corp', 'Accueil'],
  'd-mot': ['Autonomie', 'Respect', 'Confort', 'Clavier', 'Évidence', 'Égalité', 'Clarté', 'Usage'],
};
const hasard = (n: number) => Math.floor(Math.random() * n);

export function creerFictifs(nombre: number, dejaLa: Participant[]): Participant[] {
  return NOMS.filter(([p, n]) => !dejaLa.some((x) => x.prenom === p && x.nom === n)).slice(0, nombre).map(([prenom, nom], i) => ({
    id: nouvelId(), prenom, nom, inscrit: Date.now(), fictif: true,
    // Une personne sur quatre ne laisse pas d'adresse : elle est facultative
    ...(i % 4 === 3 ? {} : { email: `${prenom}.${nom}@exemple.fr`.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '') }),
  }));
}

export function repondre(s: Session, a: Activite, p: Participant) {
  if (a.type === 'question') {
    const q = question(a.ref)!;
    const valeur = q.choix
      ? String(Math.random() < 0.6 ? q.bonne : hasard(q.choix.length))
      : LIBRES[a.ref]?.[NOMS.findIndex(([x]) => x === p.prenom)] ?? 'Clarté';
    s.reponses.push({ participant: p.id, activite: a.id, question: a.ref, valeur });
  } else if (a.type === 'quiz') {
    let score = 0;
    quizFinal.forEach((q) => {
      const valeur = Math.random() < 0.72 ? q.bonne! : hasard(q.choix!.length);
      if (valeur === q.bonne) score++;
      s.reponses.push({ participant: p.id, activite: a.id, question: q.id, valeur: String(valeur) });
    });
    noter(s, { participant: p.id, activite: a.id, ref: a.ref, score, sur: quizFinal.length });
  } else {
    const sur = jeux.find((j) => j.slug === a.ref)?.sur;
    noter(s, {
      participant: p.id, activite: a.id, ref: a.ref,
      ...(sur ? { score: sur - (Math.random() < 0.6 ? 0 : hasard(Math.ceil(sur / 2))), sur, temps: (120 + hasard(420)) * 1000 } : {}),
    });
  }
}

const programmes = new Set<string>();
/** Fait répondre les fictifs à l'activité en cours, chacun à son rythme. */
export function animerFictifs(s: Session) {
  const a = s.activite;
  if (!a || s.close) return;
  s.participants.filter((p) => p.fictif).forEach((p) => {
    const cle = `${a.id}-${p.id}`;
    const deja = [...s.reponses, ...s.resultats].some((r) => r.participant === p.id && r.activite === a.id);
    if (deja || programmes.has(cle)) return;
    programmes.add(cle);
    window.setTimeout(() => modifier((x) => { if (x.activite?.id === a.id) repondre(x, a, p); }), 900 + hasard(7000));
  });
}

const LETTRES = 'ABCDEFGHJKMNPQRTUVWXYZ2346789'; // sans I, L, O, S, 0, 1, 5 : trop faciles à confondre
export const creerCode = () => Array.from({ length: 6 }, () => LETTRES[hasard(LETTRES.length)]).join('');

/** Une session entière, déjà jouée, pour voir toute la chaîne d'un coup. */
export function sessionDemo(marque: Marque = MARQUES.urbilog): Session {
  const t = Date.now();
  const participants = creerFictifs(8, []);
  const s: Session = {
    id: nouvelId(), code: 'DEM742', formation: 'Concevoir des interfaces web accessibles', formateur: 'Antoine',
    date: aujourdhui(), duree: '1,5 jour', marque, ouverte: t, activite: null,
    historique: [], participants, resultats: [], reponses: [],
    certificats: participants.slice(0, 3).map((p) => p.id), effacement: t + UN_MOIS,
  };
  const jouer = (type: Activite['type'], ref: string, titre: string) => {
    const a: Activite = { id: nouvelId(), type, ref, titre, lancee: t, revelee: true };
    s.historique.push(a);
    participants.forEach((p, i) => { if (type !== 'jeu' || i !== 5) repondre(s, a, p); });
  };
  const poser = (id: string) => jouer('question', id, questionsDirect.find((q) => q.id === id)!.enonce);
  poser('d-chiffre');
  jeux.filter((j) => j.sur).forEach((j) => jouer('jeu', j.slug, j.titre));
  poser('d-banniere');
  poser('d-mot');
  jouer('quiz', 'quiz-final', 'Quiz de fin');
  return s;
}
