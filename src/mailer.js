const nodemailer = require('nodemailer');

function formatVND(amount) {
  return Number(amount || 0).toLocaleString('vi-VN') + ' đ';
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function isMailerConfigured() {
  return Boolean(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD);
}

function createTransporter() {
  if (!isMailerConfigured()) {
    return null;
  }
  return nodemailer.createTransport({
    service: 'gmail',
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 10000,
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD,
    },
  });
}

function buildOrderEmailHtml(order, items, isAdminCopy) {
  const paymentLabel = order.payment_method === 'vietqr'
    ? 'Chuyển khoản ngân hàng (VietQR)'
    : 'Thanh toán khi nhận hàng (COD)';

  const rowsHtml = items
    .map(
      (item) => `
      <tr>
        <td style="padding:10px 12px;border-bottom:1px solid #E0BEC2;">${escapeHtml(item.product_name)}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #E0BEC2;text-align:center;">${item.quantity}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #E0BEC2;text-align:right;">${formatVND(item.unit_price)}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #E0BEC2;text-align:right;font-weight:700;">${formatVND(item.line_total)}</td>
      </tr>`
    )
    .join('');

  const heading = isAdminCopy
    ? `Đơn hàng mới #${escapeHtml(order.order_code)}`
    : `Xác nhận đơn hàng #${escapeHtml(order.order_code)} — Shin Bán Film`;

  return `
  <div style="font-family:'Be Vietnam Pro',Arial,sans-serif;background:#FFF0F1;padding:24px;color:#26181A;">
    <div style="max-width:600px;margin:0 auto;background:#FFFFFF;border:1px solid #E0BEC2;border-radius:16px;padding:24px;">
      <h2 style="margin:0 0 8px;color:#B01D49;">${heading}</h2>
      <p style="margin:0 0 16px;color:#594044;font-size:14px;">
        Thời gian đặt: ${new Date(order.created_at).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}
      </p>

      <div style="background:#FFF6E8;border:1px solid #E0BEC2;border-radius:12px;padding:16px;margin-bottom:16px;">
        <p style="margin:0 0 6px;"><strong>Khách hàng:</strong> ${escapeHtml(order.customer_name)}</p>
        <p style="margin:0 0 6px;"><strong>Số điện thoại:</strong> ${escapeHtml(order.customer_phone)}</p>
        ${order.customer_email ? `<p style="margin:0 0 6px;"><strong>Email:</strong> ${escapeHtml(order.customer_email)}</p>` : ''}
        <p style="margin:0 0 6px;"><strong>Địa chỉ giao hàng:</strong> ${escapeHtml(order.shipping_address)}</p>
        <p style="margin:0 0 6px;"><strong>Thanh toán:</strong> ${paymentLabel}</p>
        ${order.note ? `<p style="margin:0;"><strong>Ghi chú:</strong> ${escapeHtml(order.note)}</p>` : ''}
      </div>

      <table style="width:100%;border-collapse:collapse;font-size:14px;margin-bottom:16px;">
        <thead>
          <tr style="background:#FFE9EA;color:#26181A;">
            <th style="padding:10px 12px;text-align:left;">Sản phẩm</th>
            <th style="padding:10px 12px;text-align:center;">SL</th>
            <th style="padding:10px 12px;text-align:right;">Đơn giá</th>
            <th style="padding:10px 12px;text-align:right;">Thành tiền</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>

      <div style="text-align:right;font-size:15px;">
        <p style="margin:4px 0;">Tạm tính: <strong>${formatVND(order.subtotal)}</strong></p>
        <p style="margin:4px 0;">Phí giao hàng: <strong>${order.shipping_fee === 0 ? 'Miễn phí' : formatVND(order.shipping_fee)}</strong></p>
        <p style="margin:8px 0 0;font-size:18px;color:#B01D49;">Tổng cộng: <strong>${formatVND(order.total)}</strong></p>
      </div>
    </div>
  </div>`;
}

