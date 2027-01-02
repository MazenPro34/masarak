'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const root = path.resolve(__dirname, '..');
const docsDir = path.join(root, 'docs');
const publicDir = path.join(root, 'public');
const dbPath = path.join(root, 'data', 'masarak.db');

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function rmDir(dir) {
  if (fs.existsSync(dir)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function copyDir(src, dst) {
  ensureDir(dst);
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dst, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

// Bundle pure-JS qrcode core + svg-tag renderer into a tiny browser global (window.MasarakQR)
function buildQrBrowserBundle() {
  const qrLibRoot = path.join(root, 'node_modules', 'qrcode', 'lib');
  const modules = new Map();

  function addModule(absPath) {
    const norm = path.resolve(absPath);
    if (modules.has(norm)) return norm;
    let code = fs.readFileSync(norm, 'utf8');
    const deps = [];
    const reqRegex = /require\(['"]([^'"]+)['"]\)/g;
    let m;
    while ((m = reqRegex.exec(code)) !== null) {
      const spec = m[1];
      let target;
      if (!spec.startsWith('.')) {
        try {
          target = require.resolve(spec, { paths: [path.dirname(norm)] });
        } catch {
          deps.push({ spec, target: '__stub__' });
          continue;
        }
      } else {
        target = path.resolve(path.dirname(norm), spec);
        if (!target.endsWith('.js')) target += '.js';
        if (!fs.existsSync(target)) {
          target = path.resolve(path.dirname(norm), spec, 'index.js');
        }
      }
      deps.push({ spec, target: addModule(target) });
    }
    modules.set(norm, { code, deps });
    return norm;
  }

  const corePath = addModule(path.join(qrLibRoot, 'core', 'qrcode.js'));
  const svgTagPath = addModule(path.join(qrLibRoot, 'renderer', 'svg-tag.js'));

  const idMap = new Map();
  let nextId = 1;
  for (const k of modules.keys()) idMap.set(k, nextId++);

  const parts = [];
  for (const [k, info] of modules.entries()) {
    const id = idMap.get(k);
    const depObj = info.deps
      .map((d) => `${JSON.stringify(d.spec)}:${d.target === '__stub__' ? '0' : idMap.get(d.target)}`)
      .join(',');
    parts.push(`${id}:[function(require,module,exports){\n${info.code}\n},{${depObj}}]`);
  }

  return `(function(global){
var __mods={${parts.join(',\n')}};
var __cache={};
function __req(id){
  if(id===0)return {};
  if(__cache[id])return __cache[id].exports;
  var m=__cache[id]={exports:{}};
  var entry=__mods[id];
  entry[0](function(spec){return __req(entry[1][spec]);},m,m.exports);
  return m.exports;
}
var qrCore=__req(${idMap.get(corePath)});
var svgTag=__req(${idMap.get(svgTagPath)});
global.MasarakQR={
  toSvg:function(text,opts){
    opts=opts||{};
    var data=qrCore.create(String(text||''),{errorCorrectionLevel:opts.errorCorrectionLevel||'L'});
    return svgTag.render(data,{
      margin:opts.margin!=null?opts.margin:1,
      width:opts.width||180,
      color:opts.color||{dark:'#4D2C87',light:'#FFFFFF'}
    });
  }
};
})(window);\n`;
}

// Extract exact seeded data from SQLite
function extractSeedSnapshot() {
  const db = new DatabaseSync(dbPath);
  const tracks = db.prepare('SELECT * FROM tracks ORDER BY sort_order ASC, id ASC').all();
  const project_templates = db.prepare('SELECT * FROM project_templates ORDER BY sort_order ASC, id ASC').all();
  const project_tasks = db.prepare('SELECT * FROM project_tasks ORDER BY sort_order ASC, id ASC').all();
  const users = db
    .prepare(
      `SELECT id, name, name_en, username, email, role,
              headline_ar, headline_en, bio_ar, bio_en,
              github_url, linkedin_url, website_url,
              active_track_id, streak_count, last_active_date, theme_preference, created_at
       FROM users WHERE username = 'mazen'`
    )
    .all()
    .map((u) => ({ ...u, password: 'demo1234' }));
  const user_projects = db.prepare('SELECT * FROM user_projects ORDER BY id ASC').all().map((up) => ({
    ...up,
    cover_image: up.cover_image && up.cover_image.startsWith('/icons/')
      ? `.${up.cover_image}`
      : up.cover_image || '',
  }));
  const user_task_progress = db.prepare('SELECT * FROM user_task_progress ORDER BY id ASC').all();
  db.close();

  return {
    tracks,
    project_templates,
    project_tasks,
    users,
    user_projects,
    user_task_progress,
    settings: { gemini_api_key: '' },
  };
}

function buildLocalApiScript(seedSnapshot) {
  return `/* Masarak v2.0 — Standalone Browser API Layer (GitHub Pages & Capacitor Android APK) */
(function () {
  'use strict';

  var STORE_KEY = 'masarak_store_v2';
  var TOKEN_KEY = 'masarak_token';
  var SEED = ${JSON.stringify(seedSnapshot)};

  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }
  function safeJsonParse(val, fallback) {
    if (Array.isArray(val)) return val;
    if (!val || typeof val !== 'string') return fallback;
    try { var p = JSON.parse(val); return Array.isArray(p) ? p : fallback; } catch (e) { return fallback; }
  }
  function sanitizeUsername(raw) {
    return String(raw || '').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 32);
  }
  function normalizeUrl(url) {
    var v = String(url || '').trim();
    if (!v) return '';
    if (/^(https?:\\/\\/|\\/|\\.\\/|data:image\\/)/i.test(v)) return v.slice(0, 200000);
    if (/^[a-z0-9.-]+\\.[a-z]{2,}/i.test(v)) return ('https://' + v).slice(0, 500);
    return '';
  }
  function parseTechList(input) {
    if (Array.isArray(input)) return input.map(function (x) { return String(x || '').trim(); }).filter(Boolean).slice(0, 20);
    if (typeof input === 'string') {
      var t = input.trim();
      if (!t) return [];
      if (t[0] === '[') return safeJsonParse(t, []).map(function (x) { return String(x).trim(); }).filter(Boolean).slice(0, 20);
      return t.split(/[,،\\n]+/).map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 20);
    }
    return [];
  }
  function parseBullets(input) {
    if (Array.isArray(input)) return input.map(function (x) { return String(x || '').trim(); }).filter(Boolean).slice(0, 8);
    if (typeof input === 'string') {
      var t = input.trim();
      if (!t) return [];
      if (t[0] === '[') return safeJsonParse(t, []).map(function (x) { return String(x).trim(); }).filter(Boolean).slice(0, 8);
      return t.split('\\n').map(function (l) { return l.replace(/^[-•*]\\s*/, '').trim(); }).filter(Boolean).slice(0, 8);
    }
    return [];
  }
  function loadStore() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.tracks) && parsed.tracks.length > 0) {
          if (!parsed.settings) parsed.settings = { gemini_api_key: '' };
          if (!parsed.sessions) parsed.sessions = {};
          return parsed;
        }
      }
    } catch (e) {}
    var fresh = clone(SEED);
    fresh.sessions = {};
    saveStore(fresh);
    return fresh;
  }
  function saveStore(store) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) {}
  }
  function nextId(arr) {
    var max = 0;
    for (var i = 0; i < arr.length; i++) if ((arr[i].id || 0) > max) max = arr[i].id;
    return max + 1;
  }
  function publicBaseUrl() {
    try {
      if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
        var p = window.location.pathname.replace(/[^/]*$/, '');
        return window.location.origin + p;
      }
    } catch (e) {}
    return 'https://masarak-pro.netlify.app/';
  }
  function utf8ToBase64Url(str) {
    try {
      var bytes = new TextEncoder().encode(str);
      var bin = '';
      for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      return btoa(bin).replace(/\\+/g, '-').replace(/\\//g, '_').replace(/=+$/, '');
    } catch (e) { return ''; }
  }
  function base64UrlToUtf8(b64u) {
    try {
      var b64 = String(b64u || '').replace(/-/g, '+').replace(/_/g, '/');
      while (b64.length % 4) b64 += '=';
      var bin = atob(b64);
      var bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return new TextDecoder().decode(bytes);
    } catch (e) { return ''; }
  }
  function encodePortfolioSnapshot(store, username) {
    try {
      var user = store.users.find(function (u) { return u.username.toLowerCase() === String(username || '').toLowerCase(); });
      if (!user) return '';
      var track = store.tracks.find(function (t) { return t.id === user.active_track_id; }) || store.tracks[0];
      var projs = store.user_projects.filter(function (up) { return up.user_id === user.id && up.is_public && up.status === 'completed'; }).map(function (p) {
        var tr = store.tracks.find(function (t) { return t.id === p.track_id; }) || {};
        return {
          t_ar: p.custom_title_ar, t_en: p.custom_title_en,
          tr_ar: tr.name_ar || '', tr_en: tr.name_en || '',
          cs_ar: String(p.case_study_ar || p.raw_notes || '').slice(0, 420),
          cs_en: String(p.case_study_en || '').slice(0, 420),
          st: safeJsonParse(p.tech_stack, []).slice(0, 6),
          b_ar: safeJsonParse(p.cv_bullets_ar, []).slice(0, 3),
          b_en: safeJsonParse(p.cv_bullets_en, []).slice(0, 3),
          gh: p.github_url || '', dm: p.demo_url || '',
        };
      });
      var snap = {
        u: { n: user.name, ne: user.name_en, un: user.username, em: user.email, ha: user.headline_ar, he: user.headline_en, ba: user.bio_ar, be: user.bio_en, gh: user.github_url, li: user.linkedin_url, ta: track ? track.name_ar : '', te: track ? track.name_en : '' },
        p: projs,
      };
      var enc = utf8ToBase64Url(JSON.stringify(snap));
      return enc && enc.length <= 12000 ? enc : '';
    } catch (e) { return ''; }
  }
  function decodePortfolioHash() {
    try {
      var h = window.location.hash || '';
      if (h.indexOf('#p=') !== 0) return null;
      var raw = base64UrlToUtf8(h.slice(3));
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      return parsed && parsed.u ? parsed : null;
    } catch (e) { return null; }
  }
  function portfolioUrlFor(username) {
    var base = publicBaseUrl() + 'portfolio.html?u=' + encodeURIComponent(username || 'mazen');
    try {
      if (window.MasarakCloud && window.MasarakCloud.isEnabled()) {
        return base;
      }
      if (username && username.toLowerCase() !== 'mazen') {
        var st = loadStore();
        var enc = encodePortfolioSnapshot(st, username);
        if (enc) return base + '#p=' + enc;
      }
    } catch (e) {}
    return base;
  }
  function stripUser(u) {
    if (!u) return null;
    var c = clone(u);
    delete c.password;
    return c;
  }
  function getSessionUser(store, headers) {
    var tok = '';
    if (headers) {
      var auth = headers.Authorization || headers.authorization || '';
      if (String(auth).toLowerCase().indexOf('bearer ') === 0) tok = String(auth).slice(7).trim();
    }
    if (!tok) { try { tok = localStorage.getItem(TOKEN_KEY) || ''; } catch (e) {} }
    if (!tok) return null;
    var uid = store.sessions && store.sessions[tok];
    if (!uid) return null;
    return store.users.find(function (u) { return u.id === uid; }) || null;
  }
  function updateStreak(user) {
    var today = new Date().toISOString().slice(0, 10);
    var yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    if (user.last_active_date === today) { if ((user.streak_count || 0) < 1) user.streak_count = 1; }
    else if (user.last_active_date === yesterday) user.streak_count = (user.streak_count || 0) + 1;
    else user.streak_count = 1;
    user.last_active_date = today;
    return user.streak_count;
  }
  function formatUp(row) {
    if (!row) return null;
    var c = clone(row);
    c.cv_bullets_ar = safeJsonParse(c.cv_bullets_ar, []);
    c.cv_bullets_en = safeJsonParse(c.cv_bullets_en, []);
    c.tech_stack = safeJsonParse(c.tech_stack, []);
    c.is_public = Boolean(c.is_public);
    return c;
  }
  function getUserStats(store, user) {
    var completed = store.user_projects.filter(function (up) { return up.user_id === user.id && up.status === 'completed'; }).length;
    var inProg = store.user_projects.filter(function (up) { return up.user_id === user.id && up.status === 'in_progress'; }).length;
    var doneTasks = store.user_task_progress.filter(function (pr) { return pr.user_id === user.id && pr.is_done; }).length;
    var totalTasks = store.project_tasks.length;
    var tracks = store.tracks.slice().sort(function (a, b) { return a.sort_order - b.sort_order || a.id - b.id; });
    var activeTrack = tracks.find(function (t) { return t.id === user.active_track_id; }) || tracks[0] || null;
    var nextStep = null;
    var activeProg = { done: 0, total: 0, percent: 0 };
    if (activeTrack) {
      var projs = store.project_templates.filter(function (p) { return p.track_id === activeTrack.id; }).sort(function (a, b) { return a.sort_order - b.sort_order; });
      var list = [];
      projs.forEach(function (p) {
        var tks = store.project_tasks.filter(function (tk) { return tk.project_template_id === p.id; }).sort(function (a, b) { return a.sort_order - b.sort_order; });
        tks.forEach(function (tk) {
          var pr = store.user_task_progress.find(function (x) { return x.user_id === user.id && x.project_task_id === tk.id; });
          list.push({ p: p, tk: tk, is_done: Boolean(pr && pr.is_done) });
        });
      });
      var d = list.filter(function (x) { return x.is_done; }).length;
      activeProg = { done: d, total: list.length, percent: list.length ? Math.round((d / list.length) * 100) : 0 };
      var first = list.find(function (x) { return !x.is_done; });
      if (first) {
        nextStep = {
          track_id: activeTrack.id,
          track_name_ar: activeTrack.name_ar,
          track_color: activeTrack.color,
          template_id: first.p.id,
          project_title_ar: first.p.title_ar,
          project_title_en: first.p.title_en,
          task_id: first.tk.id,
          task_title_ar: first.tk.title_ar,
          hint_ar: first.tk.hint_ar,
        };
      }
    }
    return {
      completed_projects: completed,
      in_progress_projects: inProg,
      done_tasks: doneTasks,
      total_tasks: totalTasks,
      overall_percent: totalTasks ? Math.round((doneTasks / totalTasks) * 100) : 0,
      active_track: activeTrack,
      active_track_progress: activeProg,
      next_step: nextStep,
    };
  }
  function buildTracksResponse(store, userId) {
    var tracks = store.tracks.slice().sort(function (a, b) { return a.sort_order - b.sort_order || a.id - b.id; });
    return tracks.map(function (t) {
      var projs = store.project_templates.filter(function (p) { return p.track_id === t.id; }).sort(function (a, b) { return a.sort_order - b.sort_order; }).map(function (p) {
        var tks = store.project_tasks.filter(function (tk) { return tk.project_template_id === p.id; }).sort(function (a, b) { return a.sort_order - b.sort_order; }).map(function (tk) {
          var pr = userId ? store.user_task_progress.find(function (x) { return x.user_id === userId && x.project_task_id === tk.id; }) : null;
          return Object.assign({}, tk, { is_done: Boolean(pr && pr.is_done), completed_at: pr ? pr.completed_at : null });
        });
        var doneCount = tks.filter(function (tk) { return tk.is_done; }).length;
        var up = userId ? store.user_projects.find(function (x) { return x.user_id === userId && x.project_template_id === p.id; }) : null;
        return Object.assign({}, p, {
          suggested_tech: safeJsonParse(p.suggested_tech, []),
          tasks: tks,
          total_tasks: tks.length,
          done_tasks: doneCount,
          progress_percent: tks.length ? Math.round((doneCount / tks.length) * 100) : 0,
          user_project: formatUp(up),
          status: up ? up.status : (doneCount > 0 ? 'in_progress' : 'not_started'),
        });
      });
      var tt = projs.reduce(function (a, p) { return a + p.total_tasks; }, 0);
      var dt = projs.reduce(function (a, p) { return a + p.done_tasks; }, 0);
      return Object.assign({}, t, {
        projects: projs,
        total_projects: projs.length,
        completed_projects: projs.filter(function (p) { return p.status === 'completed'; }).length,
        total_tasks: tt,
        done_tasks: dt,
        progress_percent: tt ? Math.round((dt / tt) * 100) : 0,
      });
    });
  }
  function makeJsonResponse(data, status) {
    return new Response(JSON.stringify(data), {
      status: status || 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  }
  function escXml(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
  }
  function trunc(s, m) { var str = String(s || '').trim(); return str.length > m ? str.slice(0, m - 1) + '…' : str; }

  function buildQrSvg(url, size, dark) {
    if (window.MasarakQR && window.MasarakQR.toSvg) {
      return window.MasarakQR.toSvg(url, { width: size || 180, margin: 1, color: { dark: dark || '#4D2C87', light: '#FFFFFF' } });
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#fff"/></svg>';
  }

  function buildShareCard(user, project, portfolioUrl) {
    var titleAr = trunc(project.custom_title_ar || project.template_title_ar || 'مشروع عملي', 56);
    var titleEn = trunc(project.custom_title_en || project.template_title_en || titleAr, 58);
    var trackAr = project.track_name_ar || 'تقنية المعلومات';
    var trackEn = project.track_name_en || 'Information Technology';
    var stack = safeJsonParse(project.tech_stack, []).slice(0, 5);
    var ownerName = user.name || user.username;
    var qrRaw = buildQrSvg(portfolioUrl, 150, '#4D2C87');
    var qrInner = qrRaw.replace(/^[\\s\\S]*?<svg[^>]*>/, '').replace(/<\\/svg>\\s*$/, '');
    var vbMatch = qrRaw.match(/viewBox="([^"]+)"/);
    var vb = vbMatch ? vbMatch[1] : '0 0 33 33';
    var chips = stack.map(function (tech, idx) {
      var label = trunc(tech, 16);
      var w = Math.max(88, Math.min(180, label.length * 10 + 28));
      var x = 1096 - idx * 145;
      return '<g transform="translate(' + Math.max(300, x - w) + ',374)"><rect width="' + w + '" height="38" rx="19" fill="#EFEAF7" stroke="#DDD6EB" stroke-width="1.5"/><text x="' + (w / 2) + '" y="25" text-anchor="middle" fill="#4D2C87" font-family="Plus Jakarta Sans, Segoe UI, sans-serif" font-size="16" font-weight="700">' + escXml(label) + '</text></g>';
    }).join('');
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">'
      + '<rect width="1200" height="630" fill="#4D2C87"/>'
      + '<circle cx="1120" cy="80" r="190" fill="rgba(255,255,255,0.06)"/>'
      + '<circle cx="80" cy="570" r="170" fill="rgba(245,184,24,0.14)"/>'
      + '<rect x="52" y="48" width="1096" height="534" rx="34" fill="#FFFFFF"/>'
      + '<rect x="92" y="92" width="178" height="44" rx="22" fill="#ECFDF3" stroke="#C4F0D3" stroke-width="2"/>'
      + '<text x="181" y="121" text-anchor="middle" fill="#15803D" font-family="Cairo, Segoe UI, sans-serif" font-size="18" font-weight="800">مشروع مُنجز وموثّق ✓</text>'
      + '<g transform="translate(918,88)"><rect x="142" y="0" width="48" height="48" rx="14" fill="#4D2C87"/>'
      + '<path d="M153 31 L161 20 L169 26 L179 14" fill="none" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>'
      + '<circle cx="179" cy="14" r="4" fill="#F5B818"/>'
      + '<text x="128" y="33" text-anchor="end" fill="#4D2C87" font-family="Cairo, Segoe UI, sans-serif" font-size="26" font-weight="800">مسارك</text></g>'
      + '<text x="1108" y="198" text-anchor="end" fill="#4D2C87" font-family="Cairo, Segoe UI, sans-serif" font-size="21" font-weight="700" direction="rtl">' + escXml(trackAr + ' · ' + trackEn) + '</text>'
      + '<text x="1108" y="268" text-anchor="end" fill="#231936" font-family="Cairo, Segoe UI, sans-serif" font-size="40" font-weight="800" direction="rtl">' + escXml(titleAr) + '</text>'
      + '<text x="1108" y="322" text-anchor="end" fill="#6E6880" font-family="Plus Jakarta Sans, Segoe UI, sans-serif" font-size="24" font-weight="600">' + escXml(titleEn) + '</text>'
      + chips
      + '<line x1="92" y1="448" x2="1108" y2="448" stroke="#EAE6F3" stroke-width="2"/>'
      + '<g transform="translate(92,466)"><rect width="94" height="94" rx="14" fill="#FFFFFF" stroke="#DDD6EB" stroke-width="2"/><svg x="7" y="7" width="80" height="80" viewBox="' + escXml(vb) + '">' + qrInner + '</svg></g>'
      + '<text x="204" y="505" fill="#231936" font-family="Cairo, Segoe UI, sans-serif" font-size="18" font-weight="700">امسح الرمز لفتح المعرض</text>'
      + '<text x="204" y="534" fill="#6E6880" font-family="Plus Jakarta Sans, Segoe UI, sans-serif" font-size="15" font-weight="600">' + escXml(trunc(portfolioUrl.replace(/^https?:\\/\\//, ''), 42)) + '</text>'
      + '<text x="1108" y="506" text-anchor="end" fill="#231936" font-family="Cairo, Segoe UI, sans-serif" font-size="26" font-weight="800" direction="rtl">' + escXml(ownerName) + '</text>'
      + '<text x="1108" y="538" text-anchor="end" fill="#4D2C87" font-family="Plus Jakarta Sans, Segoe UI, sans-serif" font-size="17" font-weight="700">@' + escXml(user.username) + '</text>'
      + '</svg>';

    var tags = stack.slice(0, 4).map(function (t) { return '#' + String(t).replace(/[^a-zA-Z0-9\\u0600-\\u06FF]/g, ''); }).filter(function (t) { return t.length > 1; });
    var post_ar = [
      'الحمد لله، أتممت اليوم مشروعي العملي الجديد: «' + (project.custom_title_ar || project.template_title_ar) + '» ضمن مسار ' + trackAr + ' عبر منصة مسارك.',
      stack.length ? 'التقنيات المستخدمة: ' + stack.join(' · ') : '',
      'يمكنك استعراض تفاصيل المشروع وباقي أعمالي في معرضي العام:',
      portfolioUrl, '', ['#مسارك', '#تقنية_المعلومات'].concat(tags).join(' ')
    ].filter(function (x) { return x !== null; }).join('\\n').replace(/\\n{3,}/g, '\\n\\n');
    var post_en = [
      'Excited to share my latest completed project: "' + (project.custom_title_en || project.template_title_en || titleAr) + '" as part of the ' + trackEn + ' track on Masarak.',
      stack.length ? 'Tech Stack: ' + stack.join(' · ') : '',
      'Explore the full case study and my verified portfolio here:',
      portfolioUrl, '', ['#Masarak', '#SoftwareEngineering', '#Portfolio'].concat(tags).join(' ')
    ].filter(function (x) { return x !== null; }).join('\\n').replace(/\\n{3,}/g, '\\n\\n');
    return { svg: svg, post_ar: post_ar, post_en: post_en, portfolio_url: portfolioUrl };
  }

  function buildCertificateSvg(user, track, doneProjs, portfolioUrl) {
    var trackAr = (track && track.name_ar) || 'تقنية المعلومات';
    var trackEn = (track && track.name_en) || 'Information Technology';
    var code = 'MSR-' + new Date().getFullYear() + '-' + String((track && track.slug) || 'IT').slice(0, 2).toUpperCase() + '-' + String(user.username || 'USER').slice(0, 4).toUpperCase();
    var qrRaw = buildQrSvg(portfolioUrl, 140, '#4D2C87');
    var qrInner = qrRaw.replace(/^[\\s\\S]*?<svg[^>]*>/, '').replace(/<\\/svg>\\s*$/, '');
    var vbMatch = qrRaw.match(/viewBox="([^"]+)"/);
    var vb = vbMatch ? vbMatch[1] : '0 0 33 33';
    var issueDate = new Date().toISOString().slice(0, 10);
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="1400" height="990" viewBox="0 0 1400 990" direction="ltr">'
      + '<rect width="1400" height="990" fill="#4D2C87"/>'
      + '<rect x="40" y="40" width="1320" height="910" rx="28" fill="#FFFFFF" stroke="#F5B818" stroke-width="6"/>'
      + '<rect x="64" y="64" width="1272" height="862" rx="18" fill="none" stroke="#DDD6EB" stroke-width="2.5"/>'
      + '<circle cx="700" cy="148" r="44" fill="#4D2C87"/>'
      + '<path d="M678 160 L692 142 L706 152 L722 132" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>'
      + '<circle cx="722" cy="132" r="6" fill="#F5B818"/>'
      + '<text x="700" y="242" text-anchor="middle" fill="#4D2C87" font-family="Cairo, Segoe UI, sans-serif" font-size="38" font-weight="800">شهادة إتمام وإنجاز عملي</text>'
      + '<text x="700" y="286" text-anchor="middle" fill="#6E6880" font-family="Plus Jakarta Sans, Segoe UI, sans-serif" font-size="22" font-weight="700" letter-spacing="2">CERTIFICATE OF PRACTICAL ACHIEVEMENT</text>'
      + '<line x1="460" y1="318" x2="940" y2="318" stroke="#F5B818" stroke-width="4" stroke-linecap="round"/>'
      + '<text x="700" y="388" text-anchor="middle" fill="#6E6880" font-family="Cairo, Segoe UI, sans-serif" font-size="24" font-weight="600">تشهد منصة مسارك بأن الخريج / المطوّر</text>'
      + '<text x="700" y="468" text-anchor="middle" fill="#231936" font-family="Cairo, Segoe UI, sans-serif" font-size="56" font-weight="800">' + escXml(user.name || user.username) + '</text>'
      + '<text x="700" y="514" text-anchor="middle" fill="#6E6880" font-family="Plus Jakarta Sans, Segoe UI, sans-serif" font-size="26" font-weight="600">' + escXml(user.name_en || user.name || user.username) + '</text>'
      + '<text x="700" y="582" text-anchor="middle" fill="#6E6880" font-family="Cairo, Segoe UI, sans-serif" font-size="24" font-weight="600">قد أتمّ مشاريع عملية موثّقة ضمن مسار</text>'
      + '<rect x="340" y="612" width="720" height="84" rx="42" fill="#EFEAF7" stroke="#DDD6EB" stroke-width="2"/>'
      + '<text x="700" y="665" text-anchor="middle" fill="#4D2C87" font-family="Cairo, Segoe UI, sans-serif" font-size="32" font-weight="800">' + escXml(trackAr + ' · ' + trackEn) + '</text>'
      + '<text x="700" y="742" text-anchor="middle" fill="#15803D" font-family="Cairo, Segoe UI, sans-serif" font-size="22" font-weight="700">عدد المشاريع الموثّقة: ' + doneProjs + ' ✓</text>'
      + '<line x1="140" y1="784" x2="1260" y2="784" stroke="#EAE6F3" stroke-width="2"/>'
      + '<g transform="translate(140,806)"><rect width="104" height="104" rx="14" fill="#FFFFFF" stroke="#DDD6EB" stroke-width="2"/><svg x="8" y="8" width="88" height="88" viewBox="' + escXml(vb) + '">' + qrInner + '</svg></g>'
      + '<text x="268" y="850" text-anchor="start" fill="#231936" font-family="Cairo, Segoe UI, sans-serif" font-size="20" font-weight="800">رمز التحقق من الشهادة</text>'
      + '<text x="268" y="884" text-anchor="start" fill="#4D2C87" font-family="Plus Jakarta Sans, Segoe UI, sans-serif" font-size="18" font-weight="700">' + escXml(code) + '</text>'
      + '<text x="1240" y="846" text-anchor="end" fill="#231936" font-family="Cairo, Segoe UI, sans-serif" font-size="24" font-weight="800">منصة مسارك — Masarak</text>'
      + '<text x="1240" y="884" text-anchor="end" fill="#6E6880" font-family="Plus Jakarta Sans, Segoe UI, sans-serif" font-size="18" font-weight="600">تاريخ الإصدار: ' + escXml(issueDate) + ' · @' + escXml(user.username) + '</text>'
      + '</svg>';
    return { svg: svg, verify_url: portfolioUrl, code: code, track_name_ar: trackAr };
  }

  function mentorFallback(body) {
    var mode = body.mode || 'readme';
    var titleAr = String(body.title_ar || 'مشروع عملي').trim();
    var titleEn = String(body.title_en || titleAr).trim();
    var trackAr = String(body.track_name_ar || 'تقنية المعلومات').trim();
    var trackEn = String(body.track_name_en || 'Information Technology').trim();
    var stack = parseTechList(body.tech_stack);
    var tasks = Array.isArray(body.completed_tasks) ? body.completed_tasks.filter(Boolean).slice(0, 6) : [];
    var githubUrl = String(body.github_url || '').trim();
    var demoUrl = String(body.demo_url || '').trim();
    var author = String(body.author_name || 'IT Graduate').trim();
    var pUrl = String(body.portfolio_url || 'https://masarak-pro.netlify.app/').trim();
    if (mode === 'career_score') {
      var comp = Math.max(0, Number(body.completed_projects || 0));
      var dT = Math.max(0, Number(body.done_tasks || 0));
      var tT = Math.max(1, Number(body.total_tasks || 1));
      var strk = Math.max(0, Number(body.streak_count || 0));
      var sk = parseTechList(body.skills);
      var sc = Math.min(98, Math.max(15, 20 + Math.min(34, comp * 12) + Math.min(20, Math.round((dT / tT) * 20)) + Math.min(10, sk.length * 2) + Math.min(8, strk)));
      return {
        ok: true, provider: 'masarak-smart-mentor', mode: 'career_score', score: sc,
        grade_ar: sc >= 80 ? 'جاهز للتقديم بثقة على الوظائف والعمل الحر' : sc >= 55 ? 'مستوى جيد جداً — أكمل التوثيق للتميز' : 'بداية قوية — ركّز على إنهاء مشروعين موثّقين',
        strengths: ['اختيار مسار واضح (' + trackAr + ') يمنع التشتت.', comp >= 1 ? 'لديك ' + comp + ' مشاريع موثقة جاهزة للعرض.' : 'تنظيم مهامك يسرّع بناء معرضك.', strk >= 3 ? 'سلسلة التزام ممتازة (' + strk + ' أيام).' : 'بدأت فعلياً ببناء خطة مهنية واضحة.'],
        gaps: ['أكمل 3 مشاريع عملية متنوعة بروابط معاينة حية.', 'حدّث رابط GitHub وأضف ملف README ثنائي اللغة.', 'تدرّب أسبوعياً على إجابات المقابلات بأسلوب STAR.'],
        plan_30d: [
          { week: 1, title_ar: 'تثبيت المشروع الرئيسي', focus_ar: 'إنجاز 50% من مهام مشروع عملي ورفعه على GitHub.', deliverable_ar: 'مستودع منظم' },
          { week: 2, title_ar: 'الإنهاء والنشر الحي', focus_ar: 'الاختبار على الهاتف ونشر نسخة Demo.', deliverable_ar: 'رابط معاينة حية' },
          { week: 3, title_ar: 'التوثيق والسيرة الذاتية', focus_ar: 'كتابة دراسة حالة وتصدير CV PDF.', deliverable_ar: 'معرض موثّق + CV' },
          { week: 4, title_ar: 'المقابلات والتقديم', focus_ar: 'تقديم 10 طلبات توظيف أو عروض عمل حر.', deliverable_ar: '10 تقديمات فعلية' }
        ]
      };
    }
    if (mode === 'interview_eval') {
      var ans = String(body.answer || '').trim();
      var wc = ans.split(/\\s+/).filter(Boolean).length;
      var es = Math.min(94, Math.max(30, 42 + Math.round(wc * 1.2)));
      return {
        ok: true, provider: 'masarak-smart-mentor', mode: 'interview_eval', score: es,
        verdict_ar: es >= 78 ? 'إجابة ممتازة ومقنعة!' : 'إجابة جيدة وتحتاج تفصيل عملي أكبر',
        strengths_ar: ['بداية واضحة ومركّزة على السؤال.'],
        improve_ar: ['استخدم أسلوب STAR واختم بنتيجة رقمية أو أثر واضح.'],
        model_answer_ar: 'ابدأ بتحديد المشكلة، ثم التقنية التي اخترتها ولماذا، ثم التحدي التقني وطريقة حله، واختم بالنتيجة الملموسة في رابط مشروعك.'
      };
    }
    if (mode === 'proposal') {
      var brief = String(body.brief || 'تنفيذ مشروع تقني متكامل').trim();
      var budget = String(body.budget || 'حسب الاتفاق').trim();
      var days = String(body.days || '7').trim();
      var stTxt = stack.length ? stack.join('، ') : 'أحدث التقنيات المناسبة';
      return {
        ok: true, provider: 'masarak-smart-mentor', mode: 'proposal',
        proposal_ar: 'مرحباً، قرأت تفاصيل مشروعك بعناية:\\n«' + brief.slice(0, 180) + '»\\n\\nيمكنني تنفيذ المطلوب ضمن ' + trackAr + ' باستخدام (' + stTxt + ') خلال ' + days + ' أيام بميزانية ' + budget + '.\\nنماذج أعمالي: ' + pUrl + '\\nمع التحية، ' + author,
        proposal_en: 'Hi! I reviewed your brief carefully and can deliver it using ' + (stack.join(', ') || 'modern tooling') + ' in ' + days + ' days (' + budget + ').\\nPortfolio: ' + pUrl + '\\nBest, ' + author,
        tips_ar: ['خصّص أول سطر بذكر تفصيل من وصف العميل.', 'أرفق رابط معرض أعمالك مباشرة.', 'اقترح تقسيم الدفعات 30% / 40% / 30%.']
      };
    }
    if (mode === 'readme') {
      var badges = (stack.length ? stack : ['IT']).slice(0, 6).map(function (s) {
        return '![' + s + '](https://img.shields.io/badge/' + encodeURIComponent(s) + '-4D2C87?style=flat-square)';
      }).join(' ');
      var features = tasks.length ? tasks.map(function (t) { return '- [x] ' + t; }).join('\\n') : '- [x] Clean architecture and modular structure\\n- [x] Input validation and error handling\\n- [x] Documentation and mobile responsiveness';
      var readme = '# ' + titleEn + ' — ' + titleAr + '\\n\\n' + badges + '\\n\\n> Built as part of the **' + trackEn + ' (' + trackAr + ')** track on **[Masarak](https://masarak-pro.netlify.app/)**.' + '\\n\\n## Overview | نظرة عامة\\n' + (body.raw_notes || ('A practical, recruiter-ready ' + trackEn + ' project.')) + '\\n\\n' + (demoUrl ? '**Live Demo:** ' + demoUrl + '\\n' : '') + (githubUrl ? '**Repository:** ' + githubUrl + '\\n' : '') + '\\n## Key Features | أبرز المزايا\\n' + features + '\\n\\n## Tech Stack\\n' + (stack.length ? stack : ['Modern Tooling', 'Git & GitHub']).map(function (s) { return '- **' + s + '**'; }).join('\\n') + '\\n\\n## Author\\n- **' + author + '**\\n- Portfolio: [' + pUrl + '](' + pUrl + ')\\n';
      return { ok: true, provider: 'masarak-smart-mentor', mode: 'readme', readme: readme };
    }
    var topTech = stack[0] || 'التقنيات الأساسية في المشروع';
    return {
      ok: true,
      provider: 'masarak-smart-mentor',
      mode: 'interview',
      questions: [
        { q_ar: 'اشرح لي فكرة مشروع «' + titleAr + '» والمشكلة الواقعية التي يحلها؟', q_en: 'Walk me through "' + titleEn + '" and the problem it solves.', answer_ar: 'ابدأ بالمشكلة مباشرة ثم وضّح الحل الذي بنيته باستخدام ' + topTech + ' ضمن مسار ' + trackAr + ' واختم بالنتيجة الملموسة.', tip_ar: 'استخدم أسلوب STAR: الموقف ← المهمة ← التنفيذ ← النتيجة.' },
        { q_ar: 'لماذا اخترت استخدام ' + topTech + ' بدلاً من البدائل الأخرى؟', q_en: 'Why did you choose ' + topTech + ' over alternatives?', answer_ar: 'قارن بين الأداء وسهولة الصيانة والبدائل المتاحة مع توضيح سبب اختيارك والتوازن الهندسي.', tip_ar: 'مديرو التوظيف يقدّرون من يعرف عيوب أدواته وليس مزاياها فقط.' },
        { q_ar: 'ما أصعب مشكلة تقنية واجهتك أثناء التنفيذ وكيف حللتها؟', q_en: 'What was the hardest technical bug you solved here?', answer_ar: 'اذكر خللًا حقيقيًا وخطوات التشخيص والاختبار التي قادتك للحل النهائي.', tip_ar: 'اذكر كيف ضمنت عدم تكرار المشكلة.' },
        { q_ar: 'كيف ضمنت أمان البيانات ومعالجة الأخطاء في المشروع؟', q_en: 'How did you handle validation, security, and edge cases?', answer_ar: 'اشرح التحقق من مدخلات المستخدم وحماية المفاتيح ومعالجة حالات انقطاع الشبكة.', tip_ar: 'اربط إجابتك بمثال عملي من الكود.' },
        { q_ar: 'لو أتيح لك أسبوع إضافي لتطوير المشروع، ماذا ستضيف؟', q_en: 'What would you improve with one extra week?', answer_ar: 'اذكر اختبارات آلية ومراقبة أداء وتحسين تجربة المستخدم على الهواتف.', tip_ar: 'هذا السؤال يقيس تفكيرك الهندسي وطموحك للمنتج.' }
      ]
    };
  }

  function smartPolishFallback(body) {
    var tech = parseTechList(body.tech_stack);
    var tasks = Array.isArray(body.completed_tasks) ? body.completed_tasks : [];
    var notes = String(body.raw_notes || '').trim();
    var titleAr = String(body.title_ar || 'مشروع عملي').trim();
    var titleEn = String(body.title_en || titleAr).trim();
    var trAr = String(body.track_name_ar || 'تقنية المعلومات').trim();
    var trEn = String(body.track_name_en || 'Information Technology').trim();
    var techAr = tech.length ? tech.slice(0, 6).join('، ') : 'تقنيات حديثة ومعايير هندسية احترافية';
    var techEn = tech.length ? tech.slice(0, 6).join(', ') : 'modern industry-standard tooling';
    var deliv = String(body.deliverable_type || 'GitHub Repo + Live Demo');
    return {
      provider: 'masarak-smart-engine',
      case_study_ar: [
        'في إطار مسار ' + trAr + '، تم تصميم وبناء مشروع «' + titleAr + '» لمعالجة تحدٍ واقعي وتقديم تجربة عملية جاهزة للعرض أمام فرق التوظيف.',
        (notes ? 'ركّز التنفيذ على: ' + notes.replace(/[.。]+$/, '') + '. ' : '') + 'اعتمد البناء على ' + techAr + ' لضمان جودة الأداء وسهولة الصيانة.',
        (tasks.length ? 'أُنجزت ' + tasks.length + ' مراحل هندسية متكاملة شملت: ' + tasks.slice(0, 4).join('، ') + '.' : 'شمل العمل التخطيط المعماري والتنفيذ والاختبار والتوثيق الاحترافي.') + ' المخرَج موثّق بصيغة (' + deliv + ').'
      ].join('\\n\\n'),
      case_study_en: [
        'As part of the ' + trEn + ' track, I designed and built "' + titleEn + '" to solve a practical real-world challenge with a recruiter-ready deliverable.',
        (notes ? 'Key highlights: ' + notes.replace(/[.。]+$/, '') + '. ' : '') + 'Built using ' + techEn + ' for clean maintainability and strong performance.',
        (tasks.length ? 'Completed ' + tasks.length + ' structured milestones from scoping to final release.' : 'Delivered end-to-end across design, implementation, testing, and documentation.') + ' Deliverable: ' + deliv + '.'
      ].join('\\n\\n'),
      cv_bullets_ar: [
        'تصميم وتطوير «' + titleAr + '» ضمن مسار ' + trAr + ' باستخدام ' + techAr + ' مع تسليم موثّق (' + deliv + ').',
        tasks.length ? 'تنفيذ ' + tasks.length + ' مهام هندسية متدرجة شملت ' + tasks[0] + (tasks[1] ? ' و' + tasks[1] : '') + '.' : 'تطبيق هيكلة نظيفة ومعالجة أخطاء متكاملة لضمان استقرار النظام.',
        notes ? 'تحقيق نتيجة عملية واضحة من خلال: ' + notes.slice(0, 120) + '.' : 'توثيق المشروع كدراسة حالة ثنائية اللغة جاهزة لمقابلات التوظيف.'
      ],
      cv_bullets_en: [
        'Engineered "' + titleEn + '" for the ' + trEn + ' track using ' + techEn + ', delivered as a verified ' + deliv + '.',
        tasks.length ? 'Completed ' + tasks.length + ' milestone-driven engineering tasks from scoping through testing and release readiness.' : 'Applied clean architecture, error handling, and clear documentation for production maintainability.',
        'Authored a bilingual case study highlighting architecture, trade-offs, and practical impact.'
      ]
    };
  }

  var origFetch = window.fetch.bind(window);

  async function githubAudit(body) {
    var rawUrl = String(body.github_url || '').trim();
    var parsed = null;
    try {
      var cand = /^https?:\\/\\//i.test(rawUrl) ? rawUrl : 'https://' + rawUrl;
      var u = new URL(cand);
      var parts = u.pathname.split('/').filter(Boolean);
      if (/(^|\\.)github\\.com$/i.test(u.hostname) && parts.length >= 2) {
        parsed = { owner: parts[0], repo: parts[1].replace(/\\.git$/i, '') };
      }
    } catch (e) {}

    if (parsed) {
      try {
        var base = 'https://api.github.com/repos/' + parsed.owner + '/' + parsed.repo;
        var results = await Promise.all([
          origFetch(base).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }),
          origFetch(base + '/readme').then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }),
          origFetch(base + '/languages').then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }),
        ]);
        var repo = results[0], readme = results[1], langs = results[2];
        if (repo) {
          var readmeSize = readme ? Number(readme.size || 0) : 0;
          var detected = langs ? Object.keys(langs).slice(0, 6) : [];
          var hasDemo = Boolean(String(repo.homepage || '').trim() || String(body.demo_url || '').trim());
          var hasDesc = Boolean(String(repo.description || '').trim());
          var daysAgo = repo.pushed_at ? Math.floor((Date.now() - new Date(repo.pushed_at).getTime()) / 86400000) : 999;
          var checks = [
            { key: 'repo', label_ar: 'مستودع GitHub عام وصالح', passed: true, points: 20, max: 20, tip_ar: repo.full_name + ' — ' + (repo.stargazers_count || 0) + ' نجمة' },
            { key: 'readme', label_ar: 'ملف README.md مفصّل', passed: readmeSize >= 400, points: readmeSize >= 400 ? 25 : readmeSize > 0 ? 12 : 0, max: 25, tip_ar: readmeSize >= 400 ? 'ممتاز! حجم التوثيق ' + readmeSize + ' بايت.' : 'أضف تفاصيل أكثر ولقطات شاشة في README.md.' },
            { key: 'description', label_ar: 'وصف واضح في أعلى المستودع', passed: hasDesc, points: hasDesc ? 15 : 0, max: 15, tip_ar: hasDesc ? 'الوصف: ' + String(repo.description).slice(0, 75) : 'أضف وصفاً قصيراً في قسم About على GitHub.' },
            { key: 'languages', label_ar: 'اكتشاف اللغات البرمجية', passed: detected.length > 0, points: detected.length > 0 ? 15 : 0, max: 15, tip_ar: detected.length ? 'تم اكتشاف: ' + detected.join('، ') : 'لم تُرصد لغات بعد.' },
            { key: 'demo', label_ar: 'رابط معاينة حية أو تقرير', passed: hasDemo, points: hasDemo ? 15 : 0, max: 15, tip_ar: hasDemo ? 'الرابط متوفر.' : 'أضف رابط Demo أو تقرير.' },
            { key: 'activity', label_ar: 'نشاط وتحديث حديث', passed: daysAgo <= 180, points: daysAgo <= 180 ? 10 : 4, max: 10, tip_ar: 'آخر تحديث قبل ' + daysAgo + ' يوم.' },
          ];
          var score = checks.reduce(function (s, c) { return s + c.points; }, 0);
          return {
            score: score,
            grade_ar: score >= 85 ? 'جاهز للتوظيف بقوة' : score >= 65 ? 'جيد جداً ويحتاج لمسات بسيطة' : 'مقبول ويحتاج تحسين التوثيق',
            live_fetched: true,
            note_ar: 'تم فحص المستودع مباشرة من GitHub بنجاح.',
            detected_languages: detected,
            checks: checks,
          };
        }
      } catch (e) {}
    }

    var notesLen = String(body.raw_notes || '').trim().length;
    var techList = parseTechList(body.tech_stack);
    var hasDemoF = Boolean(String(body.demo_url || '').trim());
    var fChecks = [
      { key: 'repo', label_ar: 'رابط مستودع GitHub صالح', passed: Boolean(parsed), points: parsed ? 20 : 0, max: 20, tip_ar: parsed ? 'تم التحقق من صيغة الرابط.' : 'أدخل رابط GitHub صحيح.' },
      { key: 'readme', label_ar: 'وجود وصف وتوثيق كافٍ', passed: notesLen >= 60, points: notesLen >= 60 ? 15 : notesLen > 0 ? 8 : 0, max: 25, tip_ar: 'أضف README مفصّل مع صور وخطوات تشغيل.' },
      { key: 'description', label_ar: 'وصف مختصر للمشروع', passed: notesLen >= 25, points: notesLen >= 25 ? 12 : 0, max: 15, tip_ar: 'أضف وصفاً واضحاً في أعلى المستودع.' },
      { key: 'tech', label_ar: 'تحديد التقنيات المستخدمة', passed: techList.length >= 2, points: techList.length >= 2 ? 12 : 0, max: 15, tip_ar: 'اذكر أهم التقنيات والأدوات.' },
      { key: 'demo', label_ar: 'رابط معاينة حية أو تقرير', passed: hasDemoF, points: hasDemoF ? 15 : 0, max: 15, tip_ar: 'إضافة رابط معاينة يضاعف فرص المراجعة.' },
      { key: 'activity', label_ar: 'جاهزية النشر والتحديث', passed: Boolean(parsed), points: parsed ? 5 : 0, max: 10, tip_ar: 'استمر في التحديث برسائل Commit واضحة.' },
    ];
    var fScore = fChecks.reduce(function (s, c) { return s + c.points; }, 0);
    return {
      score: fScore,
      grade_ar: fScore >= 65 ? 'جيد جداً ويحتاج لمسات بسيطة' : 'يحتاج تجهيز إضافي قبل الإرسال للشركات',
      live_fetched: false,
      note_ar: 'تم عرض تقييم أولي من بياناتك (تأكد أن المستودع عام Public للفحص المباشر).',
      detected_languages: [],
      checks: fChecks,
    };
  }

  function localKeyFor(up) {
    return up.project_template_id ? ('tpl:' + up.project_template_id) : ('custom:' + up.id);
  }
  function mergeCloudIntoStore(store, email, password, cloudData) {
    var cp = cloudData && cloudData.profile;
    var cleanEmail = String(email || '').trim().toLowerCase();
    var baseUname = sanitizeUsername((cp && cp.username) || cleanEmail.split('@')[0] || 'user');
    if (baseUname.length < 3) baseUname = 'usr_' + baseUname;
    var track = (cp && cp.active_track_slug && store.tracks.find(function (t) { return t.slug === cp.active_track_slug; })) || store.tracks[0];
    var user = store.users.find(function (u) { return u.email.toLowerCase() === cleanEmail || u.username.toLowerCase() === baseUname; });
    if (!user) {
      user = {
        id: nextId(store.users),
        name: (cp && cp.name) || baseUname,
        name_en: (cp && (cp.name_en || cp.name)) || baseUname,
        username: baseUname,
        email: cleanEmail,
        password: String(password || ''),
        role: 'user',
        headline_ar: (cp && cp.headline_ar) || 'خريج تقنية معلومات • مطوّر مشاريع عملية',
        headline_en: (cp && cp.headline_en) || 'IT Graduate • Practical Project Builder',
        bio_ar: (cp && cp.bio_ar) || '',
        bio_en: (cp && cp.bio_en) || '',
        github_url: (cp && cp.github_url) || '',
        linkedin_url: (cp && cp.linkedin_url) || '',
        website_url: (cp && cp.website_url) || '',
        active_track_id: track ? track.id : 1,
        streak_count: (cp && cp.streak_count) || 1,
        last_active_date: (cp && cp.last_active_date) || new Date().toISOString().slice(0, 10),
        theme_preference: (cp && cp.theme_preference === 'dark') ? 'dark' : 'light',
        created_at: (cp && cp.created_at) || new Date().toISOString(),
      };
      store.users.push(user);
    } else {
      if (password) user.password = String(password);
      if (cp) {
        if (cp.name) user.name = cp.name;
        if (cp.name_en) user.name_en = cp.name_en;
        if (cp.username) user.username = cp.username;
        if (cp.headline_ar !== undefined) user.headline_ar = cp.headline_ar || '';
        if (cp.headline_en !== undefined) user.headline_en = cp.headline_en || '';
        if (cp.bio_ar !== undefined) user.bio_ar = cp.bio_ar || '';
        if (cp.bio_en !== undefined) user.bio_en = cp.bio_en || '';
        if (cp.github_url !== undefined) user.github_url = cp.github_url || '';
        if (cp.linkedin_url !== undefined) user.linkedin_url = cp.linkedin_url || '';
        if (cp.website_url !== undefined) user.website_url = cp.website_url || '';
        if (track) user.active_track_id = track.id;
        if (cp.streak_count) user.streak_count = cp.streak_count;
        if (cp.last_active_date) user.last_active_date = cp.last_active_date;
        if (cp.theme_preference === 'dark' || cp.theme_preference === 'light') user.theme_preference = cp.theme_preference;
      }
    }
    if (cloudData && Array.isArray(cloudData.projects)) {
      cloudData.projects.forEach(function (rp) {
        var trObj = store.tracks.find(function (t) { return t.slug === rp.track_slug; }) || store.tracks[0];
        var tplId = rp.template_key ? Number(rp.template_key) : null;
        if (tplId && isNaN(tplId)) tplId = null;
        var existing = store.user_projects.find(function (up) {
          if (up.user_id !== user.id) return false;
          if (tplId && up.project_template_id === tplId) return true;
          return rp.local_key && localKeyFor(up) === rp.local_key;
        });
        var mapped = {
          id: existing ? existing.id : nextId(store.user_projects),
          user_id: user.id,
          project_template_id: tplId,
          track_id: trObj ? trObj.id : user.active_track_id,
          status: rp.status === 'completed' ? 'completed' : 'in_progress',
          custom_title_ar: rp.title_ar || '',
          custom_title_en: rp.title_en || '',
          raw_notes: rp.raw_notes || '',
          case_study_ar: rp.case_study_ar || '',
          case_study_en: rp.case_study_en || '',
          cv_bullets_ar: JSON.stringify(Array.isArray(rp.cv_bullets_ar) ? rp.cv_bullets_ar : []),
          cv_bullets_en: JSON.stringify(Array.isArray(rp.cv_bullets_en) ? rp.cv_bullets_en : []),
          github_url: rp.github_url || '',
          demo_url: rp.demo_url || '',
          tech_stack: JSON.stringify(Array.isArray(rp.tech_stack) ? rp.tech_stack : []),
          cover_image: rp.cover_image || '',
          is_public: rp.is_public ? 1 : 0,
          verified_at: rp.verified_at || null,
          updated_at: rp.updated_at || new Date().toISOString(),
        };
        if (existing) Object.assign(existing, mapped);
        else store.user_projects.push(mapped);
      });
    }
    if (cloudData && Array.isArray(cloudData.tasks)) {
      cloudData.tasks.forEach(function (rt) {
        var mKey = String(rt.task_key || '').match(/^task:(\\d+)$/);
        if (!mKey) return;
        var tid = Number(mKey[1]);
        var exT = store.user_task_progress.find(function (x) { return x.user_id === user.id && x.project_task_id === tid; });
        if (exT) {
          exT.is_done = rt.is_done ? 1 : 0;
          exT.completed_at = rt.completed_at || null;
        } else {
          store.user_task_progress.push({
            id: nextId(store.user_task_progress),
            user_id: user.id,
            project_task_id: tid,
            is_done: rt.is_done ? 1 : 0,
            completed_at: rt.completed_at || null,
          });
        }
      });
    }
    saveStore(store);
    return user;
  }

  async function pushAllLocalToCloud(store, user) {
    if (!window.MasarakCloud || !window.MasarakCloud.isEnabled()) {
      return { profile_ok: false, synced_projects: 0, synced_tasks: 0 };
    }
    var trObj = store.tracks.find(function (t) { return t.id === user.active_track_id; });
    var profileOk = await window.MasarakCloud.syncProfile(user, trObj ? trObj.slug : 'ai-engineering');
    var syncedProjects = 0;
    var myProjs = store.user_projects.filter(function (p) { return p.user_id === user.id; });
    for (var i = 0; i < myProjs.length; i++) {
      var p = myProjs[i];
      var pTr = store.tracks.find(function (t) { return t.id === p.track_id; });
      var okP = await window.MasarakCloud.syncProject(formatUp(p), pTr ? pTr.slug : 'ai-engineering', localKeyFor(p));
      if (okP) syncedProjects++;
    }
    var syncedTasks = 0;
    var myTasks = store.user_task_progress.filter(function (t) { return t.user_id === user.id; });
    for (var j = 0; j < myTasks.length; j++) {
      var tk = myTasks[j];
      var okT = await window.MasarakCloud.syncTask('task:' + tk.project_task_id, Boolean(tk.is_done));
      if (okT) syncedTasks++;
    }
    return { profile_ok: profileOk, synced_projects: syncedProjects, synced_tasks: syncedTasks };
  }

  window.fetch = async function (input, options) {
    var urlStr = typeof input === 'string' ? input : (input && input.url) || '';
    if (urlStr.indexOf('/api/') !== 0) {
      return origFetch(input, options);
    }

    var method = String((options && options.method) || 'GET').toUpperCase();
    var headers = (options && options.headers) || {};
    var body = {};
    if (options && options.body) {
      try { body = JSON.parse(options.body); } catch (e) { body = {}; }
    }
    var store = loadStore();
    var pathname = urlStr.split('?')[0];
    var m;

    if (pathname === '/api/health') {
      return makeJsonResponse({ ok: true, service: 'masarak-static', version: '3.0.0' });
    }
    if (pathname === '/api/auth/demo' && method === 'POST') {
      var du = store.users.find(function (u) { return u.username === 'mazen'; }) || store.users[0];
      var tok = 'tok_' + Math.random().toString(36).slice(2) + Date.now().toString(36);
      store.sessions[tok] = du.id;
      saveStore(store);
      return makeJsonResponse({ token: tok, user: stripUser(du), stats: getUserStats(store, du), portfolio_url: portfolioUrlFor(du.username) });
    }
    if (pathname === '/api/auth/login' && method === 'POST') {
      var idf = String(body.identifier || body.email || '').trim().toLowerCase();
      var pwd = String(body.password || '');
      var lu = store.users.find(function (u) { return u.email.toLowerCase() === idf || u.username.toLowerCase() === idf; });
      if (lu && lu.password === pwd) {
        if (lu.username !== 'mazen' && window.MasarakCloud && window.MasarakCloud.isEnabled()) {
          window.MasarakCloud.signIn(lu.email, pwd).then(function (cRes) {
            if (cRes && cRes.ok) {
              return window.MasarakCloud.pullUserData().then(function (cd) {
                if (cd && cd.profile) {
                  mergeCloudIntoStore(store, lu.email, pwd, cd);
                  var localCount = store.user_projects.filter(function (p) { return p.user_id === lu.id; }).length;
                  if (localCount > (cd.projects ? cd.projects.length : 0)) {
                    return pushAllLocalToCloud(store, lu);
                  }
                } else {
                  return pushAllLocalToCloud(store, lu);
                }
              });
            }
          }).catch(function () {});
        }
        var ltok = 'tok_' + Math.random().toString(36).slice(2) + Date.now().toString(36);
        store.sessions[ltok] = lu.id;
        saveStore(store);
        return makeJsonResponse({ token: ltok, user: stripUser(lu), stats: getUserStats(store, lu), portfolio_url: portfolioUrlFor(lu.username) });
      }
      if (window.MasarakCloud && window.MasarakCloud.isEnabled() && idf.indexOf('@') !== -1) {
        var cloudLogin = await window.MasarakCloud.signIn(idf, pwd);
        if (cloudLogin && cloudLogin.ok) {
          var pulled = await window.MasarakCloud.pullUserData();
          var cloudUser = mergeCloudIntoStore(store, idf, pwd, pulled);
          var ctok = 'tok_' + Math.random().toString(36).slice(2) + Date.now().toString(36);
          store.sessions[ctok] = cloudUser.id;
          saveStore(store);
          return makeJsonResponse({ token: ctok, user: stripUser(cloudUser), stats: getUserStats(store, cloudUser), portfolio_url: portfolioUrlFor(cloudUser.username) });
        }
        if (cloudLogin && cloudLogin.error_ar && cloudLogin.error_ar.indexOf('تأكيد') !== -1) {
          return makeJsonResponse({ error: cloudLogin.error_ar }, 401);
        }
      }
      return makeJsonResponse({ error: 'بيانات الدخول غير صحيحة' }, 401);
    }
    if (pathname === '/api/auth/register' && method === 'POST') {
      var name = String(body.name || '').trim();
      var uname = sanitizeUsername(body.username);
      var email = String(body.email || '').trim().toLowerCase();
      if (name.length < 2) return makeJsonResponse({ error: 'يرجى كتابة الاسم الكامل' }, 400);
      if (uname.length < 3) return makeJsonResponse({ error: 'اسم المستخدم يجب أن يكون 3 أحرف إنجليزية على الأقل' }, 400);
      if (String(body.password || '').length < 6) return makeJsonResponse({ error: 'كلمة المرور يجب أن تكون 6 أحرف على الأقل' }, 400);
      var exists = store.users.find(function (u) { return u.username.toLowerCase() === uname || u.email.toLowerCase() === email; });
      if (exists) return makeJsonResponse({ error: 'اسم المستخدم أو البريد مسجل مسبقاً' }, 409);
      var nu = {
        id: nextId(store.users), name: name, name_en: name, username: uname, email: email, password: String(body.password),
        role: 'user', headline_ar: 'خريج تقنية معلومات • مطوّر مشاريع عملية', headline_en: 'IT Graduate • Practical Project Builder',
        bio_ar: 'أعمل على بناء مشاريع عملية وموثقة عبر منصة مسارك.', bio_en: 'Building documented practical projects on Masarak.',
        github_url: '', linkedin_url: '', website_url: '', active_track_id: Number(body.active_track_id) || (store.tracks[0] && store.tracks[0].id) || 1,
        streak_count: 1, last_active_date: new Date().toISOString().slice(0, 10), theme_preference: 'light', created_at: new Date().toISOString(),
      };
      store.users.push(nu);
      var rtok = 'tok_' + Math.random().toString(36).slice(2) + Date.now().toString(36);
      store.sessions[rtok] = nu.id;
      saveStore(store);
      var cloudNotice = '';
      if (window.MasarakCloud && window.MasarakCloud.isEnabled()) {
        try {
          var regCloud = await window.MasarakCloud.signUp(email, String(body.password));
          if (regCloud && regCloud.ok && regCloud.session) {
            var trObj = store.tracks.find(function (t) { return t.id === nu.active_track_id; });
            await window.MasarakCloud.syncProfile(nu, trObj ? trObj.slug : 'ai-engineering');
          } else if (regCloud && regCloud.needs_confirmation) {
            cloudNotice = 'تم إنشاء حسابك محلياً — أكّد بريدك الإلكتروني لتفعيل المزامنة السحابية بين الأجهزة.';
          }
        } catch (e) {}
      }
      var regPayload = { token: rtok, user: stripUser(nu), stats: getUserStats(store, nu), portfolio_url: portfolioUrlFor(nu.username) };
      if (cloudNotice) regPayload.cloud_notice_ar = cloudNotice;
      return makeJsonResponse(regPayload, 201);
    }
    if (pathname === '/api/auth/logout' && method === 'POST') {
      var authH = headers.Authorization || headers.authorization || '';
      if (String(authH).toLowerCase().indexOf('bearer ') === 0) delete store.sessions[String(authH).slice(7).trim()];
      saveStore(store);
      if (window.MasarakCloud) window.MasarakCloud.signOut();
      return makeJsonResponse({ ok: true });
    }
    if (pathname === '/api/tracks') {
      var tu = getSessionUser(store, headers);
      return makeJsonResponse({ tracks: buildTracksResponse(store, tu ? tu.id : null) });
    }
    if (pathname === '/api/community' && method === 'GET') {
      var members = [];
      if (window.MasarakCloud && window.MasarakCloud.isEnabled() && window.MasarakCloud.fetchCommunityShowcase) {
        var rawMembers = await window.MasarakCloud.fetchCommunityShowcase(6);
        members = rawMembers.map(function (mem) {
          var trM = store.tracks.find(function (t) { return t.slug === mem.active_track_slug; });
          return Object.assign({}, mem, { track_name_ar: trM ? trM.name_ar : 'تقنية المعلومات' });
        });
      }
      return makeJsonResponse({ members: members });
    }

    var user = getSessionUser(store, headers);
    if (!user) return makeJsonResponse({ error: 'يرجى تسجيل الدخول أولاً' }, 401);

    if (pathname === '/api/cloud/status' && method === 'GET') {
      var cEnabled = Boolean(window.MasarakCloud && window.MasarakCloud.isEnabled());
      var cSess = (window.MasarakCloud && window.MasarakCloud.getCloudSession()) || null;
      return makeJsonResponse({
        enabled: cEnabled,
        is_demo: user.username === 'mazen',
        connected: Boolean(cSess && cSess.access_token),
        email: user.email,
      });
    }
    if (pathname === '/api/cloud/sync' && method === 'POST') {
      if (user.username === 'mazen') {
        return makeJsonResponse({ ok: false, message_ar: 'الحساب التجريبي للعرض المحلي فقط — أنشئ حسابك الشخصي لتفعيل المزامنة السحابية.' }, 400);
      }
      if (!window.MasarakCloud || !window.MasarakCloud.isEnabled()) {
        return makeJsonResponse({ ok: false, message_ar: 'الربط السحابي غير مفعّل.' }, 400);
      }
      var syncSess = await window.MasarakCloud.ensureValidSession();
      if (!syncSess) {
        var sIn = await window.MasarakCloud.signIn(user.email, user.password);
        if (!sIn || !sIn.ok) {
          return makeJsonResponse({
            ok: false,
            needs_confirmation: Boolean(sIn && sIn.error_ar && sIn.error_ar.indexOf('تأكيد') !== -1),
            message_ar: (sIn && sIn.error_ar) || 'يرجى تأكيد بريدك الإلكتروني أولاً لتفعيل المزامنة السحابية.',
          }, 401);
        }
      }
      var pushed = await pushAllLocalToCloud(store, user);
      var pulledAfter = await window.MasarakCloud.pullUserData();
      if (pulledAfter && pulledAfter.profile) {
        mergeCloudIntoStore(store, user.email, user.password, pulledAfter);
      }
      return makeJsonResponse({
        ok: true,
        connected: true,
        synced_projects: pushed.synced_projects,
        synced_tasks: pushed.synced_tasks,
        message_ar: 'تمت مزامنة ملفك و' + pushed.synced_projects + ' مشاريع و' + pushed.synced_tasks + ' مهام مع السحابة بنجاح ✓',
      });
    }
    if (pathname === '/api/cloud/resend' && method === 'POST') {
      if (!window.MasarakCloud || !window.MasarakCloud.resendConfirmation) {
        return makeJsonResponse({ ok: false, message_ar: 'وحدة الربط السحابي غير متاحة.' }, 500);
      }
      var rRes = await window.MasarakCloud.resendConfirmation(user.email);
      return makeJsonResponse(rRes, rRes.ok ? 200 : 400);
    }

    if (pathname === '/api/me' && method === 'GET') {
      return makeJsonResponse({ user: stripUser(user), stats: getUserStats(store, user), portfolio_url: portfolioUrlFor(user.username) });
    }
    if (pathname === '/api/me' && method === 'PUT') {
      if (body.name !== undefined) user.name = String(body.name).trim() || user.name;
      if (body.name_en !== undefined) user.name_en = String(body.name_en).trim() || user.name;
      if (body.username !== undefined) {
        var newU = sanitizeUsername(body.username);
        if (newU.length >= 3) user.username = newU;
      }
      ['headline_ar', 'headline_en', 'bio_ar', 'bio_en'].forEach(function (k) { if (body[k] !== undefined) user[k] = String(body[k]).trim(); });
      ['github_url', 'linkedin_url', 'website_url'].forEach(function (k) { if (body[k] !== undefined) user[k] = normalizeUrl(body[k]); });
      if (body.active_track_id !== undefined) user.active_track_id = Number(body.active_track_id) || user.active_track_id;
      if (body.theme_preference === 'light' || body.theme_preference === 'dark') user.theme_preference = body.theme_preference;
      saveStore(store);
      if (window.MasarakCloud && window.MasarakCloud.isEnabled()) {
        var trSync = store.tracks.find(function (t) { return t.id === user.active_track_id; });
        window.MasarakCloud.syncProfile(user, trSync ? trSync.slug : 'ai-engineering').catch(function () {});
      }
      return makeJsonResponse({ user: stripUser(user), stats: getUserStats(store, user), portfolio_url: portfolioUrlFor(user.username) });
    }
    if (pathname === '/api/me/qr') {
      var purl = portfolioUrlFor(user.username);
      return makeJsonResponse({ portfolio_url: purl, svg: buildQrSvg(purl, 220, '#4D2C87') });
    }
    if (pathname === '/api/me/analytics' && method === 'GET') {
      var an = { total: 0, portfolio: 0, cv: 0 };
      if (window.MasarakCloud && window.MasarakCloud.getPortfolioAnalytics) {
        an = await window.MasarakCloud.getPortfolioAnalytics(user.username);
      }
      return makeJsonResponse(an);
    }
    if ((m = pathname.match(/^\\/api\\/tracks\\/(\\d+)\\/certificate$/)) && method === 'GET') {
      var ctid = Number(m[1]);
      var cTrack = store.tracks.find(function (t) { return t.id === ctid; }) || store.tracks[0];
      var doneP = store.user_projects.filter(function (up) { return up.user_id === user.id && up.track_id === cTrack.id && up.status === 'completed'; }).length;
      return makeJsonResponse(buildCertificateSvg(user, cTrack, doneP, portfolioUrlFor(user.username)));
    }
    if (pathname === '/api/mentor' && method === 'POST') {
      if (window.location.protocol === 'https:') {
        try {
          var mRes = await origFetch('/api/mentor', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
          });
          if (mRes.ok) {
            var mJson = await mRes.json();
            if (mJson && mJson.ok) return makeJsonResponse(mJson);
          }
        } catch (e) {}
      }
      return makeJsonResponse(mentorFallback(body));
    }
    if ((m = pathname.match(/^\\/api\\/projects\\/(\\d+)$/)) && method === 'GET') {
      var tid = Number(m[1]);
      var tpl = store.project_templates.find(function (p) { return p.id === tid; });
      if (!tpl) return makeJsonResponse({ error: 'المشروع غير موجود' }, 404);
      var tr = store.tracks.find(function (t) { return t.id === tpl.track_id; }) || {};
      var tks = store.project_tasks.filter(function (tk) { return tk.project_template_id === tid; }).sort(function (a, b) { return a.sort_order - b.sort_order; }).map(function (tk) {
        var pr = store.user_task_progress.find(function (x) { return x.user_id === user.id && x.project_task_id === tk.id; });
        return Object.assign({}, tk, { is_done: Boolean(pr && pr.is_done) });
      });
      var up = store.user_projects.find(function (x) { return x.user_id === user.id && x.project_template_id === tid; });
      var dc = tks.filter(function (x) { return x.is_done; }).length;
      return makeJsonResponse({
        project: Object.assign({}, tpl, {
          track_name_ar: tr.name_ar, track_name_en: tr.name_en, track_color: tr.color, track_slug: tr.slug,
          suggested_tech: safeJsonParse(tpl.suggested_tech, []),
          tasks: tks, done_tasks: dc, total_tasks: tks.length,
          progress_percent: tks.length ? Math.round((dc / tks.length) * 100) : 0,
          user_project: formatUp(up),
        })
      });
    }
    if ((m = pathname.match(/^\\/api\\/tasks\\/(\\d+)\\/toggle$/)) && method === 'POST') {
      var taskId = Number(m[1]);
      var tk = store.project_tasks.find(function (x) { return x.id === taskId; });
      if (!tk) return makeJsonResponse({ error: 'المهمة غير موجودة' }, 404);
      var pObj = store.project_templates.find(function (x) { return x.id === tk.project_template_id; });
      var pr = store.user_task_progress.find(function (x) { return x.user_id === user.id && x.project_task_id === taskId; });
      var nextDone = !(pr && pr.is_done);
      if (pr) { pr.is_done = nextDone ? 1 : 0; pr.completed_at = nextDone ? new Date().toISOString() : null; }
      else { store.user_task_progress.push({ id: nextId(store.user_task_progress), user_id: user.id, project_task_id: taskId, is_done: nextDone ? 1 : 0, completed_at: nextDone ? new Date().toISOString() : null }); }
      if (nextDone && pObj && !store.user_projects.find(function (x) { return x.user_id === user.id && x.project_template_id === pObj.id; })) {
        store.user_projects.push({
          id: nextId(store.user_projects), user_id: user.id, project_template_id: pObj.id, track_id: pObj.track_id, status: 'in_progress',
          custom_title_ar: pObj.title_ar, custom_title_en: pObj.title_en, raw_notes: '', case_study_ar: '', case_study_en: '',
          cv_bullets_ar: '[]', cv_bullets_en: '[]', github_url: '', demo_url: '', tech_stack: pObj.suggested_tech || '[]', cover_image: '',
          is_public: 0, verified_at: null, updated_at: new Date().toISOString(),
        });
      }
      var streak = nextDone ? updateStreak(user) : user.streak_count;
      saveStore(store);
      if (window.MasarakCloud && window.MasarakCloud.isEnabled()) {
        window.MasarakCloud.syncTask('task:' + taskId, nextDone).catch(function () {});
      }
      var allT = store.project_tasks.filter(function (x) { return x.project_template_id === tk.project_template_id; });
      var doneC = allT.filter(function (tItem) {
        var r = store.user_task_progress.find(function (x) { return x.user_id === user.id && x.project_task_id === tItem.id; });
        return r && r.is_done;
      }).length;
      return makeJsonResponse({
        task_id: taskId, project_template_id: tk.project_template_id, is_done: nextDone,
        done_tasks: doneC, total_tasks: allT.length, progress_percent: allT.length ? Math.round((doneC / allT.length) * 100) : 0,
        streak_count: streak, stats: getUserStats(store, user),
      });
    }
    if ((m = pathname.match(/^\\/api\\/projects\\/(\\d+)\\/submit$/)) && method === 'PUT') {
      var sid = Number(m[1]);
      var stpl = store.project_templates.find(function (x) { return x.id === sid; });
      if (!stpl) return makeJsonResponse({ error: 'المشروع غير موجود' }, 404);
      var ex = store.user_projects.find(function (x) { return x.user_id === user.id && x.project_template_id === sid; });
      var status = body.status === 'completed' ? 'completed' : 'in_progress';
      var record = ex || { id: nextId(store.user_projects), user_id: user.id, project_template_id: sid, track_id: stpl.track_id };
      record.status = status;
      record.custom_title_ar = body.custom_title_ar || record.custom_title_ar || stpl.title_ar;
      record.custom_title_en = body.custom_title_en || record.custom_title_en || stpl.title_en;
      if (body.raw_notes !== undefined) record.raw_notes = String(body.raw_notes);
      if (body.case_study_ar !== undefined) record.case_study_ar = String(body.case_study_ar);
      if (body.case_study_en !== undefined) record.case_study_en = String(body.case_study_en);
      if (body.cv_bullets_ar !== undefined) record.cv_bullets_ar = JSON.stringify(parseBullets(body.cv_bullets_ar));
      if (body.cv_bullets_en !== undefined) record.cv_bullets_en = JSON.stringify(parseBullets(body.cv_bullets_en));
      if (body.github_url !== undefined) record.github_url = normalizeUrl(body.github_url);
      if (body.demo_url !== undefined) record.demo_url = normalizeUrl(body.demo_url);
      if (body.cover_image !== undefined) record.cover_image = normalizeUrl(body.cover_image);
      if (body.tech_stack !== undefined) record.tech_stack = JSON.stringify(parseTechList(body.tech_stack));
      record.is_public = body.is_public !== undefined ? (body.is_public ? 1 : 0) : (status === 'completed' ? 1 : 0);
      if (status === 'completed') { record.verified_at = record.verified_at || new Date().toISOString(); updateStreak(user); }
      record.updated_at = new Date().toISOString();
      if (!ex) store.user_projects.push(record);
      saveStore(store);
      var formattedRec = formatUp(record);
      if (window.MasarakCloud && window.MasarakCloud.isEnabled()) {
        var pTr = store.tracks.find(function (t) { return t.id === record.track_id; });
        window.MasarakCloud.syncProject(formattedRec, pTr ? pTr.slug : 'ai-engineering', localKeyFor(record)).catch(function () {});
      }
      return makeJsonResponse({ ok: true, user_project: formattedRec, stats: getUserStats(store, user) });
    }
    if (pathname === '/api/my-projects' && method === 'GET') {
      var list = store.user_projects.filter(function (up) { return up.user_id === user.id; }).map(function (up) {
        var tr = store.tracks.find(function (t) { return t.id === up.track_id; }) || {};
        var tp = store.project_templates.find(function (p) { return p.id === up.project_template_id; }) || {};
        return Object.assign(formatUp(up), {
          track_name_ar: tr.name_ar || 'مشروع خاص', track_name_en: tr.name_en || 'Custom', track_color: tr.color || '#4D2C87',
          template_title_ar: tp.title_ar, template_title_en: tp.title_en, level: tp.level,
        });
      });
      return makeJsonResponse({ projects: list });
    }
    if (pathname === '/api/projects/custom' && method === 'POST') {
      var ctitle = String(body.custom_title_ar || '').trim();
      if (ctitle.length < 3) return makeJsonResponse({ error: 'يرجى كتابة عنوان المشروع' }, 400);
      var cu = {
        id: nextId(store.user_projects), user_id: user.id, project_template_id: null,
        track_id: Number(body.track_id) || user.active_track_id,
        status: body.status === 'in_progress' ? 'in_progress' : 'completed',
        custom_title_ar: ctitle, custom_title_en: String(body.custom_title_en || ctitle).trim(),
        raw_notes: String(body.raw_notes || ''), case_study_ar: String(body.case_study_ar || body.raw_notes || ''),
        case_study_en: String(body.case_study_en || body.case_study_ar || body.raw_notes || ''),
        cv_bullets_ar: JSON.stringify(parseBullets(body.cv_bullets_ar)), cv_bullets_en: JSON.stringify(parseBullets(body.cv_bullets_en)),
        github_url: normalizeUrl(body.github_url), demo_url: normalizeUrl(body.demo_url),
        tech_stack: JSON.stringify(parseTechList(body.tech_stack)), cover_image: normalizeUrl(body.cover_image),
        is_public: body.is_public === false ? 0 : 1, verified_at: new Date().toISOString(), updated_at: new Date().toISOString(),
      };
      store.user_projects.push(cu);
      updateStreak(user);
      saveStore(store);
      var fcu = formatUp(cu);
      if (window.MasarakCloud && window.MasarakCloud.isEnabled()) {
        var cTr = store.tracks.find(function (t) { return t.id === cu.track_id; });
        window.MasarakCloud.syncProject(fcu, cTr ? cTr.slug : 'ai-engineering', localKeyFor(cu)).catch(function () {});
      }
      return makeJsonResponse({ ok: true, project: fcu }, 201);
    }
    if ((m = pathname.match(/^\\/api\\/my-projects\\/(\\d+)\\/visibility$/)) && method === 'PATCH') {
      var vid = Number(m[1]);
      var vrow = store.user_projects.find(function (x) { return x.id === vid && x.user_id === user.id; });
      if (!vrow) return makeJsonResponse({ error: 'المشروع غير موجود' }, 404);
      vrow.is_public = body.is_public !== undefined ? (body.is_public ? 1 : 0) : (vrow.is_public ? 0 : 1);
      vrow.updated_at = new Date().toISOString();
      saveStore(store);
      if (window.MasarakCloud && window.MasarakCloud.isEnabled()) {
        var vTr = store.tracks.find(function (t) { return t.id === vrow.track_id; });
        window.MasarakCloud.syncProject(formatUp(vrow), vTr ? vTr.slug : 'ai-engineering', localKeyFor(vrow)).catch(function () {});
      }
      return makeJsonResponse({ ok: true, id: vid, is_public: Boolean(vrow.is_public) });
    }
    if ((m = pathname.match(/^\\/api\\/my-projects\\/(\\d+)\\/share-card$/)) && method === 'GET') {
      var shid = Number(m[1]);
      var shrow = store.user_projects.find(function (x) { return x.id === shid && x.user_id === user.id; });
      if (!shrow) return makeJsonResponse({ error: 'المشروع غير موجود' }, 404);
      var shtr = store.tracks.find(function (t) { return t.id === shrow.track_id; }) || {};
      var shtp = store.project_templates.find(function (p) { return p.id === shrow.project_template_id; }) || {};
      var merged = Object.assign({}, shrow, { track_name_ar: shtr.name_ar, track_name_en: shtr.name_en, template_title_ar: shtp.title_ar, template_title_en: shtp.title_en });
      return makeJsonResponse(buildShareCard(user, merged, portfolioUrlFor(user.username)));
    }
    if ((m = pathname.match(/^\\/api\\/my-projects\\/(\\d+)$/)) && method === 'DELETE') {
      var delId = Number(m[1]);
      var delRow = store.user_projects.find(function (x) { return x.id === delId && x.user_id === user.id; });
      store.user_projects = store.user_projects.filter(function (x) { return !(x.id === delId && x.user_id === user.id); });
      saveStore(store);
      if (delRow && window.MasarakCloud && window.MasarakCloud.isEnabled()) {
        window.MasarakCloud.deleteProject(localKeyFor(delRow)).catch(function () {});
      }
      return makeJsonResponse({ ok: true });
    }
    if (pathname === '/api/uploads' && method === 'POST') {
      if (!body.dataUrl || String(body.dataUrl).indexOf('data:image/') !== 0) {
        return makeJsonResponse({ error: 'الصورة غير صالحة' }, 400);
      }
      return makeJsonResponse({ url: body.dataUrl });
    }
    if (pathname === '/api/ai/polish' && method === 'POST') {
      var gKey = store.settings && store.settings.gemini_api_key;
      if (gKey) {
        try {
          var gr = await origFetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=' + encodeURIComponent(gKey), {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: 'Return ONLY valid JSON with keys case_study_ar, case_study_en, cv_bullets_ar (3 strings), cv_bullets_en (3 strings) for project: ' + JSON.stringify(body) }] }],
              generationConfig: { responseMimeType: 'application/json', temperature: 0.5 }
            })
          });
          if (gr.ok) {
            var gj = await gr.json();
            var txt = gj && gj.candidates && gj.candidates[0] && gj.candidates[0].content && gj.candidates[0].content.parts[0].text;
            if (txt) {
              var gp = JSON.parse(txt);
              if (gp.case_study_ar && gp.case_study_en) return makeJsonResponse(Object.assign({ provider: 'gemini' }, gp));
            }
          }
        } catch (e) {}
      }
      return makeJsonResponse(smartPolishFallback(body));
    }
    if (pathname === '/api/github/audit' && method === 'POST') {
      return makeJsonResponse(await githubAudit(body));
    }
    if (pathname === '/api/admin/stats') {
      if (user.role !== 'admin') return makeJsonResponse({ error: 'مخصص للمدير' }, 403);
      return makeJsonResponse({
        users: store.users.length, tracks: store.tracks.length, projects: store.project_templates.length,
        tasks: store.project_tasks.length,
        completed_submissions: store.user_projects.filter(function (x) { return x.status === 'completed'; }).length,
      });
    }
    if (pathname === '/api/admin/settings' && method === 'GET') {
      if (user.role !== 'admin') return makeJsonResponse({ error: 'مخصص للمدير' }, 403);
      var k = (store.settings && store.settings.gemini_api_key) || '';
      var sb = (window.MasarakCloud && window.MasarakCloud.getConfig()) || { url: '', anonKey: '' };
      return makeJsonResponse({
        has_gemini_key: Boolean(k), source: k ? 'db' : 'none', masked_key: k ? k.slice(0, 6) + '••••' + k.slice(-4) : '',
        has_supabase: Boolean(sb.url && sb.anonKey), supabase_url: sb.url || '',
        supabase_masked_key: sb.anonKey ? sb.anonKey.slice(0, 8) + '••••' + sb.anonKey.slice(-4) : '',
        supabase_source: sb.url ? 'db' : 'none',
      });
    }
    if (pathname === '/api/admin/settings' && method === 'PUT') {
      if (user.role !== 'admin') return makeJsonResponse({ error: 'مخصص للمدير' }, 403);
      if (body.clear) store.settings.gemini_api_key = '';
      else if (typeof body.gemini_api_key === 'string' && body.gemini_api_key.trim()) store.settings.gemini_api_key = body.gemini_api_key.trim();
      saveStore(store);
      if (window.MasarakCloud) {
        if (body.clear_supabase) window.MasarakCloud.clearConfig();
        else if (body.supabase_url !== undefined || body.supabase_anon_key !== undefined) {
          window.MasarakCloud.saveConfig({ url: body.supabase_url, anonKey: body.supabase_anon_key });
        }
      }
      var nk = store.settings.gemini_api_key || '';
      var nsb = (window.MasarakCloud && window.MasarakCloud.getConfig()) || { url: '', anonKey: '' };
      return makeJsonResponse({
        ok: true, has_gemini_key: Boolean(nk), masked_key: nk ? nk.slice(0, 6) + '••••' + nk.slice(-4) : '',
        has_supabase: Boolean(nsb.url && nsb.anonKey), supabase_url: nsb.url || '',
        supabase_masked_key: nsb.anonKey ? nsb.anonKey.slice(0, 8) + '••••' + nsb.anonKey.slice(-4) : '',
      });
    }
    if (pathname === '/api/admin/supabase/test' && method === 'POST') {
      if (user.role !== 'admin') return makeJsonResponse({ error: 'مخصص للمدير' }, 403);
      if (!window.MasarakCloud) return makeJsonResponse({ ok: false, tables_ready: false, message_ar: 'وحدة الربط السحابي غير محمّلة.' }, 500);
      var testRes = await window.MasarakCloud.testConnection({ url: body.supabase_url, anonKey: body.supabase_anon_key });
      return makeJsonResponse(testRes, testRes.ok ? 200 : 400);
    }
    if (pathname === '/api/admin/tracks' && method === 'POST') {
      if (user.role !== 'admin') return makeJsonResponse({ error: 'مخصص للمدير' }, 403);
      var nAr = String(body.name_ar || '').trim();
      if (nAr.length < 2) return makeJsonResponse({ error: 'يرجى كتابة اسم المسار' }, 400);
      var nTr = {
        id: nextId(store.tracks), slug: sanitizeUsername(body.name_en || '') || ('track-' + Date.now()),
        sort_order: store.tracks.length + 1, name_ar: nAr, name_en: String(body.name_en || nAr).trim(),
        description_ar: String(body.description_ar || '').trim(), description_en: String(body.description_en || '').trim(),
        icon: 'compass', color: body.color || '#4D2C87',
      };
      store.tracks.push(nTr); saveStore(store);
      return makeJsonResponse({ ok: true, track: nTr }, 201);
    }
    if (pathname === '/api/admin/projects' && method === 'POST') {
      if (user.role !== 'admin') return makeJsonResponse({ error: 'مخصص للمدير' }, 403);
      var pTitle = String(body.title_ar || '').trim();
      if (pTitle.length < 3) return makeJsonResponse({ error: 'يرجى كتابة عنوان المشروع' }, 400);
      var newPid = nextId(store.project_templates);
      store.project_templates.push({
        id: newPid, track_id: Number(body.track_id), sort_order: store.project_templates.filter(function (x) { return x.track_id === Number(body.track_id); }).length + 1,
        level: ['beginner', 'intermediate', 'advanced'].includes(body.level) ? body.level : 'beginner',
        title_ar: pTitle, title_en: String(body.title_en || pTitle).trim(), summary_ar: String(body.summary_ar || '').trim(),
        summary_en: String(body.summary_en || '').trim(), goal_ar: '', goal_en: '', estimated_hours: 10,
        suggested_tech: JSON.stringify(parseTechList(body.suggested_tech)), deliverable_type: 'GitHub Repo + Live Demo',
      });
      String(body.tasks || '').split('\\n').map(function (s) { return s.trim(); }).filter(Boolean).forEach(function (tStr, idx) {
        store.project_tasks.push({ id: nextId(store.project_tasks), project_template_id: newPid, sort_order: idx + 1, title_ar: tStr, title_en: tStr, hint_ar: '' });
      });
      saveStore(store);
      return makeJsonResponse({ ok: true, id: newPid }, 201);
    }

    return makeJsonResponse({ error: 'الرابط غير متاح' }, 404);
  };

  window.MasarakStore = { loadStore: loadStore, safeJsonParse: safeJsonParse, portfolioUrlFor: portfolioUrlFor, buildQrSvg: buildQrSvg, decodePortfolioHash: decodePortfolioHash, encodePortfolioSnapshot: encodePortfolioSnapshot };
})();
`;
}

function buildPortfolioHtml() {
  return `<!DOCTYPE html>
<html lang="ar" dir="rtl" data-theme="light">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>معرض الأعمال | مسارك</title>
  <link rel="icon" type="image/svg+xml" href="./icons/icon.svg" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap" rel="stylesheet" />
  <style>
    :root { --bg:#F8F8FB;--surface:#FFFFFF;--lavender:#EFEAF7;--border:#EAE6F3;--border-strong:#DAD3E8;--ink:#231936;--ink-2:#6E6880;--muted:#938DA3;--brand:#4D2C87;--gold:#F5B818;--ok:#15803D;--ok-bg:#ECFDF3;--ok-bd:#C4F0D3; }
    [data-theme="dark"] { --bg:#110F18;--surface:#1A1724;--lavender:#272138;--border:#2B253B;--border-strong:#3C3452;--ink:#F5F3FA;--ink-2:#AEA7C2;--muted:#7F7896;--brand:#C9B5F2;--ok:#4ADE80;--ok-bg:rgba(74,222,128,.12);--ok-bd:rgba(74,222,128,.3); }
    *{box-sizing:border-box} body{margin:0;background:var(--bg);color:var(--ink);font-family:'Cairo','Plus Jakarta Sans',system-ui,sans-serif;font-size:14px;line-height:1.7}
    html[lang="en"] body{font-family:'Plus Jakarta Sans','Cairo',system-ui,sans-serif}
    html[lang="ar"] [data-lang="en"]{display:none!important} html[lang="en"] [data-lang="ar"]{display:none!important}
    .wrap{max-width:960px;margin:0 auto;padding:22px 16px 56px}
    .topbar{display:flex;align-items:center;justify-content:space-between;gap:10px;padding-bottom:16px;margin-bottom:22px;border-bottom:1px solid var(--border);flex-wrap:wrap}
    .brand{display:inline-flex;align-items:center;gap:9px;text-decoration:none;color:var(--ink);font-weight:800;font-size:15px}
    .brand img{width:28px;height:28px;border-radius:8px}
    .controls{display:flex;gap:8px;flex-wrap:wrap}
    .btn{height:36px;padding:0 13px;border-radius:10px;border:1px solid var(--border-strong);background:var(--surface);color:var(--ink);font-family:inherit;font-size:12.5px;font-weight:700;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;gap:6px}
    .btn-primary{background:#4D2C87;border-color:#4D2C87;color:#fff}
    .grid{display:grid;grid-template-columns:1fr 220px;gap:16px;margin-bottom:22px}
    .card{background:var(--surface);border:1px solid var(--border);border-radius:18px;padding:22px}
    .avatar{width:58px;height:58px;border-radius:18px;background:var(--lavender);color:var(--brand);display:grid;place-items:center;font-size:22px;font-weight:800;border:2px solid var(--border-strong);flex-shrink:0}
    .qr-box{background:#fff;padding:8px;border-radius:12px;border:1px solid #EAE6F3;display:inline-flex}
    .qr-box svg{width:136px;height:136px;display:block}
    .chip-row{display:flex;flex-wrap:wrap;gap:6px}
    .chip{font-size:12px;font-weight:600;padding:3px 10px;border-radius:999px;background:var(--lavender);color:var(--brand)}
    .proj{background:var(--surface);border:1px solid var(--border);border-radius:18px;overflow:hidden;display:grid;grid-template-columns:280px 1fr;margin-bottom:16px}
    .proj:not(:has(.cov)){grid-template-columns:1fr}
    .cov img{width:100%;height:100%;object-fit:cover;display:block;min-height:180px}
    .pbody{padding:20px;display:flex;flex-direction:column;gap:10px}
    .ok-tag{font-size:11.5px;font-weight:700;padding:2px 9px;border-radius:999px;background:var(--ok-bg);border:1px solid var(--ok-bd);color:var(--ok)}
    details{background:var(--lavender);border-radius:12px;padding:10px 14px;font-size:13px}
    summary{cursor:pointer;font-weight:700}
    .foot{margin-top:32px;padding-top:16px;border-top:1px solid var(--border);display:flex;justify-content:space-between;font-size:12.5px;color:var(--muted);flex-wrap:wrap;gap:10px}
    @media(max-width:760px){.grid{grid-template-columns:1fr}.proj{grid-template-columns:1fr}}
    @media print{.controls,.foot{display:none!important} body{background:#fff}}
  </style>
</head>
<body>
  <div class="wrap">
    <header class="topbar">
      <a href="./index.html" class="brand"><img src="./icons/icon.svg" alt="مسارك"/><span>مسارك</span></a>
      <div class="controls">
        <a id="cvLink" href="./cv.html" class="btn"><span data-lang="ar">السيرة الذاتية CV</span><span data-lang="en">ATS Resume</span></a>
        <button class="btn" id="langBtn" type="button">EN / عربي</button>
        <button class="btn" id="themeBtn" type="button">المظهر</button>
        <button class="btn btn-primary" onclick="document.querySelectorAll('details').forEach(d=>d.open=true);window.print()" type="button"><span data-lang="ar">حفظ PDF</span><span data-lang="en">Save PDF</span></button>
      </div>
    </header>
    <div id="root"></div>
    <footer class="foot">
      <span><span data-lang="ar">تم بناء هذا المعرض عبر منصة مسارك</span><span data-lang="en">Built with Masarak</span></span>
      <a href="./index.html" style="color:var(--brand);font-weight:700;text-decoration:none;"><span data-lang="ar">ابدأ مسارك الآن</span><span data-lang="en">Start your path</span></a>
    </footer>
  </div>
  <script src="./js/supabase-config.js"></script>
  <script src="./js/cloud-sync.js"></script>
  <script src="./js/qr-browser.js"></script>
  <script src="./js/local-api.js"></script>
  <script>
  (async function(){
    var esc=function(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');};
    var store=window.MasarakStore.loadStore();
    var params=new URLSearchParams(window.location.search);
    var uname=(params.get('u')||'mazen').toLowerCase();
    var snap=window.MasarakStore.decodePortfolioHash();
    var cloudData=null;
    if(!snap && window.MasarakCloud && window.MasarakCloud.isEnabled()){
      cloudData=await window.MasarakCloud.fetchPublicPortfolio(uname);
    }
    var user, track, projects, isCloudVerified = false;
    if(cloudData && cloudData.profile){
      isCloudVerified = true;
      var cp=cloudData.profile;
      user={id:-2,name:cp.name,name_en:cp.name_en||cp.name,username:cp.username,email:'',headline_ar:cp.headline_ar||'',headline_en:cp.headline_en||cp.headline_ar||'',bio_ar:cp.bio_ar||'',bio_en:cp.bio_en||cp.bio_ar||'',github_url:cp.github_url||'',linkedin_url:cp.linkedin_url||''};
      track=store.tracks.find(function(t){return t.slug===cp.active_track_slug;})||{name_ar:'',name_en:''};
      document.getElementById('cvLink').href='./cv.html?u='+encodeURIComponent(user.username);
      projects=(cloudData.projects||[]).map(function(x){
        var ctr=store.tracks.find(function(t){return t.slug===x.track_slug;})||{};
        return {key:x.key||x.local_key||'',custom_title_ar:x.title_ar||x.custom_title_ar||'',custom_title_en:x.title_en||x.custom_title_en||'',track_name_ar:ctr.name_ar||'',track_name_en:ctr.name_en||'',case_study_ar:x.case_study_ar||'',case_study_en:x.case_study_en||'',tech_stack:x.tech_stack||[],cv_bullets_ar:x.cv_bullets_ar||[],cv_bullets_en:x.cv_bullets_en||[],github_url:x.github_url||'',demo_url:x.demo_url||'',cover_image:x.cover_image||''};
      });
    } else if(snap){
      var su=snap.u;
      user={id:-1,name:su.n,name_en:su.ne||su.n,username:su.un||'user',email:su.em||'',headline_ar:su.ha||'',headline_en:su.he||su.ha||'',bio_ar:su.ba||'',bio_en:su.be||su.ba||'',github_url:su.gh||'',linkedin_url:su.li||''};
      track={name_ar:su.ta||'',name_en:su.te||''};
      projects=(snap.p||[]).map(function(x){return {custom_title_ar:x.t_ar,custom_title_en:x.t_en,track_name_ar:x.tr_ar,track_name_en:x.tr_en,case_study_ar:x.cs_ar,case_study_en:x.cs_en,tech_stack:x.st||[],cv_bullets_ar:x.b_ar||[],cv_bullets_en:x.b_en||[],github_url:x.gh||'',demo_url:x.dm||'',cover_image:''};});
      document.getElementById('cvLink').href='./cv.html'+window.location.hash;
    } else {
      var localUser = store.users.find(function(u){return u.username.toLowerCase()===uname;});
      if(!localUser && uname !== 'mazen'){
        document.getElementById('root').innerHTML=
          '<div class="card" style="text-align:center;padding:42px 24px">'
          +'<div style="width:58px;height:58px;border-radius:18px;background:var(--lavender);color:var(--brand);display:grid;place-items:center;font-size:22px;font-weight:800;margin:0 auto 14px">@</div>'
          +'<h2 style="margin:0 0 8px"><span data-lang="ar">هذا المعرض غير منشور بعد</span><span data-lang="en">Portfolio not published yet</span></h2>'
          +'<p style="color:var(--ink-2);max-width:460px;margin:0 auto 20px"><span data-lang="ar">لم يقم صاحب الحساب <strong>@'+esc(uname)+'</strong> بتفعيل المزامنة السحابية أو نشر معرض أعماله بعد.</span><span data-lang="en">The owner of <strong>@'+esc(uname)+'</strong> has not synced or published their portfolio yet.</span></p>'
          +'<a href="./index.html" class="btn btn-primary"><span data-lang="ar">العودة إلى مسارك</span><span data-lang="en">Open Masarak</span></a></div>';
        document.getElementById('langBtn').onclick=function(){var h=document.documentElement;var n=h.getAttribute('lang')==='ar'?'en':'ar';h.setAttribute('lang',n);h.setAttribute('dir',n==='ar'?'rtl':'ltr');};
        document.getElementById('themeBtn').onclick=function(){var h=document.documentElement;h.setAttribute('data-theme',h.getAttribute('data-theme')==='dark'?'light':'dark');};
        return;
      }
      user=localUser||store.users[0];
      track=store.tracks.find(function(t){return t.id===user.active_track_id;})||store.tracks[0];
      document.getElementById('cvLink').href='./cv.html?u='+encodeURIComponent(user.username);
      projects=store.user_projects.filter(function(up){return up.user_id===user.id&&up.is_public&&up.status==='completed';});
    }
    var skills=[]; var seen={};
    projects.forEach(function(p){window.MasarakStore.safeJsonParse(p.tech_stack,[]).forEach(function(s){var k=String(s).toLowerCase();if(!seen[k]){seen[k]=1;skills.push(s);}});});
    if(window.MasarakCloud && window.MasarakCloud.recordPortfolioView && user && user.username){
      window.MasarakCloud.recordPortfolioView(user.username, 'portfolio');
    }
      var badgesList = (cloudData && cloudData.profile && Array.isArray(cloudData.profile.badges)) ? cloudData.profile.badges : [];
      var badgeLabels = {starter:'بداية المسار',first_pub:'أول مشروع منشور',streak:'التزام متواصل',polyglot:'متعدد المهارات',portfolio_pro:'معرض احترافي',job_ready:'جاهز للتوظيف'};
      var likesMap = (window.MasarakCloud && window.MasarakCloud.getLikesMap) ? await window.MasarakCloud.getLikesMap('proj:' + user.username + ':') : {};
      var likedSet = (window.MasarakCloud && window.MasarakCloud.getLocalLikedSet) ? window.MasarakCloud.getLocalLikedSet() : [];
      var url=window.MasarakStore.portfolioUrlFor(user.username);
    var qr=window.MasarakStore.buildQrSvg(url,150,'#4D2C87');
    var cards=projects.map(function(p, idx){
      var tr=p.track_name_ar?{name_ar:p.track_name_ar,name_en:p.track_name_en}:(store.tracks.find(function(t){return t.id===p.track_id;})||{});
      var stack=window.MasarakStore.safeJsonParse(p.tech_stack,[]);
      var bAr=window.MasarakStore.safeJsonParse(p.cv_bullets_ar,[]);
      var bEn=window.MasarakStore.safeJsonParse(p.cv_bullets_en,[]);
      var pLikeKey = 'proj:' + user.username + ':' + (p.key || ('p' + idx));
      var pLikes = Number(likesMap[pLikeKey] || 0);
      var pLiked = likedSet.indexOf(pLikeKey) !== -1;
      return '<article class="proj">'
        +(p.cover_image?'<div class="cov"><img src="'+esc(p.cover_image)+'" alt=""/></div>':'')
        +'<div class="pbody"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap">'
        +'<span style="font-size:12px;color:var(--muted);font-weight:700"><span data-lang="ar">'+esc(tr.name_ar||'تقنية')+'</span><span data-lang="en">'+esc(tr.name_en||'IT')+'</span></span>'
        +'<span class="ok-tag"><span data-lang="ar">مشروع مُنجز ✓</span><span data-lang="en">Verified ✓</span></span></div>'
        +'<h3 style="margin:0;font-size:18px"><span data-lang="ar">'+esc(p.custom_title_ar)+'</span><span data-lang="en">'+esc(p.custom_title_en||p.custom_title_ar)+'</span></h3>'
        +'<div data-lang="ar" style="font-size:13.5px;color:var(--ink-2)">'+esc(p.case_study_ar||p.raw_notes)+'</div>'
        +'<div data-lang="en" style="font-size:13.5px;color:var(--ink-2)">'+esc(p.case_study_en||p.case_study_ar||p.raw_notes)+'</div>'
        +(stack.length?'<div class="chip-row">'+stack.map(function(s){return '<span class="chip">'+esc(s)+'</span>';}).join('')+'</div>':'')
        +(bAr.length||bEn.length?'<details><summary><span data-lang="ar">نقاط السيرة الذاتية</span><span data-lang="en">CV Highlights</span></summary><ul data-lang="ar">'+bAr.map(function(b){return '<li>'+esc(b)+'</li>';}).join('')+'</ul><ul data-lang="en">'+bEn.map(function(b){return '<li>'+esc(b)+'</li>';}).join('')+'</ul></details>':'')
        +'<div style="display:flex;gap:8px;margin-top:auto;flex-wrap:wrap;align-items:center">'
        +(p.github_url?'<a class="btn" target="_blank" rel="noopener" href="'+esc(p.github_url)+'">GitHub ↗</a>':'')
        +(p.demo_url?'<a class="btn btn-primary" target="_blank" rel="noopener" href="'+esc(p.demo_url)+'">Demo ↗</a>':'')
        +'<button type="button" class="btn" data-like-proj="'+esc(pLikeKey)+'" style="'+(pLiked?'border-color:#E11D48;color:#E11D48;':'')+'">♥ <span class="lc">'+pLikes+'</span></button>'
        +'</div></div></article>';
    }).join('');
    document.getElementById('root').innerHTML=
      '<div class="grid"><div class="card"><div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap">'
      +'<div class="avatar">'+esc((user.name||user.username).slice(0,1))+'</div>'
      +'<div><h1 style="margin:0;font-size:24px"><span data-lang="ar">'+esc(user.name)+'</span><span data-lang="en">'+esc(user.name_en||user.name)+'</span></h1>'
      +'<span style="font-size:13px;color:var(--muted);direction:ltr;display:inline-block">@'+esc(user.username)+'</span>'+(isCloudVerified?'<span class="ok-tag" style="margin-inline-start:8px;"><span data-lang="ar">موثّق سحابياً ✓</span><span data-lang="en">Cloud Verified ✓</span></span>':'')+'</div></div>'
      +'<p style="color:var(--brand);font-weight:700;margin:10px 0 4px"><span data-lang="ar">'+esc(user.headline_ar)+'</span><span data-lang="en">'+esc(user.headline_en||user.headline_ar)+'</span></p>'
      +'<p style="color:var(--ink-2);margin:0"><span data-lang="ar">'+esc(user.bio_ar)+'</span><span data-lang="en">'+esc(user.bio_en||user.bio_ar)+'</span></p>'
      +(badgesList.length?'<div class="chip-row" style="margin-top:10px;">'+badgesList.map(function(b){return '<span class="chip" style="background:rgba(245,184,24,.18);color:#8C6100;">★ '+esc(badgeLabels[b]||b)+'</span>';}).join('')+'</div>':'')
      +'<div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--border);font-size:13px;color:var(--ink-2)"><strong>'+projects.length+'</strong> <span data-lang="ar">مشاريع مُنجزة</span><span data-lang="en">verified projects</span> · <span data-lang="ar">'+esc(track?track.name_ar:'')+'</span><span data-lang="en">'+esc(track?track.name_en:'')+'</span></div>'
      +'</div><div class="card" style="text-align:center;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px"><div class="qr-box">'+qr+'</div><span style="font-size:12px;color:var(--muted)"><span data-lang="ar">امسح لفتح المعرض</span><span data-lang="en">Scan to open</span></span></div></div>'
      +(skills.length?'<div class="card" style="margin-bottom:20px;padding:16px 20px"><div class="chip-row">'+skills.map(function(s){return '<span class="chip">'+esc(s)+'</span>';}).join('')+'</div></div>':'')
      +'<h2 style="font-size:17px;margin:0 0 12px"><span data-lang="ar">المشاريع ('+projects.length+')</span><span data-lang="en">Projects ('+projects.length+')</span></h2>'+cards;
    document.querySelectorAll('[data-like-proj]').forEach(function(btn){
      btn.onclick=async function(){
        if(!window.MasarakCloud||!window.MasarakCloud.toggleLike) return;
        btn.disabled=true;
        var k=btn.getAttribute('data-like-proj');
        var res=await window.MasarakCloud.toggleLike(k);
        if(res&&res.liked){
          btn.style.borderColor='#E11D48';btn.style.color='#E11D48';
          if(!res.already){var lc=btn.querySelector('.lc');if(lc)lc.textContent=String(Number(lc.textContent||0)+1);}
        }
        btn.disabled=false;
      };
    });
    document.getElementById('langBtn').onclick=function(){var h=document.documentElement;var n=h.getAttribute('lang')==='ar'?'en':'ar';h.setAttribute('lang',n);h.setAttribute('dir',n==='ar'?'rtl':'ltr');};
    document.getElementById('themeBtn').onclick=function(){var h=document.documentElement;h.setAttribute('data-theme',h.getAttribute('data-theme')==='dark'?'light':'dark');};
  })();
  </script>
</body>
</html>`;
}

function buildCvHtml() {
  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>ATS CV | مسارك</title>
  <link rel="icon" type="image/svg+xml" href="./icons/icon.svg" />
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&family=Plus+Jakarta+Sans:wght@400;600;700&display=swap" rel="stylesheet" />
  <style>
    @page{margin:14mm;size:A4} *{box-sizing:border-box}
    body{margin:0;background:#F4F1FA;color:#18181B;font-family:'Cairo','Plus Jakarta Sans',system-ui,sans-serif;font-size:13.5px;line-height:1.65}
    html[lang="en"] body{font-family:'Plus Jakarta Sans','Cairo',system-ui,sans-serif}
    html[lang="ar"] [data-lang="en"]{display:none!important} html[lang="en"] [data-lang="ar"]{display:none!important}
    .tb{max-width:820px;margin:16px auto 0;padding:0 14px;display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap}
    .btn{height:36px;padding:0 14px;border-radius:10px;border:1px solid #DDD6EB;background:#fff;color:#231936;font-family:inherit;font-size:13px;font-weight:700;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center}
    .btn-p{background:#4D2C87;border-color:#4D2C87;color:#fff}
    .sheet{max-width:820px;margin:12px auto 36px;padding:36px 40px;background:#fff;border:1px solid #EAE6F3;border-radius:16px}
    .head{border-bottom:2px solid #4D2C87;padding-bottom:12px;margin-bottom:18px}
    h2{margin:0 0 8px;font-size:13.5px;color:#4D2C87;border-bottom:1px solid #EAE6F3;padding-bottom:4px}
    @media(max-width:640px){.sheet{padding:20px 16px;margin:10px 8px 24px}}
    @media print{body{background:#fff}.tb{display:none!important}.sheet{border:none;margin:0;padding:0;max-width:none}}
  </style>
</head>
<body>
  <div class="tb">
    <a id="backBtn" href="./portfolio.html" class="btn"><span data-lang="ar">العودة للمعرض</span><span data-lang="en">Back to Portfolio</span></a>
    <div style="display:flex;gap:8px"><button class="btn" id="langBtn">EN / عربي</button><button class="btn btn-p" onclick="window.print()"><span data-lang="ar">حفظ PDF</span><span data-lang="en">Save PDF</span></button></div>
  </div>
  <main class="sheet" id="sheet"></main>
  <script src="./js/supabase-config.js"></script>
  <script src="./js/cloud-sync.js"></script>
  <script src="./js/qr-browser.js"></script>
  <script src="./js/local-api.js"></script>
  <script>
  (async function(){
    var esc=function(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');};
    var store=window.MasarakStore.loadStore();
    var uname=(new URLSearchParams(window.location.search).get('u')||'mazen').toLowerCase();
    var snap=window.MasarakStore.decodePortfolioHash();
    var cloudData=null;
    if(!snap && window.MasarakCloud && window.MasarakCloud.isEnabled()){
      cloudData=await window.MasarakCloud.fetchPublicPortfolio(uname);
    }
    var user, track, projs;
    if(cloudData && cloudData.profile){
      var cp=cloudData.profile;
      user={id:-2,name:cp.name,name_en:cp.name_en||cp.name,username:cp.username,email:'',headline_ar:cp.headline_ar||'',headline_en:cp.headline_en||cp.headline_ar||'',bio_ar:cp.bio_ar||'',bio_en:cp.bio_en||cp.bio_ar||'',github_url:cp.github_url||'',linkedin_url:cp.linkedin_url||''};
      track=store.tracks.find(function(t){return t.slug===cp.active_track_slug;})||{name_ar:'',name_en:''};
      document.getElementById('backBtn').href='./portfolio.html?u='+encodeURIComponent(user.username);
      projs=(cloudData.projects||[]).map(function(x){return {custom_title_ar:x.title_ar||x.custom_title_ar||'',custom_title_en:x.title_en||x.custom_title_en||'',tech_stack:x.tech_stack||[],cv_bullets_ar:x.cv_bullets_ar||[],cv_bullets_en:x.cv_bullets_en||[]};});
    } else if(snap){
      var su=snap.u;
      user={id:-1,name:su.n,name_en:su.ne||su.n,username:su.un||'user',email:su.em||'',headline_ar:su.ha||'',headline_en:su.he||su.ha||'',bio_ar:su.ba||'',bio_en:su.be||su.ba||'',github_url:su.gh||'',linkedin_url:su.li||''};
      track={name_ar:su.ta||'',name_en:su.te||''};
      projs=(snap.p||[]).map(function(x){return {custom_title_ar:x.t_ar,custom_title_en:x.t_en,tech_stack:x.st||[],cv_bullets_ar:x.b_ar||[],cv_bullets_en:x.b_en||[]};});
      document.getElementById('backBtn').href='./portfolio.html'+window.location.hash;
    } else {
      var localCvUser=store.users.find(function(u){return u.username.toLowerCase()===uname;});
      if(!localCvUser && uname !== 'mazen'){
        document.getElementById('sheet').innerHTML=
          '<div style="text-align:center;padding:36px 16px">'
          +'<h2 style="border:none;font-size:20px;margin:0 0 8px"><span data-lang="ar">السيرة الذاتية غير منشورة بعد</span><span data-lang="en">Resume not published yet</span></h2>'
          +'<p style="color:#52525B;margin:0 0 18px"><span data-lang="ar">لم يقم صاحب الحساب <strong>@'+esc(uname)+'</strong> بنشر سيرته الذاتية على السحابة بعد.</span><span data-lang="en">The owner of <strong>@'+esc(uname)+'</strong> has not published their cloud resume yet.</span></p>'
          +'<a href="./index.html" class="btn btn-p"><span data-lang="ar">العودة إلى مسارك</span><span data-lang="en">Open Masarak</span></a></div>';
        document.getElementById('langBtn').onclick=function(){var h=document.documentElement;var n=h.getAttribute('lang')==='ar'?'en':'ar';h.setAttribute('lang',n);h.setAttribute('dir',n==='ar'?'rtl':'ltr');};
        return;
      }
      user=localCvUser||store.users[0];
      document.getElementById('backBtn').href='./portfolio.html?u='+encodeURIComponent(user.username);
      track=store.tracks.find(function(t){return t.id===user.active_track_id;})||store.tracks[0];
      projs=store.user_projects.filter(function(up){return up.user_id===user.id&&up.is_public&&up.status==='completed';});
    }
    var skills=[]; var seen={};
    projs.forEach(function(p){window.MasarakStore.safeJsonParse(p.tech_stack,[]).forEach(function(s){var k=String(s).toLowerCase();if(!seen[k]){seen[k]=1;skills.push(s);}});});
    if(window.MasarakCloud && window.MasarakCloud.recordPortfolioView && user && user.username){
      window.MasarakCloud.recordPortfolioView(user.username, 'cv');
    }
    document.getElementById('sheet').innerHTML=
      '<div class="head"><h1 style="margin:0;font-size:25px"><span data-lang="ar">'+esc(user.name)+'</span><span data-lang="en">'+esc(user.name_en||user.name)+'</span></h1>'
      +'<div style="color:#4D2C87;font-weight:700;margin:4px 0"><span data-lang="ar">'+esc(user.headline_ar)+'</span><span data-lang="en">'+esc(user.headline_en||user.headline_ar)+'</span></div>'
      +'<div style="font-size:12.5px;color:#52525B;direction:ltr;display:flex;gap:12px;flex-wrap:wrap">'+esc(user.email)+(user.github_url?' · '+esc(user.github_url):'')+(user.linkedin_url?' · '+esc(user.linkedin_url):'')+'</div></div>'
      +'<section style="margin-bottom:18px"><h2><span data-lang="ar">الملخص المهني</span><span data-lang="en">Summary</span></h2><p style="margin:0"><span data-lang="ar">'+esc(user.bio_ar)+'</span><span data-lang="en">'+esc(user.bio_en||user.bio_ar)+'</span></p></section>'
      +'<section style="margin-bottom:18px"><h2><span data-lang="ar">المسار والمهارات</span><span data-lang="en">Track &amp; Skills</span></h2><p style="margin:0;font-weight:600">'+esc(track?track.name_ar:'')+' · '+esc(skills.join(', '))+'</p></section>'
      +'<section><h2><span data-lang="ar">المشاريع الموثّقة</span><span data-lang="en">Verified Projects</span></h2>'
      +projs.map(function(p){
        var bAr=window.MasarakStore.safeJsonParse(p.cv_bullets_ar,[]);
        var bEn=window.MasarakStore.safeJsonParse(p.cv_bullets_en,[]);
        var st=window.MasarakStore.safeJsonParse(p.tech_stack,[]);
        return '<div style="margin-bottom:14px"><strong><span data-lang="ar">'+esc(p.custom_title_ar)+'</span><span data-lang="en">'+esc(p.custom_title_en||p.custom_title_ar)+'</span></strong>'
          +(st.length?'<div style="font-size:12px;color:#52525B">'+esc(st.join(' · '))+'</div>':'')
          +'<ul data-lang="ar" style="margin:4px 0 0;padding-inline-start:18px">'+bAr.map(function(b){return '<li>'+esc(b)+'</li>';}).join('')+'</ul>'
          +'<ul data-lang="en" style="margin:4px 0 0;padding-inline-start:18px">'+bEn.map(function(b){return '<li>'+esc(b)+'</li>';}).join('')+'</ul></div>';
      }).join('')+'</section>';
    document.getElementById('langBtn').onclick=function(){var h=document.documentElement;var n=h.getAttribute('lang')==='ar'?'en':'ar';h.setAttribute('lang',n);h.setAttribute('dir',n==='ar'?'rtl':'ltr');};
    if(new URLSearchParams(window.location.search).get('print')==='1'){setTimeout(function(){window.print();},500);}
  })();
  </script>
</body>
</html>`;
}

// Execute build
function safeInlineJs(code) {
  return String(code || '').replace(/<\/script/gi, '<\\/script');
}
function makeFontsNonBlocking(html) {
  return html.replace(
    /(<link[^>]+fonts\.googleapis\.com\/css2[^>]+rel="stylesheet")(\s*\/?>)/i,
    '$1 media="print" onload="this.media=\'all\'"$2'
  );
}

rmDir(docsDir);
ensureDir(path.join(docsDir, 'css'));
ensureDir(path.join(docsDir, 'js'));
ensureDir(path.join(docsDir, 'icons'));

const cssText = fs.readFileSync(path.join(publicDir, 'css', 'app.css'), 'utf8');
const iconSvgBase64 = 'data:image/svg+xml;base64,' + fs.readFileSync(path.join(publicDir, 'icons', 'icon.svg')).toString('base64');

fs.copyFileSync(path.join(publicDir, 'css', 'app.css'), path.join(docsDir, 'css', 'app.css'));
copyDir(path.join(publicDir, 'icons'), path.join(docsDir, 'icons'));
fs.writeFileSync(path.join(docsDir, '.nojekyll'), '');

// Relative manifest.json
const manifest = JSON.parse(fs.readFileSync(path.join(publicDir, 'manifest.json'), 'utf8'));
manifest.start_url = './index.html';
manifest.icons = [{ src: './icons/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }];
fs.writeFileSync(path.join(docsDir, 'manifest.json'), JSON.stringify(manifest, null, 2));

// Offline QR bundle + Supabase Cloud Sync + Local API
const sbConfigJs = fs.readFileSync(path.join(publicDir, 'js', 'supabase-config.js'), 'utf8');
const cloudSyncJs = fs.readFileSync(path.join(publicDir, 'js', 'cloud-sync.js'), 'utf8');
const qrBrowserJs = buildQrBrowserBundle();
const snapshot = extractSeedSnapshot();
const localApiJs = buildLocalApiScript(snapshot);

fs.writeFileSync(path.join(docsDir, 'js', 'supabase-config.js'), sbConfigJs, 'utf8');
fs.writeFileSync(path.join(docsDir, 'js', 'cloud-sync.js'), cloudSyncJs, 'utf8');
fs.writeFileSync(path.join(docsDir, 'js', 'qr-browser.js'), qrBrowserJs, 'utf8');
fs.writeFileSync(path.join(docsDir, 'js', 'local-api.js'), localApiJs, 'utf8');

// Rewrite public/js/app.js links for static / Capacitor subpath compatibility
let appJs = fs.readFileSync(path.join(publicDir, 'js', 'app.js'), 'utf8');
appJs = appJs
  .replaceAll("navigator.serviceWorker.register('/sw.js')", "navigator.serviceWorker.register('./sw.js')")
  .replaceAll('href="/@${esc(state.user.username)}/cv"', 'href="./cv.html?u=${esc(state.user.username)}"')
  .replaceAll('href="/@${esc(state.user.username)}"', 'href="./portfolio.html?u=${esc(state.user.username)}"')
  .replaceAll('href="/@${esc(u.username)}"', 'href="./portfolio.html?u=${esc(u.username)}"')
  .replaceAll('href="/@${esc(m.username)}"', 'href="./portfolio.html?u=${esc(m.username)}"')
  .replaceAll('portLink.href = `/@${state.user.username}`', 'portLink.href = `./portfolio.html?u=${state.user.username}`')
  .replaceAll('`${window.location.origin}/@${data.user.username}`', 'window.MasarakStore.portfolioUrlFor(data.user.username)')
  .replaceAll('`${window.location.origin}/@${res.user.username}`', 'window.MasarakStore.portfolioUrlFor(res.user.username)')
  .replaceAll('`${window.location.origin}/@${state.user.username}`', 'window.MasarakStore.portfolioUrlFor(state.user.username)');
fs.writeFileSync(path.join(docsDir, 'js', 'app.js'), appJs, 'utf8');

const sharedInlineScripts = [
  `<script>\n${safeInlineJs(sbConfigJs)}\n</script>`,
  `<script>\n${safeInlineJs(cloudSyncJs)}\n</script>`,
  `<script>\n${safeInlineJs(qrBrowserJs)}\n</script>`,
  `<script>\n${safeInlineJs(localApiJs)}\n</script>`,
].join('\n  ');

// Rewrite public/index.html into 100% self-contained single-request page
let indexHtml = fs.readFileSync(path.join(publicDir, 'index.html'), 'utf8');
indexHtml = makeFontsNonBlocking(indexHtml)
  .replaceAll('href="/manifest.json"', 'href="./manifest.json"')
  .replaceAll('href="/icons/icon.svg"', `href="${iconSvgBase64}"`)
  .replaceAll('src="/icons/icon.svg"', `src="${iconSvgBase64}"`)
  .replace('<link rel="stylesheet" href="/css/app.css" />', () => `<style>\n${cssText}\n</style>`)
  .replaceAll('href="/@mazen"', 'href="./portfolio.html?u=mazen"')
  .replace('<script src="/js/app.js"></script>', () => `${sharedInlineScripts}\n  <script>\n${safeInlineJs(appJs)}\n</script>`);
fs.writeFileSync(path.join(docsDir, 'index.html'), indexHtml, 'utf8');

// Static Portfolio & ATS CV pages (also self-contained single-request)
const sharedScriptTags = `<script src="./js/supabase-config.js"></script>\n  <script src="./js/cloud-sync.js"></script>\n  <script src="./js/qr-browser.js"></script>\n  <script src="./js/local-api.js"></script>`;
const portfolioHtml = makeFontsNonBlocking(buildPortfolioHtml())
  .replaceAll('./icons/icon.svg', iconSvgBase64)
  .replace(sharedScriptTags, () => sharedInlineScripts);
const cvHtml = makeFontsNonBlocking(buildCvHtml())
  .replaceAll('./icons/icon.svg', iconSvgBase64)
  .replace(sharedScriptTags, () => sharedInlineScripts);
fs.writeFileSync(path.join(docsDir, 'portfolio.html'), portfolioHtml, 'utf8');
fs.writeFileSync(path.join(docsDir, 'cv.html'), cvHtml, 'utf8');

// Relative Service Worker (v7: caches single-request HTMLs safely on r.ok only)
fs.writeFileSync(path.join(docsDir, 'sw.js'), `const CACHE_NAME = 'masarak-pages-v10';
const ASSETS = ['./', './index.html', './portfolio.html', './cv.html', './manifest.json'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => { if (e.request.method !== 'GET') return; if (!e.request.url.startsWith(self.location.origin)) return; e.respondWith(fetch(e.request).then((r) => { if (r && r.ok) { const c = r.clone(); caches.open(CACHE_NAME).then((ca) => ca.put(e.request, c)).catch(() => {}); } return r; }).catch(() => caches.match(e.request))); });
`, 'utf8');

console.log('Static docs/ self-contained build complete! Files:', fs.readdirSync(docsDir));
