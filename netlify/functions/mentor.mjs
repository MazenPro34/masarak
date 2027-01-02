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

function buildSmartCareerScore(body) {
  const completed = Math.max(0, Number(body.completed_projects || 0));
  const doneTasks = Math.max(0, Number(body.done_tasks || 0));
  const totalTasks = Math.max(1, Number(body.total_tasks || 1));
  const streak = Math.max(0, Number(body.streak_count || 0));
  const skills = parseTechList(body.skills);
  const trackAr = String(body.track_name_ar || 'تقنية المعلومات').trim();
  const hasGithub = Boolean(String(body.github_url || '').trim());
  const hasLinkedin = Boolean(String(body.linkedin_url || '').trim());

  let score = 18;
  score += Math.min(34, completed * 12);
  score += Math.min(20, Math.round((doneTasks / totalTasks) * 20));
  score += Math.min(10, skills.length * 2);
  score += Math.min(8, streak);
  if (hasGithub) score += 5;
  if (hasLinkedin) score += 5;
  score = Math.min(98, Math.max(15, score));

  const gradeAr =
    score >= 82
      ? 'جاهز للتقديم بثقة على الوظائف والعمل الحر'
      : score >= 62
        ? 'مستوى جيد جداً — خطوات بسيطة تفصلك عن الاحتراف'
        : score >= 42
          ? 'بداية قوية — ركّز على إنهاء مشروعين موثّقين'
          : 'مرحلة التأسيس — ابدأ اليوم بمشروعك العملي الأول';

  const strengths = [
    completed >= 1 ? `لديك ${completed} مشاريع موثّقة تعكس خبرتك العملية في ${trackAr}.` : `اختيارك لمسار ${trackAr} يضعك في مجال عليه طلب مرتفع.`,
    skills.length >= 2 ? `تنوع مهاراتك التقنية (${skills.slice(0, 4).join('، ')}) يعزز ملفك.` : 'وضوح خطة التعلم لديك داخل مسارك يقلل التشتت.',
    streak >= 3 ? `سلسلة التزام ممتازة (${streak} أيام) تثبت انضباطك المهني.` : 'استعدادك لبناء معرض أعمال رسمي خطوة تميزك عن أغلب الخريجين.',
  ];

  const gaps = [
    completed < 3 ? 'أكمل ما لا يقل عن 3 مشاريع عملية متنوعة بروابط معاينة حية.' : 'أضف أرقاماً ونتائج قابلة للقياس داخل دراسات حالة مشاريعك.',
    !hasGithub ? 'أضف رابط حساب GitHub الخاص بك مع ملف README احترافي لكل مستودع.' : 'تأكد من وجود لقطات شاشة وملف README ثنائي اللغة في أهم مستودعاتك.',
    !hasLinkedin ? 'أضف رابط LinkedIn وشارك بطاقة إنجاز آخر مشروع لبناء حضورك المهني.' : 'تدرّب أسبوعياً على إجابات المقابلات التقنية باستخدام أسلوب STAR.',
  ];

  return {
    score,
    grade_ar: gradeAr,
    strengths,
    gaps,
    plan_30d: [
      {
        week: 1,
        title_ar: 'تثبيت الأساس وتجهيز المشروع الرئيسي',
        focus_ar: `إكمال 50% من مهام مشروع عملي في ${trackAr} ورفعه على GitHub.`,
        deliverable_ar: 'مستودع GitHub منظم مع هيكل كود واضح.',
      },
      {
        week: 2,
        title_ar: 'إنهاء التنفيذ والنشر الحي',
        focus_ar: 'إضافة معالجة الأخطاء واختبار التجربة على الهاتف ونشر نسخة معاينة حية.',
        deliverable_ar: 'رابط Demo يعمل + لقطات شاشة واضحة.',
      },
      {
        week: 3,
        title_ar: 'توثيق المعرض والسيرة الذاتية ATS',
        focus_ar: 'توليد README احترافي ودراسة حالة بالعربية والإنجليزية وتصدير السيرة الذاتية PDF.',
        deliverable_ar: 'معرض أعمال موثّق + ملف CV جاهز للإرسال.',
      },
      {
        week: 4,
        title_ar: 'المقابلات والتقديم الفعلي',
        focus_ar: 'التدرب على 5 أسئلة مقابلة وتقديم 10 عروض عمل حر أو طلبات توظيف مستهدفة.',
        deliverable_ar: '10 طلبات تقديم مرفقة برابط معرضك.',
      },
    ],
  };
}

