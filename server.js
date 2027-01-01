'use strict';

const express = require('express');
const path = require('node:path');
const fs = require('node:fs');
const crypto = require('node:crypto');
const QRCode = require('qrcode');

const { db, dataDir, getSetting, setSetting, safeJsonParse } = require('./src/db');
const { seedDatabase } = require('./src/seed');
const {
  hashPassword,
  verifyPassword,
  createSession,
  setSessionCookie,
  clearSessionCookie,
  deleteSession,
  getSessionUser,
  requireAuth,
  requireAdmin,
} = require('./src/auth');
const { polishProject } = require('./src/ai');
const { auditGitHubRepo } = require('./src/githubAudit');
const { buildShareAssets } = require('./src/shareCard');
const { renderCvPage } = require('./src/cvPage');
const { renderPortfolioPage, renderNotFoundPage } = require('./src/portfolioPage');

// Initialize seed data once on startup
seedDatabase();

const app = express();
app.set('trust proxy', 1);
const PORT = Number(process.env.PORT || 3456);
const uploadsDir = process.env.DATA_DIR
  ? path.join(dataDir, 'uploads')
  : path.join(__dirname, 'public', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(uploadsDir));
app.use(express.static(path.join(__dirname, 'public')));

// Helpers
function sanitizeUsername(raw) {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '')
    .slice(0, 32);
}

function normalizeUrl(url) {
  const value = String(url || '').trim();
  if (!value) return '';
  if (value.startsWith('http://') || value.startsWith('https://') || value.startsWith('/')) {
    return value.slice(0, 500);
  }
  if (/^[a-z0-9.-]+\.[a-z]{2,}/i.test(value)) {
    return `https://${value}`.slice(0, 500);
  }
  return '';
}

function parseTechList(input) {
  if (Array.isArray(input)) {
    return input.map((x) => String(x || '').trim()).filter(Boolean).slice(0, 20);
  }
  if (typeof input === 'string') {
    const trimmed = input.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      return safeJsonParse(trimmed, []).map((x) => String(x).trim()).filter(Boolean).slice(0, 20);
    }
    return trimmed
      .split(/[,،\n]+/)
      .map((x) => x.trim())
      .filter(Boolean)
      .slice(0, 20);
  }
  return [];
}

function parseBullets(input) {
  if (Array.isArray(input)) {
    return input.map((x) => String(x || '').trim()).filter(Boolean).slice(0, 8);
  }
  if (typeof input === 'string') {
    const trimmed = input.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      return safeJsonParse(trimmed, []).map((x) => String(x).trim()).filter(Boolean).slice(0, 8);
    }
    return trimmed
      .split('\n')
      .map((line) => line.replace(/^[-•*]\s*/, '').trim())
      .filter(Boolean)
      .slice(0, 8);
  }
  return [];
}

function updateUserStreak(userId) {
  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  const user = db.prepare('SELECT streak_count, last_active_date FROM users WHERE id = ?').get(userId);
  if (!user) return 0;

  let nextStreak = user.streak_count || 0;
  if (user.last_active_date === today) {
    if (nextStreak < 1) nextStreak = 1;
  } else if (user.last_active_date === yesterday) {
    nextStreak += 1;
  } else {
    nextStreak = 1;
  }

  db.prepare('UPDATE users SET streak_count = ?, last_active_date = ? WHERE id = ?').run(
    nextStreak,
    today,
    userId
  );
  return nextStreak;
}

function getUserStats(user) {
  const completedRow = db
    .prepare("SELECT COUNT(*) AS count FROM user_projects WHERE user_id = ? AND status = 'completed'")
    .get(user.id);
  const inProgressRow = db
    .prepare("SELECT COUNT(*) AS count FROM user_projects WHERE user_id = ? AND status = 'in_progress'")
    .get(user.id);
  const doneTasksRow = db
    .prepare('SELECT COUNT(*) AS count FROM user_task_progress WHERE user_id = ? AND is_done = 1')
    .get(user.id);
  const totalTasksRow = db
    .prepare('SELECT COUNT(*) AS count FROM project_tasks')
    .get();

  const tracks = db.prepare('SELECT * FROM tracks ORDER BY sort_order ASC, id ASC').all();
  const activeTrack = tracks.find((t) => t.id === user.active_track_id) || tracks[0] || null;

  let nextStep = null;
  let activeTrackProgress = { done: 0, total: 0, percent: 0 };

  if (activeTrack) {
    const activeTasks = db
      .prepare(
        `SELECT pt.id AS task_id, pt.title_ar, pt.title_en, pt.hint_ar,
                p.id AS template_id, p.title_ar AS project_title_ar, p.title_en AS project_title_en,
                p.level, p.sort_order AS project_order,
                COALESCE(utp.is_done, 0) AS is_done
         FROM project_templates p
         JOIN project_tasks pt ON pt.project_template_id = p.id
         LEFT JOIN user_task_progress utp
           ON utp.project_task_id = pt.id AND utp.user_id = ?
         WHERE p.track_id = ?
         ORDER BY p.sort_order ASC, pt.sort_order ASC`
      )
      .all(user.id, activeTrack.id);

    const total = activeTasks.length;
    const done = activeTasks.filter((t) => t.is_done === 1).length;
    activeTrackProgress = {
      done,
      total,
      percent: total ? Math.round((done / total) * 100) : 0,
    };

    const firstPending = activeTasks.find((t) => t.is_done === 0);
    if (firstPending) {
      nextStep = {
        track_id: activeTrack.id,
        track_name_ar: activeTrack.name_ar,
        track_color: activeTrack.color,
        template_id: firstPending.template_id,
        project_title_ar: firstPending.project_title_ar,
        project_title_en: firstPending.project_title_en,
        task_id: firstPending.task_id,
        task_title_ar: firstPending.title_ar,
        hint_ar: firstPending.hint_ar,
      };
    }
  }

  return {
    completed_projects: completedRow.count,
    in_progress_projects: inProgressRow.count,
    done_tasks: doneTasksRow.count,
    total_tasks: totalTasksRow.count,
    overall_percent: totalTasksRow.count
      ? Math.round((doneTasksRow.count / totalTasksRow.count) * 100)
      : 0,
    active_track: activeTrack,
    active_track_progress: activeTrackProgress,
    next_step: nextStep,
  };
}

