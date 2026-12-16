require('dotenv').config();

const fs = require('node:fs');
const crypto = require('node:crypto');
const path = require('node:path');
const express = require('express');
const { db, dataDir, getSettings, updateSettings } = require('./src/db');
const {
  hashPassword,
  verifyPassword,
  getSessionFromRequest,
  setSessionCookie,
  clearSessionCookie,
} = require('./src/auth');
const {
  isMailerConfigured,
  sendOrderNotifications,
  sendTestEmail,
  sendChatNotification,
} = require('./src/mailer');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';

app.set('trust proxy', 1);

app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));

const chatUploadsDir = path.join(dataDir, 'chat-uploads');
if (!fs.existsSync(chatUploadsDir)) {
  fs.mkdirSync(chatUploadsDir, { recursive: true });
}
const productUploadsDir = path.join(dataDir, 'product-uploads');
if (!fs.existsSync(productUploadsDir)) {
  fs.mkdirSync(productUploadsDir, { recursive: true });
}
const avatarUploadsDir = path.join(dataDir, 'avatar-uploads');
if (!fs.existsSync(avatarUploadsDir)) {
  fs.mkdirSync(avatarUploadsDir, { recursive: true });
}

// Clean URL routes without .html suffix for all HTML pages in public/
app.use((req, res, next) => {
  if (req.method !== 'GET' || req.path.startsWith('/api/') || req.path.includes('.')) {
    return next();
  }
  const cleanName = req.path === '/' ? 'index' : req.path.replace(/^\/+/, '');
  const candidate = path.join(__dirname, 'public', `${cleanName}.html`);
  if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
    return res.sendFile(candidate);
  }
  next();
});

function slugifyId(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || `film-${Date.now()}`;
}

function normalizePhone(phone) {
  return String(phone || '').replace(/[\s.-]/g, '').trim();
}

function normalizeVietQrBankId(rawBankId) {
  const clean = String(rawBankId || '').trim().toUpperCase();
  const aliasMap = {
    VIETIN: 'ICB',
    VIETINBANK: 'ICB',
    CTG: 'ICB',
    VIETCOM: 'VCB',
    VIETCOMBANK: 'VCB',
    TECHCOM: 'TCB',
    TECHCOMBANK: 'TCB',
    VPBANK: 'VPB',
    TPBANK: 'TPB',
    SACOMBANK: 'STB',
    AGRIBANK: 'VBA',
    HDBANK: 'HDB',
  };
  return aliasMap[clean] || clean;
}

function buildVietQrUrl(settings, amount, orderCode) {
  const bankId = normalizeVietQrBankId(settings.bank_id);
  const accountNo = String(settings.bank_account_no || '').trim();
  const accountName = String(settings.bank_account_name || '').trim();
  if (!bankId || !accountNo) return '';
  const params = new URLSearchParams({
    amount: String(amount),
    addInfo: orderCode,
  });
  if (accountName) params.set('accountName', accountName);
  return `https://img.vietqr.io/image/${encodeURIComponent(bankId)}-${encodeURIComponent(accountNo)}-compact2.png?${params.toString()}`;
}

function generateOrderCode() {
  const now = new Date();
  const y = String(now.getFullYear()).slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `SHIN-${y}${m}${d}-${rand}`;
}

function attachSession(req, _res, next) {
  req.session = getSessionFromRequest(req);
  next();
}

function requireAuth(req, res, next) {
  if (!req.session) {
    return res.status(401).json({ error: 'Vui lòng đăng nhập để tiếp tục.' });
  }
  next();
}

function requireAdmin(req, res, next) {
  if (!req.session || req.session.role !== 'admin') {
    return res.status(403).json({ error: 'Bạn cần đăng nhập quyền quản trị viên.' });
  }
  next();
}

app.use(attachSession);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, time: new Date().toISOString() });
});

