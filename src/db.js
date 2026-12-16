const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const dataDir = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'shinbanfilm.sqlite');
const db = new DatabaseSync(dbPath);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    sku TEXT NOT NULL DEFAULT '',
    name TEXT NOT NULL,
    brand TEXT NOT NULL,
    iso INTEGER NOT NULL,
    exposures INTEGER NOT NULL DEFAULT 36,
    format TEXT NOT NULL DEFAULT '35MM',
    price INTEGER NOT NULL,
    stock INTEGER NOT NULL DEFAULT 20,
    description TEXT NOT NULL,
    bg_class TEXT NOT NULL DEFAULT 'bg-card-cream',
    image_url TEXT NOT NULL,
    is_active INTEGER NOT NULL DEFAULT 1,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS stock_imports (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    import_code TEXT NOT NULL UNIQUE,
    import_date TEXT NOT NULL,
    product_id TEXT NOT NULL,
    product_sku TEXT NOT NULL,
    product_name TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    unit_cost INTEGER NOT NULL DEFAULT 0,
    total_cost INTEGER NOT NULL DEFAULT 0,
    note TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    phone TEXT NOT NULL DEFAULT '',
    city TEXT NOT NULL DEFAULT '',
    district TEXT NOT NULL DEFAULT '',
    ward TEXT NOT NULL DEFAULT '',
    address TEXT NOT NULL DEFAULT '',
    avatar_url TEXT NOT NULL DEFAULT '',
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'customer',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_code TEXT NOT NULL UNIQUE,
    user_id INTEGER,
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    customer_email TEXT NOT NULL DEFAULT '',
    shipping_address TEXT NOT NULL,
    note TEXT NOT NULL DEFAULT '',
    payment_method TEXT NOT NULL,
    payment_status TEXT NOT NULL DEFAULT 'unpaid',
    order_status TEXT NOT NULL DEFAULT 'pending',
    subtotal INTEGER NOT NULL,
    shipping_fee INTEGER NOT NULL,
    total INTEGER NOT NULL,
    email_sent INTEGER NOT NULL DEFAULT 0,
    email_error TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    product_id TEXT NOT NULL,
    product_name TEXT NOT NULL,
    unit_price INTEGER NOT NULL,
    quantity INTEGER NOT NULL,
    line_total INTEGER NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS newsletter_subscribers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS store_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS chat_threads (
    thread_id TEXT PRIMARY KEY,
    customer_name TEXT NOT NULL DEFAULT 'Khách hàng',
    customer_contact TEXT NOT NULL DEFAULT '',
    unread_admin INTEGER NOT NULL DEFAULT 0,
    last_message TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS chat_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    thread_id TEXT NOT NULL,
    sender TEXT NOT NULL,
    is_auto INTEGER NOT NULL DEFAULT 0,
    text TEXT NOT NULL,
    rolls_json TEXT NOT NULL DEFAULT '[]',
    msg_type TEXT NOT NULL DEFAULT 'text',
    media_url TEXT NOT NULL DEFAULT '',
    media_name TEXT NOT NULL DEFAULT '',
    media_mime TEXT NOT NULL DEFAULT '',
    media_size INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    FOREIGN KEY (thread_id) REFERENCES chat_threads(thread_id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS admin_profile (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    full_name TEXT NOT NULL DEFAULT 'Nguyễn Thanh Tâm',
    phone TEXT NOT NULL DEFAULT '0932511086',
    email TEXT NOT NULL DEFAULT 'tam090305@gmail.com',
    cccd TEXT NOT NULL DEFAULT '',
    birth_date TEXT NOT NULL DEFAULT '',
    hometown TEXT NOT NULL DEFAULT '',
    current_address TEXT NOT NULL DEFAULT '88/3 Phan Kế Bính, Phường Thuận Phước, Quận Hải Châu, Đà Nẵng',
    role_title TEXT NOT NULL DEFAULT 'Chủ cửa hàng',
    avatar_url TEXT NOT NULL DEFAULT '',
    updated_at TEXT NOT NULL
  );
`);

// Safe migration for existing databases missing city/district/ward on users
const userCols = db.prepare('PRAGMA table_info(users)').all().map((c) => c.name);
for (const col of ['city', 'district', 'ward', 'avatar_url']) {
  if (!userCols.includes(col)) {
    db.exec(`ALTER TABLE users ADD COLUMN ${col} TEXT NOT NULL DEFAULT ''`);
  }
}

// Safe migration for existing databases missing sku on products and source on orders
const productCols = db.prepare('PRAGMA table_info(products)').all().map((c) => c.name);
if (!productCols.includes('sku')) {
  db.exec(`ALTER TABLE products ADD COLUMN sku TEXT NOT NULL DEFAULT ''`);
}
const orderCols = db.prepare('PRAGMA table_info(orders)').all().map((c) => c.name);
if (!orderCols.includes('order_source')) {
  db.exec(`ALTER TABLE orders ADD COLUMN order_source TEXT NOT NULL DEFAULT 'Website'`);
}

// Safe migration for existing databases missing media columns on chat_messages
const chatCols = db.prepare('PRAGMA table_info(chat_messages)').all().map((c) => c.name);
for (const [col, defSql] of [
  ['msg_type', "TEXT NOT NULL DEFAULT 'text'"],
  ['media_url', "TEXT NOT NULL DEFAULT ''"],
  ['media_name', "TEXT NOT NULL DEFAULT ''"],
  ['media_mime', "TEXT NOT NULL DEFAULT ''"],
  ['media_size', 'INTEGER NOT NULL DEFAULT 0'],
]) {
  if (!chatCols.includes(col)) {
    db.exec(`ALTER TABLE chat_messages ADD COLUMN ${col} ${defSql}`);
  }
}

function seedInitialData() {
  const now = new Date().toISOString();

  const initialProducts = [
    [
      'kodak-gold-200',
      'Kodak Gold 200',
      'kodak',
      200,
      36,
      '35MM • 36 KIỂU • ISO 200',
      255000,
      20,
      'Tông vàng ấm rực rỡ, cực kỳ nịnh da khi chụp nắng chiều và du lịch biển.',
      'bg-card-cream',
      '/images/kodak_gold_200.jpg',
      1,
    ],
    [
      'fuji-c200',
      'Fuji C200',
      'fuji',
      200,
      36,
      '35MM • 36 KIỂU • ISO 200',
      265000,
      20,
      'Ánh xanh dịu nhẹ đặc trưng Nhật Bản, chụp chân dung và cây cối rất trong trẻo.',
      'bg-card-mint',
      '/images/fuji_c200.jpg',
      2,
    ],
    [
      'kodak-colorplus',
      'Kodak ColorPlus',
      'kodak',
      200,
      36,
      '35MM • 36 KIỂU • ISO 200',
      255000,
      20,
      'Hạt film mịn, sắc màu cổ điển hoài niệm, rất hợp chụp phố xá và quán cà phê.',
      'bg-card-cream',
      '/images/kodak_colorplus.jpg',
      3,
    ],
    [
      'fuji-c400',
      'Fuji C400',
      'fuji',
      400,
      36,
      '35MM • 36 KIỂU • ISO 400',
      285000,
      20,
      'Độ nhạy sáng cao bắt nét tốt cả trong nhà, trời râm và buổi chiều muộn.',
      'bg-card-blush',
      '/images/fuji_c400.jpg',
      4,
    ],
    [
      'kodak-ultramax',
      'UltraMax 400',
      'kodak',
      400,
      36,
      '35MM • 36 KIỂU • ISO 400',
      275000,
      20,
      'Màu sắc tương phản tươi tắn, đa dụng mọi hoàn cảnh từ ngoài trời tới tiệc tối.',
      'bg-card-blush',
      '/images/kodak_ultramax.jpg',
      5,
    ],
    [
      'rosfilm-400',
      'Rosfilm 400',
      'rosfilm',
      400,
      24,
      '35MM • 24 KIỂU • ISO 400',
      205000,
      20,
      'Tông màu tự nhiên pha chút hoài niệm nhẹ, rất hợp chụp phố xá đời thường và trong nhà ánh sáng vừa.',
      'bg-card-mint',
      '/images/rosfilm_400.jpg',
      6,
    ],
    [
      'yesstar-400',
      'Yes!Star 400',
      'yesstar',
      400,
      36,
      '35MM • 36 KIỂU • ISO 400',
      275000,
      20,
      'Sắc màu ấm áp pha chút hoài cổ, lên khối rõ và có hạt film nổi bật hơn tạo nét mộc mạc đặc trưng.',
      'bg-card-cream',
      '/images/yesstar_400.jpg',
      7,
    ],
    [
      'yesstar-200',
      'Yes!Star 200',
      'yesstar',
      200,
      36,
      '35MM • 36 KIỂU • ISO 200',
      265000,
      20,
      'Tông màu ấm dịu ngả nhẹ vàng và đỏ hồng, tương phản vừa phải cùng hạt film rõ nét tạo cảm giác cổ điển, chân thật.',
      'bg-card-mint',
      '/images/yesstar_200.jpg',
      8,
    ],
    [
      'instax-mini-white',
      'Instax Mini Trắng',
      'instax',
      800,
      10,
      'INSTAX MINI • 10 TẤM • VIỀN TRẮNG',
      225000,
      20,
      'Film chụp lấy liền hộp 10 tấm nổi bật với viền trắng cổ điển, mang lại nét gọn gàng và dễ ghi chú kỷ niệm hay trang trí sổ tay.',
      'bg-card-mint',
      '/images/instax_mini_white.jpg',
      9,
    ],
    [
      'instax-mini-white-20',
      'Instax Mini Trắng (20 tấm)',
      'instax',
      800,
      20,
      'INSTAX MINI • 20 TẤM • VIỀN TRẮNG',
      450000,
      20,
      'Film chụp lấy liền hộp 20 tấm nổi bật với viền trắng cổ điển, mang lại nét gọn gàng và dễ ghi chú kỷ niệm hay trang trí sổ tay.',
      'bg-card-mint',
      '/images/instax_mini_white_20.jpg',
      10,
    ],
    [
      'instax-mini-rainbow',
      'Instax Mini Rainbow',
      'instax',
      800,
      10,
      'INSTAX MINI • 10 TẤM • VIỀN CẦU VỒNG',
      280000,
      20,
      'Film chụp lấy liền Instax Mini hộp 10 tấm với dải viền cầu vồng rực rỡ, tạo điểm nhấn cho từng khung hình.',
      'bg-card-blush',
      '/images/instax_mini_rainbow.jpg',
      11,
    ],
    [
      'instax-mini-pink-lemonade',
      'Instax Mini Pink Lemonade',
      'instax',
      800,
      10,
      'INSTAX MINI • 10 TẤM • VIỀN HỒNG',
      280000,
      20,
      'Film chụp lấy liền Instax Mini hộp 10 tấm nổi bật với sắc hồng pastel ngọt ngào, mang lại nét trẻ trung và xinh xắn.',
      'bg-card-blush',
      '/images/instax_mini_pink_lemonade.jpg',
      12,
    ],
    [
      'instax-mini-soft-lavender',
      'Instax Mini Soft Lavender',
      'instax',
      800,
      10,
      'INSTAX MINI • 10 TẤM • VIỀN TÍM',
      280000,
      20,
      'Film chụp lấy liền Instax Mini hộp 10 tấm nổi bật với viền tím oải hương dịu nhẹ, mang lại nét thơ mộng và tinh tế.',
      'bg-card-cream',
      '/images/instax_mini_soft_lavender.jpg',
      13,
    ],
    [
      'instax-mini-sprinkles',
      'Instax Mini Sprinkles',
      'instax',
      800,
      10,
      'INSTAX MINI • 10 TẤM • VIỀN KẸO RẮC',
      280000,
      20,
      'Film chụp lấy liền Instax Mini hộp 10 tấm nổi bật với họa tiết kẹo rắc nhiều màu, mang lại nét vui nhộn và rạng rỡ.',
      'bg-card-cream',
      '/images/instax_mini_sprinkles.jpg',
      14,
    ],
    [
      'instax-mini-mermaid-tail',
      'Instax Mini Mermaid Tail',
      'instax',
      800,
      10,
      'INSTAX MINI • 10 TẤM • VIỀN ĐUÔI CÁ',
      280000,
      20,
      'Film chụp lấy liền Instax Mini hộp 10 tấm nổi bật với viền ánh ngọc trai chuyển sắc, mang lại nét lung linh và cuốn hút.',
      'bg-card-mint',
      '/images/instax_mini_mermaid_tail.jpg',
      15,
    ],
    [
      'instax-mini-macaron',
      'Instax Mini Macaron',
      'instax',
      800,
      10,
      'INSTAX MINI • 10 TẤM • VIỀN MACARON',
      280000,
      20,
      'Film chụp lấy liền Instax Mini hộp 10 tấm nổi bật với viền pastel ngọt ngào, mang lại nét trẻ trung và xinh xắn.',
      'bg-card-blush',
      '/images/instax_mini_macaron.jpg',
      16,
    ],
    [
      'instax-mini-photo-slide',
      'Instax Mini Photo Slide',
      'instax',
      800,
      10,
      'INSTAX MINI • 10 TẤM • VIỀN SLIDE',
      275000,
      20,
      'Film chụp lấy liền Instax Mini hộp 10 tấm nổi bật với viền khung film slide cổ điển, mang lại nét retro gọn gàng và hoài niệm.',
      'bg-card-cream',
      '/images/instax_mini_photo_slide.jpg',
      17,
    ],
    [
      'instax-mini-black',
      'Instax Mini Black Frame',
      'instax',
      800,
      10,
      'INSTAX MINI • 10 TẤM • VIỀN ĐEN',
      275000,
      20,
      'Film chụp lấy liền Instax Mini hộp 10 tấm nổi bật với viền đen tuyền cá tính, mang lại nét sang trọng và làm nổi bật màu sắc ảnh bên trong.',
      'bg-card-cream',
      '/images/instax_mini_black.jpg',
      18,
    ],
  ];

  // Migrate legacy shortened Instax IDs to match storefront IDs while preserving stock & SKUs
  const LEGACY_ID_MAP = [
    ['instax-mini-pink', 'instax-mini-pink-lemonade'],
    ['instax-mini-lavender', 'instax-mini-soft-lavender'],
    ['instax-mini-mermaid', 'instax-mini-mermaid-tail'],
  ];
  for (const [oldId, newId] of LEGACY_ID_MAP) {
    const oldRow = db.prepare('SELECT * FROM products WHERE id = ?').get(oldId);
    if (!oldRow) continue;
    const newRow = db.prepare('SELECT * FROM products WHERE id = ?').get(newId);
    db.exec('BEGIN');
    try {
      if (!newRow) {
        db.prepare(`
          INSERT INTO products (
            id, sku, name, brand, iso, exposures, format, price, stock,
            description, bg_class, image_url, is_active, sort_order, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          newId, oldRow.sku, oldRow.name, oldRow.brand, oldRow.iso, oldRow.exposures,
          oldRow.format, oldRow.price, oldRow.stock, oldRow.description, oldRow.bg_class,
          oldRow.image_url, oldRow.is_active, oldRow.sort_order, oldRow.created_at
        );
      }
      db.prepare('UPDATE order_items SET product_id = ? WHERE product_id = ?').run(newId, oldId);
      db.prepare('UPDATE stock_imports SET product_id = ? WHERE product_id = ?').run(newId, oldId);
      db.prepare('DELETE FROM products WHERE id = ?').run(oldId);
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  }

  const insertOrSyncSeed = db.prepare(`
    INSERT INTO products (
      id, name, brand, iso, exposures, format, price, stock,
      description, bg_class, image_url, is_active, sort_order, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      format = excluded.format,
      image_url = excluded.image_url,
      sort_order = excluded.sort_order
  `);

  // Also ensure prices of initial 5 match the user's latest index.html if untouched
  for (const p of initialProducts) {
    insertOrSyncSeed.run(
      p[0], p[1], p[2], p[3], p[4], p[5], p[6], p[7], p[8], p[9], p[10], p[11], now
    );
  }
  db.prepare(`UPDATE products SET price = 265000 WHERE id = 'fuji-c200' AND price = 260000`).run();
  db.prepare(`UPDATE products SET price = 285000 WHERE id = 'fuji-c400' AND price = 275000`).run();

  // Ensure every product has its own unique SKU code
  const productsWithoutSku = db.prepare(`
    SELECT id FROM products WHERE sku IS NULL OR TRIM(sku) = '' ORDER BY sort_order ASC, created_at ASC
  `).all();
  if (productsWithoutSku.length > 0) {
    const existingSkus = new Set(
      db.prepare(`SELECT sku FROM products WHERE TRIM(sku) <> ''`).all().map((r) => r.sku.toUpperCase())
    );
    let nextNum = 1;
    const setSkuStmt = db.prepare('UPDATE products SET sku = ? WHERE id = ?');
    for (const row of productsWithoutSku) {
      let candidate = '';
      do {
        candidate = `SBF-${String(nextNum).padStart(3, '0')}`;
        nextNum += 1;
      } while (existingSkus.has(candidate));
      existingSkus.add(candidate);
      setSkuStmt.run(candidate, row.id);
    }
  }

  const defaultSettings = {
    store_name: 'SHIN BÁN FILM',
    notify_email: process.env.NOTIFY_EMAIL || 'tam090305@gmail.com',
    shipping_fee: '15000',
    free_ship_min: '500000',
    bank_id: 'MB',
    bank_account_no: '0932511086',
    bank_account_name: 'NGUYEN THANH TAM',
  };

  const insertSetting = db.prepare('INSERT OR IGNORE INTO store_settings (key, value) VALUES (?, ?)');
  for (const [k, v] of Object.entries(defaultSettings)) {
    insertSetting.run(k, v);
  }
  db.prepare(`UPDATE store_settings SET value = '0932511086' WHERE key = 'bank_account_no' AND value = ''`).run();
  db.prepare(`UPDATE store_settings SET value = 'NGUYEN THANH TAM' WHERE key = 'bank_account_name' AND value = 'SHIN BAN FILM'`).run();
  db.prepare(`UPDATE store_settings SET value = '15000' WHERE key = 'shipping_fee' AND value = '25000'`).run();

  db.prepare(`
    INSERT OR IGNORE INTO admin_profile (
      id, full_name, phone, email, cccd, birth_date, hometown, current_address, role_title, avatar_url, updated_at
    ) VALUES (
      1,
      'Nguyễn Thanh Tâm',
      '0932511086',
      'tam090305@gmail.com',
      '',
      '',
      '',
      '88/3 Phan Kế Bính, Phường Thuận Phước, Quận Hải Châu, Đà Nẵng',
      'Chủ cửa hàng',
      '',
      ?
    )
  `).run(now);
}

seedInitialData();

function getSettings() {
  const rows = db.prepare('SELECT key, value FROM store_settings').all();
  const result = {};
  for (const row of rows) {
    result[row.key] = row.value;
  }
  return result;
}

function updateSettings(entries) {
  const upsert = db.prepare(`
    INSERT INTO store_settings (key, value) VALUES (?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value
  `);
  db.exec('BEGIN');
  try {
    for (const [key, value] of Object.entries(entries)) {
      upsert.run(key, String(value ?? ''));
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
  return getSettings();
}

module.exports = {
  db,
  dataDir,
  getSettings,
  updateSettings,
};
