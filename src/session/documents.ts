/**
 * Documents de fin : certificats de présence, bilan, Excel, et le kit (zip) pour l'organisme.
 * Chargé à la demande. Tout est fabriqué dans le navigateur, rien n'est envoyé.
 */
import PDFDocument from 'pdfkit';
import { zipSync, strToU8 } from 'fflate';
import regular from '@fontsource/atkinson-hyperlegible-next/files/atkinson-hyperlegible-next-latin-400-normal.woff?url';
import gras from '@fontsource/atkinson-hyperlegible-next/files/atkinson-hyperlegible-next-latin-700-normal.woff?url';
import type { Participant, Session } from './types';
import { bilanDe, dernierQuiz } from './bilan';
import { classeur } from './xlsx';
import { formaterDate, nomComplet } from './magasin';
import { quizFinal } from '../data/quiz';

type Doc = PDFKit.PDFDocument;

const charger = async (url: string) => (await fetch(url)).arrayBuffer();
let polices: Promise<[ArrayBuffer, ArrayBuffer]> | undefined;

/** pdfkit ne lit pas le SVG : le logo est dessiné dans un canvas, en haute définition. */
export async function logoPng(url: string | undefined): Promise<{ data: string; ratio: number } | null> {
  if (!url) return null;
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const ratio = (img.naturalWidth || 300) / (img.naturalHeight || 100);
    const c = document.createElement('canvas');
    c.height = 320;
    c.width = Math.round(320 * ratio);
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
    return { data: c.toDataURL('image/png'), ratio };
  } catch { return null; }
}

/** Crée un PDF balisé (titre, langue, structure de lecture) et le renvoie en octets. */
async function creerPdf(titre: string, auteur: string, paysage: boolean, remplir: (doc: Doc) => void): Promise<Uint8Array> {
  polices ??= Promise.all([charger(regular), charger(gras)]);
  const [n, b] = await polices;
  const doc = new PDFDocument({
    size: 'A4', layout: paysage ? 'landscape' : 'portrait', margin: 56, tagged: true, lang: 'fr-FR',
    displayTitle: true, pdfVersion: '1.7', info: { Title: titre, Author: auteur }, font: '', // pas de police standard : les deux nôtres sont embarquées
  });
  doc.registerFont('normal', n).registerFont('gras', b);
  const morceaux: Uint8Array[] = [];
  const fini = new Promise<Uint8Array>((ok, ko) => {
    doc.on('data', (c: Uint8Array) => morceaux.push(c));
    doc.on('error', ko);
    doc.on('end', () => {
      const total = new Uint8Array(morceaux.reduce((t, c) => t + c.length, 0));
      let i = 0;
      for (const c of morceaux) { total.set(c, i); i += c.length; }
      ok(total);
    });
  });
  remplir(doc);
  doc.end();
  return fini;
}

const decor = (doc: Doc, dessiner: () => void) => {
  doc.markContent('Artifact', { type: 'Layout' });
  doc.save();
  dessiner();
  doc.restore();
  doc.endMarkedContent();
};

