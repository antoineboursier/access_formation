/**
 * Parcours du combattant : un tunnel d'achat en cinq étapes,
 * chacune associant une situation de handicap à un défaut de conception.
 */
import { Simulateur } from './simulations';
import { annoncer } from './vocalisation';

type Resultat = 'Réussie' | 'Passée (aide du formateur)' | 'Abandon' | 'Non atteinte';

interface Etape {
  consigne: string;
  situation: string;
  demarrer: (scene: HTMLElement, sim: Simulateur) => void;
}

const $ = <T extends HTMLElement>(sel: string, racine: ParentNode = document) => racine.querySelector<T>(sel)!;

const ecrans = {
  intro: $('[data-ecran="intro"]'),
  jeu: $('[data-ecran="jeu"]'),
  fin: $('[data-ecran="fin"]'),
};
const elProgression = $('[data-progression]');
const elTitre = $<HTMLHeadingElement>('[data-titre-etape]');
const elSituation = $('[data-situation]');
const elConsigne = $('[data-consigne]');
const elRetour = $('[data-retour]');
const boutonPasser = $<HTMLButtonElement>('[data-passer]');
const titres = ['Choisir son panier', 'Saisir le code promo', 'Remplir la livraison', 'Prouver que vous êtes humain', 'Payer'];

let courante = 0;
let erreurs = [0, 0, 0, 0, 0];
let resultats: Resultat[] = [];
let sim: Simulateur | null = null;
let minuterie = 0;
const simulateurs = new Map<HTMLElement, Simulateur>();

const scene = (n: number) => $(`[data-etape="${n}"]`);

function retour(texte: string, ok = false) {
  elRetour.textContent = texte;
  elRetour.classList.toggle('est-ok', ok);
  elRetour.classList.toggle('est-ko', !ok);
}

function erreur(texte: string) {
  erreurs[courante - 1]++;
  retour(texte);
  if (erreurs[courante - 1] >= 2) boutonPasser.hidden = false;
}

function reussite(texte: string) {
  resultats[courante - 1] = 'Réussie';
  retour(texte, true);
  window.setTimeout(() => (courante < 5 ? lancer(courante + 1) : terminer()), 1800);
}

/* ---------------- Étapes ---------------- */

