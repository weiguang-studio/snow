/**
 * app.js - 交互状态管理、DIY 定制面板、URL 编码分享与离线永久单文件 HTML 打包导出
 */

(function () {
  const FALLBACK_SYMBOLS = ['🕯️', '❄️', '✨', '🎄'];

  // 深拷贝默认配置，如果当前是离线导出包则优先读取内嵌的 window.__EMBEDDED_DATA__
  function loadInitialData() {
    const base = JSON.parse(JSON.stringify(window.DEFAULT_SNOWGLOBE_DATA));
    if (window.__EMBEDDED_DATA__) {
      return mergeData(base, window.__EMBEDDED_DATA__);
    }
    try {
      const hash = window.location.hash || '';
      if (hash.startsWith('#g=')) {
        const encoded = hash.slice(3);
        const jsonStr = decodeURIComponent(escape(atob(decodeURIComponent(encoded))));
        const parsed = JSON.parse(jsonStr);
        return mergeData(base, parsed);
      }
    } catch (err) {
      console.warn('分享链接解析失败，已回退默认演示数据', err);
    }
    return base;
  }

  function mergeData(base, custom) {
    const out = Object.assign({}, base, custom);
    if (Array.isArray(custom.memories) && custom.memories.length === 4) {
      out.memories = base.memories.map((m, i) => Object.assign({}, m, custom.memories[i] || {}));
    }
    return out;
  }

  const state = {
    data: loadInitialData(),
    unlocked: new Set(),
    toastTimer: null
  };

  // DOM 引用
  const el = {
    canvas: document.getElementById('snowglobe-canvas'),
    heroTo: document.getElementById('hero-to'),
    heroSub: document.getElementById('hero-sub'),
    starDots: document.getElementById('star-dots'),
    progressText: document.getElementById('progress-text'),
    themePills: document.getElementById('theme-pills'),
    btnShake: document.getElementById('btn-shake'),
    btnMusic: document.getElementById('btn-music'),
    btnLetter: document.getElementById('btn-letter'),
    btnOpenEditor: document.getElementById('btn-open-editor'),

    memoryModal: document.getElementById('memory-modal'),
    polaroidFrame: document.getElementById('polaroid-frame'),
    polaroidTag: document.getElementById('polaroid-tag'),
    polaroidDate: document.getElementById('polaroid-date'),
    polaroidTitle: document.getElementById('polaroid-title'),
    polaroidNote: document.getElementById('polaroid-note'),
    polaroidHint: document.getElementById('polaroid-hint'),
    btnCloseMemory: document.getElementById('btn-close-memory'),

    letterModal: document.getElementById('letter-modal'),
    letterToLine: document.getElementById('letter-to-line'),
    letterHeading: document.getElementById('letter-heading'),
    letterBody: document.getElementById('letter-body'),
    letterSign: document.getElementById('letter-sign'),
    btnLetterMake: document.getElementById('btn-letter-make'),
    btnCloseLetter: document.getElementById('btn-close-letter'),

    editorDrawer: document.getElementById('editor-drawer'),
    btnCloseEditor: document.getElementById('btn-close-editor'),
    inpTo: document.getElementById('inp-to'),
    inpFrom: document.getElementById('inp-from'),
    inpPlaque: document.getElementById('inp-plaque'),
    inpSub: document.getElementById('inp-sub'),
    inpLetterTitle: document.getElementById('inp-letter-title'),
    inpLetterBody: document.getElementById('inp-letter-body'),
    memoriesEditorList: document.getElementById('memories-editor-list'),
    btnCopyLink: document.getElementById('btn-copy-link'),
    btnExportHtml: document.getElementById('btn-export-html'),
    toast: document.getElementById('toast')
  };

  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add('show');
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => {
      el.toast.classList.remove('show');
    }, 2600);
  }

  // 初始化 Canvas 水晶球
  const globe = new window.SnowglobeCanvas(el.canvas, {
    onHotspotClick: (id) => openMemory(id),
    onPlaqueClick: () => openLetter()
  });

  function applyTheme(themeId) {
    const t = window.SNOWGLOBE_THEMES[themeId] || window.SNOWGLOBE_THEMES.hearth;
    state.data.theme = t.id;
    document.documentElement.style.setProperty('--bg-top', t.bgTop);
    document.documentElement.style.setProperty('--bg-mid', t.bgMid);
    document.documentElement.style.setProperty('--bg-bottom', t.bgBottom);
    document.documentElement.style.setProperty('--accent', t.accent);
    document.documentElement.style.setProperty('--accent-soft', t.accentSoft);
    globe.setTheme(t.id);

    el.themePills.querySelectorAll('.theme-chip').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.theme === t.id);
    });
  }

  function renderUI() {
    const d = state.data;
    el.heroTo.textContent = 'TO · ' + (d.toName || '远方的你');
    el.heroSub.textContent = d.subtitle || '';
    globe.setPlaqueText(d.plaqueText || 'WINTER · 2026');
    applyTheme(d.theme);
    updateProgress();
  }

  function updateProgress() {
    const count = state.unlocked.size;
    const allDone = count >= 4;
    el.starDots.querySelectorAll('.star-dot').forEach((dot) => {
      dot.classList.toggle('lit', state.unlocked.has(dot.dataset.id));
    });
    el.progressText.textContent = allDone
      ? '4 枚星光已全部点亮，拆开冬夜回信吧 ✦'
      : '已点亮 ' + count + '/4 枚冬日星光';
    el.btnLetter.classList.toggle('ready', allDone);
    globe.setUnlocked(state.unlocked, allDone);
  }

  function openMemory(id) {
    const idx = state.data.memories.findIndex((m) => m.id === id);
    if (idx === -1) return;
    const mem = state.data.memories[idx];

    const wasAllDone = state.unlocked.size >= 4;
    state.unlocked.add(id);
    updateProgress();

    if (!wasAllDone && state.unlocked.size >= 4) {
      window.musicBox.playChime('unlock');
    } else {
      window.musicBox.playChime('star');
    }

    el.polaroidFrame.innerHTML = '';
    if (mem.photo) {
      const img = document.createElement('img');
      img.src = mem.photo;
      img.alt = mem.title;
      el.polaroidFrame.appendChild(img);
    } else {
      const art = document.createElement('div');
      art.className = 'polaroid-fallback-art';
      art.innerHTML =
        '<div class="art-symbol">' + FALLBACK_SYMBOLS[idx % FALLBACK_SYMBOLS.length] + '</div>' +
        '<div class="art-caption">WINTER MEMORY · 0' + (idx + 1) + '</div>';
      el.polaroidFrame.appendChild(art);
    }

    el.polaroidTag.textContent = mem.tag || ('0' + (idx + 1));
    el.polaroidDate.textContent = mem.date || '';
    el.polaroidTitle.textContent = mem.title || '';
    el.polaroidNote.textContent = mem.note || '';
    el.polaroidHint.textContent =
      state.unlocked.size >= 4
        ? '全部星光已集齐，冬夜回信已亮起 ✦'
        : '还剩 ' + (4 - state.unlocked.size) + ' 枚星光等待点亮';

    el.memoryModal.classList.add('open');
  }

  function openLetter() {
    window.musicBox.playChime('unlock');
    const d = state.data;
    el.letterToLine.textContent = '致：' + (d.toName || '远方的你');
    el.letterHeading.textContent = d.letterTitle || '写给你的冬夜回信';
    el.letterBody.textContent = d.letterBody || '';
    el.letterSign.textContent = '—— ' + (d.fromName || '送你雪球的人');
    el.letterModal.classList.add('open');
  }

  // ==================== DIY 定制编辑器 ====================
  function openEditor() {
    const d = state.data;
    el.inpTo.value = d.toName || '';
    el.inpFrom.value = d.fromName || '';
    el.inpPlaque.value = d.plaqueText || '';
    el.inpSub.value = d.subtitle || '';
    el.inpLetterTitle.value = d.letterTitle || '';
    el.inpLetterBody.value = d.letterBody || '';
    renderMemoryEditors();
    el.editorDrawer.classList.add('open');
  }

  function renderMemoryEditors() {
    el.memoriesEditorList.innerHTML = '';
    state.data.memories.forEach((mem, idx) => {
      const wrap = document.createElement('div');
      wrap.className = 'memory-editor-card';
      wrap.innerHTML =
        '<div class="field-row">' +
          '<div class="field"><label>星光 0' + (idx + 1) + ' 标题</label><input type="text" data-k="title" value="' + escapeHtml(mem.title) + '" /></div>' +
          '<div class="field"><label>日期/标签</label><input type="text" data-k="date" value="' + escapeHtml(mem.date) + '" /></div>' +
        '</div>' +
        '<div class="field"><label>卡片文字</label><textarea rows="2" data-k="note">' + escapeHtml(mem.note) + '</textarea></div>' +
        '<div class="photo-upload-row">' +
          '<label class="upload-label">📷 上传拍立得照片<input type="file" accept="image/*" /></label>' +
          (mem.photo ? '<img class="mini-thumb" src="' + mem.photo + '" alt="预览" /><button type="button" class="clear-photo-btn">移除照片</button>' : '') +
        '</div>';

      wrap.querySelectorAll('input[type="text"], textarea').forEach((input) => {
        input.addEventListener('input', () => {
          mem[input.dataset.k] = input.value;
        });
      });

      const fileInp = wrap.querySelector('input[type="file"]');
      fileInp.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        compressImage(file, 720, 0.78).then((dataUrl) => {
          mem.photo = dataUrl;
          renderMemoryEditors();
          showToast('照片已装入星光 0' + (idx + 1));
        });
      });

      const clearBtn = wrap.querySelector('.clear-photo-btn');
      if (clearBtn) {
        clearBtn.addEventListener('click', () => {
          mem.photo = '';
          renderMemoryEditors();
        });
      }

      el.memoriesEditorList.appendChild(wrap);
    });
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function compressImage(file, maxW, quality) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          const scale = Math.min(1, maxW / Math.max(img.width, img.height));
          const c = document.createElement('canvas');
          c.width = Math.round(img.width * scale);
          c.height = Math.round(img.height * scale);
          const ctx = c.getContext('2d');
          ctx.drawImage(img, 0, 0, c.width, c.height);
          resolve(c.toDataURL('image/jpeg', quality));
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  // 复制纯文字分享链接
  function copyShareLink() {
    const payload = JSON.parse(JSON.stringify(state.data));
    const hasPhoto = payload.memories.some((m) => !!m.photo);
    if (hasPhoto) {
      // 链接里不塞大图，提示导出离线永久版
      payload.memories.forEach((m) => { m.photo = ''; });
    }
    const jsonStr = JSON.stringify(payload);
    const encoded = encodeURIComponent(btoa(unescape(encodeURIComponent(jsonStr))));
    const baseUrl = window.location.href.split('#')[0];
    const shareUrl = baseUrl + '#g=' + encoded;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(shareUrl).then(() => {
        showToast(hasPhoto ? '已复制文字链接（含照片建议导出离线永久版）' : '专属分享链接已复制，快发给 TA 吧 ✦');
      }).catch(() => fallbackPromptCopy(shareUrl));
    } else {
      fallbackPromptCopy(shareUrl);
    }
  }

  function fallbackPromptCopy(url) {
    window.prompt('复制下方专属链接发给 TA：', url);
  }

  // 打包导出单文件离线永久纪念版 HTML
  async function exportStandaloneHtml() {
    try {
      const [cssText, themesJs, musicJs, globeJs, appJs] = await Promise.all([
        fetchText('./styles.css'),
        fetchText('./themes.js'),
        fetchText('./musicBox.js'),
        fetchText('./snowglobe.js'),
        fetchText('./app.js')
      ]);

      // 克隆当前 body 内容，移除脚本标签与弹窗开启态
      const cloneDoc = document.documentElement.cloneNode(true);
      cloneDoc.querySelectorAll('link[rel="stylesheet"], script').forEach((n) => n.remove());
      cloneDoc.querySelectorAll('.open').forEach((n) => n.classList.remove('open'));
      const toastNode = cloneDoc.querySelector('#toast');
      if (toastNode) toastNode.classList.remove('show');

      const head = cloneDoc.querySelector('head');
      const styleTag = document.createElement('style');
      styleTag.textContent = cssText;
      head.appendChild(styleTag);

      const body = cloneDoc.querySelector('body');
      const safeDataJson = JSON.stringify(state.data).replace(/<\/script/gi, '<\\/script');

      const bundleScript = document.createElement('script');
      bundleScript.textContent =
        'window.__EMBEDDED_DATA__ = ' + safeDataJson + ';\n' +
        themesJs + '\n' +
        musicJs + '\n' +
        globeJs + '\n' +
        appJs;
      body.appendChild(bundleScript);

      const finalHtml = '<!DOCTYPE html>\n' + cloneDoc.outerHTML;
      const blob = new Blob([finalHtml], { type: 'text/html;charset=utf-8' });
      const a = document.createElement('a');
      const safeName = (state.data.toName || '专属').replace(/[\\/:*?"<>|]/g, '');
      a.href = URL.createObjectURL(blob);
      a.download = '冬夜水晶球-送给' + safeName + '.html';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      showToast('离线永久纪念版已下载，双击即可打开 ✦');
    } catch (err) {
      console.error(err);
      showToast('请在本地服务或线上网页打开后使用离线导出');
    }
  }

  async function fetchText(path) {
    const res = await fetch(path);
    if (!res.ok) throw new Error('Failed to load ' + path);
    return res.text();
  }

  // ==================== 绑定全局事件 ====================
  el.btnShake.addEventListener('click', () => {
    globe.shake(1.35);
    window.musicBox.playChime('shake');
  });

  el.btnMusic.addEventListener('click', () => {
    const playing = window.musicBox.toggle();
    el.btnMusic.classList.toggle('music-on', playing);
    el.btnMusic.textContent = playing ? '🎵 播放中' : '🎵 八音盒';
  });

  el.btnLetter.addEventListener('click', () => openLetter());
  el.btnOpenEditor.addEventListener('click', () => openEditor());
  el.btnCloseEditor.addEventListener('click', () => el.editorDrawer.classList.remove('open'));
  el.btnCloseMemory.addEventListener('click', () => el.memoryModal.classList.remove('open'));
  el.btnCloseLetter.addEventListener('click', () => el.letterModal.classList.remove('open'));

  el.btnLetterMake.addEventListener('click', () => {
    el.letterModal.classList.remove('open');
    openEditor();
  });

  // 点击遮罩关闭弹窗
  [el.memoryModal, el.letterModal].forEach((modal) => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('open');
    });
  });

  el.editorDrawer.addEventListener('click', (e) => {
    if (e.target === el.editorDrawer) el.editorDrawer.classList.remove('open');
  });

  // 主题切换
  el.themePills.querySelectorAll('.theme-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      applyTheme(btn.dataset.theme);
      globe.shake(0.5);
    });
  });

  // 基础表单实时同步到水晶球
  el.inpTo.addEventListener('input', () => { state.data.toName = el.inpTo.value; renderUI(); });
  el.inpFrom.addEventListener('input', () => { state.data.fromName = el.inpFrom.value; });
  el.inpPlaque.addEventListener('input', () => { state.data.plaqueText = el.inpPlaque.value; renderUI(); });
  el.inpSub.addEventListener('input', () => { state.data.subtitle = el.inpSub.value; renderUI(); });
  el.inpLetterTitle.addEventListener('input', () => { state.data.letterTitle = el.inpLetterTitle.value; });
  el.inpLetterBody.addEventListener('input', () => { state.data.letterBody = el.inpLetterBody.value; });

  el.btnCopyLink.addEventListener('click', copyShareLink);
  el.btnExportHtml.addEventListener('click', exportStandaloneHtml);

  // 手机重力摇一摇支持
  if (window.DeviceMotionEvent) {
    let lastShake = 0;
    window.addEventListener('devicemotion', (e) => {
      const acc = e.accelerationIncludingGravity;
      if (!acc) return;
      const force = Math.abs(acc.x || 0) + Math.abs(acc.y || 0) + Math.abs(acc.z || 0);
      const now = Date.now();
      if (force > 28 && now - lastShake > 800) {
        lastShake = now;
        globe.shake(1.4);
        window.musicBox.playChime('shake');
      }
    });
  }

  // 初次渲染与开场微雪
  renderUI();
  setTimeout(() => globe.shake(0.65), 350);
})();
