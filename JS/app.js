/* Human-friendly JS for site interactions
   - Search toggles (desktop + mobile)
   - Close search on outside click / Escape
   - Bootstrap carousel init + caption animation
   - Mobile collapse auto-close when a link clicked
   - Demo cart/user handlers
   - Products grid rendering + quick floating detail panel
   - Full-screen overlay for "View" links
*/

/* -----------------------
   Utilities
   ----------------------- */
function safeGet(id) {
  return document.getElementById(id) || null;
}

function htmlEscape(str) {
  if (str === undefined || str === null) return '';
  return String(str).replace(/[&<>"]/g, function (m) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m];
  });
}

/* -----------------------
   Search toggle helpers
   ----------------------- */
(function initSearchToggles() {
  // desktop search toggle
  const btnDesktop = safeGet('btnSearchDesktop');
  const inputDesktop = safeGet('navSearchDesktop');
  if (btnDesktop && inputDesktop) {
    btnDesktop.addEventListener('click', function (ev) {
      const opened = inputDesktop.classList.toggle('open');
      if (opened) inputDesktop.focus();
      else inputDesktop.value = '';
      ev.stopPropagation();
    });
  }

  // mobile search toggle
  const btnMobile = safeGet('btnSearchMobile');
  const inputMobile = safeGet('navSearchMobile');
  if (btnMobile && inputMobile) {
    btnMobile.addEventListener('click', function (ev) {
      const opened = inputMobile.classList.toggle('open');
      if (opened) inputMobile.focus();
      else inputMobile.value = '';
      ev.stopPropagation();
    });
  }
})();

/* -----------------------
   Close search when clicking outside or pressing Escape
   ----------------------- */
(function initGlobalCloseHandlers() {
  document.addEventListener('click', function (ev) {
    const sd = safeGet('navSearchDesktop');
    const bd = safeGet('btnSearchDesktop');
    if (sd && bd && !sd.contains(ev.target) && !bd.contains(ev.target)) sd.classList.remove('open');

    const sm = safeGet('navSearchMobile');
    const bm = safeGet('btnSearchMobile');
    if (sm && bm && !sm.contains(ev.target) && !bm.contains(ev.target)) sm.classList.remove('open');
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') {
      const sd = safeGet('navSearchDesktop'); sd && sd.classList.remove('open');
      const sm = safeGet('navSearchMobile'); sm && sm.classList.remove('open');
    }
  });
})();

/* -----------------------
   Bootstrap carousel + caption animation
   ----------------------- */
(function initHeroCarousel() {
  const heroEl = safeGet('heroCarousel');
  if (!heroEl || typeof bootstrap === 'undefined') return;

  const carousel = bootstrap.Carousel.getOrCreateInstance(heroEl, {
    interval: 5000,
    pause: 'hover',
    ride: false,
    wrap: true
  });

  function animateCaption(slideEl) {
    if (!slideEl) return;
    const caption = slideEl.querySelector('.hero-caption');
    if (!caption) return;

    // remove previous 'in' classes
    caption.querySelectorAll('.in').forEach(function (el) { el.classList.remove('in'); });

    const title = caption.querySelector('h1');
    const para = caption.querySelector('p');
    const ctas = caption.querySelector('.hero-ctas');

    requestAnimationFrame(function () {
      if (title) title.classList.add('in');
      setTimeout(function () { if (para) para.classList.add('in'); }, 120);
      setTimeout(function () { if (ctas) ctas.classList.add('in'); }, 260);
    });
  }

  heroEl.addEventListener('slid.bs.carousel', function () {
    const active = heroEl.querySelector('.carousel-item.active');
    animateCaption(active);
  });

  window.addEventListener('load', function () {
    setTimeout(function () {
      const active = heroEl.querySelector('.carousel-item.active');
      animateCaption(active);
      carousel.cycle();
    }, 260);
  });

  const prevBtn = safeGet('prevSlideBtn');
  const nextBtn = safeGet('nextSlideBtn');
  prevBtn && prevBtn.addEventListener('click', function () { carousel.prev(); });
  nextBtn && nextBtn.addEventListener('click', function () { carousel.next(); });
})();

/* -----------------------
   Mobile collapse auto-close (when any link clicked)
   ----------------------- */