// Dynamic sitemap.xml for Google Search Console
app.get('/sitemap.xml', (req, res) => {
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  const staticPages = ['', '/products.html', '/news.html', '/contact.html', '/consult.html'];
  const detailPages = fs.readdirSync(path.join(__dirname, 'public'))
    .filter((f) => f.startsWith('detail-') && f.endsWith('.html'))
    .map((f) => `/${f}`);
  const urls = [...staticPages, ...detailPages]
    .map((p) => `<url><loc>${baseUrl}${p}</loc></url>`)
    .join('');

  res.type('application/xml').send(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`
  );
});

// Public store config
app.get('/api/store-info', (_req, res) => {
  const settings = getSettings();
  res.json({
    store_name: settings.store_name || 'SHIN BÁN FILM',
    shipping_fee: Number(settings.shipping_fee || 25000),
    free_ship_min: Number(settings.free_ship_min || 500000),
    bank_id: settings.bank_id || '',
    bank_account_no: settings.bank_account_no || '',
    bank_account_name: settings.bank_account_name || '',
    has_bank_qr: Boolean(settings.bank_id && settings.bank_account_no),
  });
});

// Public products (returns fields for both storefront UI & favorites.js)
app.get('/api/products', (req, res) => {
  const { brand, iso, q } = req.query;
  let sql = 'SELECT * FROM products WHERE is_active = 1';
  const params = [];

  if (brand && brand !== 'all') {
    sql += ' AND brand = ?';
    params.push(String(brand).toLowerCase());
  }
  if (iso && iso !== 'all') {
    sql += ' AND iso = ?';
    params.push(Number(iso));
  }
  if (q && String(q).trim()) {
    sql += ' AND (LOWER(name) LIKE ? OR LOWER(description) LIKE ?)';
    const term = `%${String(q).trim().toLowerCase()}%`;
    params.push(term, term);
  }

  sql += ' ORDER BY sort_order ASC, created_at ASC';
  const rows = db.prepare(sql).all(...params);
  const products = rows.map((p) => ({
    ...p,
    slug: p.id,
    product_name: p.name,
    price_vnd: p.price,
    frames_count: p.exposures,
    stock_qty: p.is_active && p.stock > 0 ? p.stock : 0,
  }));
  res.json({ ok: true, products });
});

app.get('/api/products/:id', (req, res) => {
  const product = db.prepare('SELECT * FROM products WHERE id = ? AND is_active = 1').get(req.params.id);
  if (!product) {
    return res.status(404).json({ ok: false, error: 'Không tìm thấy sản phẩm.' });
  }
  res.json({ ok: true, product });
});

// Create order (supports both checkout.html payload & generic API payload)
app.post('/api/orders', async (req, res) => {
  try {
    const body = req.body || {};
    const isLegacyShape = body.customerName !== undefined || body.payMethod !== undefined;

    const cleanName = String(body.customer_name || body.customerName || '').trim();
    const cleanPhone = normalizePhone(body.customer_phone || body.phone || '');
    const cleanEmail = String(body.customer_email || body.email || '').trim();

    const city = String(body.city || '').trim();
    const district = String(body.district || '').trim();
    const ward = String(body.ward || '').trim();
    const rawAddr = String(body.shipping_address || body.address || '').trim();
    const cleanAddress = [rawAddr, ward, district, city].filter(Boolean).join(', ');

    const cleanNote = String(body.note || '').trim();
    const rawPay = String(body.payment_method || body.payMethod || 'cod').toLowerCase();
    const paymentMethod = rawPay === 'qr' || rawPay === 'vietqr' ? 'vietqr' : rawPay === 'cod' ? 'cod' : '';
    const requestedCode = String(body.orderCode || body.order_code || '').replace(/^#/, '').trim().toUpperCase();

    const items = Array.isArray(body.items) ? body.items : [];

    if (!cleanName) {
      return res.status(400).json({ ok: false, error: 'Vui lòng nhập họ và tên người nhận.' });
    }
    if (!cleanPhone || !/^\+?\d{9,13}$/.test(cleanPhone)) {
      return res.status(400).json({ ok: false, error: 'Số điện thoại chưa hợp lệ (9–13 chữ số).' });
    }
    if (!cleanAddress || cleanAddress.length < 5) {
      return res.status(400).json({ ok: false, error: 'Vui lòng nhập địa chỉ giao hàng đầy đủ.' });
    }
    if (!paymentMethod) {
      return res.status(400).json({ ok: false, error: 'Phương thức thanh toán không hợp lệ.' });
    }
    if (items.length === 0) {
      return res.status(400).json({ ok: false, error: 'Giỏ hàng đang trống.' });
    }

    // Aggregate quantities per product_id
    const qtyByProduct = new Map();
    for (const rawItem of items) {
      const pid = String(rawItem?.product_id || rawItem?.id || '').trim();
      const qty = Math.floor(Number(rawItem?.quantity ?? rawItem?.qty ?? 0));
      if (!pid || qty <= 0 || qty > 99) {
        return res.status(400).json({ ok: false, error: 'Số lượng sản phẩm không hợp lệ.' });
      }
      qtyByProduct.set(pid, (qtyByProduct.get(pid) || 0) + qty);
    }

    const settings = getSettings();
    const baseShippingFee = Number(settings.shipping_fee || 15000);
    const freeShipMin = Number(settings.free_ship_min || 500000);
    const now = new Date().toISOString();
    const orderCode = requestedCode && /^[A-Z0-9-]{4,24}$/.test(requestedCode)
      ? requestedCode
      : generateOrderCode();
    const userId = req.session?.userId || null;

    let createdOrder;
    const orderItems = [];

    db.exec('BEGIN');
    try {
      let subtotal = 0;
      const getProd = db.prepare('SELECT * FROM products WHERE id = ? AND is_active = 1');
      const decStock = db.prepare('UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?');

      for (const [productId, quantity] of qtyByProduct.entries()) {
        const product = getProd.get(productId);
        if (!product) {
          throw new Error(`Sản phẩm "${productId}" không còn kinh doanh.`);
        }
        if (product.stock < quantity) {
          throw new Error(
            product.stock <= 0
              ? `"${product.name}" hiện đã hết hàng.`
              : `"${product.name}" chỉ còn ${product.stock} cuộn trong kho.`
          );
        }

        const updated = decStock.run(quantity, productId, quantity);
        if (updated.changes === 0) {
          throw new Error(`Không đủ tồn kho cho "${product.name}".`);
        }

        const lineTotal = product.price * quantity;
        subtotal += lineTotal;
        orderItems.push({
          product_id: product.id,
          product_name: product.name,
          unit_price: product.price,
          quantity,
          line_total: lineTotal,
        });
      }

      // checkout.html uses flat 15.000đ shipping fee matching UI summary
      const shippingFee = isLegacyShape ? baseShippingFee : (subtotal >= freeShipMin ? 0 : baseShippingFee);
      const total = subtotal + shippingFee;

      const finalOrderCode = db.prepare('SELECT id FROM orders WHERE order_code = ?').get(orderCode)
        ? generateOrderCode()
        : orderCode;

      const insertOrder = db.prepare(`
        INSERT INTO orders (
          order_code, user_id, customer_name, customer_phone, customer_email,
          shipping_address, note, payment_method, payment_status, order_status,
          subtotal, shipping_fee, total, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'unpaid', 'pending', ?, ?, ?, ?, ?)
      `);

      const info = insertOrder.run(
        finalOrderCode,
        userId,
        cleanName,
        cleanPhone,
        cleanEmail,
        cleanAddress,
        cleanNote,
        paymentMethod,
        subtotal,
        shippingFee,
        total,
        now,
        now
      );

      const orderId = Number(info.lastInsertRowid);
      const insertItem = db.prepare(`
        INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity, line_total)
        VALUES (?, ?, ?, ?, ?, ?)
      `);

      for (const item of orderItems) {
        insertItem.run(orderId, item.product_id, item.product_name, item.unit_price, item.quantity, item.line_total);
      }

      db.exec('COMMIT');
      createdOrder = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
    } catch (txErr) {
      db.exec('ROLLBACK');
      return res.status(409).json({ ok: false, error: txErr.message || 'Không thể tạo đơn hàng.' });
    }

    const vietqrUrl =
      paymentMethod === 'vietqr'
        ? buildVietQrUrl(settings, createdOrder.total, createdOrder.order_code)
        : '';

    res.status(201).json({
      ok: true,
      order: {
        ...createdOrder,
        subtotal_vnd: createdOrder.subtotal,
        total_vnd: createdOrder.total,
      },
      items: orderItems,
      vietqr_url: vietqrUrl,
      bank_info: paymentMethod === 'vietqr' ? {
        bank_id: normalizeVietQrBankId(settings.bank_id),
        bank_account_no: settings.bank_account_no,
        bank_account_name: settings.bank_account_name,
      } : null,
    });

    // Dispatch Gmail & Telegram alerts asynchronously so checkout never hangs waiting on SMTP
    sendOrderNotifications(createdOrder, orderItems, settings.notify_email)
      .then((mailResult) => {
        try {
          db.prepare('UPDATE orders SET email_sent = ?, email_error = ? WHERE id = ?').run(
            mailResult.sent ? 1 : 0,
            mailResult.error || '',
            createdOrder.id
          );
        } catch {}
      })
      .catch(() => {});
  } catch (err) {
    console.error('[ORDER ERROR]', err);
    res.status(500).json({ ok: false, error: 'Có lỗi xảy ra khi đặt hàng. Vui lòng thử lại.' });
  }
});

// Public order lookup
app.get('/api/orders/lookup', (req, res) => {
  const code = String(req.query.code || '').trim().toUpperCase();
  const phone = normalizePhone(req.query.phone || '');

  if (!code || !phone) {
    return res.status(400).json({ error: 'Vui lòng nhập đầy đủ mã đơn hàng và số điện thoại.' });
  }

  const order = db.prepare('SELECT * FROM orders WHERE UPPER(order_code) = ?').get(code);
  if (!order || normalizePhone(order.customer_phone) !== phone) {
    return res.status(404).json({ error: 'Không tìm thấy đơn hàng khớp với mã đơn và số điện thoại.' });
  }

  const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id);
  const settings = getSettings();
  const vietqrUrl =
    order.payment_method === 'vietqr' && order.payment_status !== 'paid' && order.order_status !== 'cancelled'
      ? buildVietQrUrl(settings, order.total, order.order_code)
      : '';

  res.json({
    order: {
      order_code: order.order_code,
      customer_name: order.customer_name,
      shipping_address: order.shipping_address,
      payment_method: order.payment_method,
      payment_status: order.payment_status,
      order_status: order.order_status,
      subtotal: order.subtotal,
      shipping_fee: order.shipping_fee,
      total: order.total,
      note: order.note,
      created_at: order.created_at,
    },
    items,
    vietqr_url: vietqrUrl,
  });
});

// Public payment status polling for qr.html
app.get('/api/orders/payment-status', (req, res) => {
  const code = String(req.query.code || '').replace(/^#/, '').trim().toUpperCase();
  if (!code) {
    return res.status(400).json({ ok: false, error: 'Thiếu mã đơn hàng.' });
  }
  const order = db.prepare('SELECT order_code, payment_status, order_status, total FROM orders WHERE UPPER(order_code) = ?').get(code);
  if (!order) {
    return res.status(404).json({ ok: false, error: 'Không tìm thấy đơn hàng.' });
  }
  res.json({
    ok: true,
    order_code: order.order_code,
    payment_status: order.payment_status,
    order_status: order.order_status,
    paid: order.payment_status === 'paid',
    total: order.total,
  });
});

// Real bank transfer webhook (SePay compatible)
app.post('/api/webhooks/sepay', (req, res) => {
  const expectedKey = String(process.env.SEPAY_API_KEY || '').trim();
  if (expectedKey) {
    const authHeader = String(req.headers.authorization || '');
    if (authHeader !== `Apikey ${expectedKey}` && authHeader !== `Bearer ${expectedKey}`) {
      return res.status(401).json({ success: false, error: 'Unauthorized webhook' });
    }
  }

  const body = req.body || {};
  if (body.transferType && body.transferType !== 'in') {
    return res.json({ success: true, ignored: true });
  }

  const content = String(body.content || body.description || '').toUpperCase();
  const amountIn = Number(body.transferAmount || body.amount || 0);
  const match = content.match(/SHIN[-\s]?([A-Z0-9-]+)/);
  if (!match) {
    return res.json({ success: true, matched: false });
  }

  const normalizedCandidates = [
    `SHIN-${match[1]}`,
    `SHIN${match[1]}`,
  ];

  let order = null;
  for (const candidate of normalizedCandidates) {
    order = db.prepare('SELECT * FROM orders WHERE UPPER(order_code) = ?').get(candidate);
    if (order) break;
  }

  if (!order) {
    return res.json({ success: true, matched: false });
  }

  if (amountIn >= order.total && order.order_status !== 'cancelled') {
    const now = new Date().toISOString();
    const nextOrderStatus = order.order_status === 'pending' ? 'confirmed' : order.order_status;
    db.prepare('UPDATE orders SET payment_status = ?, order_status = ?, updated_at = ? WHERE id = ?').run(
      'paid',
      nextOrderStatus,
      now,
      order.id
    );
    return res.json({ success: true, matched: true, paid: true, order_code: order.order_code });
  }

  res.json({ success: true, matched: true, paid: false });
});

// Customer auth
app.get('/api/auth/me', (req, res) => {
  if (!req.session) {
    return res.json({ user: null });
  }
  if (req.session.role === 'admin') {
    return res.json({
      user: {
        role: 'admin',
        name: req.session.name,
        username: req.session.username,
      },
    });
  }
  const user = db.prepare('SELECT id, name, email, phone, city, district, ward, address, avatar_url, role, created_at FROM users WHERE id = ?').get(req.session.userId);
  res.json({ user: user || null });
});

app.post('/api/auth/register', (req, res) => {
  const { name, email, phone = '', city = '', district = '', ward = '', address = '', password, pass } = req.body || {};
  const cleanName = String(name || '').trim();
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanPhone = normalizePhone(phone);
  const rawPass = String(password || pass || '');

  if (!cleanName || cleanName.length < 2) {
    return res.status(400).json({ ok: false, error: 'Vui lòng nhập họ tên.' });
  }
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return res.status(400).json({ ok: false, error: 'Email không hợp lệ.' });
  }
  if (!rawPass || rawPass.length < 6) {
    return res.status(400).json({ ok: false, error: 'Mật khẩu cần tối thiểu 6 ký tự.' });
  }

  const passwordHash = hashPassword(rawPass);
  const now = new Date().toISOString();
  const existing = db.prepare('SELECT id FROM users WHERE LOWER(email) = ? OR (phone <> \'\' AND phone = ?)').get(cleanEmail, cleanPhone);

  if (existing) {
    return res.status(409).json({
      ok: false,
      error: 'Email hoặc số điện thoại này đã được đăng ký. Vui lòng đăng nhập hoặc dùng Quên mật khẩu.',
    });
  }

  const info = db.prepare(`
    INSERT INTO users (name, email, phone, city, district, ward, address, password_hash, role, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'customer', ?)
  `).run(cleanName, cleanEmail, cleanPhone, String(city).trim(), String(district).trim(), String(ward).trim(), String(address).trim(), passwordHash, now);
  const userId = Number(info.lastInsertRowid);

  const user = db.prepare('SELECT id, name, email, phone, city, district, ward, address, avatar_url, role FROM users WHERE id = ?').get(userId);
  setSessionCookie(res, { userId: user.id, role: 'customer', name: user.name, email: user.email });
  res.status(200).json({ ok: true, user });
});

app.post('/api/auth/login', (req, res) => {
  const { email, identifier, password, pass } = req.body || {};
  const idVal = String(identifier || email || '').trim();
  const rawPass = String(password !== undefined ? password : (pass ?? ''));

  if (!idVal || !rawPass) {
    return res.status(400).json({ ok: false, error: 'Vui lòng nhập đầy đủ Email/SĐT và mật khẩu.' });
  }

  const cleanPhone = normalizePhone(idVal);
  const user = db.prepare("SELECT * FROM users WHERE LOWER(email) = LOWER(?) OR (phone <> '' AND phone = ?)").get(idVal, cleanPhone);
  if (!user || !verifyPassword(rawPass, user.password_hash)) {
    return res.status(401).json({ ok: false, error: 'Email, số điện thoại hoặc mật khẩu không đúng.' });
  }

  setSessionCookie(res, { userId: user.id, role: user.role, name: user.name, email: user.email });
  res.json({
    ok: true,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      city: user.city,
      district: user.district,
      ward: user.ward,
      address: user.address,
      avatar_url: user.avatar_url || '',
      role: user.role,
    },
  });
});

app.post('/api/auth/reset-password', (req, res) => {
  const { identifier, newPass } = req.body || {};
  const idVal = String(identifier || '').trim();
  if (!idVal || !newPass || String(newPass).length < 6) {
    return res.status(400).json({ ok: false, error: 'Thiếu thông tin hoặc mật khẩu mới dưới 6 ký tự.' });
  }
  const user = db.prepare('SELECT * FROM users WHERE LOWER(email) = LOWER(?) OR phone = ?').get(idVal, normalizePhone(idVal));
  if (!user) {
    return res.status(404).json({ ok: false, error: 'Không tìm thấy tài khoản.' });
  }
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hashPassword(newPass), user.id);
  const updated = db.prepare('SELECT id, name, email, phone, city, district, ward, address FROM users WHERE id = ?').get(user.id);
  res.json({ ok: true, user: updated });
});

app.put('/api/profile', (req, res) => {
  const { name, phone = '', email = '', oldEmail = '', oldPhone = '', city = '', district = '', ward = '', address = '' } = req.body || {};
  const cleanName = String(name || '').trim();
  const cleanPhone = normalizePhone(phone);
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanName || !cleanEmail) {
    return res.status(400).json({ ok: false, error: 'Họ tên và email không được để trống.' });
  }

  const existing = db.prepare(`
    SELECT id FROM users
    WHERE LOWER(email) = LOWER(?) OR (phone <> '' AND phone = ?)
       OR LOWER(email) = LOWER(?) OR (phone <> '' AND phone = ?)
  `).get(oldEmail || cleanEmail, normalizePhone(oldPhone || cleanPhone), cleanEmail, cleanPhone);

  let userId;
  if (existing) {
    db.prepare(`
      UPDATE users SET name = ?, phone = ?, email = ?, city = ?, district = ?, ward = ?, address = ? WHERE id = ?
    `).run(cleanName, cleanPhone, cleanEmail, String(city).trim(), String(district).trim(), String(ward).trim(), String(address).trim(), existing.id);
    userId = existing.id;
  } else {
    const info = db.prepare(`
      INSERT INTO users (name, email, phone, city, district, ward, address, password_hash, role, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'customer', ?)
    `).run(cleanName, cleanEmail, cleanPhone, String(city).trim(), String(district).trim(), String(ward).trim(), String(address).trim(), hashPassword('123456'), new Date().toISOString());
    userId = Number(info.lastInsertRowid);
  }

  const user = db.prepare('SELECT id, name, email, phone, city, district, ward, address, avatar_url FROM users WHERE id = ?').get(userId);
  res.json({ ok: true, user });
});

app.post('/api/profile/avatar', express.json({ limit: '12mb' }), (req, res) => {
  try {
    const body = req.body || {};
    const origName = String(body.fileName || 'avatar.jpg').trim().slice(0, 140);
    const mimeRaw = String(body.mimeType || 'image/jpeg').split(';')[0].trim().toLowerCase();
    let base64Str = String(body.dataBase64 || '').trim();
    const commaIdx = base64Str.indexOf(',');
    if (commaIdx !== -1 && base64Str.slice(0, commaIdx).includes(';base64')) {
      base64Str = base64Str.slice(commaIdx + 1);
    }
    if (!base64Str) {
      return res.status(400).json({ ok: false, error: 'Chưa có dữ liệu ảnh đại diện.' });
    }
    const buf = Buffer.from(base64Str, 'base64');
    if (!buf.length) {
      return res.status(400).json({ ok: false, error: 'Không đọc được tệp ảnh.' });
    }
    if (buf.length > 8 * 1024 * 1024) {
      return res.status(400).json({ ok: false, error: 'Ảnh đại diện tối đa 8 MB.' });
    }
    let ext = path.extname(origName).toLowerCase().replace(/[^a-z0-9.]/g, '');
    if (!IMAGE_EXT_SET.has(ext) && MIME_TO_EXT[mimeRaw] && IMAGE_EXT_SET.has(MIME_TO_EXT[mimeRaw])) {
      ext = MIME_TO_EXT[mimeRaw];
    }
    if (!IMAGE_EXT_SET.has(ext)) {
      return res.status(400).json({ ok: false, error: 'Chỉ hỗ trợ ảnh JPG, PNG, WEBP hoặc GIF.' });
    }

    const emailVal = String(body.email || '').trim().toLowerCase();
    const phoneVal = normalizePhone(body.phone || '');
    let userRow = null;
    if (req.session && req.session.userId) {
      userRow = db.prepare('SELECT id FROM users WHERE id = ?').get(req.session.userId);
    }
    if (!userRow && (emailVal || phoneVal)) {
      userRow = db.prepare("SELECT id FROM users WHERE (email <> '' AND LOWER(email) = ?) OR (phone <> '' AND phone = ?)").get(emailVal, phoneVal);
    }
    if (!userRow) {
      return res.status(401).json({ ok: false, error: 'Vui lòng đăng nhập để đổi ảnh đại diện.' });
    }

    const storedName = `avatar-${userRow.id}-${Date.now()}-${crypto.randomBytes(3).toString('hex')}${ext}`;
    fs.writeFileSync(path.join(avatarUploadsDir, storedName), buf);
    const avatarUrl = `/api/avatar-uploads/${storedName}`;
    db.prepare('UPDATE users SET avatar_url = ? WHERE id = ?').run(avatarUrl, userRow.id);
    res.status(201).json({ ok: true, avatar_url: avatarUrl });
  } catch (err) {
    console.error('[AVATAR UPLOAD]', err);
    res.status(500).json({ ok: false, error: 'Không thể tải ảnh đại diện lên.' });
  }
});

app.delete('/api/profile/avatar', (req, res) => {
  const body = req.body || {};
  const emailVal = String(body.email || '').trim().toLowerCase();
  const phoneVal = normalizePhone(body.phone || '');
  let userRow = null;
  if (req.session && req.session.userId) {
    userRow = db.prepare('SELECT id FROM users WHERE id = ?').get(req.session.userId);
  }
  if (!userRow && (emailVal || phoneVal)) {
    userRow = db.prepare("SELECT id FROM users WHERE (email <> '' AND LOWER(email) = ?) OR (phone <> '' AND phone = ?)").get(emailVal, phoneVal);
  }
  if (!userRow) {
    return res.status(401).json({ ok: false, error: 'Vui lòng đăng nhập.' });
  }
  db.prepare("UPDATE users SET avatar_url = '' WHERE id = ?").run(userRow.id);
  res.json({ ok: true, avatar_url: '' });
});

app.get('/api/avatar-uploads/:filename', (req, res) => {
  const filename = String(req.params.filename || '').trim();
  if (!/^[A-Za-z0-9._-]+$/.test(filename)) {
    return res.status(400).send('Invalid filename');
  }
  const fullPath = path.join(avatarUploadsDir, filename);
  if (!fs.existsSync(fullPath) || !fs.statSync(fullPath).isFile()) {
    return res.status(404).send('Not found');
  }
  const ext = path.extname(filename).toLowerCase();
  const mime = EXT_TO_MIME[ext] || 'image/jpeg';
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Type', mime);
  res.sendFile(fullPath);
});

app.post('/api/auth/logout', (_req, res) => {
  clearSessionCookie(res);
  res.json({ ok: true });
});

app.get('/api/my-orders', requireAuth, (req, res) => {
  if (!req.session.userId) {
    return res.json({ orders: [] });
  }
  const orders = db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC').all(req.session.userId);
  const getItems = db.prepare(`
    SELECT oi.*, COALESCE(p.sku, oi.product_id) AS sku, COALESCE(p.image_url, '/images/kodak_gold_200.jpg') AS image_url
    FROM order_items oi
    LEFT JOIN products p ON p.id = oi.product_id
    WHERE oi.order_id = ?
  `);
  const enriched = orders.map((o) => ({
    ...o,
    items: getItems.all(o.id),
  }));
  res.json({ orders: enriched });
});

// Newsletter
app.post('/api/newsletter', (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Vui lòng nhập email hợp lệ.' });
  }
  db.prepare('INSERT OR IGNORE INTO newsletter_subscribers (email, created_at) VALUES (?, ?)').run(
    email,
    new Date().toISOString()
  );
  res.json({ ok: true, message: 'Cảm ơn bạn đã đăng ký nhận tin từ Shin Bán Film!' });
});

// Customer & Admin 2-way consultation chat
const BLOCKED_UPLOAD_EXTS = new Set([
  '.html', '.htm', '.xhtml', '.svg', '.js', '.mjs', '.cjs', '.ts',
  '.exe', '.bat', '.cmd', '.com', '.msi', '.ps1', '.vbs', '.sh', '.php', '.py', '.rb',
]);

const MIME_TO_EXT = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'audio/webm': '.webm',
  'audio/ogg': '.ogg',
  'audio/mpeg': '.mp3',
  'audio/mp3': '.mp3',
  'audio/mp4': '.m4a',
  'audio/x-m4a': '.m4a',
  'audio/wav': '.wav',
  'audio/wave': '.wav',
  'application/pdf': '.pdf',
  'text/plain': '.txt',
};

const EXT_TO_MIME = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.webm': 'audio/webm',
  '.ogg': 'audio/ogg',
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.wav': 'audio/wav',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain',
};

function formatChatMessageRow(m) {
  return {
    id: m.id,
    sender: m.sender,
    is_auto: Boolean(m.is_auto),
    text: m.text,
    rolls: JSON.parse(m.rolls_json || '[]'),
    msg_type: m.msg_type || 'text',
    media_url: m.media_url || '',
    media_name: m.media_name || '',
    media_mime: m.media_mime || '',
    media_size: Number(m.media_size || 0),
    created_at: m.created_at,
  };
}

function buildChatPreviewText(msgType, text, mediaName) {
  const cleanText = String(text || '').trim();
  if (msgType === 'sticker') return `[Nhãn dán: ${mediaName || 'Cu Shin'}]`;
  if (msgType === 'image') return cleanText ? `[Hình ảnh] ${cleanText}` : '[Hình ảnh]';
  if (msgType === 'audio') return cleanText ? `[Ghi âm] ${cleanText}` : '[Tin nhắn thoại]';
  if (msgType === 'file') return `[Tệp: ${mediaName || 'Tài liệu'}]${cleanText ? ` ${cleanText}` : ''}`;
  return cleanText;
}

function normalizeChatMediaPayload(body) {
  const rawType = String(body?.msgType || 'text').trim();
  const msgType = ['text', 'image', 'file', 'audio', 'sticker'].includes(rawType) ? rawType : 'text';
  const rawUrl = String(body?.mediaUrl || '').trim();
  const safeUrl = (rawUrl.startsWith('/api/chat/uploads/') || rawUrl.startsWith('/images/stickers/')) ? rawUrl : '';
  const mediaName = String(body?.mediaName || '').trim().slice(0, 140);
  const mediaMime = String(body?.mediaMime || '').trim().slice(0, 100);
  const mediaSize = Math.max(0, Number(body?.mediaSize || 0));
  return { msgType, mediaUrl: safeUrl, mediaName, mediaMime, mediaSize };
}

app.post('/api/chat/upload', express.json({ limit: '16mb' }), (req, res) => {
  try {
    const body = req.body || {};
    const origName = String(body.fileName || 'tep-dinh-kem').trim().slice(0, 140);
    const mimeRaw = String(body.mimeType || 'application/octet-stream').split(';')[0].trim().toLowerCase();
    let base64Str = String(body.dataBase64 || '').trim();
    const commaIdx = base64Str.indexOf(',');
    if (commaIdx !== -1 && base64Str.slice(0, commaIdx).includes(';base64')) {
      base64Str = base64Str.slice(commaIdx + 1);
    }
    if (!base64Str) {
      return res.status(400).json({ ok: false, error: 'Tệp tải lên bị trống.' });
    }

    const buf = Buffer.from(base64Str, 'base64');
    if (!buf.length) {
      return res.status(400).json({ ok: false, error: 'Không đọc được nội dung tệp.' });
    }
    if (buf.length > 10 * 1024 * 1024) {
      return res.status(400).json({ ok: false, error: 'Tệp quá lớn (tối đa 10 MB).' });
    }

    let ext = path.extname(origName).toLowerCase().replace(/[^a-z0-9.]/g, '');
    if (!ext && MIME_TO_EXT[mimeRaw]) ext = MIME_TO_EXT[mimeRaw];
    if (!ext) ext = '.bin';
    if (BLOCKED_UPLOAD_EXTS.has(ext)) {
      return res.status(400).json({ ok: false, error: 'Định dạng tệp này không được hỗ trợ để bảo mật.' });
    }

    let mediaType = 'file';
    if (mimeRaw.startsWith('image/') || ['.jpg', '.jpeg', '.png', '.webp', '.gif'].includes(ext)) {
      mediaType = 'image';
    } else if (mimeRaw.startsWith('audio/') || ['.webm', '.ogg', '.mp3', '.m4a', '.wav'].includes(ext)) {
      mediaType = 'audio';
    }

    const storedName = `chat-${Date.now()}-${crypto.randomBytes(4).toString('hex')}${ext}`;
    fs.writeFileSync(path.join(chatUploadsDir, storedName), buf);

    res.status(201).json({
      ok: true,
      url: `/api/chat/uploads/${storedName}`,
      mediaType,
      mediaName: origName || storedName,
      mediaMime: mimeRaw,
      mediaSize: buf.length,
    });
  } catch (err) {
    console.error('[CHAT UPLOAD]', err);
    res.status(500).json({ ok: false, error: 'Không thể tải tệp lên lúc này.' });
  }
});

app.get('/api/chat/uploads/:filename', (req, res) => {
  const filename = String(req.params.filename || '').trim();
  if (!/^[A-Za-z0-9._-]+$/.test(filename)) {
    return res.status(400).send('Invalid filename');
  }
  const fullPath = path.join(chatUploadsDir, filename);
  if (!fs.existsSync(fullPath) || !fs.statSync(fullPath).isFile()) {
    return res.status(404).send('Not found');
  }
  const ext = path.extname(filename).toLowerCase();
  const mime = EXT_TO_MIME[ext] || 'application/octet-stream';
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Type', mime);
  const isInlineSafe = mime.startsWith('image/') || mime.startsWith('audio/') || mime === 'application/pdf';
  res.setHeader('Content-Disposition', `${isInlineSafe ? 'inline' : 'attachment'}; filename="${filename}"`);
  res.sendFile(fullPath);
});

app.get('/api/chat/messages', (req, res) => {
  const threadId = String(req.query.threadId || '').trim();
  if (!threadId || !/^[A-Za-z0-9_-]{4,64}$/.test(threadId)) {
    return res.json({ ok: true, thread: null, messages: [] });
  }
  const thread = db.prepare('SELECT * FROM chat_threads WHERE thread_id = ?').get(threadId);
  if (!thread) {
    return res.json({ ok: true, thread: null, messages: [] });
  }
  const rows = db.prepare('SELECT * FROM chat_messages WHERE thread_id = ? ORDER BY id ASC').all(threadId);
  res.json({
    ok: true,
    thread,
    messages: rows.map(formatChatMessageRow),
  });
});

app.post('/api/chat/messages', async (req, res) => {
  try {
    const body = req.body || {};
    const threadId = String(body.threadId || '').trim();
    const text = String(body.text || '').trim();
    const customerName = String(body.customerName || 'Khách hàng').trim().slice(0, 80);
    const customerContact = String(body.customerContact || '').trim().slice(0, 120);
    const autoReply = body.autoReply && typeof body.autoReply === 'object' ? body.autoReply : null;
    const media = normalizeChatMediaPayload(body);

    if (!threadId || !/^[A-Za-z0-9_-]{4,64}$/.test(threadId)) {
      return res.status(400).json({ ok: false, error: 'Mã phiên trò chuyện không hợp lệ.' });
    }
    if (!text && !media.mediaUrl) {
      return res.status(400).json({ ok: false, error: 'Vui lòng nhập tin nhắn hoặc chọn tệp đính kèm.' });
    }

    const previewText = buildChatPreviewText(media.msgType, text, media.mediaName);
    const now = new Date().toISOString();
    const existingThread = db.prepare('SELECT * FROM chat_threads WHERE thread_id = ?').get(threadId);
    const isNewThread = !existingThread;

    if (!existingThread) {
      db.prepare(`
        INSERT INTO chat_threads (thread_id, customer_name, customer_contact, unread_admin, last_message, created_at, updated_at)
        VALUES (?, ?, ?, 1, ?, ?, ?)
      `).run(threadId, customerName || 'Khách hàng', customerContact, previewText.slice(0, 140), now, now);
    } else {
      db.prepare(`
        UPDATE chat_threads
        SET customer_name = CASE WHEN ? <> 'Khách hàng' THEN ? ELSE customer_name END,
            customer_contact = CASE WHEN ? <> '' THEN ? ELSE customer_contact END,
            unread_admin = unread_admin + 1,
            last_message = ?,
            updated_at = ?
        WHERE thread_id = ?
      `).run(customerName, customerName, customerContact, customerContact, previewText.slice(0, 140), now, threadId);
    }

    db.prepare(`
      INSERT INTO chat_messages (thread_id, sender, is_auto, text, rolls_json, msg_type, media_url, media_name, media_mime, media_size, created_at)
      VALUES (?, 'user', 0, ?, '[]', ?, ?, ?, ?, ?, ?)
    `).run(threadId, text, media.msgType, media.mediaUrl, media.mediaName, media.mediaMime, media.mediaSize, now);

    if (autoReply && autoReply.text) {
      const replyRolls = Array.isArray(autoReply.rolls) ? autoReply.rolls : [];
      db.prepare(`
        INSERT INTO chat_messages (thread_id, sender, is_auto, text, rolls_json, created_at)
        VALUES (?, 'shin', 1, ?, ?, ?)
      `).run(threadId, String(autoReply.text), JSON.stringify(replyRolls), new Date(Date.now() + 10).toISOString());
    }

    const updatedThread = db.prepare('SELECT * FROM chat_threads WHERE thread_id = ?').get(threadId);
    const rows = db.prepare('SELECT * FROM chat_messages WHERE thread_id = ? ORDER BY id ASC').all(threadId);

    // Send Gmail & Telegram alert on real customer messages (skip spam for instant FAQ clicks unless first message)
    if (!autoReply || isNewThread) {
      const settings = getSettings();
      sendChatNotification(updatedThread, previewText, settings.notify_email).catch(() => {});
    }

    res.status(201).json({
      ok: true,
      thread: updatedThread,
      messages: rows.map(formatChatMessageRow),
    });
  } catch (err) {
    console.error('[CHAT POST]', err);
    res.status(500).json({ ok: false, error: 'Không thể gửi tin nhắn lúc này.' });
  }
});

// Admin auth
app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body || {};
  const expectedUser = process.env.ADMIN_USERNAME || 'admin';
  const expectedPass = process.env.ADMIN_PASSWORD || 'shinbanfilm2026';

  if (String(username || '').trim() !== expectedUser || String(password || '') !== expectedPass) {
    return res.status(401).json({ error: 'Sai tài khoản hoặc mật khẩu quản trị.' });
  }

  setSessionCookie(res, { role: 'admin', username: expectedUser, name: 'Admin Shin Bán Film' });
  res.json({ ok: true, user: { role: 'admin', username: expectedUser, name: 'Admin Shin Bán Film' } });
});

// Admin overview
app.get('/api/admin/overview', requireAdmin, (_req, res) => {
  const settings = getSettings();
  const orderStats = db.prepare(`
    SELECT
      SUM(CASE WHEN order_status NOT IN ('draft') THEN 1 ELSE 0 END) AS total_orders,
      SUM(CASE WHEN order_status = 'pending' THEN 1 ELSE 0 END) AS pending_orders,
      SUM(CASE WHEN order_status NOT IN ('cancelled', 'returned', 'draft') THEN total ELSE 0 END) AS total_revenue
    FROM orders
  `).get();
  const productCount = db.prepare('SELECT COUNT(*) AS count FROM products WHERE is_active = 1').get().count;
  const lowStockCount = db.prepare('SELECT COUNT(*) AS count FROM products WHERE is_active = 1 AND stock <= 5').get().count;
  const subscriberCount = db.prepare('SELECT COUNT(*) AS count FROM newsletter_subscribers').get().count;
  const unreadChats = db.prepare('SELECT COUNT(*) AS count FROM chat_threads WHERE unread_admin > 0').get().count;

  res.json({
    total_orders: orderStats.total_orders || 0,
    pending_orders: orderStats.pending_orders || 0,
    total_revenue: orderStats.total_revenue || 0,
    active_products: productCount || 0,
    low_stock_products: lowStockCount || 0,
    subscribers: subscriberCount || 0,
    unread_chats: unreadChats || 0,
    mailer_configured: isMailerConfigured(),
    notify_email: settings.notify_email || process.env.NOTIFY_EMAIL || 'tam090305@gmail.com',
  });
});

// Admin 2-way chat management
app.get('/api/admin/chats', requireAdmin, (_req, res) => {
  const threads = db.prepare(`
    SELECT * FROM chat_threads
    ORDER BY (CASE WHEN unread_admin > 0 THEN 0 ELSE 1 END) ASC, updated_at DESC
  `).all();
  const totalUnread = threads.reduce((s, t) => s + (t.unread_admin || 0), 0);
  res.json({ ok: true, threads, total_unread: totalUnread });
});

app.get('/api/admin/chats/:threadId', requireAdmin, (req, res) => {
  const threadId = String(req.params.threadId || '').trim();
  const thread = db.prepare('SELECT * FROM chat_threads WHERE thread_id = ?').get(threadId);
  if (!thread) {
    return res.status(404).json({ ok: false, error: 'Không tìm thấy cuộc trò chuyện.' });
  }
  db.prepare('UPDATE chat_threads SET unread_admin = 0 WHERE thread_id = ?').run(threadId);
  const rows = db.prepare('SELECT * FROM chat_messages WHERE thread_id = ? ORDER BY id ASC').all(threadId);
  res.json({
    ok: true,
    thread: { ...thread, unread_admin: 0 },
    messages: rows.map(formatChatMessageRow),
  });
});

app.post('/api/admin/chats/:threadId/reply', requireAdmin, (req, res) => {
  const threadId = String(req.params.threadId || '').trim();
  const text = String(req.body?.text || '').trim();
  const rolls = Array.isArray(req.body?.rolls) ? req.body.rolls : [];
  const media = normalizeChatMediaPayload(req.body);

  const thread = db.prepare('SELECT * FROM chat_threads WHERE thread_id = ?').get(threadId);
  if (!thread) {
    return res.status(404).json({ ok: false, error: 'Không tìm thấy cuộc trò chuyện.' });
  }
  if (!text && !media.mediaUrl) {
    return res.status(400).json({ ok: false, error: 'Vui lòng nhập tin nhắn hoặc đính kèm tệp.' });
  }

  const previewText = buildChatPreviewText(media.msgType, text, media.mediaName);
  const now = new Date().toISOString();
  const info = db.prepare(`
    INSERT INTO chat_messages (thread_id, sender, is_auto, text, rolls_json, msg_type, media_url, media_name, media_mime, media_size, created_at)
    VALUES (?, 'shin', 0, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(threadId, text, JSON.stringify(rolls), media.msgType, media.mediaUrl, media.mediaName, media.mediaMime, media.mediaSize, now);

  db.prepare(`
    UPDATE chat_threads SET unread_admin = 0, last_message = ?, updated_at = ? WHERE thread_id = ?
  `).run(`Shin: ${previewText.slice(0, 120)}`, now, threadId);

  const created = db.prepare('SELECT * FROM chat_messages WHERE id = ?').get(Number(info.lastInsertRowid));
  res.status(201).json({
    ok: true,
    message: formatChatMessageRow(created),
  });
});

// Admin revenue analytics (custom date or range within last 30 days — Vietnam UTC+7)
app.get('/api/admin/revenue', requireAdmin, (req, res) => {
  const VN_OFFSET_MS = 7 * 60 * 60 * 1000;
  const nowVn = new Date(Date.now() + VN_OFFSET_MS);

  function vnDateStr(d) {
    return d.toISOString().slice(0, 10);
  }

  function parseYmd(str) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(str || ''))) return null;
    const [y, m, day] = String(str).split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, day));
    if (vnDateStr(dt) !== str) return null;
    return dt;
  }

  const maxDate = new Date(Date.UTC(nowVn.getUTCFullYear(), nowVn.getUTCMonth(), nowVn.getUTCDate()));
  const minDate = new Date(maxDate.getTime() - 29 * 24 * 60 * 60 * 1000);
  const minDateStr = vnDateStr(minDate);
  const maxDateStr = vnDateStr(maxDate);

  const rawRange = String(req.query.range || '');
  const reqStart = parseYmd(req.query.start);
  const reqEnd = parseYmd(req.query.end);

  let startDt;
  let endDt;

  if (reqStart && reqEnd) {
    startDt = reqStart <= reqEnd ? reqStart : reqEnd;
    endDt = reqStart <= reqEnd ? reqEnd : reqStart;
    if (startDt < minDate) startDt = minDate;
    if (endDt > maxDate) endDt = maxDate;
    if (endDt < startDt) endDt = startDt;
  } else {
    const daysMap = { '1d': 1, 'today': 1, '7d': 7, '14d': 14, '30d': 30 };
    const days = daysMap[rawRange] || 7;
    endDt = maxDate;
    startDt = new Date(maxDate.getTime() - (days - 1) * 24 * 60 * 60 * 1000);
  }

  const startDateStr = vnDateStr(startDt);
  const endDateStr = vnDateStr(endDt);
  const numDays = Math.round((endDt.getTime() - startDt.getTime()) / (24 * 60 * 60 * 1000)) + 1;

  const whereClause = "WHERE order_status != 'draft' AND DATE(datetime(created_at, '+7 hours')) BETWEEN ? AND ?";
  const whereArgs = [startDateStr, endDateStr];

  const summary = db.prepare(`
    SELECT
      COUNT(*) AS total_orders,
      COALESCE(SUM(CASE WHEN order_status NOT IN ('cancelled', 'returned', 'draft') THEN total ELSE 0 END), 0) AS total_revenue,
      COALESCE(SUM(CASE WHEN order_status NOT IN ('cancelled', 'returned', 'draft') AND payment_status = 'paid' THEN total ELSE 0 END), 0) AS paid_revenue,
      COALESCE(SUM(CASE WHEN order_status NOT IN ('cancelled', 'returned', 'draft') AND payment_status != 'paid' THEN total ELSE 0 END), 0) AS unpaid_revenue,
      COALESCE(SUM(CASE WHEN order_status = 'completed' THEN 1 ELSE 0 END), 0) AS completed_orders,
      COALESCE(SUM(CASE WHEN order_status = 'pending' THEN 1 ELSE 0 END), 0) AS pending_orders,
      COALESCE(SUM(CASE WHEN order_status IN ('cancelled', 'returned') THEN 1 ELSE 0 END), 0) AS cancelled_orders
    FROM orders
    ${whereClause}
  `).get(...whereArgs);

  const validOrders = Math.max(0, (summary.total_orders || 0) - (summary.cancelled_orders || 0));
  const avgOrderValue = validOrders > 0 ? Math.round((summary.total_revenue || 0) / validOrders) : 0;

  const itemsSoldRow = db.prepare(`
    SELECT COALESCE(SUM(oi.quantity), 0) AS total_items_sold
    FROM order_items oi
    JOIN orders o ON o.id = oi.order_id
    WHERE o.order_status NOT IN ('cancelled', 'returned', 'draft') AND DATE(datetime(o.created_at, '+7 hours')) BETWEEN ? AND ?
  `).get(...whereArgs);

  const timeline = [];
  if (numDays === 1) {
    const hourlyRows = db.prepare(`
      SELECT
        STRFTIME('%H', datetime(created_at, '+7 hours')) AS hour,
        COUNT(*) AS orders_count,
        COALESCE(SUM(total), 0) AS revenue,
        COALESCE(SUM(CASE WHEN payment_status = 'paid' THEN total ELSE 0 END), 0) AS paid_revenue
      FROM orders
      WHERE order_status NOT IN ('cancelled', 'returned', 'draft') AND DATE(datetime(created_at, '+7 hours')) = ?
      GROUP BY hour
      ORDER BY hour ASC
    `).all(startDateStr);

    const byHour = new Map(hourlyRows.map((r) => [r.hour, r]));
    const [, m, day] = startDateStr.split('-');
    for (let h = 0; h < 24; h++) {
      const hh = String(h).padStart(2, '0');
      const found = byHour.get(hh);
      timeline.push({
        label: `${hh}:00`,
        full_label: `${hh}:00 - ${hh}:59 (${day}/${m}/${startDateStr.slice(0, 4)})`,
        orders_count: found ? found.orders_count : 0,
        revenue: found ? found.revenue : 0,
        paid_revenue: found ? found.paid_revenue : 0,
      });
    }
  } else {
    const dailyRows = db.prepare(`
      SELECT
        DATE(datetime(created_at, '+7 hours')) AS date,
        COUNT(*) AS orders_count,
        COALESCE(SUM(total), 0) AS revenue,
        COALESCE(SUM(CASE WHEN payment_status = 'paid' THEN total ELSE 0 END), 0) AS paid_revenue
      FROM orders
      WHERE order_status NOT IN ('cancelled', 'returned', 'draft') AND DATE(datetime(created_at, '+7 hours')) BETWEEN ? AND ?
      GROUP BY date
      ORDER BY date ASC
    `).all(...whereArgs);

    const byDate = new Map(dailyRows.map((r) => [r.date, r]));
    for (let i = 0; i < numDays; i++) {
      const d = new Date(startDt.getTime() + i * 24 * 60 * 60 * 1000);
      const ds = vnDateStr(d);
      const [, m, day] = ds.split('-');
      const found = byDate.get(ds);
      timeline.push({
        label: `${day}/${m}`,
        full_label: `${day}/${m}/${ds.slice(0, 4)}`,
        date: ds,
        orders_count: found ? found.orders_count : 0,
        revenue: found ? found.revenue : 0,
        paid_revenue: found ? found.paid_revenue : 0,
      });
    }
  }

  const topProducts = db.prepare(`
    SELECT
      oi.product_id,
      oi.product_name,
      COALESCE(p.image_url, '/images/kodak_gold_200.jpg') AS image_url,
      SUM(oi.quantity) AS qty_sold,
      SUM(oi.line_total) AS revenue
    FROM order_items oi
    JOIN orders o ON o.id = oi.order_id
    LEFT JOIN products p ON p.id = oi.product_id
    WHERE o.order_status NOT IN ('cancelled', 'returned', 'draft') AND DATE(datetime(o.created_at, '+7 hours')) BETWEEN ? AND ?
    GROUP BY oi.product_id, oi.product_name
    ORDER BY qty_sold DESC, revenue DESC
    LIMIT 10
  `).all(...whereArgs);

  const paymentRows = db.prepare(`
    SELECT
      payment_method,
      COUNT(*) AS count,
      COALESCE(SUM(total), 0) AS revenue
    FROM orders
    WHERE order_status NOT IN ('cancelled', 'returned', 'draft') AND DATE(datetime(created_at, '+7 hours')) BETWEEN ? AND ?
    GROUP BY payment_method
  `).all(...whereArgs);

  const statusRows = db.prepare(`
    SELECT order_status, COUNT(*) AS count
    FROM orders
    ${whereClause}
    GROUP BY order_status
  `).all(...whereArgs);

  const byPayment = { vietqr: { count: 0, revenue: 0 }, cod: { count: 0, revenue: 0 } };
  for (const r of paymentRows) {
    if (r.payment_method === 'vietqr' || r.payment_method === 'cod') {
      byPayment[r.payment_method] = { count: r.count || 0, revenue: r.revenue || 0 };
    }
  }

  const byStatus = { pending: 0, confirmed: 0, shipping: 0, completed: 0, returned: 0, cancelled: 0 };
  for (const r of statusRows) {
    if (Object.prototype.hasOwnProperty.call(byStatus, r.order_status)) {
      byStatus[r.order_status] = r.count || 0;
    }
  }

  // Customer purchase summary in selected date range
  const rangeOrders = db.prepare(`
    SELECT id, customer_name, customer_phone, shipping_address, total, created_at
    FROM orders
    WHERE order_status NOT IN ('cancelled', 'returned', 'draft') AND DATE(datetime(created_at, '+7 hours')) BETWEEN ? AND ?
    ORDER BY created_at DESC
  `).all(...whereArgs);

  const allTimeCountsRows = db.prepare(`
    SELECT customer_phone, COUNT(*) AS cnt
    FROM orders
    WHERE order_status NOT IN ('cancelled', 'returned', 'draft')
    GROUP BY customer_phone
  `).all();
  const allTimeCountByPhone = new Map(allTimeCountsRows.map((r) => [r.customer_phone, r.cnt]));

  const getOrderItemsStmt = db.prepare('SELECT product_name, quantity FROM order_items WHERE order_id = ?');
  const customerMap = new Map();

  for (const o of rangeOrders) {
    const key = o.customer_phone || o.customer_name;
    let entry = customerMap.get(key);
    if (!entry) {
      entry = {
        customer_name: o.customer_name,
        customer_phone: o.customer_phone,
        shipping_address: o.shipping_address,
        orders_in_range: 0,
        total_orders_all_time: allTimeCountByPhone.get(o.customer_phone) || 1,
        total_spent: 0,
        last_order_at: o.created_at,
        productMap: new Map(),
      };
      customerMap.set(key, entry);
    }
    entry.orders_in_range += 1;
    entry.total_spent += Number(o.total || 0);
    const items = getOrderItemsStmt.all(o.id);
    for (const item of items) {
      entry.productMap.set(
        item.product_name,
        (entry.productMap.get(item.product_name) || 0) + Number(item.quantity || 0)
      );
    }
  }

  const customers = Array.from(customerMap.values())
    .map((c) => ({
      customer_name: c.customer_name,
      customer_phone: c.customer_phone,
      shipping_address: c.shipping_address,
      orders_in_range: c.orders_in_range,
      total_orders_all_time: c.total_orders_all_time,
      total_spent: c.total_spent,
      last_order_at: c.last_order_at,
      products: Array.from(c.productMap.entries()).map(([product_name, quantity]) => ({
        product_name,
        quantity,
      })),
    }))
    .sort((a, b) => b.total_spent - a.total_spent || b.orders_in_range - a.orders_in_range);

  res.json({
    start_date: startDateStr,
    end_date: endDateStr,
    min_date: minDateStr,
    max_date: maxDateStr,
    days_count: numDays,
    summary: {
      total_orders: summary.total_orders || 0,
      valid_orders: validOrders,
      avg_order_value: avgOrderValue,
      total_revenue: summary.total_revenue || 0,
      paid_revenue: summary.paid_revenue || 0,
      unpaid_revenue: summary.unpaid_revenue || 0,
      completed_orders: summary.completed_orders || 0,
      pending_orders: summary.pending_orders || 0,
      cancelled_orders: summary.cancelled_orders || 0,
      total_items_sold: itemsSoldRow?.total_items_sold || 0,
    },
    timeline,
    top_products: topProducts,
    customers,
    by_payment: byPayment,
    by_status: byStatus,
  });
});

