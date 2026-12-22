/**
 * Testeur de typographie : charge une police (système, Google Fonts ou fichier local),
 * mesure les confusions entre caractères dans un canevas et rend un verdict expliqué.
 */

type Niveau = 'ok' | 'attention' | 'ko';
interface Critere { cle: string; nom: string; niveau: Niveau; mesure: string; explication: string }
interface Analyse { police: string; trouvee: boolean; criteres: Critere[]; niveau: Niveau }

const TAILLE = 120;
const CORPS = 90;
const canevas = document.createElement('canvas');
canevas.width = TAILLE;
canevas.height = TAILLE;
const ctx = canevas.getContext('2d', { willReadFrequently: true })!;

const pile = (police: string, repli = 'monospace') => `"${police.replace(/"/g, '')}", ${repli}`;

/** Dessine un texte centré sur son encre et renvoie le masque binaire des pixels encrés. */
function masque(texte: string, police: string, miroir = false): Uint8Array {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, TAILLE, TAILLE);
  ctx.font = `${CORPS}px ${pile(police)}`;
  const m = ctx.measureText(texte);
  const x = TAILLE / 2 - (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2;
  if (miroir) { ctx.translate(TAILLE, 0); ctx.scale(-1, 1); }
  ctx.fillStyle = '#000';
  ctx.fillText(texte, x, 95);
  const donnees = ctx.getImageData(0, 0, TAILLE, TAILLE).data;
  const res = new Uint8Array(TAILLE * TAILLE);
  for (let i = 0; i < res.length; i++) res[i] = donnees[i * 4 + 3] > 128 ? 1 : 0;
  return res;
}

/** Recouvrement de deux masques (intersection sur union), de 0 à 1. */
function recouvrement(a: Uint8Array, b: Uint8Array): number {
  let inter = 0;
  let union = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] && b[i]) inter++;
    if (a[i] || b[i]) union++;
  }
  return union ? inter / union : 1;
}

const similarite = (x: string, y: string, police: string, miroir = false) =>
  recouvrement(masque(x, police), masque(y, police, miroir));

/** Une police est « trouvée » si son rendu diffère des polices de repli. */
function estDisponible(police: string): boolean {
  const essai = 'mmmmmmmmmlli10OQ';
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  return ['monospace', 'serif', 'sans-serif'].some((repli) => {
    ctx.font = `40px ${repli}`;
    const base = ctx.measureText(essai).width;
    ctx.font = `40px ${pile(police, repli)}`;
    return Math.abs(ctx.measureText(essai).width - base) > 0.5;
  });
}

const pourcent = (v: number) => `${Math.round(v * 100)} %`;