(function initMobileCollapseAutoClose() {
  const mobileLinks = document.querySelectorAll('.mobile-links a');
  if (!mobileLinks || mobileLinks.length === 0) return;
  mobileLinks.forEach(function (anchor) {
    anchor.addEventListener('click', function () {
      const coll = safeGet('mobileLinksCollapse');
      if (!coll) return;
      const bs = bootstrap.Collapse.getInstance(coll) || new bootstrap.Collapse(coll, { toggle: false });
      bs.hide();
    });
  });
})();

/* -----------------------
   Demo handlers: cart / user (simple demo alerts)
   ----------------------- */
(function initDemoHandlers() {
  document.querySelectorAll('[id^="btnCart"]').forEach(function (btn) {
    btn.addEventListener('click', function () { alert('Open cart UI'); });
  });
  document.querySelectorAll('[id^="btnUser"]').forEach(function (btn) {
    btn.addEventListener('click', function () { alert('Open login/profile'); });
  });
})();

/* -----------------------
   Products grid + quick floating panel
   (fetch data/products.json, render cards, open quick panel next to card)
   ----------------------- */
(async function initProductsGridAndQuickPanel() {
  const PRODUCTS_URL = 'data/products.json';
  const gridEl = safeGet('productsGrid');
  if (!gridEl) {
    console.warn('render aborted: #productsGrid not found');
    return;
  }

  let products = [];

  // fetch products.json
  try {
    const res = await fetch(PRODUCTS_URL);
    products = await res.json();
  } catch (err) {
    console.error('Failed to fetch products.json', err);
    return;
  }

  // render cards into grid
  function renderCards(list) {
    gridEl.innerHTML = '';
    list.forEach(function (p) {
      const col = document.createElement('div');
      col.className = 'col-6 col-md-3';

      const imageSrc = htmlEscape((p.images && p.images[0]) || p.image || '');
      const shortDesc = htmlEscape(p.shortDescription || p.short || '');
      const title = htmlEscape(p.name || '');
      const price = p.price != null ? htmlEscape(p.price) : '';
      const oldPrice = p.oldPrice != null ? htmlEscape(p.oldPrice) : '';

      col.innerHTML = '\
        <div class="card product-card h-100 position-relative clickable-card" data-id="' + htmlEscape(p.id) + '" role="button" tabindex="0">\
          <img src="' + imageSrc + '" class="card-img-top" alt="' + title + '">\
          <div class="card-body">\
            <h5 class="card-title text-white fw-bold">' + title + '</h5>\
            <p class="card-text small text-white-50">' + shortDesc + '</p>\
            <div class="d-flex align-items-center justify-content-between mt-3">\
              <div>' + (oldPrice ? '<div class="small text-white-50 text-decoration-line-through">$' + oldPrice + '</div>' : '') + '<strong style="color:#ffd7b8;">$' + price + '</strong></div>\
              <div class="d-flex flex-column align-items-end">\
                <a href="product.html?id=' + encodeURIComponent(p.id) + '" class="btn btn-sm btn-outline-light mb-1">View</a>\
                <button class="btn btn-sm btn-cta btn-add" data-id="' + htmlEscape(p.id) + '">Add</button>\
              </div>\
            </div>\
          </div>\
        </div>';

      gridEl.appendChild(col);
    });

    // attach handlers to clickable cards
    gridEl.querySelectorAll('.clickable-card').forEach(function (card) {
      card.addEventListener('click', function (ev) {
        // if the user clicked the "View" link or Add button, don't open quick panel
        if (ev.target.closest('a') || ev.target.closest('.btn-add')) return;

        const id = card.dataset.id && Number(card.dataset.id);
        const product = products.find(function (x) { return Number(x.id) === id; });
        if (product) {
          openQuickPanel(product, card);
        }
      });

      // keyboard support: Enter or Space opens quick panel
      card.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          const id = card.dataset.id && Number(card.dataset.id);
          const product = products.find(function (x) { return Number(x.id) === id; });
          if (product) openQuickPanel(product, card);
        }
      });
    });
  }

  // create a one-off quick detail panel element (absolute positioned)
  let quickPanel = safeGet('quickDetailPanel');
  if (!quickPanel) {
    quickPanel = document.createElement('div');
    quickPanel.id = 'quickDetailPanel';
    quickPanel.className = 'd-none';
    quickPanel.innerHTML = '\
      <div class="panel-close" title="Close" aria-label="Close quick view">&times;</div>\
      <div class="panel-row">\
        <div class="panel-thumb"><img id="qpanel-img" src="" alt=""></div>\
        <div class="panel-body">\
          <div id="qpanel-title" class="panel-title"></div>\
          <div id="qpanel-price" class="panel-price"></div>\
          <div id="qpanel-desc" class="panel-desc"></div>\
          <div id="qpanel-specs" class="panel-specs"></div>\
          <div class="panel-actions">\
            <button id="qpanel-add" class="btn btn-sm btn-cta">Add to cart</button>\
            <a id="qpanel-open" class="btn btn-sm btn-outline-light" href="#">Open product page</a>\
          </div>\
        </div>\
      </div>';
    document.body.appendChild(quickPanel);
  }

  // quickPanel elements
  const qImg = safeGet('qpanel-img');
  const qTitle = safeGet('qpanel-title');
  const qPrice = safeGet('qpanel-price');
  const qDesc = safeGet('qpanel-desc');
  const qSpecs = safeGet('qpanel-specs');
  const qAddBtn = safeGet('qpanel-add');
  const qOpenLink = safeGet('qpanel-open');
  const qCloseBtn = quickPanel.querySelector('.panel-close');

  function openQuickPanel(product, cardEl) {
    qImg.src = (product.images && product.images[0]) || product.image || '';
    qImg.alt = product.name || '';
    qTitle.textContent = product.name || '';
    qPrice.innerHTML = product.oldPrice ? '<small class="text-white-50 text-decoration-line-through">$' + htmlEscape(product.oldPrice) + '</small> <strong style="color:#ffd7b8;">$' + htmlEscape(product.price) + '</strong>' : '<strong style="color:#ffd7b8;">$' + htmlEscape(product.price) + '</strong>';
    qDesc.textContent = product.shortDescription || product.short || product.description || '';
    qSpecs.innerHTML = Object.entries(product.specs || {}).slice(0, 5).map(function (entry) {
      const k = htmlEscape(entry[0]), v = htmlEscape(entry[1]);
      return '<div><strong class="text-white-50">' + k + ':</strong> <span class="text-white ms-1">' + v + '</span></div>';
    }).join('');

    qAddBtn.onclick = function () { alert('Added "' + (product.name || '') + '" to cart (demo)'); };
    qOpenLink.href = 'product.html?id=' + encodeURIComponent(product.id);

    // make panel visible then position it
    quickPanel.classList.remove('d-none');
    quickPanel.classList.add('show');

    // compute position near the card
    const rect = cardEl.getBoundingClientRect();
    // force a measurement of panel for width/height (it may be display:none before)
    quickPanel.style.left = '0px';
    quickPanel.style.top = '0px';

    // set initial left/top near right side
    const pageX = window.pageXOffset || document.documentElement.scrollLeft;
    const pageY = window.pageYOffset || document.documentElement.scrollTop;
    const panelRect = quickPanel.getBoundingClientRect();

    let left = rect.right + 12 + pageX;
    let top = rect.top + pageY;

    // if overflow right, try left side; else center above/below as needed
    if (left + panelRect.width > (window.innerWidth + pageX - 12)) {
      left = rect.left - panelRect.width - 12 + pageX;
      if (left < 8 + pageX) {
        left = Math.max(8 + pageX, rect.left + (rect.width / 2) - (panelRect.width / 2) + pageX);
        top = rect.top + pageY - (panelRect.height || 220) - 12;
      }
    }

    if (top < (pageY + 8)) top = rect.bottom + pageY + 8;

    quickPanel.style.left = Math.round(left) + 'px';
    quickPanel.style.top = Math.round(top) + 'px';

    // small vertical correction if bottom overflows
    requestAnimationFrame(function () {
      const pr = quickPanel.getBoundingClientRect();
      const overflow = pr.bottom - window.innerHeight;
      if (overflow > 0) {
        quickPanel.style.top = Math.max(8 + pageY, pr.top + pageY - overflow - 12) + 'px';
      }
    });
  }

  function closeQuickPanel() {
    if (!quickPanel) return;
    quickPanel.classList.add('d-none');
    quickPanel.classList.remove('show');
  }

  // close handlers: close button, Escape, click outside
  qCloseBtn && qCloseBtn.addEventListener('click', closeQuickPanel);
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') closeQuickPanel(); });
  document.addEventListener('click', function (ev) {
    if (quickPanel.classList.contains('d-none')) return;
    const path = ev.composedPath ? ev.composedPath() : (ev.path || []);
    if (!path.includes(quickPanel) && !ev.target.closest('.clickable-card')) closeQuickPanel();
  });

  // initial render
  renderCards(products);
})();