export async function certificatPdf(s: Session, p: Participant): Promise<Uint8Array> {
  const m = s.marque;
  const logo = await logoPng(m.logo);
  return creerPdf(`Certificat de présence de ${nomComplet(p)}`, m.nom, true, (doc) => {
    const { width: L, height: H } = doc.page;
    const bande = 210;
    decor(doc, () => {
      doc.rect(0, 0, bande, H).fill(m.principale);
      doc.fillColor(m.clair).fillOpacity(0.35);
      for (let y = 18; y < H; y += 26) for (let x = 18; x < bande - 8; x += 26) doc.circle(x, y, 5.5);
      doc.fill().fillOpacity(1);
      doc.rect(bande, 0, 5, H).rect(bande + 9, 0, 5, H).fill('#ffc93c');
      doc.circle(bande / 2, H / 2, 58).fill(m.accent);
    });
    const racine = doc.struct('Document');
    doc.addStructure(racine);
    const x = bande + 60;
    const w = L - x - 56;
    const bloc = (type: string, texte: string, police: string, taille: number, y: number, couleur = '#1b2326') =>
      racine.add(doc.struct(type as 'P', {}, () => { doc.font(police).fontSize(taille).fillColor(couleur).text(texte, x, y, { width: w, lineGap: 2 }); }));
    if (logo) racine.add(doc.struct('Figure', { alt: m.nom }, () => { doc.image(logo.data, x, 52, { fit: [190, 46] }); }));
    else bloc('P', m.nom, 'gras', 20, 58, m.principale);
    bloc('H1', 'Certificat de présence', 'gras', 38, 136, m.principale);
    let y = 212;
    const suite = (type: string, texte: string, police: string, taille: number, apres: number, couleur?: string) => {
      bloc(type, texte, police, taille, y, couleur);
      y = doc.y + apres;
    };
    suite('P', nomComplet(p), 'gras', 28, 8);
    suite('P', 'a suivi la formation', 'normal', 15, 8);
    suite('P', s.formation, 'gras', 20, 14, m.principale);
    suite('P', `Le ${formaterDate(s.date)}. Durée : ${s.duree}. Animée par ${s.formateur}.`, 'normal', 14, 34);
    suite('P', m.signature, 'gras', 14, 0);
    bloc('P', 'Ce document atteste d\'une présence. Ce n\'est ni un diplôme, ni une certification.', 'normal', 11, H - 84, '#45555a');
    racine.end();
  });
}

export async function bilanPdf(s: Session): Promise<Uint8Array> {
  const m = s.marque;
  const logo = await logoPng(m.logo);
  return creerPdf(`Bilan de la formation : ${s.formation}`, m.nom, false, (doc) => {
    const racine = doc.struct('Document');
    doc.addStructure(racine);
    const ecrire = (type: string, texte: string, o: { gras?: boolean; taille?: number; couleur?: string; avant?: number; retrait?: number } = {}) => {
      const { taille = 12, avant = 6, retrait = 0 } = o;
      const x = 56 + retrait;
      const width = doc.page.width - 112 - retrait;
      doc.font(o.gras ? 'gras' : 'normal').fontSize(taille);
      const besoin = doc.heightOfString(texte, { width, lineGap: 2 }) + (type.startsWith('H') || o.gras ? 60 : 0);
      if (doc.y + avant + besoin > doc.page.height - 56) doc.addPage();
      else doc.y += avant;
      racine.add(doc.struct(type as 'P', {}, () => {
        doc.font(o.gras ? 'gras' : 'normal').fontSize(taille).fillColor(o.couleur ?? '#1b2326').text(texte, x, doc.y, { width, lineGap: 2 });
      }));
    };
    if (logo) {
      racine.add(doc.struct('Figure', { alt: m.nom }, () => { doc.image(logo.data, 56, 48, { fit: [170, 40] }); }));
      doc.y = 110;
    } else ecrire('P', m.nom, { gras: true, taille: 18, couleur: m.principale });
    ecrire('H1', 'Bilan de la formation', { gras: true, taille: 30, couleur: m.principale, avant: 14 });
    ecrire('P', s.formation, { gras: true, taille: 15 });
    ecrire('P', `Le ${formaterDate(s.date)}. Durée : ${s.duree}. Animée par ${s.formateur}. ${s.participants.length} personnes présentes.`);

    const quizRendus = s.participants.map((p) => bilanDe(s, p)).filter((b) => b.quiz);
    if (quizRendus.length) {
      const moyenne = quizRendus.reduce((t, b) => t + b.score, 0) / quizRendus.length;
      ecrire('H2', 'Quiz de fin, question par question', { gras: true, taille: 19, couleur: m.principale, avant: 22 });
      ecrire('P', `Score moyen : ${moyenne.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} sur ${quizFinal.length}, pour ${quizRendus.length} réponses.`);
      quizFinal.forEach((q, i) => {
        const justes = quizRendus.filter((b) => b.quiz![i].juste).length;
        ecrire('P', `${i + 1}. ${q.enonce}`, { gras: true, avant: 10 });
        ecrire('P', `${justes} bonnes réponses sur ${quizRendus.length}. Réponse attendue : ${q.choix![q.bonne!]}. ${q.explication}`, { avant: 2, retrait: 16 });
      });
    }
    ecrire('H2', 'Résultats par personne', { gras: true, taille: 19, couleur: m.principale, avant: 26 });
    s.participants.forEach((p) => {
      const b = bilanDe(s, p);
      ecrire('H3', nomComplet(p), { gras: true, taille: 15, avant: 18 });
      b.activites.forEach((a) => ecrire('P', `${a.titre} : ${a.resume}`, { avant: 3, retrait: 16 }));
      if (!b.quiz) ecrire('P', 'Quiz de fin : non rendu', { avant: 3, retrait: 16 });
      else {
        ecrire('P', `Quiz de fin : ${b.score} sur ${b.quiz.length}`, { gras: true, avant: 3, retrait: 16 });
        b.quiz.forEach((l, i) => { if (!l.juste) ecrire('P', `Question ${i + 1}, erreur : « ${l.donnee} » au lieu de « ${l.bonne} »`, { avant: 2, retrait: 32 }); });
      }
    });
    racine.end();
  });
}

