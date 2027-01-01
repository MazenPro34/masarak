import { GoogleGenAI } from '@google/genai';

function parseTechList(input) {
  if (Array.isArray(input)) {
    return input.map((x) => String(x || '').trim()).filter(Boolean).slice(0, 12);
  }
  return String(input || '')
    .split(/[,،\n]+/)
    .map((x) => x.trim())
    .filter(Boolean)
    .slice(0, 12);
}

function buildSmartReadme(body) {
  const titleAr = String(body.title_ar || 'مشروع عملي').trim();
  const titleEn = String(body.title_en || titleAr).trim();
  const trackAr = String(body.track_name_ar || 'تقنية المعلومات').trim();
  const trackEn = String(body.track_name_en || 'Information Technology').trim();
  const notes = String(body.raw_notes || '').trim();
  const stack = parseTechList(body.tech_stack);
  const tasks = Array.isArray(body.completed_tasks) ? body.completed_tasks.filter(Boolean).slice(0, 6) : [];
  const githubUrl = String(body.github_url || '').trim();
  const demoUrl = String(body.demo_url || '').trim();
  const author = String(body.author_name || 'IT Graduate').trim();
  const portfolioUrl = String(body.portfolio_url || 'https://masarak-pro.netlify.app/').trim();

  const badges = (stack.length ? stack : ['Software Engineering'])
    .slice(0, 6)
    .map((s) => `![${s}](https://img.shields.io/badge/${encodeURIComponent(s)}-4D2C87?style=flat-square)`)
    .join(' ');

  const featureLines = tasks.length
    ? tasks.map((t) => `- [x] ${t}`).join('\n')
    : '- [x] Clean architecture and modular structure\n- [x] Error handling and input validation\n- [x] Responsive user experience & documentation';

  const repoName = githubUrl.split('/').filter(Boolean).pop() || 'project-repo';
  const cloneUrl = githubUrl || `https://github.com/username/${repoName}.git`;

  return `# ${titleEn} — ${titleAr}

${badges}

> Built as part of the **${trackEn} (${trackAr})** track on **[Masarak](https://masarak-pro.netlify.app/)**.

## Overview | نظرة عامة
${notes || `A practical, recruiter-ready ${trackEn} project demonstrating real-world architecture, implementation, and clean documentation.`}

${demoUrl ? `**Live Demo:** ${demoUrl}\n` : ''}${githubUrl ? `**Repository:** ${githubUrl}\n` : ''}
## Key Features & Milestones | أبرز المزايا والمراحل
${featureLines}

## Tech Stack | التقنيات المستخدمة
${(stack.length ? stack : ['Modern Tooling', 'Git & GitHub']).map((s) => `- **${s}**`).join('\n')}

## Quick Start | التشغيل السريع
\`\`\`bash
git clone ${cloneUrl}
cd ${repoName}
# Install dependencies and start according to project stack
\`\`\`

## Author | المطوّر
- **${author}**
- Portfolio: [${portfolioUrl}](${portfolioUrl})
`;
}

function buildSmartInterview(body) {
  const titleAr = String(body.title_ar || 'المشروع').trim();
  const titleEn = String(body.title_en || titleAr).trim();
  const trackAr = String(body.track_name_ar || 'تقنية المعلومات').trim();
  const stack = parseTechList(body.tech_stack);
  const topTech = stack[0] || 'التقنيات الأساسية في المشروع';
  const secondTech = stack[1] || 'هيكلة البيانات وواجهات API';

  return [
    {
      q_ar: `اشرح لي فكرة مشروع «${titleAr}» والمشكلة الواقعية التي يحلها في دقيقة واحدة؟`,
      q_en: `Walk me through "${titleEn}" and the real-world problem it solves.`,
      answer_ar: `ابدأ بالمشكلة مباشرة ثم وضّح الحل الذي بنيته باستخدام ${topTech} ضمن مسار ${trackAr}، واختم بالنتيجة الملموسة أو المخرَج القابل للاستخدام.`,
      tip_ar: 'استخدم أسلوب STAR: الموقف ← المهمة ← التنفيذ ← النتيجة.',
    },
    {
      q_ar: `لماذا اخترت استخدام ${topTech} بدلاً من البدائل الأخرى في هذا المشروع؟`,
      q_en: `Why did you choose ${topTech} over alternatives for this build?`,
      answer_ar: `ركّز على سهولة التطوير، الأداء، ملاءمة الأداة لحجم المشروع، وسهولة الصيانة والتوسع لاحقاً مع توضيح التوازن (trade-off) الذي قبلته.`,
      tip_ar: 'مديرو التوظيف يقدّرون من يعرف عيوب أدواته وليس مزاياها فقط.',
    },
    {
      q_ar: `ما أصعب مشكلة تقنية واجهتك أثناء العمل على «${titleAr}» وكيف حللتها؟`,
      q_en: `What was the hardest technical challenge in "${titleEn}" and how did you debug it?`,
      answer_ar: `اذكر خللاً حقيقياً (أداء، تنسيق بيانات، أمان، أو تكامل ${secondTech})، ثم اشرح خطوات التشخيص والاختبار التي قادتك للحل النهائي.`,
      tip_ar: 'اذكر كيف تأكدت أن المشكلة لن تتكرر بعد الإصلاح.',
    },
    {
      q_ar: 'كيف ضمنت أمان البيانات ومعالجة الأخطاء في المشروع؟',
      q_en: 'How did you handle validation, security, and edge cases?',
      answer_ar: 'اشرح التحقق من مدخلات المستخدم، حماية المفاتيح والأسرار في متغيرات البيئة، ومعالجة حالات انقطاع الشبكة أو البيانات الفارغة برسائل واضحة.',
      tip_ar: 'اربط إجابتك بمثال عملي من ملفات المشروع نفسه.',
    },
    {
      q_ar: 'لو أتيح لك أسبوع إضافي لتطوير المشروع للإنتاج الفعلي، ماذا ستضيف؟',
      q_en: 'If you had one extra week to productionize this, what would you improve?',
      answer_ar: 'اذكر 2–3 تحسينات محددة: اختبارات آلية (Unit/E2E tests)، مراقبة الأداء والأخطاء، وتحسين تجربة المستخدم على الهواتف أو الأداء تحت الضغط.',
      tip_ar: 'هذا السؤال يقيس تفكيرك الهندسي وطموحك للمنتج.',
    },
  ];
}