function buildSmartInterviewEval(body) {
  const answer = String(body.answer || '').trim();
  const question = String(body.question || '').trim();
  const wordCount = answer.split(/\s+/).filter(Boolean).length;
  const hasTechWords = /(api|sql|db|database|cache|test|security|auth|flutter|laravel|php|python|js|react|rag|owasp|أمان|اختبار|أداء|قاعدة|بيانات|مشكلة|حل|نتيجة)/i.test(answer);
  const hasResult = /(نتيجة|تحسين|قلل|رفع|نجح|سرعة|result|improv|reduc|percent|%)/i.test(answer);

  let score = 35;
  score += Math.min(30, Math.round(wordCount * 1.1));
  if (hasTechWords) score += 20;
  if (hasResult) score += 12;
  score = Math.min(95, Math.max(20, score));

  return {
    score,
    verdict_ar: score >= 80 ? 'إجابة ممتازة ومقنعة!' : score >= 60 ? 'إجابة جيدة وتحتاج تفصيل أعمق' : 'إجابة أولية — وسّعها بأمثلة عملية',
    strengths_ar: [
      wordCount >= 18 ? 'طول الإجابة مناسب ويعبّر عن فكرتك بوضوح.' : 'بداية مباشرة ومركزة على السؤال.',
      hasTechWords ? 'استخدام مصطلحات تقنية مناسبة يعكس فهماً عملياً.' : 'يمكنك تقوية الإجابة بذكر التقنية المستخدمة بالاسم.',
    ],
    improve_ar: [
      !hasResult ? 'اختم إجابتك بالنتيجة الملموسة أو الأثر (مثال: تقليل الوقت أو منع الأخطاء).' : 'أضف خياراً بديلاً قارنت بينه وبين حلك النهائي.',
      'رتّب إجابتك بأسلوب STAR: الموقف ← المهمة ← التنفيذ ← النتيجة.',
    ],
    model_answer_ar: `إجابة نموذجية مقترحة للسؤال «${question.slice(0, 90)}»: ابدأ بتحديد المشكلة بدقة في جملة واحدة، ثم اشرح قرارك التقني وسبب اختيار الأداة المناسبة، واذكر التحدي الذي واجهته وكيف اختبرت الحل، واختم بالنتيجة العملية التي يمكن للمقابل رؤيتها في رابط مشروعك.`,
  };
}

