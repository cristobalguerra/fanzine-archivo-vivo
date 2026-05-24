(() => {
  // ---------- Fanzine setup ----------

  const SPREADS = 5; // 5 spreads = 10 pages
  const TOTAL_PAGES = SPREADS * 2;

  const container = document.getElementById('fanzine');
  const prevBtn = document.getElementById('prev');
  const nextBtn = document.getElementById('next');
  const pageLabel = document.getElementById('pageLabel');

  for (let i = 0; i < TOTAL_PAGES; i++) {
    const page = document.createElement('div');
    page.className = 'page';
    page.classList.add(i % 2 === 0 ? 'page--right' : 'page--left');
    page.dataset.index = String(i);
    container.appendChild(page);
  }

  const pageFlip = new St.PageFlip(container, {
    width: 420,
    height: 580,
    size: 'stretch',
    minWidth: 240,
    maxWidth: 900,
    minHeight: 320,
    maxHeight: 1240,
    maxShadowOpacity: 0.4,
    showCover: false,
    flippingTime: 700,
    usePortrait: false,
    autoSize: true,
    mobileScrollSupport: false,
    drawShadow: true,
    swipeDistance: 30,
    clickEventForward: false,
    useMouseEvents: true,
    showPageCorners: true,
  });

  pageFlip.loadFromHTML(document.querySelectorAll('.page'));
  requestAnimationFrame(() => pageFlip.turnToPage(0));

  const updateLabel = (pageIndex) => {
    const total = pageFlip.getPageCount();
    const idx = typeof pageIndex === 'number' ? pageIndex : pageFlip.getCurrentPageIndex();
    const current = idx + 1;
    pageLabel.textContent = `${String(current).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
  };

  pageFlip.on('flip', (e) => updateLabel(e.data));
  pageFlip.on('init', () => updateLabel(0));
  updateLabel(0);

  prevBtn.addEventListener('click', () => pageFlip.flipPrev('top'));
  nextBtn.addEventListener('click', () => pageFlip.flipNext('top'));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') pageFlip.flipPrev('top');
    if (e.key === 'ArrowRight') pageFlip.flipNext('top');
  });

  // ---------- Fragments around the fanzine ----------
  //
  // Each fragment is a small archival artifact (photo negative, handwritten
  // note, date card, paper clipping, archival document, museum label, stamp,
  // polaroid). Tapping a fragment draws a thin line from the fragment to the
  // book and turns the fanzine to its linked page.

  /** @typedef {{ type: string, x: number, y: number, rot: number, scale: number, depth?: 'back', target: number, content?: any, dur?: number, delay?: number }} Frag */

  /** @type {Frag[]} */
  const FRAGMENTS = [
    // Left side
    { type: 'negative', x: 9,  y: 22, rot: -7, scale: 1.0,  target: 0, content: { id: 'FZ–047·A' } },
    { type: 'date',     x: 4,  y: 42, rot: 5,  scale: 0.95, target: 2, content: { year: '1971', sub: 'jul · viii' } },
    { type: 'note',     x: 11, y: 60, rot: -4, scale: 1.0,  target: 4, content: { text: '[MEMORIA]' } },
    { type: 'stamp',    x: 5,  y: 80, rot: -10, scale: 0.95, target: 6, depth: 'back', content: { num: 'MCMLXXI' } },
    { type: 'label',    x: 14, y: 9,  rot: 3,  scale: 0.9,  target: 1, content: { num: 'N° 0142', meta: 'inv. archivo' } },
    { type: 'polaroid', x: 13, y: 90, rot: 7,  scale: 0.9,  target: 3, depth: 'back', content: { cap: '[DESCRIPCIÓN]' } },

    // Right side
    { type: 'clipping', x: 91, y: 18, rot: 6,  scale: 1.0,  target: 1, content: { text: '[DESCRIPCIÓN] · recorte' } },
    { type: 'document', x: 95, y: 42, rot: -3, scale: 0.95, target: 5, content: {} },
    { type: 'polaroid', x: 88, y: 64, rot: 5,  scale: 1.0,  target: 7, content: { cap: '[DESCRIPCIÓN]' } },
    { type: 'note',     x: 95, y: 84, rot: -6, scale: 0.85, target: 9, depth: 'back', content: { text: '[NOTA DE ARCHIVO]' } },
    { type: 'stamp',    x: 86, y: 8,  rot: 9,  scale: 0.85, target: 8, content: { num: 'MCMLXXXII' } },
    { type: 'date',     x: 92, y: 94, rot: 2,  scale: 0.85, target: 4, depth: 'back', content: { year: '1996', sub: 'mar · iv' } },

    // Top / bottom slivers
    { type: 'negative', x: 50, y: 4,  rot: 1,  scale: 0.7,  target: 6, depth: 'back', content: { id: 'FZ–088·C' } },
    { type: 'label',    x: 49, y: 95, rot: -1, scale: 0.75, target: 2, depth: 'back', content: { num: 'N° 0317', meta: 'fragmento' } },
  ];

  const PLACEHOLDER_BY_TYPE = {
    negative: '[ID DE FOTOGRAFÍA]',
    note: '[MEMORIA]',
    date: '[FECHA]',
    clipping: '[DESCRIPCIÓN]',
    document: '[NOTA DE ARCHIVO]',
    label: '[LUGAR]',
    stamp: '[FECHA]',
    polaroid: '[DESCRIPCIÓN]',
  };

  const fragmentsLayer = document.getElementById('fragments');
  const connections = document.getElementById('connections');

  const buildFragmentInner = (data) => {
    switch (data.type) {
      case 'negative':
        return `
          <div class="neg-strip">
            <div class="neg-sprockets">
              ${'<span></span>'.repeat(8)}
            </div>
            <div class="neg-frame">
              <span class="neg-id">${data.content?.id ?? '—'}</span>
            </div>
            <div class="neg-sprockets">
              ${'<span></span>'.repeat(8)}
            </div>
          </div>`;
      case 'note':
        return `
          <div class="note-card">
            <span class="note-text">${data.content?.text ?? '[MEMORIA]'}</span>
          </div>`;
      case 'date':
        return `
          <div class="date-card">
            <span class="date-eyebrow">fecha</span>
            <span class="date-large">${data.content?.year ?? '[FECHA]'}</span>
            <span class="date-small">${data.content?.sub ?? '—'}</span>
          </div>`;
      case 'clipping':
        return `
          <div class="clip-card">${data.content?.text ?? '[DESCRIPCIÓN]'}</div>`;
      case 'document':
        return `
          <div class="doc-card">
            <div class="doc-header">[NOTA DE ARCHIVO]</div>
            <div class="doc-lines">
              <div class="doc-line"></div>
              <div class="doc-line"></div>
              <div class="doc-line"></div>
              <div class="doc-line"></div>
            </div>
          </div>`;
      case 'label':
        return `
          <div class="label-card">
            <span class="label-num">${data.content?.num ?? 'N° 000'}</span>
            <span class="label-title">[LUGAR]</span>
            <div class="label-rule"></div>
            <span class="label-meta">${data.content?.meta ?? 'archivo'}</span>
          </div>`;
      case 'stamp':
        return `
          <div class="stamp-circle">
            <span class="stamp-text">[FECHA]</span>
            <span class="stamp-num">${data.content?.num ?? 'MCMLXXI'}</span>
          </div>`;
      case 'polaroid':
        return `
          <div class="pol-card">
            <div class="pol-photo"></div>
            <span class="pol-caption">${data.content?.cap ?? '[DESCRIPCIÓN]'}</span>
          </div>`;
      default:
        return '';
    }
  };

  const renderFragments = () => {
    fragmentsLayer.innerHTML = '';
    FRAGMENTS.forEach((data, idx) => {
      const wrap = document.createElement('button');
      wrap.type = 'button';
      wrap.className = 'frag-wrap' + (data.depth === 'back' ? ' frag-wrap--back' : '');
      wrap.style.left = `${data.x}%`;
      wrap.style.top = `${data.y}%`;
      wrap.dataset.target = String(data.target);
      wrap.dataset.type = data.type;
      wrap.setAttribute('aria-label',
        `Fragmento de archivo: ${data.type}. Toca para revelar página ${data.target + 1}.`);

      const drift = document.createElement('span');
      drift.className = 'frag-drift';
      drift.style.setProperty('--dur', `${12 + (idx % 5) * 1.7}s`);
      drift.style.setProperty('--delay', `${-(idx * 0.9)}s`);

      const frag = document.createElement('span');
      frag.className = `frag frag--${data.type}`;
      frag.style.setProperty('--rot', `${data.rot}deg`);
      frag.style.setProperty('--scale', String(data.scale));

      frag.innerHTML = buildFragmentInner(data);

      const tag = document.createElement('span');
      tag.className = 'frag-tag';
      tag.textContent = PLACEHOLDER_BY_TYPE[data.type] ?? '[ARCHIVO]';

      drift.appendChild(frag);
      drift.appendChild(tag);
      wrap.appendChild(drift);
      wrap.addEventListener('click', () => activateFragment(wrap, data));
      fragmentsLayer.appendChild(wrap);
    });
  };

  renderFragments();

  // ---------- Connection lines between fragment and fanzine page ----------

  const SVG_NS = 'http://www.w3.org/2000/svg';
  let activeTimeout;
  let activeWrap;

  const clearConnection = () => {
    connections.classList.remove('is-fading');
    while (connections.firstChild) connections.removeChild(connections.firstChild);
  };

  const fadeOutConnection = () => {
    connections.classList.add('is-fading');
  };

  const drawConnection = (wrap, targetPage) => {
    const stageRect = document.querySelector('.stage').getBoundingClientRect();
    const fragRect = wrap.getBoundingClientRect();
    const bookRect = container.getBoundingClientRect();

    if (!stageRect.width || !bookRect.width) return;

    connections.setAttribute('viewBox', `0 0 ${stageRect.width} ${stageRect.height}`);

    const fragCx = fragRect.left + fragRect.width / 2 - stageRect.left;
    const fragCy = fragRect.top + fragRect.height / 2 - stageRect.top;
    const bookCx = bookRect.left + bookRect.width / 2 - stageRect.left;

    const onLeft = fragCx < bookCx;
    const targetX = onLeft
      ? bookRect.left - stageRect.left + 6
      : bookRect.right - stageRect.left - 6;

    // y-position on the book edge: follow fragment vertically, clamped inside book
    const minY = bookRect.top - stageRect.top + 24;
    const maxY = bookRect.bottom - stageRect.top - 24;
    const targetY = Math.max(minY, Math.min(maxY, fragCy));

    // Bring fragment endpoint slightly toward the book to avoid covering content
    const dx = targetX - fragCx;
    const dy = targetY - fragCy;
    const len = Math.hypot(dx, dy) || 1;
    const startX = fragCx + (dx / len) * 38;
    const startY = fragCy + (dy / len) * 38;

    // Subtle quadratic curve toward the spine for an organic feel
    const midX = (startX + targetX) / 2 + (onLeft ? -10 : 10);
    const midY = (startY + targetY) / 2;
    const d = `M ${startX} ${startY} Q ${midX} ${midY} ${targetX} ${targetY}`;

    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', d);
    path.setAttribute('class', 'conn-line');

    const dotA = document.createElementNS(SVG_NS, 'circle');
    dotA.setAttribute('cx', String(startX));
    dotA.setAttribute('cy', String(startY));
    dotA.setAttribute('r', '2');
    dotA.setAttribute('class', 'conn-dot');

    const dotB = document.createElementNS(SVG_NS, 'circle');
    dotB.setAttribute('cx', String(targetX));
    dotB.setAttribute('cy', String(targetY));
    dotB.setAttribute('r', '2.5');
    dotB.setAttribute('class', 'conn-dot');

    const halo = document.createElementNS(SVG_NS, 'circle');
    halo.setAttribute('cx', String(targetX));
    halo.setAttribute('cy', String(targetY));
    halo.setAttribute('r', '7');
    halo.setAttribute('class', 'conn-halo');

    clearConnection();
    connections.appendChild(path);
    connections.appendChild(dotA);
    connections.appendChild(dotB);
    connections.appendChild(halo);

    // Set dash values based on actual path length so the draw-in animation works
    const length = path.getTotalLength();
    path.style.strokeDasharray = String(length);
    path.style.strokeDashoffset = String(length);
  };

  const activateFragment = (wrap, data) => {
    document.querySelectorAll('.frag-wrap--active').forEach((el) => {
      if (el !== wrap) el.classList.remove('frag-wrap--active');
    });

    wrap.classList.add('frag-wrap--active');
    activeWrap = wrap;

    drawConnection(wrap, data.target);

    // Animate the fanzine to the target page after a brief beat so the line
    // is visible before the page turns.
    setTimeout(() => {
      const current = pageFlip.getCurrentPageIndex();
      if (current !== data.target) {
        try {
          pageFlip.flip(data.target, 'top');
        } catch (err) {
          pageFlip.turnToPage(data.target);
        }
      }
    }, 250);

    clearTimeout(activeTimeout);
    activeTimeout = setTimeout(() => {
      fadeOutConnection();
      setTimeout(() => {
        wrap.classList.remove('frag-wrap--active');
        clearConnection();
        activeWrap = null;
      }, 700);
    }, 4200);
  };

  // Redraw line on resize so it tracks the fragment / book
  window.addEventListener('resize', () => {
    if (activeWrap) {
      const data = FRAGMENTS.find((_, i) =>
        fragmentsLayer.children[i] === activeWrap
      );
      if (data) drawConnection(activeWrap, data.target);
    }
  });
})();
