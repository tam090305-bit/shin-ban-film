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
    renderRollKnowledge(key, r);
    renderSlide();
  }

  function makeInstaxGuide(vibeTitle, frameDesc, bestFor) {
    return {
      flavor: frameDesc,
      cameras: 'Tương thích toàn bộ máy chụp lấy liền Fujifilm Instax Mini (Mini 11, Mini 12, Mini 40, Mini 90, Mini Evo, Mini LiPlay) và máy in ảnh Instax Mini Link.',
      process: 'Tự tráng hóa chất ngay trong tấm ảnh (~90 giây hiện rõ hình). Không lắc mạnh ảnh khi đang lên màu, giữ ảnh nơi râm mát để màu ổn định.',
      tips: [
        'Mở nắp máy ở nơi mát/bóng râm, căn đúng vạch màu vàng trên hộp film trùng với vạch vàng trong khoang máy.',
        'Tuyệt đối không ấn ngón tay vào phần cửa sổ hình vuông phía sau hộp film và không mở nắp khi bộ đếm ảnh chưa về 0.',
        'Bấm nút chụp tấm đầu tiên để đẩy miếng bìa nhựa đen bảo vệ ra trước khi bắt đầu chụp.',
        bestFor
      ],
      story: `${vibeTitle}: chỉ 1–2 phút chờ đợi là bạn đã cầm trên tay tấm ảnh kỷ niệm có thể viết lời nhắn lên viền hoặc kẹp vào sổ nhật ký.`
    };
  }

  const GUIDE_DETAILS = {
    'kodak-gold': {
      flavor: 'Sắc vàng mật ong ấm áp, độ bão hòa màu dịu nịnh da người châu Á, hạt film mịn tự nhiên và dải nhạy sáng (latitude) rộng nên rất khó bị hỏng ảnh ngay cả khi đo sáng lệch 1–2 stop.',
      cameras: 'Chạy cực mượt trên các dòng máy Point & Shoot (PnS) 35mm tự động như Olympus Mju, Canon Autoboy, Nikon L35AF, Pentax Espio, Fujifilm Cardia.',
      process: 'Tráng màu hóa chất C-41 phổ biến nhất — mọi lab tại Việt Nam đều nhận tráng & scan lấy file trong ngày.',
      tips: [
        'Đẹp nhất vào khung giờ nắng sáng (7h–10h) hoặc nắng xế chiều (15h30–17h30) để lấy ánh vàng tự nhiên.',
        'Máy PnS sẽ tự đọc mã DX Code ISO 200 trên vỏ cuộn — bạn chỉ cần đứng đủ sáng ngoài trời, giữ khoảng cách tối thiểu 0.8–1m rồi bấm chụp.',
        'Khi bước vào quán cà phê hoặc buổi tối, nhớ bật Flash vì ISO 200 khá chậm trong môi trường thiếu sáng.',
        'Chụp hết 36 kiểu, chờ máy PnS tự tua mô-tơ dừng hẳn (bộ đếm về 0/E) rồi mới mở nắp lưng máy.'
      ],
      story: 'Kodak Gold 200 thường là "cuộn film quốc dân" đầu đời của rất nhiều người chơi analog: chỉ cần một buổi chiều nắng nhẹ dạo biển hay đi dã ngoại cùng bạn bè, 36 kiểu ảnh hiện lên đều mang cảm giác ấm áp như ký ức mùa hè.'
    },
    'fuji-c200': {
      flavor: 'Thiên về tông xanh lá mát mắt, xanh dương trong trẻo và sắc hồng da tự nhiên. Độ tương phản vừa phải giúp giữ chi tiết vùng bóng râm và ánh sáng gắt rất hài hòa.',
      cameras: 'Cực kỳ hợp các dòng máy du lịch Point & Shoot (PnS) 35mm — tự đo sáng nhanh và cho màu xanh mát dịu rất nịnh mắt.',
      process: 'Chuẩn tráng màu C-41 tiêu chuẩn, dễ tráng scan bằng cả máy Noritsu (màu trong dịu) lẫn Frontier (màu tươi rực).',
      tips: [
        'Cực kỳ hợp bối cảnh nhiều cây xanh, công viên, đồi thông Đà Lạt, biển xanh hoặc áo dài trắng.',
        'Với máy Point & Shoot, ưu tiên đứng ngược/xiên nắng nhẹ để tóc và da bắt sáng mà không bị gắt bóng.',
        'Hạn chế chụp tối không flash; nếu chụp trong nhà nên đứng gần cửa sổ lớn có ánh sáng trời.',
        'Cuộn có sẵn mã DX Code ISO 200, lắp vào máy PnS đúng vạch cam/đỏ và chờ bộ đếm lên số 1 là sẵn sàng chụp.'
      ],
      story: 'Nhiều bạn thích Fuji C200 vì cảm giác "thanh mát kiểu Nhật": những hàng cây xanh, bầu trời sau cơn mưa hay góc phố yên tĩnh buổi sáng đều lên màu nhẹ nhàng và dễ chịu.'
    },
    'colorplus': {
      flavor: 'Hạt film mịn, sắc màu ngả hoài niệm thập niên 90 với tông vàng nâu cổ điển nhẹ nhàng, không quá rực gắt như Gold 200.',
      cameras: 'Rất hợp máy PnS ống kính cố định 35mm/38mm hoặc PnS Zoom nhẹ để mang theo dạo phố, đi cà phê mỗi ngày.',
      process: 'Tráng chuẩn C-41 thông dụng tại tất cả lab film.',
      tips: [
        'Hợp ánh sáng ban ngày nắng vừa, phố cổ, tường vàng, biển hiệu cũ và các góc quán cà phê sáng.',
        'Giữ chắc tay khoảng 1 giây khi bấm chụp lúc trời dịu nắng để máy PnS đo sáng và lấy nét sắc nét nhất.',
        'Chụp đủ sáng hoặc dư sáng nhẹ 1/2 stop sẽ cho hạt mịn và chuyển màu mượt hơn thiếu sáng.',
        'Đừng mở nắp kiểm tra buồng film khi đang chụp dở — xem số kiểu trên đồng hồ đếm của máy.'
      ],
      story: 'Nếu Kodak Gold 200 là nắng rực ngày hè, thì ColorPlus 200 giống một buổi chiều dạo quanh khu phố cũ với nhịp sống chậm rãi và hoài niệm.'
    },
    'fuji-c400': {
      flavor: 'Độ nhạy sáng ISO 400 gấp đôi dòng 200 giúp bắt khoảnh khắc nhanh hơn, màu sắc cân bằng tươi sáng, giữ tốt sắc xanh đặc trưng nhưng vẫn dễ chịu ở vùng tối.',
      cameras: 'Cực kỳ đa dụng cho mọi máy PnS tự động (tự đọc DX Code ISO 400), thoải mái mang theo suốt cả ngày từ sáng đến chiều tối.',
      process: 'Chuẩn tráng C-41 tiêu chuẩn, tráng nhanh tại mọi lab.',
      tips: [
        'Thoải mái chụp trong ngày trời râm nhiều mây, trong nhà có đèn sáng hoặc lúc hoàng hôn dịu.',
        'Có thể dùng tốc độ màn trập nhanh hơn (1/250s–1/500s) để bắt chuyển động đi bộ, xe cộ không bị nhòe.',
        'Nếu chụp ban đêm ngoài đường hoặc tiệc tối, vẫn nên bật Flash và đứng trong khoảng 1.5–3m.',
        'Khi đi máy bay dài hoặc nhiều chặng, có thể xin soi kiểm tra thủ công nếu muốn cẩn thận tối đa.'
      ],
      story: 'Fuji C400 là lựa chọn "mang một cuộn đi cả ngày": sáng chụp dưới bóng râm công viên, trưa ghé quán cà phê ánh đèn vàng và chiều đón gió ven sông đều không phải lo lắng đổi film.'
    },
    'ultramax': {
      flavor: 'Tương phản cao, màu sắc rực rỡ nổi bật (đặc biệt sắc đỏ, xanh dương và vàng), hạt film hơi đậm cá tính mang lại chất ảnh sống động và năng lượng.',
      cameras: 'Bạn đồng hành tuyệt vời cho máy PnS du lịch hoặc half-frame 35mm khi đi chơi xa, thời tiết thay đổi liên tục.',
      process: 'Tráng C-41 tiêu chuẩn, dễ đọc màu ở mọi phòng lab.',
      tips: [
        'Lý tưởng cho những chuyến du lịch thời tiết thất thường lúc nắng lúc mây.',
        'Thử chụp hoàng hôn, bảng hiệu neon đầu giờ tối hoặc không gian có nhiều màu sắc rực rỡ.',
        'Dải nhạy sáng tốt giúp ảnh vẫn cứu được chi tiết nếu lỡ chụp hơi dư sáng giữa trưa.',
        'Với cảnh tối hẳn trong phòng, bật Flash sẽ tạo hiệu ứng retro cực kỳ bắt mắt.'
      ],
      story: 'UltraMax 400 sinh ra cho những chuyến đi ngẫu hứng: từ lúc bình minh vừa lên đến bữa ăn tối dưới ánh đèn đường đều cho ra màu sắc đậm đà, tràn đầy sức sống.'
    },
    'rosfilm': {
      flavor: 'Cuộn 24 kiểu chụp rất gọn — tông màu tự nhiên, hơi dịu hoài niệm, độ tương phản nhẹ giúp người mới làm quen nhanh chóng có thành quả ưng ý mà không phải chờ chụp đủ 36 tấm quá lâu.',
      cameras: 'Phù hợp hầu hết máy ảnh du lịch Point & Shoot (PnS) 35mm có đọc DX Code.',
      process: 'Tráng theo chuẩn C-41 phổ biến tại mọi lab.',
      tips: [
        'Rất hợp cho cuộn test máy ảnh cũ vừa mua hoặc chụp gọn cho một chuyến đi cuối tuần.',
        'ISO 400 dễ chụp từ ngoài trời râm mát đến quán cà phê ánh sáng tự nhiên.',
        'Cuộn này dài 24 kiểu: chụp hết tầm kiểu 24–25 thì máy PnS sẽ tự động tua film về vỏ — nhớ chờ mô-tơ dừng hẳn mới mở nắp.',
        'Chờ máy PnS tự tua cuộn film vào hẳn bên trong vỏ rồi mới mở nắp lưng lấy ra.'
      ],
      story: 'Với 24 kiểu vừa vặn cho một buổi dạo phố cuối tuần, Rosfilm 400 giúp bạn sớm được nhìn thấy thành quả cuộn film của mình mà không lo máy bị kẹt cuộn quá lâu.'
    },
    'yesstar': {
      flavor: 'Tông ấm hoài cổ, khối ảnh rõ nét và có hạt film nổi rõ mang lại vẻ mộc mạc, hơi bụi bặm cổ điển.',
      cameras: 'Chạy tốt trên mọi máy ảnh 35mm dùng film chuẩn 135.',
      process: 'Tráng chuẩn hóa chất C-41 thông dụng.',
      tips: [
        'Phù hợp chụp chân dung đời thường, kiến trúc cũ, xe cổ hoặc không gian gỗ ấm.',
        'Chụp đủ sáng hoặc dư nhẹ 1/2 stop để kiểm soát độ hạt mịn đẹp nhất.',
        'Trong môi trường ánh sáng yếu buổi tối nên kết hợp Flash.',
        'Bảo quản nơi khô ráo, tránh nắng nóng trực tiếp sau khi chụp xong.'
      ],
      story: 'Yes!Star 400 hợp với những ai yêu thích vẻ thô mộc, chân thật của hạt film analog cổ điển khi ghi lại nhịp sống thường nhật.'
    },
    'yesstar-200': {
      flavor: 'Tông ấm dịu hơi ngả vàng và đỏ hồng nhẹ, tương phản hài hòa cùng hạt film rõ nét tạo cảm giác chân thật như ảnh gia đình thập niên trước.',
      cameras: 'Thích hợp với các dòng máy PnS 35mm tự động đọc ISO 200 để chụp ban ngày du lịch và đời thường.',
      process: 'Tráng chuẩn C-41 thông dụng tại các lab.',
      tips: [
        'Phát huy đẹp nhất dưới ánh sáng ban ngày nắng vừa đến nắng đẹp.',
        'Rất hợp chụp chân dung ngoài trời, góc quán nhỏ hoặc kỷ niệm cùng bạn bè.',
        'Không chụp thiếu sáng sâu nếu không bật Flash vì ISO 200 cần nhiều ánh sáng.',
        'Nên gửi tráng trong vòng 1–2 tháng sau khi chụp hết cuộn để giữ màu chuẩn.'
      ],
      story: 'Yes!Star 200 mang đến nét gần gũi, mộc mạc cho những khoảnh khắc ban ngày giản dị mà bạn muốn lưu giữ lâu dài.'
    },
    'instax-white': makeInstaxGuide('Viền trắng cổ điển', 'Khung viền trắng kinh điển với khoảng lề dưới rộng rãi giúp bạn thoải mái viết ngày tháng, chữ ký hoặc lời chúc.', 'Mẹo: để chủ thể cách ống kính 0.6m–2m và bật chế độ Selfie nếu máy có gương soi trước.'),
    'instax-white-20': makeInstaxGuide('Hộp đôi 20 tấm tiết kiệm', 'Gồm 2 khay film 10 tấm viền trắng cổ điển (tổng 20 tấm), tiện mang theo cho chuyến du lịch dài ngày, tiệc cưới hoặc chụp khách mời sự kiện.', 'Mẹo: chỉ bóc túi bạc của từng khay 10 tấm khi chuẩn bị lắp vào máy để khay còn lại luôn tươi mới.'),
    'instax-rainbow': makeInstaxGuide('Viền cầu vồng tươi vui', 'Mỗi tấm ảnh có sắc viền chuyển màu cầu vồng ngẫu nhiên rực rỡ, làm nổi bật tinh thần năng động của buổi tiệc.', 'Mẹo: chọn hậu cảnh sáng sủa hoặc ngoài trời nắng dịu để ảnh hòa hợp với viền màu.'),
    'instax-pink': makeInstaxGuide('Viền hồng pastel ngọt ngào', 'Viền hồng kẹo dâu nhẹ nhàng cực hợp ảnh chân dung, cà phê cuối tuần hay kẹp tặng trong thiệp.', 'Mẹo: chụp chân dung gần ở nơi ánh sáng mềm như cạnh cửa sổ quán cà phê.'),
    'instax-lavender': makeInstaxGuide('Viền tím oải hương dịu mắt', 'Sắc tím pastel mộng mơ, tạo cảm giác nhẹ nhàng tinh tế cho ảnh chân dung và hoa lá.', 'Mẹo: tránh chụp ngược sáng gắt, ưu tiên nguồn sáng xiên dịu để màu da lên trong trẻo.'),
    'instax-sprinkles': makeInstaxGuide('Viền kẹo rắc vui nhộn', 'Họa tiết chấm màu vui mắt gợi không khí sinh nhật, kỷ yếu và những buổi tụ tập bạn bè.', 'Mẹo: giữ chắc tay khoảng 1 giây ngay sau khi bấm chụp vì màn trập Instax cần đủ ánh sáng.'),
    'instax-mermaid': makeInstaxGuide('Viền ánh ngọc trai chuyển sắc', 'Hiệu ứng viền lấp lánh ánh ngọc trai chuyển sắc rất ăn nhập với chuyến đi biển, hồ bơi hoặc ánh đèn tiệc.', 'Mẹo: kết hợp Flash nhẹ vào buổi chiều tà để chủ thể nổi bật rõ nét.'),
    'instax-macaron': makeInstaxGuide('Viền pastel nhiều sắc kẹo ngọt', 'Bộ 10 tấm phối nhiều gam pastel nhẹ nhàng khác nhau, lý tưởng để chụp bộ ảnh cặp đôi hoặc trang trí góc bàn.', 'Mẹo: cất ảnh vào album nhựa mờ hoặc dán góc bàn tránh ánh nắng gắt chiếu trực tiếp.'),
    'instax-photo-slide': makeInstaxGuide('Viền khung slide film cổ điển', 'Thiết kế mô phỏng khung phim slide retro cá tính, cực kỳ hợp chụp phong cảnh, phố xá và kiến trúc.', 'Mẹo: bố cục đối xứng hoặc đặt chủ thể gọn ở trung tâm khung để giống khung phim dương bản cổ điển.'),
    'instax-black': makeInstaxGuide('Viền đen sang trọng cá tính', 'Viền đen tuyền làm màu sắc và độ tương phản bên trong tấm ảnh bật lên rõ rệt, đặc biệt ấn tượng khi chụp đêm có Flash.', 'Mẹo: hợp chụp chân dung thời trang, đường phố buổi tối hoặc đồ uống trên nền tối.')
  };

  function renderRollKnowledge(key, r) {
    const info = GUIDE_DETAILS[key];
    const mainEl = document.querySelector('main');
    if (!info || !mainEl) return;

    let section = document.getElementById('detail-guide-section');
    if (!section) {
      section = document.createElement('section');
      section.id = 'detail-guide-section';
      section.className = 'flex flex-col gap-gutter-lg pt-gutter-lg border-t border-light-outline-variant';
      mainEl.appendChild(section);
    }

    const isInstax = key.startsWith('instax-');
    const tipsHtml = info.tips.map((t) => `<li class="flex items-start gap-gutter-xs"><span class="material-symbols-outlined text-body-md text-light-primary shrink-0 mt-0.5" aria-hidden="true">check_circle</span><span>${t}</span></li>`).join('');

    section.innerHTML = `
      <div class="flex flex-col gap-gutter-xs">
        <span class="font-label text-label-sm text-light-primary uppercase tracking-wide">Tìm hiểu sâu về ${r.title}</span>
        <h2 class="font-headline text-headline-lg-mobile md:text-headline-sm text-light-on-surface">Chi tiết chất ảnh, cách chụp &amp; bảo quản</h2>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
        <article class="p-gutter-lg rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col gap-gutter-sm">
          <div class="flex items-center gap-gutter-sm">
            <span class="w-9 h-9 rounded-full bg-card-cream border border-light-outline-variant text-light-primary flex items-center justify-center shrink-0">
              <span class="material-symbols-outlined text-title-md" aria-hidden="true">palette</span>
            </span>
            <h3 class="font-headline text-title-md text-light-on-surface">Đặc trưng màu sắc &amp; chất ảnh</h3>
          </div>
          <p class="font-body text-body-md text-light-on-surface-variant leading-relaxed">${info.flavor}</p>
        </article>

        <article class="p-gutter-lg rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col gap-gutter-sm">
          <div class="flex items-center gap-gutter-sm">
            <span class="w-9 h-9 rounded-full bg-card-mint border border-light-outline-variant text-light-tertiary flex items-center justify-center shrink-0">
              <span class="material-symbols-outlined text-title-md" aria-hidden="true">photo_camera</span>
            </span>
            <h3 class="font-headline text-title-md text-light-on-surface">Máy ảnh phù hợp &amp; Tráng rửa</h3>
          </div>
          <p class="font-body text-body-md text-light-on-surface-variant leading-relaxed"><strong class="text-light-on-surface">Máy ảnh:</strong> ${info.cameras}</p>
          <p class="font-body text-body-md text-light-on-surface-variant leading-relaxed"><strong class="text-light-on-surface">${isInstax ? 'Hiển thị ảnh:' : 'Tráng rửa:'}</strong> ${info.process}</p>
        </article>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md">
        <article class="lg:col-span-7 p-gutter-lg rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col gap-gutter-sm">
          <div class="flex items-center gap-gutter-sm">
            <span class="w-9 h-9 rounded-full bg-card-blush border border-light-outline-variant text-light-primary flex items-center justify-center shrink-0">
              <span class="material-symbols-outlined text-title-md" aria-hidden="true">tips_and_updates</span>
            </span>
            <h3 class="font-headline text-title-md text-light-on-surface">Mẹo chụp đẹp &amp; lưu ý khi sử dụng</h3>
          </div>
          <ul class="flex flex-col gap-gutter-xs font-body text-body-md text-light-on-surface-variant">${tipsHtml}</ul>
        </article>

        <article class="lg:col-span-5 p-gutter-lg rounded-xl bg-card-cream border border-light-outline-variant shadow-sm flex flex-col justify-between gap-gutter-md">
          <div class="flex flex-col gap-gutter-sm">
            <div class="flex items-center gap-gutter-sm">
              <span class="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">auto_stories</span>
              <h3 class="font-headline text-title-md text-light-on-surface">Câu chuyện &amp; Vibe chụp</h3>
            </div>
            <p class="font-body text-body-md text-light-on-surface leading-relaxed">${info.story}</p>
          </div>
          <div class="flex flex-wrap gap-2 pt-gutter-xs border-t border-light-outline-variant">
            <a href="huong-dan-lap-film-35mm.html" class="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-sm text-light-primary hover:bg-light-primary-container">Cách lắp &amp; tua film</a>
            <a href="meo-bao-quan-film.html" class="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-sm text-light-primary hover:bg-light-primary-container">Cách bảo quản</a>
            <a href="quy-trinh-trang-scan-va-loi-thuong-gap.html" class="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-sm text-light-primary hover:bg-light-primary-container">Tráng &amp; lỗi thường gặp</a>
          </div>
        </article>
      </div>
    `;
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
      window.location.href = 'consult.html';
    });
  }

  const buyBtn = document.getElementById('detail-buy-btn');
  if (buyBtn) {
    buyBtn.addEventListener('click', () => {
      window.location.href = 'contact.html';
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