// Admin orders (Sapo-style views: all_orders, draft, returned, incomplete + sub-status filters)
const ACTIVE_STOCK_STATUSES = new Set(['pending', 'confirmed', 'shipping', 'completed']);
const VALID_ORDER_STATUSES = ['draft', 'pending', 'confirmed', 'shipping', 'completed', 'returned', 'cancelled'];

app.get('/api/admin/orders', requireAdmin, (req, res) => {
  const { view = 'all_orders', status = 'all', q = '' } = req.query;

  const countsRow = db.prepare(`
    SELECT
      SUM(CASE WHEN order_status NOT IN ('draft') THEN 1 ELSE 0 END) AS all_orders,
      SUM(CASE WHEN order_status = 'draft' THEN 1 ELSE 0 END) AS draft,
      SUM(CASE WHEN order_status = 'returned' THEN 1 ELSE 0 END) AS returned,
      SUM(CASE WHEN order_status IN ('pending', 'confirmed', 'shipping') THEN 1 ELSE 0 END) AS incomplete,
      SUM(CASE WHEN order_status = 'pending' THEN 1 ELSE 0 END) AS pending,
      SUM(CASE WHEN order_status IN ('confirmed', 'shipping') THEN 1 ELSE 0 END) AS trading,
      SUM(CASE WHEN order_status = 'completed' THEN 1 ELSE 0 END) AS completed,
      SUM(CASE WHEN order_status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled
    FROM orders
  `).get();

  let sql = 'SELECT * FROM orders WHERE 1=1';
  const params = [];

  if (view === 'draft') {
    sql += " AND order_status = 'draft'";
  } else if (view === 'returned') {
    sql += " AND order_status = 'returned'";
  } else if (view === 'incomplete') {
    sql += " AND order_status IN ('pending', 'confirmed', 'shipping')";
  } else {
    sql += " AND order_status != 'draft'";
  }

  if (status && status !== 'all') {
    if (status === 'trading') {
      sql += " AND order_status IN ('confirmed', 'shipping')";
    } else if (VALID_ORDER_STATUSES.includes(String(status))) {
      sql += ' AND order_status = ?';
      params.push(String(status));
    }
  }

  if (q && String(q).trim()) {
    sql += ' AND (LOWER(order_code) LIKE ? OR LOWER(customer_name) LIKE ? OR customer_phone LIKE ?)';
    const term = `%${String(q).trim().toLowerCase()}%`;
    params.push(term, term, term);
  }

  sql += ' ORDER BY created_at DESC';
  const orders = db.prepare(sql).all(...params);
  const getItems = db.prepare(`
    SELECT oi.*, COALESCE(p.sku, oi.product_id) AS sku, COALESCE(p.image_url, '/images/kodak_gold_200.jpg') AS image_url
    FROM order_items oi
    LEFT JOIN products p ON p.id = oi.product_id
    WHERE oi.order_id = ?
  `);
  res.json({
    counts: {
      all_orders: countsRow?.all_orders || 0,
      draft: countsRow?.draft || 0,
      returned: countsRow?.returned || 0,
      incomplete: countsRow?.incomplete || 0,
      pending: countsRow?.pending || 0,
      trading: countsRow?.trading || 0,
      completed: countsRow?.completed || 0,
      cancelled: countsRow?.cancelled || 0,
    },
    orders: orders.map((o) => ({ ...o, items: getItems.all(o.id) })),
  });
});

