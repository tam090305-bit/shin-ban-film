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
    { key: 'imports', href: '/admin-imports.html', label: 'Nhập hàng', icon: 'local_shipping' },
    { key: 'messages', href: '/admin-messages.html', label: 'Tin nhắn', icon: 'chat' },
    { key: 'settings', href: '/admin-settings.html', label: 'Thông tin Tài khoản ngân hàng', icon: 'account_balance' },
  ];

  function renderAdminHeader(activeKey) {
    const host = document.getElementById('admin-header-host');
    if (!host) return;
    const navHtml = NAV_ITEMS.map((item) => {
      const isActive = item.key === activeKey;
      const cls = isActive
        ? 'inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg shadow-sm whitespace-nowrap shrink-0'
        : 'inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-primary-container font-label text-label-lg whitespace-nowrap shrink-0 transition-colors';
      return `<a href="${item.href}" class="${cls}"><span class="material-symbols-outlined text-title-md" aria-hidden="true">${item.icon}</span><span>${item.label}</span></a>`;
    }).join('');

    host.innerHTML = `
      <header class="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
        <div class="max-w-7xl mx-auto px-page-margin py-3.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3">
          <div class="flex items-center gap-3 min-w-0">
            <a href="/admin.html" class="w-11 h-11 rounded-full overflow-hidden border border-light-outline-variant shrink-0">
              <img src="/images/logo_shin.jpg" onerror="if(!this.dataset.fb){this.dataset.fb=1;this.src='/images/logo.jpg';}" alt="Logo" class="w-full h-full object-cover">
            </a>
            <div class="flex flex-col min-w-0 gap-1">
              <a href="/admin.html" class="font-headline text-title-md sm:text-headline-sm text-light-primary leading-tight truncate hover:opacity-90">SHIN BÁN FILM • QUẢN LÝ CỬA HÀNG</a>
              <span id="admin-guest-subtitle" class="font-label text-label-sm text-light-on-surface-variant">Cổng quản trị cửa hàng</span>
              <button id="admin-manager-trigger" hidden type="button" class="inline-flex self-start items-center gap-2 px-2.5 py-1 rounded-full bg-light-surface border border-light-outline-variant hover:border-light-primary hover:bg-card-blush/50 transition-colors max-w-full">
                <span class="w-6 h-6 rounded-full overflow-hidden bg-light-surface-container border border-light-outline-variant flex items-center justify-center shrink-0">
                  <span id="admin-hdr-avatar-placeholder" class="material-symbols-outlined text-sm text-light-outline" aria-hidden="true">person</span>
                  <img id="admin-hdr-avatar-img" src="" alt="Ảnh quản lý" hidden class="w-full h-full object-cover">
                </span>
                <span id="admin-hdr-mgr-name" class="font-label text-xs text-light-on-surface truncate">Nguyễn Thanh Tâm</span>
                <span id="admin-hdr-mgr-role" class="px-2 py-0.5 rounded-full bg-light-primary-container text-light-on-primary-container text-[11px] font-label shrink-0">Chủ cửa hàng</span>
                <span class="material-symbols-outlined text-sm text-light-on-surface-variant shrink-0" aria-hidden="true">expand_more</span>
              </button>
            </div>
          </div>

          <div class="flex items-center gap-2.5 shrink-0">
            <a href="/" class="inline-flex items-center gap-1.5 px-4 sm:px-5 py-2 sm:py-2.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm sm:text-label-lg hover:bg-light-primary-container whitespace-nowrap">
              <span class="material-symbols-outlined text-title-md" aria-hidden="true">storefront</span>
              <span>Xem cửa hàng</span>
            </a>
            <button id="admin-logout-btn" hidden type="button" class="inline-flex items-center gap-1.5 px-4 sm:px-5 py-2 sm:py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm sm:text-label-lg hover:opacity-90 whitespace-nowrap">
              <span class="material-symbols-outlined text-title-md" aria-hidden="true">logout</span>
              <span>Đăng xuất</span>
            </button>
          </div>
        </div>
        <nav id="admin-nav-links" aria-label="Điều hướng quản trị" class="border-t border-light-outline-variant/70 bg-light-surface-container-low/50">
          <div class="max-w-7xl mx-auto px-page-margin py-3 flex items-center gap-2.5 overflow-x-auto">
            ${navHtml}
          </div>
        </nav>
      </header>
    `;
  }

  let currentManagerProfile = null;

  function applyManagerHeaderUi(profile) {
    if (!profile) return;
    currentManagerProfile = profile;
    const nameEl = document.getElementById('admin-hdr-mgr-name');
    const roleEl = document.getElementById('admin-hdr-mgr-role');
    const imgEl = document.getElementById('admin-hdr-avatar-img');
    const phEl = document.getElementById('admin-hdr-avatar-placeholder');
    if (nameEl) nameEl.textContent = profile.full_name || 'Quản lý';
    if (roleEl) roleEl.textContent = profile.role_title || 'Chủ cửa hàng';
    if (imgEl && phEl) {
      if (profile.avatar_url) {
        imgEl.src = profile.avatar_url;
        imgEl.hidden = false;
        phEl.hidden = true;
      } else {
        imgEl.hidden = true;
        imgEl.src = '';
        phEl.hidden = false;
      }
    }
  }

  function ensureManagerModal() {
    let modal = document.getElementById('admin-manager-modal');
    if (modal) return modal;
    modal = document.createElement('dialog');
    modal.id = 'admin-manager-modal';
    modal.className = 'm-auto w-[min(660px,95vw)] rounded-2xl bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant shadow-2xl p-0 backdrop:bg-black/50';
    modal.innerHTML = `
      <div class="flex flex-col max-h-[90vh]">
        <header class="px-gutter-lg py-gutter-md border-b border-light-outline-variant flex items-center justify-between">
          <div>
            <h2 class="font-headline text-headline-sm text-light-primary">Thông tin Người quản lý</h2>
            <p class="font-body text-xs text-light-on-surface-variant">Hồ sơ quản trị viên &amp; chủ cửa hàng Shin Bán Film</p>
          </div>
          <button type="button" id="mgr-close-btn" aria-label="Đóng" class="w-9 h-9 rounded-full bg-light-surface border border-light-outline-variant flex items-center justify-center hover:bg-light-primary-container">
            <span class="material-symbols-outlined text-title-md">close</span>
          </button>
        </header>

        <div class="p-gutter-lg overflow-y-auto flex flex-col gap-4">
          <!-- Avatar & Role header -->
          <div class="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-card-cream border border-light-outline-variant">
            <div class="flex items-center gap-3">
              <div class="relative shrink-0">
                <div class="w-16 h-16 rounded-full overflow-hidden bg-light-surface-container border-2 border-light-outline-variant flex items-center justify-center">
                  <span id="mgr-modal-avatar-ph" class="material-symbols-outlined text-display-lg-mobile text-light-outline" aria-hidden="true">person</span>
                  <img id="mgr-modal-avatar-img" src="" alt="Ảnh đại diện quản lý" hidden class="w-full h-full object-cover">
                </div>
              </div>
              <div>
                <p id="mgr-modal-title-name" class="font-headline text-title-md text-light-on-surface">—</p>
                <span id="mgr-modal-title-role" class="inline-flex mt-0.5 px-2.5 py-0.5 rounded-full bg-light-primary text-light-on-primary text-xs font-label">Chủ cửa hàng</span>
                <div class="flex items-center gap-2 mt-1.5">
                  <input id="mgr-avatar-file" type="file" accept="image/*" hidden>
                  <button id="mgr-upload-avatar-btn" type="button" class="text-xs font-label text-light-primary hover:underline">Tải ảnh lên</button>
                  <button id="mgr-remove-avatar-btn" type="button" hidden class="text-xs font-label text-light-on-surface-variant hover:text-light-error">• Xóa ảnh</button>
                </div>
              </div>
            </div>
            <button id="mgr-toggle-edit-btn" type="button" class="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant hover:bg-light-primary-container font-label text-xs">
              <span class="material-symbols-outlined text-sm">edit</span>
              <span>Chỉnh sửa</span>
            </button>
          </div>

          <p id="mgr-form-error" hidden class="p-3 rounded-lg bg-light-error-container text-light-on-error-container font-label text-xs"></p>
          <p id="mgr-form-ok" hidden class="p-3 rounded-lg bg-light-tertiary-container text-light-on-tertiary-container font-label text-xs">Đã lưu thông tin người quản lý thành công!</p>

          <!-- Summary View -->
          <div id="mgr-summary-view" class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-body-md"></div>

          <!-- Edit Form (with strict client + server validation) -->
          <form id="mgr-edit-form" hidden class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label class="flex flex-col gap-1">
              <span class="font-label text-xs">Họ và tên * (chỉ chữ cái, 2–80 ký tự)</span>
              <input name="full_name" type="text" required minlength="2" maxlength="80" class="px-3.5 py-2 rounded-md bg-light-surface border border-light-outline-variant text-sm">
            </label>
            <label class="flex flex-col gap-1">
              <span class="font-label text-xs">Chức vụ *</span>
              <select name="role_title" required class="px-3.5 py-2 rounded-md bg-light-surface border border-light-outline-variant text-sm">
                <option value="Chủ cửa hàng">Chủ cửa hàng</option>
                <option value="Quản lý">Quản lý</option>
                <option value="Nhân viên bán hàng">Nhân viên bán hàng</option>
                <option value="Nhân viên kho">Nhân viên kho</option>
                <option value="Thu ngân">Thu ngân</option>
              </select>
            </label>
            <label class="flex flex-col gap-1">
              <span class="font-label text-xs">Số điện thoại * (10 số, bắt đầu bằng 0)</span>
              <input name="phone" type="tel" required inputmode="numeric" maxlength="10" placeholder="0932511086" class="px-3.5 py-2 rounded-md bg-light-surface border border-light-outline-variant text-sm tabular-nums">
            </label>
            <label class="flex flex-col gap-1">
              <span class="font-label text-xs">Email *</span>
              <input name="email" type="email" required placeholder="tam090305@gmail.com" class="px-3.5 py-2 rounded-md bg-light-surface border border-light-outline-variant text-sm">
            </label>
            <label class="flex flex-col gap-1">
              <span class="font-label text-xs">Số CCCD * (đúng 12 chữ số)</span>
              <input name="cccd" type="text" required inputmode="numeric" maxlength="12" placeholder="0480xxxxxxxx" class="px-3.5 py-2 rounded-md bg-light-surface border border-light-outline-variant text-sm tabular-nums">
            </label>
            <label class="flex flex-col gap-1">
              <span class="font-label text-xs">Ngày sinh * (tuổi từ 16–100)</span>
              <input name="birth_date" type="date" required class="px-3.5 py-2 rounded-md bg-light-surface border border-light-outline-variant text-sm tabular-nums">
            </label>
            <label class="flex flex-col gap-1 sm:col-span-2">
              <span class="font-label text-xs">Quê quán * (3–160 ký tự)</span>
              <input name="hometown" type="text" required minlength="3" maxlength="160" placeholder="VD: Quận Hải Châu, TP. Đà Nẵng" class="px-3.5 py-2 rounded-md bg-light-surface border border-light-outline-variant text-sm">
            </label>
            <label class="flex flex-col gap-1 sm:col-span-2">
              <span class="font-label text-xs">Nơi ở hiện tại * (5–220 ký tự)</span>
              <input name="current_address" type="text" required minlength="5" maxlength="220" placeholder="VD: 88/3 Phan Kế Bính, Hải Châu, Đà Nẵng" class="px-3.5 py-2 rounded-md bg-light-surface border border-light-outline-variant text-sm">
            </label>

            <div class="sm:col-span-2 flex items-center justify-end gap-2 pt-3 border-t border-light-outline-variant">
              <button type="button" id="mgr-cancel-edit-btn" class="px-4 py-2 rounded-full border border-light-outline-variant bg-light-surface hover:bg-light-primary-container font-label text-sm">Hủy</button>
              <button type="submit" class="px-5 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-sm hover:opacity-90">Lưu thông tin</button>
            </div>
          </form>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const closeBtn = modal.querySelector('#mgr-close-btn');
    closeBtn.addEventListener('click', () => modal.close());
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.close(); });

    const phoneInput = modal.querySelector('input[name="phone"]');
    const cccdInput = modal.querySelector('input[name="cccd"]');
    phoneInput.addEventListener('input', () => { phoneInput.value = phoneInput.value.replace(/\D/g, '').slice(0, 10); });
    cccdInput.addEventListener('input', () => { cccdInput.value = cccdInput.value.replace(/\D/g, '').slice(0, 12); });

    const editForm = modal.querySelector('#mgr-edit-form');
    const summaryView = modal.querySelector('#mgr-summary-view');
    const toggleBtn = modal.querySelector('#mgr-toggle-edit-btn');
    const errEl = modal.querySelector('#mgr-form-error');
    const okEl = modal.querySelector('#mgr-form-ok');

    function setEditMode(isEditing) {
      summaryView.hidden = isEditing;
      editForm.hidden = !isEditing;
      toggleBtn.hidden = isEditing;
      errEl.hidden = true;
    }

    toggleBtn.addEventListener('click', () => {
      okEl.hidden = true;
      setEditMode(true);
    });
    modal.querySelector('#mgr-cancel-edit-btn').addEventListener('click', () => setEditMode(false));

    editForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      errEl.hidden = true;
      okEl.hidden = true;
      const fd = new FormData(editForm);
      const payload = {
        full_name: String(fd.get('full_name') || '').trim(),
        role_title: String(fd.get('role_title') || '').trim(),
        phone: String(fd.get('phone') || '').trim(),
        email: String(fd.get('email') || '').trim(),
        cccd: String(fd.get('cccd') || '').trim(),
        birth_date: String(fd.get('birth_date') || '').trim(),
        hometown: String(fd.get('hometown') || '').trim(),
        current_address: String(fd.get('current_address') || '').trim(),
      };

      if (!/^0\d{9}$/.test(payload.phone)) {
        errEl.textContent = 'Số điện thoại phải gồm đúng 10 chữ số và bắt đầu bằng số 0.';
        errEl.hidden = false;
        return;
      }
      if (!/^\d{12}$/.test(payload.cccd)) {
        errEl.textContent = 'Số CCCD phải gồm đúng 12 chữ số.';
        errEl.hidden = false;
        return;
      }

      try {
        const res = await apiJson('/api/admin/manager-profile', {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        populateManagerModal(res.profile);
        applyManagerHeaderUi(res.profile);
        setEditMode(false);
        okEl.hidden = false;
      } catch (err) {
        errEl.textContent = err.message || 'Thông tin chưa hợp lệ.';
        errEl.hidden = false;
      }
    });

    const avatarFile = modal.querySelector('#mgr-avatar-file');
    modal.querySelector('#mgr-upload-avatar-btn').addEventListener('click', () => avatarFile.click());
    avatarFile.addEventListener('change', async () => {
      const file = avatarFile.files && avatarFile.files[0];
      avatarFile.value = '';
      if (!file) return;
      if (file.size > 8 * 1024 * 1024) {
        errEl.textContent = 'Ảnh đại diện tối đa 8 MB.';
        errEl.hidden = false;
        return;
      }
      try {
        const dataBase64 = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ''));
          reader.onerror = () => reject(new Error('Không đọc được ảnh.'));
          reader.readAsDataURL(file);
        });
        const res = await apiJson('/api/admin/manager-profile/avatar', {
          method: 'POST',
          body: JSON.stringify({ fileName: file.name, mimeType: file.type, dataBase64 }),
        });
        if (currentManagerProfile) currentManagerProfile.avatar_url = res.avatar_url;
        populateManagerModal(currentManagerProfile);
        applyManagerHeaderUi(currentManagerProfile);
      } catch (err) {
        errEl.textContent = err.message;
        errEl.hidden = false;
      }
    });

    modal.querySelector('#mgr-remove-avatar-btn').addEventListener('click', async () => {
      try {
        await apiJson('/api/admin/manager-profile/avatar', { method: 'DELETE' });
        if (currentManagerProfile) currentManagerProfile.avatar_url = '';
        populateManagerModal(currentManagerProfile);
        applyManagerHeaderUi(currentManagerProfile);
      } catch (err) {
        errEl.textContent = err.message;
        errEl.hidden = false;
      }
    });

    modal._setEditMode = setEditMode;
    return modal;
  }

  function populateManagerModal(profile) {
    const modal = ensureManagerModal();
    if (!profile) return;
    modal.querySelector('#mgr-modal-title-name').textContent = profile.full_name || '—';
    modal.querySelector('#mgr-modal-title-role').textContent = profile.role_title || 'Chủ cửa hàng';

    const imgEl = modal.querySelector('#mgr-modal-avatar-img');
    const phEl = modal.querySelector('#mgr-modal-avatar-ph');
    const remBtn = modal.querySelector('#mgr-remove-avatar-btn');
    if (profile.avatar_url) {
      imgEl.src = profile.avatar_url;
      imgEl.hidden = false;
      phEl.hidden = true;
      remBtn.hidden = false;
    } else {
      imgEl.hidden = true;
      imgEl.src = '';
      phEl.hidden = false;
      remBtn.hidden = true;
    }

    const form = modal.querySelector('#mgr-edit-form');
    form.elements.full_name.value = profile.full_name || '';
    form.elements.role_title.value = profile.role_title || 'Chủ cửa hàng';
    form.elements.phone.value = profile.phone || '';
    form.elements.email.value = profile.email || '';
    form.elements.cccd.value = profile.cccd || '';
    form.elements.birth_date.value = profile.birth_date || '';
    form.elements.hometown.value = profile.hometown || '';
    form.elements.current_address.value = profile.current_address || '';

    let birthLabel = 'Chưa cập nhật';
    if (profile.birth_date && /^\d{4}-\d{2}-\d{2}$/.test(profile.birth_date)) {
      const [y, m, d] = profile.birth_date.split('-');
      birthLabel = `${d}/${m}/${y}`;
    }

    const fields = [
      ['Họ và tên', profile.full_name || 'Chưa cập nhật'],
      ['Chức vụ', profile.role_title || 'Chủ cửa hàng'],
      ['Số điện thoại', profile.phone || 'Chưa cập nhật'],
      ['Email', profile.email || 'Chưa cập nhật'],
      ['Số CCCD', profile.cccd || 'Chưa cập nhật'],
      ['Ngày sinh', birthLabel],
      ['Quê quán', profile.hometown || 'Chưa cập nhật'],
      ['Nơi ở hiện tại', profile.current_address || 'Chưa cập nhật'],
    ];

    modal.querySelector('#mgr-summary-view').innerHTML = fields.map(([k, v], i) => `
      <div class="p-3 rounded-lg bg-light-surface border border-light-outline-variant ${i >= 6 ? 'sm:col-span-2' : ''}">
        <span class="font-label text-[11px] text-light-on-surface-variant block">${escapeHtml(k)}</span>
        <span class="font-title text-sm text-light-on-surface break-words">${escapeHtml(v)}</span>
      </div>
    `).join('');
  }

  async function loadAndBindManagerProfile() {
    const trigger = document.getElementById('admin-manager-trigger');
    if (!trigger) return;
    try {
      const data = await apiJson('/api/admin/manager-profile');
      if (data && data.profile) applyManagerHeaderUi(data.profile);
    } catch {}
    if (!trigger.dataset.bound) {
      trigger.dataset.bound = '1';
      trigger.addEventListener('click', async () => {
        try {
          const data = await apiJson('/api/admin/manager-profile');
          if (data && data.profile) applyManagerHeaderUi(data.profile);
        } catch {}
        const modal = ensureManagerModal();
        modal.querySelector('#mgr-form-ok').hidden = true;
        populateManagerModal(currentManagerProfile);
        const missingRequired = !currentManagerProfile || !currentManagerProfile.cccd || !currentManagerProfile.birth_date || !currentManagerProfile.hometown;
        modal._setEditMode(missingRequired);
        modal.showModal();
      });
    }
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
      const mgrTrigger = document.getElementById('admin-manager-trigger');
      const guestSub = document.getElementById('admin-guest-subtitle');
      if (mgrTrigger) mgrTrigger.hidden = !isAuthed;
      if (guestSub) guestSub.hidden = isAuthed;
      if (navDesktop) navDesktop.style.display = isAuthed ? '' : 'none';
      if (navMobile) navMobile.style.display = isAuthed ? '' : 'none';
      if (isAuthed) {
        loadAndBindManagerProfile();
        if (typeof onReady === 'function') onReady();
      }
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
