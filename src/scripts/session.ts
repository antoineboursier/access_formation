/** Tableau de bord du formateur. Lit la session, dessine chaque moment, envoie les activités. */
import QRCode from 'qrcode';
import { aujourdhui, ecouter, ecrire, formaterDate, lire, modifier, nomComplet, nouvelId, UN_MOIS } from '../session/magasin';
import { animerFictifs, creerCode, creerFictifs, sessionDemo } from '../session/fictifs';
import { assurerFonce, contraste, enregistrerMarque, lireMarque, MARQUES, type Marque } from '../session/marque';
import { bilanDe, dernierQuiz } from '../session/bilan';
import { mailHtml, objetMail } from '../session/courriel';
import { $, el, redessiner, resultatsQuestion } from '../session/dom';
import type { Session, TypeActivite } from '../session/types';
import { question } from '../data/quiz';

const bouton = (texte: string, cle: string, onclick: () => void, classe = 'bouton--secondaire') =>
  el('button', { type: 'button', class: `bouton ${classe}`, 'data-cle': cle, onclick }, texte);
const pluriel = (n: number, mot: string) => `${n} ${mot}${n > 1 ? 's' : ''}`;
const adresse = (s: Session) => `${location.origin}/rejoindre/?code=${s.code}`;

/* ---------- 1. Préparer ---------- */
const formulaire = $<HTMLFormElement>('[data-creer]');
const valeur = (id: string) => $<HTMLInputElement>(`#${id}`).value.trim();
const erreurCreer = $('[data-erreur-creer]');
$<HTMLInputElement>('#f-date').value = aujourdhui();

let logo: string | undefined;
$<HTMLInputElement>('#mp-logo').addEventListener('change', (e) => {
  const f = (e.target as HTMLInputElement).files?.[0];
  logo = undefined;
  if (!f) return;
  if (f.size > 300_000) { erreurCreer.textContent = 'Ce logo dépasse 300 Ko. Choisissez un fichier plus léger.'; return; }
  erreurCreer.textContent = '';
  const lecteur = new FileReader();
  lecteur.onload = () => { logo = String(lecteur.result); };
  lecteur.readAsDataURL(f);
});

/** Une marque ne peut pas rendre le site illisible : les couleurs sont foncées si besoin. */
function marquePerso(): Marque {
  const principale = assurerFonce(valeur('mp-principale'), 7);
  const accent = valeur('mp-accent');
  const clair = `#${[1, 3, 5].map((i) => Math.round(parseInt(principale.slice(i, i + 2), 16) * 0.4 + 255 * 0.6).toString(16).padStart(2, '0')).join('')}`;
  const nom = valeur('mp-nom');
  return { id: 'perso', nom, principale, accent, tp: assurerFonce(accent, 5.5), clair, logo, signature: valeur('mp-signature') || `L'équipe formation ${nom}` };
}
function direContraste() {
  const choisie = valeur('mp-principale');
  const r = contraste(choisie, '#ffffff').toLocaleString('fr-FR', { maximumFractionDigits: 1 });
  $('[data-contraste-marque]').textContent = contraste(choisie, '#ffffff') >= 7
    ? `Contraste avec le blanc : ${r}:1. C'est parfait.`
    : `Contraste avec le blanc : ${r}:1. La couleur sera foncée pour atteindre 7:1 (${assurerFonce(choisie, 7)}).`;
}
$('#mp-principale').addEventListener('input', direContraste);
direContraste();
formulaire.querySelectorAll<HTMLInputElement>('[name="marque"]').forEach((r) => r.addEventListener('change', () => {
  $('[data-marque-perso]').hidden = r.value !== 'perso';
}));
// La dernière marque utilisée est retrouvée d'une formation à l'autre
const derniere = lireMarque();
if (derniere.id === 'perso') {
  $<HTMLInputElement>('#m-perso').checked = true;
  $('[data-marque-perso]').hidden = false;
  $<HTMLInputElement>('#mp-nom').value = derniere.nom;
  $<HTMLInputElement>('#mp-signature').value = derniere.signature;
  $<HTMLInputElement>('#mp-principale').value = derniere.principale;
  $<HTMLInputElement>('#mp-accent').value = derniere.accent;
  logo = derniere.logo;
  direContraste();
} else if (derniere.id === 'neutre') $<HTMLInputElement>('#m-neutre').checked = true;

