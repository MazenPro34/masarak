/* Masarak v3.0 — Zero-Dependency Supabase Cloud Sync & Analytics Engine */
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

  function storeAuthPayload(data) {
    if (!data || !data.access_token || !data.user) return null;
    var expiresAt = data.expires_at
      ? Number(data.expires_at) * 1000
      : Date.now() + (Number(data.expires_in || 3600) * 1000);
    var sess = {
      access_token: data.access_token,
      refresh_token: data.refresh_token || '',
      expires_at: expiresAt,
      user_id: data.user.id,
      email: data.user.email || '',
    };
    saveCloudSession(sess);
    return sess;
  }

  function restHeaders(cfg, bearer) {
    var h = {
      'Content-Type': 'application/json',
      apikey: cfg.anonKey,
    };
    if (bearer) {
      h.Authorization = 'Bearer ' + bearer;
    } else if (cfg.anonKey && cfg.anonKey.indexOf('eyJ') === 0) {
      h.Authorization = 'Bearer ' + cfg.anonKey;
    }
    return h;
  }

  async function ensureValidSession() {
    var cfg = getConfig();
    var sess = getCloudSession();
    if (!cfg.url || !cfg.anonKey || !sess || !sess.access_token || !sess.user_id) return null;
    if (sess.expires_at && sess.expires_at - Date.now() < 60000 && sess.refresh_token) {
      try {
        var res = await fetch(cfg.url + '/auth/v1/token?grant_type=refresh_token', {
          method: 'POST',
          headers: restHeaders(cfg),
          body: JSON.stringify({ refresh_token: sess.refresh_token }),
        });
        if (res.ok) {
          var data = await res.json();
          var refreshed = storeAuthPayload(data);
          if (refreshed) return refreshed;
        }
      } catch (e) {}
    }
    return sess;
  }

  function translateAuthError(msg) {
    var m = String(msg || '').toLowerCase();
    if (m.indexOf('email not confirmed') !== -1) return 'يرجى تأكيد بريدك الإلكتروني أولاً لتفعيل المزامنة السحابية.';
    if (m.indexOf('invalid login') !== -1) return 'البريد الإلكتروني أو كلمة المرور غير صحيحة.';
    if (m.indexOf('already registered') !== -1 || m.indexOf('already exists') !== -1) return 'هذا البريد الإلكتروني مسجل مسبقاً في السحابة.';
    if (m.indexOf('password') !== -1) return 'كلمة المرور يجب أن تكون 6 أحرف على الأقل.';
    return msg || 'تعذر الاتصال بخدمة الحسابات السحابية.';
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
      if (res.status === 401 || res.status === 403) return { ok: false, tables_ready: false, message_ar: 'تم رفض المفتاح — تأكد من نسخ مفتاح Publishable أو anon public الصحيح.' };
      return { ok: false, tables_ready: false, message_ar: 'استجابة غير متوقعة من Supabase (HTTP ' + res.status + ')' };
    } catch (err) {
      return { ok: false, tables_ready: false, message_ar: 'تعذر الاتصال: ' + (err && err.message ? err.message : 'network error') };
    }
  }

  async function signUp(email, password) {
    var cfg = getConfig();
    if (!cfg.url || !cfg.anonKey) return { ok: false, session: null, needs_confirmation: false, error_ar: 'السحابة غير مفعّلة.' };
    try {
      var res = await fetch(cfg.url + '/auth/v1/signup?redirect_to=' + encodeURIComponent('https://masarak-pro.netlify.app/'), {
        method: 'POST',
        headers: restHeaders(cfg),
        body: JSON.stringify({ email: email, password: password }),
      });
      var data = null;
      try { data = await res.json(); } catch (e) {}
      if (!res.ok) {
        var errMsg = (data && (data.msg || data.error_description || data.error || data.message)) || '';
        return { ok: false, session: null, needs_confirmation: false, error_ar: translateAuthError(errMsg) };
      }
      if (data && data.access_token && data.user) {
        var sess = storeAuthPayload(data);
        return { ok: true, session: sess, needs_confirmation: false, error_ar: '' };
      }
      if (data && data.user && !data.access_token) {
        return { ok: true, session: null, needs_confirmation: true, error_ar: '' };
      }
      return { ok: true, session: null, needs_confirmation: true, error_ar: '' };
    } catch (e) {
      return { ok: false, session: null, needs_confirmation: false, error_ar: 'تعذر الاتصال بالسحابة حالياً.' };
    }
  }

  async function signIn(email, password) {
    var cfg = getConfig();
    if (!cfg.url || !cfg.anonKey) return { ok: false, session: null, error_ar: 'السحابة غير مفعّلة.' };
    try {
      var res = await fetch(cfg.url + '/auth/v1/token?grant_type=password', {
        method: 'POST',
        headers: restHeaders(cfg),
        body: JSON.stringify({ email: email, password: password }),
      });
      var data = null;
      try { data = await res.json(); } catch (e) {}
      if (!res.ok) {
        var errMsg = (data && (data.msg || data.error_description || data.error || data.message)) || '';
        return { ok: false, session: null, error_ar: translateAuthError(errMsg) };
      }
      var sess = storeAuthPayload(data);
      if (sess) return { ok: true, session: sess, error_ar: '' };
      return { ok: false, session: null, error_ar: 'تعذر إنشاء جلسة سحابية.' };
    } catch (e) {
      return { ok: false, session: null, error_ar: 'تعذر الاتصال بالسحابة حالياً.' };
    }
  }

  function signOut() {
    saveCloudSession(null);
  }

  async function resetPassword(email) {
    var cfg = getConfig();
    var clean = String(email || '').trim().toLowerCase();
    if (!cfg.url || !cfg.anonKey || !clean || clean.indexOf('@') === -1) {
      return { ok: false, message_ar: 'يرجى إدخال بريد إلكتروني صحيح أولاً.' };
    }
    try {
      var res = await fetch(cfg.url + '/auth/v1/recover', {
        method: 'POST',
        headers: restHeaders(cfg),
        body: JSON.stringify({
          email: clean,
          redirect_to: 'https://masarak-pro.netlify.app/',
        }),
      });
      return {
        ok: res.ok,
        message_ar: res.ok
          ? 'تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني إن كان مسجلاً.'
          : 'تعذر إرسال رابط الاستعادة حالياً — حاول بعد دقيقة.',
      };
    } catch (e) {
      return { ok: false, message_ar: 'تعذر الاتصال بخدمة الحسابات حالياً.' };
    }
  }

  async function checkStoreUpdate(slug) {
    var cfg = getConfig();
    if (!cfg.url || !cfg.anonKey || !slug) return null;
    try {
      var res = await fetch(
        cfg.url + '/rest/v1/store_apps?slug=eq.' + encodeURIComponent(String(slug)) + '&select=version,variants&limit=1',
        { headers: restHeaders(cfg) }
      );
      if (!res.ok) return null;
      var rows = await res.json();
      if (!Array.isArray(rows) || !rows.length) return null;
      var row = rows[0];
      var variants = Array.isArray(row.variants) ? row.variants : [];
      var url = (variants[0] && variants[0].url) || 'https://mazen-apps-pro.netlify.app/';
      return { version: String(row.version || '').replace(/^v/i, ''), download_url: url };
    } catch (e) {
      return null;
    }
  }

  async function resendConfirmation(email) {
    var cfg = getConfig();
    if (!cfg.url || !cfg.anonKey || !email) {
      return { ok: false, message_ar: 'تعذر إعادة الإرسال — تحقق من البريد الإلكتروني.' };
    }
    try {
      var res = await fetch(cfg.url + '/auth/v1/resend', {
        method: 'POST',
        headers: restHeaders(cfg),
        body: JSON.stringify({ type: 'signup', email: String(email).trim().toLowerCase() }),
      });
      return {
        ok: res.ok,
        message_ar: res.ok
          ? 'تم إرسال رسالة تأكيد البريد الإلكتروني بنجاح — راجع صندوق الوارد أو الرسائل غير المرغوب فيها.'
          : 'تعذر إعادة الإرسال حالياً — حاول بعد دقيقة.',
      };
    } catch (e) {
      return { ok: false, message_ar: 'تعذر الاتصال بالسحابة حالياً.' };
    }
  }

  var LIKER_FP_KEY = 'masarak_liker_fp';
  var LIKED_SET_KEY = 'masarak_liked_keys';

  function getLikerFingerprint() {
    try {
      var fp = localStorage.getItem(LIKER_FP_KEY);
      if (fp && fp.length >= 8) return fp;
      fp = 'fp_' + Math.random().toString(36).slice(2) + '_' + Date.now().toString(36);
      localStorage.setItem(LIKER_FP_KEY, fp);
      return fp;
    } catch (e) {
      return 'fp_anon_' + Date.now().toString(36);
    }
  }

  function getLocalLikedSet() {
    try {
      var raw = localStorage.getItem(LIKED_SET_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function markLocalLiked(targetKey) {
    try {
      var arr = getLocalLikedSet();
      if (arr.indexOf(targetKey) === -1) {
        arr.push(targetKey);
        localStorage.setItem(LIKED_SET_KEY, JSON.stringify(arr.slice(-300)));
      }
    } catch (e) {}
  }

  async function getLikesMap(prefix) {
    var cfg = getConfig();
    var map = {};
    if (!cfg.url || !cfg.anonKey) return map;
    try {
      var q = prefix
        ? 'target_key=like.' + encodeURIComponent(prefix + '%') + '&select=target_key'
        : 'select=target_key';
      var res = await fetch(cfg.url + '/rest/v1/project_likes?' + q, { headers: restHeaders(cfg) });
      if (!res.ok) return map;
      var rows = await res.json();
      if (!Array.isArray(rows)) return map;
      for (var i = 0; i < rows.length; i++) {
        var k = rows[i] && rows[i].target_key;
        if (k) map[k] = (map[k] || 0) + 1;
      }
    } catch (e) {}
    return map;
  }

  async function toggleLike(targetKey) {
    var cfg = getConfig();
    var key = String(targetKey || '').trim().slice(0, 120);
    if (!key) return { ok: false, liked: false, already: false };
    var likedSet = getLocalLikedSet();
    if (likedSet.indexOf(key) !== -1) {
      return { ok: true, liked: true, already: true };
    }
    markLocalLiked(key);
    if (!cfg.url || !cfg.anonKey) return { ok: true, liked: true, already: false };
    try {
      var res = await fetch(cfg.url + '/rest/v1/project_likes?on_conflict=target_key,liker_fingerprint', {
        method: 'POST',
        headers: Object.assign(restHeaders(cfg), { Prefer: 'resolution=ignore-duplicates' }),
        body: JSON.stringify({ target_key: key, liker_fingerprint: getLikerFingerprint() }),
      });
      return { ok: res.ok, liked: true, already: false };
    } catch (e) {
      return { ok: false, liked: true, already: false };
    }
  }

  async function fetchCommunityShowcase(limit) {
    var cfg = getConfig();
    if (!cfg.url || !cfg.anonKey) return [];
    var max = Number(limit) > 0 ? Number(limit) : 10;
    try {
      var hdrs = restHeaders(cfg);
      var results = await Promise.all([
        fetch(
          cfg.url + '/rest/v1/profiles?select=id,username,name,name_en,headline_ar,active_track_slug,streak_count&order=updated_at.desc&limit=' + max,
          { headers: hdrs }
        ).then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; }),
        fetch(
          cfg.url + '/rest/v1/public_projects?select=user_id&is_public=eq.true&status=eq.completed',
          { headers: hdrs }
        ).then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; }),
        fetch(
          cfg.url + '/rest/v1/showcase_graduates?select=username,name,name_en,headline_ar,active_track_slug,streak_count,completed_projects,badges,sort_order&is_featured=eq.true&order=sort_order.asc&limit=' + max,
          { headers: hdrs }
        ).then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; }),
        getLikesMap('profile:'),
      ]);
      var profiles = Array.isArray(results[0]) ? results[0] : [];
      var projRows = Array.isArray(results[1]) ? results[1] : [];
      var showcase = Array.isArray(results[2]) ? results[2] : [];
      var likesMap = results[3] || {};
      var likedSet = getLocalLikedSet();

      var counts = {};
      projRows.forEach(function (row) {
        if (row && row.user_id) counts[row.user_id] = (counts[row.user_id] || 0) + 1;
      });

      var merged = [];
      var seen = {};
      function addEntry(item) {
        var un = String(item.username || '').toLowerCase();
        if (!un || seen[un]) return;
        seen[un] = 1;
        var likeKey = 'profile:' + un;
        merged.push({
          username: item.username,
          name: item.name,
          name_en: item.name_en || item.name,
          headline_ar: item.headline_ar || '',
          active_track_slug: item.active_track_slug || 'ai-engineering',
          streak_count: Number(item.streak_count || 0),
          completed_projects: Number(item.completed_projects || 0),
          badges: Array.isArray(item.badges) ? item.badges : [],
          likes_count: Number(likesMap[likeKey] || 0),
          liked: likedSet.indexOf(likeKey) !== -1,
          is_featured: Boolean(item.is_featured),
        });
      }

      showcase.forEach(function (s) {
        addEntry(Object.assign({}, s, { is_featured: true }));
      });
      profiles.forEach(function (p) {
        addEntry({
          username: p.username,
          name: p.name,
          name_en: p.name_en,
          headline_ar: p.headline_ar,
          active_track_slug: p.active_track_slug,
          streak_count: p.streak_count,
          completed_projects: counts[p.id] || 0,
          badges: [],
          is_featured: false,
        });
      });

      merged.sort(function (a, b) {
        if (a.username === 'mazen') return -1;
        if (b.username === 'mazen') return 1;
        var scoreA = a.completed_projects * 10 + a.likes_count * 5 + a.streak_count;
        var scoreB = b.completed_projects * 10 + b.likes_count * 5 + b.streak_count;
        return scoreB - scoreA;
      });
      return merged.slice(0, max);
    } catch (e) {
      return [];
    }
  }

  async function pullUserData() {
    var cfg = getConfig();
    var sess = await ensureValidSession();
    if (!cfg.url || !cfg.anonKey || !sess || !sess.access_token || !sess.user_id) return null;
    try {
      var hdrs = restHeaders(cfg, sess.access_token);
      var uid = encodeURIComponent(sess.user_id);
      var results = await Promise.all([
        fetch(cfg.url + '/rest/v1/profiles?id=eq.' + uid + '&limit=1', { headers: hdrs }).then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; }),
        fetch(cfg.url + '/rest/v1/public_projects?user_id=eq.' + uid + '&order=updated_at.desc', { headers: hdrs }).then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; }),
        fetch(cfg.url + '/rest/v1/task_progress?user_id=eq.' + uid, { headers: hdrs }).then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; }),
      ]);
      return {
        profile: Array.isArray(results[0]) && results[0].length ? results[0][0] : null,
        projects: Array.isArray(results[1]) ? results[1] : [],
        tasks: Array.isArray(results[2]) ? results[2] : [],
      };
    } catch (e) { return null; }
  }

  async function syncProfile(user, trackSlug) {
    var cfg = getConfig();
    var sess = await ensureValidSession();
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
          website_url: user.website_url || '',
          active_track_slug: trackSlug || 'ai-engineering',
          streak_count: user.streak_count || 0,
          last_active_date: user.last_active_date || new Date().toISOString().slice(0, 10),
          theme_preference: user.theme_preference === 'dark' ? 'dark' : 'light',
          updated_at: new Date().toISOString(),
        }),
      });
      return res.ok;
    } catch (e) { return false; }
  }

  async function syncProject(project, trackSlug, localKey) {
    var cfg = getConfig();
    var sess = await ensureValidSession();
    if (!cfg.url || !cfg.anonKey || !sess || !sess.access_token || !sess.user_id) return false;
    var key = localKey || (project.project_template_id ? 'tpl:' + project.project_template_id : 'custom:' + (project.id || Date.now()));
    try {
      var res = await fetch(cfg.url + '/rest/v1/public_projects?on_conflict=user_id,local_key', {
        method: 'POST',
        headers: Object.assign(restHeaders(cfg, sess.access_token), { Prefer: 'resolution=merge-duplicates' }),
        body: JSON.stringify({
          user_id: sess.user_id,
          local_key: String(key),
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

  async function deleteProject(localKey) {
    var cfg = getConfig();
    var sess = await ensureValidSession();
    if (!cfg.url || !cfg.anonKey || !sess || !sess.access_token || !sess.user_id || !localKey) return false;
    try {
      var res = await fetch(
        cfg.url + '/rest/v1/public_projects?user_id=eq.' + encodeURIComponent(sess.user_id) + '&local_key=eq.' + encodeURIComponent(String(localKey)),
        { method: 'DELETE', headers: restHeaders(cfg, sess.access_token) }
      );
      return res.ok;
    } catch (e) { return false; }
  }

  async function syncTask(taskKey, isDone) {
    var cfg = getConfig();
    var sess = await ensureValidSession();
    if (!cfg.url || !cfg.anonKey || !sess || !sess.access_token || !sess.user_id || !taskKey) return false;
    try {
      var res = await fetch(cfg.url + '/rest/v1/task_progress?on_conflict=user_id,task_key', {
        method: 'POST',
        headers: Object.assign(restHeaders(cfg, sess.access_token), { Prefer: 'resolution=merge-duplicates' }),
        body: JSON.stringify({
          user_id: sess.user_id,
          task_key: String(taskKey),
          is_done: Boolean(isDone),
          completed_at: isDone ? new Date().toISOString() : null,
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
      if (pRes.ok) {
        var profiles = await pRes.json();
        if (Array.isArray(profiles) && profiles.length) {
          var profile = profiles[0];
          var projRes = await fetch(
            cfg.url + '/rest/v1/public_projects?user_id=eq.' + encodeURIComponent(profile.id) + '&is_public=eq.true&status=eq.completed&order=updated_at.desc',
            { headers: restHeaders(cfg) }
          );
          var projects = projRes.ok ? await projRes.json() : [];
          return { profile: profile, projects: Array.isArray(projects) ? projects : [] };
        }
      }

      var sRes = await fetch(
        cfg.url + '/rest/v1/showcase_graduates?username=eq.' + encodeURIComponent(clean) + '&limit=1',
        { headers: restHeaders(cfg) }
      );
      if (sRes.ok) {
        var sRows = await sRes.json();
        if (Array.isArray(sRows) && sRows.length) {
          var sg = sRows[0];
          return {
            profile: {
              id: 'showcase:' + sg.username,
              username: sg.username,
              name: sg.name,
              name_en: sg.name_en || sg.name,
              headline_ar: sg.headline_ar || '',
              headline_en: sg.headline_en || sg.headline_ar || '',
              bio_ar: sg.bio_ar || '',
              bio_en: sg.bio_en || sg.bio_ar || '',
              github_url: sg.github_url || '',
              linkedin_url: sg.linkedin_url || '',
              website_url: sg.website_url || '',
              active_track_slug: sg.active_track_slug || 'mobile-apps',
              streak_count: sg.streak_count || 0,
              badges: Array.isArray(sg.badges) ? sg.badges : [],
            },
            projects: Array.isArray(sg.projects) ? sg.projects : [],
          };
        }
      }
      return null;
    } catch (e) { return null; }
  }

  async function recordPortfolioView(username, pageType) {
    var cfg = getConfig();
    if (!cfg.url || !cfg.anonKey || !username) return false;
    var clean = String(username).trim().toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 32);
    if (clean.length < 3) return false;
    var type = pageType === 'cv' ? 'cv' : 'portfolio';
    var guardKey = 'masarak_viewed_' + type + '_' + clean;
    try {
      if (sessionStorage.getItem(guardKey) === '1') return false;
      sessionStorage.setItem(guardKey, '1');
    } catch (e) {}
    try {
      var res = await fetch(cfg.url + '/rest/v1/portfolio_views', {
        method: 'POST',
        headers: restHeaders(cfg),
        body: JSON.stringify({ profile_username: clean, page_type: type }),
      });
      return res.ok;
    } catch (e) { return false; }
  }

  async function getPortfolioAnalytics(username) {
    var cfg = getConfig();
    if (!cfg.url || !cfg.anonKey || !username) return { total: 0, portfolio: 0, cv: 0 };
    var clean = String(username).trim().toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 32);
    if (clean.length < 3) return { total: 0, portfolio: 0, cv: 0 };
    try {
      var res = await fetch(
        cfg.url + '/rest/v1/portfolio_views?select=page_type&profile_username=eq.' + encodeURIComponent(clean),
        { headers: restHeaders(cfg) }
      );
      if (!res.ok) return { total: 0, portfolio: 0, cv: 0 };
      var rows = await res.json();
      if (!Array.isArray(rows)) return { total: 0, portfolio: 0, cv: 0 };
      var portfolio = 0;
      var cv = 0;
      for (var i = 0; i < rows.length; i++) {
        if (rows[i] && rows[i].page_type === 'cv') cv++;
        else portfolio++;
      }
      return { total: portfolio + cv, portfolio: portfolio, cv: cv };
    } catch (e) { return { total: 0, portfolio: 0, cv: 0 }; }
  }

  global.MasarakCloud = {
    getConfig: getConfig,
    isEnabled: isEnabled,
    saveConfig: saveConfig,
    clearConfig: clearConfig,
    getCloudSession: getCloudSession,
    ensureValidSession: ensureValidSession,
    testConnection: testConnection,
    signUp: signUp,
    signIn: signIn,
    signOut: signOut,
    resetPassword: resetPassword,
    checkStoreUpdate: checkStoreUpdate,
    resendConfirmation: resendConfirmation,
    fetchCommunityShowcase: fetchCommunityShowcase,
    pullUserData: pullUserData,
    syncProfile: syncProfile,
    syncProject: syncProject,
    deleteProject: deleteProject,
    syncTask: syncTask,
    fetchPublicPortfolio: fetchPublicPortfolio,
    recordPortfolioView: recordPortfolioView,
    getPortfolioAnalytics: getPortfolioAnalytics,
    getLikesMap: getLikesMap,
    toggleLike: toggleLike,
    getLocalLikedSet: getLocalLikedSet,
  };
})(window);
