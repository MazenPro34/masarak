'use strict';

const QRCode = require('qrcode');
const { safeJsonParse } = require('./db');

function escXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function truncate(str, max) {
  const s = String(str || '').trim();
  return s.length > max ? `${s.slice(0, max - 1)}…` : s;
}

async function buildShareAssets({ user, project, portfolioUrl }) {
  const titleAr = truncate(project.custom_title_ar || project.template_title_ar || 'مشروع عملي', 56);
  const titleEn = truncate(project.custom_title_en || project.template_title_en || titleAr, 58);
  const trackAr = project.track_name_ar || 'تقنية المعلومات';
  const trackEn = project.track_name_en || 'Information Technology';
  const stack = safeJsonParse(project.tech_stack, []).slice(0, 5);
  const ownerName = user.name || user.username;
  const ownerNameEn = user.name_en || ownerName;

  const qrRaw = await QRCode.toString(portfolioUrl, {
    type: 'svg',
    margin: 1,
    width: 150,
    color: { dark: '#4D2C87', light: '#FFFFFF' },
  });
  // Extract inner SVG path/content to embed safely inside outer 1200x630 SVG
  const qrInner = qrRaw.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  const viewBoxMatch = qrRaw.match(/viewBox="([^"]+)"/);
  const qrViewBox = viewBoxMatch ? viewBoxMatch[1] : '0 0 33 33';

  const stackChips = stack
    .map((tech, idx) => {
      const label = truncate(tech, 16);
      const chipW = Math.max(88, Math.min(180, label.length * 10 + 28));
      const x = 1096 - idx * 145;
      return `<g transform="translate(${Math.max(300, x - chipW)}, 374)">
        <rect width="${chipW}" height="38" rx="19" fill="#EFEAF7" stroke="#DDD6EB" stroke-width="1.5"/>
        <text x="${chipW / 2}" y="25" text-anchor="middle" fill="#4D2C87" font-family="Plus Jakarta Sans, Segoe UI, sans-serif" font-size="16" font-weight="700">${escXml(label)}</text>
      </g>`;
    })
    .join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#4D2C87"/>
  <circle cx="1120" cy="80" r="190" fill="rgba(255,255,255,0.06)"/>
  <circle cx="80" cy="570" r="170" fill="rgba(245,184,24,0.14)"/>

  <rect x="52" y="48" width="1096" height="534" rx="34" fill="#FFFFFF"/>

  <!-- Top Badge & Brand -->
  <rect x="92" y="92" width="178" height="44" rx="22" fill="#ECFDF3" stroke="#C4F0D3" stroke-width="2"/>
  <text x="181" y="121" text-anchor="middle" fill="#15803D" font-family="Cairo, Segoe UI, sans-serif" font-size="18" font-weight="800">مشروع مُنجز وموثّق ✓</text>

  <g transform="translate(918, 88)">
    <rect x="142" y="0" width="48" height="48" rx="14" fill="#4D2C87"/>
    <path d="M153 31 L161 20 L169 26 L179 14" fill="none" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="179" cy="14" r="4" fill="#F5B818"/>
    <text x="128" y="33" text-anchor="end" fill="#4D2C87" font-family="Cairo, Segoe UI, sans-serif" font-size="26" font-weight="800">مسارك</text>
  </g>

  <!-- Track & Title -->
  <text x="1108" y="198" text-anchor="end" fill="#4D2C87" font-family="Cairo, Segoe UI, sans-serif" font-size="21" font-weight="700" direction="rtl">${escXml(trackAr)} · ${escXml(trackEn)}</text>
  <text x="1108" y="268" text-anchor="end" fill="#231936" font-family="Cairo, Segoe UI, sans-serif" font-size="40" font-weight="800" direction="rtl">${escXml(titleAr)}</text>
  <text x="1108" y="322" text-anchor="end" fill="#6E6880" font-family="Plus Jakarta Sans, Segoe UI, sans-serif" font-size="24" font-weight="600">${escXml(titleEn)}</text>

  <!-- Tech Stack Chips -->
  ${stackChips}

  <!-- Divider -->
  <line x1="92" y1="448" x2="1108" y2="448" stroke="#EAE6F3" stroke-width="2"/>

  <!-- QR on Left -->
  <g transform="translate(92, 466)">
    <rect width="94" height="94" rx="14" fill="#FFFFFF" stroke="#DDD6EB" stroke-width="2"/>
    <svg x="7" y="7" width="80" height="80" viewBox="${escXml(qrViewBox)}">${qrInner}</svg>
  </g>
  <text x="204" y="505" fill="#231936" font-family="Cairo, Segoe UI, sans-serif" font-size="18" font-weight="700">امسح الرمز لفتح المعرض</text>
  <text x="204" y="534" fill="#6E6880" font-family="Plus Jakarta Sans, Segoe UI, sans-serif" font-size="15" font-weight="600">${escXml(truncate(portfolioUrl.replace(/^https?:\/\//, ''), 42))}</text>

  <!-- Author on Right -->
  <text x="1108" y="506" text-anchor="end" fill="#231936" font-family="Cairo, Segoe UI, sans-serif" font-size="26" font-weight="800" direction="rtl">${escXml(ownerName)}</text>
  <text x="1108" y="538" text-anchor="end" fill="#4D2C87" font-family="Plus Jakarta Sans, Segoe UI, sans-serif" font-size="17" font-weight="700">@${escXml(user.username)}</text>
</svg>`;

  const tags = stack.slice(0, 4).map((t) => `#${String(t).replace(/[^a-zA-Z0-9\u0600-\u06FF]/g, '')}`).filter((t) => t.length > 1);
  const hashtagLine = ['#مسارك', '#تقنية_المعلومات', ...tags].join(' ');

  const post_ar = [
    `الحمد لله، أتممت اليوم مشروعي العملي الجديد: «${project.custom_title_ar || project.template_title_ar}» ضمن مسار ${trackAr} عبر منصة مسارك.`,
    stack.length ? `التقنيات المستخدمة: ${stack.join(' · ')}` : '',
    `يمكنك استعراض تفاصيل المشروع وباقي أعمالي في معرضي العام:`,
    portfolioUrl,
    '',
    hashtagLine,
  ]
    .filter((line) => line !== undefined)
    .join('\n')
    .replace(/\n{3,}/g, '\n\n');

  const post_en = [
    `Excited to share my latest completed project: "${project.custom_title_en || project.template_title_en || titleAr}" as part of the ${trackEn} track on Masarak.`,
    stack.length ? `Tech Stack: ${stack.join(' · ')}` : '',
    `Explore the full case study, code, and my verified portfolio here:`,
    portfolioUrl,
    '',
    `#Masarak #SoftwareEngineering #Portfolio ${tags.join(' ')}`.trim(),
  ]
    .filter((line) => line !== undefined)
    .join('\n')
    .replace(/\n{3,}/g, '\n\n');

  return {
    svg,
    post_ar,
    post_en,
    portfolio_url: portfolioUrl,
    owner_name_en: ownerNameEn,
  };
}

module.exports = {
  buildShareAssets,
};