function choisirMarque(): Marque | null {
  const id = formulaire.querySelector<HTMLInputElement>('[name="marque"]:checked')!.value;
  if (id !== 'perso') return MARQUES[id];
  if (valeur('mp-nom')) return marquePerso();
  erreurCreer.textContent = 'Indiquez le nom de l\'organisme.';
  $('#mp-nom').focus();
  return null;
}
/** Enregistre puis recharge, pour que toute la page prenne la marque de la session. */
function ouvrir(s: Session, ancre: string) {
  enregistrerMarque(s.marque);
  const f = s.formateur.toLowerCase();
  if (f === 'antoine' || f === 'mathieu') localStorage.setItem('af-diapo-formateur', f);
  ecrire(s);
  history.replaceState(null, '', `/session/#${ancre}`);
  location.reload();
}
formulaire.addEventListener('submit', (e) => {
  e.preventDefault();
  erreurCreer.textContent = '';
  for (const [id, nom] of [['f-formation', 'le nom de la formation'], ['f-formateur', 'le formateur'], ['f-date', 'la date'], ['f-duree', 'la durée']]) {
    if (!valeur(id)) { erreurCreer.textContent = `Indiquez ${nom}.`; $(`#${id}`).focus(); return; }
  }
  const marque = choisirMarque();
  if (!marque) return;
  ouvrir({
    id: nouvelId(), code: creerCode(), formation: valeur('f-formation'), formateur: valeur('f-formateur'), date: valeur('f-date'), duree: valeur('f-duree'),
    marque, ouverte: Date.now(), activite: null, historique: [], participants: [], resultats: [], reponses: [], certificats: [], effacement: Date.now() + UN_MOIS,
  }, 'accueillir');
});
$('[data-demo]').addEventListener('click', () => {
  const marque = choisirMarque();
  if (marque) ouvrir({ ...sessionDemo(marque), formateur: valeur('f-formateur') || 'Antoine' }, 'quiz');
});

/* ---------- Lancer une activité ---------- */
function lancer(type: TypeActivite, ref: string, titre: string) {
  modifier((s) => {
    const deja = s.historique.find((a) => a.type === type && a.ref === ref);
    const a = deja ?? { id: nouvelId(), type, ref, titre, lancee: Date.now() };
    if (!deja) s.historique.push(a);
    s.activite = { ...a };
  });
  $('#en-direct').focus();
}
document.querySelectorAll<HTMLButtonElement>('[data-lancer]').forEach((b) => b.addEventListener('click', () =>
  lancer(b.dataset.lancer as TypeActivite, b.dataset.ref!, b.dataset.titre!)));

/* ---------- Dessin ---------- */
const attente = (quoi: string) => el('p', { class: 'vide' }, quoi);

function dessinerFiche(s: Session | null) {
  formulaire.hidden = !!s;
  const fiche = $('[data-fiche]');
  fiche.hidden = !s;
  if (!s) return;
  redessiner(fiche,
    el('dl', { class: 'fiche' }, ...[['Formation', s.formation], ['Formateur', s.formateur], ['Date', formaterDate(s.date)], ['Durée', s.duree], ['Marque', s.marque.nom]]
      .map(([t, d]) => el('div', {}, el('dt', {}, t), el('dd', {}, d)))),
    bouton('Effacer cette session', 'effacer', () => {
      if (window.confirm('Effacer cette session, ses inscriptions et ses résultats ? Cette action est définitive.')) { ecrire(null); $('#f-formation').focus(); }
    }));
}

