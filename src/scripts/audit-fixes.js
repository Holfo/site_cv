(function () {
  // 1. Exploiter data-kw sur les cartes de stages
  const stagesSection =
    document.getElementById('stages') || document.querySelector('[data-stages], .stages-section');
  const stageCards = Array.from(document.querySelectorAll('[data-kw]'));
  if (stageCards.length > 0) {
    const kwSet = new Set();
    stageCards.forEach((el) => {
      (el.getAttribute('data-kw') || '').split(/[,;|\s]+/).forEach((k) => {
        const clean = k.trim();
        if (clean) kwSet.add(clean);
      });
    });
    const keywords = Array.from(kwSet).slice(0, 8);
    if (keywords.length > 0) {
      const bar = document.createElement('div');
      bar.className = 'kw-filter-bar';
      bar.setAttribute('role', 'group');
      bar.setAttribute('aria-label', 'Filtrer les stages par compétence transversale');

      const allBtn = document.createElement('button');
      allBtn.type = 'button';
      allBtn.className = 'kw-chip is-active';
      allBtn.textContent = 'Toutes compétences';
      allBtn.dataset.kwFilter = '';
      bar.appendChild(allBtn);

      keywords.forEach((kw) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'kw-chip';
        btn.textContent = kw;
        btn.dataset.kwFilter = kw.toLowerCase();
        bar.appendChild(btn);
      });

      const target = stagesSection
        ? stagesSection.querySelector('h2, .section-header')
        : stageCards[0].parentElement;
      if (target && target.parentElement) {
        target.insertAdjacentElement('afterend', bar);
      }

      bar.addEventListener('click', (e) => {
        const btn = e.target.closest('.kw-chip');
        if (!btn) return;
        const activeKw = btn.dataset.kwFilter || '';
        bar.querySelectorAll('.kw-chip').forEach((b) => b.classList.toggle('is-active', b === btn));
        let visibleCount = 0;
        stageCards.forEach((card) => {
          const cardKw = (card.getAttribute('data-kw') || '').toLowerCase();
          const match = !activeKw || cardKw.includes(activeKw);
          card.style.display = match ? '' : 'none';
          if (match) visibleCount++;
        });
        let emptyMsg = document.getElementById('stagesEmptyMsg');
        if (!emptyMsg) {
          emptyMsg = document.createElement('div');
          emptyMsg.id = 'stagesEmptyMsg';
          emptyMsg.textContent = 'Aucun stage ne correspond à ce filtre.';
          stageCards[0].parentElement.appendChild(emptyMsg);
        }
        emptyMsg.style.display = visibleCount === 0 ? 'block' : 'none';
      });
    }
  }

  // 2. Câbler la modale Carte voyages & plongées (#worldMapModal) si absente
  const openBtn = document.getElementById('openWorldMapBtn');
  const modal = document.getElementById('worldMapModal');
  if (openBtn && modal && !openBtn.dataset.wired) {
    openBtn.dataset.wired = '1';
    const closeSelectors =
      "[data-close-modal], .modal-close, .close-modal, [aria-label*='fermer' i], [aria-label*='close' i]";
    const openModal = () => {
      modal.removeAttribute('hidden');
      modal.classList.add('is-open', 'open', 'active');
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    };
    const closeModal = () => {
      modal.setAttribute('hidden', '');
      modal.classList.remove('is-open', 'open', 'active');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    };
    openBtn.addEventListener('click', openModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal || e.target.closest(closeSelectors)) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.getAttribute('aria-hidden') === 'false') closeModal();
    });
  }

  // 3. Mentions légales / confidentialité discrètes dans le footer si absentes
  const footer = document.querySelector('footer');
  if (footer && !footer.dataset.privacyAdded) {
    footer.dataset.privacyAdded = '1';
    const note = document.createElement('p');
    note.style.cssText = 'font-size:0.78rem;opacity:0.75;margin-top:0.5rem;';
    note.textContent =
      'CV numérique sans traceur tiers ni cookie publicitaire · Références et portfolios de stage disponibles sur entretien.';
    footer.appendChild(note);
  }
})();
