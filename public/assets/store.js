(function () {
  const CART_KEY = 'shin_ban_film_cart_v1';

  function formatVND(amount) {
    return Number(amount || 0).toLocaleString('vi-VN') + ' đ';
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  async function apiJson(url, options = {}) {
    const res = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
      ...options,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Đã xảy ra lỗi. Vui lòng thử lại.');
    }
    return data;
  }

  function loadCart() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveCart(items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    window.dispatchEvent(new CustomEvent('shin:cart-changed'));
  }

  function getCartCount() {
    return loadCart().reduce((sum, item) => sum + Number(item.quantity || 0), 0);
  }

  function addToCart(product, qty = 1) {
    const cart = loadCart();
    const existing = cart.find((item) => item.id === product.id);
    if (existing) {
      existing.quantity = Math.min(product.stock || 99, existing.quantity + qty);
      existing.price = product.price;
      existing.name = product.name;
      existing.image_url = product.image_url;
      existing.stock = product.stock;
    } else {
      cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image_url: product.image_url,
        stock: product.stock,
        quantity: Math.min(product.stock || 99, qty),
      });
    }
    saveCart(cart);
  }

  function updateCartQuantity(productId, delta) {
    const cart = loadCart();
    const idx = cart.findIndex((item) => item.id === productId);
    if (idx === -1) return;
    const nextQty = cart[idx].quantity + delta;
    if (nextQty <= 0) {
      cart.splice(idx, 1);
    } else {
      const maxStock = cart[idx].stock || 99;
      cart[idx].quantity = Math.min(maxStock, nextQty);
    }
    saveCart(cart);
  }

  function clearCart() {
    saveCart([]);
  }

  async function hydrateAuthNav() {
    const authLink = document.getElementById('nav-auth-link');
    const mobileAuthLink = document.getElementById('mobile-auth-link');
    try {
      const { user } = await apiJson('/api/auth/me');
      window.__SHIN_USER__ = user;
      if (user) {
        const label = user.role === 'admin' ? 'Admin' : user.name.split(' ').slice(-1)[0];
        const href = user.role === 'admin' ? '/admin.html' : '/login.html';
        if (authLink) {
          authLink.href = href;
          authLink.textContent = label;
        }
        if (mobileAuthLink) {
          mobileAuthLink.href = href;
          mobileAuthLink.textContent = label;
        }
      }
      window.dispatchEvent(new CustomEvent('shin:auth-loaded', { detail: user }));
    } catch {
      window.__SHIN_USER__ = null;
    }
  }

  function updateCartBadge() {
    const badge = document.getElementById('cart-count-badge');
    if (badge) badge.textContent = String(getCartCount());
  }

  function initNewsletterForm() {
    const form = document.getElementById('newsletter-form');
    const msg = document.getElementById('newsletter-msg');
    if (!form) return;
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = form.querySelector('input[type="email"]');
      const btn = form.querySelector('button[type="submit"]');
      if (!input || !input.value.trim()) return;
      try {
        if (btn) btn.disabled = true;
        const data = await apiJson('/api/newsletter', {
          method: 'POST',
          body: JSON.stringify({ email: input.value.trim() }),
        });
        input.value = '';
        if (msg) {
          msg.textContent = data.message;
          msg.className = 'font-label text-label-sm text-light-tertiary';
          msg.hidden = false;
        }
      } catch (err) {
        if (msg) {
          msg.textContent = err.message;
          msg.className = 'font-label text-label-sm text-light-error';
          msg.hidden = false;
        }
      } finally {
        if (btn) btn.disabled = false;
      }
    });
  }

  // Cart & Checkout Drawer controller
  function initCartDrawer() {
    const drawer = document.getElementById('cart-drawer');
    if (!drawer) return;

    const openBtn = document.getElementById('open-cart-btn');
    const closeBtn = document.getElementById('close-cart-btn');
    const itemsBox = document.getElementById('cart-items-container');
    const checkoutView = document.getElementById('cart-checkout-view');
    const thankYouView = document.getElementById('cart-thankyou-state');
    const footer = document.getElementById('cart-footer');
    const subtotalEl = document.getElementById('cart-subtotal-price');
    const shipEl = document.getElementById('cart-shipping-fee');
    const totalEl = document.getElementById('cart-total-price');
    const freeShipHint = document.getElementById('cart-freeship-hint');
    const goCheckoutBtn = document.getElementById('go-checkout-btn');
    const backToCartBtn = document.getElementById('back-to-cart-btn');
    const checkoutForm = document.getElementById('checkout-form');
    const checkoutErr = document.getElementById('checkout-error');
    const submitOrderBtn = document.getElementById('submit-order-btn');
    const continueBtn = document.getElementById('continue-shopping-btn');

    let storeInfo = { shipping_fee: 25000, free_ship_min: 500000, has_bank_qr: false };

    apiJson('/api/store-info')
      .then((info) => {
        storeInfo = info;
        renderDrawer();
      })
      .catch(() => {});

    function calcTotals(cart) {
      const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const shipping = subtotal === 0 || subtotal >= storeInfo.free_ship_min ? 0 : storeInfo.shipping_fee;
      return { subtotal, shipping, total: subtotal + shipping };
    }

    function showCartStep() {
      itemsBox.hidden = false;
      footer.hidden = false;
      checkoutView.hidden = true;
      thankYouView.hidden = true;
    }

    function showCheckoutStep() {
      const cart = loadCart();
      if (cart.length === 0) return;
      itemsBox.hidden = true;
      footer.hidden = true;
      checkoutView.hidden = false;
      thankYouView.hidden = true;
      if (checkoutErr) checkoutErr.hidden = true;

      // Prefill logged-in user info if fields are empty
      const u = window.__SHIN_USER__;
      if (u && u.role === 'customer') {
        const nameEl = checkoutForm.querySelector('[name="customer_name"]');
        const phoneEl = checkoutForm.querySelector('[name="customer_phone"]');
        const emailEl = checkoutForm.querySelector('[name="customer_email"]');
        const addrEl = checkoutForm.querySelector('[name="shipping_address"]');
        if (nameEl && !nameEl.value) nameEl.value = u.name || '';
        if (phoneEl && !phoneEl.value) phoneEl.value = u.phone || '';
        if (emailEl && !emailEl.value) emailEl.value = u.email || '';
        if (addrEl && !addrEl.value) addrEl.value = u.address || '';
      }

      const { subtotal, shipping, total } = calcTotals(cart);
      const sumBox = document.getElementById('checkout-summary-line');
      if (sumBox) {
        sumBox.textContent = `Tổng thanh toán: ${formatVND(total)} (gồm ship ${shipping === 0 ? '0 đ' : formatVND(shipping)}, tạm tính ${formatVND(subtotal)})`;
      }
    }

    function renderDrawer() {
      updateCartBadge();
      const cart = loadCart();
      const { subtotal, shipping, total } = calcTotals(cart);

      if (subtotalEl) subtotalEl.textContent = formatVND(subtotal);
      if (shipEl) shipEl.textContent = subtotal === 0 ? '0 đ' : (shipping === 0 ? 'Miễn phí' : formatVND(shipping));
      if (totalEl) totalEl.textContent = formatVND(total);
      if (goCheckoutBtn) goCheckoutBtn.disabled = cart.length === 0;

      if (freeShipHint) {
        if (subtotal > 0 && subtotal < storeInfo.free_ship_min) {
          const left = storeInfo.free_ship_min - subtotal;
          freeShipHint.textContent = `Mua thêm ${formatVND(left)} để được miễn phí giao hàng!`;
          freeShipHint.hidden = false;
        } else if (subtotal >= storeInfo.free_ship_min) {
          freeShipHint.textContent = 'Đơn của bạn đã được miễn phí giao hàng!';
          freeShipHint.hidden = false;
        } else {
          freeShipHint.hidden = true;
        }
      }

      if (!itemsBox) return;
      if (cart.length === 0) {
        itemsBox.innerHTML =
          '<div class="py-gutter-xl text-center flex flex-col items-center gap-gutter-sm"><span class="material-symbols-outlined text-headline-lg text-light-outline">photo_camera</span><p class="font-body text-body-md text-light-on-surface-variant">Chưa có cuộn film nào trong giỏ. Chọn một cuộn từ menu nha!</p></div>';
        return;
      }

      itemsBox.innerHTML = '';
      for (const item of cart) {
        const row = document.createElement('div');
        row.className = 'flex items-center justify-between gap-gutter-md p-gutter-md rounded-md bg-card-cream border border-light-outline-variant';
        row.innerHTML = `
          <div class="flex items-center gap-gutter-sm min-w-0">
            <img src="${escapeHtml(item.image_url)}" alt="${escapeHtml(item.name)}" class="w-12 h-12 rounded-sm object-cover shrink-0 border border-light-outline-variant">
            <div class="flex flex-col min-w-0">
              <span class="font-title text-title-md text-light-on-surface truncate">${escapeHtml(item.name)}</span>
              <span class="font-label text-label-sm text-light-primary tabular-nums">${formatVND(item.price)} / cuộn</span>
            </div>
          </div>
          <div class="flex items-center gap-gutter-xs shrink-0">
            <button type="button" data-qty-dec="${escapeHtml(item.id)}" aria-label="Giảm số lượng ${escapeHtml(item.name)}" class="w-8 h-8 rounded-full bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-center hover:bg-light-primary-container">
              <span class="material-symbols-outlined text-body-md" aria-hidden="true">remove</span>
            </button>
            <span class="w-6 text-center font-label text-label-lg tabular-nums">${item.quantity}</span>
            <button type="button" data-qty-inc="${escapeHtml(item.id)}" aria-label="Tăng số lượng ${escapeHtml(item.name)}" class="w-8 h-8 rounded-full bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-center hover:bg-light-primary-container">
              <span class="material-symbols-outlined text-body-md" aria-hidden="true">add</span>
            </button>
          </div>
        `;
        itemsBox.appendChild(row);
      }
    }

    itemsBox.addEventListener('click', (e) => {
      const incBtn = e.target.closest('[data-qty-inc]');
      const decBtn = e.target.closest('[data-qty-dec]');
      if (incBtn) updateCartQuantity(incBtn.dataset.qtyInc, 1);
      if (decBtn) updateCartQuantity(decBtn.dataset.qtyDec, -1);
    });

    if (openBtn) {
      openBtn.addEventListener('click', () => {
        showCartStep();
        renderDrawer();
        drawer.showModal();
      });
    }
    if (closeBtn) closeBtn.addEventListener('click', () => drawer.close());
    drawer.addEventListener('click', (e) => {
      if (e.target === drawer) drawer.close();
    });

    if (goCheckoutBtn) goCheckoutBtn.addEventListener('click', showCheckoutStep);
    if (backToCartBtn) backToCartBtn.addEventListener('click', showCartStep);
    if (continueBtn) continueBtn.addEventListener('click', () => drawer.close());

    if (checkoutForm) {
      checkoutForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const cart = loadCart();
        if (cart.length === 0) return;

        const formData = new FormData(checkoutForm);
        const payload = {
          customer_name: formData.get('customer_name'),
          customer_phone: formData.get('customer_phone'),
          customer_email: formData.get('customer_email'),
          shipping_address: formData.get('shipping_address'),
          note: formData.get('note'),
          payment_method: formData.get('payment_method') || 'cod',
          items: cart.map((c) => ({ product_id: c.id, quantity: c.quantity })),
        };

        try {
          if (checkoutErr) checkoutErr.hidden = true;
          submitOrderBtn.disabled = true;
          submitOrderBtn.textContent = 'Đang gửi đơn...';

          const result = await apiJson('/api/orders', {
            method: 'POST',
            body: JSON.stringify(payload),
          });

          clearCart();
          checkoutForm.reset();

          // Populate confirmation view
          const codeEl = document.getElementById('thankyou-order-code');
          const totalConfirmEl = document.getElementById('thankyou-order-total');
          const qrBox = document.getElementById('thankyou-vietqr-box');
          const qrImg = document.getElementById('thankyou-vietqr-img');
          const qrInfo = document.getElementById('thankyou-vietqr-info');
          const trackLink = document.getElementById('thankyou-track-link');

          if (codeEl) codeEl.textContent = result.order.order_code;
          if (totalConfirmEl) totalConfirmEl.textContent = formatVND(result.order.total);
          if (trackLink) {
            trackLink.href = `/orders.html?code=${encodeURIComponent(result.order.order_code)}&phone=${encodeURIComponent(result.order.customer_phone)}`;
          }

          if (qrBox && result.order.payment_method === 'vietqr') {
            qrBox.hidden = false;
            if (result.vietqr_url && qrImg) {
              qrImg.src = result.vietqr_url;
              qrImg.hidden = false;
              if (qrInfo) {
                qrInfo.textContent = `Nội dung CK: ${result.order.order_code} • Số tiền: ${formatVND(result.order.total)}`;
              }
            } else {
              if (qrImg) qrImg.hidden = true;
              if (qrInfo) {
                qrInfo.textContent = `Shop sẽ liên hệ SĐT ${result.order.customer_phone} gửi thông tin chuyển khoản hoặc bạn chuyển khoản sau khi xác nhận đơn #${result.order.order_code}.`;
              }
            }
          } else if (qrBox) {
            qrBox.hidden = true;
          }

          itemsBox.hidden = true;
          footer.hidden = true;
          checkoutView.hidden = true;
          thankYouView.hidden = false;
          window.dispatchEvent(new CustomEvent('shin:order-created'));
        } catch (err) {
          if (checkoutErr) {
            checkoutErr.textContent = err.message;
            checkoutErr.hidden = false;
          }
        } finally {
          submitOrderBtn.disabled = false;
          submitOrderBtn.innerHTML = '<span class="material-symbols-outlined text-title-md" aria-hidden="true">check_circle</span><span>Xác nhận đặt hàng</span>';
        }
      });
    }

    window.addEventListener('shin:cart-changed', renderDrawer);
    window.openShinCart = function () {
      showCartStep();
      renderDrawer();
      drawer.showModal();
    };
    renderDrawer();
  }

  window.ShinStore = {
    formatVND,
    escapeHtml,
    apiJson,
    loadCart,
    addToCart,
    updateCartQuantity,
    clearCart,
    getCartCount,
  };

  document.addEventListener('DOMContentLoaded', () => {
    updateCartBadge();
    hydrateAuthNav();
    initNewsletterForm();
    initCartDrawer();
  });
})();
