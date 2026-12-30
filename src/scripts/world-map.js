(() => {
  'use strict';

  const openBtn = document.getElementById('openWorldMapBtn');
  const modal = document.getElementById('worldMapModal');
  const closeBtn = document.getElementById('closeWorldMapBtn');
  const svg = document.getElementById('worldMapSvg');
  const pinsLayer = document.getElementById('worldPinsLayer');
  const routesLayer = document.getElementById('worldRoutesLayer');
  const viewport = document.getElementById('worldMapViewport');
  const mapStage = modal ? modal.querySelector('.world-map-stage') : null;
  const zoomLabel = document.getElementById('zoomLabel');
  const zoomInBtn = document.getElementById('zoomInBtn');
  const zoomOutBtn = document.getElementById('zoomOutBtn');
  const zoomResetBtn = document.getElementById('zoomResetBtn');
  const infoPanel = document.getElementById('worldInfoPanel');
  const infoTitle = document.getElementById('worldInfoTitle');
  const infoMeta = document.getElementById('worldInfoMeta');
  const infoDesc = document.getElementById('worldInfoDesc');
  const tourBtn = document.getElementById('worldTourBtn');
  const tooltip = document.getElementById('worldTooltip');
  const statTotal = document.getElementById('statTotalPlaces');
  const statTravel = document.getElementById('statTravelCount');
  const statDive = document.getElementById('statDiveCount');
  const filterBtns = [...document.querySelectorAll('.world-filter-btn')];

  if (!openBtn || !modal || !svg || !pinsLayer || !viewport) return;

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const TYPE_COLOR = { travel: '#fb7185', dive: '#22d3ee', both: '#34d399' };
  const TYPE_LABEL = { travel: 'Voyage', dive: 'Plongée', both: 'Voyage + Plongée' };

  const SPOTS = [
    {
      id: 'france',
      name: 'France',
      type: 'travel',
      lat: 46.6,
      lng: 2.2,
      meta: 'Voyage · Europe',
      desc: 'Base et explorations en France métropolitaine.',
      lx: 504,
      ly: 112,
      anchor: 'middle',
    },
    {
      id: 'saint-tropez',
      name: 'Saint-Tropez',
      type: 'both',
      lat: 43.27,
      lng: 6.64,
      meta: 'Voyage & Plongée · Côte d’Azur',
      desc: 'Séjour côtier et plongées méditerranéennes (tombants et faune marine).',
      lx: 534,
      ly: 120,
      anchor: 'start',
    },
    {
      id: 'capbreton',
      name: 'Capbreton',
      type: 'both',
      lat: 43.64,
      lng: -1.43,
      meta: 'Voyage & Plongée · Atlantique',
      desc: 'Spots de plongée et littoral des Landes.',
      lx: 468,
      ly: 124,
      anchor: 'end',
    },
    {
      id: 'estartit',
      name: "L'Estartit",
      type: 'dive',
      lat: 42.05,
      lng: 3.2,
      meta: 'Plongée · Méditerranée (îles Medes)',
      desc: 'Réserve marine et plongées sur la Costa Brava.',
      lx: 516,
      ly: 138,
      anchor: 'start',
    },
    {
      id: 'escala',
      name: "L'Escala",
      type: 'dive',
      lat: 42.12,
      lng: 3.13,
      meta: 'Plongée · Espagne (Costa Brava)',
      desc: 'Sites de plongée méditerranéens à L’Escala, sur la Costa Brava.',
      lx: 526,
      ly: 129,
      anchor: 'start',
    },
    {
      id: 'espagne',
      name: 'Espagne',
      type: 'travel',
      lat: 40.4,
      lng: -3.7,
      meta: 'Voyage · Europe',
      desc: 'Découvertes culturelles et côtières en Espagne.',
      lx: 472,
      ly: 147,
      anchor: 'end',
    },
    {
      id: 'lisbonne',
      name: 'Lisbonne',
      type: 'travel',
      lat: 38.72,
      lng: -9.14,
      meta: 'Voyage · Portugal',
      desc: 'Quartiers historiques, miradouros et bords du Tage.',
      lx: 454,
      ly: 158,
      anchor: 'end',
    },
    {
      id: 'londres',
      name: 'Londres',
      type: 'travel',
      lat: 51.51,
      lng: -0.13,
      meta: 'Voyage · Royaume-Uni',
      desc: 'Architecture, parcs, musées et pratique de l’anglais.',
      lx: 492,
      ly: 93,
      anchor: 'start',
    },
    {
      id: 'lanzarote',
      name: 'Île de Lanzarote',
      type: 'both',
      lat: 29.05,
      lng: -13.6,
      meta: 'Voyage & Plongée · Canaries',
      desc: 'Paysages volcaniques et plongées atlantiques.',
      lx: 446,
      ly: 168,
      anchor: 'end',
    },
    {
      id: 'italie',
      name: 'Italie',
      type: 'travel',
      lat: 41.9,
      lng: 12.5,
      meta: 'Voyage · Europe',
      desc: 'Patrimoine, gastronomie et voyages en Italie.',
      lx: 554,
      ly: 126,
      anchor: 'start',
    },
    {
      id: 'corse',
      name: 'Corse',
      type: 'travel',
      lat: 42.0,
      lng: 9.1,
      meta: 'Voyage · Méditerranée',
      desc: 'Criques, montagnes et sentiers de l’île de Beauté.',
      lx: 545,
      ly: 140,
      anchor: 'start',
    },
    {
      id: 'malte',
      name: 'Île de Malte',
      type: 'travel',
      lat: 35.9,
      lng: 14.45,
      meta: 'Voyage · Méditerranée',
      desc: 'Architecture et littoral maltais.',
      lx: 562,
      ly: 156,
      anchor: 'start',
    },
    {
      id: 'gozo',
      name: 'Île de Gozo',
      type: 'dive',
      lat: 36.04,
      lng: 14.25,
      meta: 'Plongée · Méditerranée',
      desc: 'Tombants, grottes et sites de plongée autour de Gozo.',
      lx: 562,
      ly: 169,
      anchor: 'start',
    },
    {
      id: 'irlande',
      name: 'Irlande',
      type: 'travel',
      lat: 53.3,
      lng: -7.8,
      meta: 'Voyage · Europe',
      desc: 'Falaises, musique et grands espaces irlandais.',
      lx: 465,
      ly: 94,
      anchor: 'end',
    },
    {
      id: 'suede',
      name: 'Suède',
      type: 'travel',
      lat: 59.3,
      lng: 18.0,
      meta: 'Voyage · Scandinavie',
      desc: 'Archipels, lumière nordique et séjours en Suède.',
      lx: 556,
      ly: 75,
      anchor: 'start',
    },
    {
      id: 'maroc',
      name: 'Maroc',
      type: 'travel',
      lat: 31.8,
      lng: -7.1,
      meta: 'Voyage · Afrique du Nord',
      desc: 'Villes impériales, Atlas et côte atlantique.',
      lx: 466,
      ly: 184,
      anchor: 'end',
    },
    {
      id: 'nyc',
      name: 'New York',
      type: 'travel',
      lat: 40.71,
      lng: -74.0,
      meta: 'Voyage · Amérique du Nord',
      desc: 'Manhattan, quartiers et panoramas urbains.',
      lx: 298,
      ly: 120,
      anchor: 'start',
    },
    {
      id: 'dc',
      name: 'Washington D.C.',
      type: 'travel',
      lat: 38.9,
      lng: -77.04,
      meta: 'Voyage · Amérique du Nord',
      desc: 'Monuments, musées et institutions fédérales.',
      lx: 282,
      ly: 152,
      anchor: 'end',
    },
    {
      id: 'uae',
      name: 'Émirats arabes unis',
      type: 'travel',
      lat: 24.45,
      lng: 54.65,
      meta: 'Voyage · Moyen-Orient',
      desc: 'Désert, architecture contemporaine et Golfe.',
      lx: 662,
      ly: 175,
      anchor: 'start',
    },
  ];

  const latLngToSvg = (lat, lng) => ({
    x: Number((((lng + 180) / 360) * 1000).toFixed(1)),
    y: Number((((90 - lat) / 180) * 480).toFixed(1)),
  });

  const makeSvg = (tag, attrs = {}) => {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
    return el;
  };

  let scale = 1,
    tx = 0,
    ty = 0;
  let dragging = false,
    startX = 0,
    startY = 0;
  let activeFilter = 'all',
    tourTimer = null,
    tourIndex = 0,
    lastFocused = null;

  const pinNodes = [];
  const chipNodes = [];

  const chipsContainer = document.createElement('div');
  chipsContainer.className = 'world-quick-chips';
  chipsContainer.setAttribute('aria-label', 'Accès rapide aux destinations');
  if (mapStage) mapStage.insertAdjacentElement('afterend', chipsContainer);

  const coords = SPOTS.map((s) => ({ ...s, ...latLngToSvg(s.lat, s.lng) }));
  const hub = coords[0];

  if (routesLayer) routesLayer.innerHTML = '';
  pinsLayer.innerHTML = '';

  coords.forEach((spot, idx) => {
    const color = TYPE_COLOR[spot.type] || '#fb7185';
    const g = makeSvg('g', {
      class: `world-pin type-${spot.type}`,
      transform: `translate(${spot.x}, ${spot.y})`,
      tabindex: '0',
      role: 'button',
      'aria-label': `${spot.name} — ${spot.meta}`,
    });
    g.dataset.id = spot.id;
    g.dataset.type = spot.type;
    g.dataset.idx = String(idx);

    const scaler = makeSvg('g', { class: 'world-pin-scaler' });
    const radar = makeSvg('circle', { class: 'world-pin-radar', cx: 0, cy: 0, r: 6 });
    radar.style.animationDelay = `${(idx * 0.25).toFixed(2)}s`;
    const ring = makeSvg('circle', { class: 'world-pin-ring', r: 9, stroke: color, fill: 'none' });
    const dot = makeSvg('circle', { class: 'world-pin-dot', r: 4.5, fill: color });

    const lx = spot.lx - spot.x;
    const ly = spot.ly - spot.y;
    const anchor = spot.anchor || 'middle';

    scaler.append(radar, ring, dot);

    if (Math.hypot(lx, ly) > 14) {
      scaler.appendChild(
        makeSvg('line', {
          x1: 0,
          y1: 0,
          x2: anchor === 'end' ? lx + 3 : anchor === 'start' ? lx - 3 : lx,
          y2: ly - 3,
          stroke: color,
          'stroke-width': 1,
          'stroke-opacity': 0.65,
          'pointer-events': 'none',
        })
      );
    }

    const label = makeSvg('text', {
      class: 'world-pin-label',
      x: lx,
      y: ly,
      'text-anchor': anchor,
    });
    label.textContent = spot.name;
    scaler.appendChild(label);
    g.appendChild(scaler);

    g.addEventListener('click', () => {
      stopTour();
      selectSpot(idx);
    });
    g.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        stopTour();
        selectSpot(idx);
      }
    });
    g.addEventListener('pointerenter', (e) => {
      if (tooltip) {
        tooltip.textContent = `${spot.name} · ${TYPE_LABEL[spot.type]}`;
        tooltip.style.left = `${e.clientX}px`;
        tooltip.style.top = `${e.clientY}px`;
        tooltip.classList.add('show');
      }
      highlightRoute(idx);
    });
    g.addEventListener('pointermove', (e) => {
      if (tooltip && tooltip.classList.contains('show')) {
        tooltip.style.left = `${e.clientX}px`;
        tooltip.style.top = `${e.clientY}px`;
      }
    });
    g.addEventListener('pointerleave', () => {
      if (tooltip) tooltip.classList.remove('show');
      if (!tourTimer) highlightRoute(-1);
    });

    pinsLayer.appendChild(g);
    pinNodes.push(g);

    if (routesLayer && idx !== 0) {
      const dist = Math.hypot(spot.x - hub.x, spot.y - hub.y);
      const mx = (hub.x + spot.x) / 2;
      const my = (hub.y + spot.y) / 2 - Math.min(65, dist * 0.18);
      const arc = makeSvg('path', {
        class: 'world-route-arc',
        d: `M ${hub.x} ${hub.y} Q ${mx} ${my} ${spot.x} ${spot.y}`,
      });
      arc.dataset.pinIdx = String(idx);
      routesLayer.appendChild(arc);
    }

    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'world-chip-btn';
    chip.textContent = spot.name;
    chip.addEventListener('click', () => {
      stopTour();
      selectSpot(idx);
    });
    chipsContainer.appendChild(chip);
    chipNodes.push(chip);
  });

  const travelCount = SPOTS.filter((s) => s.type === 'travel' || s.type === 'both').length;
  const diveCount = SPOTS.filter((s) => s.type === 'dive' || s.type === 'both').length;
  if (statTotal) statTotal.textContent = `📍 Lieux : ${SPOTS.length}`;
  if (statTravel) statTravel.textContent = `✈️ Voyages : ${travelCount}`;
  if (statDive) statDive.textContent = `🤿 Plongées : ${diveCount}`;

  function highlightRoute(activeIdx) {
    if (!routesLayer) return;
    routesLayer.querySelectorAll('.world-route-arc').forEach((arc) => {
      arc.classList.toggle(
        'is-highlighted',
        activeIdx >= 0 && Number(arc.dataset.pinIdx) === activeIdx
      );
    });
  }

  function selectSpot(idx) {
    const spot = SPOTS[idx];
    if (!spot) return;
    pinNodes.forEach((n, i) => n.classList.toggle('is-active', i === idx));
    chipNodes.forEach((c, i) => c.classList.toggle('is-selected', i === idx));
    if (pinNodes[idx] && pinNodes[idx].parentNode)
      pinNodes[idx].parentNode.appendChild(pinNodes[idx]);
    highlightRoute(idx);

    if (infoTitle) infoTitle.textContent = spot.name;
    if (infoMeta) infoMeta.textContent = spot.meta;
    if (infoDesc) infoDesc.textContent = spot.desc;
    if (infoPanel) {
      infoPanel.classList.remove('is-animating');
      void infoPanel.offsetWidth;
      infoPanel.classList.add('is-animating');
    }
  }

  function applyTransform() {
    viewport.style.setProperty('--map-tx', `${tx}px`);
    viewport.style.setProperty('--map-ty', `${ty}px`);
    viewport.style.setProperty('--map-scale', String(scale));
    const pinScale = Math.max(0.38, Math.min(1, 1 / Math.pow(scale, 0.72))).toFixed(3);
    pinNodes.forEach((n) => n.style.setProperty('--pin-scale', pinScale));
    if (zoomLabel) zoomLabel.textContent = `${Math.round(scale * 100)}%`;
  }

  function clampPan(nextTx, nextTy, nextScale) {
    if (!mapStage) return { x: nextTx, y: nextTy };
    const stageW = mapStage.clientWidth || viewport.offsetWidth || 1000;
    const stageH = mapStage.clientHeight || viewport.offsetHeight || 480;
    const viewW = viewport.offsetWidth || stageW;
    const viewH = viewport.offsetHeight || stageH;
    const maxTx = Math.max(0, ((nextScale - 1) * viewW) / 2);
    const minTx = Math.min(0, stageW - ((nextScale + 1) * viewW) / 2);
    const maxTy = Math.max(0, ((nextScale - 1) * viewH) / 2);
    const minTy = Math.min(0, stageH - ((nextScale + 1) * viewH) / 2);
    return {
      x: minTx <= maxTx ? Math.max(minTx, Math.min(maxTx, nextTx)) : 0,
      y: minTy <= maxTy ? Math.max(minTy, Math.min(maxTy, nextTy)) : 0,
    };
  }

  function focusOnSpot(idx, targetScale) {
    const spot = coords[idx];
    if (!spot || !mapStage) return;
    const stageW = mapStage.clientWidth || viewport.offsetWidth || 1000;
    const stageH = mapStage.clientHeight || viewport.offsetHeight || 480;
    const viewW = viewport.offsetWidth || stageW;
    const viewH = viewport.offsetHeight || stageH;

    const desiredScale =
      typeof targetScale === 'number'
        ? targetScale
        : spot.type === 'travel' &&
            ['france', 'espagne', 'italie', 'irlande', 'suede', 'maroc', 'uae'].includes(spot.id)
          ? 2.5
          : 3.1;
    scale = Math.max(1, Math.min(3.5, Number(desiredScale.toFixed(2))));

    const px = (spot.x / 1000) * viewW;
    const py = (spot.y / 480) * viewH;
    const dx = px - viewW / 2;
    const dy = py - viewH / 2;

    const rawTx = stageW / 2 - viewW / 2 - scale * dx;
    const rawTy = stageH / 2 - viewH / 2 - scale * dy;
    const clamped = clampPan(rawTx, rawTy, scale);
    tx = Number(clamped.x.toFixed(1));
    ty = Number(clamped.y.toFixed(1));

    viewport.classList.add('is-tour-panning');
    applyTransform();
  }

  function setZoom(next) {
    viewport.classList.remove('is-tour-panning');
    scale = Math.max(1, Math.min(3.5, Number(next.toFixed(2))));
    if (scale === 1) {
      tx = 0;
      ty = 0;
    } else {
      const clamped = clampPan(tx, ty, scale);
      tx = clamped.x;
      ty = clamped.y;
    }
    applyTransform();
  }

  if (zoomInBtn)
    zoomInBtn.addEventListener('click', () => {
      stopTour();
      setZoom(scale + 0.35);
    });
  if (zoomOutBtn)
    zoomOutBtn.addEventListener('click', () => {
      stopTour();
      setZoom(scale - 0.35);
    });
  if (zoomResetBtn)
    zoomResetBtn.addEventListener('click', () => {
      stopTour();
      setZoom(1);
    });

  if (mapStage) {
    mapStage.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        stopTour();
        setZoom(scale + (e.deltaY < 0 ? 0.25 : -0.25));
      },
      { passive: false }
    );
  }

  viewport.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.world-pin') || scale <= 1) return;
    stopTour();
    dragging = true;
    viewport.classList.add('is-dragging');
    startX = e.clientX - tx;
    startY = e.clientY - ty;
    viewport.setPointerCapture(e.pointerId);
  });
  viewport.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    tx = e.clientX - startX;
    ty = e.clientY - startY;
    applyTransform();
  });
  const stopDrag = () => {
    dragging = false;
    viewport.classList.remove('is-dragging');
  };
  viewport.addEventListener('pointerup', stopDrag);
  viewport.addEventListener('pointercancel', stopDrag);

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      stopTour();
      activeFilter = btn.dataset.mapFilter || 'all';
      filterBtns.forEach((b) => b.classList.toggle('active', b === btn));
      SPOTS.forEach((spot, i) => {
        const show = activeFilter === 'all' || spot.type === activeFilter || spot.type === 'both';
        pinNodes[i].classList.toggle('is-hidden', !show);
        chipNodes[i].style.display = show ? '' : 'none';
      });
    });
  });

  function stopTour() {
    clearInterval(tourTimer);
    tourTimer = null;
    viewport.classList.remove('is-tour-panning');
    svg.classList.remove('is-tour-active');
    if (tourBtn) {
      tourBtn.classList.remove('is-playing');
      tourBtn.setAttribute('aria-pressed', 'false');
      tourBtn.textContent = '▶ Visite guidée';
    }
  }

  function startTour() {
    stopTour();
    const visibleIdxs = () =>
      pinNodes.map((n, i) => (!n.classList.contains('is-hidden') ? i : -1)).filter((i) => i >= 0);
    if (!visibleIdxs().length) return;
    svg.classList.add('is-tour-active');
    if (tourBtn) {
      tourBtn.classList.add('is-playing');
      tourBtn.setAttribute('aria-pressed', 'true');
      tourBtn.textContent = '⏸ Pause visite';
    }
    const step = () => {
      const idxs = visibleIdxs();
      if (!idxs.length) {
        stopTour();
        return;
      }
      const nextIdx = idxs[tourIndex % idxs.length];
      selectSpot(nextIdx);
      focusOnSpot(nextIdx);
      tourIndex++;
    };
    step();
    tourTimer = setInterval(step, 2800);
  }

  if (tourBtn) tourBtn.addEventListener('click', () => (tourTimer ? stopTour() : startTour()));

  function openModal() {
    lastFocused = document.activeElement;
    modal.hidden = false;
    requestAnimationFrame(() => modal.classList.add('open'));
    if (closeBtn) closeBtn.focus();
    const firstVisible = pinNodes.findIndex((n) => !n.classList.contains('is-hidden'));
    selectSpot(firstVisible >= 0 ? firstVisible : 0);
  }

  function closeModal() {
    stopTour();
    setZoom(1);
    if (tooltip) tooltip.classList.remove('show');
    modal.classList.remove('open');
    setTimeout(() => {
      modal.hidden = true;
    }, 200);
    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
  }

  openBtn.addEventListener('click', openModal);
  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) closeModal();
  });

  applyTransform();
})();