let qrPour = '';
let qrSvg = '';
async function dessinerAccueil(s: Session | null) {
  const hote = $('[data-accueil]');
  const cote = $('[data-code-cote]');
  if (!s) { redessiner(hote, attente('Le code et le QR code apparaîtront ici, dès que la session sera ouverte.')); redessiner(cote); return; }
  if (qrPour !== s.code) { qrPour = s.code; qrSvg = await QRCode.toString(adresse(s), { type: 'svg', margin: 1, color: { dark: '#000000', light: '#ffffff' } }); }
  const qr = el('div', { class: 'qr', role: 'img', 'aria-label': 'QR code vers la page d\'inscription' });
  qr.innerHTML = qrSvg;
  redessiner(cote, el('p', { class: 'code-cote' }, el('span', {}, 'Code'), el('strong', {}, s.code), el('span', {}, pluriel(s.participants.length, 'personne'))));
  redessiner(hote,
    el('div', { class: 'accueil-salle' },
      qr,
      el('div', {},
        el('p', { class: 'code-geant' }, el('span', { class: 'sr-only' }, 'Code : '), s.code),
        el('p', {}, `${location.host}/rejoindre`),
        el('p', { class: 'actions' },
          el('a', { class: 'bouton', href: '/ecran/', target: '_blank', 'data-cle': 'ecran' }, 'Projeter cet écran (nouvel onglet)'),
          !s.close && s.participants.filter((p) => p.fictif).length < 8 && bouton('Ajouter 8 personnes fictives', 'fictifs', () => modifier((x) => x.participants.push(...creerFictifs(8 - x.participants.filter((p) => p.fictif).length, x.participants))))))),
    el('h3', {}, pluriel(s.participants.length, 'personne inscrite').replace('personne inscrites', 'personnes inscrites')),
    s.participants.length
      ? el('ul', { class: 'presents', role: 'list' }, ...s.participants.map((p) => el('li', {}, nomComplet(p), !p.email && el('span', { class: 'texte-doux' }, ' (sans email)'))))
      : attente('Personne pour l\'instant. Les noms apparaissent ici en direct.'));
}

function dessinerDirect(s: Session | null) {
  const hote = $('[data-direct]');
  document.querySelectorAll<HTMLButtonElement>('[data-lancer]').forEach((b) => { b.disabled = !s || !!s.close; });
  const a = s?.activite;
  if (!s || !a) {
    redessiner(hote, el('h3', {}, 'En direct'), el('p', {}, !s ? 'Ouvrez d\'abord une session pour lancer une activité.' : s.close ? 'La session est close.' : 'Rien n\'est lancé. Choisissez un jeu ou une question : tout le monde le reçoit en même temps.'));
    return;
  }
  const faits = a.type === 'question'
    ? s.reponses.filter((r) => r.activite === a.id).length
    : s.resultats.filter((r) => r.activite === a.id).length;
  const total = s.participants.length;
  const q = a.type === 'question' ? question(a.ref) : null;
  redessiner(hote,
    el('h3', {}, 'En direct'),
    el('p', { class: 'direct__titre' }, a.titre),
    el('p', { class: 'direct__compte' }, `${faits} sur ${total} ${a.type === 'jeu' ? 'ont terminé' : 'ont répondu'}`),
    el('progress', { max: total || 1, value: faits, 'aria-label': 'Avancement du groupe' }),
    q && resultatsQuestion(s, a, true),
    q && el('p', {}, q.explication),
    el('p', { class: 'actions' },
      q && bouton(a.revelee ? 'Réponse affichée en salle' : 'Montrer la réponse en salle', 'reveler', () => modifier((x) => {
        if (!x.activite) return;
        x.activite.revelee = true;
        x.historique.find((h) => h.id === x.activite!.id)!.revelee = true;
      }), 'bouton--signal'),
      bouton('Arrêter', 'arreter', () => { modifier((x) => { x.activite = null; }); $('#en-direct').focus(); })));
}

