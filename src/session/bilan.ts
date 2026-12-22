/** Lecture des résultats : une seule source pour l'écran, les mails, l'Excel et les PDF. */
import type { Participant, Session } from './types';
import { formaterTemps } from './magasin';
import { quizFinal, question } from '../data/quiz';

export interface LigneActivite { titre: string; fait: boolean; resume: string }
export interface LigneQuiz { enonce: string; donnee: string; bonne: string; juste: boolean; explication: string }
export interface BilanPersonne { activites: LigneActivite[]; quiz: LigneQuiz[] | null; score: number }

export const libelleChoix = (idQuestion: string, valeur: string | undefined) => {
  const q = question(idQuestion);
  if (valeur === undefined || valeur === '') return 'Sans réponse';
  return q?.choix ? q.choix[Number(valeur)] ?? 'Sans réponse' : valeur;
};

export const dernierQuiz = (s: Session) => [...s.historique].reverse().find((a) => a.type === 'quiz');

export function bilanDe(s: Session, p: Participant): BilanPersonne {
  const activites = s.historique.filter((a) => a.type !== 'quiz').map((a): LigneActivite => {
    if (a.type === 'question') {
      const r = s.reponses.find((x) => x.participant === p.id && x.activite === a.id);
      const q = question(a.ref);
      const verdict = q?.bonne === undefined || !r ? '' : Number(r.valeur) === q.bonne ? ' (bonne réponse)' : ` (réponse attendue : ${q.choix![q.bonne]})`;
      return { titre: a.titre, fait: !!r, resume: r ? `${libelleChoix(a.ref, r.valeur)}${verdict}` : 'Pas de réponse' };
    }
    const r = s.resultats.find((x) => x.participant === p.id && x.activite === a.id);
    if (!r) return { titre: a.titre, fait: false, resume: 'Non terminé' };
    const morceaux = [r.sur ? `${r.score} sur ${r.sur}` : '', r.temps ? formaterTemps(r.temps) : '', r.detail ?? ''].filter(Boolean);
    return { titre: a.titre, fait: true, resume: morceaux.join(', ') || 'Terminé' };
  });
  const aQuiz = dernierQuiz(s);
  const rendu = aQuiz && s.resultats.some((r) => r.participant === p.id && r.activite === aQuiz.id);
  const quiz = rendu ? quizFinal.map((q): LigneQuiz => {
    const r = s.reponses.find((x) => x.participant === p.id && x.activite === aQuiz.id && x.question === q.id);
    return {
      enonce: q.enonce, donnee: libelleChoix(q.id, r?.valeur), bonne: q.choix![q.bonne!],
      juste: r !== undefined && r.valeur === String(q.bonne), explication: q.explication,
    };
  }) : null;
  return { activites, quiz, score: quiz?.filter((l) => l.juste).length ?? 0 };
}
