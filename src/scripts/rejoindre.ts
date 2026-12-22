/** Côté participant·e. L'écran ne change que si l'activité change : une saisie n'est jamais perdue. */
import { ecouter, lire, modifier, moi, nomComplet, nouvelId, noter } from '../session/magasin';
import { bilanDe } from '../session/bilan';
import { $, el, resultatsQuestion } from '../session/dom';
import type { Activite, Session } from '../session/types';
import { question, quizFinal, type Question } from '../data/quiz';
import { jeux } from '../data/jeux';

const titre = $('[data-titre]');
const intro = $('[data-intro]');
const formulaire = $<HTMLFormElement>('[data-inscription]');
const salle = $('[data-salle]');
const annonce = $('[data-annonce]');
const champ = (id: string) => $<HTMLInputElement>(`#i-${id}`);

champ('code').value = (new URLSearchParams(location.search).get('code') ?? '').toUpperCase();

formulaire.addEventListener('submit', (e) => {
  e.preventDefault();
  const s = lire();
  const code = champ('code').value.trim().toUpperCase();
  const erreurs: Record<string, string> = {
    code: !code ? 'Entrez le code affiché en salle.' : s?.code !== code ? 'Ce code ne correspond à aucune session ouverte. Vérifiez-le avec votre formateur.' : s.close ? 'Cette session est close.' : '',
    prenom: champ('prenom').value.trim() ? '' : 'Indiquez votre prénom.',
    nom: champ('nom').value.trim() ? '' : 'Indiquez votre nom.',
    email: champ('email').validity.valid ? '' : 'Vérifiez l\'adresse, par exemple prenom@exemple.fr, ou laissez le champ vide.',
  };
  Object.entries(erreurs).forEach(([id, texte]) => {
    $(`#e-${id}`).textContent = texte;
    champ(id).setAttribute('aria-invalid', String(!!texte));
  });
  const premiere = Object.keys(erreurs).find((id) => erreurs[id]);
  if (premiere) { champ(premiere).focus(); return; }
  const id = nouvelId();
  sessionStorage.setItem('af-participant', id);
  sessionStorage.removeItem('af-focus-temps');
  const email = champ('email').value.trim();
  modifier((x) => x.participants.push({ id, prenom: champ('prenom').value.trim(), nom: champ('nom').value.trim(), inscrit: Date.now(), ...(email ? { email } : {}) }));
});

const ecrire = (t: string, i: string, ...contenu: (Node | false | null)[]) => {
  titre.textContent = t;
  intro.textContent = i;
  intro.hidden = !i;
  salle.replaceChildren(...contenu.filter((n): n is Node => !!n));
};

function champsQuestion(q: Question, prefixe: string) {
  if (!q.choix) {
    return el('p', { class: 'champ' }, el('label', { for: `${prefixe}-libre` }, 'Votre réponse'), el('input', { type: 'text', id: `${prefixe}-libre`, name: prefixe, maxlength: 80, autocomplete: 'off' }));
  }
  return el('div', { class: 'reponses' }, ...q.choix.map((c, i) =>
    el('label', { class: 'reponse' }, el('input', { type: 'radio', name: prefixe, value: i }), el('span', { class: 'reponse__lettre', 'aria-hidden': 'true' }, 'ABCD'[i]), el('span', {}, c))));
}

function ecranQuestion(s: Session, a: Activite, id: string) {
  const q = question(a.ref)!;
  const mienne = s.reponses.find((r) => r.activite === a.id && r.participant === id);
  if (a.revelee) {
    const verdict = q.bonne === undefined ? '' : !mienne ? 'Voici la réponse.' : Number(mienne.valeur) === q.bonne ? 'Bonne réponse !' : 'Ce n\'était pas ça.';
    ecrire(q.enonce, verdict, el('p', {}, q.explication), resultatsQuestion(s, a, true));
    return;
  }
  if (mienne) { ecrire('C\'est envoyé.', 'Le formateur montrera les réponses quand tout le monde aura terminé.'); return; }
  const erreur = el('p', { class: 'erreur', role: 'alert' });
  ecrire(q.enonce, q.contexte ?? '', el('form', {
    novalidate: true,
    onsubmit: (e: Event) => {
      e.preventDefault();
      const valeur = String(new FormData(e.target as HTMLFormElement).get('q') ?? '').trim();
      if (!valeur) { erreur.textContent = q.choix ? 'Choisissez une réponse.' : 'Écrivez votre réponse.'; salle.querySelector('input')?.focus(); return; }
      modifier((x) => x.reponses.push({ participant: id, activite: a.id, question: q.id, valeur }));
    },
  }, el('fieldset', { class: 'nu' }, el('legend', { class: 'sr-only' }, q.enonce), champsQuestion(q, 'q')), erreur, el('button', { class: 'bouton' }, 'Envoyer ma réponse')));
}