function getPortfolioUrl(req, username) {
  const protocol = req.headers['x-forwarded-proto'] || req.protocol || 'http';
  const host = req.get('host');
  return `${protocol}://${host}/@${username}`;
}

function formatUserProjectRow(row) {
  if (!row) return null;
  return {
    ...row,
    cv_bullets_ar: safeJsonParse(row.cv_bullets_ar, []),
    cv_bullets_en: safeJsonParse(row.cv_bullets_en, []),
    tech_stack: safeJsonParse(row.tech_stack, []),
    is_public: Boolean(row.is_public),
  };
}

function buildTracksResponse(userId) {
  const tracks = db.prepare('SELECT * FROM tracks ORDER BY sort_order ASC, id ASC').all();
  const templates = db.prepare('SELECT * FROM project_templates ORDER BY sort_order ASC, id ASC').all();
  const tasks = db.prepare('SELECT * FROM project_tasks ORDER BY sort_order ASC, id ASC').all();

  const progressMap = new Map();
  const userProjectsMap = new Map();

  if (userId) {
    const progressRows = db
      .prepare('SELECT project_task_id, is_done, completed_at FROM user_task_progress WHERE user_id = ?')
      .all(userId);
    for (const pr of progressRows) {
      progressMap.set(pr.project_task_id, pr);
    }

    const upRows = db
      .prepare('SELECT * FROM user_projects WHERE user_id = ? AND project_template_id IS NOT NULL')
      .all(userId);
    for (const up of upRows) {
      userProjectsMap.set(up.project_template_id, formatUserProjectRow(up));
    }
  }

  return tracks.map((t) => {
    const tProjects = templates
      .filter((p) => p.track_id === t.id)
      .map((p) => {
        const pTasks = tasks
          .filter((tk) => tk.project_template_id === p.id)
          .map((tk) => {
            const pr = progressMap.get(tk.id);
            return {
              ...tk,
              is_done: pr ? pr.is_done === 1 : false,
              completed_at: pr ? pr.completed_at : null,
            };
          });
        const doneCount = pTasks.filter((tk) => tk.is_done).length;
        const userProject = userProjectsMap.get(p.id) || null;
        return {
          ...p,
          suggested_tech: safeJsonParse(p.suggested_tech, []),
          tasks: pTasks,
          total_tasks: pTasks.length,
          done_tasks: doneCount,
          progress_percent: pTasks.length ? Math.round((doneCount / pTasks.length) * 100) : 0,
          user_project: userProject,
          status: userProject
            ? userProject.status
            : doneCount > 0
            ? 'in_progress'
            : 'not_started',
        };
      });

    const totalTasks = tProjects.reduce((acc, p) => acc + p.total_tasks, 0);
    const doneTasks = tProjects.reduce((acc, p) => acc + p.done_tasks, 0);
    const completedProjects = tProjects.filter((p) => p.status === 'completed').length;

    return {
      ...t,
      projects: tProjects,
      total_projects: tProjects.length,
      completed_projects: completedProjects,
      total_tasks: totalTasks,
      done_tasks: doneTasks,
      progress_percent: totalTasks ? Math.round((doneTasks / totalTasks) * 100) : 0,
    };
  });
}

// =====================================
// API Routes
// =====================================

app.get('/api/health', (req, res) => {
  res.json({ ok: true, service: 'masarak', version: '2.4.0', time: new Date().toISOString() });
});

app.get('/api/community', async (req, res) => {
  const sbUrl = String(getSetting('supabase_url') || '').trim().replace(/\/+$/, '');
  const sbKey = String(getSetting('supabase_anon_key') || '').trim();
  if (!sbUrl || !sbKey) return res.json({ members: [] });
  try {
    const hdrs = { apikey: sbKey, 'Content-Type': 'application/json' };
    if (sbKey.startsWith('eyJ')) hdrs.Authorization = `Bearer ${sbKey}`;
    const [pRes, projRes] = await Promise.all([
      fetch(`${sbUrl}/rest/v1/profiles?select=id,username,name,name_en,headline_ar,active_track_slug,streak_count&order=updated_at.desc&limit=6`, { headers: hdrs }),
      fetch(`${sbUrl}/rest/v1/public_projects?select=user_id&is_public=eq.true&status=eq.completed`, { headers: hdrs }),
    ]);
    const profiles = pRes.ok ? await pRes.json() : [];
    const projRows = projRes.ok ? await projRes.json() : [];
    const counts = {};
    if (Array.isArray(projRows)) {
      for (const r of projRows) if (r && r.user_id) counts[r.user_id] = (counts[r.user_id] || 0) + 1;
    }
    const tracks = db.prepare('SELECT slug, name_ar FROM tracks').all();
    const tMap = Object.fromEntries(tracks.map((t) => [t.slug, t.name_ar]));
    const members = (Array.isArray(profiles) ? profiles : []).map((p) => ({
      username: p.username,
      name: p.name,
      name_en: p.name_en || p.name,
      headline_ar: p.headline_ar || '',
      active_track_slug: p.active_track_slug || 'ai-engineering',
      track_name_ar: tMap[p.active_track_slug] || 'تقنية المعلومات',
      streak_count: p.streak_count || 0,
      completed_projects: counts[p.id] || 0,
    }));
    res.json({ members });
  } catch {
    res.json({ members: [] });
  }
});

app.get('/api/cloud/status', requireAuth, (req, res) => {
  const sbUrl = String(getSetting('supabase_url') || '').trim();
  const sbKey = String(getSetting('supabase_anon_key') || '').trim();
  res.json({
    enabled: Boolean(sbUrl && sbKey),
    is_demo: req.user.username === 'mazen',
    connected: Boolean(sbUrl && sbKey && req.user.username !== 'mazen'),
    email: req.user.email,
  });
});

app.post('/api/cloud/sync', requireAuth, (req, res) => {
  if (req.user.username === 'mazen') {
    return res.status(400).json({ ok: false, message_ar: 'الحساب التجريبي للعرض المحلي فقط — أنشئ حسابك الشخصي لتفعيل المزامنة السحابية.' });
  }
  return res.json({ ok: true, connected: true, message_ar: 'تم حفظ بياناتك في الخادم المحلي المتصل بـ Supabase.' });
});

