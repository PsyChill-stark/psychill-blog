/* =====================================================================
   PsyChill — Logic chính của blog (HTML/CSS/JS thuần)
   - Đọc dữ liệu động từ data/characters.json và data/posts.json
   - Lưu ý: Khi chạy trên máy local, cần mở qua Live Server hoặc server tĩnh
     để trình duyệt cho phép fetch() đọc file .json.
   ===================================================================== */

(() => {
  'use strict';

  // Danh sách cố định 12 nút lọc trường phái (đúng thứ tự yêu cầu)
  const SCHOOL_FILTERS = [
    'Tất cả',
    'Phân tâm học',
    'Tâm lý học phân tích',
    'Hành vi',
    'Nhận thức',
    'Nhân văn',
    'Hiện sinh',
    'Gestalt',
    'Tâm lý học phát triển',
    'Thực tại',
    'Hệ thống / Gia đình',
    'Tâm lý học tích cực'
  ];

  // Danh sách chuyên mục bài viết (con dấu / tag)
  const CATEGORY_FILTERS = [
    'Tất cả',
    'Tản mạn',
    'Lý thuyết',
    'Recap NCKH',
    'Phim & Game',
    'Hoạt động trải nghiệm'
  ];

  // Key lưu trạng thái trang chủ trong sessionStorage
  const HOME_STATE_KEY = 'psychill_home_state';
  const FROM_DETAIL_KEY = 'psychill_from_detail';

  // Trạng thái ứng dụng
  const state = {
    characters: [],
    posts: [],
    activeSchool: 'Tất cả',
    activeCategory: 'Tất cả',
    searchQuery: ''
  };

  let pendingRestoreScrollY = null;

  // Tham chiếu các phần tử DOM
  const el = {
    themeToggle: document.getElementById('theme-toggle'),
    themeLabel: document.getElementById('theme-label'),
    barHideBtn: document.getElementById('bar-hide-btn'),
    barShowBtn: document.getElementById('bar-show-btn'),
    menuToggle: document.getElementById('menu-toggle'),
    mobileNav: document.getElementById('mobile-nav'),
    coverImg: document.getElementById('cover-img'),
    coverFallback: document.getElementById('cover-fallback'),
    schoolFilters: document.getElementById('school-filters'),
    rosterGrid: document.getElementById('roster-grid'),
    rosterSummary: document.getElementById('roster-summary'),
    categoryFilters: document.getElementById('category-filters'),
    postSearch: document.getElementById('post-search'),
    postsStatus: document.getElementById('posts-status'),
    postsGrid: document.getElementById('posts-grid'),
    postsEmpty: document.getElementById('posts-empty'),
    resetPostsBtn: document.getElementById('reset-posts-btn'),
    dossierModal: document.getElementById('dossier-modal'),
    dossierBody: document.getElementById('dossier-body'),
    readerModal: document.getElementById('reader-modal'),
    readerBody: document.getElementById('reader-body'),
    readerIssueMeta: document.getElementById('reader-issue-meta'),
    readerScroll: document.getElementById('reader-scroll'),
    progressBar: document.getElementById('reading-progress-bar')
  };

  /* -------------------------------------------------------------------
     1. HÀM TIỆN ÍCH NHỎ
     ------------------------------------------------------------------- */
  function escapeHTML(str = '') {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDate(iso) {
    if (!iso || !iso.includes('-')) return iso || '';
    const [y, m, d] = iso.split('-');
    return `${d}/${m}/${y}`;
  }

  function findCharacter(id) {
    return state.characters.find(c => c.id === id);
  }

  function findPost(id) {
    return state.posts.find(p => p.id === id);
  }

  function patchClass(patch = '') {
    if (patch.includes('1.1')) return 'patch-v11';
    if (patch.includes('1.2')) return 'patch-v12';
    return 'patch-starter';
  }

  function saveHomeState({ markFromDetail = false } = {}) {
    try {
      const payload = {
        scrollY: window.scrollY || window.pageYOffset || 0,
        activeSchool: state.activeSchool,
        activeCategory: state.activeCategory,
        searchQuery: state.searchQuery,
        savedAt: Date.now()
      };
      sessionStorage.setItem(HOME_STATE_KEY, JSON.stringify(payload));
      if (markFromDetail) {
        sessionStorage.setItem(FROM_DETAIL_KEY, '1');
      }
    } catch {
      // Bỏ qua nếu trình duyệt chặn sessionStorage
    }
  }

  function readHomeState() {
    try {
      const raw = sessionStorage.getItem(HOME_STATE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : null;
    } catch {
      return null;
    }
  }

  function isBackForwardNavigation() {
    try {
      const entries = performance.getEntriesByType && performance.getEntriesByType('navigation');
      if (entries && entries.length > 0) {
        return entries[0].type === 'back_forward';
      }
      if (performance.navigation) {
        return performance.navigation.type === 2;
      }
    } catch {
      // Bỏ qua nếu trình duyệt không hỗ trợ Navigation Timing API
    }
    return false;
  }

  function prepareRestoreState() {
    let fromDetail = false;
    try {
      fromDetail = sessionStorage.getItem(FROM_DETAIL_KEY) === '1';
    } catch {
      fromDetail = false;
    }

    const shouldRestore = fromDetail || isBackForwardNavigation();
    if (!shouldRestore) {
      try {
        sessionStorage.removeItem(FROM_DETAIL_KEY);
        sessionStorage.removeItem(HOME_STATE_KEY);
      } catch {
        // Bỏ qua nếu trình duyệt chặn sessionStorage
      }
      return;
    }

    const saved = readHomeState();
    if (!saved) {
      try {
        sessionStorage.removeItem(FROM_DETAIL_KEY);
      } catch {}
      return;
    }

    if (typeof saved.activeSchool === 'string' && SCHOOL_FILTERS.includes(saved.activeSchool)) {
      state.activeSchool = saved.activeSchool;
    }
    if (typeof saved.activeCategory === 'string' && CATEGORY_FILTERS.includes(saved.activeCategory)) {
      state.activeCategory = saved.activeCategory;
    }
    if (typeof saved.searchQuery === 'string') {
      state.searchQuery = saved.searchQuery;
      if (el.postSearch) el.postSearch.value = saved.searchQuery;
    }
    if (typeof saved.scrollY === 'number' && saved.scrollY >= 0) {
      pendingRestoreScrollY = saved.scrollY;
      if ('scrollRestoration' in history) {
        try {
          history.scrollRestoration = 'manual';
        } catch {}
      }
    }

    try {
      sessionStorage.removeItem(FROM_DETAIL_KEY);
    } catch {}
  }

  function applyPendingScrollRestore() {
    if (pendingRestoreScrollY === null) return;
    const targetY = pendingRestoreScrollY;
    pendingRestoreScrollY = null;

    const doScroll = () => {
      try {
        window.scrollTo({ top: targetY, left: 0, behavior: 'instant' });
      } catch {
        window.scrollTo(0, targetY);
      }
    };

    requestAnimationFrame(() => {
      doScroll();
      setTimeout(doScroll, 60);
    });
  }

  /* -------------------------------------------------------------------
     2. BỘ TẠO AVATAR SVG PHONG CÁCH PIXEL / ART DECO RIÊNG CHO 15 NHÂN VẬT
     Mẹo chỉnh sửa: Khi thêm nhân vật mới vào data/characters.json,
     bạn có thể thêm cấu hình ngoại hình mới vào object AVATAR_STYLES bên dưới.
     ------------------------------------------------------------------- */
  const AVATAR_STYLES = {
    'freud':      { bg: '#E7DAC6', ray: '#C9BFA9', coat: '#6E5038', shirt: '#F7F1E6', tie: '#3E2D20', hair: '#DCD6CE', hairType: 'side',    skin: '#F0C7A5', beard: 'fullWhite', glasses: 'round',  acc: 'pipe' },
    'jung':       { bg: '#E0E3D1', ray: '#BCC4A3', coat: '#73533B', shirt: '#F5EFE3', tie: '#46372C', hair: '#7D746B', hairType: 'baldTop', skin: '#EBC09D', beard: 'mustache',  glasses: 'round',  acc: 'book' },
    'watson':     { bg: '#D6DFE2', ray: '#AEC0C7', coat: '#F5F4F0', shirt: '#D7DCDF', tie: '#2F363B', hair: '#5A3F2B', hairType: 'neat',    skin: '#F2CCB0', beard: 'none',      glasses: 'none',   acc: 'pocket' },
    'beck':       { bg: '#F1DEC9', ray: '#DFBA96', coat: '#7A614A', shirt: '#FAF6EE', tie: '#6D3E24', hair: '#E5E2DC', hairType: 'full',    skin: '#F2C9A8', beard: 'none',      glasses: 'square', acc: 'bowtie' },
    'rogers':     { bg: '#EDE0CF', ray: '#D3BFA4', coat: '#9B6B3B', shirt: '#F6F0E4', tie: 'none',    hair: '#C9C4BC', hairType: 'bald',    skin: '#F1C5A2', beard: 'none',      glasses: 'rect',   acc: 'smile' },
    'frankl':     { bg: '#E1DDD5', ray: '#C2BBB0', coat: '#A89477', shirt: '#F4EFE5', tie: '#574636', hair: '#5C5650', hairType: 'wave',    skin: '#EBC2A1', beard: 'none',      glasses: 'square', acc: 'collar' },
    'erikson':    { bg: '#E3DCCE', ray: '#C7BAA2', coat: '#546148', shirt: '#E5DFD2', tie: 'none',    hair: '#DCD7CE', hairType: 'fluffy',  skin: '#F0C8A6', beard: 'none',      glasses: 'none',   acc: 'turtle' },
    'anna-freud': { bg: '#EBDBD1', ray: '#D2B5A5', coat: '#6D7B57', shirt: '#FBF5EC', tie: 'none',    hair: '#695C52', hairType: 'bob',     skin: '#F2CCB0', beard: 'none',      glasses: 'none',   acc: 'brooch' },
    'lacan':      { bg: '#D8D9DE', ray: '#B3B6C2', coat: '#2E313B', shirt: '#F5F2EB', tie: '#D96B27', hair: '#C7C5C0', hairType: 'sweep',   skin: '#EEC5A5', beard: 'none',      glasses: 'none',   acc: 'bowtie' },
    'perls':      { bg: '#E9DFCA', ray: '#CCB995', coat: '#8E5B3A', shirt: '#F5EEE0', tie: 'none',    hair: '#D6D0C6', hairType: 'wild',    skin: '#EABFA0', beard: 'fullGray',  glasses: 'round',  acc: 'smile' },
    'piaget':     { bg: '#DFDDD1', ray: '#BEB9A3', coat: '#5E5346', shirt: '#F5EFE3', tie: '#6D7B57', hair: '#E3DFD8', hairType: 'beret',   skin: '#F1C6A6', beard: 'none',      glasses: 'round',  acc: 'pipe' },
    'vygotsky':   { bg: '#DDE1E6', ray: '#B6C0CC', coat: '#49505C', shirt: '#EFEBE2', tie: '#5C4738', hair: '#4A3A2E', hairType: 'neat',    skin: '#EFC9AC', beard: 'none',      glasses: 'none',   acc: 'scarf' },
    'glasser':    { bg: '#E8E3D5', ray: '#CCC2A6', coat: '#4A5D4E', shirt: '#F8F4EC', tie: '#D96B27', hair: '#B8B2A8', hairType: 'side',    skin: '#EFC4A2', beard: 'none',      glasses: 'rect',   acc: 'smile' },
    'seligman':   { bg: '#F2E2CF', ray: '#DEC19E', coat: '#3E4B59', shirt: '#FAF6EE', tie: '#D96B27', hair: '#D2CCC4', hairType: 'short',   skin: '#F0C7A5', beard: 'fullGray',  glasses: 'none',   acc: 'smile' },
    'bowen':      { bg: '#E1DCD4', ray: '#C1B8AA', coat: '#5C4738', shirt: '#F6F1E7', tie: '#6D7B57', hair: '#6A625B', hairType: 'neat',    skin: '#EBC3A2', beard: 'none',      glasses: 'square', acc: 'nodes' }
  };

  function createAvatarSVG(char) {
    if (char && char.avatar) {
      return `<img src="${escapeHTML(char.avatar)}" alt="${escapeHTML(char.name || 'Avatar')}" style="width:100%;height:100%;object-fit:cover;display:block;">`;
    }
    const s = AVATAR_STYLES[char.id] || {
      bg: '#E8DFCF', ray: '#C9BFA9', coat: '#5C4738', shirt: '#FDFBF7',
      tie: '#D96B27', hair: '#4A3F35', hairType: 'neat', skin: '#EFC6A4',
      beard: 'none', glasses: 'round', acc: 'none'
    };

    // Vẽ tóc theo kiểu riêng từng người
    let hairSVG = '';
    if (s.hairType === 'side' || s.hairType === 'neat' || s.hairType === 'short') {
      hairSVG = `<rect x="20" y="12" width="24" height="8" fill="${s.hair}"/><rect x="18" y="16" width="6" height="10" fill="${s.hair}"/><rect x="40" y="16" width="6" height="10" fill="${s.hair}"/>`;
    } else if (s.hairType === 'baldTop') {
      hairSVG = `<rect x="18" y="18" width="6" height="11" fill="${s.hair}"/><rect x="40" y="18" width="6" height="11" fill="${s.hair}"/><rect x="20" y="14" width="24" height="4" fill="${s.hair}" opacity="0.5"/>`;
    } else if (s.hairType === 'bald') {
      hairSVG = `<rect x="18" y="21" width="5" height="9" fill="${s.hair}"/><rect x="41" y="21" width="5" height="9" fill="${s.hair}"/>`;
    } else if (s.hairType === 'full' || s.hairType === 'fluffy' || s.hairType === 'wave') {
      hairSVG = `<rect x="18" y="10" width="28" height="10" fill="${s.hair}"/><rect x="16" y="14" width="6" height="13" fill="${s.hair}"/><rect x="42" y="14" width="6" height="13" fill="${s.hair}"/>`;
    } else if (s.hairType === 'bob') {
      hairSVG = `<rect x="18" y="11" width="28" height="9" fill="${s.hair}"/><rect x="15" y="16" width="7" height="22" fill="${s.hair}"/><rect x="42" y="16" width="7" height="22" fill="${s.hair}"/>`;
    } else if (s.hairType === 'sweep') {
      hairSVG = `<rect x="20" y="11" width="26" height="8" fill="${s.hair}"/><rect x="18" y="15" width="5" height="11" fill="${s.hair}"/><rect x="41" y="15" width="5" height="11" fill="${s.hair}"/>`;
    } else if (s.hairType === 'wild') {
      hairSVG = `<rect x="16" y="11" width="32" height="9" fill="${s.hair}"/><rect x="14" y="16" width="7" height="14" fill="${s.hair}"/><rect x="43" y="16" width="7" height="14" fill="${s.hair}"/>`;
    } else if (s.hairType === 'beret') {
      hairSVG = `<rect x="16" y="10" width="32" height="8" rx="3" fill="#3B3A36"/><rect x="28" y="6" width="4" height="4" fill="#3B3A36"/><rect x="18" y="18" width="5" height="10" fill="${s.hair}"/><rect x="41" y="18" width="5" height="10" fill="${s.hair}"/>`;
    }

    // Râu
    let beardSVG = '';
    if (s.beard === 'fullWhite') {
      beardSVG = `<rect x="21" y="33" width="22" height="9" fill="#EAE6DF"/><rect x="24" y="40" width="16" height="4" fill="#EAE6DF"/>`;
    } else if (s.beard === 'fullGray') {
      beardSVG = `<rect x="21" y="33" width="22" height="8" fill="#CBC5BB"/><rect x="24" y="39" width="16" height="4" fill="#CBC5BB"/>`;
    } else if (s.beard === 'mustache') {
      beardSVG = `<rect x="26" y="32" width="12" height="4" fill="#59473A"/>`;
    }

    // Kính
    let glassesSVG = '';
    if (s.glasses === 'round') {
      glassesSVG = `<rect x="22" y="24" width="8" height="7" rx="3" fill="none" stroke="#2B2623" stroke-width="2"/><rect x="34" y="24" width="8" height="7" rx="3" fill="none" stroke="#2B2623" stroke-width="2"/><line x1="30" y1="27" x2="34" y2="27" stroke="#2B2623" stroke-width="2"/>`;
    } else if (s.glasses === 'square' || s.glasses === 'rect') {
      glassesSVG = `<rect x="22" y="24" width="9" height="6" fill="none" stroke="#2B2623" stroke-width="2"/><rect x="33" y="24" width="9" height="6" fill="none" stroke="#2B2623" stroke-width="2"/><line x1="31" y1="27" x2="33" y2="27" stroke="#2B2623" stroke-width="2"/>`;
    }

    // Phụ kiện đặc trưng
    let accSVG = '';
    if (s.acc === 'pipe') {
      accSVG = `<line x1="38" y1="36" x2="49" y2="39" stroke="#5A3924" stroke-width="2.5"/><rect x="47" y="34" width="5" height="6" fill="#462B1A"/>`;
    } else if (s.acc === 'bowtie') {
      accSVG = `<polygon points="26,44 32,47 26,50" fill="${s.tie}"/><polygon points="38,44 32,47 38,50" fill="${s.tie}"/><rect x="30" y="45.5" width="4" height="3" fill="#252322"/>`;
    } else if (s.acc === 'book') {
      accSVG = `<rect x="41" y="44" width="12" height="14" fill="#6D4C35" stroke="#252322" stroke-width="1.5"/><rect x="43" y="46" width="8" height="10" fill="#F6F1E7"/>`;
    } else if (s.acc === 'brooch') {
      accSVG = `<circle cx="32" cy="46" r="3" fill="#D96B27" stroke="#FDFBF7" stroke-width="1"/>`;
    } else if (s.acc === 'scarf') {
      accSVG = `<rect x="22" y="42" width="20" height="5" fill="#D96B27"/><rect x="34" y="47" width="6" height="10" fill="#D96B27"/>`;
    } else if (s.acc === 'turtle') {
      accSVG = `<rect x="25" y="41" width="14" height="6" fill="${s.shirt}"/>`;
    } else if (s.acc === 'nodes') {
      accSVG = `<circle cx="10" cy="14" r="2.2" fill="#D96B27"/><circle cx="54" cy="14" r="2.2" fill="#6D7B57"/><line x1="12" y1="14" x2="20" y2="20" stroke="#5C4738" stroke-width="1" stroke-dasharray="2 2"/><line x1="52" y1="14" x2="44" y2="20" stroke="#5C4738" stroke-width="1" stroke-dasharray="2 2"/>`;
    }

    const mouthSVG = s.acc === 'smile'
      ? `<path d="M27 35 Q32 39 37 35" fill="none" stroke="#5C3B28" stroke-width="2" stroke-linecap="round"/>`
      : `<rect x="28" y="35" width="8" height="2" fill="#7A523B"/>`;

    const tieSVG = s.tie !== 'none' && s.acc !== 'bowtie'
      ? `<rect x="30" y="45" width="4" height="14" fill="${s.tie}"/>`
      : '';

    return `
      <svg viewBox="0 0 64 64" shape-rendering="geometricPrecision" aria-hidden="true">
        <rect width="64" height="64" fill="${s.bg}"/>
        <!-- Họa tiết Art Deco tia sáng nền -->
        <polygon points="32,32 0,0 18,0" fill="${s.ray}" opacity="0.45"/>
        <polygon points="32,32 46,0 64,0" fill="${s.ray}" opacity="0.45"/>
        <rect x="3" y="3" width="58" height="58" fill="none" stroke="${s.ray}" stroke-width="1.5"/>
        <!-- Vai & Áo -->
        <rect x="13" y="43" width="38" height="21" rx="4" fill="${s.coat}"/>
        <polygon points="24,43 40,43 32,57" fill="${s.shirt}"/>
        ${tieSVG}
        <!-- Cổ -->
        <rect x="28" y="38" width="8" height="7" fill="${s.skin}"/>
        <!-- Tai -->
        <rect x="18" y="25" width="4" height="7" fill="${s.skin}"/>
        <rect x="42" y="25" width="4" height="7" fill="${s.skin}"/>
        <!-- Khuôn mặt -->
        <rect x="21" y="16" width="22" height="24" rx="4" fill="${s.skin}"/>
        <!-- Tóc -->
        ${hairSVG}
        <!-- Mắt -->
        <rect x="25" y="26" width="3" height="3.5" fill="#252322"/>
        <rect x="36" y="26" width="3" height="3.5" fill="#252322"/>
        <!-- Mũi nhẹ -->
        <rect x="31" y="29" width="2" height="3" fill="#C99978"/>
        <!-- Râu / Miệng -->
        ${beardSVG}
        ${s.beard === 'none' || s.beard === 'mustache' ? mouthSVG : ''}
        <!-- Kính & Phụ kiện -->
        ${glassesSVG}
        ${accSVG}
      </svg>
    `;
  }

  /* -------------------------------------------------------------------
     3. CHẾ ĐỘ MÀU: GIẤY BÁO ẤM (mặc định) / ĐÊM NOIR (lưu localStorage)
     ------------------------------------------------------------------- */
  function initTheme() {
    const saved = localStorage.getItem('psychill_theme') || 'light';
    setTheme(saved);
  }

  function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('psychill_theme', theme);
    el.themeLabel.textContent = theme === 'noir' ? 'Giấy báo ấm' : 'Đêm Noir';
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    setTheme(current === 'noir' ? 'light' : 'noir');
  }

  // Bật / tắt thanh header bar thủ công (lưu trạng thái vào localStorage)
  function setBarHidden(isHidden) {
    document.body.classList.toggle('bar-hidden', isHidden);
    if (el.barShowBtn) el.barShowBtn.hidden = !isHidden;
    if (isHidden && el.mobileNav) {
      el.mobileNav.hidden = true;
      el.menuToggle.setAttribute('aria-expanded', 'false');
    }
    try {
      localStorage.setItem('psychill_bar_hidden', isHidden ? '1' : '0');
    } catch {
      // Bỏ qua nếu trình duyệt chặn localStorage
    }
  }

  function initBarState() {
    let saved = false;
    try {
      saved = localStorage.getItem('psychill_bar_hidden') === '1';
    } catch {
      saved = false;
    }
    setBarHidden(saved);
  }

  /* -------------------------------------------------------------------
     4. FALLBACK BANNER NẾU ASSETS/COVER.PNG CHƯA CÓ HOẶC BỊ LỖI
     ------------------------------------------------------------------- */
  function initCoverFallback() {
    const showFallback = () => {
      el.coverImg.hidden = true;
      el.coverFallback.hidden = false;
    };
    el.coverImg.addEventListener('error', showFallback);
    if (el.coverImg.complete && el.coverImg.naturalWidth === 0) {
      showFallback();
    }
  }

  /* -------------------------------------------------------------------
     5. RENDER BỘ SƯU TẬP NHÂN VẬT (ROSTER 15 THẺ)
     ------------------------------------------------------------------- */
  function renderSchoolFilters() {
    el.schoolFilters.innerHTML = SCHOOL_FILTERS.map(school => {
      const count = school === 'Tất cả'
        ? state.characters.length
        : state.characters.filter(c => c.school === school).length;
      const active = state.activeSchool === school ? 'active' : '';
      return `
        <button type="button" class="school-chip ${active}" data-school="${escapeHTML(school)}" aria-pressed="${state.activeSchool === school}">
          ${escapeHTML(school)} <span style="opacity:0.65;">(${count})</span>
        </button>
      `;
    }).join('');

    el.schoolFilters.querySelectorAll('.school-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        state.activeSchool = btn.dataset.school;
        renderSchoolFilters();
        renderRoster();
      });
    });
  }

  function renderRoster() {
    const list = state.activeSchool === 'Tất cả'
      ? state.characters
      : state.characters.filter(c => c.school === state.activeSchool);

    el.rosterSummary.textContent = `HIỂN THỊ ${list.length} / ${state.characters.length} HỒ SƠ`;

    el.rosterGrid.innerHTML = list.map(c => `
      <a class="char-card" href="nhan-vat/${escapeHTML(c.id)}.html" data-char-id="${escapeHTML(c.id)}" aria-label="Mở hồ sơ mật của ${escapeHTML(c.name)}">
        <span class="patch-badge ${patchClass(c.patch)}">${escapeHTML(c.patch)}</span>
        <div class="char-head">
          <div class="char-avatar-frame">${createAvatarSVG(c)}</div>
          <div class="char-info">
            <span class="char-school-badge">${escapeHTML(c.school)}</span>
            <h3 class="char-name">${escapeHTML(c.name)}</h3>
            <span class="char-era">${escapeHTML(c.era)}</span>
          </div>
        </div>
        <p class="char-quote">“${escapeHTML(c.quote)}”</p>
        <div class="char-footer-cta">
          <span>[MỞ HỒ SƠ MẬT]</span>
          <span>→</span>
        </div>
      </a>
    `).join('');

    el.rosterGrid.querySelectorAll('.char-card').forEach(card => {
      card.addEventListener('click', () => saveHomeState({ markFromDetail: true }));
    });
  }

  /* -------------------------------------------------------------------
     6. RENDER KHO BÀI VIẾT + TÌM KIẾM + LỌC CHUYÊN MỤC
     ------------------------------------------------------------------- */
  function renderCategoryFilters() {
    el.categoryFilters.innerHTML = CATEGORY_FILTERS.map(cat => {
      const active = state.activeCategory === cat ? 'active' : '';
      return `
        <button type="button" class="stamp-chip ${active}" data-cat="${escapeHTML(cat)}" aria-pressed="${state.activeCategory === cat}">
          ${escapeHTML(cat)}
        </button>
      `;
    }).join('');

    el.categoryFilters.querySelectorAll('.stamp-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        state.activeCategory = btn.dataset.cat;
        renderCategoryFilters();
        renderPosts();
      });
    });
  }

  function renderPosts() {
    const q = state.searchQuery.trim().toLowerCase();
    const filtered = state.posts.filter(post => {
      if (state.activeCategory !== 'Tất cả' && post.category !== state.activeCategory) {
        return false;
      }
      if (q) {
        const relatedNames = (post.relatedCharacters || [])
          .map(id => {
            const c = findCharacter(id);
            return c ? `${c.name} ${c.school}` : '';
          })
          .join(' ');
        const haystack = [
          post.title,
          post.excerpt,
          post.category,
          post.author,
          ...(post.tags || []),
          relatedNames
        ].join(' ').toLowerCase();
        return haystack.includes(q);
      }
      return true;
    }).sort((a, b) => b.date.localeCompare(a.date));

    el.postsStatus.textContent = q || state.activeCategory !== 'Tất cả'
      ? `TÌM THẤY ${filtered.length} BẢN TIN PHÙ HỢP`
      : `TỔNG CỘNG ${filtered.length} SỐ BÁO ĐÃ XUẤT BẢN`;

    if (filtered.length === 0) {
      el.postsGrid.innerHTML = '';
      el.postsEmpty.hidden = false;
      return;
    }

    el.postsEmpty.hidden = true;
    el.postsGrid.innerHTML = filtered.map(post => {
      const isExp = post.category === 'Hoạt động trải nghiệm';
      return `
        <a class="post-card" href="bai-viet/${escapeHTML(post.id)}.html" data-post-id="${escapeHTML(post.id)}" aria-label="Đọc bài viết: ${escapeHTML(post.title)}">
          <div class="post-card-meta">
            <span class="category-stamp ${isExp ? 'is-exp' : ''}">${escapeHTML(post.category)}</span>
            <span class="post-issue">${escapeHTML(post.issue || formatDate(post.date))}</span>
          </div>
          <h3>${escapeHTML(post.title)}</h3>
          <p class="post-excerpt">${escapeHTML(post.excerpt)}</p>
          <div class="post-tags">
            ${(post.tags || []).map(tag => `<span class="tag-pill">#${escapeHTML(tag)}</span>`).join('')}
          </div>
          <div class="post-card-footer">
            <span>${formatDate(post.date)} • ${post.readTime} phút đọc</span>
            <span class="post-read-cta">ĐỌC BÀI →</span>
          </div>
        </a>
      `;
    }).join('');

    el.postsGrid.querySelectorAll('.post-card').forEach(card => {
      card.addEventListener('click', () => saveHomeState({ markFromDetail: true }));
    });
  }

  /* -------------------------------------------------------------------
     7. MODAL HỒ SƠ MẬT (CHARACTER DOSSIER)
     ------------------------------------------------------------------- */
  function openModal(modal) {
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeModal(modal) {
    modal.hidden = true;
    if (el.dossierModal.hidden && el.readerModal.hidden) {
      document.body.style.overflow = '';
    }
  }

  function openDossier(charId) {
    const c = findCharacter(charId);
    if (!c) return;

    // Tìm các bài viết liên quan (gộp từ character.relatedPosts và post.relatedCharacters)
    const related = state.posts.filter(p =>
      (c.relatedPosts || []).includes(p.id) || (p.relatedCharacters || []).includes(c.id)
    );

    el.dossierBody.innerHTML = `
      <div class="dossier-stamp-row">
        <span class="classified-stamp">HỒ SƠ MẬT • CLASSIFIED</span>
        <span class="patch-badge ${patchClass(c.patch)}" style="position:static;">${escapeHTML(c.patch)}</span>
        <span class="pixel-meta" style="color:var(--ink-muted);">MÃ: ${escapeHTML(c.code)}</span>
      </div>

      <div class="dossier-head">
        <div class="dossier-avatar">${createAvatarSVG(c)}</div>
        <div>
          <span class="char-school-badge">${escapeHTML(c.school)}</span>
          <h2 id="dossier-title">${escapeHTML(c.name)}</h2>
          <span class="char-era">${escapeHTML(c.era)}</span>
          <blockquote class="dossier-quote">“${escapeHTML(c.quote)}”</blockquote>
        </div>
      </div>

      <div class="dossier-block">
        <h3>Tiểu sử ngắn</h3>
        <p style="margin:0;">${escapeHTML(c.bio)}</p>
      </div>

      <div class="dossier-block">
        <h3>Bộ kỹ năng / Lý thuyết cốt lõi</h3>
        <div class="skills-grid">
          ${(c.skills || []).map(sk => `
            <div class="skill-slot">
              <span class="skill-key">${escapeHTML(sk.key)}</span>
              <strong>${escapeHTML(sk.name)}</strong>
              <p>${escapeHTML(sk.desc)}</p>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="dossier-block">
        <h3>Fun fact ngoài lề</h3>
        <div class="funfact-box">${escapeHTML(c.funFact)}</div>
      </div>

      <div class="dossier-block">
        <h3>Nguồn tham khảo</h3>
        <ul class="ref-list">
          ${(c.references || []).map(ref => `<li>${escapeHTML(ref)}</li>`).join('')}
        </ul>
      </div>

      <div class="dossier-block">
        <h3>Bài viết liên quan</h3>
        ${related.length
          ? `<div class="related-list">
              ${related.map(p => `
                <button type="button" class="related-link" data-jump-post="${escapeHTML(p.id)}">
                  <span><strong>${escapeHTML(p.title)}</strong><br><small style="color:var(--ink-muted);">${escapeHTML(p.category)} • ${formatDate(p.date)}</small></span>
                  <span class="post-read-cta">→</span>
                </button>
              `).join('')}
            </div>`
          : `<p style="margin:0;color:var(--ink-muted);font-size:0.9rem;">[Placeholder] Chưa có bài viết gắn với ${escapeHTML(c.name)}. Bạn có thể thêm <code>"${escapeHTML(c.id)}"</code> vào <code>relatedCharacters</code> của bài viết mới trong <code>data/posts.json</code>.</p>`}
      </div>
    `;

    el.dossierBody.querySelectorAll('[data-jump-post]').forEach(btn => {
      btn.addEventListener('click', () => {
        closeModal(el.dossierModal);
        openReader(btn.dataset.jumpPost);
      });
    });

    el.dossierModal.querySelector('.modal-scroll').scrollTop = 0;
    openModal(el.dossierModal);
  }

  /* -------------------------------------------------------------------
     8. MODAL TRÌNH ĐỌC BÀI VIẾT + THANH TIẾN ĐỘ CUỘN
     ------------------------------------------------------------------- */
  function openReader(postId) {
    const post = findPost(postId);
    if (!post) return;

    const isExp = post.category === 'Hoạt động trải nghiệm';
    el.readerIssueMeta.textContent = post.issue || `PSYCHILL • ${formatDate(post.date)}`;

    const contentHTML = (post.content || []).map(block => {
      if (block.type === 'h3') return `<h3>${escapeHTML(block.text)}</h3>`;
      if (block.type === 'quote') return `<blockquote>“${escapeHTML(block.text)}”</blockquote>`;
      if (block.type === 'list') {
        return `<ul>${(block.items || []).map(item => `<li>${escapeHTML(item)}</li>`).join('')}</ul>`;
      }
      return `<p>${escapeHTML(block.text)}</p>`;
    }).join('');

    const relatedChars = (post.relatedCharacters || []).map(findCharacter).filter(Boolean);

    el.readerBody.innerHTML = `
      <div class="reader-meta">
        <span class="category-stamp ${isExp ? 'is-exp' : ''}">${escapeHTML(post.category)}</span>
        <span>${formatDate(post.date)}</span>
        <span>•</span>
        <span>${escapeHTML(post.author || 'PsyChill')}</span>
        <span>•</span>
        <span>${post.readTime} phút đọc</span>
      </div>

      <h2 id="reader-title">${escapeHTML(post.title)}</h2>
      <p class="reader-lead">${escapeHTML(post.excerpt)}</p>

      <div class="reader-prose">${contentHTML}</div>

      ${relatedChars.length ? `
      <div class="reader-related-chars">
        <span class="pixel-meta" style="color:var(--ink-muted);">NHÂN VẬT LIÊN QUAN:</span>
        ${relatedChars.map(c => `
          <button type="button" class="reader-char-btn" data-jump-char="${escapeHTML(c.id)}">
            ${escapeHTML(c.name)} →
          </button>
        `).join('')}
      </div>` : ''}

      <div class="reader-refs">
        <h4>NGUỒN &amp; TÀI LIỆU THAM KHẢO</h4>
        <ul class="ref-list">
          ${(post.references || ['[Placeholder] Cập nhật nguồn tham khảo cho bài viết tại đây.']).map(r => `<li>${escapeHTML(r)}</li>`).join('')}
        </ul>
      </div>
    `;

    el.readerBody.querySelectorAll('[data-jump-char]').forEach(btn => {
      btn.addEventListener('click', () => {
        closeModal(el.readerModal);
        openDossier(btn.dataset.jumpChar);
      });
    });

    el.readerScroll.scrollTop = 0;
    el.progressBar.style.width = '0%';
    openModal(el.readerModal);
  }

  /* -------------------------------------------------------------------
     9. GẮN SỰ KIỆN
     ------------------------------------------------------------------- */
  function bindEvents() {
    el.themeToggle.addEventListener('click', toggleTheme);
    if (el.barHideBtn) el.barHideBtn.addEventListener('click', () => setBarHidden(true));
    if (el.barShowBtn) el.barShowBtn.addEventListener('click', () => setBarHidden(false));

    el.menuToggle.addEventListener('click', () => {
      const willOpen = el.mobileNav.hidden;
      el.mobileNav.hidden = !willOpen;
      el.menuToggle.setAttribute('aria-expanded', String(willOpen));
    });

    el.mobileNav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        el.mobileNav.hidden = true;
        el.menuToggle.setAttribute('aria-expanded', 'false');
      });
    });

    el.postSearch.addEventListener('input', () => {
      state.searchQuery = el.postSearch.value;
      renderPosts();
    });

    el.resetPostsBtn.addEventListener('click', () => {
      state.activeCategory = 'Tất cả';
      state.searchQuery = '';
      el.postSearch.value = '';
      renderCategoryFilters();
      renderPosts();
    });

    // Thanh tiến độ đọc bài viết theo độ cuộn
    el.readerScroll.addEventListener('scroll', () => {
      const { scrollTop, scrollHeight, clientHeight } = el.readerScroll;
      const scrollable = scrollHeight - clientHeight;
      const percent = scrollable > 0 ? Math.min(100, (scrollTop / scrollable) * 100) : 100;
      el.progressBar.style.width = `${percent}%`;
    });

    // Đóng modal bằng nút ✕ hoặc click nền tối
    document.querySelectorAll('[data-close-modal]').forEach(btn => {
      btn.addEventListener('click', () => {
        closeModal(document.getElementById(btn.dataset.closeModal));
      });
    });

    [el.dossierModal, el.readerModal].forEach(modal => {
      modal.addEventListener('click', e => {
        if (e.target === modal) closeModal(modal);
      });
    });

    // Lưu lại vị trí cuộn cuối cùng khi rời trang chủ sang trang chi tiết
    window.addEventListener('pagehide', () => {
      try {
        if (sessionStorage.getItem(FROM_DETAIL_KEY) === '1') {
          saveHomeState({ markFromDetail: true });
        }
      } catch {
        // Bỏ qua nếu trình duyệt chặn sessionStorage
      }
    });

    // Khôi phục lại vị trí cuộn và trạng thái khi quay lại từ bfcache
    window.addEventListener('pageshow', e => {
      if (!e.persisted) return;
      let fromDetail = false;
      try {
        fromDetail = sessionStorage.getItem(FROM_DETAIL_KEY) === '1';
      } catch {}
      const saved = readHomeState();
      if (saved && (fromDetail || isBackForwardNavigation())) {
        if (typeof saved.activeSchool === 'string' && SCHOOL_FILTERS.includes(saved.activeSchool)) {
          state.activeSchool = saved.activeSchool;
        }
        if (typeof saved.activeCategory === 'string' && CATEGORY_FILTERS.includes(saved.activeCategory)) {
          state.activeCategory = saved.activeCategory;
        }
        if (typeof saved.searchQuery === 'string') {
          state.searchQuery = saved.searchQuery;
          if (el.postSearch) el.postSearch.value = saved.searchQuery;
        }
        renderSchoolFilters();
        renderRoster();
        renderCategoryFilters();
        renderPosts();
        if (typeof saved.scrollY === 'number' && saved.scrollY >= 0) {
          pendingRestoreScrollY = saved.scrollY;
          applyPendingScrollRestore();
        }
        try {
          sessionStorage.removeItem(FROM_DETAIL_KEY);
        } catch {}
      }
    });

    // Đóng modal bằng phím Escape
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        if (!el.readerModal.hidden) closeModal(el.readerModal);
        else if (!el.dossierModal.hidden) closeModal(el.dossierModal);
      }
    });
  }

  /* -------------------------------------------------------------------
     10. TẢI DỮ LIỆU JSON & KHỞI CHẠY
     ------------------------------------------------------------------- */
  function showLoadError(err) {
    console.warn('Không thể tải dữ liệu JSON:', err);
    const isFileProtocol = window.location.protocol === 'file:';
    const message = isFileProtocol
      ? 'Vui lòng mở bằng Live Server để tải dữ liệu bài viết'
      : 'Không thể tải dữ liệu từ thư mục data/';
    const detail = isFileProtocol
      ? 'Trình duyệt chặn đọc file JSON khi mở trực tiếp qua đường dẫn file://. Hãy mở project bằng VS Code Live Server hoặc một web server cục bộ (http://localhost).'
      : 'Vui lòng kiểm tra lại kết nối hoặc đảm bảo các file data/posts.json và data/characters.json tồn tại và đúng định dạng JSON.';

    if (el.rosterSummary) el.rosterSummary.textContent = 'CHƯA TẢI ĐƯỢC HỒ SƠ';
    if (el.postsStatus) el.postsStatus.textContent = 'CHƯA TẢI ĐƯỢC BÀI VIẾT';
    if (el.postsEmpty) el.postsEmpty.hidden = true;

    if (el.rosterGrid) {
      el.rosterGrid.innerHTML = `
        <div class="empty-box" style="grid-column: 1 / -1;">
          <p class="pixel-meta">CHƯA TẢI ĐƯỢC DỮ LIỆU NHÂN VẬT</p>
          <h3>${escapeHTML(message)}</h3>
          <p>${escapeHTML(detail)}</p>
        </div>
      `;
    }

    if (el.postsGrid) {
      el.postsGrid.innerHTML = `
        <div class="empty-box" style="grid-column: 1 / -1;">
          <p class="pixel-meta">CHƯA TẢI ĐƯỢC DỮ LIỆU BÀI VIẾT</p>
          <h3>${escapeHTML(message)}</h3>
          <p>${escapeHTML(detail)}</p>
        </div>
      `;
    }
  }

  async function loadData() {
    try {
      const [charRes, postRes] = await Promise.all([
        fetch('data/characters.json', { cache: 'no-store' }),
        fetch('data/posts.json', { cache: 'no-store' })
      ]);
      if (!charRes.ok || !postRes.ok) {
        throw new Error(`HTTP error (characters: ${charRes.status}, posts: ${postRes.status})`);
      }
      const charData = await charRes.json();
      const postData = await postRes.json();
      const charList = Array.isArray(charData) ? charData : (charData && charData.characters);
      const postList = Array.isArray(postData) ? postData : (postData && postData.posts);
      state.characters = Array.isArray(charList) ? charList : [];
      state.posts = Array.isArray(postList) ? postList : [];

      renderSchoolFilters();
      renderRoster();
      renderCategoryFilters();
      renderPosts();
      applyPendingScrollRestore();
    } catch (err) {
      state.characters = [];
      state.posts = [];
      showLoadError(err);
    }
  }

  function init() {
    prepareRestoreState();
    initTheme();
    initBarState();
    initCoverFallback();
    bindEvents();
    loadData();
  }

  init();
})();
