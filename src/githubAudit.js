'use strict';

function parseGitHubUrl(rawUrl) {
  const cleaned = String(rawUrl || '').trim();
  if (!cleaned) return null;
  let candidate = cleaned;
  if (!/^https?:\/\//i.test(candidate)) {
    candidate = `https://${candidate}`;
  }
  try {
    const u = new URL(candidate);
    if (!/(^|\.)github\.com$/i.test(u.hostname)) return null;
    const parts = u.pathname.split('/').filter(Boolean);
    if (parts.length < 2) return null;
    const owner = parts[0].replace(/[^a-zA-Z0-9-]/g, '');
    const repo = parts[1].replace(/\.git$/i, '').replace(/[^a-zA-Z0-9._-]/g, '');
    if (!owner || !repo) return null;
    return { owner, repo, canonical: `https://github.com/${owner}/${repo}` };
  } catch {
    return null;
  }
}

async function fetchJson(url, timeoutMs = 7000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Masarak-App/2.0',
        Accept: 'application/vnd.github+json',
      },
      signal: ctrl.signal,
    });
    if (!res.ok) return { ok: false, status: res.status, data: null };
    return { ok: true, status: res.status, data: await res.json() };
  } catch (err) {
    return { ok: false, status: 0, error: err.message, data: null };
  } finally {
    clearTimeout(timer);
  }
}

function gradeLabel(score) {
  if (score >= 85) return 'جاهز للتوظيف بقوة';
  if (score >= 65) return 'جيد جداً ويحتاج لمسات بسيطة';
  if (score >= 45) return 'مقبول ويحتاج تحسين التوثيق';
  return 'يحتاج تجهيز إضافي قبل الإرسال للشركات';
}

function buildHeuristicAudit({ parsed, demoUrl, rawNotes, techStack, noteAr }) {
  const hasRepo = Boolean(parsed);
  const hasDemo = Boolean(String(demoUrl || '').trim());
  const notesLen = String(rawNotes || '').trim().length;
  const techList = Array.isArray(techStack)
    ? techStack.filter(Boolean)
    : String(techStack || '').split(/[,،]+/).map((s) => s.trim()).filter(Boolean);

  const checks = [
    {
      key: 'repo',
      label_ar: 'رابط مستودع GitHub صالح',
      passed: hasRepo,
      points: hasRepo ? 20 : 0,
      max: 20,
      tip_ar: hasRepo ? 'تم التحقق من صيغة الرابط.' : 'أضف رابط مستودع بالشكل https://github.com/user/repo',
    },
    {
      key: 'readme',
      label_ar: 'وجود وصف وتوثيق كافٍ',
      passed: notesLen >= 60,
      points: notesLen >= 60 ? 15 : notesLen > 0 ? 8 : 0,
      max: 25,
      tip_ar: notesLen >= 60 ? 'الملاحظات جيدة كبداية — تأكد من وجود ملف README شامل.' : 'اكتب ملف README يشرح الفكرة، التقنيات، وطريقة التشغيل مع لقطات شاشة.',
    },
    {
      key: 'description',
      label_ar: 'وصف مختصر للمشروع',
      passed: notesLen >= 25,
      points: notesLen >= 25 ? 12 : 0,
      max: 15,
      tip_ar: notesLen >= 25 ? 'الوصف الأولي متوفر.' : 'أضف وصفاً واضحاً من سطرين في أعلى صفحة المستودع على GitHub.',
    },
    {
      key: 'tech',
      label_ar: 'تحديد التقنيات المستخدمة',
      passed: techList.length >= 2,
      points: techList.length >= 2 ? 12 : techList.length === 1 ? 6 : 0,
      max: 15,
      tip_ar: techList.length >= 2 ? `التقنيات المسجلة: ${techList.slice(0, 4).join(', ')}` : 'أضف لغات وأدوات المشروع ليتعرف عليها مديرو التوظيف سريعاً.',
    },
    {
      key: 'demo',
      label_ar: 'رابط معاينة حية أو تقرير',
      passed: hasDemo,
      points: hasDemo ? 15 : 0,
      max: 15,
      tip_ar: hasDemo ? 'وجود رابط مباشر يضاعف فرص مراجعة المشروع.' : 'أضف رابط Demo مباشر أو ملف التقرير/APK إن وجد.',
    },
    {
      key: 'activity',
      label_ar: 'جاهزية النشر والتحديث',
      passed: hasRepo,
      points: hasRepo ? 5 : 0,
      max: 10,
      tip_ar: 'حافظ على رسائل Commit واضحة وتحديثات دورية داخل المستودع.',
    },
  ];

  const score = checks.reduce((sum, c) => sum + c.points, 0);
  return {
    score,
    grade_ar: gradeLabel(score),
    live_fetched: false,
    note_ar: noteAr,
    repo_info: parsed ? { full_name: `${parsed.owner}/${parsed.repo}`, url: parsed.canonical } : null,
    detected_languages: [],
    checks,
  };
}