app.post('/api/cloud/resend', requireAuth, async (req, res) => {
  const sbUrl = String(getSetting('supabase_url') || '').trim().replace(/\/+$/, '');
  const sbKey = String(getSetting('supabase_anon_key') || '').trim();
  if (!sbUrl || !sbKey) {
    return res.status(400).json({ ok: false, message_ar: 'الربط السحابي غير مفعّل.' });
  }
  try {
    const r = await fetch(`${sbUrl}/auth/v1/resend`, {
      method: 'POST',
      headers: { apikey: sbKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'signup', email: req.user.email }),
    });
    res.status(r.ok ? 200 : 400).json({
      ok: r.ok,
      message_ar: r.ok
        ? 'تم إرسال رسالة تأكيد البريد الإلكتروني بنجاح — راجع صندوق الوارد.'
        : 'تعذر إعادة الإرسال حالياً — حاول بعد دقيقة.',
    });
  } catch {
    res.status(500).json({ ok: false, message_ar: 'تعذر الاتصال بالسحابة حالياً.' });
  }
});

app.post('/api/auth/register', (req, res) => {
  const { name, username: rawUsername, email, password, active_track_id } = req.body || {};
  const cleanName = String(name || '').trim();
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanUsername = sanitizeUsername(rawUsername);

  if (cleanName.length < 2) {
    return res.status(400).json({ error: 'يرجى كتابة الاسم الكامل' });
  }
  if (cleanUsername.length < 3) {
    return res.status(400).json({ error: 'اسم المستخدم يجب أن يكون 3 أحرف إنجليزية أو أرقام على الأقل' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return res.status(400).json({ error: 'يرجى إدخال بريد إلكتروني صحيح' });
  }
  if (String(password || '').length < 6) {
    return res.status(400).json({ error: 'كلمة المرور يجب أن تكون 6 أحرف على الأقل' });
  }

  const existing = db
    .prepare('SELECT id, username, email FROM users WHERE username = ? OR email = ?')
    .get(cleanUsername, cleanEmail);
  if (existing) {
    return res.status(409).json({
      error: existing.username.toLowerCase() === cleanUsername
        ? 'اسم المستخدم محجوز بالفعل، اختر اسماً آخر'
        : 'البريد الإلكتروني مسجل مسبقاً',
    });
  }

  let trackId = Number(active_track_id) || null;
  if (trackId) {
    const validTrack = db.prepare('SELECT id FROM tracks WHERE id = ?').get(trackId);
    if (!validTrack) trackId = null;
  }
  if (!trackId) {
    const firstTrack = db.prepare('SELECT id FROM tracks ORDER BY sort_order ASC LIMIT 1').get();
    trackId = firstTrack ? firstTrack.id : null;
  }

  const today = new Date().toISOString().slice(0, 10);
  const insert = db
    .prepare(
      `INSERT INTO users (
        name, name_en, username, email, password_hash, role,
        headline_ar, headline_en, bio_ar, bio_en,
        active_track_id, streak_count, last_active_date, theme_preference
      ) VALUES (?, ?, ?, ?, ?, 'user', ?, ?, ?, ?, ?, 1, ?, 'dark')`
    )
    .run(
      cleanName,
      cleanName,
      cleanUsername,
      cleanEmail,
      hashPassword(password),
      'خريج تقنية معلومات • مطوّر مشاريع عملية',
      'IT Graduate • Practical Project Builder',
      'أعمل على بناء مشاريع عملية وموثّقة لإثبات مهاراتي التقنية عبر منصة مسارك.',
      'Building hands-on, documented technical projects to showcase real engineering capability.',
      trackId,
      today
    );

  const userId = Number(insert.lastInsertRowid);
  const { token } = createSession(userId);
  setSessionCookie(res, token);

  const user = db
    .prepare(
      `SELECT id, name, name_en, username, email, role,
              headline_ar, headline_en, bio_ar, bio_en,
              github_url, linkedin_url, website_url,
              active_track_id, streak_count, last_active_date, theme_preference, created_at
       FROM users WHERE id = ?`
    )
    .get(userId);

  res.status(201).json({
    token,
    user,
    stats: getUserStats(user),
    portfolio_url: getPortfolioUrl(req, user.username),
  });
});

app.post('/api/auth/login', (req, res) => {
  const { identifier, email, password } = req.body || {};
  const loginValue = String(identifier || email || '').trim().toLowerCase();
  if (!loginValue || !password) {
    return res.status(400).json({ error: 'يرجى إدخال البريد/اسم المستخدم وكلمة المرور' });
  }

  const userRow = db
    .prepare('SELECT * FROM users WHERE email = ? OR username = ?')
    .get(loginValue, loginValue);

  if (!userRow || !verifyPassword(password, userRow.password_hash)) {
    return res.status(401).json({ error: 'بيانات الدخول غير صحيحة' });
  }

  const { token } = createSession(userRow.id);
  setSessionCookie(res, token);
  const { password_hash, ...user } = userRow;

  res.json({
    token,
    user,
    stats: getUserStats(user),
    portfolio_url: getPortfolioUrl(req, user.username),
  });
});

app.post('/api/auth/demo', (req, res) => {
  const userRow = db.prepare("SELECT * FROM users WHERE username = 'mazen'").get();
  if (!userRow) {
    return res.status(404).json({ error: 'الحساب التجريبي غير متاح' });
  }
  const { token } = createSession(userRow.id);
  setSessionCookie(res, token);
  const { password_hash, ...user } = userRow;

  res.json({
    token,
    user,
    stats: getUserStats(user),
    portfolio_url: getPortfolioUrl(req, user.username),
  });
});

app.post('/api/auth/logout', (req, res) => {
  const user = getSessionUser(req);
  if (user) {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.toLowerCase().startsWith('bearer ')) {
      deleteSession(authHeader.slice(7).trim());
    }
    const cookieHeader = req.headers.cookie || '';
    const match = cookieHeader.match(/masarak_session=([^;]+)/);
    if (match) deleteSession(decodeURIComponent(match[1]));
  }
  clearSessionCookie(res);
  res.json({ ok: true });
});

app.get('/api/me', requireAuth, (req, res) => {
  res.json({
    user: req.user,
    stats: getUserStats(req.user),
    portfolio_url: getPortfolioUrl(req, req.user.username),
  });
});

app.put('/api/me', requireAuth, (req, res) => {
  const body = req.body || {};
  const name = body.name !== undefined ? String(body.name).trim() : req.user.name;
  const name_en = body.name_en !== undefined ? String(body.name_en).trim() : req.user.name_en;
  let username = body.username !== undefined ? sanitizeUsername(body.username) : req.user.username;

  if (!name || name.length < 2) {
    return res.status(400).json({ error: 'يرجى إدخال اسم صحيح' });
  }
  if (!username || username.length < 3) {
    return res.status(400).json({ error: 'اسم المستخدم يجب أن يكون 3 أحرف على الأقل' });
  }
  if (username !== req.user.username) {
    const taken = db.prepare('SELECT id FROM users WHERE username = ? AND id != ?').get(username, req.user.id);
    if (taken) {
      return res.status(409).json({ error: 'اسم المستخدم محجوز بالفعل' });
    }
  }

  let activeTrackId =
    body.active_track_id !== undefined ? Number(body.active_track_id) || null : req.user.active_track_id;
  if (activeTrackId) {
    const exists = db.prepare('SELECT id FROM tracks WHERE id = ?').get(activeTrackId);
    if (!exists) activeTrackId = req.user.active_track_id;
  }

  const theme =
    body.theme_preference === 'light' || body.theme_preference === 'dark'
      ? body.theme_preference
      : req.user.theme_preference;

  db.prepare(
    `UPDATE users SET
      name = ?, name_en = ?, username = ?,
      headline_ar = ?, headline_en = ?,
      bio_ar = ?, bio_en = ?,
      github_url = ?, linkedin_url = ?, website_url = ?,
      active_track_id = ?, theme_preference = ?
     WHERE id = ?`
  ).run(
    name,
    name_en || name,
    username,
    body.headline_ar !== undefined ? String(body.headline_ar).trim().slice(0, 180) : req.user.headline_ar,
    body.headline_en !== undefined ? String(body.headline_en).trim().slice(0, 180) : req.user.headline_en,
    body.bio_ar !== undefined ? String(body.bio_ar).trim().slice(0, 1000) : req.user.bio_ar,
    body.bio_en !== undefined ? String(body.bio_en).trim().slice(0, 1000) : req.user.bio_en,
    body.github_url !== undefined ? normalizeUrl(body.github_url) : req.user.github_url,
    body.linkedin_url !== undefined ? normalizeUrl(body.linkedin_url) : req.user.linkedin_url,
    body.website_url !== undefined ? normalizeUrl(body.website_url) : req.user.website_url,
    activeTrackId,
    theme,
    req.user.id
  );

  const updated = db
    .prepare(
      `SELECT id, name, name_en, username, email, role,
              headline_ar, headline_en, bio_ar, bio_en,
              github_url, linkedin_url, website_url,
              active_track_id, streak_count, last_active_date, theme_preference, created_at
       FROM users WHERE id = ?`
    )
    .get(req.user.id);

  res.json({
    user: updated,
    stats: getUserStats(updated),
    portfolio_url: getPortfolioUrl(req, updated.username),
  });
});

app.get('/api/tracks', (req, res) => {
  const user = getSessionUser(req);
  res.json({ tracks: buildTracksResponse(user ? user.id : null) });
});

app.get('/api/projects/:templateId', requireAuth, (req, res) => {
  const templateId = Number(req.params.templateId);
  const template = db
    .prepare(
      `SELECT p.*, t.name_ar AS track_name_ar, t.name_en AS track_name_en,
              t.color AS track_color, t.slug AS track_slug
       FROM project_templates p
       JOIN tracks t ON t.id = p.track_id
       WHERE p.id = ?`
    )
    .get(templateId);

  if (!template) {
    return res.status(404).json({ error: 'المشروع غير موجود' });
  }

  const tasks = db
    .prepare(
      `SELECT pt.*, COALESCE(utp.is_done, 0) AS is_done, utp.completed_at
       FROM project_tasks pt
       LEFT JOIN user_task_progress utp
         ON utp.project_task_id = pt.id AND utp.user_id = ?
       WHERE pt.project_template_id = ?
       ORDER BY pt.sort_order ASC, pt.id ASC`
    )
    .all(req.user.id, templateId)
    .map((tk) => ({ ...tk, is_done: tk.is_done === 1 }));

  const userProject = formatUserProjectRow(
    db
      .prepare('SELECT * FROM user_projects WHERE user_id = ? AND project_template_id = ?')
      .get(req.user.id, templateId)
  );

  const doneCount = tasks.filter((t) => t.is_done).length;
  res.json({
    project: {
      ...template,
      suggested_tech: safeJsonParse(template.suggested_tech, []),
      tasks,
      done_tasks: doneCount,
      total_tasks: tasks.length,
      progress_percent: tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0,
      user_project: userProject,
    },
  });
});

app.post('/api/tasks/:taskId/toggle', requireAuth, (req, res) => {
  const taskId = Number(req.params.taskId);
  const task = db
    .prepare(
      `SELECT pt.id, pt.project_template_id, p.track_id, p.title_ar, p.title_en, p.suggested_tech
       FROM project_tasks pt
       JOIN project_templates p ON p.id = pt.project_template_id
       WHERE pt.id = ?`
    )
    .get(taskId);

  if (!task) {
    return res.status(404).json({ error: 'المهمة غير موجودة' });
  }

  const current = db
    .prepare('SELECT is_done FROM user_task_progress WHERE user_id = ? AND project_task_id = ?')
    .get(req.user.id, taskId);

  const nextDone = current && current.is_done === 1 ? 0 : 1;

  db.prepare(
    `INSERT INTO user_task_progress (user_id, project_task_id, is_done, completed_at)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(user_id, project_task_id)
     DO UPDATE SET is_done = excluded.is_done, completed_at = excluded.completed_at`
  ).run(req.user.id, taskId, nextDone, nextDone ? new Date().toISOString() : null);

  // Auto-create user_projects row as in_progress if not present
  const existingUP = db
    .prepare('SELECT id FROM user_projects WHERE user_id = ? AND project_template_id = ?')
    .get(req.user.id, task.project_template_id);

  if (!existingUP && nextDone === 1) {
    db.prepare(
      `INSERT INTO user_projects (
        user_id, project_template_id, track_id, status,
        custom_title_ar, custom_title_en, tech_stack, is_public
      ) VALUES (?, ?, ?, 'in_progress', ?, ?, ?, 0)`
    ).run(
      req.user.id,
      task.project_template_id,
      task.track_id,
      task.title_ar,
      task.title_en,
      task.suggested_tech || '[]'
    );
  }

  let streakCount = req.user.streak_count;
  if (nextDone === 1) {
    streakCount = updateUserStreak(req.user.id);
  }

  const statsRows = db
    .prepare(
      `SELECT COUNT(*) AS total,
              SUM(CASE WHEN COALESCE(utp.is_done, 0) = 1 THEN 1 ELSE 0 END) AS done
       FROM project_tasks pt
       LEFT JOIN user_task_progress utp
         ON utp.project_task_id = pt.id AND utp.user_id = ?
       WHERE pt.project_template_id = ?`
    )
    .get(req.user.id, task.project_template_id);

  const total = statsRows.total || 0;
  const done = statsRows.done || 0;
  const freshUser = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);

  res.json({
    task_id: taskId,
    project_template_id: task.project_template_id,
    is_done: nextDone === 1,
    done_tasks: done,
    total_tasks: total,
    progress_percent: total ? Math.round((done / total) * 100) : 0,
    streak_count: streakCount,
    stats: getUserStats(freshUser),
  });
});

