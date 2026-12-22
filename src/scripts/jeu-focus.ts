/**
 * Moteur du jeu de focus.
 * Toutes les règles d'un niveau sont lues dans le HTML (data-*), pour que
 * le code reste inspectable par les participant·es.
 */

const CLE_TEMPS = 'af-focus-temps';

const plateau = document.querySelector<HTMLElement>('.plateau');

if (plateau) {
  const numero = Number(plateau.dataset.niveau);
  const suivant = plateau.dataset.suivant ?? '/focus/fin/';
  const tuiles = Array.from(plateau.querySelectorAll<HTMLButtonElement>('.tuile'));
  const depart = tuiles.find((t) => t.dataset.type === 'depart')!;
  const annonce = document.querySelector<HTMLElement>('.annonce')!;
  const aideSouris = document.querySelector<HTMLElement>('.aide-souris')!;
  const chronoEl = plateau.querySelector<HTMLElement>('.score__chrono')!;

  /* ---------- Annonces pour les technologies d'assistance ---------- */
  const annoncer = (texte: string) => {
    annonce.textContent = '';
    window.setTimeout(() => { annonce.textContent = texte; }, 50);
  };

  /* ---------- Chronomètre ---------- */
  let debut = 0;
  let ecoule = 0;
  let enCours = false;
  let frame = 0;
  const formater = (ms: number) => {
    const m = Math.floor(ms / 60000);
    const s = Math.floor((ms % 60000) / 1000);
    const c = Math.floor((ms % 1000) / 10);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(c).padStart(2, '0')}`;
  };
  const tic = () => {
    ecoule = performance.now() - debut;
    chronoEl.textContent = formater(ecoule);
    if (enCours) frame = requestAnimationFrame(tic);
  };
  const demarrer = () => {
    if (enCours || ecoule > 0) return;
    enCours = true;
    debut = performance.now();
    frame = requestAnimationFrame(tic);
  };
  const arreter = () => {
    enCours = false;
    cancelAnimationFrame(frame);
    ecoule = performance.now() - debut;
    chronoEl.textContent = formater(ecoule);
  };

  plateau.addEventListener('focusin', (e) => {
    if (e.target !== depart && document.hasFocus()) demarrer();
  });

  /* ---------- Souris désactivée ---------- */
  plateau.addEventListener('mousedown', (e) => {
    e.preventDefault();
    aideSouris.hidden = false;
  });

  /* ---------- Validation ---------- */
  let termine = false;
  const gagner = (tuile: HTMLButtonElement) => {
    if (termine) return;
    termine = true;
    arreter();
    tuile.classList.add('est-gagnee');
    try {
      const temps = JSON.parse(sessionStorage.getItem(CLE_TEMPS) || '{}');
      temps[numero] = Math.round(ecoule);
      sessionStorage.setItem(CLE_TEMPS, JSON.stringify(temps));
    } catch { /* stockage indisponible : on continue sans score */ }
    annoncer(`Bravo, niveau ${numero} réussi en ${formater(ecoule)}.`);
    // Pour le futur module de sessions en direct (docs/sessions-live.md)
    window.dispatchEvent(new CustomEvent('focus-niveau-reussi', { detail: { niveau: numero, temps: Math.round(ecoule) } }));
    window.setTimeout(() => { window.location.href = suivant; }, 700);
  };
  const rater = (tuile: HTMLButtonElement) => {
    tuile.classList.remove('est-erreur');
    void tuile.offsetWidth; // relance l'animation
    tuile.classList.add('est-erreur');
    window.setTimeout(() => tuile.classList.remove('est-erreur'), 700);
    annoncer('Raté, ce n\'est pas la bonne case.');
  };

  tuiles.forEach((tuile) => {
    tuile.addEventListener('click', () => {
      if (tuile.dataset.type === 'arrivee') gagner(tuile);
      else if (tuile.dataset.type !== 'depart') rater(tuile);
    });
  });

  /* ---------- Lueur de départ (niveau 2) : une seule, sans clignotement ---------- */
  if (plateau.hasAttribute('data-lueur')) {
    plateau.classList.add('est-lueur');
    window.setTimeout(() => plateau.classList.remove('est-lueur'), 1200);
  }

  /* ---------- Piège : la tuile suivante renvoie le focus (niveau 7) ---------- */
  tuiles.forEach((tuile, i) => {
    if (tuile.dataset.type !== 'piege') return;
    const apres = tuiles[i + 1];
    apres?.addEventListener('focus', () => tuile.focus());
  });

  /* ---------- Modale ouverte à la prise de focus (niveau 11) ---------- */
  const dialogue = document.querySelector<HTMLDialogElement>('dialog.modale');
  const declencheur = tuiles.find((t) => t.dataset.type === 'modale');
  if (dialogue && declencheur) {
    let ignorer = false;
    declencheur.addEventListener('focus', () => {
      if (ignorer) { ignorer = false; return; }
      if (!dialogue.open) dialogue.showModal();
    });
    const fermer = (versDepart: boolean) => {
      ignorer = true;
      dialogue.close();
      window.setTimeout(() => {
        if (versDepart) {
          ignorer = false;
          depart.focus();
          annoncer('Redémarrage en cours. Retour au départ.');
        } else {
          if (document.activeElement !== declencheur) declencheur.focus();
          window.setTimeout(() => { ignorer = false; }, 100);
        }
      }, 0);
    };
    dialogue.addEventListener('cancel', (e) => { e.preventDefault(); fermer(false); });
    dialogue.querySelector('[data-action="plus-tard"]')?.addEventListener('click', () => fermer(false));
    dialogue.querySelector('[data-action="redemarrer"]')?.addEventListener('click', () => fermer(true));
  }

  /* ---------- Bandeau qui recouvre la rangée de l'arrivée (niveau 9) ---------- */
  const bandeau = plateau.querySelector<HTMLElement>('.bandeau');
  const arrivee = tuiles.find((t) => t.dataset.type === 'arrivee');
  if (bandeau && arrivee) {
    const placer = () => {
      const marge = 8;
      bandeau.style.top = `${arrivee.offsetTop - marge}px`;
      bandeau.style.height = `${arrivee.offsetHeight + marge * 2 + 6}px`;
    };
    bandeau.hidden = false;
    placer();
    window.addEventListener('resize', placer);
  }

  /* ---------- Lien d'évitement (niveau 12) ---------- */
  const evitement = plateau.querySelector<HTMLAnchorElement>('.lien-evitement');
  if (evitement) {
    evitement.addEventListener('click', (e) => {
      e.preventDefault();
      const cible = document.querySelector<HTMLElement>(evitement.getAttribute('href')!);
      cible?.focus();
      annoncer('Vous êtes à l\'entrée de la cafétéria.');
    });
  }

  /* ---------- Commandes tactiles : simulent Tab, Maj + Tab et Entrée ---------- */
  const ordreTabulation = (): HTMLElement[] => {
    const elements = Array.from(
      plateau.querySelectorAll<HTMLElement>('.tuile, .lien-evitement'),
    ).filter((el) => el.tabIndex >= 0);
    const positifs = elements.filter((el) => el.tabIndex > 0).sort((a, b) => a.tabIndex - b.tabIndex);
    const zeros = elements.filter((el) => el.tabIndex === 0);
    return [...positifs, ...zeros];
  };
  document.querySelectorAll<HTMLButtonElement>('[data-tactile]').forEach((b) => {
    // Ne pas voler le focus à la tuile courante
    b.addEventListener('pointerdown', (e) => e.preventDefault());
    b.addEventListener('click', () => {
      const action = b.dataset.tactile;
      const actif = document.activeElement as HTMLElement | null;
      if (action === 'valider') {
        if (actif && plateau.contains(actif)) actif.click();
        return;
      }
      const liste = ordreTabulation();
      const i = actif ? liste.indexOf(actif) : -1;
      const pas = action === 'suivant' ? 1 : -1;
      const prochain = liste[(i + pas + liste.length) % liste.length] ?? liste[0];
      prochain.focus();
    });
  });

  /* ---------- Consigne Safari ---------- */
  if (/^((?!chrome|android|edg).)*safari/i.test(navigator.userAgent)) {
    const s = document.querySelector<HTMLElement>('.consignes-safari');
    if (s) s.hidden = false;
  }

  /* L'autofocus peut être ignoré par certains navigateurs : on l'assure. */
  if (document.activeElement === document.body) depart.focus();
}