function analyser(police: string): Analyse {
  const trouvee = estDisponible(police);
  const criteres: Critere[] = [];

  // 1. I majuscule, l minuscule, chiffre 1
  const paires: [string, string][] = [['I', 'l'], ['I', '1'], ['l', '1'], ['l', '|']];
  const scores = paires.map(([a, b]) => ({ a, b, s: similarite(a, b, police) }));
  const pire = scores.reduce((m, x) => (x.s > m.s ? x : m));
  criteres.push({
    cle: 'il1',
    nom: 'I, l et 1',
    niveau: pire.s > 0.8 ? 'ko' : pire.s > 0.65 ? 'attention' : 'ok',
    mesure: `${pire.a} et ${pire.b} se recouvrent à ${pourcent(pire.s)}`,
    explication: pire.s > 0.8
      ? 'Ces caractères sont presque identiques : « Il » ou un mot de passe deviennent illisibles.'
      : 'Les caractères se distinguent par leur dessin (empattements, crochet, barre).',
  });

  // 2. O et 0
  const o0 = similarite('O', '0', police);
  criteres.push({
    cle: 'o0',
    nom: 'O et 0',
    niveau: o0 > 0.85 ? 'ko' : o0 > 0.72 ? 'attention' : 'ok',
    mesure: `recouvrement de ${pourcent(o0)}`,
    explication: o0 > 0.85
      ? 'La lettre O et le chiffre zéro se confondent : gênant pour les codes, références et adresses.'
      : 'Le zéro est plus étroit, barré ou pointé : il se distingue du O.',
  });

  // 3. rn et m
  const rnm = similarite('rn', 'm', police);
  criteres.push({
    cle: 'rnm',
    nom: 'rn et m',
    niveau: rnm > 0.8 ? 'ko' : rnm > 0.68 ? 'attention' : 'ok',
    mesure: `recouvrement de ${pourcent(rnm)}`,
    explication: rnm > 0.68
      ? 'Avec un espacement serré, « rn » peut être lu « m » (« modem » et « modern »).'
      : 'L\'espace entre r et n reste visible.',
  });

  // 4. Lettres miroirs : b et d, p et q
  const bd = similarite('b', 'd', police, true);
  const pq = similarite('p', 'q', police, true);
  const miroir = Math.max(bd, pq);
  criteres.push({
    cle: 'miroir',
    nom: 'b et d, p et q',
    niveau: miroir > 0.9 ? 'attention' : 'ok',
    mesure: `symétrie de ${pourcent(bd)} (b, d) et ${pourcent(pq)} (p, q)`,
    explication: miroir > 0.9
      ? 'Ces lettres sont des miroirs exacts l\'une de l\'autre : certaines personnes dyslexiques les inversent plus facilement.'
      : 'Les lettres ne sont pas de simples miroirs : chacune a sa forme propre.',
  });

  // 5. Hauteur d'x
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.font = `${CORPS}px ${pile(police)}`;
  const hx = ctx.measureText('x').actualBoundingBoxAscent;
  const hH = ctx.measureText('H').actualBoundingBoxAscent;
  const ratio = hH ? hx / hH : 0;
  criteres.push({
    cle: 'hx',
    nom: 'Hauteur d\'x',
    niveau: ratio < 0.6 ? 'ko' : ratio < 0.68 ? 'attention' : 'ok',
    mesure: `les minuscules font ${pourcent(ratio)} de la hauteur des capitales`,
    explication: ratio < 0.68
      ? 'Des minuscules petites rendent le texte moins lisible à taille égale, surtout en petit corps.'
      : 'Des minuscules généreuses : le texte reste lisible en petit corps.',
  });

  const niveau: Niveau = criteres.some((c) => c.niveau === 'ko') ? 'ko' : criteres.some((c) => c.niveau === 'attention') ? 'attention' : 'ok';
  return { police, trouvee, criteres, niveau };
}

/* ---------------- Chargement des polices ---------------- */

const googleChargees = new Set<string>();
async function chargerGoogle(nom: string): Promise<boolean> {
  if (!googleChargees.has(nom)) {
    googleChargees.add(nom);
    const lien = document.createElement('link');
    lien.rel = 'stylesheet';
    lien.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(nom).replace(/%20/g, '+')}:wght@400;700&display=swap`;
    const charge = new Promise<boolean>((ok) => { lien.onload = () => ok(true); lien.onerror = () => ok(false); });
    document.head.appendChild(lien);
    if (!(await charge)) { googleChargees.delete(nom); lien.remove(); return false; }
  }
  try {
    await document.fonts.load(`40px "${nom}"`, 'Il1O0rnmbdpqxH');
  } catch { return false; }
  return document.fonts.check(`40px "${nom}"`) && estDisponible(nom);
}

async function chargerFichier(fichier: File): Promise<string> {
  const nom = `Fichier ${fichier.name.replace(/\.[^.]+$/, '')}`;
  const face = new FontFace(nom, await fichier.arrayBuffer());
  await face.load();
  document.fonts.add(face);
  return nom;
}

/* ---------------- Interface ---------------- */

const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!;
const form = $<HTMLFormElement>('[data-formulaire]');
const elErreur = $('[data-erreur]');
const champNom = $<HTMLInputElement>('#nom-police');
const champFichier = $<HTMLInputElement>('#fichier-police');
const zoneVerdict = $('[data-zone-verdict]');
const zoneSpecimen = $('[data-zone-specimen]');
const texteSpecimen = $<HTMLInputElement>('#texte-specimen');
const tailleSpecimen = $<HTMLInputElement>('#taille-specimen');
let testee = '';

const LIBELLES: Record<Niveau, string> = { ok: 'Bon', attention: 'À surveiller', ko: 'Problème' };
const VERDICTS: Record<Niveau, string> = {
  ok: 'Bonne candidate pour du texte courant.',
  attention: 'Utilisable, avec des points à surveiller.',
  ko: 'Déconseillée pour du texte courant.',
};

form.querySelectorAll<HTMLInputElement>('input[name="source"]').forEach((r) => {
  r.addEventListener('change', () => {
    const fichier = r.value === 'fichier' && r.checked;
    $('[data-champ="nom"]').hidden = fichier;
    $('[data-champ="fichier"]').hidden = !fichier;
  });
});

function erreur(texte: string, champ?: HTMLElement) {
  elErreur.textContent = texte;
  champ?.setAttribute('aria-invalid', 'true');
  champ?.focus();
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  elErreur.textContent = '';
  champNom.removeAttribute('aria-invalid');
  champFichier.removeAttribute('aria-invalid');
  const source = (form.querySelector<HTMLInputElement>('input[name="source"]:checked')!).value;
  let nom = champNom.value.trim();

  if (source === 'fichier') {
    const f = champFichier.files?.[0];
    if (!f) return erreur('Choisissez un fichier de police.', champFichier);
    try { nom = await chargerFichier(f); } catch { return erreur('Ce fichier n\'a pas pu être lu comme une police. Formats acceptés : TTF, OTF, WOFF, WOFF2.', champFichier); }
  } else if (!nom) {
    return erreur('Saisissez le nom d\'une police.', champNom);
  } else if (source === 'google') {
    if (!(await chargerGoogle(nom))) return erreur(`La police « ${nom} » est introuvable sur Google Fonts. Vérifiez l'orthographe (exemple : Atkinson Hyperlegible).`, champNom);
  } else if (!estDisponible(nom)) {
    return erreur(`La police « ${nom} » n'est pas installée sur cet ordinateur. Essayez Google Fonts ou un fichier.`, champNom);
  }

  testee = nom;
  afficherVerdict(analyser(nom));
  zoneSpecimen.hidden = false;
  await comparer();
  zoneVerdict.focus();
});