const etapes: Etape[] = [
  {
    situation: 'Vous voyez mal le rouge et le vert (deutéranopie).',
    consigne: 'Ajoutez au panier le panier pour chien de coloris rouge brique.',
    demarrer: (s, simu) => {
      simu.definirDaltonisme('deuteranopie');
      s.addEventListener('acme-ajout', (e) => {
        if (courante !== 1) return;
        const { coloris } = (e as CustomEvent).detail;
        if (coloris === 'rouge') reussite('Bravo, c\'était bien le rouge brique. Vous avez eu de la chance, ou vous avez compté les pastilles ?');
        else erreur('Raté : ce n\'est pas le rouge brique. Le panier part pourtant dans votre commande…');
      });
    },
  },
  {
    situation: 'Les lettres se mélangent quand vous lisez (simulation exagérée de dyslexie).',
    consigne: 'Recopiez votre code promo personnel dans le champ, puis validez.',
    demarrer: (s, simu) => {
      simu.activer('dyslexie');
      $('[data-formulaire="2"]', s).addEventListener('submit', (e) => {
        e.preventDefault();
        if (courante !== 2) return;
        const champ = $<HTMLInputElement>('input', e.currentTarget as HTMLElement);
        const valeur = champ.value.toLowerCase().replace(/\s/g, '');
        if (valeur === 'dbqp-pdbq' || valeur === 'dbqppdbq') reussite('Code accepté. Il vous a fallu combien d\'essais ?');
        else if (!valeur) erreur('Le champ est vide. Quel champ, d\'ailleurs ? Il n\'a pas d\'étiquette.');
        else erreur('Code invalide. Le site ne dit pas quelle lettre est fausse.');
      });
    },
  },
  {
    situation: 'Vous êtes facilement distrait et le stress monte vite (troubles de l\'attention, anxiété).',
    consigne: 'Remplissez l\'adresse de livraison et continuez. Livraison à : Camille Martin, 12 rue des Lilas, 59000 Lille.',
    demarrer: (s, simu) => {
      simu.activer('attention');
      simu.activer('anxiete');
      const form = $<HTMLFormElement>('[data-formulaire="3"]', s);
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (courante !== 3) return;
        const champs = Array.from(form.querySelectorAll<HTMLInputElement>('input'));
        let valide = true;
        champs.forEach((c) => {
          const ok = c.name === 'cp' ? /^\d{5}$/.test(c.value.trim()) : c.value.trim().length > 1;
          c.classList.toggle('est-invalide', !ok);
          if (!ok) valide = false;
        });
        $('[data-erreur3]', form).hidden = valide;
        if (valide) reussite('Adresse enregistrée. Respirez.');
        else erreur('Le formulaire refuse de continuer. Il affiche « Erreur » et colore des bordures en rouge, sans dire quoi corriger.');
      });
    },
  },
  {
    situation: 'Vos mains tremblent (tremblements, par exemple liés à la maladie de Parkinson).',
    consigne: 'Faites glisser la pièce orange exactement dans le cercle en pointillés. Au clavier ? Essayez.',
    demarrer: (s) => {
      const zone = $('[data-captcha]', s);
      const piece = $('[data-captcha-piece]', s);
      const cible = $('[data-captcha-cible]', s);
      const largeur = zone.clientWidth;
      const xCible = Math.round(largeur * (0.55 + Math.random() * 0.25));
      cible.style.left = `${xCible}px`;
      piece.style.left = '8px';
      let glisse = false;
      let origine = 0;
      let depart = 8;
      let x = 8;
      const reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const trembler = () => (reduit ? 0 : (Math.random() - 0.5) * 34 + Math.sin(performance.now() / 33) * 10);

      piece.addEventListener('pointerdown', (e) => {
        if (courante !== 4) return;
        glisse = true;
        origine = e.clientX;
        depart = x;
        piece.setPointerCapture(e.pointerId);
      });
      piece.addEventListener('pointermove', (e) => {
        if (!glisse) return;
        x = Math.min(Math.max(depart + e.clientX - origine + trembler(), 0), largeur - piece.offsetWidth);
        piece.style.left = `${x}px`;
      });
      const lacher = () => {
        if (!glisse) return;
        glisse = false;
        x = Math.min(Math.max(x + trembler(), 0), largeur - piece.offsetWidth);
        piece.style.left = `${x}px`;
        if (Math.abs(x - xCible) <= 5) reussite('Vérification réussie. Combien d\'essais pour un simple glisser ?');
        else {
          erreur(`Échec de la vérification (écart de ${Math.round(Math.abs(x - xCible))} pixels). Recommencez.`);
          window.setTimeout(() => { x = 8; piece.style.left = '8px'; }, 500);
        }
      };
      piece.addEventListener('pointerup', lacher);
      piece.addEventListener('pointercancel', lacher);
    },
  },
  {
    situation: 'Vous êtes aveugle et utilisez un lecteur d\'écran.',
    consigne: 'Validez le paiement. L\'écran est éteint : avancez avec Tab et écoutez (lisez) ce que dit le lecteur d\'écran.',
    demarrer: (s) => {
      const sousTitre = $('[data-p5-annonce]', s);
      s.addEventListener('focusin', (e) => {
        sousTitre.textContent = annoncer(e.target as Element).texte;
      });
      $('[data-lien-mort]', s).addEventListener('click', (e) => {
        e.preventDefault();
        sousTitre.textContent = 'En savoir plus… sur quoi ? Le lien ne le dit pas.';
      });
      s.querySelectorAll<HTMLButtonElement>('[data-p5]').forEach((b) => {
        b.addEventListener('click', () => {
          if (courante !== 5) return;
          if (b.dataset.p5 === 'payer') reussite('Paiement validé. C\'était le second bouton « bouton ».');
          else erreur('Commande annulée ! Ce bouton était une croix rouge. Le lecteur d\'écran disait seulement « bouton ».');
        });
      });
    },
  },
];

const demarrees = new Set<number>();
let depart = 0;

