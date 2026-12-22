/**
 * Comportements de la boutique fictive Acme Corp.
 * Émet l'événement « acme-ajout » quand le panier est ajouté (utilisé par le parcours).
 */

document.querySelectorAll<HTMLElement>('[data-acme]').forEach((acme) => {
  const message = acme.querySelector<HTMLElement>('[data-acme-message]');
  const dire = (texte: string) => {
    if (!message) return;
    message.textContent = '';
    window.setTimeout(() => { message.textContent = texte; }, 50);
  };

  // Liens factices : la boutique n'a qu'une page
  acme.querySelectorAll<HTMLAnchorElement>('[data-acme-lien-mort]').forEach((a) => {
    a.addEventListener('click', (e) => e.preventDefault());
  });

  acme.querySelector<HTMLFormElement>('[data-acme-recherche]')?.addEventListener('submit', (e) => {
    e.preventDefault();
    dire('La recherche n\'est pas disponible dans cette boutique de démonstration.');
  });
  acme.querySelector<HTMLFormElement>('[data-acme-newsletter]')?.addEventListener('submit', (e) => {
    e.preventDefault();
  });

  // Coloris : change l'image principale et le nom affiché
  const image = acme.querySelector<HTMLImageElement>('[data-acme-image-principale]');
  const nomColoris = acme.querySelector<HTMLElement>('[data-acme-coloris-nom]');
  const defauts = acme.hasAttribute('data-defauts');
  acme.querySelectorAll<HTMLInputElement>('.acme-coloris input[type="radio"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      if (!radio.checked) return;
      if (image && radio.dataset.image) {
        image.src = radio.dataset.image;
        image.alt = `Panier pour chien rond en tissu ${radio.dataset.nom?.toLowerCase()}, un chien endormi dedans.`;
      }
      if (nomColoris && !defauts) nomColoris.textContent = radio.dataset.nom ?? '';
    });
  });

  // Ajout au panier
  const compteur = acme.querySelector<HTMLElement>('[data-acme-compteur]');
  acme.querySelector<HTMLButtonElement>('[data-acme-ajout]')?.addEventListener('click', () => {
    const quantite = Number(acme.querySelector<HTMLInputElement>('input[type="number"]')?.value) || 1;
    const coloris = acme.querySelector<HTMLInputElement>('.acme-coloris input:checked');
    if (compteur) compteur.textContent = String(Number(compteur.textContent) + quantite);
    dire(`Panier douillet, coloris ${coloris?.dataset.nom?.toLowerCase() ?? ''}, ajouté au panier.`);
    acme.dispatchEvent(new CustomEvent('acme-ajout', {
      bubbles: true,
      detail: { coloris: coloris?.value, quantite, taille: acme.querySelector<HTMLSelectElement>('select')?.selectedIndex },
    }));
  });

  // Favori : bouton à bascule
  acme.querySelector<HTMLButtonElement>('[data-acme-favori]')?.addEventListener('click', (e) => {
    const b = e.currentTarget as HTMLButtonElement;
    b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
  });
});