app.post('/api/admin/orders', requireAdmin, (req, res) => {
  const body = req.body || {};
  const customerName = String(body.customer_name || '').trim() || 'Khách lẻ tại quầy';
  const customerPhone = normalizePhone(body.customer_phone || '');
  const customerEmail = String(body.customer_email || '').trim().toLowerCase();
  const shippingAddress = String(body.shipping_address || '').trim() || 'Mua trực tiếp / Tư vấn Admin';
  const note = String(body.note || '').trim();
  const paymentMethod = body.payment_method === 'vietqr' ? 'vietqr' : 'cod';
  const paymentStatus = body.payment_status === 'paid' ? 'paid' : 'unpaid';
  const orderStatus = body.order_status === 'draft'
    ? 'draft'
    : (VALID_ORDER_STATUSES.includes(body.order_status) ? body.order_status : 'confirmed');
  const rawItems = Array.isArray(body.items) ? body.items : [];
  const shippingFee = Math.max(0, Math.floor(Number(body.shipping_fee ?? 0)));

  if (!rawItems.length) {
    return res.status(400).json({ error: 'Vui lòng chọn ít nhất 1 sản phẩm cho đơn hàng.' });
  }

  const getProdById = db.prepare('SELECT * FROM products WHERE id = ?');
  const getProdBySku = db.prepare('SELECT * FROM products WHERE UPPER(sku) = UPPER(?)');

  const resolvedItems = [];
  let subtotal = 0;

  for (const row of rawItems) {
    const qty = Math.max(1, Math.floor(Number(row.quantity || 1)));
    const prod = (row.product_id && getProdById.get(String(row.product_id)))
      || (row.sku && getProdBySku.get(String(row.sku)));
    if (!prod) {
      return res.status(400).json({ error: 'Có sản phẩm không tồn tại trong kho.' });
    }
    if (ACTIVE_STOCK_STATUSES.has(orderStatus) && prod.stock < qty) {
      return res.status(400).json({ error: `"${prod.name}" chỉ còn ${prod.stock} cuộn trong kho.` });
    }
    const lineTotal = prod.price * qty;
    subtotal += lineTotal;
    resolvedItems.push({
      product_id: prod.id,
      product_name: prod.name,
      unit_price: prod.price,
      quantity: qty,
      line_total: lineTotal,
    });
  }

  const total = subtotal + shippingFee;
  const orderCode = generateOrderCode();
  const now = new Date().toISOString();
  let newOrderId = 0;

  db.exec('BEGIN');
  try {
    const info = db.prepare(`
      INSERT INTO orders (
        order_code, user_id, customer_name, customer_phone, customer_email,
        shipping_address, note, payment_method, payment_status, order_status,
        order_source, subtotal, shipping_fee, total, email_sent, email_error, created_at, updated_at
      ) VALUES (?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, 'Admin', ?, ?, ?, 0, '', ?, ?)
    `).run(
      orderCode, customerName, customerPhone, customerEmail,
      shippingAddress, note, paymentMethod, paymentStatus, orderStatus,
      subtotal, shippingFee, total, now, now
    );
    newOrderId = Number(info.lastInsertRowid);

    const insItem = db.prepare(`
      INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity, line_total)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    const decStock = db.prepare('UPDATE products SET stock = stock - ? WHERE id = ?');

    for (const item of resolvedItems) {
      insItem.run(newOrderId, item.product_id, item.product_name, item.unit_price, item.quantity, item.line_total);
      if (ACTIVE_STOCK_STATUSES.has(orderStatus)) {
        decStock.run(item.quantity, item.product_id);
      }
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    return res.status(500).json({ error: err.message || 'Không thể tạo đơn hàng.' });
  }

  const created = db.prepare('SELECT * FROM orders WHERE id = ?').get(newOrderId);
  const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(newOrderId);
  res.status(201).json({ ok: true, order: { ...created, items } });
});

app.patch('/api/admin/orders/:id', requireAdmin, (req, res) => {
  const orderId = Number(req.params.id);
  const { order_status, payment_status } = req.body || {};

  const existing = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
  if (!existing) {
    return res.status(404).json({ error: 'Không tìm thấy đơn hàng.' });
  }

  const validPayments = ['unpaid', 'paid'];
  const nextStatus = order_status ?? existing.order_status;
  const nextPayment = payment_status ?? existing.payment_status;

  if (!VALID_ORDER_STATUSES.includes(nextStatus)) {
    return res.status(400).json({ error: 'Trạng thái đơn không hợp lệ.' });
  }
  if (!validPayments.includes(nextPayment)) {
    return res.status(400).json({ error: 'Trạng thái thanh toán không hợp lệ.' });
  }

  const wasHoldingStock = ACTIVE_STOCK_STATUSES.has(existing.order_status);
  const willHoldStock = ACTIVE_STOCK_STATUSES.has(nextStatus);

  const now = new Date().toISOString();
  db.exec('BEGIN');
  try {
    if (wasHoldingStock && !willHoldStock) {
      const items = db.prepare('SELECT product_id, quantity FROM order_items WHERE order_id = ?').all(orderId);
      const restoreStock = db.prepare('UPDATE products SET stock = stock + ? WHERE id = ?');
      for (const item of items) {
        restoreStock.run(item.quantity, item.product_id);
      }
    } else if (!wasHoldingStock && willHoldStock) {
      const items = db.prepare('SELECT product_id, product_name, quantity FROM order_items WHERE order_id = ?').all(orderId);
      const getProd = db.prepare('SELECT stock FROM products WHERE id = ?');
      const decStock = db.prepare('UPDATE products SET stock = stock - ? WHERE id = ?');
      for (const item of items) {
        const prod = getProd.get(item.product_id);
        if (!prod || prod.stock < item.quantity) {
          throw new Error(`Không đủ tồn kho cho "${item.product_name}".`);
        }
        decStock.run(item.quantity, item.product_id);
      }
    }

    db.prepare(`
      UPDATE orders SET order_status = ?, payment_status = ?, updated_at = ? WHERE id = ?
    `).run(nextStatus, nextPayment, now, orderId);

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    return res.status(400).json({ error: err.message });
  }

  const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
  const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(orderId);
  res.json({ order: { ...updated, items } });
});

app.delete('/api/admin/orders/:id', requireAdmin, (req, res) => {
  const orderId = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
  if (!existing) {
    return res.status(404).json({ error: 'Không tìm thấy đơn hàng.' });
  }
  if (existing.order_status !== 'draft') {
    return res.status(400).json({ error: 'Chỉ có thể xóa đơn hàng nháp.' });
  }
  db.prepare('DELETE FROM orders WHERE id = ?').run(orderId);
  res.json({ ok: true });
});

// Admin customers management
app.get('/api/admin/customers', requireAdmin, (req, res) => {
  const q = String(req.query.q || '').trim().toLowerCase();
  const filter = String(req.query.filter || 'all');

  const users = db.prepare(`
    SELECT id, name, email, phone, city, district, ward, address, created_at
    FROM users
    WHERE role = 'customer'
    ORDER BY created_at DESC
  `).all();

  const orders = db.prepare(`
    SELECT id, order_code, user_id, customer_name, customer_phone, customer_email, shipping_address, payment_method, payment_status, order_status, total, created_at
    FROM orders
    WHERE order_status NOT IN ('cancelled', 'returned', 'draft')
    ORDER BY created_at DESC
  `).all();

  const getOrderItemsStmt = db.prepare('SELECT product_name, quantity FROM order_items WHERE order_id = ?');
  const customerMap = new Map();

  // Seed with registered accounts first
  for (const u of users) {
    const cleanPhone = normalizePhone(u.phone);
    const key = cleanPhone || `email:${u.email.toLowerCase()}`;
    const fullAddr = [u.address, u.ward, u.district, u.city].filter(Boolean).join(', ');
    customerMap.set(key, {
      key,
      customer_name: u.name,
      customer_phone: cleanPhone,
      customer_email: u.email,
      shipping_address: fullAddr,
      has_account: true,
      orders_count: 0,
      total_spent: 0,
      last_order_at: '',
      created_at: u.created_at,
      productMap: new Map(),
      recent_orders: [],
    });
  }

  // Merge orders
  for (const o of orders) {
    const cleanPhone = normalizePhone(o.customer_phone);
    const cleanEmail = String(o.customer_email || '').trim().toLowerCase();
    let entry = (cleanPhone && customerMap.get(cleanPhone))
      || (cleanEmail && Array.from(customerMap.values()).find((c) => c.customer_email && c.customer_email.toLowerCase() === cleanEmail));

    if (!entry) {
      const key = cleanPhone || (cleanEmail ? `email:${cleanEmail}` : `name:${o.customer_name}`);
      entry = {
        key,
        customer_name: o.customer_name,
        customer_phone: cleanPhone,
        customer_email: cleanEmail,
        shipping_address: o.shipping_address,
        has_account: Boolean(o.user_id),
        orders_count: 0,
        total_spent: 0,
        last_order_at: o.created_at,
        created_at: o.created_at,
        productMap: new Map(),
        recent_orders: [],
      };
      customerMap.set(key, entry);
    }

    if (!entry.customer_name) entry.customer_name = o.customer_name;
    if (!entry.customer_phone && cleanPhone) entry.customer_phone = cleanPhone;
    if (!entry.customer_email && cleanEmail) entry.customer_email = cleanEmail;
    if (!entry.shipping_address && o.shipping_address) entry.shipping_address = o.shipping_address;
    if (!entry.last_order_at) entry.last_order_at = o.created_at;

    entry.orders_count += 1;
    entry.total_spent += Number(o.total || 0);

    const items = getOrderItemsStmt.all(o.id);
    for (const item of items) {
      entry.productMap.set(
        item.product_name,
        (entry.productMap.get(item.product_name) || 0) + Number(item.quantity || 0)
      );
    }

    if (entry.recent_orders.length < 10) {
      entry.recent_orders.push({
        order_code: o.order_code,
        total: o.total,
        order_status: o.order_status,
        payment_status: o.payment_status,
        created_at: o.created_at,
      });
    }
  }

  let list = Array.from(customerMap.values()).map((c) => ({
    customer_name: c.customer_name,
    customer_phone: c.customer_phone,
    customer_email: c.customer_email,
    shipping_address: c.shipping_address,
    has_account: c.has_account,
    orders_count: c.orders_count,
    total_spent: c.total_spent,
    last_order_at: c.last_order_at,
    products: Array.from(c.productMap.entries()).map(([product_name, quantity]) => ({
      product_name,
      quantity,
    })),
    recent_orders: c.recent_orders,
  }));

  const summary = {
    total_customers: list.length,
    repeat_customers: list.filter((c) => c.orders_count >= 2).length,
    registered_accounts: list.filter((c) => c.has_account).length,
  };

  if (filter === 'bought') {
    list = list.filter((c) => c.orders_count > 0);
  } else if (filter === 'repeat') {
    list = list.filter((c) => c.orders_count >= 2);
  } else if (filter === 'account') {
    list = list.filter((c) => c.has_account);
  }

  if (q) {
    list = list.filter(
      (c) =>
        (c.customer_name || '').toLowerCase().includes(q) ||
        (c.customer_phone || '').toLowerCase().includes(q) ||
        (c.customer_email || '').toLowerCase().includes(q) ||
        (c.shipping_address || '').toLowerCase().includes(q)
    );
  }

  list.sort((a, b) => b.total_spent - a.total_spent || b.orders_count - a.orders_count);
  res.json({ ok: true, summary, customers: list });
});

// Admin products
function generateNextSku() {
  const existingSkus = new Set(
    db.prepare("SELECT UPPER(sku) AS sku FROM products WHERE TRIM(sku) <> ''").all().map((r) => r.sku)
  );
  let idx = existingSkus.size + 1;
  let candidate = '';
  do {
    candidate = `SBF-${String(idx).padStart(3, '0')}`;
    idx += 1;
  } while (existingSkus.has(candidate));
  return candidate;
}

const IMAGE_EXT_SET = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif']);

app.post('/api/admin/products/upload', requireAdmin, express.json({ limit: '16mb' }), (req, res) => {
  try {
    const body = req.body || {};
    const origName = String(body.fileName || 'product.jpg').trim().slice(0, 140);
    const mimeRaw = String(body.mimeType || 'image/jpeg').split(';')[0].trim().toLowerCase();
    let base64Str = String(body.dataBase64 || '').trim();
    const commaIdx = base64Str.indexOf(',');
    if (commaIdx !== -1 && base64Str.slice(0, commaIdx).includes(';base64')) {
      base64Str = base64Str.slice(commaIdx + 1);
    }
    if (!base64Str) {
      return res.status(400).json({ ok: false, error: 'Chưa có dữ liệu ảnh tải lên.' });
    }
    const buf = Buffer.from(base64Str, 'base64');
    if (!buf.length) {
      return res.status(400).json({ ok: false, error: 'Không đọc được tệp ảnh.' });
    }
    if (buf.length > 10 * 1024 * 1024) {
      return res.status(400).json({ ok: false, error: 'Ảnh quá lớn (tối đa 10 MB).' });
    }
    let ext = path.extname(origName).toLowerCase().replace(/[^a-z0-9.]/g, '');
    if (!IMAGE_EXT_SET.has(ext) && MIME_TO_EXT[mimeRaw] && IMAGE_EXT_SET.has(MIME_TO_EXT[mimeRaw])) {
      ext = MIME_TO_EXT[mimeRaw];
    }
    if (!IMAGE_EXT_SET.has(ext)) {
      return res.status(400).json({ ok: false, error: 'Chỉ hỗ trợ ảnh JPG, PNG, WEBP hoặc GIF.' });
    }
    const storedName = `prod-${Date.now()}-${crypto.randomBytes(4).toString('hex')}${ext}`;
    fs.writeFileSync(path.join(productUploadsDir, storedName), buf);
    res.status(201).json({ ok: true, url: `/api/product-uploads/${storedName}` });
  } catch (err) {
    console.error('[PRODUCT UPLOAD]', err);
    res.status(500).json({ ok: false, error: 'Không thể tải ảnh sản phẩm lên.' });
  }
});

app.get('/api/product-uploads/:filename', (req, res) => {
  const filename = String(req.params.filename || '').trim();
  if (!/^[A-Za-z0-9._-]+$/.test(filename)) {
    return res.status(400).send('Invalid filename');
  }
  const fullPath = path.join(productUploadsDir, filename);
  if (!fs.existsSync(fullPath) || !fs.statSync(fullPath).isFile()) {
    return res.status(404).send('Not found');
  }
  const ext = path.extname(filename).toLowerCase();
  const mime = EXT_TO_MIME[ext] || 'image/jpeg';
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Type', mime);
  res.sendFile(fullPath);
});

app.get('/api/admin/products', requireAdmin, (_req, res) => {
  const products = db.prepare('SELECT * FROM products ORDER BY sort_order ASC, created_at ASC').all();
  res.json({ products });
});

app.post('/api/admin/products', requireAdmin, (req, res) => {
  const {
    name,
    sku = '',
    brand = 'kodak',
    iso = 200,
    exposures = 36,
    format = '35MM',
    price,
    stock = 10,
    description = '',
    bg_class = 'bg-card-cream',
    image_url = '',
  } = req.body || {};

  const cleanName = String(name || '').trim();
  const cleanPrice = Math.floor(Number(price || 0));
  const cleanStock = Math.max(0, Math.floor(Number(stock || 0)));
  let cleanSku = String(sku || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  if (!cleanSku) cleanSku = generateNextSku();

  if (!cleanName || cleanPrice <= 0) {
    return res.status(400).json({ error: 'Vui lòng nhập tên sản phẩm và giá hợp lệ.' });
  }

  const dupSku = db.prepare('SELECT id, name FROM products WHERE UPPER(sku) = UPPER(?)').get(cleanSku);
  if (dupSku) {
    return res.status(400).json({ error: `Mã sản phẩm "${cleanSku}" đã được dùng cho "${dupSku.name}".` });
  }

  let id = slugifyId(cleanName);
  const exists = db.prepare('SELECT id FROM products WHERE id = ?').get(id);
  if (exists) id = `${id}-${Date.now().toString().slice(-4)}`;

  const maxSort = db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS m FROM products').get().m;
  const now = new Date().toISOString();
  const fallbackImg = '/images/kodak_gold_200.jpg';

  db.prepare(`
    INSERT INTO products (
      id, sku, name, brand, iso, exposures, format, price, stock,
      description, bg_class, image_url, is_active, sort_order, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
  `).run(
    id,
    cleanSku,
    cleanName,
    String(brand).toLowerCase(),
    Number(iso) || 200,
    Number(exposures) || 36,
    String(format || '35MM').toUpperCase(),
    cleanPrice,
    cleanStock,
    String(description || '').trim(),
    bg_class,
    String(image_url || '').trim() || fallbackImg,
    maxSort + 1,
    now
  );

  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
  res.status(201).json({ product });
});

app.patch('/api/admin/products/:id', requireAdmin, (req, res) => {
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'Không tìm thấy sản phẩm.' });
  }

  const body = req.body || {};
  const nextSku = body.sku !== undefined
    ? String(body.sku).trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '')
    : existing.sku;
  if (!nextSku) {
    return res.status(400).json({ error: 'Mã sản phẩm không được để trống.' });
  }
  const dupSku = db.prepare('SELECT id, name FROM products WHERE UPPER(sku) = UPPER(?) AND id != ?').get(nextSku, existing.id);
  if (dupSku) {
    return res.status(400).json({ error: `Mã sản phẩm "${nextSku}" đã thuộc về "${dupSku.name}".` });
  }

  const next = {
    sku: nextSku,
    name: body.name !== undefined ? String(body.name).trim() : existing.name,
    brand: body.brand !== undefined ? String(body.brand).toLowerCase() : existing.brand,
    iso: body.iso !== undefined ? Number(body.iso) : existing.iso,
    exposures: body.exposures !== undefined ? Number(body.exposures) : existing.exposures,
    price: body.price !== undefined ? Math.floor(Number(body.price)) : existing.price,
    stock: body.stock !== undefined ? Math.max(0, Math.floor(Number(body.stock))) : existing.stock,
    description: body.description !== undefined ? String(body.description).trim() : existing.description,
    bg_class: body.bg_class !== undefined ? String(body.bg_class) : existing.bg_class,
    image_url: body.image_url !== undefined ? String(body.image_url).trim() : existing.image_url,
    is_active: body.is_active !== undefined ? (body.is_active ? 1 : 0) : existing.is_active,
  };

  if (!next.name || next.price <= 0) {
    return res.status(400).json({ error: 'Tên sản phẩm và giá phải hợp lệ.' });
  }

  db.prepare(`
    UPDATE products
    SET sku = ?, name = ?, brand = ?, iso = ?, exposures = ?, price = ?, stock = ?,
        description = ?, bg_class = ?, image_url = ?, is_active = ?
    WHERE id = ?
  `).run(
    next.sku,
    next.name,
    next.brand,
    next.iso,
    next.exposures,
    next.price,
    next.stock,
    next.description,
    next.bg_class,
    next.image_url || existing.image_url,
    next.is_active,
    existing.id
  );

  const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(existing.id);
  res.json({ product: updated });
});

// Admin stock imports (Nhập hàng -> cộng vào tồn kho sản phẩm)
function generateImportCode() {
  const now = new Date();
  const y = String(now.getFullYear()).slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `IMP-${y}${m}${d}-${rand}`;
}

app.get('/api/admin/imports', requireAdmin, (req, res) => {
  const q = String(req.query.q || '').trim().toLowerCase();
  let sql = 'SELECT * FROM stock_imports WHERE 1=1';
  const params = [];
  if (q) {
    sql += ' AND (LOWER(import_code) LIKE ? OR LOWER(product_sku) LIKE ? OR LOWER(product_name) LIKE ? OR LOWER(note) LIKE ?)';
    const term = `%${q}%`;
    params.push(term, term, term, term);
  }
  sql += ' ORDER BY import_date DESC, id DESC';
  const imports = db.prepare(sql).all(...params);
  const summary = db.prepare(`
    SELECT
      COUNT(*) AS total_records,
      COALESCE(SUM(quantity), 0) AS total_quantity,
      COALESCE(SUM(total_cost), 0) AS total_cost
    FROM stock_imports
  `).get();

  res.json({
    ok: true,
    summary: {
      total_records: summary?.total_records || 0,
      total_quantity: summary?.total_quantity || 0,
      total_cost: summary?.total_cost || 0,
    },
    imports,
  });
});

app.post('/api/admin/imports', requireAdmin, (req, res) => {
  const body = req.body || {};
  const importDate = /^\d{4}-\d{2}-\d{2}$/.test(String(body.import_date || ''))
    ? String(body.import_date)
    : new Date(Date.now() + 7 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const quantity = Math.floor(Number(body.quantity || 0));
  const unitCost = Math.max(0, Math.floor(Number(body.unit_cost || 0)));
  const note = String(body.note || '').trim().slice(0, 200);
  const productId = String(body.product_id || '').trim();
  const productSku = String(body.product_sku || '').trim();

  if (quantity <= 0) {
    return res.status(400).json({ error: 'Số lượng nhập hàng phải lớn hơn 0.' });
  }

  const product = (productId && db.prepare('SELECT * FROM products WHERE id = ?').get(productId))
    || (productSku && db.prepare('SELECT * FROM products WHERE UPPER(sku) = UPPER(?)').get(productSku));

  if (!product) {
    return res.status(400).json({ error: 'Không tìm thấy sản phẩm khớp với tên film hoặc mã sản phẩm này.' });
  }

  const totalCost = quantity * unitCost;
  const importCode = generateImportCode();
  const now = new Date().toISOString();
  let insertedId = 0;

  db.exec('BEGIN');
  try {
    const info = db.prepare(`
      INSERT INTO stock_imports (
        import_code, import_date, product_id, product_sku, product_name,
        quantity, unit_cost, total_cost, note, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      importCode, importDate, product.id, product.sku || productSku, product.name,
      quantity, unitCost, totalCost, note, now
    );
    insertedId = Number(info.lastInsertRowid);

    db.prepare('UPDATE products SET stock = stock + ? WHERE id = ?').run(quantity, product.id);
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    return res.status(500).json({ error: err.message || 'Không thể lưu phiếu nhập hàng.' });
  }

  const importRecord = db.prepare('SELECT * FROM stock_imports WHERE id = ?').get(insertedId);
  const updatedProduct = db.prepare('SELECT * FROM products WHERE id = ?').get(product.id);
  res.status(201).json({ ok: true, import_record: importRecord, product: updatedProduct });
});

app.delete('/api/admin/imports/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM stock_imports WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Không tìm thấy phiếu nhập.' });
  }
  db.exec('BEGIN');
  try {
    db.prepare('UPDATE products SET stock = MAX(0, stock - ?) WHERE id = ?').run(existing.quantity, existing.product_id);
    db.prepare('DELETE FROM stock_imports WHERE id = ?').run(id);
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    return res.status(500).json({ error: err.message });
  }
  res.json({ ok: true });
});