app.put('/api/projects/:templateId/submit', requireAuth, (req, res) => {
  const templateId = Number(req.params.templateId);
  const template = db.prepare('SELECT * FROM project_templates WHERE id = ?').get(templateId);
  if (!template) {
    return res.status(404).json({ error: 'المشروع غير موجود' });
  }

  const body = req.body || {};
  const existing = db
    .prepare('SELECT * FROM user_projects WHERE user_id = ? AND project_template_id = ?')
    .get(req.user.id, templateId);

  const status = body.status === 'completed' ? 'completed' : 'in_progress';
  const isPublic =
    body.is_public !== undefined ? (body.is_public ? 1 : 0) : status === 'completed' ? 1 : 0;

  const techList =
    body.tech_stack !== undefined
      ? parseTechList(body.tech_stack)
      : existing
      ? safeJsonParse(existing.tech_stack, [])
      : safeJsonParse(template.suggested_tech, []);

  const bulletsAr =
    body.cv_bullets_ar !== undefined
      ? parseBullets(body.cv_bullets_ar)
      : existing
      ? safeJsonParse(existing.cv_bullets_ar, [])
      : [];

  const bulletsEn =
    body.cv_bullets_en !== undefined
      ? parseBullets(body.cv_bullets_en)
      : existing
      ? safeJsonParse(existing.cv_bullets_en, [])
      : [];

  const verifiedAt =
    status === 'completed'
      ? (existing && existing.verified_at) || new Date().toISOString()
      : existing
      ? existing.verified_at
      : null;

  const payload = {
    custom_title_ar: String(body.custom_title_ar || (existing && existing.custom_title_ar) || template.title_ar).trim(),
    custom_title_en: String(body.custom_title_en || (existing && existing.custom_title_en) || template.title_en).trim(),
    raw_notes: body.raw_notes !== undefined ? String(body.raw_notes) : (existing ? existing.raw_notes : ''),
    case_study_ar: body.case_study_ar !== undefined ? String(body.case_study_ar) : (existing ? existing.case_study_ar : ''),
    case_study_en: body.case_study_en !== undefined ? String(body.case_study_en) : (existing ? existing.case_study_en : ''),
    github_url: body.github_url !== undefined ? normalizeUrl(body.github_url) : (existing ? existing.github_url : ''),
    demo_url: body.demo_url !== undefined ? normalizeUrl(body.demo_url) : (existing ? existing.demo_url : ''),
    cover_image: body.cover_image !== undefined ? normalizeUrl(body.cover_image) : (existing ? existing.cover_image : ''),
  };

  if (existing) {
    db.prepare(
      `UPDATE user_projects SET
        status = ?, custom_title_ar = ?, custom_title_en = ?,
        raw_notes = ?, case_study_ar = ?, case_study_en = ?,
        cv_bullets_ar = ?, cv_bullets_en = ?,
        github_url = ?, demo_url = ?, tech_stack = ?, cover_image = ?,
        is_public = ?, verified_at = ?, updated_at = datetime('now')
       WHERE id = ?`
    ).run(
      status,
      payload.custom_title_ar,
      payload.custom_title_en,
      payload.raw_notes,
      payload.case_study_ar,
      payload.case_study_en,
      JSON.stringify(bulletsAr),
      JSON.stringify(bulletsEn),
      payload.github_url,
      payload.demo_url,
      JSON.stringify(techList),
      payload.cover_image,
      isPublic,
      verifiedAt,
      existing.id
    );
  } else {
    db.prepare(
      `INSERT INTO user_projects (
        user_id, project_template_id, track_id, status,
        custom_title_ar, custom_title_en, raw_notes,
        case_study_ar, case_study_en, cv_bullets_ar, cv_bullets_en,
        github_url, demo_url, tech_stack, cover_image, is_public, verified_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      req.user.id,
      templateId,
      template.track_id,
      status,
      payload.custom_title_ar,
      payload.custom_title_en,
      payload.raw_notes,
      payload.case_study_ar,
      payload.case_study_en,
      JSON.stringify(bulletsAr),
      JSON.stringify(bulletsEn),
      payload.github_url,
      payload.demo_url,
      JSON.stringify(techList),
      payload.cover_image,
      isPublic,
      verifiedAt
    );
  }

  if (status === 'completed') {
    updateUserStreak(req.user.id);
  }

  const saved = formatUserProjectRow(
    db
      .prepare('SELECT * FROM user_projects WHERE user_id = ? AND project_template_id = ?')
      .get(req.user.id, templateId)
  );
  const freshUser = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);

  res.json({
    ok: true,
    user_project: saved,
    stats: getUserStats(freshUser),
  });
});

app.get('/api/my-projects', requireAuth, (req, res) => {
  const rows = db
    .prepare(
      `SELECT up.*,
              t.name_ar AS track_name_ar, t.name_en AS track_name_en, t.color AS track_color,
              p.title_ar AS template_title_ar, p.title_en AS template_title_en, p.level
       FROM user_projects up
       LEFT JOIN tracks t ON t.id = up.track_id
       LEFT JOIN project_templates p ON p.id = up.project_template_id
       WHERE up.user_id = ?
       ORDER BY CASE WHEN up.status = 'completed' THEN 0 ELSE 1 END, up.updated_at DESC`
    )
    .all(req.user.id);

  res.json({ projects: rows.map(formatUserProjectRow) });
});

app.post('/api/projects/custom', requireAuth, (req, res) => {
  const body = req.body || {};
  const titleAr = String(body.custom_title_ar || '').trim();
  if (titleAr.length < 3) {
    return res.status(400).json({ error: 'يرجى كتابة عنوان المشروع' });
  }
  const titleEn = String(body.custom_title_en || titleAr).trim();
  let trackId = Number(body.track_id) || req.user.active_track_id;
  if (trackId) {
    const valid = db.prepare('SELECT id FROM tracks WHERE id = ?').get(trackId);
    if (!valid) trackId = null;
  }

  const techList = parseTechList(body.tech_stack);
  const bulletsAr = parseBullets(body.cv_bullets_ar);
  const bulletsEn = parseBullets(body.cv_bullets_en);
  const status = body.status === 'in_progress' ? 'in_progress' : 'completed';
  const isPublic = body.is_public === false ? 0 : 1;

  const insert = db
    .prepare(
      `INSERT INTO user_projects (
        user_id, project_template_id, track_id, status,
        custom_title_ar, custom_title_en, raw_notes,
        case_study_ar, case_study_en, cv_bullets_ar, cv_bullets_en,
        github_url, demo_url, tech_stack, cover_image, is_public, verified_at
      ) VALUES (?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      req.user.id,
      trackId,
      status,
      titleAr,
      titleEn,
      String(body.raw_notes || ''),
      String(body.case_study_ar || body.raw_notes || ''),
      String(body.case_study_en || body.case_study_ar || body.raw_notes || ''),
      JSON.stringify(bulletsAr),
      JSON.stringify(bulletsEn),
      normalizeUrl(body.github_url),
      normalizeUrl(body.demo_url),
      JSON.stringify(techList),
      normalizeUrl(body.cover_image),
      isPublic,
      status === 'completed' ? new Date().toISOString() : null
    );

  if (status === 'completed') updateUserStreak(req.user.id);

  const created = formatUserProjectRow(
    db.prepare('SELECT * FROM user_projects WHERE id = ?').get(Number(insert.lastInsertRowid))
  );
  res.status(201).json({ ok: true, project: created });
});

app.patch('/api/my-projects/:id/visibility', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const row = db
    .prepare('SELECT id, is_public FROM user_projects WHERE id = ? AND user_id = ?')
    .get(id, req.user.id);
  if (!row) {
    return res.status(404).json({ error: 'المشروع غير موجود' });
  }
  const nextPublic = req.body && req.body.is_public !== undefined ? (req.body.is_public ? 1 : 0) : (row.is_public ? 0 : 1);
  db.prepare("UPDATE user_projects SET is_public = ?, updated_at = datetime('now') WHERE id = ?").run(
    nextPublic,
    id
  );
  res.json({ ok: true, id, is_public: Boolean(nextPublic) });
});

app.delete('/api/my-projects/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const row = db
    .prepare('SELECT id FROM user_projects WHERE id = ? AND user_id = ?')
    .get(id, req.user.id);
  if (!row) {
    return res.status(404).json({ error: 'المشروع غير موجود' });
  }
  db.prepare('DELETE FROM user_projects WHERE id = ?').run(id);
  res.json({ ok: true });
});