export default async (req) => {
  if (req.method !== 'POST') {
    return Response.json({ ok: false, error: 'Method not allowed' }, { status: 405 });
  }

  let body = {};
  try {
    body = await req.json();
  } catch {
    return Response.json({ ok: false, error: 'Invalid JSON body' }, { status: 400 });
  }

  const mode = body.mode === 'interview' ? 'interview' : 'readme';
  const gatewayActive = Boolean(process.env.GEMINI_API_KEY && process.env.GOOGLE_GEMINI_BASE_URL);

  if (gatewayActive) {
    try {
      const ai = new GoogleGenAI({});
      const contextSummary = JSON.stringify({
        title_ar: body.title_ar,
        title_en: body.title_en,
        track_ar: body.track_name_ar,
        track_en: body.track_name_en,
        tech_stack: parseTechList(body.tech_stack),
        notes: String(body.raw_notes || '').slice(0, 800),
        completed_tasks: Array.isArray(body.completed_tasks) ? body.completed_tasks.slice(0, 8) : [],
        github_url: body.github_url || '',
        demo_url: body.demo_url || '',
        author_name: body.author_name || '',
        portfolio_url: body.portfolio_url || 'https://masarak-pro.netlify.app/',
      });

      if (mode === 'readme') {
        const prompt =
          'Write a clean, concise, recruiter-ready GitHub README.md in Markdown (bilingual English + short Arabic headings) for the following IT student project. Include shields badges, Overview, Key Features checklist, Tech Stack, Quick Start, and Author portfolio link. Return ONLY raw Markdown without outer code fences.\n\nProject:\n' +
          contextSummary;
        const result = await ai.models.generateContent({
          model: 'gemini-3.5-flash-lite',
          contents: prompt,
        });
        const text = String(result && result.text ? result.text : '').trim();
        if (text.length > 80) {
          return Response.json({
            ok: true,
            provider: 'netlify-ai-gateway',
            mode: 'readme',
            readme: text,
          });
        }
      } else {
        const prompt =
          'You are a senior engineering interviewer. Generate exactly 5 realistic technical and behavioral interview questions tailored to the project below. Return ONLY valid JSON with shape {"questions":[{"q_ar":"...","q_en":"...","answer_ar":"...","tip_ar":"..."}]}. All Arabic strings must be natural, crisp, and practical.\n\nProject:\n' +
          contextSummary;
        const result = await ai.models.generateContent({
          model: 'gemini-3.5-flash-lite',
          contents: prompt,
          config: { responseMimeType: 'application/json' },
        });
        const raw = String(result && result.text ? result.text : '').trim();
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.questions) && parsed.questions.length >= 3) {
          return Response.json({
            ok: true,
            provider: 'netlify-ai-gateway',
            mode: 'interview',
            questions: parsed.questions.slice(0, 5),
          });
        }
      }
    } catch {
      // gracefully fall back to built-in smart mentor below
    }
  }

  if (mode === 'readme') {
    return Response.json({
      ok: true,
      provider: 'masarak-smart-mentor',
      mode: 'readme',
      readme: buildSmartReadme(body),
    });
  }

  return Response.json({
    ok: true,
    provider: 'masarak-smart-mentor',
    mode: 'interview',
    questions: buildSmartInterview(body),
  });
};

export const config = {
  path: '/api/mentor',
  method: 'POST',
  rateLimit: {
    action: 'rate_limit',
    aggregateBy: 'ip',
    windowSize: 60,
    windowLimit: 20,
  },
};