function buildSmartProposal(body) {
  const platform = String(body.platform || 'مستقل').trim();
  const brief = String(body.brief || 'تنفيذ مشروع تقني متكامل بجودة عالية').trim();
  const budget = String(body.budget || 'حسب الاتفاق').trim();
  const days = String(body.days || '7').trim();
  const name = String(body.author_name || 'مطوّر تقنية معلومات').trim();
  const trackAr = String(body.track_name_ar || 'تطوير البرمجيات').trim();
  const pUrl = String(body.portfolio_url || 'https://masarak-pro.netlify.app/').trim();
  const stack = parseTechList(body.tech_stack);
  const stackTxt = stack.length ? stack.slice(0, 5).join('، ') : 'أحدث الأدوات والتقنيات المناسبة';

  const proposalAr = `مرحباً، قرأت تفاصيل مشروعك بعناية وفهمت المطلوب تماماً:
«${brief.slice(0, 220)}»

بصفتي متخصصاً في ${trackAr} وأعمل باستخدام (${stackTxt})، يمكنني تنفيذ المطلوب بخطة واضحة وجودة جاهزة للاستخدام الفعلي:
1. تحليل المتطلبات وتأكيد هيكل التنفيذ خلال اليوم الأول.
2. تطوير المزايا الأساسية مع تصميم متجاوب وتجربة سلسة على الهاتف والحاسوب.
3. اختبار شامل ومعالجة الأخطاء ثم تسليم المشروع موثّقاً مع دعم ما بعد التسليم.

- المدة المقترحة: ${days} أيام عمل
- الميزانية المقترحة: ${budget}
- نماذج أعمالي الموثّقة: ${pUrl}

يسعدني البدء فوراً ومناقشة التفاصيل السريعة معك.
مع التحية، ${name}`;

  const proposalEn = `Hi there! I carefully reviewed your brief:
"${brief.slice(0, 200)}"

As a ${trackAr} builder experienced with ${stack.length ? stack.slice(0, 5).join(', ') : 'modern production tooling'}, I can deliver a clean, reliable solution in ${days} days:
1. Clear kickoff & scope confirmation on day 1.
2. Iterative build with responsive UI and clean error handling.
3. Full testing, documentation, and smooth handover.

- Estimated Budget: ${budget}
- Verified Portfolio: ${pUrl}

Let's connect for a quick alignment so I can get started right away.
Best regards, ${name}`;

  return {
    proposal_ar: proposalAr,
    proposal_en: proposalEn,
    tips_ar: [
      `في منصة ${platform}، خصّص أول سطر بذكر تفصيل حقيقي من وصف العميل لترفع نسبة قبول عرضك.`,
      'أرفق رابط معرض أعمالك على مسارك مباشرة ليرى العميل مشاريعك الموثّقة بدلاً من الكلام الإنشائي.',
      'اقترح تقسيم العمل إلى مراحل واضحة (30% بداية / 40% معاينة / 30% تسليم نهائي).',
    ],
  };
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

  const allowedModes = ['readme', 'interview', 'career_score', 'interview_eval', 'proposal'];
  const mode = allowedModes.includes(body.mode) ? body.mode : 'readme';
  const gatewayActive = Boolean(process.env.GEMINI_API_KEY && process.env.GOOGLE_GEMINI_BASE_URL);

  if (gatewayActive) {
    try {
      const ai = new GoogleGenAI({});
      const model = 'gemini-3.5-flash-lite';

      if (mode === 'readme') {
        const prompt =
          'Write a clean, concise, recruiter-ready GitHub README.md in Markdown (bilingual English + short Arabic headings) for the following IT student project. Include shields badges, Overview, Key Features checklist, Tech Stack, Quick Start, and Author portfolio link. Return ONLY raw Markdown without outer code fences.\n\nProject:\n' +
          JSON.stringify(body).slice(0, 2200);
        const result = await ai.models.generateContent({ model, contents: prompt });
        const text = String(result && result.text ? result.text : '').trim();
        if (text.length > 80) {
          return Response.json({ ok: true, provider: 'netlify-ai-gateway', mode, readme: text });
        }
      } else if (mode === 'interview') {
        const prompt =
          'You are a senior engineering interviewer. Generate exactly 5 realistic technical and behavioral interview questions tailored to the project below. Return ONLY valid JSON with shape {"questions":[{"q_ar":"...","q_en":"...","answer_ar":"...","tip_ar":"..."}]}.\n\nProject:\n' +
          JSON.stringify(body).slice(0, 2000);
        const result = await ai.models.generateContent({
          model,
          contents: prompt,
          config: { responseMimeType: 'application/json' },
        });
        const parsed = JSON.parse(String(result?.text || '{}').trim());
        if (parsed && Array.isArray(parsed.questions) && parsed.questions.length >= 3) {
          return Response.json({ ok: true, provider: 'netlify-ai-gateway', mode, questions: parsed.questions.slice(0, 5) });
        }
      } else if (mode === 'career_score') {
        const prompt =
          'You are an IT career coach for Arabic-speaking graduates. Evaluate job readiness (0-100) and build a practical 4-week (30-day) plan based on the stats below. Return ONLY valid JSON with shape {"score":72,"grade_ar":"...","strengths":["...","...","..."],"gaps":["...","...","..."],"plan_30d":[{"week":1,"title_ar":"...","focus_ar":"...","deliverable_ar":"..."}]}.\n\nProfile:\n' +
          JSON.stringify(body).slice(0, 1800);
        const result = await ai.models.generateContent({
          model,
          contents: prompt,
          config: { responseMimeType: 'application/json' },
        });
        const parsed = JSON.parse(String(result?.text || '{}').trim());
        if (parsed && typeof parsed.score === 'number' && Array.isArray(parsed.plan_30d) && parsed.plan_30d.length >= 3) {
          return Response.json({
            ok: true,
            provider: 'netlify-ai-gateway',
            mode,
            score: Math.min(100, Math.max(0, Math.round(parsed.score))),
            grade_ar: String(parsed.grade_ar || ''),
            strengths: Array.isArray(parsed.strengths) ? parsed.strengths.slice(0, 4) : [],
            gaps: Array.isArray(parsed.gaps) ? parsed.gaps.slice(0, 4) : [],
            plan_30d: parsed.plan_30d.slice(0, 4),
          });
        }
      } else if (mode === 'interview_eval') {
        const prompt =
          'You are a supportive senior tech interviewer evaluating an Arabic IT graduate answer. Return ONLY valid JSON with shape {"score":78,"verdict_ar":"...","strengths_ar":["...","..."],"improve_ar":["...","..."],"model_answer_ar":"..."}.\n\nInput:\n' +
          JSON.stringify({ question: String(body.question || '').slice(0, 400), answer: String(body.answer || '').slice(0, 1200), track: body.track_name_ar || '' });
        const result = await ai.models.generateContent({
          model,
          contents: prompt,
          config: { responseMimeType: 'application/json' },
        });
        const parsed = JSON.parse(String(result?.text || '{}').trim());
        if (parsed && typeof parsed.score === 'number' && parsed.model_answer_ar) {
          return Response.json({
            ok: true,
            provider: 'netlify-ai-gateway',
            mode,
            score: Math.min(100, Math.max(0, Math.round(parsed.score))),
            verdict_ar: String(parsed.verdict_ar || ''),
            strengths_ar: Array.isArray(parsed.strengths_ar) ? parsed.strengths_ar.slice(0, 3) : [],
            improve_ar: Array.isArray(parsed.improve_ar) ? parsed.improve_ar.slice(0, 3) : [],
            model_answer_ar: String(parsed.model_answer_ar || ''),
          });
        }
      } else if (mode === 'proposal') {
        const prompt =
          'You are a winning freelance strategist for Arabic platforms (Mostaql, Khamsat) and Upwork. Write a persuasive, concise freelance proposal in BOTH Arabic and English referencing the portfolio URL. Return ONLY valid JSON with shape {"proposal_ar":"...","proposal_en":"...","tips_ar":["...","...","..."]}.\n\nDetails:\n' +
          JSON.stringify(body).slice(0, 1800);
        const result = await ai.models.generateContent({
          model,
          contents: prompt,
          config: { responseMimeType: 'application/json' },
        });
        const parsed = JSON.parse(String(result?.text || '{}').trim());
        if (parsed && parsed.proposal_ar && parsed.proposal_en) {
          return Response.json({
            ok: true,
            provider: 'netlify-ai-gateway',
            mode,
            proposal_ar: String(parsed.proposal_ar),
            proposal_en: String(parsed.proposal_en),
            tips_ar: Array.isArray(parsed.tips_ar) ? parsed.tips_ar.slice(0, 3) : [],
          });
        }
      }
    } catch {
      // gracefully fall back to built-in smart mentor below
    }
  }

  if (mode === 'readme') {
    return Response.json({ ok: true, provider: 'masarak-smart-mentor', mode, readme: buildSmartReadme(body) });
  }
  if (mode === 'interview') {
    return Response.json({ ok: true, provider: 'masarak-smart-mentor', mode, questions: buildSmartInterview(body) });
  }
  if (mode === 'career_score') {
    return Response.json({ ok: true, provider: 'masarak-smart-mentor', mode, ...buildSmartCareerScore(body) });
  }
  if (mode === 'interview_eval') {
    return Response.json({ ok: true, provider: 'masarak-smart-mentor', mode, ...buildSmartInterviewEval(body) });
  }
  return Response.json({ ok: true, provider: 'masarak-smart-mentor', mode, ...buildSmartProposal(body) });
};

export const config = {
  path: '/api/mentor',
  method: 'POST',
  rateLimit: {
    action: 'rate_limit',
    aggregateBy: 'ip',
    windowSize: 60,
    windowLimit: 30,
  },
};
