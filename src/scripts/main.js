(() => {
  'use strict';

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ===== Toast discret (feedback accessibilité & UX) =====
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
  }

  // ===== Compteurs KPI subtils au chargement =====
  if (!prefersReducedMotion) {
    document.querySelectorAll('.kpi-val[data-count]').forEach((el) => {
      const target = Number(el.dataset.count);
      const suffix = el.dataset.suffix || '';
      if (!Number.isFinite(target)) return;
      const duration = 700;
      const start = performance.now();
      function step(now) {
        const p = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = `${Math.round(target * eased)}${suffix}`;
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  // ===== Confort de lecture : Taille du texte (A+) & Thème Clair/Foncé avec persistance =====
  const fontSizeToggle = document.getElementById('fontSizeToggle');
  const themeToggle = document.getElementById('themeToggle');
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');

  function syncA11yButtons() {
    const isLarge = document.documentElement.classList.contains('large-text');
    const isLight = document.documentElement.classList.contains('light-theme');
    if (fontSizeToggle) {
      fontSizeToggle.classList.toggle('active', isLarge);
      fontSizeToggle.setAttribute('aria-pressed', String(isLarge));
      fontSizeToggle.textContent = isLarge ? 'A- Normal' : 'A+ Texte';
    }
    if (themeToggle) {
      themeToggle.classList.toggle('active', isLight);
      themeToggle.setAttribute('aria-pressed', String(isLight));
      themeToggle.textContent = isLight ? '🌙 Foncé' : '☀️ Clair';
    }
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', isLight ? '#eef4f8' : '#0b1220');
    }
  }
  syncA11yButtons();

  if (fontSizeToggle) {
    fontSizeToggle.addEventListener('click', () => {
      const enabled = document.documentElement.classList.toggle('large-text');
      try {
        localStorage.setItem('cv_large_text', enabled ? '1' : '0');
      } catch (_) {}
      syncA11yButtons();
      updateScrollEffects();
    });
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const isLight = document.documentElement.classList.toggle('light-theme');
      try {
        localStorage.setItem('cv_theme', isLight ? 'light' : 'dark');
      } catch (_) {}
      syncA11yButtons();
    });
  }

  // ===== Menu mobile =====
  const burgerBtn = document.getElementById('burgerBtn');
  const navList = document.getElementById('navlinks');
  if (burgerBtn && navList) {
    burgerBtn.addEventListener('click', () => {
      const isOpen = navList.classList.toggle('open');
      burgerBtn.setAttribute('aria-expanded', String(isOpen));
      burgerBtn.setAttribute(
        'aria-label',
        isOpen ? 'Fermer le menu de navigation' : 'Ouvrir le menu de navigation'
      );
    });
    navList.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navList.classList.remove('open');
        burgerBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // ===== Impulsion interactive sur le logo infirmier =====
  const nurseLogo = document.getElementById('nurseLogo');
  if (nurseLogo) {
    nurseLogo.addEventListener('click', () => {
      nurseLogo.classList.remove('pulse-click');
      void nurseLogo.offsetWidth;
      nurseLogo.classList.add('pulse-click');
    });
  }

  // ===== Apparition au défilement =====
  function revealVisibleElements() {
    const vh = window.innerHeight || document.documentElement.clientHeight;
    document.querySelectorAll('.reveal:not(.visible)').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.96 && r.bottom > 0) el.classList.add('visible');
    });
  }
  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    const revealObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('visible');
            revealObs.unobserve(e.target);
          }
        });
      },
      { threshold: 0.05 }
    );
    document.querySelectorAll('.reveal').forEach((el) => revealObs.observe(el));
  } else {
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('visible'));
  }

  // ===== Barre de progression globale + remplissage frise + nav ombre + retour haut =====
  const prog = document.createElement('div');
  prog.id = 'scrollProgress';
  document.body.prepend(prog);
  const topNav = document.getElementById('topNav');
  const toTop = document.getElementById('toTop');
  const stagesTimeline = document.getElementById('stagesTimeline');
  const stagesProgress = document.getElementById('stagesProgress');

  function updateScrollEffects() {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    prog.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';
    if (topNav) topNav.classList.toggle('scrolled', h.scrollTop > 20);
    if (toTop) toTop.classList.toggle('show', h.scrollTop > 480);

    if (stagesTimeline && stagesProgress) {
      const rect = stagesTimeline.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight;
      const startLine = vh * 0.72;
      const endLine = vh * 0.25;
      const totalTravel = Math.max(1, rect.height + (startLine - endLine));
      const traveled = startLine - rect.top;
      const ratio = Math.min(1, Math.max(0, traveled / totalTravel));
      stagesProgress.style.height = (ratio * 100).toFixed(1) + '%';
    }
    revealVisibleElements();
  }
  let scrollTicking = false;
  function scheduleScrollEffects() {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
      updateScrollEffects();
      scrollTicking = false;
    });
  }
  window.addEventListener('scroll', scheduleScrollEffects, { passive: true });
  window.addEventListener('resize', scheduleScrollEffects, { passive: true });
  requestAnimationFrame(updateScrollEffects);
  if (toTop) {
    toTop.addEventListener('click', () =>
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' })
    );
  }

  // ===== Lien de navigation actif =====
  const navLinks = [...document.querySelectorAll('nav a[href^="#"]')];
  if ('IntersectionObserver' in window) {
    const secObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            navLinks.forEach((a) =>
              a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id)
            );
          }
        });
      },
      { rootMargin: '-32% 0px -56% 0px' }
    );
    document.querySelectorAll('section[id]').forEach((s) => secObs.observe(s));
  }

  // ===== Interactivité des stages : Recherche + Année + Type + Axes cliniques transversaux =====
  const stageEntries = [...document.querySelectorAll('.stage-entry')];
  const yearSelect = document.getElementById('yearFilterSelect');
  const typeSelect = document.getElementById('typeFilterSelect');
  const searchInput = document.getElementById('stageSearchInput');
  const clearSearchBtn = document.getElementById('clearSearchBtn');
  const toggleAllBtn = document.getElementById('toggleAllStages');
  const stagesCounter = document.getElementById('stagesCounter');
  const resetStageFiltersBtn = document.getElementById('resetStageFilters');

  function normalizeText(str) {
    return (str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  // Pré-indexation du texte de chaque stage pour recherche instantanée fluide
  const stageSearchIndex = new Map();
  stageEntries.forEach((entry) => {
    stageSearchIndex.set(entry, normalizeText(entry.textContent));
  });

  function updateTimelineSides() {
    let visibleIndex = 0;
    stageEntries.forEach((entry) => {
      if (!entry.classList.contains('is-hidden')) {
        entry.classList.toggle('side-left', visibleIndex % 2 === 0);
        entry.classList.toggle('side-right', visibleIndex % 2 === 1);
        visibleIndex++;
      }
    });
    updateScrollEffects();
  }

  const customSelectAPIs = [];

  function buildCustomSelect(selectEl, labelId) {
    if (!selectEl || selectEl.dataset.enhanced === '1') return null;
    selectEl.dataset.enhanced = '1';
    const field = selectEl.closest('.select-field');
    const labelEl = labelId
      ? document.getElementById(labelId)
      : field && field.querySelector('label');
    const labelText = labelEl ? labelEl.textContent.trim() : '';
    const baseId = selectEl.id;

    const wrapper = document.createElement('div');
    wrapper.className = 'custom-select';

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.id = `${baseId}Trigger`;
    trigger.className = 'custom-select-trigger';
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-controls', `${baseId}Menu`);
    if (labelId) trigger.setAttribute('aria-labelledby', `${labelId} ${baseId}Value`);
    else if (labelText) trigger.setAttribute('aria-label', labelText);

    const valueSpan = document.createElement('span');
    valueSpan.id = `${baseId}Value`;
    valueSpan.className = 'custom-select-value';

    const chevron = document.createElement('span');
    chevron.className = 'custom-select-chevron';
    chevron.setAttribute('aria-hidden', 'true');
    chevron.textContent = '▾';

    trigger.append(valueSpan, chevron);

    const menu = document.createElement('ul');
    menu.id = `${baseId}Menu`;
    menu.className = 'custom-select-menu';
    menu.setAttribute('role', 'listbox');
    menu.setAttribute('tabindex', '0');
    if (labelId) menu.setAttribute('aria-labelledby', labelId);

    const options = [...selectEl.options];
    const optionEls = options.map((opt, idx) => {
      const li = document.createElement('li');
      li.id = `${baseId}Opt${idx}`;
      li.className = 'custom-select-option';
      li.setAttribute('role', 'option');
      li.dataset.value = opt.value;
      li.textContent = opt.textContent;
      li.addEventListener('click', (e) => {
        e.stopPropagation();
        selectEl.value = opt.value;
        sync();
        closeMenu();
        trigger.focus();
        applyStageFilters();
      });
      menu.appendChild(li);
      return li;
    });

    let focusIdx = Math.max(0, selectEl.selectedIndex);

    function setFocused(idx) {
      if (!optionEls.length) return;
      focusIdx = (idx + optionEls.length) % optionEls.length;
      optionEls.forEach((li, i) => li.classList.toggle('focused', i === focusIdx));
      trigger.setAttribute('aria-activedescendant', optionEls[focusIdx].id);
      optionEls[focusIdx].scrollIntoView({ block: 'nearest' });
    }

    const controlsBar = selectEl.closest('.stages-controls');
    function openMenu() {
      customSelectAPIs.forEach((api) => {
        if (api.close !== closeMenu) api.close();
      });
      wrapper.classList.add('open');
      if (field) field.classList.add('is-open');
      if (controlsBar) controlsBar.style.zIndex = '240';
      trigger.setAttribute('aria-expanded', 'true');
      setFocused(Math.max(0, selectEl.selectedIndex));
    }

    function closeMenu() {
      wrapper.classList.remove('open');
      if (field) field.classList.remove('is-open');
      if (controlsBar && !controlsBar.querySelector('.custom-select.open')) {
        controlsBar.style.zIndex = '';
      }
      trigger.setAttribute('aria-expanded', 'false');
      trigger.removeAttribute('aria-activedescendant');
    }

    function sync() {
      const currentOpt = selectEl.options[selectEl.selectedIndex] || options[0];
      valueSpan.textContent = currentOpt ? currentOpt.textContent : '';
      wrapper.classList.toggle('is-filtered', selectEl.value !== 'all');
      optionEls.forEach((li, i) => {
        li.setAttribute('aria-selected', String(i === selectEl.selectedIndex));
      });
    }

    if (labelEl) {
      labelEl.addEventListener('click', (e) => {
        e.preventDefault();
        trigger.focus();
        openMenu();
      });
    }

    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      wrapper.classList.contains('open') ? closeMenu() : openMenu();
    });

    trigger.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (!wrapper.classList.contains('open')) openMenu();
        else setFocused(focusIdx + (e.key === 'ArrowDown' ? 1 : -1));
      } else if (e.key === 'Home' && wrapper.classList.contains('open')) {
        e.preventDefault();
        setFocused(0);
      } else if (e.key === 'End' && wrapper.classList.contains('open')) {
        e.preventDefault();
        setFocused(optionEls.length - 1);
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (!wrapper.classList.contains('open')) {
          openMenu();
        } else {
          const chosen = optionEls[focusIdx];
          if (chosen) {
            selectEl.value = chosen.dataset.value;
            sync();
            closeMenu();
            applyStageFilters();
          }
        }
      } else if (e.key === 'Escape') {
        closeMenu();
      }
    });

    wrapper.append(trigger, menu);
    selectEl.insertAdjacentElement('afterend', wrapper);
    sync();

    const api = { sync, close: closeMenu };
    customSelectAPIs.push(api);
    return api;
  }

  document.addEventListener('click', () => customSelectAPIs.forEach((api) => api.close()));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') customSelectAPIs.forEach((api) => api.close());
  });

  const yearCustom = buildCustomSelect(yearSelect, 'yearFilterLabel');
  const typeCustom = buildCustomSelect(typeSelect, 'typeFilterLabel');

  function setCardExpanded(card, expanded) {
    card.classList.toggle('collapsed', !expanded);
    const learnBtn = card.querySelector('.learn-more-btn');
    if (learnBtn) {
      learnBtn.setAttribute('aria-expanded', String(expanded));
      learnBtn.textContent = expanded ? 'Réduire' : 'En savoir plus';
    }
  }

  function resetAllStageFilters() {
    if (yearSelect) yearSelect.value = 'all';
    if (typeSelect) typeSelect.value = 'all';
    if (searchInput) searchInput.value = '';
    if (clearSearchBtn) clearSearchBtn.classList.remove('visible');
    if (yearCustom) yearCustom.sync();
    if (typeCustom) typeCustom.sync();
    applyStageFilters();
  }

  if (resetStageFiltersBtn) {
    resetStageFiltersBtn.addEventListener('click', resetAllStageFilters);
  }

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      if (clearSearchBtn)
        clearSearchBtn.classList.toggle('visible', searchInput.value.trim().length > 0);
      applyStageFilters();
    });
  }
  if (clearSearchBtn && searchInput) {
    clearSearchBtn.addEventListener('click', () => {
      searchInput.value = '';
      clearSearchBtn.classList.remove('visible');
      searchInput.focus();
      applyStageFilters();
    });
  }

  let filterTransitionTimer = null;
  let isInitialFilterRender = true;

  function applyStageFilters() {
    const activeYear = yearSelect ? yearSelect.value : 'all';
    const activeType = typeSelect ? typeSelect.value : 'all';
    const query = normalizeText(searchInput ? searchInput.value.trim() : '');

    if (filterTransitionTimer) {
      clearTimeout(filterTransitionTimer);
      filterTransitionTimer = null;
    }

    const matchedEntries = [];
    const unmatchedEntries = [];
    let totalWeeks = 0;

    stageEntries.forEach((entry) => {
      const matchYear = activeYear === 'all' || entry.dataset.year === activeYear;
      const matchType = activeType === 'all' || entry.dataset.type === activeType;
      const matchQuery = !query || (stageSearchIndex.get(entry) || '').includes(query);

      if (matchYear && matchType && matchQuery) {
        matchedEntries.push(entry);
        totalWeeks += Number(entry.dataset.weeks || 0);
      } else {
        unmatchedEntries.push(entry);
      }
    });

    const visibleCount = matchedEntries.length;
    const isFiltered = activeYear !== 'all' || activeType !== 'all' || query.length > 0;

    if (stagesCounter) {
      const stageWord = visibleCount <= 1 ? 'stage' : 'stages';
      stagesCounter.textContent =
        visibleCount === 0 ? '0 stage' : `${visibleCount} ${stageWord} · ${totalWeeks} sem.`;
    }
    if (resetStageFiltersBtn) {
      resetStageFiltersBtn.disabled = !isFiltered;
    }

    const finalizeVisibility = () => {
      unmatchedEntries.forEach((entry) => {
        entry.classList.remove('is-entering', 'is-leaving');
        entry.classList.add('is-hidden');
      });

      matchedEntries.forEach((entry, idx) => {
        entry.classList.remove('is-hidden', 'is-leaving', 'is-entering');
        entry.classList.add('visible');
        if (query.length > 0) {
          const card = entry.querySelector('.stage-card');
          if (card) setCardExpanded(card, true);
        }
        if (!isInitialFilterRender && !prefersReducedMotion) {
          void entry.offsetWidth;
          entry.style.animationDelay = `${Math.min(idx * 45, 220)}ms`;
          entry.classList.add('is-entering');
        }
      });

      let emptyBox = document.getElementById('stagesEmptyMsg');
      if (visibleCount === 0) {
        if (!emptyBox) {
          emptyBox = document.createElement('div');
          emptyBox.id = 'stagesEmptyMsg';
          emptyBox.style.cssText =
            'text-align:center;color:var(--muted);padding:1.8rem 1.2rem;background:var(--card);border-radius:var(--radius);border:1px dashed rgba(34,211,238,.32);display:flex;flex-direction:column;align-items:center;gap:.8rem;';
          const msgSpan = document.createElement('span');
          msgSpan.textContent = 'Aucun stage ne correspond aux critères sélectionnés.';
          const quickReset = document.createElement('button');
          quickReset.type = 'button';
          quickReset.className = 'filter-btn';
          quickReset.textContent = 'Afficher tous les stages';
          quickReset.addEventListener('click', resetAllStageFilters);
          emptyBox.append(msgSpan, quickReset);
          stagesTimeline.appendChild(emptyBox);
        }
        emptyBox.style.display = 'flex';
      } else if (emptyBox) {
        emptyBox.style.display = 'none';
      }

      updateTimelineSides();
      syncToggleAllLabel();

      if (stagesTimeline) stagesTimeline.classList.add('is-filtering');
      filterTransitionTimer = setTimeout(() => {
        matchedEntries.forEach((entry) => {
          entry.classList.remove('is-entering');
          entry.style.animationDelay = '';
        });
        if (stagesTimeline) stagesTimeline.classList.remove('is-filtering');
        isInitialFilterRender = false;
      }, 420);
    };

    const currentlyVisibleUnmatched = unmatchedEntries.filter(
      (e) => !e.classList.contains('is-hidden')
    );
    if (!isInitialFilterRender && !prefersReducedMotion && currentlyVisibleUnmatched.length > 0) {
      currentlyVisibleUnmatched.forEach((entry) => {
        entry.classList.remove('is-entering');
        entry.classList.add('is-leaving');
      });
      filterTransitionTimer = setTimeout(finalizeVisibility, 160);
    } else {
      finalizeVisibility();
    }
  }

  function syncToggleAllLabel() {
    if (!toggleAllBtn) return;
    const visibleCards = stageEntries
      .filter((e) => !e.classList.contains('is-hidden'))
      .map((e) => e.querySelector('.stage-card'));
    const allCollapsed =
      visibleCards.length > 0 && visibleCards.every((c) => c.classList.contains('collapsed'));
    toggleAllBtn.textContent = allCollapsed ? 'Tout déplier' : 'Tout replier';
  }

  if (toggleAllBtn) {
    toggleAllBtn.addEventListener('click', () => {
      const visibleCards = stageEntries
        .filter((e) => !e.classList.contains('is-hidden'))
        .map((e) => e.querySelector('.stage-card'));
      const shouldExpand = visibleCards.every((c) => c.classList.contains('collapsed'));
      visibleCards.forEach((c) => setCardExpanded(c, shouldExpand));
      syncToggleAllLabel();
      setTimeout(updateScrollEffects, 360);
    });
  }

  document.querySelectorAll('.stage-card .learn-more-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const card = btn.closest('.stage-card');
      if (!card) return;
      const willOpen = card.classList.contains('collapsed');
      setCardExpanded(card, willOpen);
      syncToggleAllLabel();
      setTimeout(updateScrollEffects, 60);
    });
  });

  if ('IntersectionObserver' in window) {
    const stageFocusObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.target.classList.toggle('in-focus', e.isIntersecting));
      },
      { rootMargin: '-40% 0px -40% 0px' }
    );
    stageEntries.forEach((el) => stageFocusObs.observe(el));
  }

  applyStageFilters();

  // ===== Export PDF propre avec restauration automatique après impression =====
  const printPdfBtn = document.getElementById('printPdfBtn');
  let prePrintStates = null;

  function prepareForPrint() {
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('visible'));
    const cards = [...document.querySelectorAll('.stage-card')];
    prePrintStates = cards.map((c) => !c.classList.contains('collapsed'));
    cards.forEach((c) => c.classList.add('collapsed'));
  }

  function restoreAfterPrint() {
    if (!prePrintStates) return;
    const cards = [...document.querySelectorAll('.stage-card')];
    cards.forEach((c, idx) => setCardExpanded(c, Boolean(prePrintStates[idx])));
    prePrintStates = null;
    syncToggleAllLabel();
    updateScrollEffects();
  }

  window.addEventListener('beforeprint', prepareForPrint);
  window.addEventListener('afterprint', restoreAfterPrint);

  if (printPdfBtn) {
    printPdfBtn.addEventListener('click', (e) => {
      e.preventDefault();
      prepareForPrint();
      showToast("Ouverture de la boîte d'impression / PDF…");
      try {
        window.print();
      } catch (_) {
        showToast('Utilisez Ctrl+P (ou Cmd+P) pour enregistrer en PDF.');
      }
      // Restauration de sécurité si afterprint ne se déclenche pas (ex. certains aperçus intégrés)
      setTimeout(() => {
        if (prePrintStates) restoreAfterPrint();
      }, 1500);
    });
  }

  // ===== Synthèse Recruteur interactive (onglets + spotlight) =====
  const recruiterCard = document.getElementById('recruiterCard');
  const recruiterPitch = document.getElementById('recruiterPitch');
  const recruiterTabs = [...document.querySelectorAll('.recruiter-tab')];
  const RECRUITER_PITCHES = {
    global:
      "<strong>Profil opérationnel en fin de cursus :</strong> étudiant infirmier en 3<sup>e</sup> année (<strong>S1–S5 validés</strong>, 45 semaines de stages cliniques déjà réalisées et stage S6 en pédiatrie prévu en 2027). Disponible dès maintenant pour des entretiens anticipés en vue d'une prise de poste IDE en <strong>décembre 2027</strong>.",
    ide: "<strong>Prêt pour une intégration rapide dès décembre 2027 :</strong> gestion d'un secteur de <strong>4 à 6 patients</strong> en autonomie encadrée, appétence forte pour la <strong>médecine spécialisée, les pathologies chroniques (ETP) et la chirurgie</strong>, et aisance native sur DPI (DxCare / Easily) grâce au bac Maths &amp; NSI.",
  };

  if (recruiterCard) {
    recruiterCard.addEventListener(
      'mousemove',
      (e) => {
        const r = recruiterCard.getBoundingClientRect();
        recruiterCard.style.setProperty('--mx', `${e.clientX - r.left}px`);
        recruiterCard.style.setProperty('--my', `${e.clientY - r.top}px`);
      },
      { passive: true }
    );
  }

  recruiterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const key = tab.dataset.recTab;
      if (!key || !RECRUITER_PITCHES[key] || !recruiterPitch) return;
      recruiterTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      recruiterPitch.innerHTML = RECRUITER_PITCHES[key];
      recruiterPitch.style.animation = 'none';
      void recruiterPitch.offsetWidth;
      recruiterPitch.style.animation = '';
    });
  });

  // ===== Effet spotlight réactif au curseur sur les cartes =====
  document.querySelectorAll('.tl-item, .stage-card, .skill-card, .cap-item').forEach((card) => {
    card.addEventListener(
      'mousemove',
      (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
      },
      { passive: true }
    );
  });

  // ===== Animations interactives des Loisirs & Passions (clic + clavier) =====
  document.querySelectorAll('button.quality').forEach((q) => {
    let animTimer = null;
    const triggerAnim = () => {
      q.classList.remove('active-anim');
      void q.offsetWidth;
      q.classList.add('active-anim');
      clearTimeout(animTimer);
      animTimer = setTimeout(() => q.classList.remove('active-anim'), 1800);
    };
    q.addEventListener('click', triggerAnim);
    q.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        triggerAnim();
      }
    });
  });

  // ===== Particules flottantes interactives (mises en pause hors écran & adaptées au thème) =====
  const headerEl = document.querySelector('header');
  if (headerEl && !prefersReducedMotion) {
    const cvs = document.createElement('canvas');
    cvs.id = 'particles';
    cvs.setAttribute('aria-hidden', 'true');
    headerEl.appendChild(cvs);
    const ctx = cvs.getContext('2d');
    let W = 0,
      H = 0,
      mouse = { x: -999, y: -999 };
    let rafId = null;
    let isHeaderVisible = true;
    const parts = [];

    function resize() {
      W = cvs.width = headerEl.offsetWidth;
      H = cvs.height = headerEl.offsetHeight;
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });
    headerEl.addEventListener('mousemove', (e) => {
      const r = headerEl.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    });
    headerEl.addEventListener('mouseleave', () => {
      mouse.x = -999;
      mouse.y = -999;
    });

    for (let i = 0; i < 44; i++) {
      parts.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: Math.random() * 2.1 + 0.7,
        vx: (Math.random() - 0.5) * 0.42,
        vy: (Math.random() - 0.5) * 0.42,
        a: Math.random() * 0.48 + 0.18,
      });
    }

    function anim() {
      if (!isHeaderVisible) {
        rafId = null;
        return;
      }
      ctx.clearRect(0, 0, W, H);
      const isLight = document.documentElement.classList.contains('light-theme');
      const rgb = isLight ? '3,105,161' : '34,211,238';
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = W;
        if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H;
        if (p.y > H) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb},${isLight ? p.a * 0.65 : p.a})`;
        ctx.fill();

        const dm = Math.hypot(p.x - mouse.x, p.y - mouse.y);
        if (dm < 130) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(${rgb},${(1 - dm / 130) * (isLight ? 0.22 : 0.28)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
      rafId = requestAnimationFrame(anim);
    }

    if ('IntersectionObserver' in window) {
      const headerObs = new IntersectionObserver(
        (entries) => {
          isHeaderVisible = entries[0].isIntersecting;
          if (isHeaderVisible && !rafId) anim();
        },
        { threshold: 0.01 }
      );
      headerObs.observe(headerEl);
    }
    anim();
  }

  // ===== Bouton Contact (centré verticalement avec mise en évidence) =====
  document.querySelectorAll('a[href="#contact"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const target = document.getElementById('contact');
      if (!target) return;
      e.preventDefault();
      const rect = target.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight;
      const navH = (topNav && topNav.offsetHeight) || 64;
      const desiredCenter = navH + (vh - navH) / 2;
      const currentCenter = rect.top + rect.height / 2;
      const y = window.scrollY + (currentCenter - desiredCenter);
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - vh);
      window.scrollTo({
        top: Math.min(maxScroll, Math.max(0, y)),
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
      if (!prefersReducedMotion) {
        target.style.transition = 'transform .35s ease, filter .35s ease';
        target.style.transform = 'scale(1.04)';
        target.style.filter = 'drop-shadow(0 0 18px rgba(34,211,238,.6))';
        setTimeout(() => {
          target.style.transform = '';
          target.style.filter = '';
        }, 1000);
      }
    });
  });

  // ===== Boutons Copier (Téléphone & E-mail) =====
  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.preventDefault();
      e.stopPropagation();
      const val = btn.dataset.copy;
      if (!val) return;
      try {
        await navigator.clipboard.writeText(val);
      } catch (_) {
        const ta = document.createElement('textarea');
        ta.value = val;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      const prev = btn.textContent;
      btn.textContent = 'Copié !';
      btn.classList.add('copied');
      showToast(`Copié dans le presse-papiers : ${val}`);
      setTimeout(() => {
        btn.textContent = prev;
        btn.classList.remove('copied');
      }, 1600);
    });
  });

  // ===== Barre de filtres par compétence transversale (data-kw) =====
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
})();
