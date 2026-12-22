/**
 * Simulations de situations de handicap, appliquées à un conteneur.
 * Utilisé par le simulateur et par le parcours du combattant.
 *
 * Ce sont des approximations pédagogiques : elles font ressentir un obstacle,
 * elles ne reproduisent pas l'expérience réelle d'une personne handicapée.
 */
import { vueLecteur } from './vocalisation';

export type Daltonisme = 'protanopie' | 'deuteranopie' | 'tritanopie' | 'achromatopsie';
export type NomSimulation =
  | 'daltonisme' | 'flou' | 'cataracte' | 'tunnel' | 'dmla'
  | 'cecite' | 'dyslexie' | 'attention' | 'anxiete' | 'tremblements';

const MATRICES: Record<Exclude<Daltonisme, 'achromatopsie'>, string> = {
  protanopie: '0.567 0.433 0 0 0  0.558 0.442 0 0 0  0 0.242 0.758 0 0  0 0 0 1 0',
  deuteranopie: '0.625 0.375 0 0 0  0.7 0.3 0 0 0  0 0.3 0.7 0 0  0 0 0 1 0',
  tritanopie: '0.95 0.05 0 0 0  0 0.433 0.567 0 0  0 0.475 0.525 0 0  0 0 0 1 0',
};

const mouvementReduit = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
  document.documentElement.dataset.animations === 'off';

const hasard = (min: number, max: number) => min + Math.random() * (max - min);
const auHasard = <T,>(liste: T[]): T => liste[Math.floor(Math.random() * liste.length)];

let filtresInjectes = false;
function injecterFiltres() {
  if (filtresInjectes) return;
  filtresInjectes = true;
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  const defs = document.createElementNS(ns, 'defs');
  for (const [nom, valeurs] of Object.entries(MATRICES)) {
    const f = document.createElementNS(ns, 'filter');
    f.id = `sim-${nom}`;
    f.setAttribute('color-interpolation-filters', 'linearRGB');
    const m = document.createElementNS(ns, 'feColorMatrix');
    m.setAttribute('type', 'matrix');
    m.setAttribute('values', valeurs);
    f.appendChild(m);
    defs.appendChild(f);
  }
  svg.appendChild(defs);
  document.body.appendChild(svg);
}

export class Simulateur {
  private actives = new Map<NomSimulation, () => void>();
  private daltonisme: Daltonisme | null = null;
  private calque: HTMLElement;
  private centre = { x: 0, y: 0 };

  constructor(private cible: HTMLElement, private surChangement?: () => void) {
    injecterFiltres();
    cible.classList.add('sim-cible');
    this.calque = document.createElement('div');
    this.calque.className = 'sim-calque';
    this.calque.setAttribute('aria-hidden', 'true');
    cible.appendChild(this.calque);

    // Le centre des simulations de vision suit le pointeur et le focus
    cible.addEventListener('pointermove', (e) => this.deplacerCentre(e.clientX, e.clientY));
    cible.addEventListener('focusin', (e) => {
      const r = (e.target as HTMLElement).getBoundingClientRect();
      this.deplacerCentre(r.left + r.width / 2, r.top + r.height / 2);
    });
  }

  get nombre() { return this.actives.size + (this.daltonisme ? 1 : 0); }
  estActive(nom: NomSimulation) { return nom === 'daltonisme' ? this.daltonisme !== null : this.actives.has(nom); }

  private deplacerCentre(clientX: number, clientY: number) {
    const r = this.cible.getBoundingClientRect();
    this.centre = { x: clientX - r.left, y: clientY - r.top };
    this.cible.style.setProperty('--sim-x', `${this.centre.x}px`);
    this.cible.style.setProperty('--sim-y', `${this.centre.y}px`);
  }