function ecranQuiz(s: Session, a: Activite, id: string) {
  if (s.resultats.some((r) => r.activite === a.id && r.participant === id)) {
    ecrire('Quiz envoyé.', 'Vos résultats et les corrections s\'afficheront ici à la clôture.');
    return;
  }
  const resume = el('div', { role: 'alert' });
  ecrire('Quiz de fin', `${quizFinal.length} questions, une seule bonne réponse à chaque fois. Prenez votre temps.`, el('form', {
    novalidate: true,
    onsubmit: (e: Event) => {
      e.preventDefault();
      const d = new FormData(e.target as HTMLFormElement);
      const vides = quizFinal.filter((q) => d.get(q.id) === null);
      if (vides.length) {
        resume.replaceChildren(el('div', { class: 'encadre encadre--alerte' }, el('p', {}, el('strong', {}, 'Il reste des questions sans réponse :')),
          el('ul', {}, ...vides.map((q) => el('li', {}, el('a', { href: `#${q.id}` }, `Question ${quizFinal.indexOf(q) + 1}`))))));
        resume.querySelector('a')!.focus();
        return;
      }
      modifier((x) => {
        quizFinal.forEach((q) => x.reponses.push({ participant: id, activite: a.id, question: q.id, valeur: String(d.get(q.id)) }));
        noter(x, { participant: id, activite: a.id, ref: a.ref, score: quizFinal.filter((q) => Number(d.get(q.id)) === q.bonne).length, sur: quizFinal.length });
      });
    },
  }, ...quizFinal.map((q, i) => el('fieldset', { id: q.id, class: 'question', tabindex: '-1' }, el('legend', {}, `${i + 1}. ${q.enonce}`), champsQuestion(q, q.id))),
  resume, el('button', { class: 'bouton' }, 'Envoyer mes réponses')));
}

function ecranJeu(s: Session, a: Activite, id: string) {
  const jeu = jeux.find((j) => j.slug === a.ref)!;
  const fini = s.resultats.some((r) => r.activite === a.id && r.participant === id);
  ecrire(jeu.titre, fini ? 'C\'est enregistré. Vous pouvez continuer ou rejouer.' : `À vous de jouer. Comptez ${jeu.duree}.`,
    el('p', { class: 'actions' },
      el('a', { class: 'bouton bouton--signal', href: jeu.url }, fini ? 'Y retourner' : 'Commencer'),
      !fini && !jeu.sur && el('button', { class: 'bouton bouton--secondaire', type: 'button', onclick: () => modifier((x) => noter(x, { participant: id, activite: a.id, ref: a.ref })) }, 'J\'ai terminé')),
    el('p', {}, 'Un bandeau vous ramènera ici depuis le jeu.'));
}

function ecranFin(s: Session, id: string) {
  const p = s.participants.find((x) => x.id === id)!;
  const b = bilanDe(s, p);
  ecrire(`Merci, ${p.prenom}.`, b.quiz ? `Quiz de fin : ${b.score} sur ${b.quiz.length}.` : 'La formation est terminée.',
    el('h2', {}, 'Vos exercices'),
    b.activites.length ? el('ul', {}, ...b.activites.map((x) => el('li', {}, el('strong', {}, `${x.titre} : `), x.resume))) : el('p', {}, 'Aucun exercice pendant cette session.'),
    b.quiz && el('h2', {}, 'Vos réponses au quiz'),
    b.quiz && el('ol', { class: 'corriges' }, ...b.quiz.map((l) => el('li', {}, el('p', {}, el('strong', {}, l.enonce)),
      el('p', {}, el('strong', { class: l.juste ? 'juste' : 'faux' }, l.juste ? 'Juste : ' : 'Erreur : '), l.donnee, !l.juste && `. Réponse attendue : ${l.bonne}.`),
      !l.juste && el('p', {}, l.explication)))),
    s.certificats.includes(id) && el('p', { class: 'actions' }, el('button', {
      class: 'bouton', type: 'button',
      onclick: async () => { const d = await import('../session/documents'); d.telecharger(await d.certificatPdf(s, p), 'Certificat-de-presence.pdf', 'application/pdf'); },
    }, 'Télécharger mon certificat de présence (PDF)')));
}

let courant = '';
ecouter((s) => {
  const id = moi();
  const p = s?.participants.find((x) => x.id === id);
  if (!s || !p) {
    if (id) sessionStorage.removeItem('af-participant'); // session effacée : on repart de l'inscription
    formulaire.hidden = false;
    salle.hidden = true;
    if (courant) { courant = ''; ecrire('Rejoindre la formation', 'La session précédente est terminée. Entrez un nouveau code pour en rejoindre une autre.'); }
    return;
  }
  formulaire.hidden = true;
  salle.hidden = false;
  const a = s.activite;
  const fait = a && [...s.reponses, ...s.resultats].some((r) => r.participant === p.id && r.activite === a.id);
  const cle = [s.id, s.close ? 'close' : '', a?.id, a?.revelee, fait, s.close && s.certificats.includes(p.id)].join('/');
  // Une fois la réponse révélée, les barres suivent les dernières réponses
  if (cle === courant && !a?.revelee) return;
  const nouveau = cle !== courant;
  const premier = courant === '';
  courant = cle;
  if (s.close) ecranFin(s, p.id);
  else if (!a) ecrire(`Bienvenue, ${p.prenom}.`, `${s.formation}, avec ${s.formateur}. Gardez cette page ouverte : les jeux et les questions arriveront ici.`, el('p', { class: 'texte-doux' }, `Inscription au nom de ${nomComplet(p)}.`));
  else if (a.type === 'question') ecranQuestion(s, a, p.id);
  else if (a.type === 'quiz') ecranQuiz(s, a, p.id);
  else ecranJeu(s, a, p.id);
  // Annonce sans voler le focus, sauf juste après une action de la personne
  if (nouveau) {
    if (document.activeElement === document.body && !premier) titre.focus();
    annonce.textContent = `${titre.textContent} ${intro.textContent}`;
  }
});
