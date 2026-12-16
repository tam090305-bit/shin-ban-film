(function () {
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

  const NAV_ITEMS = [
    { key: 'revenue', href: '/admin.html', label: 'Doanh thu', icon: 'monitoring' },
    { key: 'orders', href: '/admin-orders.html', label: 'Đơn hàng', icon: 'receipt_long' },
    { key: 'customers', href: '/admin-customers.html', label: 'Khách hàng', icon: 'group' },
    { key: 'products', href: '/admin-products.html', label: 'Sản phẩm & Kho', icon: 'inventory_2' },
    { key: 'messages', href: '/admin-messages.html', label: 'Tin nhắn', icon: 'chat' },
    { key: 'settings', href: '/admin-settings.html', label: 'Cài đặt Gmail & QR', icon: 'settings' },
  ];

  function renderAdminHeader(activeKey) {
    const host = document.getElementById('admin-header-host');
    if (!host) return;
    const navHtml = NAV_ITEMS.map((item) => {
      const isActive = item.key === activeKey;
      const cls = isActive
        ? 'inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm whitespace-nowrap'
        : 'inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-primary-container font-label text-label-sm whitespace-nowrap transition-colors';
      return `<a href="${item.href}" class="${cls}"><span class="material-symbols-outlined text-body-md" aria-hidden="true">${item.icon}</span><span>${item.label}</span></a>`;
    }).join('');

    host.innerHTML = `
      <header class="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
        <div class="max-w-7xl mx-auto px-page-margin py-3 flex flex-wrap items-center justify-between gap-3">
          <a href="/admin.html" class="flex items-center gap-3 shrink-0">
            <div class="w-10 h-10 rounded-full overflow-hidden border border-light-outline-variant shrink-0">
              <img src="/images/logo_shin.jpg" onerror="if(!this.dataset.fb){this.dataset.fb=1;this.src='/images/logo.jpg';}" alt="Logo" class="w-full h-full object-cover">
            </div>
            <div class="flex flex-col">
              <span class="font-headline text-title-md text-light-primary leading-tight">SHIN BÁN FILM • ADMIN</span>
              <span class="font-label text-label-sm text-light-on-surface-variant">Quản trị cửa hàng</span>
            </div>
          </a>

          <nav id="admin-nav-links" aria-label="Điều hướng quản trị" class="hidden md:flex items-center gap-2">
            ${navHtml}
          </nav>

          <div class="flex items-center gap-2 shrink-0">
            <a href="/" class="px-3.5 py-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm hover:bg-light-primary-container whitespace-nowrap">Xem cửa hàng</a>
            <button id="admin-logout-btn" hidden type="button" class="px-3.5 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm hover:opacity-90 whitespace-nowrap">Đăng xuất</button>
          </div>
        </div>
        <div id="admin-mobile-nav" class="md:hidden border-t border-light-outline-variant px-page-margin py-2 flex items-center gap-2 overflow-x-auto">
          ${navHtml}
        </div>
      </header>
    `;
  }

  function renderLoginGate(onReady) {
    const loginHost = document.getElementById('admin-login-section');
    const contentHost = document.getElementById('admin-page-content');
    const logoutBtn = document.getElementById('admin-logout-btn');
    const navDesktop = document.getElementById('admin-nav-links');
    const navMobile = document.getElementById('admin-mobile-nav');

    if (loginHost) {
      loginHost.innerHTML = `
        <div class="max-w-md mx-auto rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl shadow-sm flex flex-col gap-gutter-md">
          <h1 class="font-headline text-headline-sm text-light-primary">Đăng nhập Quản trị viên</h1>
          <p class="font-body text-body-md text-light-on-surface-variant">
            Đăng nhập để xem doanh thu, quản lý đơn hàng, tồn kho film và cài đặt Gmail.
          </p>
          <p id="admin-login-err" hidden class="p-gutter-sm rounded-md bg-light-error-container text-light-on-error-container font-label text-label-sm"></p>
          <form id="admin-login-form" class="flex flex-col gap-gutter-md">
            <label class="flex flex-col gap-1">
              <span class="font-label text-label-sm">Tài khoản Admin</span>
              <input name="username" type="text" required value="admin" class="px-gutter-md py-2.5 rounded-md bg-light-surface border border-light-outline-variant">
            </label>
            <label class="flex flex-col gap-1">
              <span class="font-label text-label-sm">Mật khẩu</span>
              <input name="password" type="password" required placeholder="Nhập mật khẩu ADMIN_PASSWORD trong .env" class="px-gutter-md py-2.5 rounded-md bg-light-surface border border-light-outline-variant">
            </label>
            <button type="submit" class="w-full py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:opacity-90">
              Đăng nhập Admin
            </button>
          </form>
        </div>
      `;
    }

    function setAuthenticated(isAuthed) {
      if (loginHost) loginHost.hidden = isAuthed;
      if (contentHost) contentHost.hidden = !isAuthed;
      if (logoutBtn) logoutBtn.hidden = !isAuthed;
      if (navDesktop) navDesktop.style.display = isAuthed ? '' : 'none';
      if (navMobile) navMobile.style.display = isAuthed ? '' : 'none';
      if (isAuthed && typeof onReady === 'function') onReady();
    }

    const form = document.getElementById('admin-login-form');
    const errBox = document.getElementById('admin-login-err');
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (errBox) errBox.hidden = true;
        const fd = new FormData(form);
        try {
          await apiJson('/api/admin/login', {
            method: 'POST',
            body: JSON.stringify({ username: fd.get('username'), password: fd.get('password') }),
          });
          setAuthenticated(true);
        } catch (err) {
          if (errBox) {
            errBox.textContent = err.message;
            errBox.hidden = false;
          }
        }
      });
    }

    if (logoutBtn) {
      logoutBtn.addEventListener('click', async () => {
        await apiJson('/api/auth/logout', { method: 'POST' });
        window.location.reload();
      });
    }

    apiJson('/api/auth/me')
      .then(({ user }) => {
        setAuthenticated(Boolean(user && user.role === 'admin'));
      })
      .catch(() => setAuthenticated(false));
  }

  window.ShinAdmin = {
    formatVND,
    escapeHtml,
    apiJson,
    init(activeKey, onReady) {
      renderAdminHeader(activeKey);
      renderLoginGate(onReady);
    },
  };
})();
