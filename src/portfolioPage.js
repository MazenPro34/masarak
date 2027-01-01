'use strict';

const QRCode = require('qrcode');
const { safeJsonParse } = require('./db');

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeUrl(url) {
  if (!url) return '';
  const trimmed = String(url).trim();
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('/')) {
    return trimmed;
  }
  return '';
}

const ICONS = {
  check: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
  external: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6"/><path d="M10 14L21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>',
  printer: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>',
  copy: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
  sun: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2"/></svg>',
  moon: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
};

function renderNotFoundPage(username) {
  return `<!DOCTYPE html>
<html lang="ar" dir="rtl" data-theme="light">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>المعرض غير موجود — مسارك</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;600;700&display=swap" rel="stylesheet" />
  <style>
    body {
      margin: 0; min-height: 100vh; display: grid; place-items: center;
      background: #F7F7F5; color: #111315; font-family: 'IBM Plex Sans Arabic', system-ui, sans-serif;
      text-align: center; padding: 24px;
    }
    .card {
      max-width: 420px; padding: 36px 28px; border-radius: 16px;
      background: #FFFFFF; border: 1px solid #E4E4E7;
    }
    h1 { margin: 0 0 8px; font-size: 20px; font-weight: 700; }
    p { margin: 0 0 22px; color: #525866; font-size: 14px; line-height: 1.7; }
    a {
      display: inline-block; padding: 10px 20px; border-radius: 10px;
      background: #111315; color: #FFFFFF; text-decoration: none; font-weight: 600; font-size: 13.5px;
    }
  </style>
</head>
<body>
  <div class="card">
    <h1>المعرض «@${escapeHtml(username)}» غير موجود</h1>
    <p>تأكد من رابط معرض الأعمال أو ابدأ ببناء معرض أعمالك عبر منصة مسارك.</p>
    <a href="/">العودة إلى مسارك</a>
  </div>
</body>
</html>`;
}