app.post('/api/uploads', requireAuth, (req, res) => {
  const { dataUrl } = req.body || {};
  if (!dataUrl || typeof dataUrl !== 'string') {
    return res.status(400).json({ error: 'لم يتم إرسال صورة صالحة' });
  }
  const match = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/i);
  if (!match) {
    return res.status(400).json({ error: 'الصيغ المدعومة فقط: PNG, JPG, WEBP' });
  }
  const ext = match[1].toLowerCase() === 'jpeg' ? 'jpg' : match[1].toLowerCase();
  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length > 5 * 1024 * 1024) {
    return res.status(400).json({ error: 'حجم الصورة يجب ألا يتجاوز 5 ميجابايت' });
  }
  const filename = `${crypto.randomUUID()}.${ext}`;
  fs.writeFileSync(path.join(uploadsDir, filename), buffer);
  res.json({ url: `/uploads/${filename}` });
});

app.post('/api/ai/polish', requireAuth, async (req, res) => {
  const body = req.body || {};
  const result = await polishProject({
    titleAr: body.title_ar,
    titleEn: body.title_en,
    trackNameAr: body.track_name_ar,
    trackNameEn: body.track_name_en,
    rawNotes: body.raw_notes,
    techStack: body.tech_stack,
    completedTasks: body.completed_tasks,
    deliverableType: body.deliverable_type,
  });
  res.json(result);
});