/* -----------------------
   Full-screen overlay for "View" links
   (intercepts links like product.html?id=... and shows overlay instead)
   ----------------------- */
(function initFullScreenOverlay() {
  const PRODUCTS_URL = 'data/products.json';
  // build overlay DOM once
  let overlay = safeGet('fullScreenPanelOverlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'fullScreenPanelOverlay';
    overlay.innerHTML = '\
      <div id="fullScreenPanel" role="dialog" aria-modal="true" aria-label="Product details">\
        <div id="fsp-image"><img id="fsp-img" src="" alt="Product image"></div>\
        <div id="fsp-details">\
          <div id="fsp-title"></div>\
          <div><span id="fsp-oldprice"></span><div id="fsp-price"></div></div>\
          <div id="fsp-desc"></div>\
          <div id="fsp-specs"></div>\
          <div id="fsp-actions">\
            <button id="fsp-add" class="btn btn-cta">Add to cart</button>\
            <a id="fsp-openpage" class="btn btn-outline-light btn-outline">Open product page</a>\
          </div>\
        </div>\
      </div>\
      <button id="fsp-close" aria-label="Close product details">&times;</button>';
    document.body.appendChild(overlay);
  }

  const panel = safeGet('fullScreenPanel');
  const fspImg = safeGet('fsp-img');
  const fspTitle = safeGet('fsp-title');
  const fspPrice = safeGet('fsp-price');
  const fspOld = safeGet('fsp-oldprice');
  const fspDesc = safeGet('fsp-desc');
  const fspSpecs = safeGet('fsp-specs');
  const fspAdd = safeGet('fsp-add');
  const fspOpen = safeGet('fsp-openpage');
  const fspClose = safeGet('fsp-close');

  let cache = null;

  async function loadProductsOnce() {
    if (cache) return cache;
    try {
      const res = await fetch(PRODUCTS_URL);
      cache = await res.json();
      return cache;
    } catch (err) {
      console.error('Failed to load products.json for full-screen panel', err);
      cache = [];
      return cache;
    }
  }

  function idFromHref(href) {
    try {
      const u = new URL(href, location.href);
      return u.searchParams.get('id');
    } catch (e) {
      return null;
    }
  }

  function openOverlay(product) {
    if (!product) return;
    fspImg.src = (product.images && product.images[0]) || product.image || '';
    fspImg.alt = product.name || 'Product image';
    fspTitle.textContent = product.name || '';
    fspPrice.textContent = '$' + (product.price ?? '');
    fspOld.textContent = product.oldPrice ? '$' + product.oldPrice : '';
    fspDesc.textContent = product.description || product.shortDescription || product.short || '';
    fspSpecs.innerHTML = Object.entries(product.specs || {}).map(function (entry) {
      return '<div><strong class="text-white-50">' + htmlEscape(entry[0]) + ':</strong> <span class="text-white ms-1">' + htmlEscape(entry[1]) + '</span></div>';
    }).join('');
    fspOpen.href = 'product.html?id=' + encodeURIComponent(product.id);

    fspAdd.onclick = function () { alert('Added "' + (product.name || '') + '" to cart (demo)'); };

    overlay.classList.add('show');
    // make dialog focusable and focus for accessibility
    panel.setAttribute('tabindex', '-1');
    panel.focus();
    // lock scrolling
    document.documentElement.style.overflow = 'hidden';
  }

  function closeOverlay() {
    overlay.classList.remove('show');
    document.documentElement.style.overflow = '';
  }

  fspClose && fspClose.addEventListener('click', closeOverlay);
  overlay.addEventListener('click', function (ev) {
    if (!ev.target.closest('#fullScreenPanel')) closeOverlay();
  });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') closeOverlay(); });

  // intercept clicks on links pointing to product.html?id=...
  document.addEventListener('click', async function (ev) {
    const anchor = ev.target.closest('a[href*="product.html?id="]');
    if (!anchor) return;
    ev.preventDefault();

    const id = idFromHref(anchor.getAttribute('href'));
    if (!id) return;

    const products = await loadProductsOnce();
    const product = products.find(function (p) { return String(p.id) === String(id); });
    if (!product) {
      console.warn('Product not found for id', id);
      // fallback to navigate in case of missing product
      location.href = anchor.href;
      return;
    }
    openOverlay(product);
  }, { passive: false });
})();
