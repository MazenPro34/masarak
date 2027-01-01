'use strict';

(() => {
  const TOKEN_KEY = 'masarak_token';
  const THEME_KEY = 'masarak_theme';

  // Clean monochrome Lucide-style SVG icons
  const ICONS = {
    home: '<path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/>',
    compass: '<circle cx="12" cy="12" r="9"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
    folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 20a8 8 0 0 1 16 0"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-6.5 0-10-7-10-7a21.8 21.8 0 0 1 5.06-5.94M9.9 4.24A10.94 10.94 0 0 1 12 5c6.5 0 10 7 10 7a21.8 21.8 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/>',
    fingerprint: '<path d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 0 0 8 11a4 4 0 1 1 8 0c0 1.017-.07 2.019-.203 3m-2.118 6.844A21.88 21.88 0 0 0 15.171 17m3.839 1.132c.645-2.266.99-4.659.99-7.132A8 8 0 0 0 8 4.07M3 15.364c.64-1.319 1-2.8 1-4.364 0-1.457.39-2.823 1.07-4"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><polyline points="3 7 12 13 21 7"/>',
    at: '<circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-3.92 7.94"/>',
    globe: '<circle cx="12" cy="12" r="9"/><line x1="3" y1="12" x2="21" y2="12"/><path d="M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    arrowLeft: '<line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>',
    arrowRight: '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>',
    external: '<path d="M15 3h6v6"/><path d="M10 14L21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    qr: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v3M14 20h3M20 20h1"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2"/>',
    moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
    plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
    x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
    trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',
    wand: '<path d="M15 4V2M15 16v-2M8 9h2M20 9h2M17.8 11.8L19 13M17.8 6.2L19 5M3 21l9-9M12.2 6.2L11 5"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    cpu: '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/>',
    smartphone: '<rect x="6" y="2" width="12" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>',
    fileText: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
  };

  function trackIconName(slug) {
    if (slug === 'ai-engineering') return 'cpu';
    if (slug === 'cybersecurity') return 'shield';
    if (slug === 'web-development') return 'globe';
    if (slug === 'mobile-apps') return 'smartphone';
    return 'compass';
  }

  function icon(name, cls = 'icon') {
    const body = ICONS[name] || '';
    return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  }

  function hydrateStaticIcons() {
    document.querySelectorAll('[data-icon]').forEach((el) => {
      const name = el.getAttribute('data-icon');
      el.innerHTML = icon(name);
    });
    ['closeCustomModal', 'closeQrModal', 'closeInfoModal', 'closeShareModal', 'closeCertModal'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = icon('x');
    });
    updateThemeButtons();
  }

  function updateThemeButtons() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const b1 = document.getElementById('themeToggleBtn');
    if (b1) b1.innerHTML = icon(isDark ? 'sun' : 'moon');
    const authIcon = document.getElementById('authThemeIcon');
    const authText = document.getElementById('authThemeText');
    if (authIcon) authIcon.innerHTML = icon(isDark ? 'sun' : 'moon');
    if (authText) authText.textContent = isDark ? 'الوضع الفاتح' : 'الوضع الداكن';
  }

  const state = {
    token: localStorage.getItem(TOKEN_KEY) || '',
    user: null,
    stats: null,
    portfolioUrl: '',
    tracks: [],
    myProjects: [],
    selectedTrackId: null,
    selectedRegTrackId: null,
    view: 'dashboard', // dashboard | tracks | workspace | portfolio | profile
    profileTab: 'account', // account | admin
    workspaceTab: 'checklist', // checklist | publish
    activeProject: null,
    projectsFilter: 'all',
    qrCache: null,
    adminStats: null,
    adminSettings: null,
    shareData: null,
    shareLang: 'ar',
    certData: null,
    cloudStatus: null,
    community: [],
  };

  function esc(val) {
    return String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function levelLabel(level) {
    if (level === 'intermediate') return 'متوسط';
    if (level === 'advanced') return 'متقدم';
    return 'مبتدئ';
  }

  function statusTag(status) {
    if (status === 'completed') return '<span class="tag tag-success">مُنجز</span>';
    if (status === 'in_progress') return '<span class="tag tag-warn">جاري</span>';
    return '<span class="tag">جديد</span>';
  }

  function toast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const el = document.createElement('div');
    el.className = `toast ${type === 'success' ? 'toast-success' : type === 'error' ? 'toast-error' : ''}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.2s ease';
      setTimeout(() => el.remove(), 220);
    }, 3000);
  }

  function applyTheme(theme) {
    const clean = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', clean);
    localStorage.setItem(THEME_KEY, clean);
    updateThemeButtons();
  }

  async function setTheme(theme) {
    applyTheme(theme);
    if (state.user) {
      try {
        await api('/api/me', {
          method: 'PUT',
          body: JSON.stringify({ theme_preference: theme }),
        });
        state.user.theme_preference = theme;
      } catch {
        // already applied locally
      }
    }
  }

  async function toggleTheme() {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    await setTheme(next);
  }

  async function api(url, options = {}) {
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    if (state.token) {
      headers.Authorization = `Bearer ${state.token}`;
    }
    const res = await fetch(url, { ...options, headers });
    let data = {};
    try {
      data = await res.json();
    } catch {
      data = {};
    }
    if (!res.ok) {
      throw new Error(data.error || `حدث خطأ غير متوقع (${res.status})`);
    }
    return data;
  }

  function saveAuth(data) {
    if (data.token) {
      state.token = data.token;
      localStorage.setItem(TOKEN_KEY, data.token);
    }
    state.user = data.user;
    state.stats = data.stats;
    state.portfolioUrl = data.portfolio_url || window.MasarakStore.portfolioUrlFor(data.user.username);
    if (data.user.theme_preference && !localStorage.getItem(THEME_KEY)) {
      applyTheme(data.user.theme_preference);
    }
  }

  function clearAuth() {
    state.token = '';
    state.user = null;
    state.stats = null;
    state.activeProject = null;
    state.qrCache = null;
    localStorage.removeItem(TOKEN_KEY);
  }

  function showAuthView() {
    document.getElementById('authView').classList.remove('hidden');
    document.getElementById('appShell').classList.add('hidden');
    renderRegTrackPicker();
  }

  function showAppShell() {
    document.getElementById('authView').classList.add('hidden');
    document.getElementById('appShell').classList.remove('hidden');
    updateChrome();
  }

  function updateChrome() {
    if (!state.user) return;
    const initials = (state.user.name || state.user.username || 'M').trim().slice(0, 1).toUpperCase();
    document.getElementById('sidebarAvatar').textContent = initials;
    document.getElementById('sidebarUserName').textContent = state.user.name;
    document.getElementById('sidebarUserHandle').textContent = `@${state.user.username}`;
    const portLink = document.getElementById('topbarPortfolioLink');
    if (portLink) portLink.href = `./portfolio.html?u=${state.user.username}`;

    const activeNav = state.view === 'workspace' ? 'tracks' : state.view;
    document.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-nav') === activeNav);
    });

    const titles = {
      dashboard: 'الرئيسية',
      tracks: 'المسارات',
      workspace: 'مساحة المشروع',
      portfolio: 'معرضي',
      profile: 'حسابي',
    };
    document.getElementById('topbarTitle').textContent = titles[state.view] || 'مسارك';
  }

  async function refreshTracks() {
    const res = await api('/api/tracks');
    state.tracks = res.tracks || [];
    if (!state.selectedTrackId && state.tracks.length) {
      state.selectedTrackId = (state.user && state.user.active_track_id) || state.tracks[0].id;
    }
    if (!state.selectedRegTrackId && state.tracks.length) {
      state.selectedRegTrackId = state.tracks[0].id;
    }
    renderRegTrackPicker();
  }

  async function refreshMe() {
    const res = await api('/api/me');
    state.user = res.user;
    state.stats = res.stats;
    state.portfolioUrl = res.portfolio_url || window.MasarakStore.portfolioUrlFor(res.user.username);
    updateChrome();
  }

  async function refreshMyProjects() {
    const res = await api('/api/my-projects');
    state.myProjects = res.projects || [];
  }

  function renderRegTrackPicker() {
    const el = document.getElementById('regTrackPicker');
    if (!el || !state.tracks.length) return;
    el.innerHTML = state.tracks
      .map((t) => {
        const active = Number(state.selectedRegTrackId) === Number(t.id);
        return `<button type="button" class="track-pick-btn ${active ? 'active' : ''}" data-pick-track="${t.id}">${esc(t.name_ar)}</button>`;
      })
      .join('');
    el.querySelectorAll('[data-pick-track]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedRegTrackId = Number(btn.getAttribute('data-pick-track'));
        renderRegTrackPicker();
      });
    });
  }

  // ---------- Navigation ----------
  let _fromPopState = false;
  function pushNavHistory(view, opts = {}) {
    if (_fromPopState) return;
    try {
      const hash = view === 'workspace' && opts.templateId
        ? `#workspace-${opts.templateId}`
        : `#${view}`;
      history.pushState({ view, opts }, '', hash);
    } catch {
      // ignore on restricted origins
    }
  }

  async function navigate(view, opts = {}) {
    state.view = view;
    pushNavHistory(view, opts);
    updateChrome();
    const content = document.getElementById('mainContent');
    window.scrollTo({ top: 0 });

    if (view === 'dashboard') {
      await Promise.all([refreshMe(), refreshTracks()]);
      renderDashboard();
    } else if (view === 'tracks') {
      await Promise.all([refreshMe(), refreshTracks()]);
      renderTracks();
    } else if (view === 'workspace' && opts.templateId) {
      state.workspaceTab = opts.tab || 'checklist';
      content.innerHTML = '<div class="card" style="color:var(--ink-secondary);">جاري التحميل...</div>';
      const res = await api(`/api/projects/${opts.templateId}`);
      state.activeProject = res.project;
      renderWorkspace();
    } else if (view === 'portfolio') {
      await Promise.all([refreshMe(), refreshMyProjects(), refreshTracks()]);
      renderPortfolio();
    } else if (view === 'profile') {
      if (opts.profileTab) state.profileTab = opts.profileTab;
      await Promise.all([refreshMe(), refreshTracks()]);
      if (state.user.role === 'admin' && state.profileTab === 'admin') {
        try {
          const [st, cfg] = await Promise.all([
            api('/api/admin/stats'),
            api('/api/admin/settings'),
          ]);
          state.adminStats = st;
          state.adminSettings = cfg;
        } catch {
          state.profileTab = 'account';
        }
      }
      renderProfile();
    }
  }

  function renderRoadmapList(projects) {
    return `<div class="roadmap-list">
      ${projects
        .map((p, idx) => {
          const num = String(idx + 1).padStart(2, '0');
          const numCls = p.status === 'completed' ? 'done' : p.done_tasks > 0 ? 'active' : '';
          return `<div class="roadmap-card" data-open-project="${p.id}">
            <div class="rm-top">
              <div class="rm-num ${numCls}">${p.status === 'completed' ? icon('check', 'icon icon-sm') : num}</div>
              <h4 class="rm-title">${esc(p.title_ar)}</h4>
              ${statusTag(p.status)}
            </div>
            <div class="rm-meta">
              <span>${levelLabel(p.level)}</span>
              <span>•</span>
              <span>${p.estimated_hours} ساعة</span>
              <span>•</span>
              <span>${p.done_tasks}/${p.total_tasks} مهام</span>
            </div>
            <div class="rm-prog-row">
              <div class="progress-bar"><div class="progress-fill ${p.status === 'completed' ? 'done' : ''}" style="width:${p.progress_percent}%;"></div></div>
              <span class="rm-prog-pct">${p.progress_percent}%</span>
            </div>
          </div>`;
        })
        .join('')}
    </div>`;
  }

  // ---------- View 1: Native Mobile Focus Home ----------
  function renderDashboard() {
    const content = document.getElementById('mainContent');
    const u = state.user;
    const stats = state.stats || {};
    const activeTrack =
      state.tracks.find((t) => Number(t.id) === Number(u.active_track_id)) || state.tracks[0];
    const nextStep = stats.next_step;
    const firstName = (u.name || '').split(' ')[0] || u.username;
    const trackPct = stats.active_track_progress ? stats.active_track_progress.percent : 0;

    content.innerHTML = `
      <section class="hero-wallet-card">
        <div class="hw-top">
          <div>
            <div class="hw-greeting">أهلاً ${esc(firstName)}</div>
            <div class="hw-sub">${activeTrack ? `مسار ${esc(activeTrack.name_ar)}` : 'اختر مسارك للبدء'}</div>
          </div>
          <span class="hw-streak">
            <span class="hw-streak-dot"></span>
            <span>${u.streak_count || 0} أيام التزام</span>
          </span>
        </div>

        <div class="hw-progress-block">
          <div class="hw-progress-meta">
            <span>تقدم المسار النشط</span>
            <span>${trackPct}%</span>
          </div>
          <div class="hw-bar"><div class="hw-bar-fill" style="width:${trackPct}%;"></div></div>
        </div>

        <div class="hw-stats-row">
          <div class="hw-stat">
            <strong>${stats.completed_projects || 0}</strong>
            <span>مكتمل</span>
          </div>
          <div class="hw-stat">
            <strong>${stats.done_tasks || 0}/${stats.total_tasks || 0}</strong>
            <span>مهمة</span>
          </div>
          <a href="./portfolio.html?u=${esc(u.username)}" target="_blank" rel="noopener" class="hw-stat">
            <strong>↗</strong>
            <span>معرضي</span>
          </a>
        </div>
      </section>

      ${
        nextStep
          ? `<section class="focus-card-compact">
              <button type="button" class="focus-checkbox" id="homeQuickCheckBtn" data-task-id="${nextStep.task_id}" title="تحديد كمكتملة"></button>
              <div class="fc-body">
                <div class="fc-kicker">خطوتك القادمة</div>
                <div class="fc-title">${esc(nextStep.task_title_ar)}</div>
                <div class="fc-proj">${esc(nextStep.project_title_ar)}</div>
              </div>
              <button type="button" class="btn btn-soft btn-sm" data-open-project="${nextStep.template_id}">افتح</button>
            </section>`
          : `<section class="focus-card-compact">
              <div class="rm-num done">${icon('check', 'icon icon-sm')}</div>
              <div class="fc-body">
                <div class="fc-kicker" style="color:var(--success);">اكتمل المسار</div>
                <div class="fc-title">أنهيت جميع مهام مسارك الحالي</div>
              </div>
              <button type="button" class="btn btn-primary btn-sm" id="completedExploreBtn">المسارات</button>
            </section>`
      }

      ${
        activeTrack
          ? `<div class="section-bar">
              <h3>مشاريع مسارك</h3>
              <button type="button" class="link-quiet" id="dashSwitchTrackBtn">
                <span>تغيير المسار</span>
                ${icon('arrowLeft', 'icon icon-sm')}
              </button>
            </div>
            ${renderRoadmapList(activeTrack.projects)}`
          : ''
      }

      <div id="communityShowcaseSlot"></div>
    `;

    loadCommunityShowcase();

    content.querySelectorAll('[data-open-project]').forEach((el) => {
      el.addEventListener('click', () => {
        navigate('workspace', { templateId: Number(el.getAttribute('data-open-project')) });
      });
    });

    const quickCheck = document.getElementById('homeQuickCheckBtn');
    if (quickCheck) {
      quickCheck.addEventListener('click', async () => {
        quickCheck.disabled = true;
        try {
          const taskId = Number(quickCheck.getAttribute('data-task-id'));
          const res = await api(`/api/tasks/${taskId}/toggle`, { method: 'POST' });
          state.stats = res.stats;
          state.user.streak_count = res.streak_count;
          toast('تم تسجيل إنجاز المهمة', 'success');
          await refreshTracks();
          renderDashboard();
        } catch (err) {
          toast(err.message, 'error');
          quickCheck.disabled = false;
        }
      });
    }

    const switchBtn = document.getElementById('dashSwitchTrackBtn');
    if (switchBtn) switchBtn.addEventListener('click', () => navigate('tracks'));
    const completedExplore = document.getElementById('completedExploreBtn');
    if (completedExplore) completedExplore.addEventListener('click', () => navigate('tracks'));
  }

  async function loadCommunityShowcase() {
    const slot = document.getElementById('communityShowcaseSlot');
    if (!slot) return;
    try {
      const res = await api('/api/community');
      const members = Array.isArray(res.members) ? res.members : [];
      state.community = members;
      const curSlot = document.getElementById('communityShowcaseSlot');
      if (!curSlot || !members.length) return;
      curSlot.innerHTML = `
        <div class="section-bar" style="margin-top:20px;">
          <h3>معارض الخريجين المنشورة</h3>
          <span class="tag tag-accent">${members.length}</span>
        </div>
        <div class="community-grid">
          ${members
            .map((m) => `
              <a href="./portfolio.html?u=${esc(m.username)}" target="_blank" rel="noopener" class="community-card">
                <div class="community-avatar">${esc((m.name || m.username || 'M').slice(0, 1).toUpperCase())}</div>
                <div class="community-body">
                  <div class="community-name">${esc(m.name || m.username)}</div>
                  <div class="community-meta">${esc(m.track_name_ar || 'تقنية المعلومات')} · @${esc(m.username)}</div>
                </div>
                <span class="community-pill">${Number(m.completed_projects || 0)} مشاريع</span>
              </a>
            `)
            .join('')}
        </div>
      `;
    } catch {
      // silent when offline
    }
  }

  // ---------- View 2: Tracks Explorer (2x2 Grid — Zero Clipping!) ----------
  function renderTracks() {
    const content = document.getElementById('mainContent');
    const selectedTrack =
      state.tracks.find((t) => Number(t.id) === Number(state.selectedTrackId)) || state.tracks[0];
    const isActive = selectedTrack && Number(state.user.active_track_id) === Number(selectedTrack.id);

    content.innerHTML = `
      <div class="page-head desktop-only">
        <div>
          <h2>المسارات</h2>
          <p>اختر التخصص الذي تريد التركيز عليه ونفّذ مشاريعه بالترتيب.</p>
        </div>
      </div>

      <p class="page-head-sub-mobile">اختر التخصص لاستعراض مشاريعه بالترتيب:</p>

      <div class="track-grid-2x2">
        ${state.tracks
          .map((t) => {
            const active = selectedTrack && Number(t.id) === Number(selectedTrack.id);
            return `<button type="button" class="track-tile ${active ? 'active' : ''}" data-select-track="${t.id}">
              <span class="track-tile-icon">${icon(trackIconName(t.slug))}</span>
              <span class="track-tile-body">
                <span class="track-tile-name">${esc(t.name_ar)}</span>
                <span class="track-tile-meta">${t.completed_projects}/${t.total_projects} مشاريع</span>
              </span>
            </button>`;
          })
          .join('')}
      </div>

      ${
        selectedTrack
          ? `<div class="track-strip">
              <div class="track-strip-top">
                <h3>${esc(selectedTrack.name_ar)}</h3>
                <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                  ${
                    selectedTrack.progress_percent === 100 || selectedTrack.completed_projects >= 1
                      ? `<button type="button" class="btn btn-gold btn-sm" id="openTrackCertBtn" data-cert-track="${selectedTrack.id}">إصدار الشهادة</button>`
                      : ''
                  }
                  ${
                    isActive
                      ? '<span class="tag tag-accent">المسار النشط</span>'
                      : `<button type="button" class="btn btn-primary btn-sm" id="setActiveTrackBtn" data-track-id="${selectedTrack.id}">اعتماد المسار</button>`
                  }
                </div>
              </div>
              <p class="track-strip-desc">${esc(selectedTrack.description_ar)}</p>
              <div class="track-strip-foot">
                <span>${selectedTrack.done_tasks}/${selectedTrack.total_tasks} مهمة</span>
                <span>${selectedTrack.progress_percent}%</span>
              </div>
              <div class="progress-bar" style="height:5px;"><div class="progress-fill ${selectedTrack.progress_percent === 100 ? 'done' : ''}" style="width:${selectedTrack.progress_percent}%;"></div></div>
            </div>

            ${renderRoadmapList(selectedTrack.projects)}`
          : ''
      }
    `;

    content.querySelectorAll('[data-select-track]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedTrackId = Number(btn.getAttribute('data-select-track'));
        renderTracks();
      });
    });

    content.querySelectorAll('[data-open-project]').forEach((el) => {
      el.addEventListener('click', () => {
        navigate('workspace', { templateId: Number(el.getAttribute('data-open-project')) });
      });
    });

    const setActiveBtn = document.getElementById('setActiveTrackBtn');
    if (setActiveBtn) {
      setActiveBtn.addEventListener('click', async () => {
        try {
          const trackId = Number(setActiveBtn.getAttribute('data-track-id'));
          const res = await api('/api/me', {
            method: 'PUT',
            body: JSON.stringify({ active_track_id: trackId }),
          });
          state.user = res.user;
          state.stats = res.stats;
          toast('تم تعيين المسار النشط', 'success');
          renderTracks();
        } catch (err) {
          toast(err.message, 'error');
        }
      });
    }

    const certBtn = document.getElementById('openTrackCertBtn');
    if (certBtn) {
      certBtn.addEventListener('click', () => {
        openCertModal(Number(certBtn.getAttribute('data-cert-track')));
      });
    }
  }

  // ---------- View 3: Project Workspace (2 Tabs) ----------
  function renderWorkspace() {
    const p = state.activeProject;
    if (!p) return navigate('dashboard');
    const up = p.user_project || {};
    const status = up.status || (p.done_tasks > 0 ? 'in_progress' : 'not_started');
    const techValue = (up.tech_stack && up.tech_stack.length ? up.tech_stack : p.suggested_tech || []).join(', ');
    const bulletsArText = (up.cv_bullets_ar || []).join('\n');
    const bulletsEnText = (up.cv_bullets_en || []).join('\n');

    const content = document.getElementById('mainContent');
    content.innerHTML = `
      <div class="ws-head">
        <button type="button" class="link-quiet" id="wsBackBtn">
          ${icon('arrowRight', 'icon icon-sm')}
          <span>العودة إلى المسار</span>
        </button>

        <div class="ws-title-row">
          <div>
            <h2>${esc(p.title_ar)}</h2>
            <p class="ws-sub">${esc(p.track_name_ar)} • ${levelLabel(p.level)} • ${p.estimated_hours} ساعة • ${esc(p.deliverable_type)}</p>
          </div>
          <span id="wsStatusBadge">${statusTag(status)}</span>
        </div>

        <div class="ws-progress-wrap">
          <div class="progress-bar"><div class="progress-fill ${status === 'completed' ? 'done' : ''}" id="wsProgressBar" style="width:${p.progress_percent}%;"></div></div>
          <span id="wsProgressLabel">${p.done_tasks} من ${p.total_tasks} مهام</span>
        </div>
      </div>

      <div class="segmented segmented-full" style="margin-bottom:18px;">
        <button type="button" class="seg-btn ${state.workspaceTab === 'checklist' ? 'active' : ''}" data-ws-tab="checklist">خطوات التنفيذ</button>
        <button type="button" class="seg-btn ${state.workspaceTab === 'publish' ? 'active' : ''}" data-ws-tab="publish">التوثيق والنشر</button>
      </div>

      ${
        state.workspaceTab === 'checklist'
          ? `<div class="form-stack">
              <div class="card" style="padding:16px 18px;">
                <div style="font-size:12px;font-weight:800;color:var(--brand-icon);margin-bottom:4px;">الهدف من المشروع</div>
                <div style="font-size:13.5px;color:var(--ink);">${esc(p.goal_ar)}</div>
              </div>

              <div class="checklist">
                ${p.tasks
                  .map(
                    (tk) => `<div class="task-row ${tk.is_done ? 'done' : ''}" data-task-id="${tk.id}">
                      <div class="task-check">${tk.is_done ? icon('check', 'icon icon-sm') : ''}</div>
                      <div>
                        <div class="task-title">${esc(tk.title_ar)}</div>
                        ${tk.hint_ar ? `<div class="task-hint">${esc(tk.hint_ar)}</div>` : ''}
                      </div>
                    </div>`
                  )
                  .join('')}
              </div>

              <div style="display:flex;justify-content:flex-end;">
                <button type="button" class="btn btn-primary" id="wsGoPublishBtn">
                  <span>المتابعة إلى التوثيق والنشر</span>
                  ${icon('arrowLeft', 'icon icon-sm')}
                </button>
              </div>
            </div>`
          : `<form id="wsSubmitForm" class="form-stack">
              <div class="section-block">
                <div class="section-block-head">
                  <div>
                    <h3>الروابط وصورة الغلاف</h3>
                    <p>أضف روابط المشروع والتقنيات المستخدمة لتظهر في معرض أعمالك.</p>
                  </div>
                </div>
                <div class="field">
                  <label for="wsGithub">رابط GitHub</label>
                  <div class="input-action-row">
                    <input id="wsGithub" class="input ltr" type="text" value="${esc(up.github_url || '')}" placeholder="https://github.com/user/repo" />
                    <button type="button" class="btn btn-soft btn-sm" id="wsAuditRepoBtn">فحص المستودع</button>
                  </div>
                </div>
                <div id="wsAuditResultWrap"></div>
                <div class="field">
                  <label for="wsDemo">رابط المعاينة أو التقرير</label>
                  <input id="wsDemo" class="input ltr" type="text" value="${esc(up.demo_url || '')}" placeholder="https://demo.example.com" />
                </div>
                <div class="field">
                  <label for="wsTech">التقنيات المستخدمة</label>
                  <input id="wsTech" class="input ltr" type="text" value="${esc(techValue)}" placeholder="Python, FastAPI, SQLite" />
                </div>
                <div class="field">
                  <label for="wsCoverFile">صورة غلاف أو لقطة شاشة</label>
                  <input id="wsCoverFile" class="input" type="file" accept="image/png,image/jpeg,image/webp" style="padding:7px 10px;" />
                  <input id="wsCoverUrl" type="hidden" value="${esc(up.cover_image || '')}" />
                  <div id="wsCoverPreviewWrap">
                    ${up.cover_image ? `<img src="${esc(up.cover_image)}" class="upload-preview" alt="صورة المشروع" />` : ''}
                  </div>
                </div>
              </div>

              <div class="section-block">
                <div class="section-block-head">
                  <div>
                    <h3>وصف المشروع ونقاط السيرة الذاتية</h3>
                    <p>اكتب ملاحظاتك باختصار ثم استخدم الصياغة التلقائية أو اكتب الوصف مباشرة.</p>
                  </div>
                  <button type="button" class="btn btn-soft btn-sm" id="wsAiPolishBtn">
                    ${icon('wand', 'icon icon-sm')}
                    <span>صياغة تلقائية للمعرض والـ CV</span>
                  </button>
                </div>
                <div class="field">
                  <label for="wsRawNotes">ملاحظاتك عما أنجزته</label>
                  <textarea id="wsRawNotes" class="textarea" placeholder="مثال: بنيت النظام مع دعم اللغة العربية واختبرته على بيانات حقيقية...">${esc(up.raw_notes || '')}</textarea>
                </div>
                <div class="field">
                  <label for="wsCaseAr">دراسة الحالة (عربي)</label>
                  <textarea id="wsCaseAr" class="textarea">${esc(up.case_study_ar || '')}</textarea>
                </div>
                <div class="field">
                  <label for="wsCaseEn">Case Study (English)</label>
                  <textarea id="wsCaseEn" class="textarea ltr">${esc(up.case_study_en || '')}</textarea>
                </div>
                <div class="form-grid-2">
                  <div class="field">
                    <label for="wsBulletsAr">نقاط السيرة الذاتية (عربي)</label>
                    <textarea id="wsBulletsAr" class="textarea" style="min-height:84px;">${esc(bulletsArText)}</textarea>
                  </div>
                  <div class="field">
                    <label for="wsBulletsEn">CV Bullets (English)</label>
                    <textarea id="wsBulletsEn" class="textarea ltr" style="min-height:84px;">${esc(bulletsEnText)}</textarea>
                  </div>
                </div>
              </div>

              <div class="section-block">
                <div class="section-block-head">
                  <div>
                    <h3>المرشد الذكي (AI Mentor)</h3>
                    <p>ولّد ملف README.md احترافي لـ GitHub أو تدرّب على 5 أسئلة مقابلة تقنية خاصة بمشروعك.</p>
                  </div>
                  <div style="display:flex;gap:8px;flex-wrap:wrap;">
                    <button type="button" class="btn btn-soft btn-sm" id="wsGenReadmeBtn">توليد README.md</button>
                    <button type="button" class="btn btn-primary btn-sm" id="wsMockInterviewBtn">مقابلة تقنية تجريبية</button>
                  </div>
                </div>
                <div id="wsMentorResult"></div>
              </div>

              <div class="setting-row">
                <div>
                  <strong>إظهار في معرض الأعمال العام</strong>
                  <span>يظهر المشروع في رابطك العام بشارة مشروع مُنجز.</span>
                </div>
                <label class="switch">
                  <input id="wsIsPublic" type="checkbox" ${up.is_public === false ? '' : 'checked'} />
                  <span class="slider"></span>
                </label>
              </div>

              <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;">
                <button type="button" class="btn btn-soft ${up.status === 'completed' && up.id ? '' : 'hidden'}" id="wsShareCardBtn">
                  ${icon('share', 'icon icon-sm')}
                  <span>بطاقة الإنجاز</span>
                </button>
                <button type="button" class="btn btn-soft" id="wsSaveDraftBtn">حفظ المسودة</button>
                <button type="submit" class="btn btn-primary" id="wsCompleteBtn">اعتماد ونشر</button>
              </div>
            </form>`
      }
    `;

    document.getElementById('wsBackBtn').addEventListener('click', () => {
      state.selectedTrackId = p.track_id;
      navigate('tracks');
    });

    content.querySelectorAll('[data-ws-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.workspaceTab = btn.getAttribute('data-ws-tab');
        renderWorkspace();
      });
    });

    if (state.workspaceTab === 'checklist') {
      content.querySelectorAll('[data-task-id]').forEach((row) => {
        row.addEventListener('click', async () => {
          const taskId = Number(row.getAttribute('data-task-id'));
          try {
            const res = await api(`/api/tasks/${taskId}/toggle`, { method: 'POST' });
            row.classList.toggle('done', res.is_done);
            row.querySelector('.task-check').innerHTML = res.is_done ? icon('check', 'icon icon-sm') : '';
            const tObj = state.activeProject.tasks.find((x) => Number(x.id) === taskId);
            if (tObj) tObj.is_done = res.is_done;
            state.activeProject.done_tasks = res.done_tasks;
            state.activeProject.total_tasks = res.total_tasks;
            state.activeProject.progress_percent = res.progress_percent;
            document.getElementById('wsProgressLabel').textContent = `${res.done_tasks} من ${res.total_tasks} مهام`;
            document.getElementById('wsProgressBar').style.width = `${res.progress_percent}%`;
            if (state.user) state.user.streak_count = res.streak_count;
            state.stats = res.stats;
          } catch (err) {
            toast(err.message, 'error');
          }
        });
      });

      document.getElementById('wsGoPublishBtn').addEventListener('click', () => {
        state.workspaceTab = 'publish';
        renderWorkspace();
        window.scrollTo({ top: 0 });
      });
    } else {
      document.getElementById('wsAuditRepoBtn').addEventListener('click', async () => {
        const btn = document.getElementById('wsAuditRepoBtn');
        const wrap = document.getElementById('wsAuditResultWrap');
        btn.disabled = true;
        btn.textContent = 'جاري الفحص...';
        try {
          const res = await api('/api/github/audit', {
            method: 'POST',
            body: JSON.stringify({
              github_url: document.getElementById('wsGithub').value,
              demo_url: document.getElementById('wsDemo').value,
              raw_notes: document.getElementById('wsRawNotes').value,
              tech_stack: document.getElementById('wsTech').value,
            }),
          });
          const langsHtml = res.detected_languages && res.detected_languages.length
            ? `<button type="button" class="btn btn-soft btn-sm" id="mergeAuditLangsBtn">إضافة اللغات (${esc(res.detected_languages.join(', '))})</button>`
            : '';
          wrap.innerHTML = `
            <div class="audit-box">
              <div class="audit-head">
                <div>
                  <span style="font-size:12px;font-weight:700;color:var(--ink-muted);display:block;">جاهزية المستودع للتوظيف</span>
                  <strong style="font-size:13.5px;color:var(--ink);">${esc(res.grade_ar)}</strong>
                </div>
                <div class="audit-score">${res.score}<small>/100</small></div>
              </div>
              <p class="audit-note">${esc(res.note_ar)}</p>
              <div class="audit-list">
                ${(res.checks || []).map((c) => `
                  <div class="audit-item">
                    <span class="audit-dot ${c.passed ? 'ok' : 'warn'}">${c.passed ? '✓' : '!'}</span>
                    <div>
                      <strong>${esc(c.label_ar)} (${c.points}/${c.max})</strong>
                      <span>${esc(c.tip_ar)}</span>
                    </div>
                  </div>
                `).join('')}
              </div>
              ${langsHtml}
            </div>
          `;
          const mergeBtn = document.getElementById('mergeAuditLangsBtn');
          if (mergeBtn) {
            mergeBtn.addEventListener('click', () => {
              const techInput = document.getElementById('wsTech');
              const existing = techInput.value.split(/[,،]+/).map((s) => s.trim()).filter(Boolean);
              const lower = new Set(existing.map((s) => s.toLowerCase()));
              for (const l of res.detected_languages) {
                if (!lower.has(l.toLowerCase())) {
                  existing.push(l);
                  lower.add(l.toLowerCase());
                }
              }
              techInput.value = existing.join(', ');
              toast('تمت إضافة اللغات المكتشفة', 'success');
            });
          }
          toast(`نتيجة جاهزية المستودع: ${res.score}/100`, res.score >= 65 ? 'success' : 'info');
        } catch (err) {
          toast(err.message, 'error');
        } finally {
          btn.disabled = false;
          btn.textContent = 'فحص المستودع';
        }
      });

      const shareCardBtn = document.getElementById('wsShareCardBtn');
      if (shareCardBtn) {
        shareCardBtn.addEventListener('click', () => {
          const curr = state.activeProject && state.activeProject.user_project;
          if (curr && curr.id) openShareModal(curr.id);
        });
      }

      document.getElementById('wsCoverFile').addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        if (file.size > 4.5 * 1024 * 1024) {
          return toast('حجم الصورة يجب ألا يتجاوز 4.5 ميجابايت', 'error');
        }
        const reader = new FileReader();
        reader.onload = async () => {
          try {
            const uploaded = await api('/api/uploads', {
              method: 'POST',
              body: JSON.stringify({ dataUrl: reader.result }),
            });
            document.getElementById('wsCoverUrl').value = uploaded.url;
            document.getElementById('wsCoverPreviewWrap').innerHTML = `<img src="${esc(uploaded.url)}" class="upload-preview" alt="صورة المشروع" />`;
            toast('تم رفع الصورة', 'success');
          } catch (err) {
            toast(err.message, 'error');
          }
        };
        reader.readAsDataURL(file);
      });

      document.getElementById('wsAiPolishBtn').addEventListener('click', async () => {
        const btn = document.getElementById('wsAiPolishBtn');
        btn.disabled = true;
        const origHtml = btn.innerHTML;
        btn.textContent = 'جاري الصياغة...';
        try {
          const completedTasks = state.activeProject.tasks.filter((t) => t.is_done).map((t) => t.title_ar);
          const res = await api('/api/ai/polish', {
            method: 'POST',
            body: JSON.stringify({
              title_ar: p.title_ar,
              title_en: p.title_en,
              track_name_ar: p.track_name_ar,
              track_name_en: p.track_name_en,
              raw_notes: document.getElementById('wsRawNotes').value,
              tech_stack: document.getElementById('wsTech').value,
              completed_tasks: completedTasks,
              deliverable_type: p.deliverable_type,
            }),
          });
          document.getElementById('wsCaseAr').value = res.case_study_ar;
          document.getElementById('wsCaseEn').value = res.case_study_en;
          document.getElementById('wsBulletsAr').value = (res.cv_bullets_ar || []).join('\n');
          document.getElementById('wsBulletsEn').value = (res.cv_bullets_en || []).join('\n');
          toast('تم تجهيز الوصف ونقاط السيرة الذاتية', 'success');
        } catch (err) {
          toast(err.message, 'error');
        } finally {
          btn.disabled = false;
          btn.innerHTML = origHtml;
        }
      });

      const mentorPayload = () => ({
        title_ar: p.title_ar,
        title_en: p.title_en,
        track_name_ar: p.track_name_ar,
        track_name_en: p.track_name_en,
        raw_notes: document.getElementById('wsRawNotes').value,
        tech_stack: document.getElementById('wsTech').value,
        github_url: document.getElementById('wsGithub').value,
        demo_url: document.getElementById('wsDemo').value,
        completed_tasks: state.activeProject.tasks.filter((t) => t.is_done).map((t) => t.title_ar),
        author_name: state.user ? state.user.name : '',
        portfolio_url: state.portfolioUrl || 'https://masarak-pro.netlify.app/',
      });

      const genReadmeBtn = document.getElementById('wsGenReadmeBtn');
      if (genReadmeBtn) {
        genReadmeBtn.addEventListener('click', async () => {
          const out = document.getElementById('wsMentorResult');
          genReadmeBtn.disabled = true;
          genReadmeBtn.textContent = 'جاري التوليد...';
          try {
            const res = await api('/api/mentor', {
              method: 'POST',
              body: JSON.stringify({ ...mentorPayload(), mode: 'readme' }),
            });
            const readmeText = res.readme || '';
            const badge = res.provider === 'netlify-ai-gateway' ? 'Netlify AI Gateway' : 'المحرك الذكي المدمج';
            out.innerHTML = `
              <div class="mentor-box">
                <div class="mentor-head">
                  <span class="tag tag-success">جاهز (${esc(badge)})</span>
                  <button type="button" class="btn btn-primary btn-sm" id="copyMentorReadmeBtn">نسخ README.md</button>
                </div>
                <pre class="mentor-pre" id="mentorReadmePre">${esc(readmeText)}</pre>
              </div>
            `;
            document.getElementById('copyMentorReadmeBtn').addEventListener('click', async () => {
              try {
                await navigator.clipboard.writeText(readmeText);
                toast('تم نسخ ملف README.md', 'success');
              } catch {
                toast('تعذر النسخ التلقائي');
              }
            });
            toast('تم توليد ملف README.md الاحترافي', 'success');
          } catch (err) {
            toast(err.message, 'error');
          } finally {
            genReadmeBtn.disabled = false;
            genReadmeBtn.textContent = 'توليد README.md';
          }
        });
      }

      const interviewBtn = document.getElementById('wsMockInterviewBtn');
      if (interviewBtn) {
        interviewBtn.addEventListener('click', async () => {
          const out = document.getElementById('wsMentorResult');
          interviewBtn.disabled = true;
          interviewBtn.textContent = 'جاري التحضير...';
          try {
            const res = await api('/api/mentor', {
              method: 'POST',
              body: JSON.stringify({ ...mentorPayload(), mode: 'interview' }),
            });
            const qs = Array.isArray(res.questions) ? res.questions : [];
            const badge = res.provider === 'netlify-ai-gateway' ? 'Netlify AI Gateway' : 'المحرك الذكي المدمج';
            out.innerHTML = `
              <div class="mentor-box">
                <div class="mentor-head">
                  <strong style="font-size:13px;">أسئلة المقابلة التقنية المتوقعة (${qs.length})</strong>
                  <span class="tag tag-accent">${esc(badge)}</span>
                </div>
                <div class="interview-list">
                  ${qs.map((q, idx) => `
                    <details class="interview-item" ${idx === 0 ? 'open' : ''}>
                      <summary>${idx + 1}. ${esc(q.q_ar || '')}</summary>
                      <div class="interview-item-body">
                        ${q.q_en ? `<div class="interview-en">${esc(q.q_en)}</div>` : ''}
                        <div><strong>نموذج الإجابة:</strong> ${esc(q.answer_ar || '')}</div>
                        ${q.tip_ar ? `<div class="interview-tip">نصيحة التوظيف: ${esc(q.tip_ar)}</div>` : ''}
                      </div>
                    </details>
                  `).join('')}
                </div>
              </div>
            `;
            toast('تم تجهيز أسئلة المقابلة التقنية', 'success');
          } catch (err) {
            toast(err.message, 'error');
          } finally {
            interviewBtn.disabled = false;
            interviewBtn.textContent = 'مقابلة تقنية تجريبية';
          }
        });
      }

      async function saveSubmission(targetStatus) {
        const res = await api(`/api/projects/${p.id}/submit`, {
          method: 'PUT',
          body: JSON.stringify({
            status: targetStatus,
            github_url: document.getElementById('wsGithub').value,
            demo_url: document.getElementById('wsDemo').value,
            tech_stack: document.getElementById('wsTech').value,
            cover_image: document.getElementById('wsCoverUrl').value,
            raw_notes: document.getElementById('wsRawNotes').value,
            case_study_ar: document.getElementById('wsCaseAr').value,
            case_study_en: document.getElementById('wsCaseEn').value,
            cv_bullets_ar: document.getElementById('wsBulletsAr').value,
            cv_bullets_en: document.getElementById('wsBulletsEn').value,
            is_public: document.getElementById('wsIsPublic').checked,
          }),
        });
        state.activeProject.user_project = res.user_project;
        state.stats = res.stats;
        document.getElementById('wsStatusBadge').innerHTML = statusTag(targetStatus);
        const sBtn = document.getElementById('wsShareCardBtn');
        if (sBtn) sBtn.classList.toggle('hidden', !(targetStatus === 'completed' && res.user_project && res.user_project.id));
        toast(targetStatus === 'completed' ? 'تم اعتماد المشروع ونشره في معرضك' : 'تم حفظ المسودة', 'success');
      }

      document.getElementById('wsSaveDraftBtn').addEventListener('click', async () => {
        try {
          await saveSubmission('in_progress');
        } catch (err) {
          toast(err.message, 'error');
        }
      });

      document.getElementById('wsSubmitForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await saveSubmission('completed');
        } catch (err) {
          toast(err.message, 'error');
        }
      });
    }
  }

  // ---------- View 4: Portfolio & My Projects ----------
  function renderPortfolio() {
    const content = document.getElementById('mainContent');
    const url = state.portfolioUrl || window.MasarakStore.portfolioUrlFor(state.user.username);
    const completedCount = state.myProjects.filter((p) => p.status === 'completed').length;
    const inProgressCount = state.myProjects.filter((p) => p.status === 'in_progress').length;

    const filtered = state.myProjects.filter((p) => {
      if (state.projectsFilter === 'completed') return p.status === 'completed';
      if (state.projectsFilter === 'in_progress') return p.status === 'in_progress';
      return true;
    });

    content.innerHTML = `
      <div class="page-head">
        <div class="desktop-only">
          <h2>معرضي</h2>
          <p>شارك رابط معرض أعمالك العام وتحكم في المشاريع الظاهرة فيه.</p>
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="addCustomProjBtn">
          ${icon('plus', 'icon icon-sm')}
          <span>مشروع خاص</span>
        </button>
      </div>

      <section class="card share-card">
        <div class="section-block-head">
          <div>
            <h3>رابط معرض الأعمال العام</h3>
            <p>مرتب بالعربية والإنجليزية مع رمز QR وإمكانية الحفظ PDF.</p>
          </div>
          <span class="analytics-pill" id="portfolioViewsBadge">جاري حساب الزيارات...</span>
        </div>
        <input type="text" class="share-url-input" id="portfolioUrlInput" readonly value="${esc(url)}" />
        <div class="share-btn-row-4">
          <button type="button" class="btn btn-soft btn-sm" id="copyPortfolioUrlBtn">
            ${icon('copy', 'icon icon-sm')}
            <span>نسخ</span>
          </button>
          <a href="./portfolio.html?u=${esc(state.user.username)}" target="_blank" rel="noopener" class="btn btn-primary btn-sm">
            <span>فتح</span>
            ${icon('external', 'icon icon-sm')}
          </a>
          <button type="button" class="btn btn-soft btn-sm" id="openQrModalBtn">
            ${icon('qr', 'icon icon-sm')}
            <span>QR</span>
          </button>
          <a href="./cv.html?u=${esc(state.user.username)}" target="_blank" rel="noopener" class="btn btn-soft btn-sm">
            ${icon('fileText', 'icon icon-sm')}
            <span>CV</span>
          </a>
        </div>
        ${
          completedCount >= 1
            ? `<button type="button" class="btn btn-gold btn-sm btn-block" id="portfolioOpenCertBtn">إصدار شهادة المسار الموثّقة (QR)</button>`
            : ''
        }
      </section>

      <div class="section-bar">
        <h3>المشاريع (${state.myProjects.length})</h3>
        <div class="segmented">
          <button type="button" class="seg-btn ${state.projectsFilter === 'all' ? 'active' : ''}" data-filter="all">الكل (${state.myProjects.length})</button>
          <button type="button" class="seg-btn ${state.projectsFilter === 'completed' ? 'active' : ''}" data-filter="completed">المكتملة (${completedCount})</button>
          <button type="button" class="seg-btn ${state.projectsFilter === 'in_progress' ? 'active' : ''}" data-filter="in_progress">قيد التنفيذ (${inProgressCount})</button>
        </div>
      </div>

      ${
        filtered.length
          ? `<div class="project-list">
              ${filtered
                .map((p) => {
                  const title = p.custom_title_ar || p.template_title_ar || 'مشروع عملي';
                  return `<div class="project-list-row">
                    <div class="project-list-info">
                      <h4>${esc(title)}</h4>
                      <div class="project-list-sub">
                        <span>${esc(p.track_name_ar || 'مشروع خاص')}</span>
                        ${statusTag(p.status)}
                      </div>
                    </div>
                    <div class="project-list-actions">
                      <label class="toggle-wrap">
                        <span>${p.is_public ? 'ظاهر' : 'مخفي'}</span>
                        <span class="switch">
                          <input type="checkbox" data-toggle-vis="${p.id}" ${p.is_public ? 'checked' : ''} />
                          <span class="slider"></span>
                        </span>
                      </label>
                      ${
                        p.status === 'completed'
                          ? `<button type="button" class="btn btn-soft btn-sm" data-share-proj="${p.id}" title="بطاقة الإنجاز">${icon('share', 'icon icon-sm')}</button>`
                          : ''
                      }
                      ${
                        p.project_template_id
                          ? `<button type="button" class="btn btn-soft btn-sm" data-open-ws="${p.project_template_id}">فتح</button>`
                          : `<button type="button" class="btn btn-danger btn-sm" data-delete-proj="${p.id}" title="حذف">${icon('trash', 'icon icon-sm')}</button>`
                      }
                    </div>
                  </div>`;
                })
                .join('')}
            </div>`
          : `<div class="empty-state">
              <h4>لا توجد مشاريع في هذا التصنيف</h4>
              <p>ابدأ مشروعاً من صفحة المسارات أو أضف مشروعاً خاصاً بك.</p>
              <button type="button" class="btn btn-soft btn-sm" id="emptyGoTracksBtn">استعراض المسارات</button>
            </div>`
      }
    `;

    document.getElementById('addCustomProjBtn').addEventListener('click', openCustomModal);
    const emptyTracks = document.getElementById('emptyGoTracksBtn');
    if (emptyTracks) emptyTracks.addEventListener('click', () => navigate('tracks'));

    document.getElementById('copyPortfolioUrlBtn').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(url);
        toast('تم نسخ الرابط', 'success');
      } catch {
        document.getElementById('portfolioUrlInput').select();
        toast('حدد الرابط وانسخه يدوياً');
      }
    });

    document.getElementById('openQrModalBtn').addEventListener('click', openQrModal);

    const portCertBtn = document.getElementById('portfolioOpenCertBtn');
    if (portCertBtn) {
      portCertBtn.addEventListener('click', () => {
        const tid = (state.user && state.user.active_track_id) || (state.tracks[0] && state.tracks[0].id) || 1;
        openCertModal(tid);
      });
    }

    (async () => {
      const badge = document.getElementById('portfolioViewsBadge');
      if (!badge) return;
      try {
        const a = await api('/api/me/analytics');
        const cur = document.getElementById('portfolioViewsBadge');
        if (cur) cur.textContent = `${Number(a.portfolio || 0)} زيارة للمعرض · ${Number(a.cv || 0)} للسيرة الذاتية`;
      } catch {
        const cur = document.getElementById('portfolioViewsBadge');
        if (cur) cur.textContent = '0 زيارات';
      }
    })();

    content.querySelectorAll('[data-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.projectsFilter = btn.getAttribute('data-filter');
        renderPortfolio();
      });
    });

    content.querySelectorAll('[data-open-ws]').forEach((btn) => {
      btn.addEventListener('click', () => {
        navigate('workspace', { templateId: Number(btn.getAttribute('data-open-ws')) });
      });
    });

    content.querySelectorAll('[data-toggle-vis]').forEach((input) => {
      input.addEventListener('change', async () => {
        const id = Number(input.getAttribute('data-toggle-vis'));
        try {
          await api(`/api/my-projects/${id}/visibility`, {
            method: 'PATCH',
            body: JSON.stringify({ is_public: input.checked }),
          });
          await refreshMyProjects();
          toast(input.checked ? 'تم إظهار المشروع في المعرض' : 'تم إخفاء المشروع من المعرض', 'success');
          renderPortfolio();
        } catch (err) {
          toast(err.message, 'error');
        }
      });
    });

    content.querySelectorAll('[data-share-proj]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openShareModal(Number(btn.getAttribute('data-share-proj')));
      });
    });

    content.querySelectorAll('[data-delete-proj]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = Number(btn.getAttribute('data-delete-proj'));
        try {
          await api(`/api/my-projects/${id}`, { method: 'DELETE' });
          await refreshMyProjects();
          toast('تم حذف المشروع', 'success');
          renderPortfolio();
        } catch (err) {
          toast(err.message, 'error');
        }
      });
    });
  }

  async function openQrModal() {
    const modal = document.getElementById('qrModal');
    const box = document.getElementById('qrModalBox');
    const urlEl = document.getElementById('qrModalUrl');
    modal.classList.remove('hidden');
    box.innerHTML = '<div style="padding:40px;color:#6E6880;font-size:13px;">جاري التحميل...</div>';
    try {
      const data = await api('/api/me/qr');
      state.qrCache = data;
      box.innerHTML = data.svg;
      urlEl.textContent = data.portfolio_url;
    } catch (err) {
      box.innerHTML = '<div style="padding:24px;color:#dc2626;font-size:13px;">تعذر توليد الرمز</div>';
      toast(err.message, 'error');
    }
  }

  // ---------- View 5: Profile (+ Nested Admin Sub-tab) ----------
  function renderProfile() {
    const u = state.user;
    const isAdmin = u.role === 'admin';
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const content = document.getElementById('mainContent');

    const headerHtml = `
      <div class="page-head">
        <div class="desktop-only">
          <h2>حسابي</h2>
          <p>إدارة بيانات ملفك الشخصي، المظهر، وروابط التواصل.</p>
        </div>
        ${
          isAdmin
            ? `<div class="segmented segmented-full" style="max-width:340px;">
                <button type="button" class="seg-btn ${state.profileTab === 'account' ? 'active' : ''}" data-pf-tab="account">الملف الشخصي</button>
                <button type="button" class="seg-btn ${state.profileTab === 'admin' ? 'active' : ''}" data-pf-tab="admin">إدارة المنصة</button>
              </div>`
            : ''
        }
      </div>
    `;

    if (isAdmin && state.profileTab === 'admin') {
      const s = state.adminStats || {};
      const cfg = state.adminSettings || {};
      content.innerHTML = `
        ${headerHtml}
        <div class="admin-metrics">
          <div class="admin-metric"><span>المستخدمون</span><strong>${s.users || 0}</strong></div>
          <div class="admin-metric"><span>المسارات</span><strong>${s.tracks || 0}</strong></div>
          <div class="admin-metric"><span>المشاريع</span><strong>${s.projects || 0}</strong></div>
          <div class="admin-metric"><span>المكتملة المنشورة</span><strong>${s.completed_submissions || 0}</strong></div>
        </div>

        <div class="form-stack">
          <div class="card">
            <div class="section-block-head" style="margin-bottom:12px;">
              <div>
                <h3>إعدادات الذكاء الاصطناعي (Gemini API)</h3>
                <p>المحرك الحالي: <strong>${cfg.has_gemini_key ? `Gemini API (${esc(cfg.masked_key)})` : 'المحرك المدمج الذكي (مجاني بدون مفتاح)'}</strong></p>
              </div>
              <span class="tag ${cfg.has_gemini_key ? 'tag-success' : ''}">${cfg.has_gemini_key ? 'مفعّل' : 'افتراضي'}</span>
            </div>
            <form id="adminAiForm" class="form-stack">
              <div class="field">
                <label for="aiGeminiKey">مفتاح Gemini API (اختياري)</label>
                <input id="aiGeminiKey" class="input ltr" type="password" placeholder="AIzaSy..." />
              </div>
              <div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;">
                ${cfg.has_gemini_key && cfg.source !== 'env' ? '<button type="button" class="btn btn-danger btn-sm" id="clearGeminiKeyBtn">إزالة المفتاح</button>' : ''}
                <button type="submit" class="btn btn-primary btn-sm">حفظ المفتاح</button>
              </div>
            </form>
          </div>

          <div class="card">
            <div class="section-block-head" style="margin-bottom:12px;">
              <div>
                <h3>الربط السحابي (Supabase)</h3>
                <p>${cfg.has_supabase ? `متصل بـ <strong class="ltr">${esc(cfg.supabase_url)}</strong>` : 'وضع الحفظ المحلي مفعّل — اربط Supabase لتزامن سحابي عالمي لكل الطلاب.'}</p>
              </div>
              <span class="tag ${cfg.has_supabase ? 'tag-success' : ''}">${cfg.has_supabase ? 'متصل بالسحابة' : 'محلي فقط'}</span>
            </div>
            <form id="adminSupabaseForm" class="form-stack">
              <div class="field">
                <label for="sbUrlInput">Supabase Project URL</label>
                <input id="sbUrlInput" class="input ltr" type="url" value="${esc(cfg.supabase_url || '')}" placeholder="https://xxxx.supabase.co" />
              </div>
              <div class="field">
                <label for="sbAnonInput">Anon Public Key</label>
                <input id="sbAnonInput" class="input ltr" type="password" placeholder="${cfg.has_supabase ? esc(cfg.supabase_masked_key || 'مفتاح محفوظ') : 'eyJhbGciOi...'}" />
              </div>
              <div id="sbTestResult" style="font-size:12.5px;color:var(--ink-secondary);"></div>
              <div style="display:flex;gap:8px;justify-content:space-between;flex-wrap:wrap;">
                <button type="button" class="btn btn-soft btn-sm" id="copySupabaseSqlBtn">نسخ كود SQL</button>
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                  ${cfg.has_supabase && cfg.supabase_source !== 'env' ? '<button type="button" class="btn btn-danger btn-sm" id="clearSupabaseBtn">إيقاف الربط</button>' : ''}
                  <button type="submit" class="btn btn-primary btn-sm" id="saveSupabaseBtn">حفظ واختبار الاتصال</button>
                </div>
              </div>
            </form>
          </div>

          <div class="card">
            <h3 style="margin:0 0 14px;font-size:15px;">إضافة مسار جديد</h3>
            <form id="adminTrackForm" class="form-stack">
              <div class="form-grid-2">
                <div class="field">
                  <label for="atNameAr">اسم المسار (عربي)</label>
                  <input id="atNameAr" class="input" required placeholder="هندسة البيانات" />
                </div>
                <div class="field">
                  <label for="atNameEn">Track Name (English)</label>
                  <input id="atNameEn" class="input ltr" placeholder="Data Engineering" />
                </div>
              </div>
              <div class="field">
                <label for="atDescAr">وصف المسار</label>
                <textarea id="atDescAr" class="textarea" style="min-height:72px;" placeholder="نبذة مختصرة عن المسار..."></textarea>
              </div>
              <div style="display:flex;justify-content:flex-end;">
                <button type="submit" class="btn btn-primary btn-sm">إضافة المسار</button>
              </div>
            </form>
          </div>

          <div class="card">
            <h3 style="margin:0 0 14px;font-size:15px;">إضافة مشروع داخل مسار</h3>
            <form id="adminProjectForm" class="form-stack">
              <div class="form-grid-2">
                <div class="field">
                  <label for="apTrack">المسار</label>
                  <select id="apTrack" class="select">
                    ${state.tracks.map((t) => `<option value="${t.id}">${esc(t.name_ar)}</option>`).join('')}
                  </select>
                </div>
                <div class="field">
                  <label for="apLevel">المستوى</label>
                  <select id="apLevel" class="select">
                    <option value="beginner">مبتدئ</option>
                    <option value="intermediate">متوسط</option>
                    <option value="advanced">متقدم</option>
                  </select>
                </div>
              </div>
              <div class="form-grid-2">
                <div class="field">
                  <label for="apTitleAr">عنوان المشروع (عربي)</label>
                  <input id="apTitleAr" class="input" required placeholder="نظام أتمتة التقارير" />
                </div>
                <div class="field">
                  <label for="apTitleEn">Project Title (English)</label>
                  <input id="apTitleEn" class="input ltr" placeholder="Automated Reporting System" />
                </div>
              </div>
              <div class="field">
                <label for="apSummary">ملخص المشروع</label>
                <textarea id="apSummary" class="textarea" style="min-height:72px;"></textarea>
              </div>
              <div class="field">
                <label for="apTech">التقنيات المقترحة</label>
                <input id="apTech" class="input ltr" placeholder="Python, SQL, Docker" />
              </div>
              <div class="field">
                <label for="apTasks">المهام (مهمة في كل سطر)</label>
                <textarea id="apTasks" class="textarea" placeholder="تحديد المتطلبات&#10;بناء الواجهة&#10;الاختبار والتوثيق"></textarea>
              </div>
              <div style="display:flex;justify-content:flex-end;">
                <button type="submit" class="btn btn-primary btn-sm">إضافة المشروع</button>
              </div>
            </form>
          </div>
        </div>
      `;

      bindProfileTabs(content);

      document.getElementById('adminAiForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const key = document.getElementById('aiGeminiKey').value.trim();
        if (!key) return toast('أدخل المفتاح أولاً', 'error');
        try {
          await api('/api/admin/settings', {
            method: 'PUT',
            body: JSON.stringify({ gemini_api_key: key }),
          });
          toast('تم تفعيل مفتاح Gemini API', 'success');
          navigate('profile', { profileTab: 'admin' });
        } catch (err) {
          toast(err.message, 'error');
        }
      });

      const clearBtn = document.getElementById('clearGeminiKeyBtn');
      if (clearBtn) {
        clearBtn.addEventListener('click', async () => {
          try {
            await api('/api/admin/settings', {
              method: 'PUT',
              body: JSON.stringify({ clear: true }),
            });
            toast('تمت العودة للمحرك المدمج الذكي', 'success');
            navigate('profile', { profileTab: 'admin' });
          } catch (err) {
            toast(err.message, 'error');
          }
        });
      }

      document.getElementById('adminSupabaseForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const url = document.getElementById('sbUrlInput').value.trim();
        const key = document.getElementById('sbAnonInput').value.trim();
        const out = document.getElementById('sbTestResult');
        const btn = document.getElementById('saveSupabaseBtn');
        if (!url) return toast('أدخل رابط مشروع Supabase أولاً', 'error');
        btn.disabled = true;
        out.textContent = 'جاري الحفظ واختبار الاتصال...';
        try {
          const payload = { supabase_url: url };
          if (key) payload.supabase_anon_key = key;
          await api('/api/admin/settings', { method: 'PUT', body: JSON.stringify(payload) });
          const test = await api('/api/admin/supabase/test', {
            method: 'POST',
            body: JSON.stringify({ supabase_url: url, supabase_anon_key: key || undefined }),
          });
          out.style.color = test.ok && test.tables_ready ? 'var(--success)' : 'var(--warn)';
          out.textContent = test.message_ar || 'تم اختبار الاتصال';
          toast(test.message_ar || 'تم الحفظ', test.ok ? 'success' : 'info');
        } catch (err) {
          out.style.color = 'var(--danger)';
          out.textContent = err.message;
          toast(err.message, 'error');
        } finally {
          btn.disabled = false;
        }
      });

      const clearSbBtn = document.getElementById('clearSupabaseBtn');
      if (clearSbBtn) {
        clearSbBtn.addEventListener('click', async () => {
          try {
            await api('/api/admin/settings', { method: 'PUT', body: JSON.stringify({ clear_supabase: true }) });
            toast('تم إيقاف الربط السحابي والعودة للوضع المحلي', 'success');
            navigate('profile', { profileTab: 'admin' });
          } catch (err) {
            toast(err.message, 'error');
          }
        });
      }

      const copySqlBtn = document.getElementById('copySupabaseSqlBtn');
      if (copySqlBtn) {
        copySqlBtn.addEventListener('click', async () => {
          try {
            const sqlText = window.MASARAK_SUPABASE_SQL || (await (await fetch('https://raw.githubusercontent.com/MazenPro34/masarak/main/SUPABASE-SETUP.sql')).text());
            await navigator.clipboard.writeText(sqlText);
            toast('تم نسخ كود SUPABASE-SETUP.sql ✓', 'success');
          } catch {
            toast('افتح ملف SUPABASE-SETUP.sql في المستودع لنسخه');
          }
        });
      }

      document.getElementById('adminTrackForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await api('/api/admin/tracks', {
            method: 'POST',
            body: JSON.stringify({
              name_ar: document.getElementById('atNameAr').value,
              name_en: document.getElementById('atNameEn').value,
              color: '#4D2C87',
              description_ar: document.getElementById('atDescAr').value,
            }),
          });
          toast('تمت إضافة المسار', 'success');
          navigate('profile', { profileTab: 'admin' });
        } catch (err) {
          toast(err.message, 'error');
        }
      });

      document.getElementById('adminProjectForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await api('/api/admin/projects', {
            method: 'POST',
            body: JSON.stringify({
              track_id: Number(document.getElementById('apTrack').value),
              level: document.getElementById('apLevel').value,
              title_ar: document.getElementById('apTitleAr').value,
              title_en: document.getElementById('apTitleEn').value,
              summary_ar: document.getElementById('apSummary').value,
              suggested_tech: document.getElementById('apTech').value,
              tasks: document.getElementById('apTasks').value,
            }),
          });
          toast('تمت إضافة المشروع', 'success');
          navigate('profile', { profileTab: 'admin' });
        } catch (err) {
          toast(err.message, 'error');
        }
      });
      return;
    }

    content.innerHTML = `
      ${headerHtml}
      <div class="card">
        <div style="display:flex;align-items:center;gap:14px;margin-bottom:20px;flex-wrap:wrap;">
          <div class="avatar avatar-lg">${esc((u.name || u.username).slice(0, 1).toUpperCase())}</div>
          <div>
            <div style="font-size:17px;font-weight:800;">${esc(u.name)}</div>
            <div class="ltr" style="font-size:12.5px;color:var(--ink-muted);">@${esc(u.username)} • ${esc(u.email)}</div>
          </div>
        </div>

        <form id="profileForm" class="form-stack">
          <div class="form-grid-2">
            <div class="field">
              <label for="pfName">الاسم (عربي)</label>
              <input id="pfName" class="input" value="${esc(u.name)}" required />
            </div>
            <div class="field">
              <label for="pfNameEn">Name (English)</label>
              <input id="pfNameEn" class="input ltr" value="${esc(u.name_en || u.name)}" />
            </div>
          </div>

          <div class="form-grid-2">
            <div class="field">
              <label for="pfUsername">اسم المستخدم</label>
              <input id="pfUsername" class="input ltr" value="${esc(u.username)}" required />
            </div>
            <div class="field">
              <label for="pfTrack">المسار النشط</label>
              <select id="pfTrack" class="select">
                ${state.tracks
                  .map(
                    (t) =>
                      `<option value="${t.id}" ${Number(u.active_track_id) === Number(t.id) ? 'selected' : ''}>${esc(t.name_ar)}</option>`
                  )
                  .join('')}
              </select>
            </div>
          </div>

          <div class="form-grid-2">
            <div class="field">
              <label for="pfHeadAr">المسمى (عربي)</label>
              <input id="pfHeadAr" class="input" value="${esc(u.headline_ar || '')}" />
            </div>
            <div class="field">
              <label for="pfHeadEn">Headline (English)</label>
              <input id="pfHeadEn" class="input ltr" value="${esc(u.headline_en || '')}" />
            </div>
          </div>

          <div class="field">
            <label for="pfBioAr">نبذة (عربي)</label>
            <textarea id="pfBioAr" class="textarea" style="min-height:80px;">${esc(u.bio_ar || '')}</textarea>
          </div>
          <div class="field">
            <label for="pfBioEn">Bio (English)</label>
            <textarea id="pfBioEn" class="textarea ltr" style="min-height:80px;">${esc(u.bio_en || '')}</textarea>
          </div>

          <div class="form-grid-2">
            <div class="field">
              <label for="pfGithub">رابط GitHub</label>
              <input id="pfGithub" class="input ltr" value="${esc(u.github_url || '')}" placeholder="https://github.com/..." />
            </div>
            <div class="field">
              <label for="pfLinkedin">رابط LinkedIn</label>
              <input id="pfLinkedin" class="input ltr" value="${esc(u.linkedin_url || '')}" placeholder="https://linkedin.com/in/..." />
            </div>
          </div>

          <div class="setting-row" id="pfCloudRow">
            <div>
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <strong>المزامنة السحابية (Supabase)</strong>
                <span class="tag" id="pfCloudTag">جاري التحقق...</span>
              </div>
              <span id="pfCloudDesc">احفظ تقدمك ومشاريعك على السحابة لتعمل عبر جميع أجهزتك.</span>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn btn-soft btn-sm hidden" id="pfCloudResendBtn">إرسال رابط التأكيد</button>
              <button type="button" class="btn btn-primary btn-sm" id="pfCloudSyncBtn">مزامنة الآن</button>
            </div>
          </div>

          <div class="setting-row">
            <div>
              <strong>المظهر</strong>
              <span>اختر بين الوضع الفاتح والوضع الداكن.</span>
            </div>
            <div class="segmented">
              <button type="button" class="seg-btn ${!isDark ? 'active' : ''}" data-set-theme="light">${icon('sun', 'icon icon-sm')}<span>فاتح</span></button>
              <button type="button" class="seg-btn ${isDark ? 'active' : ''}" data-set-theme="dark">${icon('moon', 'icon icon-sm')}<span>داكن</span></button>
            </div>
          </div>

          <div class="setting-row">
            <div>
              <strong>تذكير يومي للالتزام</strong>
              <span>تفعيل إشعار بسيط للحفاظ على سلسلة الإنجاز اليومية.</span>
            </div>
            <label class="switch">
              <input id="pfReminderToggle" type="checkbox" ${localStorage.getItem('masarak_reminder') === '1' ? 'checked' : ''} />
              <span class="slider"></span>
            </label>
          </div>

          <div class="setting-row">
            <div>
              <strong>النسخة الاحتياطية للبيانات</strong>
              <span>احفظ تقدمك ومشاريعك كملف JSON أو استعدها في أي وقت.</span>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn btn-soft btn-sm" id="pfExportBtn">تصدير</button>
              <label class="btn btn-soft btn-sm" style="cursor:pointer;">
                <span>استعادة</span>
                <input type="file" id="pfImportFile" accept="application/json,.json" style="display:none;" />
              </label>
            </div>
          </div>

          <div style="display:flex;gap:10px;justify-content:space-between;flex-wrap:wrap;padding-top:4px;">
            <button type="button" class="btn btn-danger" id="pfLogoutBtn">
              ${icon('logout', 'icon icon-sm')}
              <span>تسجيل الخروج</span>
            </button>
            <button type="submit" class="btn btn-primary">حفظ التغييرات</button>
          </div>
        </form>
      </div>
    `;

    bindProfileTabs(content);

    content.querySelectorAll('[data-set-theme]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        await setTheme(btn.getAttribute('data-set-theme'));
        renderProfile();
      });
    });

    document.getElementById('pfLogoutBtn').addEventListener('click', doLogout);

    async function refreshCloudBadge() {
      const tag = document.getElementById('pfCloudTag');
      const desc = document.getElementById('pfCloudDesc');
      const resendBtn = document.getElementById('pfCloudResendBtn');
      const syncBtn = document.getElementById('pfCloudSyncBtn');
      if (!tag) return;
      try {
        const st = await api('/api/cloud/status');
        state.cloudStatus = st;
        if (st.is_demo) {
          tag.className = 'tag';
          tag.textContent = 'حساب تجريبي';
          if (desc) desc.textContent = 'الحساب التجريبي للعرض المحلي فقط — أنشئ حسابك الشخصي للمزامنة السحابية.';
          if (resendBtn) resendBtn.classList.add('hidden');
          if (syncBtn) syncBtn.disabled = true;
        } else if (st.connected) {
          tag.className = 'tag tag-success';
          tag.textContent = 'متصل بالسحابة ✓';
          if (desc) desc.textContent = 'ملفك ومشاريعك متزامنة تلقائياً عبر جميع الأجهزة.';
          if (resendBtn) resendBtn.classList.add('hidden');
          if (syncBtn) syncBtn.disabled = false;
        } else if (st.enabled) {
          tag.className = 'tag tag-warn';
          tag.textContent = 'بانتظار التفعيل';
          if (desc) desc.textContent = 'أكّد بريدك الإلكتروني ثم اضغط «مزامنة الآن» لرفع جميع مشاريعك.';
          if (resendBtn) resendBtn.classList.remove('hidden');
          if (syncBtn) syncBtn.disabled = false;
        } else {
          tag.className = 'tag';
          tag.textContent = 'محلي فقط';
          if (desc) desc.textContent = 'الربط السحابي غير مفعّل على هذا الجهاز حالياً.';
          if (resendBtn) resendBtn.classList.add('hidden');
        }
      } catch {
        tag.textContent = 'غير متاح';
      }
    }
    refreshCloudBadge();

    const cloudSyncBtn = document.getElementById('pfCloudSyncBtn');
    if (cloudSyncBtn) {
      cloudSyncBtn.addEventListener('click', async () => {
        const orig = cloudSyncBtn.textContent;
        cloudSyncBtn.disabled = true;
        cloudSyncBtn.textContent = 'جاري المزامنة...';
        try {
          const res = await api('/api/cloud/sync', { method: 'POST' });
          toast(res.message_ar || 'تمت المزامنة بنجاح', 'success');
          await refreshCloudBadge();
        } catch (err) {
          toast(err.message || 'تعذرت المزامنة حالياً', 'error');
        } finally {
          cloudSyncBtn.disabled = false;
          cloudSyncBtn.textContent = orig;
        }
      });
    }

    const cloudResendBtn = document.getElementById('pfCloudResendBtn');
    if (cloudResendBtn) {
      cloudResendBtn.addEventListener('click', async () => {
        cloudResendBtn.disabled = true;
        try {
          const res = await api('/api/cloud/resend', { method: 'POST' });
          toast(res.message_ar || 'تم إرسال الرابط', res.ok ? 'success' : 'error');
        } catch (err) {
          toast(err.message || 'تعذر إعادة الإرسال', 'error');
        } finally {
          cloudResendBtn.disabled = false;
        }
      });
    }

    const remToggle = document.getElementById('pfReminderToggle');
    if (remToggle) {
      remToggle.addEventListener('change', async () => {
        if (remToggle.checked) {
          if ('Notification' in window && Notification.permission === 'default') {
            try { await Notification.requestPermission(); } catch {}
          }
          localStorage.setItem('masarak_reminder', '1');
          toast('تم تفعيل التذكير اليومي', 'success');
        } else {
          localStorage.setItem('masarak_reminder', '0');
          toast('تم إيقاف التذكير اليومي');
        }
      });
    }

    const expBtn = document.getElementById('pfExportBtn');
    if (expBtn) {
      expBtn.addEventListener('click', async () => {
        try {
          let payload;
          if (window.MasarakStore && localStorage.getItem('masarak_store_v2')) {
            payload = { type: 'masarak-backup-v2', exported_at: new Date().toISOString(), store: JSON.parse(localStorage.getItem('masarak_store_v2')) };
          } else {
            const mp = await api('/api/my-projects');
            payload = { type: 'masarak-user-backup-v2', exported_at: new Date().toISOString(), user: state.user, projects: mp.projects || [] };
          }
          const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = `masarak-backup-${(state.user && state.user.username) || 'data'}.json`;
          document.body.appendChild(a);
          a.click();
          a.remove();
          toast('تم تصدير النسخة الاحتياطية', 'success');
        } catch (err) {
          toast(err.message, 'error');
        }
      });
    }

    const impInput = document.getElementById('pfImportFile');
    if (impInput) {
      impInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = async () => {
          try {
            const parsed = JSON.parse(String(reader.result || '{}'));
            if (parsed.type === 'masarak-backup-v2' && parsed.store && window.MasarakStore) {
              localStorage.setItem('masarak_store_v2', JSON.stringify(parsed.store));
              toast('تمت استعادة البيانات — جاري التحديث...', 'success');
              setTimeout(() => window.location.reload(), 600);
            } else if (parsed.user && typeof parsed.user === 'object') {
              await api('/api/me', { method: 'PUT', body: JSON.stringify(parsed.user) });
              toast('تمت استعادة بيانات الملف الشخصي', 'success');
              await navigate('profile');
            } else {
              throw new Error('ملف النسخة الاحتياطية غير صالح');
            }
          } catch (err) {
            toast(err.message || 'تعذرت قراءة الملف', 'error');
          }
        };
        reader.readAsText(file);
      });
    }

    document.getElementById('profileForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const res = await api('/api/me', {
          method: 'PUT',
          body: JSON.stringify({
            name: document.getElementById('pfName').value,
            name_en: document.getElementById('pfNameEn').value,
            username: document.getElementById('pfUsername').value,
            active_track_id: Number(document.getElementById('pfTrack').value),
            headline_ar: document.getElementById('pfHeadAr').value,
            headline_en: document.getElementById('pfHeadEn').value,
            bio_ar: document.getElementById('pfBioAr').value,
            bio_en: document.getElementById('pfBioEn').value,
            github_url: document.getElementById('pfGithub').value,
            linkedin_url: document.getElementById('pfLinkedin').value,
          }),
        });
        state.user = res.user;
        state.stats = res.stats;
        state.portfolioUrl = res.portfolio_url;
        state.selectedTrackId = res.user.active_track_id;
        updateChrome();
        toast('تم حفظ بيانات حسابك', 'success');
      } catch (err) {
        toast(err.message, 'error');
      }
    });
  }

  function bindProfileTabs(container) {
    container.querySelectorAll('[data-pf-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        navigate('profile', { profileTab: btn.getAttribute('data-pf-tab') });
      });
    });
  }

  // ---------- Modals ----------
  function openCustomModal() {
    const sel = document.getElementById('cpTrack');
    sel.innerHTML = state.tracks
      .map(
        (t) =>
          `<option value="${t.id}" ${Number(state.user && state.user.active_track_id) === Number(t.id) ? 'selected' : ''}>${esc(t.name_ar)}</option>`
      )
      .join('');
    document.getElementById('customProjectModal').classList.remove('hidden');
  }

  function closeCustomModal() {
    document.getElementById('customProjectModal').classList.add('hidden');
    document.getElementById('customProjectForm').reset();
  }

  function closeQrModal() {
    document.getElementById('qrModal').classList.add('hidden');
  }

  async function openShareModal(userProjectId) {
    const modal = document.getElementById('shareModal');
    const preview = document.getElementById('sharePreviewBox');
    const textArea = document.getElementById('sharePostText');
    modal.classList.remove('hidden');
    preview.innerHTML = '<div style="padding:48px;text-align:center;color:var(--ink-secondary);font-size:13px;">جاري تجهيز بطاقة الإنجاز...</div>';
    textArea.value = '';
    try {
      const data = await api(`/api/my-projects/${userProjectId}/share-card`);
      state.shareData = data;
      state.shareLang = 'ar';
      preview.innerHTML = data.svg;
      document.querySelectorAll('[data-share-lang]').forEach((b) => {
        b.classList.toggle('active', b.getAttribute('data-share-lang') === 'ar');
      });
      textArea.dir = 'rtl';
      textArea.value = data.post_ar;
    } catch (err) {
      preview.innerHTML = '<div style="padding:28px;text-align:center;color:var(--danger);font-size:13px;">تعذر تجهيز البطاقة</div>';
      toast(err.message, 'error');
    }
  }

  function closeShareModal() {
    document.getElementById('shareModal').classList.add('hidden');
  }

  async function openCertModal(trackId) {
    const modal = document.getElementById('certModal');
    const preview = document.getElementById('certPreviewBox');
    modal.classList.remove('hidden');
    preview.innerHTML = '<div style="padding:48px;text-align:center;color:var(--ink-secondary);font-size:13px;">جاري إصدار الشهادة الموثّقة...</div>';
    try {
      const data = await api(`/api/tracks/${trackId}/certificate`);
      state.certData = data;
      preview.innerHTML = data.svg;
    } catch (err) {
      preview.innerHTML = '<div style="padding:28px;text-align:center;color:var(--danger);font-size:13px;">تعذر إصدار الشهادة</div>';
      toast(err.message, 'error');
    }
  }

  function closeCertModal() {
    document.getElementById('certModal').classList.add('hidden');
  }

  function downloadCertPng() {
    if (!state.certData || !state.certData.svg) return;
    const svgBlob = new Blob([state.certData.svg], { type: 'image/svg+xml;charset=utf-8' });
    const blobUrl = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 1400;
        canvas.height = 990;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, 1400, 990);
        URL.revokeObjectURL(blobUrl);
        canvas.toBlob((pngBlob) => {
          if (!pngBlob) return;
          const a = document.createElement('a');
          a.href = URL.createObjectURL(pngBlob);
          a.download = `masarak-certificate-${(state.certData && state.certData.code) || 'verified'}.png`;
          document.body.appendChild(a);
          a.click();
          a.remove();
          toast('تم تحميل الشهادة الموثّقة (PNG)', 'success');
        }, 'image/png');
      } catch {
        URL.revokeObjectURL(blobUrl);
        toast('تعذر تحويل الشهادة، جرّب لقطة شاشة');
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(blobUrl);
      toast('تعذر تحميل الشهادة', 'error');
    };
    img.src = blobUrl;
  }

  function downloadSharePng() {
    if (!state.shareData || !state.shareData.svg) return;
    const svgBlob = new Blob([state.shareData.svg], { type: 'image/svg+xml;charset=utf-8' });
    const blobUrl = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 1200;
        canvas.height = 630;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, 1200, 630);
        URL.revokeObjectURL(blobUrl);
        canvas.toBlob((pngBlob) => {
          if (!pngBlob) return;
          const a = document.createElement('a');
          a.href = URL.createObjectURL(pngBlob);
          a.download = 'masarak-achievement.png';
          document.body.appendChild(a);
          a.click();
          a.remove();
          toast('تم تحميل بطاقة الإنجاز (PNG)', 'success');
        }, 'image/png');
      } catch {
        URL.revokeObjectURL(blobUrl);
        toast('تعذر تحويل الصورة، جرّب لقطة شاشة');
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(blobUrl);
      toast('تعذر تحميل الصورة', 'error');
    };
    img.src = blobUrl;
  }

  function openInfoModal(mode) {
    const modal = document.getElementById('infoModal');
    const title = document.getElementById('infoModalTitle');
    const body = document.getElementById('infoModalBody');
    if (mode === 'tracks') {
      title.textContent = 'المسارات المتاحة';
      const list = state.tracks.length
        ? state.tracks
        : [
            { name_ar: 'الذكاء الاصطناعي', total_projects: 3 },
            { name_ar: 'الأمن السيبراني', total_projects: 3 },
            { name_ar: 'تطوير الويب', total_projects: 3 },
            { name_ar: 'تطبيقات الموبايل', total_projects: 3 },
          ];
      body.innerHTML = list
        .map(
          (t, i) =>
            `<div style="display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--border);">
              <strong style="color:var(--ink);">${i + 1}. ${esc(t.name_ar)}</strong>
              <span class="tag">${t.total_projects || 3} مشاريع عملية</span>
            </div>`
        )
        .join('');
    } else {
      title.textContent = 'عن مسارك';
      body.innerHTML = `
        <p style="margin:0 0 10px;">
          <strong>مسارك</strong> منصة عملية تساعد طلاب وخريجي تقنية المعلومات على تجاوز التشتت وبناء معرض أعمال احترافي موثّق.
        </p>
        <p style="margin:0 0 14px;">
          اختر مساراً واحداً، نفّذ مشاريعه خطوة بخطوة، وشارك رابط معرضك مع الشركات بالعربية والإنجليزية مع رمز QR وإمكانية الحفظ بصيغة PDF.
        </p>
        <div style="margin:0 0 14px;padding:10px 12px;border-radius:12px;background:var(--lavender);font-size:12.5px;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
          <span>تطوير: <strong class="ltr">Developer Mazen Awad</strong></span>
          <a href="https://wa.me/967772420650" target="_blank" rel="noopener" class="ltr" style="color:var(--brand-icon);font-weight:800;text-decoration:none;">+967 772 420 650</a>
        </div>
        <a href="https://github.com/MazenPro34/masarak/releases/latest/download/masarak-android.apk" target="_blank" rel="noopener" class="btn btn-primary btn-block">
          تحميل تطبيق الأندرويد (APK)
        </a>
        <a href="https://mazen-apps-pro.netlify.app/" target="_blank" rel="noopener" class="btn btn-soft btn-block" style="margin-top:8px;">
          المزيد من تطبيقاتي (Mazen Apps)
        </a>
      `;
    }
    modal.classList.remove('hidden');
  }

  function closeInfoModal() {
    document.getElementById('infoModal').classList.add('hidden');
  }

  function togglePassVisibility(inputId, btnId) {
    const input = document.getElementById(inputId);
    const btn = document.getElementById(btnId);
    if (!input || !btn) return;
    const isHidden = input.type === 'password';
    input.type = isHidden ? 'text' : 'password';
    btn.innerHTML = icon(isHidden ? 'eyeOff' : 'eye');
  }

  async function doDemoLogin() {
    const btn1 = document.getElementById('demoLoginBtn');
    const btn2 = document.getElementById('demoQuickBtn');
    if (btn1) btn1.disabled = true;
    if (btn2) btn2.disabled = true;
    try {
      const data = await api('/api/auth/demo', { method: 'POST' });
      saveAuth(data);
      state.selectedTrackId = data.user.active_track_id;
      showAppShell();
      await navigate('dashboard');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      if (btn1) btn1.disabled = false;
      if (btn2) btn2.disabled = false;
    }
  }

  async function doLogout() {
    try {
      await api('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    clearAuth();
    showAuthView();
    toast('تم تسجيل الخروج');
  }

  // ---------- Events ----------
  function bindStaticEvents() {
    document.getElementById('themeToggleBtn').addEventListener('click', toggleTheme);
    document.getElementById('authThemeToggle').addEventListener('click', toggleTheme);
    document.getElementById('sidebarLogoutBtn').addEventListener('click', doLogout);

    document.getElementById('toggleLoginPass').addEventListener('click', () => {
      togglePassVisibility('loginPassword', 'toggleLoginPass');
    });
    document.getElementById('toggleRegPass').addEventListener('click', () => {
      togglePassVisibility('regPassword', 'toggleRegPass');
    });

    document.querySelectorAll('[data-auth-tab]').forEach((tab) => {
      tab.addEventListener('click', () => {
        const mode = tab.getAttribute('data-auth-tab');
        document.querySelectorAll('[data-auth-tab]').forEach((t) => t.classList.toggle('active', t === tab));
        document.getElementById('loginForm').classList.toggle('hidden', mode !== 'login');
        document.getElementById('registerForm').classList.toggle('hidden', mode !== 'register');
      });
    });

    document.getElementById('loginForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = document.getElementById('loginSubmitBtn');
      btn.disabled = true;
      try {
        const data = await api('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({
            identifier: document.getElementById('loginIdentifier').value,
            password: document.getElementById('loginPassword').value,
          }),
        });
        saveAuth(data);
        state.selectedTrackId = data.user.active_track_id;
        showAppShell();
        await navigate('dashboard');
      } catch (err) {
        toast(err.message, 'error');
      } finally {
        btn.disabled = false;
      }
    });

    document.getElementById('registerForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = document.getElementById('regSubmitBtn');
      btn.disabled = true;
      try {
        const data = await api('/api/auth/register', {
          method: 'POST',
          body: JSON.stringify({
            name: document.getElementById('regName').value,
            username: document.getElementById('regUsername').value,
            email: document.getElementById('regEmail').value,
            password: document.getElementById('regPassword').value,
            active_track_id: state.selectedRegTrackId,
          }),
        });
        saveAuth(data);
        state.selectedTrackId = data.user.active_track_id;
        showAppShell();
        toast(data.cloud_notice_ar || 'تم إنشاء حسابك بنجاح', data.cloud_notice_ar ? 'info' : 'success');
        await navigate('dashboard');
      } catch (err) {
        toast(err.message, 'error');
      } finally {
        btn.disabled = false;
      }
    });

    document.getElementById('demoLoginBtn').addEventListener('click', doDemoLogin);
    document.getElementById('demoQuickBtn').addEventListener('click', doDemoLogin);

    document.getElementById('openTracksInfoBtn').addEventListener('click', () => openInfoModal('tracks'));
    document.getElementById('openAboutInfoBtn').addEventListener('click', () => openInfoModal('about'));
    document.getElementById('closeInfoModal').addEventListener('click', closeInfoModal);
    document.getElementById('infoModalOkBtn').addEventListener('click', closeInfoModal);
    document.getElementById('infoModal').addEventListener('click', (e) => {
      if (e.target.id === 'infoModal') closeInfoModal();
    });

    document.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => {
        navigate(btn.getAttribute('data-nav'));
      });
    });

    document.getElementById('closeCustomModal').addEventListener('click', closeCustomModal);
    document.getElementById('customProjectModal').addEventListener('click', (e) => {
      if (e.target.id === 'customProjectModal') closeCustomModal();
    });
    document.getElementById('closeQrModal').addEventListener('click', closeQrModal);
    document.getElementById('qrModal').addEventListener('click', (e) => {
      if (e.target.id === 'qrModal') closeQrModal();
    });
    document.getElementById('closeShareModal').addEventListener('click', closeShareModal);
    document.getElementById('shareModal').addEventListener('click', (e) => {
      if (e.target.id === 'shareModal') closeShareModal();
    });
    document.getElementById('downloadSharePngBtn').addEventListener('click', downloadSharePng);
    document.getElementById('closeCertModal').addEventListener('click', closeCertModal);
    document.getElementById('certModal').addEventListener('click', (e) => {
      if (e.target.id === 'certModal') closeCertModal();
    });
    document.getElementById('downloadCertPngBtn').addEventListener('click', downloadCertPng);
    document.getElementById('copyCertLinkBtn').addEventListener('click', async () => {
      const link = (state.certData && state.certData.verify_url) || state.portfolioUrl;
      try {
        await navigator.clipboard.writeText(link);
        toast('تم نسخ رابط التحقق من الشهادة', 'success');
      } catch {
        toast('تعذر النسخ التلقائي');
      }
    });
    document.querySelectorAll('[data-share-lang]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!state.shareData) return;
        const lang = btn.getAttribute('data-share-lang');
        state.shareLang = lang;
        document.querySelectorAll('[data-share-lang]').forEach((b) => b.classList.toggle('active', b === btn));
        const ta = document.getElementById('sharePostText');
        ta.dir = lang === 'ar' ? 'rtl' : 'ltr';
        ta.value = lang === 'ar' ? state.shareData.post_ar : state.shareData.post_en;
      });
    });
    document.getElementById('copySharePostBtn').addEventListener('click', async () => {
      const ta = document.getElementById('sharePostText');
      try {
        await navigator.clipboard.writeText(ta.value);
        toast('تم نسخ نص المنشور', 'success');
      } catch {
        ta.select();
        toast('حدد النص وانسخه يدوياً');
      }
    });
    document.getElementById('qrModalCopyBtn').addEventListener('click', async () => {
      const url = document.getElementById('qrModalUrl').textContent || state.portfolioUrl;
      try {
        await navigator.clipboard.writeText(url);
        toast('تم نسخ الرابط', 'success');
      } catch {
        toast('تعذر النسخ التلقائي');
      }
    });

    document.getElementById('customProjectForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        await api('/api/projects/custom', {
          method: 'POST',
          body: JSON.stringify({
            custom_title_ar: document.getElementById('cpTitleAr').value,
            custom_title_en: document.getElementById('cpTitleEn').value,
            track_id: Number(document.getElementById('cpTrack').value),
            tech_stack: document.getElementById('cpTech').value,
            github_url: document.getElementById('cpGithub').value,
            demo_url: document.getElementById('cpDemo').value,
            raw_notes: document.getElementById('cpNotes').value,
            case_study_ar: document.getElementById('cpNotes').value,
            status: 'completed',
            is_public: true,
          }),
        });
        closeCustomModal();
        toast('تمت إضافة المشروع', 'success');
        await navigate('portfolio');
      } catch (err) {
        toast(err.message, 'error');
      }
    });
  }

  // ---------- Boot ----------
  async function init() {
    const savedTheme = localStorage.getItem(THEME_KEY) || 'light';
    applyTheme(savedTheme);
    hydrateStaticIcons();
    bindStaticEvents();

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }

    try {
      await refreshTracks();
    } catch {
      // ignore on boot
    }

    // Smooth Android Hardware Back Button & Browser History Support
    window.addEventListener('popstate', async () => {
      const openModalIds = ['shareModal', 'qrModal', 'customProjectModal', 'infoModal'];
      for (const mid of openModalIds) {
        const el = document.getElementById(mid);
        if (el && !el.classList.contains('hidden')) {
          el.classList.add('hidden');
          return;
        }
      }
      if (!state.user) return;
      _fromPopState = true;
      try {
        if (state.view === 'workspace') {
          await navigate('tracks');
        } else if (state.view !== 'dashboard') {
          await navigate('dashboard');
        }
      } finally {
        _fromPopState = false;
      }
    });

    try {
      const me = await api('/api/me');
      saveAuth(me);
      state.selectedTrackId = me.user.active_track_id;
      showAppShell();
      await navigate('dashboard');
    } catch {
      clearAuth();
      showAuthView();
    }
  }

  init();
})();