app.post('/api/github/audit', requireAuth, async (req, res) => {
  const body = req.body || {};
  const result = await auditGitHubRepo({
    githubUrl: body.github_url,
    demoUrl: body.demo_url,
    rawNotes: body.raw_notes,
    techStack: body.tech_stack,
  });
  res.json(result);
});

app.get('/api/my-projects/:id/share-card', requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  const project = db
    .prepare(
      `SELECT up.*,
              t.name_ar AS track_name_ar, t.name_en AS track_name_en,
              p.title_ar AS template_title_ar, p.title_en AS template_title_en
       FROM user_projects up
       LEFT JOIN tracks t ON t.id = up.track_id
       LEFT JOIN project_templates p ON p.id = up.project_template_id
       WHERE up.id = ? AND up.user_id = ?`
    )
    .get(id, req.user.id);

  if (!project) {
    return res.status(404).json({ error: 'المشروع غير موجود' });
  }

  const assets = await buildShareAssets({
    user: req.user,
    project,
    portfolioUrl: getPortfolioUrl(req, req.user.username),
  });
  res.json(assets);
});

app.get('/api/me/qr', requireAuth, async (req, res) => {
  const portfolioUrl = getPortfolioUrl(req, req.user.username);
  const svg = await QRCode.toString(portfolioUrl, {
    type: 'svg',
    margin: 1,
    width: 220,
    color: { dark: '#0f172a', light: '#ffffff' },
  });
  res.json({ portfolio_url: portfolioUrl, svg });
});