function lancer(n: number) {
  sim?.toutArreter();
  window.clearTimeout(minuterie);
  for (let i = 1; i <= 5; i++) scene(i).hidden = i !== n;
  courante = n;
  const etape = etapes[n - 1];
  const s = scene(n);
  if (!simulateurs.has(s)) simulateurs.set(s, new Simulateur(s));
  sim = simulateurs.get(s)!;

  elProgression.textContent = `Étape ${n} sur 5`;
  elTitre.textContent = titres[n - 1];
  elSituation.textContent = etape.situation;
  elConsigne.textContent = etape.consigne;
  elRetour.textContent = '';
  boutonPasser.hidden = true;
  // Le privilège de formation devient disponible au bout de 40 secondes, ou après deux erreurs
  minuterie = window.setTimeout(() => { boutonPasser.hidden = false; }, 40000);

  if (!demarrees.has(n)) {
    demarrees.add(n);
    etape.demarrer(s, sim);
  } else {
    // Les écouteurs sont déjà posés : on ne relance que les simulations
    if (n === 1) sim.definirDaltonisme('deuteranopie');
    if (n === 2) sim.activer('dyslexie');
    if (n === 3) { sim.activer('attention'); sim.activer('anxiete'); }
  }
  elTitre.focus();
}

function terminer(abandon = false) {
  sim?.toutArreter();
  window.clearTimeout(minuterie);
  if (abandon) resultats[courante - 1] = 'Abandon';
  ecrans.jeu.hidden = true;
  ecrans.fin.hidden = false;

  for (let i = 1; i <= 5; i++) {
    $(`[data-resultat="${i}"]`).textContent = resultats[i - 1] ?? 'Non atteinte';
    $(`[data-erreurs="${i}"]`).textContent = String(erreurs[i - 1]);
  }
  const reussies = resultats.filter((r) => r === 'Réussie').length;
  const total = erreurs.reduce((a, b) => a + b, 0);
  $('[data-bilan]').textContent = abandon
    ? `Vous avez abandonné à l'étape ${courante}, avec ${total} erreur${total > 1 ? 's' : ''}. La commande n'est jamais arrivée : Acme Corp a perdu une cliente ou un client, sans même le savoir.`
    : `Vous avez franchi ${reussies} étape${reussies > 1 ? 's' : ''} sur 5 par vous-même, avec ${total} erreur${total > 1 ? 's' : ''}. Dans la vraie vie, il n'y a pas de bouton « passer cette étape ».`;
  // Remonté dans la session en direct, s'il y en a une (src/session/suivi.ts)
  window.dispatchEvent(new CustomEvent('parcours-termine', { detail: { reussies, erreurs: total, temps: Math.round(performance.now() - depart) } }));
  $('[data-titre-fin]').focus();
}

/* ---------------- Commandes ---------------- */

$('[data-commencer]').addEventListener('click', () => {
  ecrans.intro.hidden = true;
  ecrans.jeu.hidden = false;
  depart = performance.now();
  lancer(1);
});

boutonPasser.addEventListener('click', () => {
  resultats[courante - 1] = 'Passée (aide du formateur)';
  if (courante < 5) lancer(courante + 1);
  else terminer();
});

$('[data-abandonner]').addEventListener('click', () => terminer(true));

$('[data-recommencer]').addEventListener('click', () => {
  erreurs = [0, 0, 0, 0, 0];
  resultats = [];
  courante = 0;
  document.querySelectorAll<HTMLInputElement>('.parcours-scene input[type="text"]').forEach((c) => {
    c.value = '';
    c.classList.remove('est-invalide');
  });
  ecrans.fin.hidden = true;
  ecrans.intro.hidden = false;
  $('[data-commencer]').focus();
});

// Échap coupe les animations de l'étape en cours (WCAG 2.2.2), sans quitter le parcours
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || ecrans.jeu.hidden || !sim) return;
  sim.desactiver('attention');
  sim.desactiver('anxiete');
  sim.desactiver('dyslexie');
  retour('Animations arrêtées. L\'obstacle de conception, lui, est toujours là.');
});
