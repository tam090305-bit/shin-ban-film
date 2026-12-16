(function () {
  const STORAGE_CART_KEY = 'shinbanfilm_cart';
  const STORAGE_USER_KEY = 'shinbanfilm_current_user';

  const ROLLS = {
    'kodak-gold': {
      id: 'kodak-gold-200',
      page: 'detail-kodak-gold.html',
      title: 'Kodak Gold 200',
      price: '255.000 đ',
      priceNum: 255000,
      unit: '/ cuộn 36 kiểu',
      badge: 'KODAK • 35MM • C-41',
      bg: 'bg-card-cream',
      iso: 'ISO 200',
      tone: 'Vàng ấm rực rỡ',
      shots: '36 kiểu (35mm)',
      light: 'Nắng đẹp, ngoài trời',
      desc: 'Dòng film quốc dân với tông vàng mật ong ấm áp, hạt mịn vừa phải. Cực kỳ nịnh da khi chụp chân dung dưới nắng chiều, du lịch biển và dã ngoại cuối tuần.',
      photos: [
        {
          src: 'images/kodak_gold_200.jpg',
          label: 'Ảnh cuộn film'
        }
      ]
    },
    'fuji-c200': {
      id: 'fuji-c200',
      page: 'detail-fuji-c200.html',
      title: 'Fuji C200',
      price: '265.000 đ',
      priceNum: 265000,
      unit: '/ cuộn 36 kiểu',
      badge: 'FUJIFILM • 35MM • C-41',
      bg: 'bg-card-mint',
      iso: 'ISO 200',
      tone: 'Xanh dịu trong trẻo',
      shots: '36 kiểu (35mm)',
      light: 'Ngoài trời, bóng râm',
      desc: 'Ánh xanh lá và xanh dương nhẹ nhàng đặc trưng của Fujifilm, giữ chi tiết vùng tối tốt, rất hợp chụp chân dung tự nhiên và cây cối.',
      photos: [
        {
          src: 'images/fuji_c200.jpg',
          label: 'Ảnh cuộn film'
        }
      ]
    },
    'colorplus': {
      id: 'kodak-colorplus',
      page: 'detail-colorplus.html',
      title: 'Kodak ColorPlus',
      price: '255.000 đ',
      priceNum: 255000,
      unit: '/ cuộn 36 kiểu',
      badge: 'KODAK • 35MM • C-41',
      bg: 'bg-card-cream',
      iso: 'ISO 200',
      tone: 'Vintage cổ điển',
      shots: '36 kiểu (35mm)',
      light: 'Nắng vừa, phố xá',
      desc: 'Hạt film mịn, sắc màu hoài niệm thập niên 90, độ tương phản dịu nhẹ, rất hợp chụp đời thường và các góc quán cà phê.',
      photos: [
        {
          src: 'images/kodak_colorplus.jpg',
          label: 'Ảnh cuộn film'
        }
      ]
    },
    'fuji-c400': {
      id: 'fuji-c400',
      page: 'detail-fuji-c400.html',
      title: 'Fuji C400',
      price: '285.000 đ',
      priceNum: 285000,
      unit: '/ cuộn 36 kiểu',
      badge: 'FUJIFILM • 35MM • C-41',
      bg: 'bg-card-blush',
      iso: 'ISO 400',
      tone: 'Tươi sáng, cân bằng',
      shots: '36 kiểu (35mm)',
      light: 'Trong nhà, chiều muộn',
      desc: 'Độ nhạy sáng ISO 400 linh hoạt giúp bạn tự tin bấm máy ngay cả khi trời âm u, trong quán cà phê hoặc buổi chiều muộn.',
      photos: [
        {
          src: 'images/fuji_c400.jpg',
          label: 'Ảnh cuộn film'
        }
      ]
    },
    'ultramax': {
      id: 'kodak-ultramax',
      page: 'detail-ultramax.html',
      title: 'UltraMax 400',
      price: '275.000 đ',
      priceNum: 275000,
      unit: '/ cuộn 36 kiểu',
      badge: 'KODAK • 35MM • C-41',
      bg: 'bg-card-blush',
      iso: 'ISO 400',
      tone: 'Tương phản, rực rỡ',
      shots: '36 kiểu (35mm)',
      light: 'Đa dụng mọi lúc',
      desc: 'Màu sắc nổi bật, bắt nét chuyển động nhanh cực tốt, là cuộn film đa dụng lý tưởng cho những chuyến đi không đoán trước thời tiết.',
      photos: [
        {
          src: 'images/kodak_ultramax.jpg',
          label: 'Ảnh cuộn film'
        }
      ]
    },
    'rosfilm': {
      id: 'rosfilm-400',
      page: 'detail-rosfilm.html',
      title: 'Rosfilm 400',
      price: '205.000 đ',
      priceNum: 205000,
      unit: '/ cuộn 24 kiểu',
      badge: 'ROSFILM • 35MM • C-41',
      bg: 'bg-card-mint',
      iso: 'ISO 400',
      tone: 'Tự nhiên, hoài niệm nhẹ',
      shots: '24 kiểu (35mm)',
      light: 'Đời thường, indoor ánh sáng vừa',
      desc: 'Rosfilm 400 là cuộn film màu âm bản 135 (35mm) gồm 24 kiểu chụp, tráng theo chuẩn C-41. Tông màu tự nhiên, dịu nhẹ pha chút hoài niệm cùng độ nhạy sáng ISO 400 rất dễ làm quen cho người mới, hợp chụp đường phố đời thường và không gian trong nhà ánh sáng vừa.',
      photos: [
        {
          src: 'images/rosfilm_400.jpg',
          label: 'Ảnh cuộn film'
        }
      ]
    },
    'yesstar': {
      id: 'yesstar-400',
      page: 'detail-yesstar.html',
      title: 'Yes!Star 400',
      price: '275.000 đ',
      priceNum: 275000,
      unit: '/ cuộn 36 kiểu',
      badge: 'YES!STAR • 35MM • C-41',
      bg: 'bg-card-cream',
      iso: 'ISO 400',
      tone: 'Ấm hoài cổ, hạt rõ',
      shots: '36 kiểu (35mm)',
      light: 'Dạo phố, trong nhà & chiều muộn',
      desc: 'Sắc màu ấm áp pha chút hoài cổ, lên khối rõ và có hạt film nổi bật hơn tạo nét mộc mạc đặc trưng.',
      photos: [
        {
          src: 'images/yesstar_400.jpg',
          label: 'Ảnh cuộn film'
        }
      ]
    },
    'instax-rainbow': {
      id: 'instax-mini-rainbow',
      page: 'detail-instax-rainbow.html',
      title: 'Instax Mini Rainbow',
      price: '280.000 đ',
      priceNum: 280000,
      unit: '/ hộp 10 tấm',
      badge: 'FUJIFILM • INSTAX MINI • 10 TẤM',
      bg: 'bg-card-blush',
      iso: 'ISO 800',
      tone: 'Viền cầu vồng rực rỡ',
      shots: '10 tấm',
      light: 'Chụp lấy liền, tiệc vui & du lịch',
      desc: 'Film chụp lấy liền Instax Mini hộp 10 tấm với dải viền cầu vồng rực rỡ, tạo điểm nhấn cho từng khung hình.',
      photos: [
        {
          src: 'images/instax_mini_rainbow.jpg',
          label: 'Ảnh hộp film Instax Mini Rainbow'
        }
      ]
    },
    'instax-white': {
      id: 'instax-mini-white',
      page: 'detail-instax-white.html',
      title: 'Instax Mini Trắng (10 tấm)',
      price: '225.000 đ',
      priceNum: 225000,
      unit: '/ hộp 10 tấm',
      badge: 'FUJIFILM • INSTAX MINI • 10 TẤM',
      bg: 'bg-card-mint',
      iso: 'ISO 800',
      tone: 'Viền trắng cổ điển',
      shots: '10 tấm',
      light: 'Chụp lấy liền, dễ viết ghi chú',
      desc: 'Film chụp lấy liền hộp 10 tấm nổi bật với viền trắng cổ điển, mang lại nét gọn gàng và dễ ghi chú kỷ niệm hay trang trí sổ tay.',
      photos: [
        {
          src: 'images/instax_mini_white.jpg',
          label: 'Ảnh hộp film Instax Mini Trắng 10 tấm'
        }
      ]
    },
    'instax-pink': {
      id: 'instax-mini-pink-lemonade',
      page: 'detail-instax-pink.html',
      title: 'Instax Mini Pink Lemonade',
      price: '280.000 đ',
      priceNum: 280000,
      unit: '/ hộp 10 tấm',
      badge: 'FUJIFILM • INSTAX MINI • 10 TẤM',
      bg: 'bg-card-blush',
      iso: 'ISO 800',
      tone: 'Viền hồng pastel',
      shots: '10 tấm',
      light: 'Chân dung, cà phê & làm quà tặng',
      desc: 'Film chụp lấy liền Instax Mini hộp 10 tấm nổi bật với sắc hồng pastel ngọt ngào, mang lại nét trẻ trung và xinh xắn.',
      photos: [
        {
          src: 'images/instax_mini_pink_lemonade.jpg',
          label: 'Ảnh hộp film Instax Mini Pink Lemonade'
        }
      ]
    },
    'instax-lavender': {
      id: 'instax-mini-soft-lavender',
      page: 'detail-instax-lavender.html',
      title: 'Instax Mini Soft Lavender',
      price: '280.000 đ',
      priceNum: 280000,
      unit: '/ hộp 10 tấm',
      badge: 'FUJIFILM • INSTAX MINI • 10 TẤM',
      bg: 'bg-card-cream',
      iso: 'ISO 800',
      tone: 'Viền tím oải hương',
      shots: '10 tấm',
      light: 'Chân dung, dạo phố nhẹ nhàng',
      desc: 'Film chụp lấy liền Instax Mini hộp 10 tấm nổi bật với viền tím oải hương dịu nhẹ, mang lại nét thơ mộng và tinh tế.',
      photos: [
        {
          src: 'images/instax_mini_soft_lavender.jpg',
          label: 'Ảnh hộp film Instax Mini Soft Lavender'
        }
      ]
    },
    'instax-sprinkles': {
      id: 'instax-mini-sprinkles',
      page: 'detail-instax-sprinkles.html',
      title: 'Instax Mini Sprinkles',
      price: '280.000 đ',
      priceNum: 280000,
      unit: '/ hộp 10 tấm',
      badge: 'FUJIFILM • INSTAX MINI • 10 TẤM',
      bg: 'bg-card-cream',
      iso: 'ISO 800',
      tone: 'Viền kẹo rắc nhiều màu',
      shots: '10 tấm',
      light: 'Tiệc sinh nhật, du lịch & chụp lấy liền',
      desc: 'Film chụp lấy liền Instax Mini hộp 10 tấm nổi bật với họa tiết kẹo rắc nhiều màu, mang lại nét vui nhộn và rạng rỡ.',
      photos: [
        {
          src: 'images/instax_mini_sprinkles.jpg',
          label: 'Ảnh hộp film Instax Mini Sprinkles'
        }
      ]
    },
    'instax-mermaid': {
      id: 'instax-mini-mermaid-tail',
      page: 'detail-instax-mermaid.html',
      title: 'Instax Mini Mermaid Tail',
      price: '280.000 đ',
      priceNum: 280000,
      unit: '/ hộp 10 tấm',
      badge: 'FUJIFILM • INSTAX MINI • 10 TẤM',
      bg: 'bg-card-mint',
      iso: 'ISO 800',
      tone: 'Viền ánh ngọc trai chuyển sắc',
      shots: '10 tấm',
      light: 'Chân dung, đi biển & chụp lấy liền',
      desc: 'Film chụp lấy liền Instax Mini hộp 10 tấm nổi bật với viền ánh ngọc trai chuyển sắc, mang lại nét lung linh và cuốn hút.',
      photos: [
        {
          src: 'images/instax_mini_mermaid_tail.jpg',
          label: 'Ảnh hộp film Instax Mini Mermaid Tail'
        }
      ]
    },
    'instax-macaron': {
      id: 'instax-mini-macaron',
      page: 'detail-instax-macaron.html',
      title: 'Instax Mini Macaron',
      price: '280.000 đ',
      priceNum: 280000,
      unit: '/ hộp 10 tấm',
      badge: 'FUJIFILM • INSTAX MINI • 10 TẤM',
      bg: 'bg-card-blush',
      iso: 'ISO 800',
      tone: 'Viền pastel ngọt ngào',
      shots: '10 tấm',
      light: 'Chân dung, cà phê & ảnh cặp đôi',
      desc: 'Film chụp lấy liền Instax Mini hộp 10 tấm nổi bật với viền pastel ngọt ngào, mang lại nét trẻ trung và xinh xắn.',
      photos: [
        {
          src: 'images/instax_mini_macaron.jpg',
          label: 'Ảnh hộp film Instax Mini Macaron'
        }
      ]
    },
    'instax-white-20': {
      id: 'instax-mini-white-20',
      page: 'detail-instax-white-20.html',
      title: 'Instax Mini Trắng (20 tấm)',
      price: '450.000 đ',
      priceNum: 450000,
      unit: '/ hộp 20 tấm (2×10)',
      badge: 'FUJIFILM • INSTAX MINI • 20 TẤM',
      bg: 'bg-card-mint',
      iso: 'ISO 800',
      tone: 'Viền trắng cổ điển',
      shots: '20 tấm',
      light: 'Du lịch dài ngày, tiệc cưới & sự kiện',
      desc: 'Film chụp lấy liền hộp 20 tấm nổi bật với viền trắng cổ điển, mang lại nét gọn gàng và dễ ghi chú kỷ niệm hay trang trí sổ tay.',
      photos: [
        {
          src: 'images/instax_mini_white_20.jpg',
          label: 'Ảnh hộp film Instax Mini Trắng 20 tấm'
        }
      ]
    },
    'instax-photo-slide': {
      id: 'instax-mini-photo-slide',
      page: 'detail-instax-photo-slide.html',
      title: 'Instax Mini Photo Slide',
      price: '275.000 đ',
      priceNum: 275000,
      unit: '/ hộp 10 tấm',
      badge: 'FUJIFILM • INSTAX MINI • 10 TẤM',
      bg: 'bg-card-cream',
      iso: 'ISO 800',
      tone: 'Viền khung slide retro',
      shots: '10 tấm',
      light: 'Street, phong cảnh & phong cách retro',
      desc: 'Film chụp lấy liền Instax Mini hộp 10 tấm nổi bật với viền khung film slide cổ điển, mang lại nét retro gọn gàng và hoài niệm.',
      photos: [
        {
          src: 'images/instax_mini_photo_slide.jpg',
          label: 'Ảnh hộp film Instax Mini Photo Slide'
        }
      ]
    },
    'yesstar-200': {
      id: 'yesstar-200',
      page: 'detail-yesstar-200.html',
      title: 'Yes!Star 200',
      price: '265.000 đ',
      priceNum: 265000,
      unit: '/ cuộn 36 kiểu',
      badge: 'YES!STAR • 35MM • C-41',
      bg: 'bg-card-mint',
      iso: 'ISO 200',
      tone: 'Ấm nhẹ, hơi ngả vàng/đỏ',
      shots: '36 kiểu (35mm)',
      light: 'Ban ngày đủ sáng, du lịch & đời thường',
      desc: 'Tông màu ấm dịu ngả nhẹ vàng và đỏ hồng, tương phản vừa phải cùng hạt film rõ nét tạo cảm giác cổ điển, chân thật.',
      photos: [
        {
          src: 'images/yesstar_200.jpg',
          label: 'Ảnh cuộn film'
        }
      ]
    },
    'instax-black': {
      id: 'instax-mini-black',
      page: 'detail-instax-black.html',
      title: 'Instax Mini Black Frame',
      price: '275.000 đ',
      priceNum: 275000,
      unit: '/ hộp 10 tấm',
      badge: 'FUJIFILM • INSTAX MINI • 10 TẤM',
      bg: 'bg-card-cream',
      iso: 'ISO 800',
      tone: 'Viền đen',
      shots: '10 tấm',
      light: 'Chân dung, đường phố & tiệc tối',
      desc: 'Film chụp lấy liền Instax Mini hộp 10 tấm nổi bật với viền đen tuyền cá tính, mang lại nét sang trọng và làm nổi bật màu sắc ảnh bên trong.',
      photos: [
        {
          src: 'images/instax_mini_black.jpg',
          label: 'Ảnh hộp film Instax Mini Black'
        }
      ]
    }
  };

  function readCart() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_CART_KEY) || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  }

  function addItemToCart(roll) {
    const items = readCart().map((item) => ({
      ...item,
      price: item.price < 1000 ? item.price * 1000 : item.price
    }));
    const existing = items.find((i) => i.id === roll.id);
    const desiredQty = existing ? existing.qty + 1 : 1;
    if (window.ShinStock && !window.ShinStock.canAdd(roll.id, desiredQty)) {
      return null;
    }
    if (existing) {
      existing.qty += 1;
    } else {
      items.push({
        id: roll.id,
        name: roll.title,
        price: roll.priceNum,
        img: roll.photos[0].src,
        qty: 1
      });
    }
    try {
      localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage errors
    }
    return items.reduce((sum, i) => sum + i.qty, 0);
  }

  let currentRollKey = 'kodak-gold';
  let currentSlide = 0;

  const imgWrap = document.getElementById('detail-img-wrap');
  const mainImg = document.getElementById('detail-img');
  const slideCaption = document.getElementById('slide-caption');
  const thumbsWrap = document.getElementById('detail-thumbs');
  const tabs = document.querySelectorAll('.roll-tab');
  const addedNotice = document.getElementById('detail-added-notice');

  function renderSlide() {
    const r = ROLLS[currentRollKey];
    const photos = r.photos;
    const p = photos[currentSlide];
    mainImg.src = p.src;
    mainImg.alt = `${r.title} — ${p.label}`;
    mainImg.className = currentSlide === 0
      ? 'w-full h-80 md:h-96 object-contain bg-white p-4 rounded-md'
      : 'w-full h-80 md:h-96 object-cover rounded-md';
    const prevBtn = document.getElementById('prev-img-btn');
    const nextBtn = document.getElementById('next-img-btn');
    const multi = photos.length > 1;
    if (prevBtn) prevBtn.hidden = !multi;
    if (nextBtn) nextBtn.hidden = !multi;
    if (slideCaption) {
      slideCaption.textContent = `${currentSlide + 1} / ${photos.length} • ${p.label}`;
      if (slideCaption.parentElement) {
        slideCaption.parentElement.hidden = !multi;
        slideCaption.parentElement.style.display = multi ? '' : 'none';
      }
    }
    if (thumbsWrap) thumbsWrap.hidden = !multi;

    thumbsWrap.innerHTML = '';
    photos.forEach((photo, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('aria-label', photo.label);
      const active = idx === currentSlide;
      btn.className = active
        ? 'rounded-md overflow-hidden border-2 border-light-primary ring-2 ring-light-primary/30 transition-all'
        : 'rounded-md overflow-hidden border border-light-outline-variant opacity-75 hover:opacity-100 transition-all';
      const thumbFit = idx === 0 ? 'object-contain bg-white p-1' : 'object-cover';
      btn.innerHTML = `<img src="${photo.src}" alt="${photo.label}" class="w-full h-20 ${thumbFit}">`;
      btn.addEventListener('click', () => {
        currentSlide = idx;
        renderSlide();
      });
      thumbsWrap.appendChild(btn);
    });
  }

  function selectRoll(key) {
    const r = ROLLS[key];
    if (!r) return;
    currentRollKey = key;
    currentSlide = 0;

    document.title = `${r.title} — Shin Bán Film`;

    tabs.forEach((t) => {
      const on = t.dataset.roll === key;
      t.setAttribute('aria-pressed', on ? 'true' : 'false');
      t.className = on
        ? 'roll-tab px-gutter-md py-gutter-xs rounded-full bg-light-primary text-light-on-primary font-label text-label-sm transition-colors'
        : 'roll-tab px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-primary-container font-label text-label-sm transition-colors';
    });

    imgWrap.className = `relative group rounded-lg overflow-hidden ${r.bg} p-gutter-sm`;
    if (window.ShinFavorites && window.ShinFavorites.setDetailHeartId) {
      window.ShinFavorites.setDetailHeartId(r.id);
    }
    document.getElementById('detail-badge').textContent = r.badge;
    document.getElementById('detail-title').textContent = r.title;
    document.getElementById('detail-price').textContent = r.price;
    document.getElementById('detail-unit').textContent = r.unit;
    document.getElementById('detail-desc').textContent = r.desc;
    const isInstax = key.startsWith('instax-');
    const isoEl = document.getElementById('detail-iso');
    const lightEl = document.getElementById('detail-light');
    if (isoEl) {
      isoEl.textContent = r.iso;
      if (isoEl.parentElement) isoEl.parentElement.hidden = isInstax;
    }
    document.getElementById('detail-tone').textContent = r.tone;
    document.getElementById('detail-shots').textContent = r.shots;
    if (lightEl) {
      lightEl.textContent = r.light;
      if (lightEl.parentElement) lightEl.parentElement.hidden = isInstax;
    }

    const stock = window.ShinStock ? window.ShinStock.getStock(r.id) : 1;
    const outOfStock = stock <= 0;
    const unitEl = document.getElementById('detail-unit');
    if (unitEl) {
      let stockBadge = document.getElementById('detail-stock-badge');
      if (outOfStock) {
        if (!stockBadge) {
          stockBadge = document.createElement('span');
          stockBadge.id = 'detail-stock-badge';
          unitEl.parentElement.appendChild(stockBadge);
        }
        stockBadge.className = 'ml-gutter-sm px-gutter-sm py-0.5 rounded-full bg-light-error-container text-light-on-error-container font-label text-label-sm';
        stockBadge.textContent = 'Hết hàng';
      } else if (stockBadge) {
        stockBadge.remove();
      }
    }
    const detailAddEl = document.getElementById('detail-add-btn');
    const detailBuyEl = document.getElementById('detail-buy-btn');
    [detailAddEl, detailBuyEl].forEach((b) => {
      if (!b) return;
      b.disabled = outOfStock;
      b.classList.toggle('opacity-50', outOfStock);
      b.classList.toggle('cursor-not-allowed', outOfStock);
      const label = b.querySelector('span:last-child') || b;
      if (outOfStock) {
        if (!b.dataset.origLabel) b.dataset.origLabel = label.textContent;
        label.textContent = 'Hết hàng';
      } else if (b.dataset.origLabel) {
        label.textContent = b.dataset.origLabel;
      }
    });

    if (addedNotice) addedNotice.hidden = true;
    renderSlide();
  }

  document.getElementById('prev-img-btn').addEventListener('click', () => {
    const len = ROLLS[currentRollKey].photos.length;
    currentSlide = (currentSlide - 1 + len) % len;
    renderSlide();
  });

  document.getElementById('next-img-btn').addEventListener('click', () => {
    const len = ROLLS[currentRollKey].photos.length;
    currentSlide = (currentSlide + 1) % len;
    renderSlide();
  });

  tabs.forEach((tab) => {
    tab.addEventListener('click', (e) => {
      const targetKey = tab.dataset.roll;
      if (tab.tagName === 'A') return; // Allow normal navigation between dedicated pages
      e.preventDefault();
      selectRoll(targetKey);
    });
  });

  const addBtn = document.getElementById('detail-add-btn');
  if (addBtn) {
    addBtn.addEventListener('click', () => {
      if (window.ShinAuth && !window.ShinAuth.requireAuth()) return;
      const r = ROLLS[currentRollKey];
      const totalQty = addItemToCart(r);
      if (totalQty == null) return;
      if (addedNotice) {
        addedNotice.textContent = `Đã thêm ${r.title} vào giỏ!`;
        addedNotice.hidden = false;
      }
    });
  }

  const buyBtn = document.getElementById('detail-buy-btn');
  if (buyBtn) {
    buyBtn.addEventListener('click', () => {
      if (window.ShinAuth && !window.ShinAuth.requireAuth('checkout.html')) return;
      const totalQty = addItemToCart(ROLLS[currentRollKey]);
      if (totalQty == null) return;
      window.location.href = 'checkout.html';
    });
  }

  const params = new URLSearchParams(window.location.search);
  const queryRoll = params.get('roll');
  const bodyRoll = document.body.dataset.roll;
  const initialRoll = (queryRoll && ROLLS[queryRoll]) ? queryRoll : (bodyRoll && ROLLS[bodyRoll] ? bodyRoll : 'kodak-gold');
  selectRoll(initialRoll);

  // Auth state sync
  const navLoginBtn = document.getElementById('nav-login-btn');
  const navLoginLabel = document.getElementById('nav-login-label');
  const navLogoutBtn = document.getElementById('nav-logout-btn');

  function renderAuthState() {
    if (!navLoginBtn || !navLoginLabel || !navLogoutBtn) return;
    try {
      const raw = localStorage.getItem(STORAGE_USER_KEY);
      const user = raw ? JSON.parse(raw) : null;
      if (user && user.name) {
        navLoginLabel.textContent = user.name;
        navLoginLabel.classList.add('max-w-[110px]', 'truncate');
        navLoginBtn.title = 'Tài khoản: ' + user.name;
        navLogoutBtn.hidden = false;
      } else {
        navLoginLabel.textContent = 'Đăng nhập';
        navLoginLabel.classList.remove('max-w-[110px]', 'truncate');
        navLoginBtn.removeAttribute('title');
        navLogoutBtn.hidden = true;
      }
    } catch {
      // Ignore storage errors
    }
  }

  if (navLogoutBtn) {
    navLogoutBtn.addEventListener('click', () => {
      try {
        localStorage.removeItem(STORAGE_USER_KEY);
      } catch {
        // Ignore storage errors
      }
      renderAuthState();
    });
  }

  window.addEventListener('shinbanfilm:stock-updated', () => {
    selectRoll(currentRollKey);
  });

  renderAuthState();
})();