// Admin endpoints
app.get('/api/admin/stats', requireAdmin, (req, res) => {
  const usersCount = db.prepare('SELECT COUNT(*) AS count FROM users').get().count;
  const tracksCount = db.prepare('SELECT COUNT(*) AS count FROM tracks').get().count;
  const templatesCount = db.prepare('SELECT COUNT(*) AS count FROM project_templates').get().count;
  const tasksCount = db.prepare('SELECT COUNT(*) AS count FROM project_tasks').get().count;
  const completedCount = db
    .prepare("SELECT COUNT(*) AS count FROM user_projects WHERE status = 'completed'")
    .get().count;

  res.json({
    users: usersCount,
    tracks: tracksCount,
    projects: templatesCount,
    tasks: tasksCount,
    completed_submissions: completedCount,
  });
});

app.post('/api/admin/tracks', requireAdmin, (req, res) => {
  const body = req.body || {};
  const nameAr = String(body.name_ar || '').trim();
  const nameEn = String(body.name_en || nameAr).trim();
  if (nameAr.length < 2) {
    return res.status(400).json({ error: 'يرجى كتابة اسم المسار بالعربية' });
  }
  const baseSlug = sanitizeUsername(body.slug || nameEn) || `track-${Date.now()}`;
  const slugCheck = db.prepare('SELECT id FROM tracks WHERE slug = ?').get(baseSlug);
  const finalSlug = slugCheck ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;
  const maxOrder = db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS m FROM tracks').get().m;

  const result = db
    .prepare(
      `INSERT INTO tracks (slug, sort_order, name_ar, name_en, description_ar, description_en, icon, color)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      finalSlug,
      maxOrder + 1,
      nameAr,
      nameEn,
      String(body.description_ar || '').trim(),
      String(body.description_en || '').trim(),
      String(body.icon || 'compass').trim(),
      /^#[0-9a-f]{6}$/i.test(body.color || '') ? body.color : '#8B5CF6'
    );

  const track = db.prepare('SELECT * FROM tracks WHERE id = ?').get(Number(result.lastInsertRowid));
  res.status(201).json({ ok: true, track });
});

app.post('/api/admin/projects', requireAdmin, (req, res) => {
  const body = req.body || {};
  const trackId = Number(body.track_id);
  const track = db.prepare('SELECT id FROM tracks WHERE id = ?').get(trackId);
  if (!track) {
    return res.status(400).json({ error: 'يرجى اختيار مسار صحيح' });
  }
  const titleAr = String(body.title_ar || '').trim();
  if (titleAr.length < 3) {
    return res.status(400).json({ error: 'يرجى كتابة عنوان المشروع' });
  }
  const titleEn = String(body.title_en || titleAr).trim();
  const level = ['beginner', 'intermediate', 'advanced'].includes(body.level) ? body.level : 'beginner';
  const maxOrder = db
    .prepare('SELECT COALESCE(MAX(sort_order), 0) AS m FROM project_templates WHERE track_id = ?')
    .get(trackId).m;

  const suggestedTech = parseTechList(body.suggested_tech);
  const insertProj = db
    .prepare(
      `INSERT INTO project_templates
        (track_id, sort_order, level, title_ar, title_en, summary_ar, summary_en, goal_ar, goal_en, estimated_hours, suggested_tech, deliverable_type)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      trackId,
      maxOrder + 1,
      level,
      titleAr,
      titleEn,
      String(body.summary_ar || '').trim(),
      String(body.summary_en || '').trim(),
      String(body.goal_ar || '').trim(),
      String(body.goal_en || '').trim(),
      Number(body.estimated_hours) || 10,
      JSON.stringify(suggestedTech),
      String(body.deliverable_type || 'GitHub Repo + Live Demo').trim()
    );

  const projectId = Number(insertProj.lastInsertRowid);
  const rawTasks = Array.isArray(body.tasks)
    ? body.tasks
    : String(body.tasks || '')
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

  const insertTask = db.prepare(
    'INSERT INTO project_tasks (project_template_id, sort_order, title_ar, title_en, hint_ar) VALUES (?, ?, ?, ?, ?)'
  );
  rawTasks.forEach((taskTitle, idx) => {
    if (typeof taskTitle === 'string') {
      insertTask.run(projectId, idx + 1, taskTitle, taskTitle, '');
    } else if (taskTitle && taskTitle.title_ar) {
      insertTask.run(projectId, idx + 1, taskTitle.title_ar, taskTitle.title_en || taskTitle.title_ar, taskTitle.hint_ar || '');
    }
  });

  res.status(201).json({ ok: true, id: projectId });
});

app.get('/api/admin/settings', requireAdmin, (req, res) => {
  const envKey = process.env.GEMINI_API_KEY || '';
  const storedKey = getSetting('gemini_api_key');
  const activeKey = envKey || storedKey;
  const masked = activeKey
    ? `${activeKey.slice(0, 6)}••••${activeKey.slice(-4)}`
    : '';
  const sbUrl = (process.env.SUPABASE_URL || getSetting('supabase_url') || '').replace(/\/+$/, '');
  const sbKey = process.env.SUPABASE_ANON_KEY || getSetting('supabase_anon_key') || '';
  const sbMasked = sbKey ? `${sbKey.slice(0, 8)}••••${sbKey.slice(-4)}` : '';
  res.json({
    has_gemini_key: Boolean(activeKey),
    source: envKey ? 'env' : storedKey ? 'db' : 'none',
    masked_key: masked,
    has_supabase: Boolean(sbUrl && sbKey),
    supabase_url: sbUrl,
    supabase_masked_key: sbMasked,
    supabase_source: process.env.SUPABASE_URL ? 'env' : (getSetting('supabase_url') ? 'db' : 'none'),
  });
});

app.put('/api/admin/settings', requireAdmin, (req, res) => {
  const body = req.body || {};
  if (body.clear === true) {
    setSetting('gemini_api_key', '');
  } else if (typeof body.gemini_api_key === 'string' && body.gemini_api_key.trim()) {
    setSetting('gemini_api_key', body.gemini_api_key.trim().slice(0, 300));
  }
  if (body.clear_supabase === true) {
    setSetting('supabase_url', '');
    setSetting('supabase_anon_key', '');
  } else {
    if (typeof body.supabase_url === 'string') {
      const cleanUrl = body.supabase_url.trim().replace(/\/+$/, '').slice(0, 300);
      setSetting('supabase_url', cleanUrl);
    }
    if (typeof body.supabase_anon_key === 'string' && body.supabase_anon_key.trim()) {
      setSetting('supabase_anon_key', body.supabase_anon_key.trim().slice(0, 500));
    }
  }
  const activeKey = process.env.GEMINI_API_KEY || getSetting('gemini_api_key');
  const sbUrl = (process.env.SUPABASE_URL || getSetting('supabase_url') || '').replace(/\/+$/, '');
  const sbKey = process.env.SUPABASE_ANON_KEY || getSetting('supabase_anon_key') || '';
  res.json({
    ok: true,
    has_gemini_key: Boolean(activeKey),
    masked_key: activeKey ? `${activeKey.slice(0, 6)}••••${activeKey.slice(-4)}` : '',
    has_supabase: Boolean(sbUrl && sbKey),
    supabase_url: sbUrl,
    supabase_masked_key: sbKey ? `${sbKey.slice(0, 8)}••••${sbKey.slice(-4)}` : '',
  });
});

