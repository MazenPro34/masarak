/* Masarak v2.2 — Lightweight Zero-Dependency Supabase Cloud Sync Engine */
(function (global) {
  'use strict';

  var CFG_KEY = 'masarak_supabase_cfg';
  var SESSION_KEY = 'masarak_supabase_session';

  function getConfig() {
    var local = null;
    try {
      var raw = localStorage.getItem(CFG_KEY);
      if (raw) local = JSON.parse(raw);
    } catch (e) {}
    var def = global.MASARAK_SUPABASE || {};
    var url = String((local && local.url) || def.url || '').trim().replace(/\/+$/, '');
    var anonKey = String((local && local.anonKey) || def.anonKey || '').trim();
    return { url: url, anonKey: anonKey };
  }

  function isEnabled() {
    var c = getConfig();
    return Boolean(c.url && c.anonKey);
  }

  function saveConfig(cfg) {
    var current = getConfig();
    var next = {
      url: cfg.url !== undefined ? String(cfg.url || '').trim().replace(/\/+$/, '') : current.url,
      anonKey: cfg.anonKey !== undefined && String(cfg.anonKey).trim()
        ? String(cfg.anonKey).trim()
        : current.anonKey,
    };
    try { localStorage.setItem(CFG_KEY, JSON.stringify(next)); } catch (e) {}
    return next;
  }

  function clearConfig() {
    try {
      localStorage.removeItem(CFG_KEY);
      localStorage.removeItem(SESSION_KEY);
    } catch (e) {}
  }

  function getCloudSession() {
    try {
      var raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function saveCloudSession(sess) {
    try {
      if (sess) localStorage.setItem(SESSION_KEY, JSON.stringify(sess));
      else localStorage.removeItem(SESSION_KEY);
    } catch (e) {}
  }

  function restHeaders(cfg, bearer) {
    var h = {
      'Content-Type': 'application/json',
      apikey: cfg.anonKey,
      Authorization: 'Bearer ' + (bearer || cfg.anonKey),
    };
    return h;
  }

  async function testConnection(override) {
    var cfg = override && override.url
      ? { url: String(override.url).trim().replace(/\/+$/, ''), anonKey: String(override.anonKey || getConfig().anonKey || '').trim() }
      : getConfig();
    if (!cfg.url || !cfg.anonKey) {
      return { ok: false, tables_ready: false, message_ar: 'أدخل Project URL ومفتاح Anon Key أولاً.' };
    }
    if (!/^https:\/\/[a-z0-9.-]+/i.test(cfg.url)) {
      return { ok: false, tables_ready: false, message_ar: 'يجب أن يبدأ الرابط بـ https://' };
    }
    try {
      var res = await fetch(cfg.url + '/rest/v1/profiles?select=username&limit=1', {
        headers: restHeaders(cfg),
      });
      if (res.ok) return { ok: true, tables_ready: true, message_ar: 'تم الاتصال بـ Supabase بنجاح وجداول مسارك جاهزة ✓' };
      if (res.status === 404) return { ok: true, tables_ready: false, message_ar: 'الاتصال نجح، لكن الجداول غير موجودة بعد — نفّذ SUPABASE-SETUP.sql في SQL Editor.' };
      if (res.status === 401 || res.status === 403) return { ok: false, tables_ready: false, message_ar: 'تم رفض المفتاح — تأكد من نسخ مفتاح anon public الصحيح.' };
      return { ok: false, tables_ready: false, message_ar: 'استجابة غير متوقعة من Supabase (HTTP ' + res.status + ')' };
    } catch (err) {
      return { ok: false, tables_ready: false, message_ar: 'تعذر الاتصال: ' + (err && err.message ? err.message : 'network error') };
    }
  }

  async function signUp(email, password) {
    var cfg = getConfig();
    if (!cfg.url || !cfg.anonKey) return null;
    try {
      var res = await fetch(cfg.url + '/auth/v1/signup', {
        method: 'POST',
        headers: restHeaders(cfg),
        body: JSON.stringify({ email: email, password: password }),
      });
      if (!res.ok) return null;
      var data = await res.json();
      if (data && data.access_token && data.user) {
        saveCloudSession({ access_token: data.access_token, user_id: data.user.id });
        return data;
      }
      return data;
    } catch (e) { return null; }
  }

  async function signIn(email, password) {
    var cfg = getConfig();
    if (!cfg.url || !cfg.anonKey) return null;
    try {
      var res = await fetch(cfg.url + '/auth/v1/token?grant_type=password', {
        method: 'POST',
        headers: restHeaders(cfg),
        body: JSON.stringify({ email: email, password: password }),
      });
      if (!res.ok) return null;
      var data = await res.json();
      if (data && data.access_token && data.user) {
        saveCloudSession({ access_token: data.access_token, user_id: data.user.id });
        return data;
      }
      return null;
    } catch (e) { return null; }
  }

  function signOut() {
    saveCloudSession(null);
  }

  async function syncProfile(user, trackSlug) {
    var cfg = getConfig();
    var sess = getCloudSession();
    if (!cfg.url || !cfg.anonKey || !sess || !sess.access_token || !sess.user_id) return false;
    try {
      var res = await fetch(cfg.url + '/rest/v1/profiles?on_conflict=id', {
        method: 'POST',
        headers: Object.assign(restHeaders(cfg, sess.access_token), { Prefer: 'resolution=merge-duplicates' }),
        body: JSON.stringify({
          id: sess.user_id,
          username: user.username,
          name: user.name,
          name_en: user.name_en || user.name,
          headline_ar: user.headline_ar || '',
          headline_en: user.headline_en || '',
          bio_ar: user.bio_ar || '',
          bio_en: user.bio_en || '',
          github_url: user.github_url || '',
          linkedin_url: user.linkedin_url || '',
          active_track_slug: trackSlug || 'ai-engineering',
          streak_count: user.streak_count || 0,
          theme_preference: user.theme_preference === 'dark' ? 'dark' : 'light',
          updated_at: new Date().toISOString(),
        }),
      });
      return res.ok;
    } catch (e) { return false; }
  }

  async function syncProject(project, trackSlug) {
    var cfg = getConfig();
    var sess = getCloudSession();
    if (!cfg.url || !cfg.anonKey || !sess || !sess.access_token || !sess.user_id) return false;
    try {
      var res = await fetch(cfg.url + '/rest/v1/public_projects', {
        method: 'POST',
        headers: restHeaders(cfg, sess.access_token),
        body: JSON.stringify({
          user_id: sess.user_id,
          track_slug: trackSlug || 'ai-engineering',
          template_key: project.project_template_id ? String(project.project_template_id) : null,
          status: project.status === 'completed' ? 'completed' : 'in_progress',
          title_ar: project.custom_title_ar || '',
          title_en: project.custom_title_en || '',
          raw_notes: project.raw_notes || '',
          case_study_ar: project.case_study_ar || '',
          case_study_en: project.case_study_en || '',
          cv_bullets_ar: Array.isArray(project.cv_bullets_ar) ? project.cv_bullets_ar : [],
          cv_bullets_en: Array.isArray(project.cv_bullets_en) ? project.cv_bullets_en : [],
          tech_stack: Array.isArray(project.tech_stack) ? project.tech_stack : [],
          github_url: project.github_url || '',
          demo_url: project.demo_url || '',
          cover_image: (project.cover_image && String(project.cover_image).indexOf('data:') !== 0) ? project.cover_image : '',
          is_public: Boolean(project.is_public),
          verified_at: project.status === 'completed' ? (project.verified_at || new Date().toISOString()) : null,
          updated_at: new Date().toISOString(),
        }),
      });
      return res.ok;
    } catch (e) { return false; }
  }

  async function fetchPublicPortfolio(username) {
    var cfg = getConfig();
    if (!cfg.url || !cfg.anonKey || !username) return null;
    try {
      var clean = String(username).trim().toLowerCase();
      var pRes = await fetch(cfg.url + '/rest/v1/profiles?username=eq.' + encodeURIComponent(clean) + '&limit=1', {
        headers: restHeaders(cfg),
      });
      if (!pRes.ok) return null;
      var profiles = await pRes.json();
      if (!Array.isArray(profiles) || !profiles.length) return null;
      var profile = profiles[0];

      var projRes = await fetch(
        cfg.url + '/rest/v1/public_projects?user_id=eq.' + encodeURIComponent(profile.id) + '&is_public=eq.true&status=eq.completed&order=updated_at.desc',
        { headers: restHeaders(cfg) }
      );
      var projects = projRes.ok ? await projRes.json() : [];
      return { profile: profile, projects: Array.isArray(projects) ? projects : [] };
    } catch (e) { return null; }
  }

  global.MasarakCloud = {
    getConfig: getConfig,
    isEnabled: isEnabled,
    saveConfig: saveConfig,
    clearConfig: clearConfig,
    getCloudSession: getCloudSession,
    testConnection: testConnection,
    signUp: signUp,
    signIn: signIn,
    signOut: signOut,
    syncProfile: syncProfile,
    syncProject: syncProject,
    fetchPublicPortfolio: fetchPublicPortfolio,
  };
})(window);