function afficherVerdict(a: Analyse) {
  zoneVerdict.hidden = false;
  $('[data-nom-teste]').textContent = a.police;
  const v = $('[data-verdict]');
  v.className = `typo-verdict est-${a.niveau}`;
  v.innerHTML = '';
  const p = document.createElement('p');
  p.innerHTML = '<strong></strong>';
  p.querySelector('strong')!.textContent = VERDICTS[a.niveau];
  v.appendChild(p);

  const liste = $('[data-criteres]');
  liste.innerHTML = '';
  a.criteres.forEach((c) => {
    const li = document.createElement('li');
    const fort = document.createElement('strong');
    fort.textContent = `${LIBELLES[c.niveau]} :`;
    li.append(fort, ` ${c.nom}, ${c.mesure}. ${c.explication}`);
    liste.appendChild(li);
  });
}

async function comparer() {
  const refs = Array.from(document.querySelectorAll<HTMLInputElement>('.typo-references input:checked'));
  const polices: string[] = [testee];
  for (const r of refs) {
    if (r.value === testee) continue;
    if (r.dataset.source === 'google' && !(await chargerGoogle(r.value))) continue;
    if (r.dataset.source === 'systeme' && !estDisponible(r.value)) continue;
    polices.push(r.value);
  }

  const specimens = $('[data-specimens]');
  specimens.innerHTML = '';
  const tableau = $('[data-tableau]');
  tableau.innerHTML = '';
  polices.forEach((police, i) => {
    const fig = document.createElement('figure');
    fig.className = `typo-specimen${i === 0 ? ' est-testee' : ''}`;
    const legende = document.createElement('figcaption');
    legende.textContent = i === 0 ? `${police} (police testée)` : police;
    const texte = document.createElement('p');
    texte.className = 'typo-specimen__texte';
    texte.style.fontFamily = pile(police, 'sans-serif');
    texte.textContent = texteSpecimen.value;
    fig.append(legende, texte);
    specimens.appendChild(fig);

    const a = analyser(police);
    const tr = document.createElement('tr');
    const th = document.createElement('th');
    th.scope = 'row';
    th.textContent = police;
    tr.appendChild(th);
    for (const c of [...a.criteres.map((x) => x.niveau), a.niveau]) {
      const td = document.createElement('td');
      td.textContent = LIBELLES[c];
      tr.appendChild(td);
    }
    tableau.appendChild(tr);
  });
  majTaille();
}

function majTaille() {
  $('[data-taille-valeur]').textContent = tailleSpecimen.value;
  document.querySelectorAll<HTMLElement>('.typo-specimen__texte').forEach((t) => { t.style.fontSize = `${tailleSpecimen.value}px`; });
}

tailleSpecimen.addEventListener('input', majTaille);
texteSpecimen.addEventListener('input', () => {
  document.querySelectorAll<HTMLElement>('.typo-specimen__texte').forEach((t) => { t.textContent = texteSpecimen.value; });
});
document.querySelectorAll<HTMLInputElement>('.typo-references input').forEach((c) => c.addEventListener('change', () => { if (testee) comparer(); }));
