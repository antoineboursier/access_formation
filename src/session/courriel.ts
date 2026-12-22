/** Mail de résultats, à la marque de la session. Du vrai texte, un seul gabarit, lisible sans les images. */
import type { Participant, Session } from './types';
import { bilanDe } from './bilan';
import { formaterDate, nomComplet } from './magasin';

const x = (t: string) => t.replace(/[<>&"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' })[c]!);

export const objetMail = (s: Session) => `Vos résultats : ${s.formation}`;

export function mailHtml(s: Session, p: Participant, logo?: string): string {
  const b = bilanDe(s, p);
  const m = s.marque;
  const h2 = (t: string) => `<h2 style="margin:32px 0 12px;font-size:21px;line-height:1.25;color:${m.principale}">${t}</h2>`;
  const effacement = new Date(s.effacement).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  return `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${x(objetMail(s))}</title></head>
<body style="margin:0;background:#eef1f2;color:#1b2326;font:17px/1.6 Verdana,Arial,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;background:#ffffff">
<tr><td style="padding:24px 32px 16px">${logo ? `<img src="${logo}" alt="${x(m.nom)}" height="44" style="display:block;height:44px;width:auto">` : `<strong style="font-size:22px;color:${m.principale}">${x(m.nom)}</strong>`}</td></tr>
<tr><td style="padding:28px 32px;background:${m.principale};color:#ffffff"><h1 style="margin:0;font-size:28px;line-height:1.2">Merci pour votre participation, ${x(p.prenom)}.</h1>
<p style="margin:12px 0 0">${x(s.formation)}, le ${formaterDate(s.date)}, avec ${x(s.formateur)}.</p></td></tr>
<tr><td style="padding:8px 32px 32px">
${h2('Vos exercices')}
<ul style="margin:0;padding-left:20px">${b.activites.map((a) => `<li style="margin:0 0 8px"><strong>${x(a.titre)}</strong><br>${x(a.resume)}</li>`).join('') || '<li>Aucun exercice pendant cette session.</li>'}</ul>
${b.quiz ? `${h2(`Quiz de fin : ${b.score} sur ${b.quiz.length}`)}
<ol style="margin:0;padding-left:28px">${b.quiz.map((l) => `<li style="margin:0 0 14px"><strong>${x(l.enonce)}</strong><br>${l.juste ? `Bonne réponse : ${x(l.donnee)}` : `Votre réponse : ${x(l.donnee)}<br>Réponse attendue : ${x(l.bonne)}<br>${x(l.explication)}`}</li>`).join('')}</ol>` : ''}
${s.certificats.includes(p.id) ? `${h2('Votre certificat de présence')}<p style="margin:0">Il est joint à ce mail, au format PDF.</p>` : ''}
${h2('Vos données')}
<p style="margin:0">Votre adresse ne sert qu'à cet envoi. Elle sera effacée au plus tard le ${effacement}.</p>
<p style="margin:28px 0 0">À bientôt,<br><strong>${x(m.signature)}</strong></p>
</td></tr></table></td></tr></table></body></html>`;
}

export function mailTexte(s: Session, p: Participant): string {
  const b = bilanDe(s, p);
  return [
    `Bonjour ${nomComplet(p)},`, '', `${s.formation}, le ${formaterDate(s.date)}, avec ${s.formateur}.`, '', 'VOS EXERCICES',
    ...b.activites.map((a) => `- ${a.titre} : ${a.resume}`), '',
    ...(b.quiz ? [`QUIZ DE FIN : ${b.score} sur ${b.quiz.length}`, ...b.quiz.map((l, i) => `${i + 1}. ${l.enonce} ${l.juste ? 'Bonne réponse.' : `Réponse attendue : ${l.bonne}`}`), ''] : []),
    s.marque.signature,
  ].join('\r\n');
}
