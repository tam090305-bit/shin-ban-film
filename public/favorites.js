(function () {
  const STORAGE_FAVS_KEY = 'shinbanfilm_favorites';
  const STORAGE_CART_KEY = 'shinbanfilm_cart';
  const STORAGE_STOCK_KEY = 'shinbanfilm_stock';
  const DEFAULT_STOCK = {
    'kodak-gold-200': 40,
    'fuji-c200': 35,
    'kodak-colorplus': 30,
    'fuji-c400': 25,
    'kodak-ultramax': 28,
    'rosfilm-400': 20,
    'yesstar-400': 25,
    'instax-mini-rainbow': 20,
    'instax-mini-white': 30,
    'instax-mini-pink-lemonade': 20,
    'instax-mini-soft-lavender': 20,
    'instax-mini-sprinkles': 20,
    'instax-mini-mermaid-tail': 20,
    'instax-mini-macaron': 20,
    'instax-mini-white-20': 25,
    'instax-mini-photo-slide': 20,
    'yesstar-200': 25,
    'instax-mini-black': 20
  };

  const CATALOG = {
    'kodak-gold-200': {
      id: 'kodak-gold-200',
      name: 'Kodak Gold 200',
      price: 255000,
      spec: '35MM • 36 KIỂU • ISO 200',
      img: 'images/kodak_gold_200.jpg',
      detailPage: 'detail-kodak-gold.html'
    },
    'fuji-c200': {
      id: 'fuji-c200',
      name: 'Fuji C200',
      price: 265000,
      spec: '35MM • 36 KIỂU • ISO 200',
      img: 'images/fuji_c200.jpg',
      detailPage: 'detail-fuji-c200.html'
    },
    'kodak-colorplus': {
      id: 'kodak-colorplus',
      name: 'Kodak ColorPlus',
      price: 255000,
      spec: '35MM • 36 KIỂU • ISO 200',
      img: 'images/kodak_colorplus.jpg',
      detailPage: 'detail-colorplus.html'
    },
    'fuji-c400': {
      id: 'fuji-c400',
      name: 'Fuji C400',
      price: 285000,
      spec: '35MM • 36 KIỂU • ISO 400',
      img: 'images/fuji_c400.jpg',
      detailPage: 'detail-fuji-c400.html'
    },
    'kodak-ultramax': {
      id: 'kodak-ultramax',
      name: 'UltraMax 400',
      price: 275000,
      spec: '35MM • 36 KIỂU • ISO 400',
      img: 'images/kodak_ultramax.jpg',
      detailPage: 'detail-ultramax.html'
    },
    'rosfilm-400': {
      id: 'rosfilm-400',
      name: 'Rosfilm 400',
      price: 205000,
      spec: '35MM • 24 KIỂU • ISO 400',
      img: 'images/rosfilm_400.jpg',
      detailPage: 'detail-rosfilm.html'
    },
    'yesstar-400': {
      id: 'yesstar-400',
      name: 'Yes!Star 400',
      price: 275000,
      spec: '35MM • 36 KIỂU • ISO 400',
      img: 'images/yesstar_400.jpg',
      detailPage: 'detail-yesstar.html'
    },
    'instax-mini-rainbow': {
      id: 'instax-mini-rainbow',
      name: 'Instax Mini Rainbow',
      price: 280000,
      spec: 'INSTAX MINI • 10 TẤM • VIỀN CẦU VỒNG',
      img: 'images/instax_mini_rainbow.jpg',
      detailPage: 'detail-instax-rainbow.html'
    },
    'instax-mini-white': {
      id: 'instax-mini-white',
      name: 'Instax Mini Trắng (10 tấm)',
      price: 225000,
      spec: 'INSTAX MINI • 10 TẤM • VIỀN TRẮNG',
      img: 'images/instax_mini_white.jpg',
      detailPage: 'detail-instax-white.html'
    },
    'instax-mini-pink-lemonade': {
      id: 'instax-mini-pink-lemonade',
      name: 'Instax Mini Pink Lemonade',
      price: 280000,
      spec: 'INSTAX MINI • 10 TẤM • VIỀN HỒNG',
      img: 'images/instax_mini_pink_lemonade.jpg',
      detailPage: 'detail-instax-pink.html'
    },
    'instax-mini-soft-lavender': {
      id: 'instax-mini-soft-lavender',
      name: 'Instax Mini Soft Lavender',
      price: 280000,
      spec: 'INSTAX MINI • 10 TẤM • VIỀN TÍM',
      img: 'images/instax_mini_soft_lavender.jpg',
      detailPage: 'detail-instax-lavender.html'
    },
    'instax-mini-sprinkles': {
      id: 'instax-mini-sprinkles',
      name: 'Instax Mini Sprinkles',
      price: 280000,
      spec: 'INSTAX MINI • 10 TẤM • VIỀN KẸO RẮC',
      img: 'images/instax_mini_sprinkles.jpg',
      detailPage: 'detail-instax-sprinkles.html'
    },
    'instax-mini-mermaid-tail': {
      id: 'instax-mini-mermaid-tail',
      name: 'Instax Mini Mermaid Tail',
      price: 280000,
      spec: 'INSTAX MINI • 10 TẤM • VIỀN ĐUÔI CÁ',
      img: 'images/instax_mini_mermaid_tail.jpg',
      detailPage: 'detail-instax-mermaid.html'
    },
    'instax-mini-macaron': {
      id: 'instax-mini-macaron',
      name: 'Instax Mini Macaron',
      price: 280000,
      spec: 'INSTAX MINI • 10 TẤM • VIỀN MACARON',
      img: 'images/instax_mini_macaron.jpg',
      detailPage: 'detail-instax-macaron.html'
    },
    'instax-mini-white-20': {
      id: 'instax-mini-white-20',
      name: 'Instax Mini Trắng (20 tấm)',
      price: 450000,
      spec: 'INSTAX MINI • 20 TẤM • VIỀN TRẮNG',
      img: 'images/instax_mini_white_20.jpg',
      detailPage: 'detail-instax-white-20.html'
    },
    'instax-mini-photo-slide': {
      id: 'instax-mini-photo-slide',
      name: 'Instax Mini Photo Slide',
      price: 275000,
      spec: 'INSTAX MINI • 10 TẤM • VIỀN PHOTO SLIDE',
      img: 'images/instax_mini_photo_slide.jpg',
      detailPage: 'detail-instax-photo-slide.html'
    },
    'yesstar-200': {
      id: 'yesstar-200',
      name: 'Yes!Star 200',
      price: 265000,
      spec: '35MM • 36 KIỂU • ISO 200',
      img: 'images/yesstar_200.jpg',
      detailPage: 'detail-yesstar-200.html'
    },
    'instax-mini-black': {
      id: 'instax-mini-black',
      name: 'Instax Mini Black Frame',
      price: 275000,
      spec: 'INSTAX MINI • 10 TẤM • VIỀN ĐEN',
      img: 'images/instax_mini_black.jpg',
      detailPage: 'detail-instax-black.html'
    }
  };

  function formatVND(n) {
    return n.toLocaleString('vi-VN') + ' đ';
  }

  function readFavorites() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_FAVS_KEY) || '[]');
      if (!Array.isArray(raw)) return [];
      return raw.filter((id) => Boolean(CATALOG[id]));
    } catch {
      return [];
    }
  }

  function saveFavorites(list) {
    try {
      localStorage.setItem(STORAGE_FAVS_KEY, JSON.stringify(list));
    } catch {
      // Ignore storage errors
    }
  }

  function readStockMap() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_STOCK_KEY) || 'null');
      const map = { ...DEFAULT_STOCK };
      if (saved && typeof saved === 'object') {
        Object.keys(DEFAULT_STOCK).forEach((k) => {
          if (typeof saved[k] === 'number' && Number.isFinite(saved[k])) {
            map[k] = Math.max(0, Math.floor(saved[k]));
          }
        });
      }
      return map;
    } catch {
      return { ...DEFAULT_STOCK };
    }
  }

  function saveStockMap(map) {
    try {
      localStorage.setItem(STORAGE_STOCK_KEY, JSON.stringify(map));
    } catch {
      // Ignore storage errors
    }
  }

  function getStock(id) {
    const map = readStockMap();
    return Object.prototype.hasOwnProperty.call(map, id) ? map[id] : 0;
  }

  function setStock(id, qty) {
    if (!Object.prototype.hasOwnProperty.call(DEFAULT_STOCK, id)) return;
    const map = readStockMap();
    map[id] = Math.max(0, Math.floor(Number(qty) || 0));
    saveStockMap(map);
    syncStockUi();
    window.dispatchEvent(new CustomEvent('shinbanfilm:stock-updated'));
  }

  function deductOrder(items) {
    if (!Array.isArray(items)) return;
    const map = readStockMap();
    items.forEach((item) => {
      if (!item || !Object.prototype.hasOwnProperty.call(map, item.id)) return;
      map[item.id] = Math.max(0, map[item.id] - Math.max(0, Number(item.qty) || 0));
    });
    saveStockMap(map);
    syncStockUi();
    window.dispatchEvent(new CustomEvent('shinbanfilm:stock-updated'));
  }

  function showStockNotice(msg) {
    let toast = document.getElementById('shin-stock-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'shin-stock-toast';
      toast.className = 'fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-full bg-light-error text-light-on-error font-label text-label-md shadow-lg';
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => { toast.hidden = true; }, 2600);
  }

  function canAddToCart(id, desiredTotalQty) {
    const stock = getStock(id);
    if (stock <= 0) {
      showStockNotice('Sản phẩm này đã hết hàng!');
      return false;
    }
    if (desiredTotalQty > stock) {
      showStockNotice(`Chỉ còn ${stock} cuộn trong kho!`);
      return false;
    }
    return true;
  }

  function getCartQtyForId(id) {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_CART_KEY) || '[]');
      const found = Array.isArray(saved) ? saved.find((x) => x.id === id) : null;
      return found ? Number(found.qty) || 0 : 0;
    } catch {
      return 0;
    }
  }

  function syncStockUi() {
    const cards = document.querySelectorAll('.film-card');
    cards.forEach((card) => {
      let id = card.dataset.id || '';
      if (!id) {
        const link = card.querySelector('a[href^="detail-"]');
        const href = link ? link.getAttribute('href') : '';
        const matched = Object.values(CATALOG).find((c) => c.detailPage === href);
        if (matched) id = matched.id;
      }
      if (!id || !CATALOG[id]) return;

      const stock = getStock(id);
      const outOfStock = stock <= 0;

      if (!card.dataset.outBound) {
        card.dataset.outBound = '1';
        card.addEventListener('click', (e) => {
          if (card.dataset.outOfStock === 'true') {
            e.preventDefault();
            e.stopPropagation();
          }
        }, true);
      }

      card.dataset.outOfStock = outOfStock ? 'true' : 'false';
      card.classList.remove('grayscale');
      card.classList.toggle('opacity-75', outOfStock);
      card.classList.toggle('cursor-not-allowed', outOfStock);
      card.classList.toggle('select-none', outOfStock);
      card.style.opacity = outOfStock ? '0.72' : '';
      card.style.filter = '';
      card.style.cursor = outOfStock ? 'not-allowed' : '';

      card.querySelectorAll('a').forEach((link) => {
        link.classList.toggle('pointer-events-none', outOfStock);
        link.style.pointerEvents = outOfStock ? 'none' : '';
        if (outOfStock) {
          link.setAttribute('aria-disabled', 'true');
          link.tabIndex = -1;
        } else {
          link.removeAttribute('aria-disabled');
          link.removeAttribute('tabindex');
        }
      });

      const heartBtn = card.querySelector('.fav-heart-btn');
      if (heartBtn) {
        heartBtn.disabled = outOfStock;
        heartBtn.classList.toggle('pointer-events-none', outOfStock);
        heartBtn.style.pointerEvents = outOfStock ? 'none' : '';
      }

      const imgLink = card.querySelector('a[href^="detail-"]');
      const imgHolder = (imgLink && imgLink.parentElement && imgLink.parentElement.classList.contains('relative'))
        ? imgLink.parentElement
        : imgLink;
      if (imgHolder) {
        imgHolder.classList.add('relative');
        imgHolder.style.position = 'relative';
        let overlay = imgHolder.querySelector('[data-out-overlay]');
        if (outOfStock) {
          if (!overlay) {
            overlay = document.createElement('div');
            overlay.setAttribute('data-out-overlay', id);
            imgHolder.appendChild(overlay);
          }
          overlay.style.cssText = 'position:absolute;inset:0;z-index:20;background:rgba(255,255,255,0.45);display:flex;align-items:center;justify-content:center;border-radius:12px;pointer-events:none;';
          overlay.innerHTML = '<span style="background:rgba(255,255,255,0.95);color:#B01D49;border:2px solid #B01D49;padding:6px 18px;border-radius:9999px;font-weight:800;font-size:14px;letter-spacing:0.5px;text-transform:uppercase;box-shadow:0 4px 12px rgba(176,29,73,0.15);">Hết hàng</span>';
        } else if (overlay) {
          overlay.remove();
        }
      }

      const specLine = card.querySelector('header .font-label');
      if (specLine) {
        let stockBadge = card.querySelector('[data-stock-badge]');
        if (outOfStock) {
          if (!stockBadge) {
            stockBadge = document.createElement('span');
            stockBadge.setAttribute('data-stock-badge', id);
            specLine.after(stockBadge);
          }
          stockBadge.className = 'font-label text-[11px] leading-4 text-light-error';
          stockBadge.textContent = 'Hết hàng';
        } else if (stockBadge) {
          stockBadge.remove();
        }
      }

      const addBtn = card.querySelector('.add-to-cart-btn');
      const buyBtn = card.querySelector('.buy-now-btn');
      if (addBtn) {
        addBtn.disabled = outOfStock;
        addBtn.classList.toggle('opacity-50', outOfStock);
        addBtn.classList.toggle('cursor-not-allowed', outOfStock);
        const spanLabel = addBtn.querySelector('span:last-child');
        if (outOfStock && spanLabel) {
          if (!addBtn.dataset.origText) addBtn.dataset.origText = spanLabel.textContent;
          spanLabel.textContent = 'Hết hàng';
        } else if (!outOfStock && spanLabel && addBtn.dataset.origText) {
          spanLabel.textContent = addBtn.dataset.origText;
        }
      }
      if (buyBtn) {
        buyBtn.disabled = outOfStock;
        buyBtn.classList.toggle('opacity-50', outOfStock);
        buyBtn.classList.toggle('cursor-not-allowed', outOfStock);
        const spanLabel = buyBtn.querySelector('span:last-child') || buyBtn;
        if (outOfStock) {
          if (!buyBtn.dataset.origText) buyBtn.dataset.origText = spanLabel.textContent;
          spanLabel.textContent = 'Hết hàng';
        } else if (buyBtn.dataset.origText) {
          spanLabel.textContent = buyBtn.dataset.origText;
        }
      }
    });
  }

  function addToCartFromFav(item) {
    if (!canAddToCart(item.id, getCartQtyForId(item.id) + 1)) return false;
    let cartItems = [];
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_CART_KEY) || '[]');
      if (Array.isArray(raw)) {
        cartItems = raw.map((x) => ({ ...x, price: x.price < 1000 ? x.price * 1000 : x.price }));
      }
    } catch {
      cartItems = [];
    }

    const existing = cartItems.find((x) => x.id === item.id);
    if (existing) {
      existing.qty += 1;
    } else {
      cartItems.push({ id: item.id, name: item.name, price: item.price, img: item.img, qty: 1 });
    }

    try {
      localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage errors
    }
    window.dispatchEvent(new CustomEvent('shinbanfilm:cart-updated'));
    return true;
  }

  // Inject minimal keyframe animation for floating heart particle
  function ensureStyles() {
    if (document.getElementById('shin-fav-styles')) return;
    const style = document.createElement('style');
    style.id = 'shin-fav-styles';
    style.textContent = `
      @keyframes shinHeartFloatUp {
        0% { opacity: 1; transform: translate(-50%, 0) scale(0.9); }
        60% { opacity: 0.95; transform: translate(-50%, -22px) scale(1.25); }
        100% { opacity: 0; transform: translate(-50%, -36px) scale(1); }
      }
      .shin-heart-float {
        position: absolute;
        left: 50%;
        top: 0;
        pointer-events: none;
        color: #B01D49;
        font-size: 16px;
        line-height: 1;
        animation: shinHeartFloatUp 550ms cubic-bezier(0.2, 0, 0, 1) forwards;
      }
      @keyframes shinBtnBounce {
        0% { transform: scale(0.92); }
        45% { transform: scale(1.08); }
        75% { transform: scale(0.98); }
        100% { transform: scale(1); }
      }
      .shin-btn-bounce {
        animation: shinBtnBounce 380ms cubic-bezier(0.22, 1, 0.36, 1) !important;
      }
      button, a.rounded-full {
        transition: transform 150ms cubic-bezier(0.22, 1, 0.36, 1), opacity 120ms ease, background-color 120ms ease, box-shadow 150ms ease !important;
      }
      @media (hover: hover) {
        button:hover:not(:disabled):not(.fav-heart-btn), a.rounded-full:hover:not(.fav-heart-btn) {
          transform: scale(1.04);
        }
      }
      button:active:not(:disabled), a.rounded-full:active {
        transform: scale(0.95);
      }
      .fav-heart-btn[data-favorited="true"] {
        opacity: 1 !important;
        transform: translateY(0) !important;
      }

      /* Global Mobile Responsive Polish */
      html, body {
        overflow-x: clip;
        max-width: 100%;
      }
      body > div > header {
        position: -webkit-sticky;
        position: sticky;
        top: 0;
        z-index: 30;
      }
      .shin-sticky-subbar {
        position: -webkit-sticky;
        position: sticky;
        top: calc(var(--shin-header-height, 68px) + 12px);
        z-index: 20;
        align-self: flex-start;
      }
      #shin-mobile-nav {
        display: none;
      }
      #open-cart-btn,
      #cart-drawer,
      .add-to-cart-btn,
      .buy-now-btn {
        display: none !important;
      }
      @media (max-width: 1023px) {
        #shin-mobile-nav {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 10px 12px;
          border-top: 1px solid #E0BEC2;
          background: #FFFFFF;
        }
      }
      @media (max-width: 639px) {
        .px-page-margin {
          padding-left: 14px !important;
          padding-right: 14px !important;
        }
        header > div:first-child {
          padding: 8px 10px !important;
          gap: 6px !important;
        }
        header a[href="#top"] .w-11,
        header a[href="index.html"] .w-11 {
          width: 34px !important;
          height: 34px !important;
        }
        header a[href="#top"] span.font-headline,
        header a[href="index.html"] span.font-headline {
          font-size: 13.5px !important;
          line-height: 1.15 !important;
        }
        header a[href="#top"] span.font-label,
        header a[href="index.html"] span.font-label {
          font-size: 10.5px !important;
        }
        #nav-login-btn,
        #open-fav-btn,
        #open-cart-btn {
          padding: 6px 8px !important;
          gap: 4px !important;
          font-size: 12px !important;
        }
        #nav-login-label {
          max-width: 56px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        #nav-logout-btn {
          width: 28px !important;
          height: 28px !important;
        }
        #open-cart-btn > span:nth-child(2) {
          display: none;
        }
        main > section.pt-gutter-xl {
          padding-top: 16px !important;
          padding-bottom: 32px !important;
        }
        main > section .h-80 {
          height: 220px !important;
        }
        dialog#cart-drawer,
        dialog#fav-drawer {
          width: 100vw !important;
          max-width: 100vw !important;
          padding: 16px !important;
        }
        dialog#auth-gate-modal {
          width: calc(100vw - 24px) !important;
          max-width: 400px !important;
          padding: 20px !important;
        }
        #qr-box img {
          width: 192px !important;
          height: 192px !important;
        }
      }
      @media (max-width: 430px) {
        #nav-login-label {
          display: none !important;
        }
      }
      @media (max-width: 360px) {
        header a[href="#top"] span.font-label,
        header a[href="index.html"] span.font-label {
          display: none !important;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function spawnFloatingHeart(btn) {
    const particle = document.createElement('span');
    particle.className = 'shin-heart-float material-symbols-outlined';
    particle.setAttribute('aria-hidden', 'true');
    particle.style.fontVariationSettings = "'FILL' 1";
    particle.textContent = 'favorite';
    btn.appendChild(particle);
    setTimeout(() => particle.remove(), 560);
  }

  // Inject header button and drawer if header exists
  let favBadgeEl = null;
  let favDrawer = null;
  let favListContainer = null;

  function ensureMobileNav() {
    const header = document.querySelector('header');
    const desktopNav = header && header.querySelector('nav[aria-label="Điều hướng chính"]');
    if (!header || !desktopNav || document.getElementById('shin-mobile-nav')) return;

    const currentFile = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    const links = [
      { href: 'index.html', label: 'Trang chủ' },
      { href: 'products.html', label: 'Sản phẩm' },
      { href: 'news.html', label: 'Tin tức' },
      { href: 'guide.html', label: 'Sổ Tay Film' },
      { href: 'consult.html', label: 'Tư vấn' },
      { href: 'contact.html', label: 'Liên hệ' },
    ];
    const GUIDE_FILES = new Set([
      'guide.html',
      'guide',
      'huong-dan-lap-film-35mm.html',
      'meo-bao-quan-film.html',
      'phan-biet-iso-200-400.html',
      'cam-nang-chon-may-va-doc-vo-hop-film.html',
      'quy-trinh-trang-scan-va-loi-thuong-gap.html',
    ]);
    if (!desktopNav.querySelector('a[href="guide.html"]')) {
      const guideLink = document.createElement('a');
      guideLink.href = 'guide.html';
      guideLink.textContent = 'Sổ Tay Film';
      guideLink.className = GUIDE_FILES.has(currentFile)
        ? 'font-label text-label-lg text-light-primary whitespace-nowrap transition-colors duration-state-change ease-state-change'
        : 'font-label text-label-lg text-light-on-surface hover:text-light-primary whitespace-nowrap transition-colors duration-state-change ease-state-change';
      if (GUIDE_FILES.has(currentFile)) guideLink.setAttribute('aria-current', 'page');
      const contactLink = desktopNav.querySelector('a[href="contact.html"]');
      if (contactLink) desktopNav.insertBefore(guideLink, contactLink);
      else desktopNav.appendChild(guideLink);
    }

    const nav = document.createElement('nav');
    nav.id = 'shin-mobile-nav';
    nav.setAttribute('aria-label', 'Điều hướng trên điện thoại');
    nav.innerHTML = links
      .map((item) => {
        const isCurrent =
          currentFile === item.href ||
          (currentFile === '' && item.href === 'index.html') ||
          (currentFile === 'index' && item.href === 'index.html') ||
          (currentFile === item.href.replace('.html', '')) ||
          (item.href === 'guide.html' && GUIDE_FILES.has(currentFile));
        const cls = isCurrent
          ? 'px-3.5 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-sm font-bold whitespace-nowrap shrink-0'
          : 'px-3.5 py-2 rounded-full bg-light-surface text-light-on-surface border border-light-outline-variant font-label text-sm font-semibold whitespace-nowrap shrink-0';
        return `<a href="${item.href}" class="${cls}">${item.label}</a>`;
      })
      .join('');
    header.appendChild(nav);
  }

  function syncHeaderHeight() {
    const header = document.querySelector('body > div > header');
    if (!header) return;
    document.documentElement.style.setProperty('--shin-header-height', header.offsetHeight + 'px');
  }

  function ensureHeaderAndDrawer() {
    ensureMobileNav();
    syncHeaderHeight();
    const headerEl = document.querySelector('body > div > header');
    if (headerEl && !headerEl.dataset.shinResizeBound) {
      headerEl.dataset.shinResizeBound = 'true';
      window.addEventListener('resize', syncHeaderHeight);
      if (typeof ResizeObserver !== 'undefined') {
        new ResizeObserver(syncHeaderHeight).observe(headerEl);
      }
    }
    const loginBtn = document.getElementById('nav-login-btn');
    const logoutBtn = document.getElementById('nav-logout-btn');
    const headerActions = (loginBtn && loginBtn.parentElement) || document.querySelector('header div.flex.items-center.shrink-0');
    if (headerActions && !document.getElementById('open-fav-btn')) {
      const btn = document.createElement('button');
      btn.id = 'open-fav-btn';
      btn.type = 'button';
      btn.setAttribute('aria-label', 'Xem cuộn film yêu thích');
      btn.className = 'inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-label text-label-sm sm:text-label-lg whitespace-nowrap shrink-0 hover:bg-light-primary-container transition-all duration-state-change ease-state-change';
      btn.innerHTML = `
        <span class="material-symbols-outlined text-body-md sm:text-title-md text-light-primary shrink-0" style="font-variation-settings: 'FILL' 1;" aria-hidden="true">favorite</span>
        <span class="hidden sm:inline">Yêu thích</span>
        <span id="fav-count-badge" class="inline-flex items-center justify-center min-w-5 h-5 px-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm tabular-nums shrink-0">0</span>
      `;
      headerActions.prepend(btn);
      favBadgeEl = btn.querySelector('#fav-count-badge');
      btn.addEventListener('click', () => {
        renderDrawer();
        favDrawer.showModal();
      });
    } else {
      favBadgeEl = document.getElementById('fav-count-badge');
    }

    if (headerActions) {
      const favBtn = document.getElementById('open-fav-btn');
      const cartBtn = headerActions.querySelector('#open-cart-btn, a[href="checkout.html"]');
      if (cartBtn) cartBtn.remove();
      if (favBtn && favBtn.parentElement === headerActions) headerActions.appendChild(favBtn);
      if (loginBtn && loginBtn.parentElement === headerActions) headerActions.appendChild(loginBtn);
      if (logoutBtn && logoutBtn.parentElement === headerActions) headerActions.appendChild(logoutBtn);
    }
    const existingCartDrawer = document.getElementById('cart-drawer');
    if (existingCartDrawer) existingCartDrawer.hidden = true;

    if (!document.getElementById('fav-drawer')) {
      const dialog = document.createElement('dialog');
      dialog.id = 'fav-drawer';
      dialog.setAttribute('aria-labelledby', 'drawer-fav-title');
      dialog.className = 'm-0 ml-auto h-full max-h-none w-full max-w-md bg-light-surface-container-lowest text-light-on-surface p-gutter-lg shadow-xl border-l border-light-outline-variant backdrop:bg-light-on-surface/40';
      dialog.innerHTML = `
        <div class="h-full flex flex-col justify-between gap-gutter-md">
          <header class="flex items-center justify-between pb-gutter-md border-b border-light-outline-variant">
            <div class="flex items-center gap-gutter-xs">
              <span class="material-symbols-outlined text-title-md text-light-primary" style="font-variation-settings: 'FILL' 1;" aria-hidden="true">favorite</span>
              <h2 id="drawer-fav-title" class="font-headline text-headline-sm text-light-on-surface">Cuộn film yêu thích</h2>
            </div>
            <button id="close-fav-btn" type="button" aria-label="Đóng danh sách yêu thích" class="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container text-light-on-surface hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary">
              <span class="material-symbols-outlined text-title-md" aria-hidden="true">close</span>
            </button>
          </header>
          <div id="fav-items-container" class="flex-1 overflow-y-auto py-gutter-md flex flex-col gap-gutter-md"></div>
          <footer class="pt-gutter-md border-t border-light-outline-variant flex items-center justify-between gap-gutter-sm">
            <a href="products.html" class="flex-1 inline-flex items-center justify-center px-gutter-md py-2.5 rounded-full bg-light-surface text-light-on-surface border border-light-outline-variant font-label text-label-lg hover:bg-light-primary-container">Xem tất cả film</a>
            <a href="contact.html" class="flex-1 inline-flex items-center justify-center px-gutter-md py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:opacity-90">Liên hệ tư vấn</a>
          </footer>
        </div>
      `;
      document.body.appendChild(dialog);
      favDrawer = dialog;
      favListContainer = dialog.querySelector('#fav-items-container');

      dialog.querySelector('#close-fav-btn').addEventListener('click', () => dialog.close());
      dialog.addEventListener('click', (e) => {
        if (e.target === dialog) dialog.close();
      });

      favListContainer.addEventListener('click', (e) => {
        const removeBtn = e.target.closest('[data-fav-remove]');
        if (removeBtn) {
          toggleFavorite(removeBtn.dataset.favRemove, null);
        }
      });
    } else {
      favDrawer = document.getElementById('fav-drawer');
      favListContainer = document.getElementById('fav-items-container');
    }
  }

  function renderDrawer() {
    if (!favListContainer) return;
    const favIds = readFavorites();
    if (favIds.length === 0) {
      favListContainer.innerHTML = `
        <div class="py-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
          <span class="material-symbols-outlined text-headline-lg text-light-outline" aria-hidden="true">favorite_border</span>
          <p class="font-body text-body-md text-light-on-surface-variant max-w-xs">
            Chưa có cuộn film yêu thích nào. Chạm vào sản phẩm rồi bấm hình trái tim để lưu nha!
          </p>
        </div>
      `;
      return;
    }

    favListContainer.innerHTML = '';
    favIds.forEach((id) => {
      const item = CATALOG[id];
      if (!item) return;
      const row = document.createElement('div');
      const stock = getStock(item.id);
      const outOfStock = stock <= 0;
      row.className = 'flex flex-col gap-gutter-sm p-gutter-md rounded-md bg-card-blush border border-light-outline-variant';
      row.innerHTML = `
        <div class="flex items-center justify-between gap-gutter-sm">
          <a href="${item.detailPage}" class="flex items-center gap-gutter-sm min-w-0 group">
            <img src="${item.img}" alt="${item.name}" class="w-14 h-14 rounded-sm object-cover shrink-0 border border-light-outline-variant">
            <div class="flex flex-col min-w-0">
              <span class="font-title text-title-md text-light-on-surface group-hover:text-light-primary truncate">${item.name}</span>
              <span class="font-label text-label-sm text-light-on-surface-variant">${item.spec}</span>
              <span class="font-label text-label-lg text-light-primary tabular-nums">${formatVND(item.price)}</span>
              ${outOfStock ? '<span class="font-label text-label-sm text-light-error">Hết hàng</span>' : ''}
            </div>
          </a>
          <button type="button" data-fav-remove="${item.id}" aria-label="Bỏ thích ${item.name}" title="Bỏ yêu thích" class="w-9 h-9 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-primary flex items-center justify-center hover:bg-light-primary-container shrink-0">
            <span class="material-symbols-outlined text-title-md" style="font-variation-settings: 'FILL' 1;" aria-hidden="true">favorite</span>
          </button>
        </div>
        <div class="flex items-center gap-gutter-xs">
          <a href="${item.detailPage}" class="flex-1 inline-flex items-center justify-center py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:bg-light-primary-container">Xem chi tiết</a>
          <a href="contact.html" class="flex-1 inline-flex items-center justify-center py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm hover:opacity-90">Liên hệ</a>
        </div>
      `;
      favListContainer.appendChild(row);
    });
  }

  function syncHeartButtons() {
    const favIds = readFavorites();
    if (favBadgeEl) favBadgeEl.textContent = String(favIds.length);

    document.querySelectorAll('.fav-heart-btn').forEach((btn) => {
      const id = btn.dataset.favId;
      const isFav = favIds.includes(id);
      btn.setAttribute('aria-pressed', isFav ? 'true' : 'false');
      btn.setAttribute('data-favorited', isFav ? 'true' : 'false');
      btn.setAttribute('aria-label', isFav ? 'Bỏ khỏi cuộn film yêu thích' : 'Lưu vào cuộn film yêu thích');
      btn.title = isFav ? 'Đã lưu yêu thích (nhấn để bỏ)' : 'Lưu vào yêu thích';

      const icon = btn.querySelector('.material-symbols-outlined');
      if (icon) {
        icon.style.fontVariationSettings = isFav ? "'FILL' 1" : "'FILL' 0";
      }
      btn.classList.toggle('text-light-primary', isFav);
      btn.classList.toggle('bg-light-primary-container', isFav);
      btn.classList.toggle('border-light-primary', isFav);
      btn.classList.toggle('text-light-on-surface-variant', !isFav);
      btn.classList.toggle('bg-light-surface-container-lowest/95', !isFav);
      btn.classList.toggle('border-light-outline-variant', !isFav);
    });
  }

  function toggleFavorite(id, triggerBtn) {
    if (!CATALOG[id]) return false;
    const favIds = readFavorites();
    const idx = favIds.indexOf(id);
    let added = false;
    if (idx >= 0) {
      favIds.splice(idx, 1);
    } else {
      favIds.push(id);
      added = true;
    }
    saveFavorites(favIds);
    syncHeartButtons();
    if (favDrawer && favDrawer.open) {
      renderDrawer();
    }
    if (added && triggerBtn) {
      spawnFloatingHeart(triggerBtn);
      triggerBtn.classList.add('scale-110');
      setTimeout(() => triggerBtn.classList.remove('scale-110'), 180);
    }
    window.dispatchEvent(new CustomEvent('shinbanfilm:favorites-updated', { detail: { favIds, id, added } }));
    return added;
  }

  function bindHeartButtons() {
    if (document.body.dataset.shinFavClickBound) return;
    document.body.dataset.shinFavClickBound = 'true';
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.fav-heart-btn');
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      toggleFavorite(btn.dataset.favId, btn);
    });
  }

  window.ShinFavorites = {
    readFavorites,
    toggleFavorite,
    syncHeartButtons,
    setDetailHeartId: function (id) {
      const btn = document.getElementById('detail-fav-btn');
      if (!btn) return;
      btn.dataset.favId = id;
      syncHeartButtons();
    }
  };

  function bindGlobalButtonBounce() {
    if (document.body.dataset.shinBounceBound) return;
    document.body.dataset.shinBounceBound = 'true';
    document.addEventListener('click', (e) => {
      const target = e.target.closest('button, a.rounded-full');
      if (!target || target.disabled) return;
      target.classList.remove('shin-btn-bounce');
      void target.offsetWidth;
      target.classList.add('shin-btn-bounce');
    });
    document.addEventListener('animationend', (e) => {
      if (e.animationName === 'shinBtnBounce' && e.target.classList) {
        e.target.classList.remove('shin-btn-bounce');
      }
    });
  }

  function isLoggedIn() {
    try {
      const user = JSON.parse(localStorage.getItem('shinbanfilm_current_user') || 'null');
      return Boolean(user && user.name);
    } catch {
      return false;
    }
  }

  function getAuthModal() {
    let modal = document.getElementById('auth-gate-modal');
    if (modal) return modal;

    modal = document.createElement('dialog');
    modal.id = 'auth-gate-modal';
    modal.setAttribute('aria-labelledby', 'auth-gate-title');
    modal.className = 'm-auto w-full max-w-md rounded-xl bg-light-surface-container-lowest text-light-on-surface p-gutter-lg md:p-gutter-xl shadow-xl border border-light-outline-variant backdrop:bg-light-on-surface/40';
    modal.innerHTML = `
      <div class="flex flex-col items-center text-center gap-gutter-md">
        <div class="w-16 h-16 rounded-full overflow-hidden bg-light-surface-container-lowest border border-light-outline-variant">
          <img src="images/logo_shin.jpg" alt="Shin Bán Film" class="w-full h-full object-cover">
        </div>
        <div class="flex flex-col gap-gutter-xs">
          <h2 id="auth-gate-title" class="font-display text-headline-sm text-light-primary">Đăng nhập để tiếp tục mua film</h2>
          <p class="font-body text-body-md text-light-on-surface-variant">
            Bạn cần đăng nhập hoặc đăng ký tài khoản để thêm vào giỏ và thanh toán đơn hàng nhé!
          </p>
        </div>
        <div class="w-full flex flex-col sm:flex-row items-center gap-gutter-sm pt-gutter-xs">
          <a id="auth-gate-login-link" href="login.html" class="w-full sm:flex-1 inline-flex items-center justify-center px-gutter-lg py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:opacity-90">
            Đăng nhập
          </a>
          <a id="auth-gate-register-link" href="register.html" class="w-full sm:flex-1 inline-flex items-center justify-center px-gutter-lg py-3 rounded-full bg-light-surface text-light-on-surface border border-light-outline-variant font-label text-label-lg hover:bg-light-primary-container">
            Đăng ký
          </a>
        </div>
        <button id="auth-gate-close-btn" type="button" class="font-label text-label-sm text-light-on-surface-variant hover:text-light-primary">
          Để sau
        </button>
      </div>
    `;
    document.body.appendChild(modal);
    modal.querySelector('#auth-gate-close-btn').addEventListener('click', () => modal.close());
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.close();
    });
    return modal;
  }

  function requireAuth(nextUrl) {
    if (isLoggedIn()) return true;
    if (favDrawer && favDrawer.open) favDrawer.close();
    const cartDrawer = document.getElementById('cart-drawer');
    if (cartDrawer && cartDrawer.open) cartDrawer.close();

    const target = nextUrl || (window.location.pathname.split('/').pop() || 'index.html') + window.location.search;
    const encoded = encodeURIComponent(target);
    const modal = getAuthModal();
    modal.querySelector('#auth-gate-login-link').href = `login.html?next=${encoded}`;
    modal.querySelector('#auth-gate-register-link').href = `register.html?next=${encoded}`;
    if (!modal.open) modal.showModal();
    return false;
  }

  function bindCheckoutLinkGuard() {
    if (document.body.dataset.shinCheckoutGuardBound) return;
    document.body.dataset.shinCheckoutGuardBound = 'true';
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href="checkout.html"]');
      if (!link) return;
      if (!isLoggedIn()) {
        e.preventDefault();
        requireAuth('checkout.html');
      }
    });
  }

  window.ShinAuth = {
    isLoggedIn,
    requireAuth
  };

  function syncProfileNavLink() {
    const loginBtn = document.getElementById('nav-login-btn');
    const logoutBtn = document.getElementById('nav-logout-btn');
    if (!loginBtn) return;

    const updateHref = () => {
      try {
        const user = JSON.parse(localStorage.getItem('shinbanfilm_current_user') || 'null');
        if (user && user.name) {
          loginBtn.href = 'profile.html';
          loginBtn.title = 'Trang thông tin cá nhân: ' + user.name;
        } else {
          loginBtn.href = 'login.html';
        }
      } catch {
        loginBtn.href = 'login.html';
      }
    };

    updateHref();
    if (logoutBtn && !logoutBtn.dataset.profileSyncBound) {
      logoutBtn.dataset.profileSyncBound = 'true';
      logoutBtn.addEventListener('click', () => setTimeout(updateHref, 0));
    }
  }

  async function syncFromServer() {
    try {
      const res = await fetch('/api/products', { cache: 'no-store' });
      if (!res.ok) return false;
      const data = await res.json();
      if (!data || !Array.isArray(data.products)) return false;
      const map = {};
      Object.keys(DEFAULT_STOCK).forEach((k) => { map[k] = 0; });
      data.products.forEach((p) => {
        if (!p || !p.slug) return;
        const active = p.is_active !== false && p.is_active !== 0;
        map[p.slug] = active ? Math.max(0, Math.floor(Number(p.stock_qty) || 0)) : 0;
      });
      saveStockMap(map);
      syncStockUi();
      renderDrawer();
      window.dispatchEvent(new CustomEvent('shinbanfilm:stock-updated'));
      return true;
    } catch {
      return false;
    }
  }

  window.ShinStock = {
    getAll: readStockMap,
    getStock,
    setStock,
    deductOrder,
    canAdd: canAddToCart,
    syncCardStockUi: syncStockUi,
    refreshFromServer: syncFromServer,
    showNotice: showStockNotice
  };

  function getContactModal() {
    let modal = document.getElementById('shin-contact-modal');
    if (modal) return modal;
    modal = document.createElement('dialog');
    modal.id = 'shin-contact-modal';
    modal.setAttribute('aria-labelledby', 'shin-contact-modal-title');
    modal.className = 'm-auto w-[calc(100vw-24px)] max-w-md rounded-xl bg-light-surface-container-lowest text-light-on-surface p-gutter-lg md:p-gutter-xl shadow-xl border border-light-outline-variant backdrop:bg-light-on-surface/45';
    modal.innerHTML = `
      <div class="flex flex-col gap-gutter-md">
        <header class="flex items-start justify-between gap-gutter-sm">
          <div class="flex flex-col gap-1">
            <span class="font-label text-label-sm text-light-primary uppercase tracking-wide">Liên hệ Shin Bán Film</span>
            <h2 id="shin-contact-modal-title" class="font-headline text-headline-sm text-light-on-surface">Chọn kênh nhắn tin mua hàng &amp; tư vấn</h2>
          </div>
          <button type="button" id="shin-contact-modal-close" aria-label="Đóng hộp thoại liên hệ" class="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container text-light-on-surface hover:bg-light-primary-container shrink-0">
            <span class="material-symbols-outlined text-title-md" aria-hidden="true">close</span>
          </button>
        </header>
        <p class="font-body text-body-md text-light-on-surface-variant">
          Chọn 1 trong 2 kênh bên dưới để nhắn trực tiếp với Shin nhé!
        </p>
        <div class="flex flex-col gap-gutter-sm">
          <a href="https://www.instagram.com/shinchan.filmm/" target="_blank" rel="noopener noreferrer" class="flex items-center justify-between gap-gutter-md p-gutter-md rounded-lg bg-card-blush border border-light-outline-variant hover:border-light-primary hover:shadow-sm transition-all">
            <div class="flex items-center gap-gutter-md min-w-0">
              <div class="w-11 h-11 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-primary flex items-center justify-center shrink-0">
                <svg viewBox="0 0 24 24" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                </svg>
              </div>
              <div class="min-w-0">
                <span class="font-headline text-title-md text-light-on-surface block">Instagram</span>
                <span class="font-label text-label-sm text-light-primary">@shinchan.filmm</span>
              </div>
            </div>
            <span class="material-symbols-outlined text-title-md text-light-primary shrink-0" aria-hidden="true">open_in_new</span>
          </a>

          <a href="https://zalo.me/0932511086" target="_blank" rel="noopener noreferrer" class="flex items-center justify-between gap-gutter-md p-gutter-md rounded-lg bg-card-mint border border-light-outline-variant hover:border-light-tertiary hover:shadow-sm transition-all">
            <div class="flex items-center gap-gutter-md min-w-0">
              <div class="w-11 h-11 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-tertiary flex items-center justify-center shrink-0 font-headline text-label-sm font-extrabold">
                Zalo
              </div>
              <div class="min-w-0">
                <span class="font-headline text-title-md text-light-on-surface block">Zalo</span>
                <span class="font-label text-label-sm text-light-tertiary tabular-nums">0932511086</span>
              </div>
            </div>
            <span class="material-symbols-outlined text-title-md text-light-tertiary shrink-0" aria-hidden="true">open_in_new</span>
          </a>
        </div>
        <div class="pt-gutter-xs border-t border-light-outline-variant flex items-center justify-between gap-gutter-sm text-xs font-body text-light-on-surface-variant">
          <span>Giờ trả lời: 09:00 – 22:00</span>
          <a href="contact.html" class="font-label text-light-primary hover:underline">Xem địa chỉ cửa hàng</a>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    modal.querySelector('#shin-contact-modal-close').addEventListener('click', () => modal.close());
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.close();
    });
    return modal;
  }

  function openContactModal() {
    if (favDrawer && favDrawer.open) favDrawer.close();
    const modal = getContactModal();
    if (!modal.open) modal.showModal();
  }

  function bindContactChoiceLinks() {
    if (document.body.dataset.shinContactChoiceBound) return;
    document.body.dataset.shinContactChoiceBound = 'true';
    document.addEventListener('click', (e) => {
      const explicitTrigger = e.target.closest('[data-contact-choice]');
      if (explicitTrigger) {
        e.preventDefault();
        openContactModal();
        return;
      }
      const contactLink = e.target.closest('a[href="contact.html"]');
      if (!contactLink) return;
      if (contactLink.closest('nav[aria-label="Điều hướng chính"], #shin-mobile-nav, #shin-contact-modal')) return;
      e.preventDefault();
      openContactModal();
    });
  }

  window.ShinContact = { open: openContactModal };

  ensureStyles();
  ensureHeaderAndDrawer();
  bindHeartButtons();
  bindGlobalButtonBounce();
  bindCheckoutLinkGuard();
  bindContactChoiceLinks();
  syncHeartButtons();
  syncStockUi();
  syncProfileNavLink();
  syncFromServer();
})();