export function excel(s: Session): Uint8Array {
  const activites = s.historique.filter((a) => a.type !== 'quiz');
  const bilans = s.participants.map((p) => ({ p, b: bilanDe(s, p) }));
  return classeur([
    {
      nom: 'Présence', largeurs: [18, 18, 22, 20, 24],
      lignes: [['Prénom', 'Nom', 'Date', 'Quiz de fin (sur 10)', 'Certificat de présence'],
        ...bilans.map(({ p, b }) => [p.prenom, p.nom, formaterDate(s.date), b.quiz ? b.score : 'Non rendu', s.certificats.includes(p.id) ? 'Délivré' : 'Non délivré'])],
    },
    {
      nom: 'Exercices', largeurs: [26, ...activites.map(() => 34)],
      lignes: [['Personne', ...activites.map((a) => a.titre)], ...bilans.map(({ p, b }) => [nomComplet(p), ...b.activites.map((a) => a.resume)])],
    },
    ...(dernierQuiz(s) ? [{
      nom: 'Quiz de fin', largeurs: [44, 30, ...bilans.map(() => 26)],
      lignes: [['Question', 'Réponse attendue', ...bilans.map(({ p }) => nomComplet(p))],
        ...quizFinal.map((q, i) => [q.enonce, q.choix![q.bonne!], ...bilans.map(({ b }) => (b.quiz ? `${b.quiz[i].juste ? 'Juste' : 'Erreur'} : ${b.quiz[i].donnee}` : 'Non rendu'))])],
    }] : []),
  ], s.marque.principale, s.marque.nom);
}

export const nomFichier = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Le kit pour l'organisme. Les adresses email n'y figurent jamais. */
export async function kitZip(s: Session): Promise<Uint8Array> {
  const f: Record<string, Uint8Array> = { 'Resultats.xlsx': excel(s), 'Bilan-de-la-formation.pdf': await bilanPdf(s) };
  for (const p of s.participants.filter((x) => s.certificats.includes(x.id))) {
    f[`Certificats-de-presence/${nomFichier(nomComplet(p))}.pdf`] = await certificatPdf(s, p);
  }
  // Le support exporté porte la marque Urbilog : il ne part jamais dans le kit d'une autre marque
  if (s.marque.id === 'urbilog') {
    const r = await fetch('/diaporama/demo.pdf').catch(() => null);
    if (r?.ok) f['Support-de-formation.pdf'] = new Uint8Array(await r.arrayBuffer());
  }
  f['Lisez-moi.txt'] = strToU8([
    `Formation : ${s.formation}`, `Date : ${formaterDate(s.date)}`, `Formateur : ${s.formateur}`, '',
    'Contenu du dossier :', ...Object.keys(f).map((n) => `- ${n}`), '',
    'Les adresses email des participants ne figurent dans aucun fichier.',
  ].join('\r\n'));
  return zipSync(f);
}

export function telecharger(donnees: Uint8Array | string, nom: string, type: string) {
  const url = URL.createObjectURL(new Blob([donnees as BlobPart], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = nom;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
}