app.post('/api/admin/supabase/test', requireAdmin, async (req, res) => {
  const body = req.body || {};
  const sbUrl = String(body.supabase_url || process.env.SUPABASE_URL || getSetting('supabase_url') || '').trim().replace(/\/+$/, '');
  const sbKey = String(body.supabase_anon_key || process.env.SUPABASE_ANON_KEY || getSetting('supabase_anon_key') || '').trim();
  if (!sbUrl || !sbKey) {
    return res.status(400).json({ ok: false, tables_ready: false, message_ar: 'أدخل Project URL ومفتاح Anon Key أولاً.' });
  }
  if (!/^https:\/\/[a-z0-9.-]+/i.test(sbUrl)) {
    return res.status(400).json({ ok: false, tables_ready: false, message_ar: 'يجب أن يبدأ الرابط بـ https://' });
  }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 7000);
  try {
    const resp = await fetch(`${sbUrl}/rest/v1/profiles?select=username&limit=1`, {
      headers: { apikey: sbKey, Authorization: `Bearer ${sbKey}` },
      signal: ctrl.signal,
    });
    if (resp.ok) {
      return res.json({ ok: true, tables_ready: true, message_ar: 'تم الاتصال بـ Supabase بنجاح وجداول مسارك جاهزة ✓' });
    }
    if (resp.status === 404) {
      return res.json({ ok: true, tables_ready: false, message_ar: 'الاتصال نجح، لكن الجداول غير موجودة بعد — الصق ملف SUPABASE-SETUP.sql في SQL Editor.' });
    }
    if (resp.status === 401 || resp.status === 403) {
      return res.status(400).json({ ok: false, tables_ready: false, message_ar: 'تم رفض المفتاح — تأكد من نسخ مفتاح anon public الصحيح.' });
    }
    return res.json({ ok: false, tables_ready: false, message_ar: `استجابة غير متوقعة من Supabase (HTTP ${resp.status})` });
  } catch (err) {
    return res.status(502).json({ ok: false, tables_ready: false, message_ar: `تعذر الوصول إلى Supabase: ${err.message}` });
  } finally {
    clearTimeout(timer);
  }
});

// Public ATS CV Page (/@username/cv)
app.get('/@:username/cv', (req, res) => {
  try {
    const username = sanitizeUsername(req.params.username);
    const user = db
      .prepare(
        `SELECT id, name, name_en, username, email, headline_ar, headline_en,
                bio_ar, bio_en, github_url, linkedin_url, website_url, active_track_id
         FROM users WHERE username = ?`
      )
      .get(username);

    if (!user) {
      return res.status(404).type('html').send(renderNotFoundPage(req.params.username));
    }

    const activeTrack = user.active_track_id
      ? db.prepare('SELECT * FROM tracks WHERE id = ?').get(user.active_track_id)
      : null;

    const projects = db
      .prepare(
        `SELECT up.*,
                t.name_ar AS track_name_ar, t.name_en AS track_name_en,
                p.title_ar AS template_title_ar, p.title_en AS template_title_en
         FROM user_projects up
         LEFT JOIN tracks t ON t.id = up.track_id
         LEFT JOIN project_templates p ON p.id = up.project_template_id
         WHERE up.user_id = ? AND up.is_public = 1 AND up.status = 'completed'
         ORDER BY COALESCE(up.verified_at, up.updated_at) DESC`
      )
      .all(user.id);

    const html = renderCvPage({
      user,
      activeTrack,
      projects,
      portfolioUrl: getPortfolioUrl(req, user.username),
    });

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(html);
  } catch (err) {
    console.error('CV render error:', err);
    res.status(500).type('html').send('<h1>حدث خطأ أثناء عرض السيرة الذاتية</h1>');
  }
});

// Public Portfolio Page (/@username)
app.get('/@:username', async (req, res) => {
  try {
    const username = sanitizeUsername(req.params.username);
    const user = db
      .prepare(
        `SELECT id, name, name_en, username, headline_ar, headline_en,
                bio_ar, bio_en, github_url, linkedin_url, website_url,
                active_track_id, streak_count, theme_preference
         FROM users WHERE username = ?`
      )
      .get(username);

    if (!user) {
      return res.status(404).type('html').send(renderNotFoundPage(req.params.username));
    }

    const activeTrack = user.active_track_id
      ? db.prepare('SELECT * FROM tracks WHERE id = ?').get(user.active_track_id)
      : null;

    const projects = db
      .prepare(
        `SELECT up.*,
                t.name_ar AS track_name_ar, t.name_en AS track_name_en, t.color AS track_color,
                p.title_ar AS template_title_ar, p.title_en AS template_title_en
         FROM user_projects up
         LEFT JOIN tracks t ON t.id = up.track_id
         LEFT JOIN project_templates p ON p.id = up.project_template_id
         WHERE up.user_id = ? AND up.is_public = 1 AND up.status = 'completed'
         ORDER BY COALESCE(up.verified_at, up.updated_at) DESC`
      )
      .all(user.id);

    const html = await renderPortfolioPage({
      user,
      activeTrack,
      projects,
      stats: { completedCount: projects.length },
      portfolioUrl: getPortfolioUrl(req, user.username),
    });

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(html);
  } catch (err) {
    console.error('Portfolio render error:', err);
    res.status(500).type('html').send('<h1>حدث خطأ أثناء عرض معرض الأعمال</h1>');
  }
});

// SPA Fallback
app.get('*', (req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'الرابط غير موجود' });
  }
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Masarak v1.0 is running at http://localhost:${PORT}`);
  console.log(`Demo public portfolio: http://localhost:${PORT}/@mazen`);
});
