/**
 * Contrôleur du module diaporama (prototype).
 * - Flèche droite : révèle l'étape suivante, puis passe à la diapositive suivante.
 * - Flèche gauche : revient en arrière (la diapositive précédente s'affiche complète).
 * - Variantes par formateur, thème, notes, plein écran, mode lecture.
 * - Vue présentateur synchronisée entre fenêtres (BroadcastChannel).
 */

type Formateur = 'tous' | 'antoine' | 'mathieu';

const racine = document.querySelector<HTMLElement>('[data-diaporama]');

if (racine) {
  const slug = racine.dataset.diaporama!;
  const scene = racine.querySelector<HTMLElement>('.diapo-scene')!;
  const diapos = Array.from(scene.querySelectorAll<HTMLElement>('.diapo'));
  const compteur = racine.querySelector<HTMLElement>('[data-compteur]')!;
  const annonce = racine.querySelector<HTMLElement>('[data-annonce]')!;
  const notes = racine.querySelector<HTMLElement>('[data-notes]')!;
  const notesTexte = racine.querySelector<HTMLElement>('[data-notes-texte]')!;
  const choixFormateur = racine.querySelector<HTMLSelectElement>('[data-choix-formateur]')!;
  const choixTheme = racine.querySelector<HTMLSelectElement>('[data-choix-theme]')!;
  const boutonNotes = racine.querySelector<HTMLButtonElement>('[data-bascule="notes"]')!;
  const boutonLecture = racine.querySelector<HTMLButtonElement>('[data-bascule="lecture"]')!;
  const presentateur = new URLSearchParams(location.search).get('vue') === 'presentateur';
  const canal = 'BroadcastChannel' in window ? new BroadcastChannel(`af-diaporama-${slug}`) : null;

  let formateur: Formateur = (localStorage.getItem('af-diapo-formateur') as Formateur) || 'tous';
  let indice = 0;
  let position = 0; // nombre d'étapes révélées sur la diapositive courante

  /* ---------- Annonces ---------- */
  const dire = (texte: string) => {
    annonce.textContent = '';
    window.setTimeout(() => { annonce.textContent = texte; }, 60);
  };

  /* ---------- Variantes par formateur ---------- */
  const visiblePour = (el: Element) => {
    const pour = el.getAttribute('data-pour');
    return !pour || formateur === 'tous' || pour.split(' ').includes(formateur);
  };
  const appliquerFormateur = () => {
    scene.querySelectorAll<HTMLElement>('[data-pour]').forEach((el) => {
      el.classList.toggle('hors-formateur', !visiblePour(el));
    });
  };
  const diaposVisibles = () => diapos.filter((d) => !d.classList.contains('hors-formateur'));

  /* ---------- Étapes ---------- */
  const etapes = (d: HTMLElement): number[] => {
    const valeurs = new Set<number>();
    d.querySelectorAll<HTMLElement>('[data-etape]').forEach((el) => {
      if (el.closest('.hors-formateur')) return;
      valeurs.add(Number(el.dataset.etape));
    });
    return [...valeurs].sort((a, b) => a - b);
  };

  /* ---------- Affichage ---------- */
  const afficher = (diffuser = true) => {
    const visibles = diaposVisibles();
    const d = diapos[indice];
    const liste = etapes(d);
    const seuil = position === 0 ? 0 : liste[position - 1];

    diapos.forEach((x) => {
      const active = x === d;
      x.classList.toggle('est-active', active);
      if (!active) x.querySelectorAll('video').forEach((v) => v.pause());
    });
    d.querySelectorAll<HTMLElement>('[data-etape]').forEach((el) => {
      el.classList.toggle('est-cachee', Number(el.dataset.etape) > seuil);
    });

    const rang = visibles.indexOf(d) + 1;
    compteur.textContent = `${rang} / ${visibles.length}`;
    compteur.setAttribute('aria-label', `Diapositive ${rang} sur ${visibles.length}${liste.length ? `, étape ${position} sur ${liste.length}` : ''}`);

    const n = d.querySelector('.diapo__notes');
    notesTexte.textContent = n?.textContent || 'Pas de note pour cette diapositive.';
    if (presentateur) majPresentateur(visibles, d, liste);
    verifierCadre(d);

    history.replaceState(null, '', `${location.search}#${indice + 1}${position ? '.' + position : ''}`);
    if (diffuser) canal?.postMessage({ indice, position, formateur });
  };

  /* ---------- Cadre fixe : une diapositive ne déborde jamais ---------- */
  // Le format est imposé (16:9, tailles proportionnelles à la scène). Si le contenu ne tient pas,
  // c'est le signe qu'il faut le scinder en deux diapositives : on le signale en préparation.
  const alerteCadre = racine.querySelector<HTMLElement>('[data-alerte-cadre]');
  const verifierCadre = (d: HTMLElement) => {
    if (document.body.classList.contains('mode-lecture')) return;
    requestAnimationFrame(() => {
      const deborde = d.scrollHeight > d.clientHeight + 1 || d.scrollWidth > d.clientWidth + 1;
      d.classList.toggle('deborde', deborde);
      if (alerteCadre) alerteCadre.hidden = !deborde || formateur !== 'tous';
    });
  };

  const aller = (nouvelIndice: number, nouvellePosition: number) => {
    const changementDiapo = nouvelIndice !== indice;
    indice = nouvelIndice;
    position = nouvellePosition;
    afficher();
    const d = diapos[indice];
    if (changementDiapo) {
      dire(`Diapositive ${diaposVisibles().indexOf(d) + 1} : ${d.querySelector('h2')?.textContent ?? ''}`);
    }
  };

  const suivant = () => {
    const d = diapos[indice];
    const liste = etapes(d);
    if (position < liste.length) {
      position++;
      afficher();
      // Annonce du contenu révélé
      const revele = Array.from(d.querySelectorAll<HTMLElement>(`[data-etape="${liste[position - 1]}"]`))
        .filter((el) => !el.closest('.hors-formateur'))
        .map((el) => el.textContent?.replace(/\s+/g, ' ').trim())
        .join(' ');
      dire(revele);
      return;
    }
    const visibles = diaposVisibles();
    const i = visibles.indexOf(d);
    if (i < visibles.length - 1) aller(diapos.indexOf(visibles[i + 1]), 0);
    else dire('Fin du diaporama.');
  };

  const precedent = () => {
    if (position > 0) { position--; afficher(); return; }
    const visibles = diaposVisibles();
    const i = visibles.indexOf(diapos[indice]);
    if (i > 0) {
      const p = visibles[i - 1];
      aller(diapos.indexOf(p), etapes(p).length);
    } else dire('Début du diaporama.');
  };

  /* ---------- Vue présentateur ---------- */
  const debut = Date.now();
  const majPresentateur = (visibles: HTMLElement[], d: HTMLElement, liste: number[]) => {
    const prochaine = visibles[visibles.indexOf(d) + 1];
    const elProchaine = racine.querySelector('[data-prochaine]');
    const elEtape = racine.querySelector('[data-etape-info]');
    if (elProchaine) elProchaine.textContent = prochaine?.querySelector('h2')?.textContent ?? 'Fin du diaporama';
    if (elEtape) elEtape.textContent = liste.length ? `${position} sur ${liste.length}` : 'aucune';
  };
  if (presentateur) {
    document.body.classList.add('vue-presentateur');
    notes.hidden = false;
    boutonNotes.setAttribute('aria-pressed', 'true');
    const chrono = racine.querySelector('[data-chrono]');
    window.setInterval(() => {
      const s = Math.floor((Date.now() - debut) / 1000);
      if (chrono) chrono.textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
    }, 1000);
  }

  canal?.addEventListener('message', (e) => {
    const m = e.data as { indice: number; position: number; formateur: Formateur };
    if (m.formateur !== formateur) {
      formateur = m.formateur;
      choixFormateur.value = formateur;
      appliquerFormateur();
    }
    indice = m.indice;
    position = m.position;
    afficher(false);
  });

  /* ---------- Commandes ---------- */
  racine.querySelector('[data-action="suivant"]')?.addEventListener('click', suivant);
  racine.querySelector('[data-action="precedent"]')?.addEventListener('click', precedent);
  racine.querySelector('[data-action="plein-ecran"]')?.addEventListener('click', () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else scene.requestFullscreen?.();
  });

  choixFormateur.value = formateur;
  choixFormateur.addEventListener('change', () => {
    formateur = choixFormateur.value as Formateur;
    localStorage.setItem('af-diapo-formateur', formateur);
    appliquerFormateur();
    if (diapos[indice].classList.contains('hors-formateur')) indice = diapos.indexOf(diaposVisibles()[0]);
    position = Math.min(position, etapes(diapos[indice]).length);
    afficher();
  });

  const theme = localStorage.getItem('af-diapo-theme') === 'neutre' ? 'neutre' : 'marque';
  racine.dataset.theme = theme;
  choixTheme.value = theme;
  choixTheme.addEventListener('change', () => {
    racine.dataset.theme = choixTheme.value;
    localStorage.setItem('af-diapo-theme', choixTheme.value);
  });

  boutonNotes.addEventListener('click', () => {
    const ouvert = boutonNotes.getAttribute('aria-pressed') !== 'true';
    boutonNotes.setAttribute('aria-pressed', String(ouvert));
    notes.hidden = !ouvert;
  });
  boutonLecture.addEventListener('click', () => {
    const actif = boutonLecture.getAttribute('aria-pressed') !== 'true';
    boutonLecture.setAttribute('aria-pressed', String(actif));
    document.body.classList.toggle('mode-lecture', actif);
    diapos.forEach((d) => d.toggleAttribute('data-lecture', actif));
    dire(actif ? 'Mode lecture : tout le diaporama est affiché.' : 'Mode présentation.');
  });


  /* ---------- Export PDF ---------- */
  // La sélection est mémorisée par diaporama ; par défaut, celle des données (data-pdf).
  const cleExport = `af-diapo-pdf-${slug}`;
  const dialogue = racine.querySelector<HTMLDialogElement>('[data-export]')!;
  const listeExport = racine.querySelector<HTMLElement>('[data-export-liste]')!;
  const caseNotes = racine.querySelector<HTMLInputElement>('[data-export-notes]')!;
  const selectionDefaut = () => diapos.map((d) => d.dataset.pdf !== 'non');
  const lireSelection = (): boolean[] => {
    try {
      const s = JSON.parse(localStorage.getItem(cleExport) ?? 'null');
      if (Array.isArray(s) && s.length === diapos.length) return s;
    } catch { /* sélection illisible : on repart du défaut */ }
    return selectionDefaut();
  };
  const preparerImpression = (selection: boolean[]) => {
    const imprimees = diapos.filter((d, i) => selection[i] && !d.classList.contains('hors-formateur'));
    diapos.forEach((d, i) => d.classList.toggle('hors-pdf', !selection[i]));
    imprimees.forEach((d, i) => { d.dataset.pied = `${racine.querySelector('.diapo-barre__titre')?.textContent ?? ''} - ${i + 1} / ${imprimees.length}`; });
  };
  const remplirListe = (selection: boolean[]) => {
    listeExport.innerHTML = '';
    diapos.forEach((d, i) => {
      if (d.classList.contains('hors-formateur')) return;
      const li = document.createElement('li');
      li.className = 'choix';
      const c = document.createElement('input');
      c.type = 'checkbox';
      c.id = `export-${i}`;
      c.checked = selection[i];
      c.dataset.indice = String(i);
      const l = document.createElement('label');
      l.htmlFor = c.id;
      l.textContent = `${i + 1}. ${d.dataset.titre ?? ''}${d.querySelector('video') ? ' (vidéo)' : ''}`;
      li.append(c, l);
      listeExport.appendChild(li);
    });
  };
  const selectionCochee = () => {
    const s = lireSelection();
    listeExport.querySelectorAll<HTMLInputElement>('input').forEach((c) => { s[Number(c.dataset.indice)] = c.checked; });
    return s;
  };

  racine.querySelector('[data-action="export"]')?.addEventListener('click', () => {
    remplirListe(lireSelection());
    const nom = choixFormateur.selectedOptions[0]?.textContent ?? '';
    racine.querySelector('[data-export-formateur]')!.textContent = formateur === 'tous'
      ? 'Attention : le mode « Tous (préparation) » imprime les variantes de chaque formateur. Choisissez d\'abord votre nom dans la barre.'
      : `Version de ${nom}.`;
    dialogue.showModal();
  });
  racine.querySelector('[data-export-tout]')?.addEventListener('click', () => {
    listeExport.querySelectorAll<HTMLInputElement>('input').forEach((c) => { c.checked = true; });
  });
  racine.querySelector('[data-export-defaut]')?.addEventListener('click', () => remplirListe(selectionDefaut()));
  dialogue.addEventListener('close', () => {
    if (dialogue.returnValue !== 'imprimer') return;
    const s = selectionCochee();
    localStorage.setItem(cleExport, JSON.stringify(s));
    preparerImpression(s);
    document.body.classList.toggle('avec-notes', caseNotes.checked);
    // Laisser la fenêtre se fermer avant d'ouvrir l'impression
    window.setTimeout(() => window.print(), 50);
  });
  window.addEventListener('afterprint', () => document.body.classList.remove('avec-notes'));
  // Ctrl+P sans passer par la fenêtre : la dernière sélection s'applique (et ?impression pour le PDF de référence)
  window.addEventListener('beforeprint', () => { if (!document.body.classList.contains('avec-notes')) preparerImpression(lireSelection()); });
  if (new URLSearchParams(location.search).has('impression')) preparerImpression(selectionDefaut());

  /* ---------- Raccourcis clavier ---------- */
  document.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (document.body.classList.contains('mode-lecture')) return;
    if (document.querySelector('dialog[open]')) return;
    const cible = e.target as HTMLElement;
    const champ = cible.closest('input, select, textarea, video, [contenteditable]');
    const activable = cible.closest('button, a, summary');
    switch (e.key) {
      case 'ArrowRight':
      case 'PageDown':
        if (champ) return;
        e.preventDefault(); suivant(); break;
      case 'ArrowLeft':
      case 'PageUp':
        if (champ) return;
        e.preventDefault(); precedent(); break;
      case ' ':
        if (champ || activable) return;
        e.preventDefault(); suivant(); break;
      case 'Home':
        if (champ) return;
        e.preventDefault(); aller(diapos.indexOf(diaposVisibles()[0]), 0); break;
      case 'End': {
        if (champ) return;
        e.preventDefault();
        const v = diaposVisibles();
        aller(diapos.indexOf(v[v.length - 1]), 0);
        break;
      }
      case 'n':
      case 'N':
        if (champ) return;
        boutonNotes.click(); break;
      case 'f':
      case 'F':
        if (champ) return;
        racine.querySelector<HTMLButtonElement>('[data-action="plein-ecran"]')?.click(); break;
    }
  });

  /* ---------- Démarrage : position depuis l'adresse (#3.2) ---------- */
  appliquerFormateur();
  const m = location.hash.match(/^#(\d+)(?:\.(\d+))?$/);
  if (m) {
    indice = Math.min(Math.max(Number(m[1]) - 1, 0), diapos.length - 1);
    position = Math.min(Number(m[2] ?? 0), etapes(diapos[indice]).length);
  }
  if (diapos[indice].classList.contains('hors-formateur')) indice = diapos.indexOf(diaposVisibles()[0]);
  afficher(false);
}