// Admin manager profile (Chủ cửa hàng / Quản lý / Nhân viên)
const VALID_MANAGER_ROLES = new Set([
  'Chủ cửa hàng',
  'Quản lý',
  'Nhân viên bán hàng',
  'Nhân viên kho',
  'Thu ngân',
]);

function validateManagerProfileInput(body) {
  const fullName = String(body?.full_name || '').trim().replace(/\s+/g, ' ');
  const phone = normalizePhone(body?.phone || '');
  const email = String(body?.email || '').trim().toLowerCase();
  const cccd = String(body?.cccd || '').replace(/\s+/g, '').trim();
  const birthDate = String(body?.birth_date || '').trim();
  const hometown = String(body?.hometown || '').trim();
  const currentAddress = String(body?.current_address || '').trim();
  const roleTitle = String(body?.role_title || '').trim();

  if (!/^[\p{L}\s.'-]{2,80}$/u.test(fullName)) {
    return { error: 'Họ và tên phải từ 2–80 ký tự và không chứa chữ số hoặc ký tự đặc biệt.' };
  }
  if (!/^0\d{9}$/.test(phone)) {
    return { error: 'Số điện thoại phải gồm đúng 10 chữ số và bắt đầu bằng số 0.' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return { error: 'Email không đúng định dạng.' };
  }
  if (!/^\d{12}$/.test(cccd)) {
    return { error: 'Số CCCD phải gồm đúng 12 chữ số.' };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) {
    return { error: 'Vui lòng chọn ngày sinh hợp lệ.' };
  }
  const [by, bm, bd] = birthDate.split('-').map(Number);
  const bDate = new Date(Date.UTC(by, bm - 1, bd));
  if (bDate.toISOString().slice(0, 10) !== birthDate) {
    return { error: 'Ngày sinh không tồn tại trên lịch.' };
  }
  const nowDt = new Date();
  let age = nowDt.getUTCFullYear() - by;
  const mDiff = (nowDt.getUTCMonth() + 1) - bm;
  if (mDiff < 0 || (mDiff === 0 && nowDt.getUTCDate() < bd)) age -= 1;
  if (bDate > nowDt || age < 16 || age > 100) {
    return { error: 'Ngày sinh không hợp lệ (tuổi người quản lý phải từ 16 đến 100).' };
  }
  if (hometown.length < 3 || hometown.length > 160) {
    return { error: 'Quê quán phải từ 3 đến 160 ký tự.' };
  }
  if (currentAddress.length < 5 || currentAddress.length > 220) {
    return { error: 'Nơi ở hiện tại phải từ 5 đến 220 ký tự.' };
  }
  if (!VALID_MANAGER_ROLES.has(roleTitle)) {
    return { error: 'Chức vụ không hợp lệ.' };
  }

  return {
    data: {
      full_name: fullName,
      phone,
      email,
      cccd,
      birth_date: birthDate,
      hometown,
      current_address: currentAddress,
      role_title: roleTitle,
    },
  };
}

app.get('/api/admin/manager-profile', requireAdmin, (_req, res) => {
  const profile = db.prepare('SELECT * FROM admin_profile WHERE id = 1').get();
  res.json({ ok: true, profile });
});

app.put('/api/admin/manager-profile', requireAdmin, (req, res) => {
  const { error, data } = validateManagerProfileInput(req.body);
  if (error) {
    return res.status(400).json({ ok: false, error });
  }
  const now = new Date().toISOString();
  db.prepare(`
    UPDATE admin_profile
    SET full_name = ?, phone = ?, email = ?, cccd = ?, birth_date = ?,
        hometown = ?, current_address = ?, role_title = ?, updated_at = ?
    WHERE id = 1
  `).run(
    data.full_name,
    data.phone,
    data.email,
    data.cccd,
    data.birth_date,
    data.hometown,
    data.current_address,
    data.role_title,
    now
  );
  const profile = db.prepare('SELECT * FROM admin_profile WHERE id = 1').get();
  res.json({ ok: true, profile });
});

app.post('/api/admin/manager-profile/avatar', requireAdmin, express.json({ limit: '12mb' }), (req, res) => {
  try {
    const body = req.body || {};
    const origName = String(body.fileName || 'manager.jpg').trim().slice(0, 140);
    const mimeRaw = String(body.mimeType || 'image/jpeg').split(';')[0].trim().toLowerCase();
    let base64Str = String(body.dataBase64 || '').trim();
    const commaIdx = base64Str.indexOf(',');
    if (commaIdx !== -1 && base64Str.slice(0, commaIdx).includes(';base64')) {
      base64Str = base64Str.slice(commaIdx + 1);
    }
    if (!base64Str) {
      return res.status(400).json({ ok: false, error: 'Chưa có dữ liệu ảnh đại diện.' });
    }
    const buf = Buffer.from(base64Str, 'base64');
    if (!buf.length) {
      return res.status(400).json({ ok: false, error: 'Không đọc được tệp ảnh.' });
    }
    if (buf.length > 8 * 1024 * 1024) {
      return res.status(400).json({ ok: false, error: 'Ảnh đại diện tối đa 8 MB.' });
    }
    let ext = path.extname(origName).toLowerCase().replace(/[^a-z0-9.]/g, '');
    if (!IMAGE_EXT_SET.has(ext) && MIME_TO_EXT[mimeRaw] && IMAGE_EXT_SET.has(MIME_TO_EXT[mimeRaw])) {
      ext = MIME_TO_EXT[mimeRaw];
    }
    if (!IMAGE_EXT_SET.has(ext)) {
      return res.status(400).json({ ok: false, error: 'Chỉ hỗ trợ ảnh JPG, PNG, WEBP hoặc GIF.' });
    }

    const storedName = `admin-avatar-${Date.now()}-${crypto.randomBytes(3).toString('hex')}${ext}`;
    fs.writeFileSync(path.join(avatarUploadsDir, storedName), buf);
    const avatarUrl = `/api/avatar-uploads/${storedName}`;
    db.prepare('UPDATE admin_profile SET avatar_url = ?, updated_at = ? WHERE id = 1').run(avatarUrl, new Date().toISOString());
    res.status(201).json({ ok: true, avatar_url: avatarUrl });
  } catch (err) {
    console.error('[MANAGER AVATAR]', err);
    res.status(500).json({ ok: false, error: 'Không thể tải ảnh đại diện lên.' });
  }
});

app.delete('/api/admin/manager-profile/avatar', requireAdmin, (_req, res) => {
  db.prepare("UPDATE admin_profile SET avatar_url = '', updated_at = ? WHERE id = 1").run(new Date().toISOString());
  res.json({ ok: true, avatar_url: '' });
});

// Admin settings & test email
app.get('/api/admin/settings', requireAdmin, (_req, res) => {
  const settings = getSettings();
  res.json({
    settings,
    mailer_configured: isMailerConfigured(),
    gmail_user: process.env.GMAIL_USER || '',
  });
});

app.put('/api/admin/settings', requireAdmin, (req, res) => {
  const allowed = [
    'store_name',
    'notify_email',
    'shipping_fee',
    'free_ship_min',
    'bank_id',
    'bank_account_no',
    'bank_account_name',
  ];
  const updates = {};
  for (const key of allowed) {
    if (req.body && req.body[key] !== undefined) {
      updates[key] = String(req.body[key]).trim();
    }
  }
  const settings = updateSettings(updates);
  res.json({ settings });
});

app.post('/api/admin/test-email', requireAdmin, async (_req, res) => {
  const settings = getSettings();
  const result = await sendTestEmail(settings.notify_email);
  if (!result.sent) {
    return res.status(400).json({ ok: false, error: result.error });
  }
  res.json({ ok: true, message: `Đã gửi email kiểm tra tới ${settings.notify_email}` });
});

app.get('/api/admin/subscribers', requireAdmin, (_req, res) => {
  const subscribers = db.prepare('SELECT * FROM newsletter_subscribers ORDER BY created_at DESC').all();
  res.json({ subscribers });
});

const server = app.listen(PORT, HOST, () => {
  console.log(`Shin Ban Film server running at http://${HOST}:${PORT}`);
});

function shutdown() {
  server.close(() => {
    try { db.close(); } catch {}
    process.exit(0);
  });
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