  private majFiltres() {
    const f: string[] = [];
    if (this.daltonisme === 'achromatopsie') f.push('grayscale(1)');
    else if (this.daltonisme) f.push(`url(#sim-${this.daltonisme})`);
    if (this.actives.has('flou')) f.push('blur(2.5px)');
    if (this.actives.has('cataracte')) f.push('blur(1.6px) sepia(0.55) contrast(0.65) brightness(1.08)');
    this.cible.style.filter = f.join(' ');
    this.cible.classList.toggle('sim-tunnel', this.actives.has('tunnel'));
    this.cible.classList.toggle('sim-dmla', this.actives.has('dmla'));
  }

  definirDaltonisme(type: Daltonisme | null) {
    this.daltonisme = type;
    this.majFiltres();
    this.surChangement?.();
  }

  activer(nom: Exclude<NomSimulation, 'daltonisme'>) {
    if (this.actives.has(nom)) return;
    let arret: () => void = () => {};
    switch (nom) {
      case 'flou':
      case 'cataracte':
      case 'tunnel':
      case 'dmla':
        arret = () => {};
        break;
      case 'cecite':
        vueLecteur(this.cible, true);
        arret = () => vueLecteur(this.cible, false);
        break;
      case 'dyslexie': arret = this.dyslexie(); break;
      case 'attention': arret = this.attention(); break;
      case 'anxiete': arret = this.anxiete(); break;
      case 'tremblements': arret = this.tremblements(); break;
    }
    this.actives.set(nom, arret);
    this.majFiltres();
    this.surChangement?.();
  }

  desactiver(nom: NomSimulation) {
    if (nom === 'daltonisme') { this.definirDaltonisme(null); return; }
    const arret = this.actives.get(nom);
    if (!arret) return;
    arret();
    this.actives.delete(nom);
    this.majFiltres();
    this.surChangement?.();
  }

  toutArreter() {
    [...this.actives.keys()].forEach((n) => this.desactiver(n));
    this.definirDaltonisme(null);
  }

