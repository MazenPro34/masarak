'use strict';

const { safeJsonParse } = require('./db');

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeUrl(url) {
  const s = String(url || '').trim();
  if (s.startsWith('http://') || s.startsWith('https://')) return s;
  return '';
}

function renderCvPage({ user, activeTrack, projects, portfolioUrl }) {
  const skills = [];
  const seen = new Set();
  for (const p of projects) {
    for (const raw of safeJsonParse(p.tech_stack, [])) {
      const clean = String(raw || '').trim();
      const key = clean.toLowerCase();
      if (clean && !seen.has(key)) {
        seen.add(key);
        skills.push(clean);
      }
    }
  }

  const nameAr = user.name || user.username;
  const nameEn = user.name_en || user.name || user.username;
  const headlineAr = user.headline_ar || 'خريج تقنية معلومات';
  const headlineEn = user.headline_en || 'IT Graduate';
  const bioAr = user.bio_ar || 'خريج تقنية معلومات مهتم ببناء مشاريع عملية موثقة.';
  const bioEn = user.bio_en || 'Information Technology graduate focused on shipping practical, documented projects.';
  const trackAr = activeTrack ? activeTrack.name_ar : 'تقنية المعلومات';
  const trackEn = activeTrack ? activeTrack.name_en : 'Information Technology';

  const contactItems = [
    user.email ? `<span class="ltr">${esc(user.email)}</span>` : '',
    `<a href="${esc(portfolioUrl)}" class="ltr">${esc(portfolioUrl.replace(/^https?:\/\//, ''))}</a>`,
    safeUrl(user.github_url) ? `<a href="${esc(safeUrl(user.github_url))}" target="_blank" rel="noopener" class="ltr">${esc(safeUrl(user.github_url).replace(/^https?:\/\//, ''))}</a>` : '',
    safeUrl(user.linkedin_url) ? `<a href="${esc(safeUrl(user.linkedin_url))}" target="_blank" rel="noopener" class="ltr">${esc(safeUrl(user.linkedin_url).replace(/^https?:\/\//, ''))}</a>` : '',
  ].filter(Boolean);

  const projectsHtml = projects.length
    ? projects
        .map((p) => {
          const titleAr = p.custom_title_ar || p.template_title_ar || 'مشروع عملي';
          const titleEn = p.custom_title_en || p.template_title_en || titleAr;
          const tAr = p.track_name_ar || 'تقنية المعلومات';
          const tEn = p.track_name_en || 'IT';
          const stack = safeJsonParse(p.tech_stack, []);
          const bAr = safeJsonParse(p.cv_bullets_ar, []);
          const bEn = safeJsonParse(p.cv_bullets_en, []);
          const fallAr = p.case_study_ar ? [p.case_study_ar.split('\n')[0]] : [];
          const fallEn = p.case_study_en ? [p.case_study_en.split('\n')[0]] : fallAr;
          const bulletsAr = bAr.length ? bAr : fallAr;
          const bulletsEn = bEn.length ? bEn : fallEn;
          const gh = safeUrl(p.github_url);
          const dm = safeUrl(p.demo_url);

          return `<div class="cv-item">
            <div class="cv-item-head">
              <div>
                <strong>
                  <span data-lang="ar">${esc(titleAr)}</span>
                  <span data-lang="en">${esc(titleEn)}</span>
                </strong>
                <span class="cv-track">
                  <span data-lang="ar">${esc(tAr)}</span>
                  <span data-lang="en">${esc(tEn)}</span>
                </span>
              </div>
              <div class="cv-links">
                ${gh ? `<a href="${esc(gh)}" target="_blank" rel="noopener" class="ltr">GitHub</a>` : ''}
                ${dm ? `<a href="${esc(dm)}" target="_blank" rel="noopener" class="ltr">Demo</a>` : ''}
              </div>
            </div>
            ${stack.length ? `<div class="cv-stack ltr">${esc(stack.join(' · '))}</div>` : ''}
            <ul>
              ${bulletsAr.map((b) => `<li data-lang="ar">${esc(b)}</li>`).join('')}
              ${bulletsEn.map((b) => `<li data-lang="en">${esc(b)}</li>`).join('')}
            </ul>
          </div>`;
        })
        .join('')
    : `<p class="muted"><span data-lang="ar">لم تُضف مشاريع مكتملة منشورة بعد.</span><span data-lang="en">No published completed projects yet.</span></p>`;

  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(nameAr)} — ATS CV | مسارك</title>
  <link rel="icon" type="image/svg+xml" href="/icons/icon.svg" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&family=Plus+Jakarta+Sans:wght@400;600;700&display=swap" rel="stylesheet" />
  <style>
    @page { margin: 14mm; size: A4; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: #F4F1FA;
      color: #18181B;
      font-family: 'Cairo', 'Plus Jakarta Sans', system-ui, sans-serif;
      font-size: 13.5px;
      line-height: 1.65;
    }
    html[lang="en"] body { font-family: 'Plus Jakarta Sans', 'Cairo', system-ui, sans-serif; }
    html[lang="ar"] [data-lang="en"] { display: none !important; }
    html[lang="en"] [data-lang="ar"] { display: none !important; }
    .ltr { direction: ltr; unicode-bidi: isolate; }

    .toolbar {
      max-width: 820px; margin: 18px auto 0; padding: 0 16px;
      display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;
    }
    .tb-group { display: flex; gap: 8px; }
    .btn {
      height: 36px; padding: 0 14px; border-radius: 10px; border: 1px solid #DDD6EB;
      background: #FFFFFF; color: #231936; font-family: inherit; font-size: 13px; font-weight: 700;
      cursor: pointer; text-decoration: none; display: inline-flex; align-items: center;
    }
    .btn-primary { background: #4D2C87; border-color: #4D2C87; color: #FFFFFF; }

    .sheet {
      max-width: 820px; margin: 14px auto 40px; padding: 40px 44px;
      background: #FFFFFF; border: 1px solid #EAE6F3; border-radius: 16px;
      box-shadow: 0 8px 28px rgba(77, 44, 135, 0.08);
    }
    .cv-header { border-bottom: 2px solid #4D2C87; padding-bottom: 14px; margin-bottom: 20px; }
    .cv-name { margin: 0; font-size: 26px; font-weight: 800; color: #231936; line-height: 1.2; }
    .cv-headline { margin: 4px 0 8px; font-size: 14.5px; font-weight: 700; color: #4D2C87; }
    .cv-contact { display: flex; flex-wrap: wrap; gap: 6px 16px; font-size: 12.5px; color: #52525B; }
    .cv-contact a { color: #4D2C87; text-decoration: none; }

    .cv-section { margin-bottom: 20px; }
    .cv-section h2 {
      margin: 0 0 8px; font-size: 13.5px; font-weight: 800; text-transform: uppercase;
      letter-spacing: 0.04em; color: #4D2C87; border-bottom: 1px solid #EAE6F3; padding-bottom: 4px;
    }
    .cv-summary { margin: 0; color: #27272A; font-size: 13.5px; }
    .cv-skills { margin: 0; color: #27272A; font-size: 13px; font-weight: 600; }

    .cv-item { margin-bottom: 14px; break-inside: avoid; }
    .cv-item:last-child { margin-bottom: 0; }
    .cv-item-head { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
    .cv-item-head strong { font-size: 14.5px; color: #18181B; }
    .cv-track { font-size: 12px; color: #6E6880; margin-inline-start: 8px; font-weight: 600; }
    .cv-links { display: flex; gap: 10px; font-size: 12px; font-weight: 700; }
    .cv-links a { color: #4D2C87; text-decoration: none; }
    .cv-stack { font-size: 12px; color: #52525B; margin-top: 2px; font-weight: 600; }
    .cv-item ul { margin: 6px 0 0; padding-inline-start: 18px; color: #27272A; font-size: 13px; }
    .cv-item li { margin-bottom: 3px; }
    .muted { color: #71717A; margin: 0; }

    .cv-foot { margin-top: 24px; padding-top: 10px; border-top: 1px solid #EAE6F3; font-size: 11px; color: #71717A; text-align: center; }

    @media (max-width: 640px) {
      .sheet { padding: 22px 18px; margin: 12px 10px 28px; }
    }
    @media print {
      body { background: #FFFFFF; }
      .toolbar { display: none !important; }
      .sheet { margin: 0; padding: 0; border: none; border-radius: 0; box-shadow: none; max-width: none; }
      .cv-foot { display: none; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <a href="/@${esc(user.username)}" class="btn">
      <span data-lang="ar">العودة للمعرض</span>
      <span data-lang="en">Back to Portfolio</span>
    </a>
    <div class="tb-group">
      <button type="button" class="btn" id="langBtn">EN / عربي</button>
      <button type="button" class="btn btn-primary" onclick="window.print()">
        <span data-lang="ar">حفظ / طباعة PDF</span>
        <span data-lang="en">Save / Print PDF</span>
      </button>
    </div>
  </div>

  <main class="sheet">
    <header class="cv-header">
      <h1 class="cv-name">
        <span data-lang="ar">${esc(nameAr)}</span>
        <span data-lang="en">${esc(nameEn)}</span>
      </h1>
      <p class="cv-headline">
        <span data-lang="ar">${esc(headlineAr)}</span>
        <span data-lang="en">${esc(headlineEn)}</span>
      </p>
      <div class="cv-contact">${contactItems.join(' · ')}</div>
    </header>

    <section class="cv-section">
      <h2>
        <span data-lang="ar">الملخص المهني</span>
        <span data-lang="en">Professional Summary</span>
      </h2>
      <p class="cv-summary">
        <span data-lang="ar">${esc(bioAr)}</span>
        <span data-lang="en">${esc(bioEn)}</span>
      </p>
    </section>

    <section class="cv-section">
      <h2>
        <span data-lang="ar">التخصص الأساسي والمهارات التقنية</span>
        <span data-lang="en">Primary Track &amp; Technical Skills</span>
      </h2>
      <p class="cv-skills">
        <span data-lang="ar">المسار: ${esc(trackAr)}</span>
        <span data-lang="en">Track: ${esc(trackEn)}</span>
        ${skills.length ? ` · <span class="ltr">${esc(skills.join(', '))}</span>` : ''}
      </p>
    </section>

    <section class="cv-section">
      <h2>
        <span data-lang="ar">المشاريع العملية الموثّقة</span>
        <span data-lang="en">Verified Practical Projects</span>
      </h2>
      ${projectsHtml}
    </section>

    <div class="cv-foot">
      <span data-lang="ar">سيرة ذاتية متوافقة مع أنظمة التوظيف (ATS) — مُنشأة عبر منصة مسارك</span>
      <span data-lang="en">ATS-friendly resume generated via Masarak</span>
    </div>
  </main>

  <script>
    (function () {
      const html = document.documentElement;
      const btn = document.getElementById('langBtn');
      function setLang(lang) {
        html.setAttribute('lang', lang);
        html.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
        try { localStorage.setItem('masarak_cv_lang', lang); } catch (e) {}
      }
      const saved = (function () { try { return localStorage.getItem('masarak_cv_lang'); } catch (e) { return null; } })();
      if (saved === 'en' || saved === 'ar') setLang(saved);
      btn.addEventListener('click', function () {
        setLang(html.getAttribute('lang') === 'ar' ? 'en' : 'ar');
      });
    })();
  </script>
</body>
</html>`;
}

module.exports = {
  renderCvPage,
};
