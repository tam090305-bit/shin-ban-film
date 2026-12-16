(function () {
  const STICKERS = [
    { id: 'chao-ban', label: 'Chào bạn!', url: '/images/stickers/shin_chao_ban.jpg' },
    { id: 'cam-on', label: 'Cảm ơn!', url: '/images/stickers/shin_cam_on.jpg' },
    { id: 'tam-biet', label: 'Tạm biệt!', url: '/images/stickers/shin_tam_biet.jpg' },
    { id: 'tha-tim', label: 'Thả tim!', url: '/images/stickers/shin_tha_tim.jpg' },
    { id: 'doi-xiu', label: 'Đợi xíu!', url: '/images/stickers/shin_doi_xiu.jpg' },
    { id: 'chup-ne', label: 'Chụp nè!', url: '/images/stickers/shin_chup_ne.jpg' },
  ];

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatFileSize(bytes) {
    const n = Number(bytes || 0);
    if (!n) return '';
    if (n < 1024) return `${n} B`;
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
    return `${(n / (1024 * 1024)).toFixed(1)} MB`;
  }

  function ensureLightbox() {
    let lb = document.getElementById('shin-chat-lightbox');
    if (lb) return lb;
    lb = document.createElement('div');
    lb.id = 'shin-chat-lightbox';
    lb.hidden = true;
    lb.className = 'fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4';
    lb.innerHTML = `
      <div class="relative max-w-3xl max-h-[90vh] flex flex-col items-center gap-2">
        <button type="button" id="shin-lightbox-close" aria-label="Đóng ảnh" class="self-end w-10 h-10 rounded-full bg-white text-black flex items-center justify-center shadow-lg hover:opacity-90">
          <span class="material-symbols-outlined">close</span>
        </button>
        <img id="shin-lightbox-img" src="" alt="Xem ảnh" class="max-w-full max-h-[80vh] rounded-xl shadow-2xl object-contain bg-white">
      </div>
    `;
    document.body.appendChild(lb);
    lb.addEventListener('click', (e) => {
      if (e.target === lb || e.target.closest('#shin-lightbox-close')) {
        lb.hidden = true;
        document.getElementById('shin-lightbox-img').src = '';
      }
    });
    return lb;
  }

  function openLightbox(url) {
    if (!url) return;
    const lb = ensureLightbox();
    document.getElementById('shin-lightbox-img').src = url;
    lb.hidden = false;
  }

  document.addEventListener('click', (e) => {
    const img = e.target.closest('[data-chat-zoom]');
    if (img) openLightbox(img.dataset.chatZoom);
  });

  function renderAttachmentHtml(msg, isOwnBubble) {
    const type = msg.msg_type || 'text';
    const url = msg.media_url || '';
    const name = msg.media_name || 'Tệp đính kèm';
    const sizeLabel = formatFileSize(msg.media_size);
    if (!url) return '';

    const safeUrl = escapeHtml(url);
    const safeName = escapeHtml(name);

    if (type === 'sticker') {
      return `
        <div class="p-1.5 rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant shadow-sm inline-block">
          <img src="${safeUrl}" alt="${safeName}" title="${safeName}" class="w-32 h-32 sm:w-36 sm:h-36 object-contain rounded-xl">
        </div>
      `;
    }

    if (type === 'image') {
      return `
        <img src="${safeUrl}" alt="${safeName}" data-chat-zoom="${safeUrl}" class="max-w-[240px] max-h-[240px] w-full rounded-lg object-cover cursor-zoom-in border border-black/10 bg-white">
      `;
    }

    if (type === 'audio') {
      return `
        <div class="flex flex-col gap-1 min-w-[210px] sm:min-w-[240px]">
          <div class="flex items-center gap-1.5 text-xs font-label ${isOwnBubble ? 'text-white/90' : 'text-light-primary'}">
            <span class="material-symbols-outlined text-body-md" aria-hidden="true">mic</span>
            <span>Tin nhắn thoại</span>
          </div>
          <audio controls preload="metadata" src="${safeUrl}" class="w-full h-9 max-w-[260px]"></audio>
        </div>
      `;
    }

    if (type === 'file') {
      const boxCls = isOwnBubble
        ? 'bg-white/15 border-white/30 text-white hover:bg-white/25'
        : 'bg-card-cream border-light-outline-variant text-light-on-surface hover:bg-light-primary-container/50';
      return `
        <a href="${safeUrl}" download="${safeName}" target="_blank" rel="noopener" class="flex items-center gap-2.5 px-3 py-2 rounded-lg border transition-colors ${boxCls} max-w-[270px]">
          <span class="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">description</span>
          <div class="min-w-0 flex-1">
            <p class="font-label text-xs truncate">${safeName}</p>
            ${sizeLabel ? `<p class="text-[11px] opacity-80">${sizeLabel}</p>` : ''}
          </div>
          <span class="material-symbols-outlined text-body-md shrink-0" aria-hidden="true">download</span>
        </a>
      `;
    }

    return '';
  }

  function buildStickerPickerHtml() {
    return STICKERS.map((st) => `
      <button type="button" data-pick-sticker="${escapeHtml(st.id)}" class="group flex flex-col items-center gap-1 p-2 rounded-xl bg-light-surface border border-light-outline-variant hover:border-light-primary hover:bg-card-blush/50 transition-colors">
        <img src="${escapeHtml(st.url)}" alt="${escapeHtml(st.label)}" class="w-16 h-16 sm:w-20 sm:h-20 object-contain rounded-lg bg-white p-1">
        <span class="font-label text-[11px] text-light-on-surface group-hover:text-light-primary">${escapeHtml(st.label)}</span>
      </button>
    `).join('');
  }

  function fileToBase64(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Không đọc được tệp đã chọn.'));
      reader.readAsDataURL(blob);
    });
  }

  async function uploadFile(blobOrFile, customName) {
    if (!blobOrFile) throw new Error('Chưa chọn tệp.');
    if (blobOrFile.size > 10 * 1024 * 1024) {
      throw new Error('Tệp vượt quá giới hạn 10 MB.');
    }
    const fileName = customName || blobOrFile.name || `tep-${Date.now()}`;
    const mimeType = blobOrFile.type || 'application/octet-stream';
    const dataBase64 = await fileToBase64(blobOrFile);

    const res = await fetch('/api/chat/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fileName, mimeType, dataBase64 }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) {
      throw new Error(data.error || 'Tải tệp lên thất bại.');
    }
    return data;
  }

  function pickAudioMimeType() {
    if (typeof MediaRecorder === 'undefined') return '';
    const candidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/ogg'];
    for (const mime of candidates) {
      if (MediaRecorder.isTypeSupported(mime)) return mime;
    }
    return '';
  }

  function createVoiceRecorder({ onTick, onFinish, onError }) {
    let mediaRecorder = null;
    let stream = null;
    let chunks = [];
    let timerId = null;
    let seconds = 0;
    let cancelled = false;

    function cleanup() {
      clearInterval(timerId);
      timerId = null;
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
        stream = null;
      }
      mediaRecorder = null;
    }

    async function start() {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === 'undefined') {
        throw new Error('Trình duyệt hiện tại không hỗ trợ ghi âm trực tiếp.');
      }
      cancelled = false;
      chunks = [];
      seconds = 0;
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = pickAudioMimeType();
      mediaRecorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);

      mediaRecorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };
      mediaRecorder.onstop = () => {
        const finalMime = mediaRecorder ? (mediaRecorder.mimeType || mimeType || 'audio/webm') : 'audio/webm';
        const recordedChunks = chunks.slice();
        cleanup();
        if (cancelled) return;
        const blob = new Blob(recordedChunks, { type: finalMime });
        if (!blob.size) {
          if (onError) onError(new Error('Chưa thu được âm thanh.'));
          return;
        }
        const ext = finalMime.includes('mp4') ? 'm4a' : (finalMime.includes('ogg') ? 'ogg' : 'webm');
        if (onFinish) onFinish(blob, `ghi-am-${Date.now()}.${ext}`);
      };

      mediaRecorder.start(200);
      if (onTick) onTick(0);
      timerId = setInterval(() => {
        seconds += 1;
        if (onTick) onTick(seconds);
        if (seconds >= 120) stopAndSend();
      }, 1000);
    }

    function stopAndSend() {
      cancelled = false;
      if (mediaRecorder && mediaRecorder.state !== 'inactive') {
        mediaRecorder.stop();
      } else {
        cleanup();
      }
    }

    function cancel() {
      cancelled = true;
      if (mediaRecorder && mediaRecorder.state !== 'inactive') {
        mediaRecorder.stop();
      } else {
        cleanup();
      }
    }

    return { start, stopAndSend, cancel };
  }

  window.ShinChatMedia = {
    STICKERS,
    renderAttachmentHtml,
    buildStickerPickerHtml,
    uploadFile,
    createVoiceRecorder,
  };
})();