async function renderPortfolioPage({ user, activeTrack, projects, stats, portfolioUrl }) {
  const qrSvg = await QRCode.toString(portfolioUrl, {
    type: 'svg',
    margin: 1,
    width: 160,
    color: {
      dark: '#4D2C87',
      light: '#FFFFFF',
    },
  });

  const allSkills = [];
  const skillSet = new Set();
  for (const p of projects) {
    const stack = safeJsonParse(p.tech_stack, []);
    for (const s of stack) {
      const clean = String(s).trim();
      const key = clean.toLowerCase();
      if (clean && !skillSet.has(key)) {
        skillSet.add(key);
        allSkills.push(clean);
      }
    }
  }

  const displayNameAr = user.name || user.username;
  const displayNameEn = user.name_en || user.name || user.username;
  const headlineAr = user.headline_ar || 'خريج تقنية معلومات';
  const headlineEn = user.headline_en || 'IT Graduate';
  const bioAr = user.bio_ar || 'أبني مشاريع تقنية عملية وموثّقة لإثبات مهاراتي الهندسية.';
  const bioEn = user.bio_en || 'Building practical, documented technical projects.';
  const initialTheme = user.theme_preference === 'dark' ? 'dark' : 'light';
  const initials = (user.name || user.username || 'M').trim().slice(0, 1).toUpperCase();

  const payloadForClient = {
    nameAr: displayNameAr,
    nameEn: displayNameEn,
    trackAr: activeTrack ? activeTrack.name_ar : 'تقنية المعلومات',
    trackEn: activeTrack ? activeTrack.name_en : 'Information Technology',
  };

  const projectCardsHtml = projects.length
    ? projects
        .map((p) => {
          const stack = safeJsonParse(p.tech_stack, []);
          const bulletsAr = safeJsonParse(p.cv_bullets_ar, []);
          const bulletsEn = safeJsonParse(p.cv_bullets_en, []);
          const titleAr = p.custom_title_ar || p.template_title_ar || 'مشروع عملي';
          const titleEn = p.custom_title_en || p.template_title_en || titleAr;
          const trackAr = p.track_name_ar || 'تقنية المعلومات';
          const trackEn = p.track_name_en || 'IT';
          const caseAr = p.case_study_ar || p.raw_notes || 'مشروع عملي موثّق ضمن منصة مسارك.';
          const caseEn = p.case_study_en || p.case_study_ar || p.raw_notes || 'A documented practical project built on Masarak.';
          const github = safeUrl(p.github_url);
          const demo = safeUrl(p.demo_url);
          const cover = safeUrl(p.cover_image);

          return `
          <article class="project-card">
            ${
              cover
                ? `<div class="project-cover"><img src="${escapeHtml(cover)}" alt="${escapeHtml(titleAr)}" loading="lazy" /></div>`
                : ''
            }
            <div class="project-body">
              <div class="project-meta">
                <span class="meta-track">
                  <span data-lang="ar">${escapeHtml(trackAr)}</span>
                  <span data-lang="en">${escapeHtml(trackEn)}</span>
                </span>
                <span class="verified-tag">
                  ${ICONS.check}
                  <span data-lang="ar">مشروع مُنجز</span>
                  <span data-lang="en">Verified</span>
                </span>
              </div>

              <h3 class="project-title">
                <span data-lang="ar">${escapeHtml(titleAr)}</span>
                <span data-lang="en">${escapeHtml(titleEn)}</span>
              </h3>

              <div class="project-case" data-lang="ar">${escapeHtml(caseAr).replace(/\n+/g, '</p><p>')}</div>
              <div class="project-case" data-lang="en">${escapeHtml(caseEn).replace(/\n+/g, '</p><p>')}</div>

              ${
                stack.length
                  ? `<div class="chip-row">${stack.map((t) => `<span class="chip">${escapeHtml(t)}</span>`).join('')}</div>`
                  : ''
              }

              ${
                bulletsAr.length || bulletsEn.length
                  ? `<details class="cv-details">
                      <summary>
                        <span data-lang="ar">نقاط السيرة الذاتية (${bulletsAr.length || bulletsEn.length})</span>
                        <span data-lang="en">CV Highlights (${bulletsEn.length || bulletsAr.length})</span>
                      </summary>
                      <ul data-lang="ar">${(bulletsAr.length ? bulletsAr : bulletsEn).map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>
                      <ul data-lang="en">${(bulletsEn.length ? bulletsEn : bulletsAr).map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>
                    </details>`
                  : ''
              }

              ${
                github || demo
                  ? `<div class="project-actions">
                      ${github ? `<a href="${escapeHtml(github)}" target="_blank" rel="noopener" class="btn-outline"><span>GitHub</span>${ICONS.external}</a>` : ''}
                      ${
                        demo
                          ? `<a href="${escapeHtml(demo)}" target="_blank" rel="noopener" class="btn-solid">
                              <span data-lang="ar">معاينة / تقرير</span>
                              <span data-lang="en">Live Demo / Report</span>
                              ${ICONS.external}
                            </a>`
                          : ''
                      }
                    </div>`
                  : ''
              }
            </div>
          </article>`;
        })
        .join('')
    : `
      <div class="empty-card">
        <h3>
          <span data-lang="ar">لا توجد مشاريع منشورة بعد</span>
          <span data-lang="en">No published projects yet</span>
        </h3>
        <p>
          <span data-lang="ar">يعمل صاحب هذا المعرض حالياً على استكمال مشاريعه العملية داخل مسارك.</span>
          <span data-lang="en">The owner of this portfolio is currently completing projects on Masarak.</span>
        </p>
      </div>`;

  const socialLinks = [
    safeUrl(user.github_url) ? `<a href="${escapeHtml(safeUrl(user.github_url))}" target="_blank" rel="noopener" class="social-link"><span>GitHub</span>${ICONS.external}</a>` : '',
    safeUrl(user.linkedin_url) ? `<a href="${escapeHtml(safeUrl(user.linkedin_url))}" target="_blank" rel="noopener" class="social-link"><span>LinkedIn</span>${ICONS.external}</a>` : '',
    safeUrl(user.website_url) && !user.website_url.includes(`/@${user.username}`)
      ? `<a href="${escapeHtml(safeUrl(user.website_url))}" target="_blank" rel="noopener" class="social-link"><span>Website</span>${ICONS.external}</a>`
      : '',
  ]
    .filter(Boolean)
    .join('');

  return `<!DOCTYPE html>
<html lang="ar" dir="rtl" data-theme="${initialTheme}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(displayNameAr)} — معرض الأعمال | مسارك</title>
  <meta name="description" content="${escapeHtml(headlineAr)}" />
  <link rel="icon" type="image/svg+xml" href="/icons/icon.svg" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <style>
    :root {
      --bg: #F8F8FB;
      --surface: #FFFFFF;
      --surface-subtle: #F4F1FA;
      --lavender: #EFEAF7;
      --border: #EAE6F3;
      --border-strong: #DAD3E8;
      --ink: #231936;
      --ink-secondary: #6E6880;
      --ink-muted: #938DA3;
      --cta-bg: #4D2C87;
      --cta-ink: #FFFFFF;
      --accent: #4D2C87;
      --gold: #F5B818;
      --success: #15803D;
      --success-soft: #ECFDF3;
      --success-border: #C4F0D3;
    }
    [data-theme="dark"] {
      --bg: #110F18;
      --surface: #1A1724;
      --surface-subtle: #211C30;
      --lavender: #272138;
      --border: #2B253B;
      --border-strong: #3C3452;
      --ink: #F5F3FA;
      --ink-secondary: #AEA7C2;
      --ink-muted: #7F7896;
      --cta-bg: #6E46B8;
      --cta-ink: #FFFFFF;
      --accent: #C9B5F2;
      --gold: #F5B818;
      --success: #4ADE80;
      --success-soft: rgba(74, 222, 128, 0.12);
      --success-border: rgba(74, 222, 128, 0.3);
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      background: var(--bg);
      color: var(--ink);
      font-family: 'Cairo', 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
      font-size: 14px;
      line-height: 1.7;
      -webkit-font-smoothing: antialiased;
    }
    html[lang="en"] body {
      font-family: 'Plus Jakarta Sans', 'Cairo', system-ui, -apple-system, sans-serif;
    }
    html[lang="ar"] [data-lang="en"] { display: none !important; }
    html[lang="en"] [data-lang="ar"] { display: none !important; }

    .icon-sm { width: 14px; height: 14px; flex-shrink: 0; display: inline-block; vertical-align: middle; }

    .wrap { max-width: 960px; margin: 0 auto; padding: 24px 20px 64px; }

    .topbar {
      display: flex; align-items: center; justify-content: space-between; gap: 12px;
      padding-bottom: 18px; margin-bottom: 28px; border-bottom: 1px solid var(--border);
      flex-wrap: wrap;
    }
    .brand {
      display: inline-flex; align-items: center; gap: 9px;
      text-decoration: none; color: var(--ink); font-weight: 700; font-size: 15px;
    }
    .brand img { width: 26px; height: 26px; border-radius: 7px; }
    .controls { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .ctrl-btn {
      height: 34px; padding: 0 12px; border-radius: 8px;
      border: 1px solid var(--border); background: var(--surface); color: var(--ink);
      font-size: 12.5px; font-weight: 600; cursor: pointer; font-family: inherit;
      display: inline-flex; align-items: center; gap: 6px;
    }
    .ctrl-btn:hover { background: var(--surface-subtle); }
    .ctrl-btn-primary { background: var(--cta-bg); color: var(--cta-ink); border-color: var(--cta-bg); }
    .ctrl-btn-primary:hover { opacity: 0.92; background: var(--cta-bg); }

    .profile-grid {
      display: grid; grid-template-columns: 1fr 220px; gap: 18px; margin-bottom: 28px;
    }
    .card {
      background: var(--surface); border: 1px solid var(--border);
      border-radius: 16px; padding: 24px;
    }
    .profile-top { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
    .avatar {
      width: 60px; height: 60px; border-radius: 18px;
      background: var(--lavender); border: 2px solid var(--border-strong);
      color: var(--accent); display: grid; place-items: center; font-size: 22px; font-weight: 800;
      flex-shrink: 0;
    }
    .name { margin: 0; font-size: 26px; font-weight: 700; line-height: 1.25; letter-spacing: -0.02em; }
    .handle { font-size: 13px; color: var(--ink-muted); direction: ltr; display: inline-block; }
    .headline { margin: 12px 0 0; font-size: 15px; font-weight: 600; color: var(--accent); }
    .bio { margin: 8px 0 0; font-size: 14px; color: var(--ink-secondary); max-width: 600px; }
    .social-row { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 18px; }
    .social-link {
      height: 34px; padding: 0 12px; border-radius: 8px; text-decoration: none;
      color: var(--ink); background: var(--surface-subtle); border: 1px solid var(--border);
      font-size: 12.5px; font-weight: 600; display: inline-flex; align-items: center; gap: 6px;
    }
    .social-link:hover { border-color: var(--border-strong); }

    .summary-strip {
      margin-top: 18px; padding-top: 16px; border-top: 1px solid var(--border);
      display: flex; align-items: center; gap: 18px; flex-wrap: wrap; font-size: 13px; color: var(--ink-secondary);
    }
    .summary-strip strong { color: var(--ink); }

    .qr-card {
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      text-align: center; gap: 10px;
    }
    .qr-box {
      background: #FFFFFF; padding: 8px; border-radius: 10px; border: 1px solid #E4E4E7;
      display: inline-flex;
    }
    .qr-box svg { width: 132px; height: 132px; display: block; }
    .qr-label { font-size: 12px; color: var(--ink-muted); margin: 0; }

    .skills-bar {
      margin-bottom: 28px; padding: 18px 22px; border-radius: 16px;
      background: var(--surface); border: 1px solid var(--border);
      display: flex; align-items: center; gap: 12px; flex-wrap: wrap;
    }
    .skills-title { font-size: 12.5px; font-weight: 700; color: var(--ink-muted); margin-inline-end: 4px; }
    .chip-row { display: flex; flex-wrap: wrap; gap: 6px; }
    .chip {
      font-size: 12px; font-weight: 500; padding: 3px 10px; border-radius: 999px;
      background: var(--surface-subtle); border: 1px solid var(--border); color: var(--ink-secondary);
    }

    .section-head {
      display: flex; align-items: center; justify-content: space-between; margin: 0 0 14px;
    }
    .section-head h2 { margin: 0; font-size: 17px; font-weight: 700; }

    .projects-grid { display: grid; grid-template-columns: 1fr; gap: 18px; }
    .project-card {
      background: var(--surface); border: 1px solid var(--border); border-radius: 16px;
      overflow: hidden; display: grid; grid-template-columns: 300px 1fr;
    }
    .project-card:not(:has(.project-cover)) { grid-template-columns: 1fr; }
    .project-cover { background: var(--surface-subtle); border-inline-end: 1px solid var(--border); }
    .project-cover img { width: 100%; height: 100%; object-fit: cover; display: block; min-height: 200px; }
    .project-body { padding: 22px; display: flex; flex-direction: column; gap: 12px; }
    .project-meta { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
    .meta-track { font-size: 12px; font-weight: 600; color: var(--ink-muted); }
    .verified-tag {
      display: inline-flex; align-items: center; gap: 4px;
      font-size: 11.5px; font-weight: 600; padding: 2px 9px; border-radius: 999px;
      color: var(--success); background: var(--success-soft); border: 1px solid var(--success-border);
    }
    .project-title { margin: 0; font-size: 18px; font-weight: 700; line-height: 1.35; }
    .project-case { font-size: 13.5px; color: var(--ink-secondary); }
    .project-case p { margin: 0 0 8px; }
    .project-case p:last-child { margin-bottom: 0; }

    .cv-details {
      background: var(--surface-subtle); border: 1px solid var(--border);
      border-radius: 10px; padding: 10px 14px; font-size: 13px;
    }
    .cv-details summary { cursor: pointer; font-weight: 600; color: var(--ink); }
    .cv-details ul { margin: 8px 0 2px; padding-inline-start: 18px; color: var(--ink-secondary); }
    .cv-details li { margin-bottom: 5px; }

    .project-actions { display: flex; gap: 8px; margin-top: auto; padding-top: 6px; flex-wrap: wrap; }
    .btn-outline, .btn-solid {
      height: 34px; padding: 0 13px; border-radius: 8px; text-decoration: none;
      font-size: 12.5px; font-weight: 600; display: inline-flex; align-items: center; gap: 6px;
    }
    .btn-outline { border: 1px solid var(--border-strong); color: var(--ink); background: var(--surface); }
    .btn-solid { background: var(--cta-bg); color: var(--cta-ink); }

    .empty-card {
      text-align: center; padding: 48px 20px; border-radius: 16px;
      background: var(--surface); border: 1px dashed var(--border-strong); color: var(--ink-secondary);
    }
    .empty-card h3 { color: var(--ink); margin: 0 0 6px; font-size: 16px; }
    .empty-card p { margin: 0; font-size: 13.5px; }

    .footer {
      margin-top: 40px; padding-top: 20px; border-top: 1px solid var(--border);
      display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
      font-size: 12.5px; color: var(--ink-muted);
    }
    .footer a { color: var(--ink); font-weight: 600; text-decoration: none; }

    @media (max-width: 780px) {
      .profile-grid { grid-template-columns: 1fr; }
      .project-card { grid-template-columns: 1fr; }
      .project-cover { border-inline-end: none; border-bottom: 1px solid var(--border); }
    }
    @media print {
      body { background: #FFFFFF !important; color: #111315 !important; }
      .controls, .footer { display: none !important; }
      .card, .project-card, .skills-bar { box-shadow: none !important; background: #FFFFFF !important; break-inside: avoid; }
    }
  </style>
</head>
<body>
  <div class="wrap">
    <header class="topbar">
      <a href="/" class="brand">
        <img src="/icons/icon.svg" alt="مسارك" />
        <span data-lang="ar">مسارك</span>
        <span data-lang="en">Masarak</span>
      </a>
      <div class="controls">
        <a href="/@${escapeHtml(user.username)}/cv" class="ctrl-btn">
          <span data-lang="ar">السيرة الذاتية CV</span>
          <span data-lang="en">ATS Resume</span>
        </a>
        <button class="ctrl-btn" id="langToggle" type="button">EN / عربي</button>
        <button class="ctrl-btn" id="themeToggle" type="button" aria-label="تبديل المظهر"></button>
        <button class="ctrl-btn" id="copyBtn" type="button">
          ${ICONS.copy}
          <span data-lang="ar">نسخ الرابط</span>
          <span data-lang="en">Copy</span>
        </button>
        <button class="ctrl-btn ctrl-btn-primary" id="printBtn" type="button">
          ${ICONS.printer}
          <span data-lang="ar">حفظ PDF</span>
          <span data-lang="en">Save PDF</span>
        </button>
      </div>
    </header>

    <section class="profile-grid">
      <div class="card">
        <div class="profile-top">
          <div class="avatar">${escapeHtml(initials)}</div>
          <div>
            <h1 class="name">
              <span data-lang="ar">${escapeHtml(displayNameAr)}</span>
              <span data-lang="en">${escapeHtml(displayNameEn)}</span>
            </h1>
            <span class="handle">@${escapeHtml(user.username)}</span>
          </div>
        </div>
        <p class="headline">
          <span data-lang="ar">${escapeHtml(headlineAr)}</span>
          <span data-lang="en">${escapeHtml(headlineEn)}</span>
        </p>
        <p class="bio">
          <span data-lang="ar">${escapeHtml(bioAr)}</span>
          <span data-lang="en">${escapeHtml(bioEn)}</span>
        </p>
        ${socialLinks ? `<div class="social-row">${socialLinks}</div>` : ''}
        <div class="summary-strip">
          <span><strong>${stats.completedCount}</strong> <span data-lang="ar">مشاريع مُنجزة</span><span data-lang="en">verified projects</span></span>
          <span>·</span>
          <span>
            <span data-lang="ar">المسار: <strong>${escapeHtml(payloadForClient.trackAr)}</strong></span>
            <span data-lang="en">Track: <strong>${escapeHtml(payloadForClient.trackEn)}</strong></span>
          </span>
        </div>
      </div>

      <div class="card qr-card">
        <div class="qr-box">${qrSvg}</div>
        <p class="qr-label">
          <span data-lang="ar">امسح الرمز لفتح المعرض</span>
          <span data-lang="en">Scan to open portfolio</span>
        </p>
      </div>
    </section>

    ${
      allSkills.length
        ? `<div class="skills-bar">
            <span class="skills-title">
              <span data-lang="ar">التقنيات:</span>
              <span data-lang="en">Stack:</span>
            </span>
            <div class="chip-row">${allSkills.map((s) => `<span class="chip">${escapeHtml(s)}</span>`).join('')}</div>
          </div>`
        : ''
    }

    <div class="section-head">
      <h2>
        <span data-lang="ar">المشاريع (${projects.length})</span>
        <span data-lang="en">Projects (${projects.length})</span>
      </h2>
    </div>

    <section class="projects-grid">
      ${projectCardsHtml}
    </section>

    <footer class="footer">
      <span>
        <span data-lang="ar">تم بناء هذا المعرض عبر منصة مسارك</span>
        <span data-lang="en">Built with Masarak</span>
      </span>
      <a href="/">
        <span data-lang="ar">ابنِ معرض أعمالك</span>
        <span data-lang="en">Build your portfolio</span>
      </a>
    </footer>
  </div>

  <script>
    (function () {
      const html = document.documentElement;
      const meta = ${JSON.stringify(payloadForClient)};
      const langToggle = document.getElementById('langToggle');
      const themeToggle = document.getElementById('themeToggle');
      const copyBtn = document.getElementById('copyBtn');
      const printBtn = document.getElementById('printBtn');
      const sunSvg = ${JSON.stringify(ICONS.sun)};
      const moonSvg = ${JSON.stringify(ICONS.moon)};

      function syncThemeIcon() {
        themeToggle.innerHTML = html.getAttribute('data-theme') === 'dark' ? sunSvg : moonSvg;
      }

      function applyLang(lang) {
        html.setAttribute('lang', lang);
        html.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
        document.title = lang === 'ar'
          ? meta.nameAr + ' — معرض الأعمال | مسارك'
          : meta.nameEn + ' — Portfolio | Masarak';
        try { localStorage.setItem('masarak_portfolio_lang', lang); } catch (e) {}
      }

      syncThemeIcon();
      const savedLang = (function () { try { return localStorage.getItem('masarak_portfolio_lang'); } catch (e) { return null; } })();
      if (savedLang === 'en' || savedLang === 'ar') applyLang(savedLang);

      langToggle.addEventListener('click', function () {
        applyLang(html.getAttribute('lang') === 'ar' ? 'en' : 'ar');
      });

      themeToggle.addEventListener('click', function () {
        const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        html.setAttribute('data-theme', next);
        syncThemeIcon();
      });

      copyBtn.addEventListener('click', async function () {
        try {
          await navigator.clipboard.writeText(window.location.href);
          const orig = copyBtn.innerHTML;
          copyBtn.textContent = html.getAttribute('lang') === 'ar' ? 'تم النسخ' : 'Copied';
          setTimeout(() => { copyBtn.innerHTML = orig; }, 1600);
        } catch (e) {
          prompt(html.getAttribute('lang') === 'ar' ? 'انسخ الرابط:' : 'Copy URL:', window.location.href);
        }
      });

      printBtn.addEventListener('click', function () {
        document.querySelectorAll('.cv-details').forEach((d) => d.setAttribute('open', 'open'));
        window.print();
      });
    })();
  </script>
</body>
</html>`;
}

module.exports = {
  renderPortfolioPage,
  renderNotFoundPage,
};