  /* ---------------- Dyslexie : les lettres se mélangent ---------------- */
  private dyslexie(): () => void {
    const miroirs: Record<string, string> = { b: 'd', d: 'b', p: 'q', q: 'p', m: 'n', n: 'm', u: 'n' };
    const brouiller = (mot: string) => {
      const lettres = [...mot];
      if (lettres.length > 3) {
        const milieu = lettres.slice(1, -1);
        for (let i = milieu.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [milieu[i], milieu[j]] = [milieu[j], milieu[i]];
        }
        lettres.splice(1, milieu.length, ...milieu);
      }
      return lettres.map((c) => (miroirs[c] && Math.random() < 0.6 ? miroirs[c] : c)).join('');
    };

    // Découpe les textes en mots
    const remplacements: { span: HTMLElement; original: string }[] = [];
    const mots: HTMLElement[] = [];
    const marcheur = document.createTreeWalker(this.cible, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => {
        const p = n.parentElement;
        if (!p || !n.textContent?.trim()) return NodeFilter.FILTER_REJECT;
        if (p.closest('script, style, option, textarea, .sim-calque, .sim-ui, .vue-lecteur__alt')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    const noeuds: Text[] = [];
    while (marcheur.nextNode()) noeuds.push(marcheur.currentNode as Text);
    noeuds.forEach((n) => {
      const original = n.textContent ?? '';
      const span = document.createElement('span');
      span.className = 'sim-texte';
      original.split(/(\s+)/).forEach((morceau) => {
        if (/^\s+$/.test(morceau) || morceau === '') { span.append(morceau); return; }
        const m = document.createElement('span');
        m.className = 'sim-mot';
        m.dataset.mot = morceau;
        m.textContent = morceau;
        span.appendChild(m);
        if (/[a-zà-ÿ]{3,}/i.test(morceau)) mots.push(m);
      });
      n.replaceWith(span);
      remplacements.push({ span, original });
    });

    let minuterie = 0;
    if (mouvementReduit()) {
      mots.forEach((m) => { if (Math.random() < 0.35) m.textContent = brouiller(m.dataset.mot!); });
    } else {
      minuterie = window.setInterval(() => {
        for (let i = 0; i < Math.max(4, mots.length / 25); i++) {
          const m = auHasard(mots);
          m.textContent = brouiller(m.dataset.mot!);
          window.setTimeout(() => { m.textContent = m.dataset.mot!; }, hasard(400, 1200));
        }
      }, 300);
    }
    return () => {
      window.clearInterval(minuterie);
      remplacements.forEach(({ span, original }) => span.replaceWith(document.createTextNode(original)));
    };
  }

  /* ---------------- Troubles de l'attention : distractions ---------------- */
  private attention(): () => void {
    const distractions = [
      '🔔 Nouvelle notification', '📱 Vous avez 3 messages', '🎵', '✨ Nouveau !', '🦋', '📣 Vu à la télé',
      '🍕 Il est bientôt midi', '⚽ But !', '💡 Au fait, avez-vous fermé la fenêtre ?', '🐦', '🛎️ Ding !',
      '🎁 Cadeau surprise', '📺 Épisode suivant dans 5 s', '🤔 Et si on changeait de canapé ?',
    ];
    const reduit = mouvementReduit();
    const apparaitre = () => {
      if (this.calque.querySelectorAll('.sim-distraction').length >= 6) return;
      const d = document.createElement('div');
      d.className = `sim-distraction${reduit ? '' : ' sim-distraction--bouge'}`;
      d.textContent = auHasard(distractions);
      d.style.left = `${hasard(2, 75)}%`;
      d.style.top = `${hasard(this.cible.scrollTop, Math.max(this.cible.scrollHeight - 80, 200))}px`;
      d.style.setProperty('--rot', `${hasard(-12, 12)}deg`);
      this.calque.appendChild(d);
      window.setTimeout(() => d.remove(), hasard(2500, 5000));
    };
    // Des mots de la page qui attirent l'œil (pulsation lente, moins de 3 par seconde)
    const surligner = () => {
      const textes = Array.from(this.cible.querySelectorAll<HTMLElement>('p, li, h2, h3, a, label'));
      if (!textes.length) return;
      const t = auHasard(textes);
      t.classList.add('sim-attire');
      window.setTimeout(() => t.classList.remove('sim-attire'), 1600);
    };
    const m1 = window.setInterval(apparaitre, 1400);
    const m2 = window.setInterval(surligner, 900);
    apparaitre();
    return () => {
      window.clearInterval(m1);
      window.clearInterval(m2);
      this.calque.querySelectorAll('.sim-distraction').forEach((d) => d.remove());
      this.cible.querySelectorAll('.sim-attire').forEach((d) => d.classList.remove('sim-attire'));
    };
  }

  /* ---------------- Surcharge anxieuse : pression permanente ---------------- */
  private anxiete(): () => void {
    const ui = document.createElement('div');
    ui.className = 'sim-ui sim-anxiete';
    ui.setAttribute('aria-hidden', 'true');
    ui.innerHTML = `
      <div class="sim-anxiete__minuteur">Votre panier expire dans <strong data-m>04:59</strong></div>
      <div class="sim-anxiete__stock">Plus que <strong data-s>5</strong> en stock !</div>
      <div class="sim-anxiete__vues"><strong data-v>14</strong> personnes regardent cet article</div>
      <div class="sim-anxiete__toasts" data-t></div>`;
    this.cible.prepend(ui);
    this.cible.classList.add('sim-anxiete-actif');
    let reste = 299;
    let stock = 5;
    const minuteur = ui.querySelector<HTMLElement>('[data-m]')!;
    const elStock = ui.querySelector<HTMLElement>('[data-s]')!;
    const vues = ui.querySelector<HTMLElement>('[data-v]')!;
    const toasts = ui.querySelector<HTMLElement>('[data-t]')!;
    const villes = ['Lyon', 'Lille', 'Nantes', 'Rennes', 'Bordeaux', 'Metz', 'Brest', 'Nice'];
    const prenoms = ['Marie', 'Paul', 'Inès', 'Hugo', 'Léa', 'Karim', 'Chloé', 'Tom'];

    const m1 = window.setInterval(() => {
      reste = Math.max(reste - 1, 0);
      minuteur.textContent = `0${Math.floor(reste / 60)}:${String(reste % 60).padStart(2, '0')}`;
      if (reste % 3 === 0) vues.textContent = String(Math.floor(hasard(9, 41)));
    }, 1000);
    const m2 = window.setInterval(() => {
      stock = Math.max(stock - 1, 1);
      elStock.textContent = String(stock);
    }, 7000);
    const m3 = window.setInterval(() => {
      const t = document.createElement('p');
      t.className = 'sim-toast';
      t.textContent = `${auHasard(prenoms)}, à ${auHasard(villes)}, vient d'acheter cet article.`;
      toasts.appendChild(t);
      while (toasts.children.length > 3) toasts.firstElementChild?.remove();
      window.setTimeout(() => t.remove(), 6000);
    }, 3500);

    return () => {
      [m1, m2, m3].forEach((m) => window.clearInterval(m));
      ui.remove();
      this.cible.classList.remove('sim-anxiete-actif');
    };
  }

  /* ---------------- Tremblements : le pointeur ne tient pas en place ---------------- */
  private tremblements(): () => void {
    const curseur = document.createElement('div');
    curseur.className = 'sim-curseur';
    this.calque.appendChild(curseur);
    this.cible.classList.add('sim-tremble');
    let souris = { x: -100, y: -100 };
    let reel = { x: -100, y: -100 };
    let t0 = performance.now();
    let frame = 0;
    let enCours = true;

    const suivre = (e: PointerEvent) => {
      const r = this.cible.getBoundingClientRect();
      souris = { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const boucle = (t: number) => {
      const s = (t - t0) / 1000;
      // Tremblement de 4 à 6 Hz, amplitude variable, plus quelques à-coups
      const amp = 14 + 8 * Math.sin(s * 0.7);
      const dx = amp * (Math.sin(s * 2 * Math.PI * 4.7) + 0.5 * Math.sin(s * 2 * Math.PI * 6.3 + 1)) + hasard(-4, 4);
      const dy = amp * (Math.cos(s * 2 * Math.PI * 5.1) + 0.5 * Math.sin(s * 2 * Math.PI * 3.9 + 2)) + hasard(-4, 4);
      reel = { x: souris.x + dx, y: souris.y + dy };
      curseur.style.transform = `translate(${reel.x}px, ${reel.y}px)`;
      if (enCours) frame = requestAnimationFrame(boucle);
    };
    frame = requestAnimationFrame(boucle);

    let renvoi = false;
    const intercepter = (e: MouseEvent) => {
      if (renvoi) return;
      // Le clic réel est remplacé par un clic à la position du pointeur tremblant
      e.preventDefault();
      e.stopPropagation();
      const r = this.cible.getBoundingClientRect();
      const cibleReelle = document.elementFromPoint(r.left + reel.x, r.top + reel.y) as HTMLElement | null;
      if (!cibleReelle || !this.cible.contains(cibleReelle)) return;
      renvoi = true;
      const controle = cibleReelle.closest<HTMLElement>('a, button, input, select, label, textarea, summary') ?? cibleReelle;
      if (controle.matches('input[type="text"], input[type="search"], input[type="email"], input[type="number"], select, textarea')) controle.focus();
      else controle.click();
      renvoi = false;
    };
    const bloquer = (e: MouseEvent) => { if (!renvoi) e.preventDefault(); };
    this.cible.addEventListener('pointermove', suivre);
    this.cible.addEventListener('click', intercepter, true);
    this.cible.addEventListener('mousedown', bloquer, true);

    return () => {
      enCours = false;
      cancelAnimationFrame(frame);
      curseur.remove();
      this.cible.classList.remove('sim-tremble');
      this.cible.removeEventListener('pointermove', suivre);
      this.cible.removeEventListener('click', intercepter, true);
      this.cible.removeEventListener('mousedown', bloquer, true);
      t0 = 0;
    };
  }
}