async function sendTelegramAlert(text) {
  const token = String(process.env.TELEGRAM_BOT_TOKEN || '').trim();
  const chatId = String(process.env.TELEGRAM_CHAT_ID || '').trim();
  if (!token || !chatId) {
    return { sent: false, reason: 'not_configured' };
  }
  try {
    const res = await fetch(`https://api.telegram.org/bot${encodeURIComponent(token)}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        disable_web_page_preview: true,
      }),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      console.error('[TELEGRAM]', res.status, errText);
      return { sent: false, error: errText };
    }
    return { sent: true };
  } catch (err) {
    console.error('[TELEGRAM]', err.message);
    return { sent: false, error: err.message };
  }
}

function cleanPublicUrl(raw) {
  let val = String(raw || '').trim();
  const mdMatch = val.match(/^\[[^\]]*\]\((https?:\/\/[^)]+)\)$/);
  if (mdMatch) val = mdMatch[1];
  return val.replace(/\/+$/, '');
}

async function sendOrderNotifications(order, items, targetNotifyEmail) {
  const adminEmail = targetNotifyEmail || process.env.NOTIFY_EMAIL || 'tam090305@gmail.com';
  const publicUrl = cleanPublicUrl(process.env.PUBLIC_URL);
  const itemsLine = (items || []).map((i) => `- ${i.product_name} x${i.quantity}`).join('\n');
  const tgText = [
    `🛒 ĐƠN HÀNG MỚI #${order.order_code}`,
    `Khách: ${order.customer_name} (${order.customer_phone})`,
    `Địa chỉ: ${order.shipping_address}`,
    `Thanh toán: ${order.payment_method === 'vietqr' ? 'VietQR' : 'COD'} • ${formatVND(order.total)}`,
    itemsLine,
    publicUrl ? `Quản lý đơn: ${publicUrl}/admin-orders` : '',
  ].filter(Boolean).join('\n');

  sendTelegramAlert(tgText).catch(() => {});

  const transporter = createTransporter();

  if (!transporter) {
    console.log(`[MAILER] Chưa cấu hình GMAIL_APP_PASSWORD. Bỏ qua gửi mail cho đơn ${order.order_code} -> ${adminEmail}`);
    return {
      sent: false,
      error: 'Chưa cấu hình GMAIL_APP_PASSWORD trong file .env',
    };
  }

  try {
    await transporter.sendMail({
      from: `"Shin Bán Film" <${process.env.GMAIL_USER}>`,
      to: adminEmail,
      subject: `[Shin Bán Film] Đơn mới #${order.order_code} - ${order.customer_name} (${formatVND(order.total)})`,
      html: buildOrderEmailHtml(order, items, true),
    });

    if (order.customer_email && order.customer_email !== adminEmail) {
      await transporter.sendMail({
        from: `"Shin Bán Film" <${process.env.GMAIL_USER}>`,
        to: order.customer_email,
        subject: `Xác nhận đơn hàng #${order.order_code} tại Shin Bán Film`,
        html: buildOrderEmailHtml(order, items, false),
      });
    }

    return { sent: true, error: '' };
  } catch (err) {
    console.error('[MAILER] Lỗi gửi email:', err.message);
    return { sent: false, error: err.message };
  }
}

async function sendTestEmail(targetNotifyEmail) {
  const adminEmail = targetNotifyEmail || process.env.NOTIFY_EMAIL || 'tam090305@gmail.com';
  const transporter = createTransporter();
  if (!transporter) {
    return {
      sent: false,
      error: 'Chưa cấu hình GMAIL_USER / GMAIL_APP_PASSWORD trong file .env',
    };
  }
  try {
    await transporter.sendMail({
      from: `"Shin Bán Film" <${process.env.GMAIL_USER}>`,
      to: adminEmail,
      subject: '[Shin Bán Film] Kiểm tra kết nối Gmail thành công',
      html: `
        <div style="font-family:Arial,sans-serif;padding:20px;background:#FFF0F1;color:#26181A;">
          <div style="max-width:520px;margin:0 auto;background:#FFFFFF;border:1px solid #E0BEC2;border-radius:16px;padding:24px;">
            <h2 style="color:#B01D49;margin-top:0;">Kết nối Gmail thành công!</h2>
            <p>Website <strong>Shin Bán Film</strong> đã sẵn sàng gửi thông báo đơn hàng mới tới <strong>${escapeHtml(adminEmail)}</strong>.</p>
          </div>
        </div>
      `,
    });
    return { sent: true, error: '' };
  } catch (err) {
    return { sent: false, error: err.message };
  }
}

async function sendChatNotification(thread, messageText, targetNotifyEmail) {
  const adminEmail = targetNotifyEmail || process.env.NOTIFY_EMAIL || 'tam090305@gmail.com';
  const publicUrl = cleanPublicUrl(process.env.PUBLIC_URL);
  const tgText = [
    `💬 TIN NHẮN TƯ VẤN MỚI`,
    `Khách: ${thread.customer_name}${thread.customer_contact ? ` (${thread.customer_contact})` : ''}`,
    `Nội dung: ${messageText}`,
    publicUrl ? `Trả lời ngay: ${publicUrl}/admin-messages` : '',
  ].filter(Boolean).join('\n');

  sendTelegramAlert(tgText).catch(() => {});

  const transporter = createTransporter();
  if (!transporter) {
    return { sent: false, error: 'Chưa cấu hình GMAIL_APP_PASSWORD trong .env' };
  }
  try {
    await transporter.sendMail({
      from: `"Shin Bán Film" <${process.env.GMAIL_USER}>`,
      to: adminEmail,
      subject: `[Shin Bán Film] Tin nhắn tư vấn mới từ ${thread.customer_name}`,
      html: `
        <div style="font-family:'Be Vietnam Pro',Arial,sans-serif;padding:20px;background:#FFF0F1;color:#26181A;">
          <div style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #E0BEC2;border-radius:16px;padding:24px;">
            <h2 style="color:#B01D49;margin-top:0;">Khách vừa nhắn tư vấn trên web</h2>
            <p style="margin:6px 0;"><strong>Khách hàng:</strong> ${escapeHtml(thread.customer_name)}</p>
            ${thread.customer_contact ? `<p style="margin:6px 0;"><strong>Liên hệ:</strong> ${escapeHtml(thread.customer_contact)}</p>` : ''}
            <div style="background:#FFF6E8;border:1px solid #E0BEC2;border-radius:12px;padding:14px;margin:14px 0;">
              <p style="margin:0;white-space:pre-line;">${escapeHtml(messageText)}</p>
            </div>
            <p style="font-size:13px;color:#594044;margin-bottom:0;">
              Mở mục <strong>Tin nhắn</strong> trong trang Quản trị Admin (<code>/admin-messages.html</code>) để trả lời trực tiếp vào khung chat của khách.
            </p>
          </div>
        </div>
      `,
    });
    return { sent: true, error: '' };
  } catch (err) {
    console.error('[MAILER CHAT]', err.message);
    return { sent: false, error: err.message };
  }
}

module.exports = {
  isMailerConfigured,
  sendOrderNotifications,
  sendTestEmail,
  sendChatNotification,
};