async function auditGitHubRepo({ githubUrl, demoUrl, rawNotes, techStack }) {
  const parsed = parseGitHubUrl(githubUrl);
  if (!parsed) {
    return buildHeuristicAudit({
      parsed: null,
      demoUrl,
      rawNotes,
      techStack,
      noteAr: 'الرابط المدخل ليس رابط مستودع GitHub صالحاً. تم إجراء تقييم مبدئي من بيانات النموذج.',
    });
  }

  const base = `https://api.github.com/repos/${parsed.owner}/${parsed.repo}`;
  const [repoRes, readmeRes, langsRes] = await Promise.all([
    fetchJson(base),
    fetchJson(`${base}/readme`),
    fetchJson(`${base}/languages`),
  ]);

  if (!repoRes.ok || !repoRes.data) {
    const reason =
      repoRes.status === 404
        ? 'المستودع غير موجود أو خاص (Private). اجعله عاماً (Public) ليتم فحصه مباشرة.'
        : repoRes.status === 403
        ? 'تم الوصول لحد الطلبات المؤقت من GitHub. تم عرض تقييم أولي.'
        : 'تعذر الاتصال بخادم GitHub حالياً. تم عرض تقييم أولي من بياناتك.';
    return buildHeuristicAudit({ parsed, demoUrl, rawNotes, techStack, noteAr: reason });
  }

  const repo = repoRes.data;
  const readmeSize = readmeRes.ok && readmeRes.data ? Number(readmeRes.data.size || 0) : 0;
  const detectedLanguages =
    langsRes.ok && langsRes.data ? Object.keys(langsRes.data).slice(0, 6) : [];
  const hasHomepage = Boolean(String(repo.homepage || '').trim() || String(demoUrl || '').trim());
  const hasDesc = Boolean(String(repo.description || '').trim());
  const pushedAt = repo.pushed_at ? new Date(repo.pushed_at) : null;
  const daysAgo = pushedAt ? Math.floor((Date.now() - pushedAt.getTime()) / 86400000) : 999;
  const isRecent = daysAgo <= 180;

  const checks = [
    {
      key: 'repo',
      label_ar: 'مستودع GitHub عام وصالح',
      passed: true,
      points: 20,
      max: 20,
      tip_ar: `${repo.full_name} — ${repo.stargazers_count || 0} نجمة · ${repo.forks_count || 0} Fork`,
    },
    {
      key: 'readme',
      label_ar: 'ملف README.md مفصّل',
      passed: readmeSize >= 400,
      points: readmeSize >= 400 ? 25 : readmeSize > 0 ? 12 : 0,
      max: 25,
      tip_ar:
        readmeSize >= 400
          ? `ممتاز! حجم التوثيق ${readmeSize} بايت.`
          : readmeSize > 0
          ? 'ملف README قصير. أضف الميزات، لقطات شاشة، وخطوات التشغيل.'
          : 'لا يوجد ملف README.md. أضفه فوراً ليشرح المشروع للباحثين عن كفاءات.',
    },
    {
      key: 'description',
      label_ar: 'وصف واضح في أعلى المستودع',
      passed: hasDesc,
      points: hasDesc ? 15 : 0,
      max: 15,
      tip_ar: hasDesc
        ? `الوصف: ${String(repo.description).slice(0, 80)}`
        : 'أضف وصفاً واضحاً من سطر واحد في قسم About داخل GitHub.',
    },
    {
      key: 'languages',
      label_ar: 'اكتشاف اللغات البرمجية الفعلية',
      passed: detectedLanguages.length > 0,
      points: detectedLanguages.length > 0 ? 15 : 0,
      max: 15,
      tip_ar: detectedLanguages.length
        ? `تم اكتشاف: ${detectedLanguages.join('، ')}`
        : 'لم تُرصد ملفات برمجية بعد داخل المستودع.',
    },
    {
      key: 'demo',
      label_ar: 'رابط معاينة حية أو تقرير',
      passed: hasHomepage,
      points: hasHomepage ? 15 : 0,
      max: 15,
      tip_ar: hasHomepage
        ? 'رابط المعاينة/التقرير متوفر ويعزز مصداقية المشروع.'
        : 'أضف رابط معاينة حية (Demo) أو ملف تقرير أو APK في GitHub أو النموذج.',
    },
    {
      key: 'activity',
      label_ar: 'نشاط وتحديث حديث',
      passed: isRecent,
      points: isRecent ? 10 : 4,
      max: 10,
      tip_ar: pushedAt
        ? `آخر تحديث قبل ${daysAgo} يوم${daysAgo <= 180 ? ' — مستودع نشط.' : ' — يُفضّل تحديثه وتحسينه.'}`
        : 'لم يُعثر على تاريخ تحديث.',
    },
  ];

  const score = checks.reduce((sum, c) => sum + c.points, 0);
  return {
    score,
    grade_ar: gradeLabel(score),
    live_fetched: true,
    note_ar: 'تم فحص المستودع مباشرة من GitHub بنجاح.',
    repo_info: {
      full_name: repo.full_name,
      url: repo.html_url,
      description: repo.description || '',
      stars: repo.stargazers_count || 0,
      forks: repo.forks_count || 0,
      default_branch: repo.default_branch || 'main',
      updated_at: repo.pushed_at || null,
    },
    detected_languages: detectedLanguages,
    checks,
  };
}

module.exports = {
  parseGitHubUrl,
  auditGitHubRepo,
};
