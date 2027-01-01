'use strict';

const { getSetting } = require('./db');

function cleanList(input) {
  if (Array.isArray(input)) {
    return input.map((s) => String(s || '').trim()).filter(Boolean);
  }
  if (typeof input === 'string') {
    return input
      .split(/[,،\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

function pickTechLabel(techList, lang) {
  if (!techList.length) {
    return lang === 'ar' ? 'أدوات حديثة ومعايير هندسية احترافية' : 'modern industry-standard tooling';
  }
  return techList.slice(0, 6).join(lang === 'ar' ? '، ' : ', ');
}

function buildFallbackPolish({
  titleAr,
  titleEn,
  trackNameAr,
  trackNameEn,
  rawNotes,
  techStack,
  completedTasks,
  deliverableType,
}) {
  const tech = cleanList(techStack);
  const tasks = cleanList(completedTasks);
  const notes = String(rawNotes || '').trim();
  const safeTitleAr = String(titleAr || 'مشروع عملي').trim();
  const safeTitleEn = String(titleEn || safeTitleAr).trim();
  const safeTrackAr = String(trackNameAr || 'تقنية المعلومات').trim();
  const safeTrackEn = String(trackNameEn || 'Information Technology').trim();
  const techAr = pickTechLabel(tech, 'ar');
  const techEn = pickTechLabel(tech, 'en');
  const deliverable = String(deliverableType || 'GitHub Repository & Documentation').trim();

  const noteSentenceAr = notes
    ? `ركّز التنفيذ على: ${notes.replace(/[.。]+$/, '')}.`
    : 'تم بناء الحل وفق معمارية نظيفة قابلة للتوسع والصيانة مع مراعاة تجربة المستخدم وجودة التوثيق.';

  const noteSentenceEn = notes
    ? `Key implementation highlights included: ${notes.replace(/[.。]+$/, '')}.`
    : 'The solution was architected with clean modularity, strong documentation, and reliable end-to-end execution.';

  const taskSummaryAr = tasks.length
    ? `أُنجزت ${tasks.length} مراحل هندسية متكاملة شملت: ${tasks.slice(0, 4).join('، ')}.`
    : 'شمل العمل التخطيط المعماري، التنفيذ البرمجي، الاختبار الشامل، والتوثيق الاحترافي الجاهز للعرض.';

  const taskSummaryEn = tasks.length
    ? `Completed ${tasks.length} structured engineering milestones including architecture, core implementation, validation, and final presentation.`
    : 'Delivered across full lifecycle stages covering scoping, implementation, testing, and portfolio-ready documentation.';

  const case_study_ar = [
    `في إطار مسار ${safeTrackAr}، تم تصميم وبناء مشروع «${safeTitleAr}» لمعالجة تحدٍ واقعي وتقديم تجربة عملية جاهزة للاستخدام والعرض أمام فرق التوظيف.`,
    `${noteSentenceAr} اعتمد البناء على ${techAr} لضمان سرعة الأداء ووضوح الهيكلة وسهولة التطوير المستقبلي.`,
    `${taskSummaryAr} المخرَج النهائي موثّق بصيغة (${deliverable}) ويظهر القدرة على تحويل المتطلبات إلى منتج مكتمل ومتقن.`,
  ].join('\n\n');

  const case_study_en = [
    `As part of the ${safeTrackEn} track, I designed and built "${safeTitleEn}" to solve a practical real-world challenge with an end-to-end, recruiter-ready deliverable.`,
    `${noteSentenceEn} The implementation leveraged ${techEn} to achieve clean maintainability, strong performance, and reliable outcomes.`,
    `${taskSummaryEn} Published as a verified deliverable (${deliverable}), demonstrating the ability to take a specification from concept to launch.`,
  ].join('\n\n');

  const cv_bullets_ar = [
    `تصميم وتطوير «${safeTitleAr}» ضمن مسار ${safeTrackAr} باستخدام ${techAr} مع تسليم موثّق بالكامل (${deliverable}).`,
    tasks.length
      ? `تنفيذ ${tasks.length} مهام هندسية متدرجة شملت ${tasks[0]}${tasks[1] ? ` و${tasks[1]}` : ''} وفق معايير جودة قابلة للتوسع.`
      : `تطبيق هيكلة نظيفة ومعالجة أخطاء متكاملة لضمان استقرار النظام وسهولة صيانته في بيئات العمل الفعلية.`,
    notes
      ? `تحقيق نتيجة عملية واضحة من خلال: ${notes.slice(0, 140)}${notes.length > 140 ? '…' : ''}.`
      : `توثيق المشروع كدراسة حالة ثنائية اللغة (عربي / إنجليزي) جاهزة للتقييم التقني ومقابلات التوظيف.`,
  ];

  const cv_bullets_en = [
    `Engineered "${safeTitleEn}" for the ${safeTrackEn} track using ${techEn}, delivered as a verified ${deliverable}.`,
    tasks.length
      ? `Completed ${tasks.length} milestone-driven engineering tasks from system scoping through testing, validation, and release readiness.`
      : `Applied clean architecture, robust error handling, and thorough documentation to ensure production-grade maintainability.`,
    notes
      ? `Focused on measurable project outcomes: translated practical requirements into a working solution ready for technical review.`
      : `Authored a bilingual case study highlighting architectural choices, trade-offs, and practical impact for hiring teams.`,
  ];

  return {
    provider: 'masarak-smart-engine',
    case_study_ar,
    case_study_en,
    cv_bullets_ar,
    cv_bullets_en,
  };
}

async function callGeminiIfConfigured(payload) {
  const apiKey = process.env.GEMINI_API_KEY || getSetting('gemini_api_key');
  if (!apiKey) return null;

  const tech = cleanList(payload.techStack);
  const tasks = cleanList(payload.completedTasks);

  const prompt = `You are an expert bilingual (Arabic & English) technical career coach and portfolio writer.
Transform the student's project notes into a recruiter-ready portfolio case study and 3 crisp ATS-friendly CV bullets in BOTH Arabic and English.
Return ONLY valid JSON with keys: case_study_ar (string), case_study_en (string), cv_bullets_ar (array of 3 strings), cv_bullets_en (array of 3 strings).

Project Title (AR): ${payload.titleAr || ''}
Project Title (EN): ${payload.titleEn || ''}
Track (AR/EN): ${payload.trackNameAr || ''} / ${payload.trackNameEn || ''}
Deliverable: ${payload.deliverableType || ''}
Tech Stack: ${tech.join(', ')}
Completed Milestones: ${tasks.join(' | ')}
Student Raw Notes: ${payload.rawNotes || 'None provided'}`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json', temperature: 0.5 },
    }),
  });

  if (!res.ok) return null;
  const json = await res.json();
  const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) return null;

  const parsed = JSON.parse(text);
  if (
    typeof parsed.case_study_ar === 'string' &&
    typeof parsed.case_study_en === 'string' &&
    Array.isArray(parsed.cv_bullets_ar) &&
    Array.isArray(parsed.cv_bullets_en)
  ) {
    return {
      provider: 'gemini',
      case_study_ar: parsed.case_study_ar.trim(),
      case_study_en: parsed.case_study_en.trim(),
      cv_bullets_ar: parsed.cv_bullets_ar.slice(0, 4).map((x) => String(x).trim()).filter(Boolean),
      cv_bullets_en: parsed.cv_bullets_en.slice(0, 4).map((x) => String(x).trim()).filter(Boolean),
    };
  }
  return null;
}

async function polishProject(payload) {
  try {
    const geminiResult = await callGeminiIfConfigured(payload);
    if (geminiResult) return geminiResult;
  } catch {
    // Gracefully fall back to local bilingual synthesis engine
  }
  return buildFallbackPolish(payload);
}

module.exports = {
  polishProject,
};