function dessinerResultats(s: Session | null) {
  const hote = $('[data-resultats]');
  if (!s?.historique.length || !s.participants.length) { redessiner(hote, attente('Les résultats de chaque personne s\'afficheront ici.')); return; }
  const autres = s.historique.filter((a) => a.type !== 'quiz');
  redessiner(hote,
    el('h3', { id: 't-resultats' }, 'Résultats du groupe'),
    el('div', { class: 'defile', role: 'region', 'aria-labelledby': 't-resultats', tabindex: '0', 'data-cle': 'defile' },
      el('table', {},
        el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, 'Personne'), el('th', { scope: 'col' }, 'Quiz de fin'), ...autres.map((a) => el('th', { scope: 'col' }, a.titre)))),
        el('tbody', {}, ...s.participants.map((p) => {
          const b = bilanDe(s, p);
          return el('tr', {}, el('th', { scope: 'row' }, nomComplet(p)), el('td', {}, b.quiz ? el('strong', {}, `${b.score} sur ${b.quiz.length}`) : 'Non rendu'), ...b.activites.map((x) => el('td', {}, x.resume)));
        })))));
}

/* ---------- 5. Clore ---------- */
const apercu = $<HTMLDialogElement>('[data-apercu]');
$('[data-fermer]').addEventListener('click', () => apercu.close());
function ouvrirMail(s: Session, id: string) {
  const p = s.participants.find((x) => x.id === id)!;
  $('[data-apercu-objet]').replaceChildren(el('strong', {}, 'À : '), p.email ?? 'aucune adresse', el('br'), el('strong', {}, 'Objet : '), objetMail(s));
  const url = s.marque.logo;
  $('[data-apercu-cadre]').setAttribute('srcdoc', mailHtml(s, p, url && new URL(url, location.origin).href));
  apercu.showModal();
}

const messageCloture = el('p', { role: 'status' });
/** Fabrique un document avec retour d'état, y compris en cas d'échec. */
async function fabriquer(quoi: string, fn: (d: typeof import('../session/documents')) => Promise<void> | void) {
  messageCloture.textContent = `Préparation : ${quoi}…`;
  try { await fn(await import('../session/documents')); messageCloture.textContent = `Téléchargé : ${quoi}.`; }
  catch (e) { console.error(e); messageCloture.textContent = `Impossible de créer : ${quoi}. Réessayez, ou rechargez la page.`; }
}

function dessinerCloture(s: Session | null) {
  const hote = $('[data-cloture]');
  if (!s?.participants.length) { redessiner(hote, attente('Mails, certificats de présence et kit : tout se prépare ici, dès la première inscription.')); return; }
  const avecMail = s.participants.filter((p) => p.email).length;
  const base = () => `${s.date}`;
  redessiner(hote,
    el('h3', {}, 'Certificats de présence et mails'),
    el('p', {}, 'Cochez les personnes à qui vous délivrez un certificat de présence. Il est joint à leur mail et au kit.'),
    el('p', { class: 'actions' },
      bouton('Tout cocher', 'tous', () => modifier((x) => { x.certificats = x.participants.map((p) => p.id); })),
      bouton('Tout décocher', 'aucun', () => modifier((x) => { x.certificats = []; }))),
    el('ul', { class: 'lanceurs', role: 'list' }, ...s.participants.map((p) => {
      const delivre = s.certificats.includes(p.id);
      return el('li', {},
        el('span', { class: 'choix' },
          el('input', { type: 'checkbox', id: `c-${p.id}`, checked: delivre, 'data-cle': `c-${p.id}`, onchange: (e: Event) => {
            const coche = (e.target as HTMLInputElement).checked;
            modifier((x) => { x.certificats = x.certificats.filter((i) => i !== p.id).concat(coche ? p.id : []); });
          } }),
          el('label', { for: `c-${p.id}` }, el('strong', {}, nomComplet(p)), el('span', { class: 'texte-doux' }, p.email ? ` ${p.email}` : ' sans email'))),
        (() => {
          const b = bouton('Certificat (PDF)', `p-${p.id}`, () => fabriquer(`certificat de ${nomComplet(p)}`, async (d) => d.telecharger(await d.certificatPdf(s, p), `Certificat-de-presence-${d.nomFichier(nomComplet(p))}.pdf`, 'application/pdf')));
          b.disabled = !delivre;
          b.append(el('span', { class: 'sr-only' }, ` de ${nomComplet(p)}`));
          return b;
        })(),
        (() => {
          const b = bouton('Voir le mail', `m-${p.id}`, () => ouvrirMail(s, p.id));
          b.append(el('span', { class: 'sr-only' }, ` de ${nomComplet(p)}`));
          return b;
        })());
    })),
    el('h3', {}, 'Kit pour l\'organisme'),
    el('p', {}, 'Un dossier zip : résultats en Excel, bilan en PDF avec les erreurs et les bonnes réponses, certificats délivrés. Jamais les adresses email.',
      s.marque.id === 'urbilog' ? ' Le support en PDF est inclus.' : ' Le support n\'est pas inclus : exportez-le depuis le diaporama, aux couleurs de la marque.'),
    el('p', { class: 'actions' },
      bouton('Télécharger le kit (zip)', 'kit', () => fabriquer('kit complet', async (d) => d.telecharger(await d.kitZip(s), `Kit-formation-${base()}.zip`, 'application/zip')), ''),
      bouton('Excel seul', 'excel', () => fabriquer('résultats Excel', (d) => d.telecharger(d.excel(s), `Resultats-${base()}.xlsx`, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'))),
      bouton('Bilan PDF seul', 'bilan', () => fabriquer('bilan PDF', async (d) => d.telecharger(await d.bilanPdf(s), `Bilan-${base()}.pdf`, 'application/pdf')))),
    messageCloture,
    el('h3', {}, s.close ? 'Session close' : 'Fermer la session'),
    s.close
      ? el('p', {}, `Chaque personne voit ses résultats et ses corrections sur son écran. ${pluriel(avecMail, 'mail')} à envoyer : l'envoi réel n'est pas encore branché. Les adresses seront effacées le ${new Date(s.effacement).toLocaleDateString('fr-FR')}.`)
      : el('p', {}, dernierQuiz(s) ? 'À la clôture, chaque personne découvre ses résultats et ses corrections.' : 'Le quiz de fin n\'a pas été envoyé. Vous pouvez clore quand même.'),
    s.close
      ? bouton('Rouvrir la session', 'rouvrir', () => modifier((x) => { delete x.close; }))
      : bouton('Clore la session', 'clore', () => modifier((x) => { x.close = Date.now(); x.activite = null; }), 'bouton--signal'));
}

const etat = $('[data-etat]');
ecouter((s) => {
  const texte = !s ? 'Tout se passe sur cette page, dans l\'ordre de la journée.'
    : s.close ? 'Session close.'
      : `Session ouverte, code ${s.code}. ${pluriel(s.participants.length, 'personne')} en salle.`;
  if (etat.textContent !== texte) etat.textContent = texte;
  dessinerFiche(s);
  void dessinerAccueil(s);
  dessinerDirect(s);
  dessinerResultats(s);
  dessinerCloture(s);
  if (s) animerFictifs(s);
});

// Depuis l'accueil : /session/?demo ouvre la démonstration, sans jamais écraser une session en cours
if (new URLSearchParams(location.search).has('demo')) {
  if (!lire()) ouvrir(sessionDemo(lireMarque()), 'quiz');
  else history.replaceState(null, '', '/session/');
}
// Le contenu est dessiné après coup : on se replace sur l'ancre demandée
if (location.hash) requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView());
