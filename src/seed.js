'use strict';

const { db } = require('./db');
const { hashPassword } = require('./auth');

const TRACKS_DATA = [
  {
    slug: 'ai-engineering',
    sort_order: 1,
    name_ar: 'الذكاء الاصطناعي',
    name_en: 'AI Engineering',
    description_ar: 'ابنِ تطبيقات ذكاء اصطناعي عملية تشمل أنظمة RAG وتحليل البيانات والوكلاء الأذكياء لتثبت مهارتك أمام الشركات.',
    description_en: 'Build real-world AI applications including RAG assistants, sentiment engines, and autonomous workflow agents.',
    icon: 'sparkles',
    color: '#8B5CF6',
    projects: [
      {
        sort_order: 1,
        level: 'beginner',
        title_ar: 'مساعد ذكي لتحليل ملفات PDF',
        title_en: 'Smart PDF Q&A Assistant (RAG)',
        summary_ar: 'تطبيق يتيح للمستخدم رفع ملفات PDF وطرح أسئلة عليها ليحصل على إجابات دقيقة مع ذكر المصدر ورقم الصفحة.',
        summary_en: 'An intelligent assistant allowing users to upload PDFs and ask grounded questions with exact page citations.',
        goal_ar: 'إثبات قدرتك على بناء خط معالجة نصوص متكامل (Chunking + Embeddings + Retrieval) وتقديم واجهة محادثة نظيفة.',
        goal_en: 'Demonstrate mastery of document chunking, embeddings, semantic retrieval, and grounded LLM prompting.',
        estimated_hours: 10,
        suggested_tech: ['Python', 'FastAPI', 'OpenAI / Gemini API', 'Vector DB', 'HTML/CSS'],
        deliverable_type: 'GitHub Repo + Live Demo',
        tasks: [
          ['تحديد بنية المشروع وتجهيز بيئة التطوير ومفتاح الـ API', 'Set up project architecture and API configuration', 'استخدم ملف .env لحفظ المفاتيح بأمان وعدم رفعها على GitHub'],
          ['بناء خدمة استخراج النص من ملفات PDF وتقسيمه لمقاطع (Chunks)', 'Build PDF text extraction and smart chunking', 'احتفظ برقم الصفحة مع كل مقطع لتتمكن من ذكر المصدر لاحقاً'],
          ['توليد التضمينات (Embeddings) وتخزينها في قاعدة متجهات', 'Generate embeddings and index in a vector store', 'يمكنك البدء بـ ChromaDB أو FAISS أو SQLite-VSS'],
          ['تصميم دالة البحث الدلالي وربطها بالـ Prompt المقيد بالمصدر', 'Implement semantic search with grounded prompting', 'اطلب من النموذج الإجابة فقط من النص المسترجع وتجنب التخمين'],
          ['بناء واجهة رفع الملف والمحادثة مع عرض أرقام الصفحات', 'Build upload & chat UI with page citations', 'أضف مؤشر تحميل وحالة واضحة عند عدم وجود إجابة'],
          ['اختبار المساعد على 3 ملفات مختلفة وتوثيق الدقة والنتائج', 'Evaluate accuracy across 3 PDFs and document metrics', 'التقط لقطات شاشة لأسئلة وإجابات حقيقية لملف README'],
        ],
      },
      {
        sort_order: 2,
        level: 'intermediate',
        title_ar: 'محلل مشاعر وآراء العملاء بالذكاء الاصطناعي',
        title_en: 'AI Customer Sentiment Analyzer',
        summary_ar: 'منصة تحلل تقييمات العملاء وتصنّفها (إيجابي / محايد / سلبي) مع استخراج أبرز الشكاوى وتقارير بصرية فورية.',
        summary_en: 'Analyze customer reviews at scale, classify sentiment, cluster complaints, and render executive dashboards.',
        goal_ar: 'إبراز مهاراتك في التعامل مع البيانات الحقيقية، التصنيف المنظم (Structured JSON)، وعرض الرؤى لمتخذي القرار.',
        goal_en: 'Showcase structured LLM outputs, batch data pipelines, and actionable analytics visualization.',
        estimated_hours: 14,
        suggested_tech: ['Python', 'Gemini API', 'Pandas', 'Chart.js', 'REST API'],
        deliverable_type: 'GitHub Repo + Analytics Dashboard',
        tasks: [
          ['تجهيز مجموعة بيانات تقييمات عملاء (CSV) وتنظيفها', 'Prepare and clean a customer reviews CSV dataset', 'تأكد من دعم النصوص العربية والإنجليزية بدون تشويه للترميز'],
          ['تصميم برومبت يعيد مخرجات JSON منظمة (الشعور، الثقة، الفئة)', 'Design structured JSON classification prompt', 'اطلب أيضاً استخراج جملة ملخصة لكل شكوى متكررة'],
          ['بناء معالج دفعات (Batch Pipeline) مع معالجة الأخطاء وإعادة المحاولة', 'Implement resilient batch processing pipeline', 'أضف حفظاً مؤقتاً حتى لا تعيد تحليل الصفوف المنجزة'],
          ['حساب مؤشرات الأداء (نسبة الرضا، أعلى 5 شكاوى، الاتجاه الزمني)', 'Compute KPIs and top recurring complaint topics', 'تجنب الاعتماد على المتوسط فقط؛ اعرض التوزيع النسبي'],
          ['إنشاء لوحة رسوم بيانية تفاعلية مع تصفية حسب التصنيف', 'Build interactive dashboard charts and filters', 'أضف زر تصدير التقرير بصيغة CSV أو PDF'],
          ['كتابة دراسة حالة توضح الأثر التجاري للنظام ودقة التصنيف', 'Write a business-focused case study & accuracy audit', 'اذكر نسبة التطابق مقارنة بمراجعة يدوية لعينة من 30 تقييماً'],
        ],
      },
      {
        sort_order: 3,
        level: 'advanced',
        title_ar: 'وكيل ذكي لإدارة الاجتماعات والمهام',
        title_en: 'AI Meeting & Action Agent',
        summary_ar: 'وكيل ذكاء اصطناعي يحوّل تفريغ الاجتماعات إلى ملخص تنفيذي، قائمة مهام محددة المسؤوليات والمواعيد، ومسودة متابعة.',
        summary_en: 'An agentic workflow turning raw meeting transcripts into summaries, assigned action items, and follow-up drafts.',
        goal_ar: 'إظهار قدرتك على بناء Agent متعدد الخطوات مع أدوات (Function Calling) وتقييم جودة المخرجات.',
        goal_en: 'Demonstrate multi-step agent orchestration, tool calling, and structured human-in-the-loop review.',
        estimated_hours: 18,
        suggested_tech: ['Python', 'LLM Tool Calling', 'Node.js / FastAPI', 'SQLite', 'Tailwind CSS'],
        deliverable_type: 'GitHub Repo + Architecture Diagram + Demo',
        tasks: [
          ['رسم مخطط تدفق الوكيل وتحديد الأدوات (Tools) المتاحة له', 'Design agent workflow diagram and tool schemas', 'حدد أداة لاستخراج المهام وأخرى لإنشاء ملخص تنفيذي وثالثة لصياغة البريد'],
          ['بناء وحدة استقبال النص أو تفريغ الصوت وتنسيق المتحدثين', 'Build transcript ingestion and speaker parsing', 'أضف عينات اجتماعات جاهزة لتسهيل اختبار المقيمين'],
          ['تطبيق استدعاء الأدوات (Function Calling) مع التحقق من صحة المدخلات', 'Implement validated tool calling and retries', 'استخدم مخطط تحقق صارم قبل حفظ أي مهمة في قاعدة البيانات'],
          ['إضافة شاشة مراجعة بشرية لتعديل المهام قبل اعتمادها النهائي', 'Add human-in-the-loop review and editing UI', 'هذه الخطوة تبرز وعيك بمخاطر الهلوسة في الأنظمة الواقعية'],
          ['حفظ الأرشيف وإتاحة البحث في الاجتماعات والمهام السابقة', 'Persist meeting archive with search and filters', 'اعرض حالة كل مهمة (جديدة / قيد التنفيذ / مكتملة)'],
          ['تسجيل فيديو عرض قصير (90 ثانية) وتوثيق المعمارية كاملة', 'Record a 90-second demo and complete docs', 'اشرح قرارات التصميم والتحديات وكيف قمت بتقييم دقة الوكيل'],
        ],
      },
    ],
  },
  {
    slug: 'cybersecurity',
    sort_order: 2,
    name_ar: 'الأمن السيبراني',
    name_en: 'Cybersecurity',
    description_ar: 'وثّق مهاراتك العملية عبر معامل منزلية، تقارير فحص ثغرات OWASP، وحلول تحديات CTF احترافية.',
    description_en: 'Showcase hands-on defense and offense through documented home labs, OWASP audit reports, and CTF write-ups.',
    icon: 'shield',
    color: '#10B981',
    projects: [
      {
        sort_order: 1,
        level: 'beginner',
        title_ar: 'بناء وتوثيق معمل أمن سيبراني منزلي',
        title_en: 'Home Security Lab & SIEM Report',
        summary_ar: 'إعداد شبكة افتراضية معزولة تضم جهاز مراقبة SIEM وتحليل هجمات محاكاة في بيئة آمنة وموثقة بالكامل.',
        summary_en: 'Deploy an isolated virtual lab with a SIEM collector, simulate safe attacks, and author a detection report.',
        goal_ar: 'إثبات قدرتك العملية على فهم الشبكات، قراءة السجلات (Logs)، وبناء قواعد كشف أساسية بدلاً من الحفظ النظري.',
        goal_en: 'Prove practical networking, log analysis, and detection engineering skills with reproducible documentation.',
        estimated_hours: 12,
        suggested_tech: ['VirtualBox / VMware', 'Wazuh / Splunk', 'Linux', 'Wireshark', 'Markdown'],
        deliverable_type: 'Lab Report PDF + GitHub Repo',
        tasks: [
          ['تخطيط شبكة المعمل المعزولة ورسم مخطط Topology واضح', 'Design isolated lab topology diagram', 'استخدم شبكة داخلية (Host-Only) لعزل المعمل تماماً'],
          ['تثبيت نظام المراقبة (Wazuh أو Splunk) وربط عميل Linux و Windows', 'Deploy SIEM server and connect endpoints', 'تأكد من وصول سجلات تسجيل الدخول والأوامر لحظياً'],
          ['محاكاة محاولات دخول فاشلة وتغيير صلاحيات داخل المعمل فقط', 'Simulate failed logins and privilege events locally', 'احتفظ بوقت تنفيذ كل اختبار لمقارنته بالسجلات'],
          ['بناء قاعدة تنبيه (Alert Rule) لرصد الهجوم المتكرر', 'Create detection alert rules for anomalies', 'اربط كل تنبيه برقم تكتيك MITRE ATT&CK المناسب'],
          ['تحليل حزمة شبكة عبر Wireshark وتوثيق المؤشرات (IOCs)', 'Capture and analyze traffic with Wireshark', 'أضف لقطات شاشة مشروحة توضح الدليل التقني'],
          ['كتابة تقرير معمل احترافي يتضمن خطوات إعادة البناء والوقاية', 'Publish reproducible lab report and mitigations', 'اعرض التوصيات الدفاعية بلغة واضحة يفهمها المدير والتقني'],
        ],
      },
      {
        sort_order: 2,
        level: 'intermediate',
        title_ar: 'تقرير فحص ثغرات تطبيق ويب (OWASP Top 10)',
        title_en: 'Web Vulnerability Audit Report',
        summary_ar: 'إجراء تقييم أمني قانوني على تطبيق تدريبي (مثل Juice Shop) وكتابة تقرير ثغرات بمستوى شركات الأمن السيبراني.',
        summary_en: 'Conduct an authorized assessment against a training app and deliver an executive-grade vulnerability report.',
        goal_ar: 'إظهار إتقانك لمنهجية الفحص وتقييم الخطورة (CVSS) وصياغة حلول برمجية فعالة لكل ثغرة.',
        goal_en: 'Demonstrate structured testing methodology, CVSS risk scoring, PoC evidence, and concrete remediation.',
        estimated_hours: 14,
        suggested_tech: ['Burp Suite', 'OWASP Juice Shop', 'CVSS v3.1', 'Nmap', 'HTTP Analysis'],
        deliverable_type: 'Professional Pentest Report + PoC Write-up',
        tasks: [
          ['تحديد النطاق القانوني وتجهيز بيئة تطبيق تدريبي محلي', 'Define legal scope and spin up training target', 'لا تختبر أي موقع حقيقي بدون إذن خطي صريح أبداً'],
          ['تنفيذ الاستطلاع الأولي ورسم خريطة المسارات ونقاط الـ API', 'Map endpoints, roles, and authentication flows', 'استخدم Burp Suite لتسجيل جميع الطلبات وتصنيفها'],
          ['فحص ثغرات المصادقة والتحكم بالصلاحيات (Broken Access Control)', 'Test authentication and authorization controls', 'جرّب التحقق من IDOR وتغيير المعرفات بين المستخدمين'],
          ['فحص ثغرات الحقن (SQLi / XSS) وتوثيق إثبات المفهوم (PoC)', 'Test injection flaws and capture clean PoCs', 'ارفق الطلب والاستجابة المقتطعة لشرح سبب الثغرة'],
          ['حساب درجة الخطورة لكل ثغرة وفق معيار CVSS وربطها بالـ OWASP', 'Score findings with CVSS and OWASP mapping', 'رتّب الثغرات من الأعلى خطورة إلى الأقل'],
          ['كتابة ملخص تنفيذي وتوصيات إصلاح برمجية قابلة للتنفيذ', 'Author executive summary and code-level fixes', 'تجنب النسخ واللصق؛ اكتب مثال كود آمن لكل إصلاح'],
        ],
      },
      {
        sort_order: 3,
        level: 'advanced',
        title_ar: 'تقارير تحديات CTF والاستجابة للحوادث',
        title_en: 'CTF Write-ups & Incident Response',
        summary_ar: 'سلسلة موثّقة من 5 حلول تحديات CTF مع سيناريو استجابة لحادث أمني يتبع خطوات NIST كاملة.',
        summary_en: 'A curated portfolio of 5 structured CTF write-ups plus a complete NIST-aligned incident response playbook.',
        goal_ar: 'إبراز التفكير التحليلي المنهجي، سرعة التعلم، والقدرة على التوثيق الواضح أمام فرق SOC والـ Red Team.',
        goal_en: 'Highlight methodical problem solving, technical communication, and real-world SOC readiness.',
        estimated_hours: 16,
        suggested_tech: ['TryHackMe / HTB', 'Volatility', 'MITRE ATT&CK', 'NIST IR', 'GitHub Pages'],
        deliverable_type: 'Write-up Portfolio + IR Playbook',
        tasks: [
          ['اختيار 5 تحديات متنوعة (Web، Forensics، Linux، Crypto، Network)', 'Select 5 diverse CTF challenges across categories', 'احرص أن يعكس التنوع شمولية مهاراتك الأساسية'],
          ['حل كل تحدٍ مع حفظ الملاحظات والأوامر والنتائج خطوة بخطوة', 'Solve challenges capturing reproducible steps', 'لا تكتفِ بكتابة العلم (Flag)؛ اشرح لماذا نجحت الخطوة'],
          ['كتابة قوالب Write-up موحدة (الهدف، الأدوات، التحليل، الحل، الدرس المستفاد)', 'Format consistent, recruiter-friendly write-ups', 'أضف فهرساً منظماً وسريع القراءة في مستودع GitHub'],
          ['إعداد سيناريو حادث تصيّد أو برمجية فدية مع خط زمني للأحداث', 'Draft an incident timeline and root-cause analysis', 'اربط كل حدث بمؤشر اختراق (IOC) واضح'],
          ['صياغة خطة احتواء واسترداد وفق إطار NIST', 'Write containment and recovery playbook (NIST)', 'اذكر الإجراءات الفورية خلال أول ساعة ثم خطة الدروس المستفادة'],
          ['مراجعة التقرير لإزالة أي معلومات حساسة ونشره في معرضك', 'Sanitize and publish finalized security showcase', 'أضف ملخصاً باللغة الإنجليزية يسهل مشاركته عالمياً'],
        ],
      },
    ],
  },
  {
    slug: 'web-development',
    sort_order: 3,
    name_ar: 'تطوير الويب',
    name_en: 'Web Development',
    description_ar: 'مشاريع Full-Stack حديثة بـ APIs نظيفة وقواعد بيانات حقيقية ولوحات تحكم تبرز جاهزيتك للوظيفة والعمل الحر.',
    description_en: 'Ship modern full-stack web apps with clean REST APIs, relational databases, authentication, and admin dashboards.',
    icon: 'globe',
    color: '#3B82F6',
    projects: [
      {
        sort_order: 1,
        level: 'beginner',
        title_ar: 'نظام إدارة مهام ومشاريع بـ REST API',
        title_en: 'TaskFlow Full-Stack App',
        summary_ar: 'تطبيق ويب متكامل يتيح إنشاء المشاريع وتوزيع المهام وتتبع حالتها (Kanban) مع تسجيل دخول وصلاحيات.',
        summary_en: 'A full-stack project & task manager featuring Kanban workflows, authentication, filtering, and clean REST APIs.',
        goal_ar: 'إثبات إتقانك لأساسيات تطوير الويب الحديثة: CRUD، المصادقة، العلاقات في قاعدة البيانات، وواجهة متجاوبة.',
        goal_en: 'Prove solid full-stack fundamentals: relational schemas, secure auth, REST design, and responsive UI.',
        estimated_hours: 12,
        suggested_tech: ['Laravel / Node.js', 'MySQL / SQLite', 'REST API', 'Tailwind CSS', 'Git'],
        deliverable_type: 'GitHub Repo + Live Demo',
        tasks: [
          ['تصميم مخطط قاعدة البيانات (Users, Projects, Tasks) والعلاقات', 'Design relational ERD schema and migrations', 'حدد حالات المهمة (To Do, In Progress, Done) بوضوح'],
          ['تطوير نظام التسجيل والدخول الآمن مع حماية المسارات', 'Build secure authentication and route guards', 'استخدم تشفير كلمات المرور وإدارة الجلسات أو التوكن'],
          ['بناء روابط REST API كاملة مع التحقق من صحة المدخلات (Validation)', 'Implement validated REST CRUD endpoints', 'وحّد صيغة الأخطاء ورموز HTTP (200, 201, 400, 404)'],
          ['تصميم واجهة متجاوبة بعرض لوحة مهام (Kanban / List)', 'Build responsive Kanban and list task views', 'اهتم بحالات التحميل والفراغ والرسائل الفورية للمستخدم'],
          ['إضافة البحث والتصفية حسب الأولوية والحالة والموعد النهائي', 'Add search, priority filters, and due dates', 'اجعل التصفية سريعة وسلسة على الجوال وسطح المكتب'],
          ['توثيق الـ API في README ونشر المشروع مع حساب تجريبي', 'Document API endpoints and deploy with demo login', 'وضع بيانات حساب تجريبي يزيد فرص تجربة المدير للمشروع'],
        ],
      },
      {
        sort_order: 2,
        level: 'intermediate',
        title_ar: 'منصة حجز مواعيد وإدارة طوابير',
        title_en: 'Smart Booking & Queue System',
        summary_ar: 'منصة للعيادات والمراكز تمكّن العملاء من حجز موعد وتتبع رقم الدور، مع لوحة تحكم لإدارة المواعيد والإحصائيات.',
        summary_en: 'Appointment booking and live queue tracking platform for clinics and service centers with an admin panel.',
        goal_ar: 'إظهار قدرتك على بناء منتج قابل للبيع (SaaS) يعالج منطق عمل حقيقي مثل منع تضارب المواعيد وتعدد الصلاحيات.',
        goal_en: 'Demonstrate real-world business logic: slot availability, conflict prevention, multi-role access, and reporting.',
        estimated_hours: 16,
        suggested_tech: ['Laravel', 'MySQL', 'Sanctum', 'Tailwind CSS', 'Filament / Dashboard'],
        deliverable_type: 'GitHub Repo + Admin Panel + Demo',
        tasks: [
          ['تحليل منطق العمل وتصميم جداول الخدمات والمواعيد والطوابير', 'Model services, schedules, bookings, and queues', 'امنع حجز نفس الفترة الزمنية مرتين على مستوى القاعدة والكود'],
          ['بناء صفحة حجز سريعة للعميل تعرض الأوقات المتاحة لحظياً', 'Build customer booking flow with live slots', 'أضف إشعار تأكيد فوري مع رقم الدور وتفاصيل الموعد'],
          ['تطوير لوحة تحكم لصاحب العمل لإدارة المواعيد والحضور', 'Create business dashboard for queue management', 'اسمح بتغيير حالة الحجز (بانتظار / جاري / مكتمل / ملغى)'],
          ['إضافة فصل كامل للصلاحيات (عميل / موظف / مدير)', 'Enforce role-based access control (RBAC)', 'اختبر عدم وصول العميل لبيانات أو مسارات الإدارة'],
          ['توليد تقارير مبسطة لعدد الحجوزات اليومية والإيرادات المقدرة', 'Build daily booking and revenue summary cards', 'اعرض أبرز الأوقات ازدحاماً لدعم قرارات صاحب العمل'],
          ['اختبار الحالات الحدية وتوثيق المشروع كدراسة حالة للعمل الحر', 'Test edge cases and publish as freelance case study', 'اشرح كيف يمكن تخصيص النظام لأي عيادة أو مركز خدمات'],
        ],
      },
      {
        sort_order: 3,
        level: 'advanced',
        title_ar: 'متجر مصغّر متعدد التجار مع لوحة تحكم',
        title_en: 'Mini-SaaS Storefront & Admin',
        summary_ar: 'منصة تجارة إلكترونية خفيفة تدعم السلة والطلبات والفواتير القابلة للطباعة وإدارة المخزون لعدة متاجر.',
        summary_en: 'A lightweight multi-tenant storefront supporting cart, order lifecycle, printable invoices, and inventory.',
        goal_ar: 'إثبات جاهزيتك لبناء منتجات SaaS متكاملة بتفاصيل إنتاجية مثل العزل بين المتاجر وإدارة حالات الطلب.',
        goal_en: 'Prove production SaaS readiness: tenant isolation, order state machines, invoices, and analytics.',
        estimated_hours: 20,
        suggested_tech: ['Laravel / Next.js', 'MySQL / PostgreSQL', 'Docker', 'Payments Mock', 'PDF'],
        deliverable_type: 'GitHub Repo + Live Store + Docs',
        tasks: [
          ['تصميم معمارية تعدد التجار (Multi-Tenancy) وعزل بيانات كل متجر', 'Design multi-tenant schema and data isolation', 'تأكد من فلترة جميع الاستعلامات بمعرّف المتجر النشط'],
          ['بناء كتالوج المنتجات مع التصنيفات والصور وحالة المخزون', 'Build product catalog, categories, and stock tracking', 'أضف تنبيهاً تلقائياً عند انخفاض كمية المنتج'],
          ['تطوير سلة التسوق وإتمام الطلب مع محاكاة بوابة دفع آمنة', 'Implement cart and checkout with payment flow', 'أنشئ دورة حياة واضحة لحالة الطلب ومنع الكميات السالبة'],
          ['إصدار فاتورة إلكترونية منظمة قابلة للطباعة والتحميل PDF', 'Generate printable PDF invoice for each order', 'أضف رمزاً مرجعياً وتفاصيل الضريبة أو التوصيل'],
          ['بناء لوحة إحصائيات التاجر لمتابعة المبيعات والمنتجات الأكثر طلباً', 'Create merchant analytics and top-products view', 'حافظ على سرعة الاستجابة مع بيانات تجريبية غنية'],
          ['تجهيز ملف نشر وتوثيق هندسي يشرح المعمارية وقابلية التوسع', 'Write deployment guide and scalability notes', 'أضف خطوات تشغيل سريعة بسطر واحد لسهولة التقييم'],
        ],
      },
    ],
  },
  {
    slug: 'mobile-apps',
    sort_order: 4,
    name_ar: 'تطبيقات الموبايل',
    name_en: 'Mobile Apps',
    description_ar: 'ابنِ تطبيقات جوال سلسة وعصرية باستخدام Flutter مع تخزين محلي وربط API وإشعارات حقيقية.',
    description_en: 'Craft polished cross-platform mobile apps with local persistence, REST integration, clean state, and notifications.',
    icon: 'smartphone',
    color: '#F59E0B',
    projects: [
      {
        sort_order: 1,
        level: 'beginner',
        title_ar: 'تطبيق تتبع المصاريف والميزانية الذكي',
        title_en: 'Smart Expense Tracker App',
        summary_ar: 'تطبيق جوال أنيق لتسجيل الدخل والمصاريف في ثوانٍ مع تصنيفات، تنبيهات ميزانية، ورسوم بيانية شهرية.',
        summary_en: 'A sleek mobile app for rapid expense logging, categories, monthly budget alerts, and spending charts.',
        goal_ar: 'إبراز جودة تصميم الواجهة (UI/UX)، إدارة الحالة النظيفة، والحفظ المحلي السريع دون إنترنت.',
        goal_en: 'Showcase crisp mobile UI/UX, clean state management, and reliable offline-first local storage.',
        estimated_hours: 12,
        suggested_tech: ['Flutter', 'Dart', 'Riverpod / Provider', 'SQLite / Hive', 'fl_chart'],
        deliverable_type: 'GitHub Repo + APK + Screenshots',
        tasks: [
          ['تخطيط الشاشات الأساسية (الرئيسية، إضافة عملية، التقارير، الإعدادات)', 'Wireframe core screens and navigation flow', 'اجعل إضافة أي مصروف تتم بأقل من 3 نقرات'],
          ['إعداد هيكلة مشروع نظيفة وإدارة الحالة (State Management)', 'Set up clean folder structure and state layer', 'افصل طبقة البيانات والمنطق عن شاشات الواجهة'],
          ['تنفيذ قاعدة البيانات المحلية لحفظ العمليات والفئات أوفلاين', 'Implement offline-first local database layer', 'تأكد من عدم ضياع البيانات عند إغلاق التطبيق'],
          ['بناء رسوم بيانية توضح توزيع المصاريف ومقارنة الأشهر', 'Add monthly charts and category breakdown', 'ادعم الوضع الداكن والفاتح لتجربة بصرية راقية'],
          ['إضافة حد ميزانية شهري مع تنبيه بصري عند تجاوز 80%', 'Add budget limits with visual warning indicators', 'اعرض المتبقي اليومي المقترح لتجنب العجز'],
          ['تجهيز نسخة APK وتصوير شاشات احترافية لعرضها في معرضك', 'Build release APK and showcase screenshots', 'التقط صوراً بحجم موحد ووضوح عالٍ لشرح الميزات'],
        ],
      },
      {
        sort_order: 2,
        level: 'intermediate',
        title_ar: 'تطبيق العادات والمذاكرة مع إشعارات',
        title_en: 'Habit & Study Streak App',
        summary_ar: 'تطبيق يساعد الطلاب على بناء عادات يومية ومذاكرة منتظمة عبر مؤقت تركيز (Pomodoro) وعدّاد استمرارية وتذكيرات.',
        summary_en: 'Help students sustain daily habits with a Pomodoro focus timer, streak tracking, and scheduled reminders.',
        goal_ar: 'إثبات قدرتك على التعامل مع الإشعارات المجدولة، المؤقتات في الخلفية، والتحفيز البصري (Gamification).',
        goal_en: 'Demonstrate local notifications, timer reliability, habit analytics, and engaging retention mechanics.',
        estimated_hours: 15,
        suggested_tech: ['Flutter', 'Local Notifications', 'SharedPreferences / Drift', 'Animations', 'RTL'],
        deliverable_type: 'GitHub Repo + APK + Demo Video',
        tasks: [
          ['تصميم نموذج العادة اليومية وخوارزمية حساب الـ Streak بدقة', 'Design habit schema and accurate streak logic', 'عالج تغيير التاريخ وتخطي يوم عطلة أسبوعي اختياري'],
          ['بناء شاشة اليوم التفاعلية مع أنيميشن عند إتمام كل عادة', 'Build daily check-in screen with crisp feedback', 'أضف شريط إنجاز يومي يحفز المستخدم لإكمال القائمة'],
          ['تطوير مؤقت تركيز (Pomodoro) مع جلسات راحة وتقرير يومي', 'Implement Pomodoro timer with session logging', 'احفظ عدد دقائق التركيز الأسبوعية في إحصائيات المستخدم'],
          ['جدولة إشعارات تذكير ذكية ومحلية قابلة للتخصيص', 'Configure customizable local reminder notifications', 'اسمح للمستخدم بتحديد وقت التذكير أو إيقافه بسهولة'],
          ['إضافة عرض تقويم شهري يوضح أيام الالتزام (Heatmap)', 'Create monthly streak heatmap visualization', 'التحفيز البصري من أقوى عوامل الاحتفاظ بالمستخدمين'],
          ['تسجيل فيديو سريع يبرز سلاسة الحركة وتجربة الاستخدام', 'Record short demo video highlighting UX polish', 'ارفق الفيديو والصور في ملف README ومعرضك'],
        ],
      },
      {
        sort_order: 3,
        level: 'advanced',
        title_ar: 'تطبيق خدمات محلي متكامل مع API',
        title_en: 'On-Demand Services Mobile App',
        summary_ar: 'تطبيق متكامل لطلب الخدمات المحلية (صيانة، تنظيف، دروس) مربوط بـ Backend API حقيقي وتتبع حالة الطلب.',
        summary_en: 'A production-style mobile app for booking local services backed by a live REST API and order tracking.',
        goal_ar: 'إظهار قدرتك على بناء منظومة متكاملة (`Flutter + Laravel API`) وهو أعلى نوع مشاريع طلباً في العمل الحر.',
        goal_en: 'Prove end-to-end mobile + API engineering — the highest-demand skillset for freelance delivery.',
        estimated_hours: 20,
        suggested_tech: ['Flutter', 'Laravel REST API', 'Dio', 'Sanctum Auth', 'Firebase Messaging'],
        deliverable_type: 'Flutter Repo + API Repo + Demo',
        tasks: [
          ['تحديد عقد الـ API (Endpoints) وبناء نماذج البيانات (Models)', 'Define API contract and typed data models', 'وحّد التعامل مع التواريخ والأسعار وأكواد الخطأ'],
          ['ربط المصادقة الآمنة وحفظ التوكن باستخدام التخزين المشفر', 'Integrate token auth with secure storage', 'أضف Interceptor لإرفاق التوكن ومعالجة انتهاء الجلسة'],
          ['بناء شاشات تصفح الخدمات والتفاصيل وإتمام الحجز', 'Build service browsing, detail, and booking flow', 'احرص على معالجة ضعف الإنترنت وإعادة المحاولة بلطف'],
          ['إضافة صفحة متابعة حالة الطلب خطوة بخطوة', 'Implement live order status timeline screen', 'وضّح الحالات: جديد ← مقبول ← قيد التنفيذ ← مكتمل'],
          ['تفعيل إشعارات تغيير حالة الطلب وتقييم مقدم الخدمة', 'Add push notifications and service rating modal', 'اختبر السيناريو كاملاً من إنشاء الطلب حتى التقييم'],
          ['توثيق التكامل بين التطبيق والسيرفر ورفعهما كمشروع موثّق', 'Document full-stack integration and publish links', 'أبرز في دراستك التقنية كيف وفرت سرعة وتجربة سلسة'],
        ],
      },
    ],
  },
];

function seedDatabase() {
  const existingTracks = db.prepare('SELECT COUNT(*) AS count FROM tracks').get();
  if (existingTracks && existingTracks.count > 0) {
    return { seeded: false };
  }

  const insertTrack = db.prepare(`
    INSERT INTO tracks (slug, sort_order, name_ar, name_en, description_ar, description_en, icon, color)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertProject = db.prepare(`
    INSERT INTO project_templates
      (track_id, sort_order, level, title_ar, title_en, summary_ar, summary_en, goal_ar, goal_en, estimated_hours, suggested_tech, deliverable_type)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertTask = db.prepare(`
    INSERT INTO project_tasks (project_template_id, sort_order, title_ar, title_en, hint_ar)
    VALUES (?, ?, ?, ?, ?)
  `);

  const trackIdBySlug = {};
  const projectIdsBySlug = {};

  for (const t of TRACKS_DATA) {
    const trackResult = insertTrack.run(
      t.slug,
      t.sort_order,
      t.name_ar,
      t.name_en,
      t.description_ar,
      t.description_en,
      t.icon,
      t.color
    );
    const trackId = Number(trackResult.lastInsertRowid);
    trackIdBySlug[t.slug] = trackId;
    projectIdsBySlug[t.slug] = [];

    for (const p of t.projects) {
      const projResult = insertProject.run(
        trackId,
        p.sort_order,
        p.level,
        p.title_ar,
        p.title_en,
        p.summary_ar,
        p.summary_en,
        p.goal_ar,
        p.goal_en,
        p.estimated_hours,
        JSON.stringify(p.suggested_tech),
        p.deliverable_type
      );
      const projId = Number(projResult.lastInsertRowid);
      projectIdsBySlug[t.slug].push(projId);

      p.tasks.forEach((task, idx) => {
        insertTask.run(projId, idx + 1, task[0], task[1], task[2]);
      });
    }
  }

  // Seed Demo Admin User (Mazen)
  const today = new Date().toISOString().slice(0, 10);
  const demoUserResult = db
    .prepare(`
      INSERT INTO users (
        name, name_en, username, email, password_hash, role,
        headline_ar, headline_en, bio_ar, bio_en,
        github_url, linkedin_url, website_url,
        active_track_id, streak_count, last_active_date, theme_preference
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      'مازن العتيبي',
      'Mazen Al-Otaibi',
      'mazen',
      'demo@masarak.app',
      hashPassword('demo1234'),
      'admin',
      'خريج تقنية معلومات • مطوّر تطبيقات ذكاء اصطناعي وأمن سيبراني',
      'IT Graduate • AI Applications & Cybersecurity Builder',
      'أبني حلولاً عملية تجمع بين تطبيقات الذكاء الاصطناعي والأمن السيبراني وتطوير الويب والموبايل. أؤمن بأن أفضل طريقة لإثبات المهارة هي المشاريع المكتملة والموثّقة بوضوح.',
      'Building practical products across AI engineering, cybersecurity labs, web APIs, and mobile apps. Focused on shipping documented, real-world software that speaks for itself.',
      'https://github.com/mazen-dev',
      'https://linkedin.com/in/mazen-dev',
      'https://masarak.app/@mazen',
      trackIdBySlug['ai-engineering'],
      7,
      today,
      'dark'
    );
  const demoUserId = Number(demoUserResult.lastInsertRowid);

  // Completed project 1: AI PDF Assistant
  const aiProj1Id = projectIdsBySlug['ai-engineering'][0];
  const aiProj1Tasks = db
    .prepare('SELECT id FROM project_tasks WHERE project_template_id = ? ORDER BY sort_order')
    .all(aiProj1Id);
  const insertProgress = db.prepare(`
    INSERT OR REPLACE INTO user_task_progress (user_id, project_task_id, is_done, completed_at)
    VALUES (?, ?, ?, datetime('now'))
  `);
  for (const tk of aiProj1Tasks) {
    insertProgress.run(demoUserId, tk.id, 1);
  }

  db.prepare(`
    INSERT INTO user_projects (
      user_id, project_template_id, track_id, status,
      custom_title_ar, custom_title_en, raw_notes,
      case_study_ar, case_study_en, cv_bullets_ar, cv_bullets_en,
      github_url, demo_url, tech_stack, cover_image, is_public, verified_at
    ) VALUES (?, ?, ?, 'completed', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, datetime('now', '-5 days'))
  `).run(
    demoUserId,
    aiProj1Id,
    trackIdBySlug['ai-engineering'],
    'مساعد ذكي لتحليل ملفات PDF',
    'Smart PDF Q&A Assistant (RAG)',
    'بنيت النظام مع دعم اللغة العربية واستخراج أرقام الصفحات بدقة لتقليل هلوسة النموذج في مذكرات الجامعة.',
    'في إطار مسار الذكاء الاصطناعي، قمت بتصميم وبناء «مساعد ذكي لتحليل ملفات PDF» لمعالجة تحدي البحث البطيء داخل المراجع والملفات الطويلة.\n\nاعتمد الحل على خط معالجة متكامل يشمل تقسيم النصوص العربية والإنجليزية بذكاء، وتوليد التضمينات الدلالية، وحفظها في قاعدة متجهات مع ربط كل إجابة برقم الصفحة والمقطع الأصلي لتقليل الهلوسة.\n\nأثبت النظام دقة استرجاع عالية عبر اختبارات عملية على 3 ملفات مختلفة مع واجهة محادثة سريعة وموثقة بالكامل.',
    'As part of the AI Engineering track, I built a Smart PDF Q&A Assistant to eliminate manual searching across lengthy technical manuals and study documents.\n\nThe pipeline combines Arabic/English-aware text chunking, semantic embeddings, and vector similarity search with strictly grounded prompting that cites exact source pages to minimize hallucinations.\n\nValidated across multiple real-world PDFs, the assistant delivers accurate, traceable answers inside a responsive chat interface ready for recruiter review.',
    JSON.stringify([
      'تطوير مساعد ذكي بتقنية RAG لقراءة ملفات PDF العربية والإنجليزية وتقديم إجابات موثقة بأرقام الصفحات.',
      'بناء واجهة FastAPI وخط معالجة متجهات (Vector Search) قلّص زمن البحث داخل المراجع الكبيرة بنسبة ملحوظة.',
      'تطبيق استراتيجية Prompt مقيدة بالمصدر للحد من هلوسة النماذج اللغوية وتوثيق النتائج باختبارات عملية.',
    ]),
    JSON.stringify([
      'Engineered a bilingual RAG PDF assistant with grounded prompting and exact page-level citations to reduce LLM hallucinations.',
      'Built a FastAPI backend integrating document chunking, semantic embeddings, and vector search for sub-second retrieval.',
      'Validated answer faithfulness across diverse technical PDFs and delivered clean architecture docs with live demo views.',
    ]),
    'https://github.com/mazen-dev/smart-pdf-rag',
    'https://pdf-rag-demo.masarak.app',
    JSON.stringify(['Python', 'FastAPI', 'Gemini API', 'ChromaDB', 'RAG']),
    '/icons/cover-ai-pdf.svg'
  );

  // Completed project 2: Cybersecurity Home Lab
  const cyberProj1Id = projectIdsBySlug['cybersecurity'][0];
  const cyberProj1Tasks = db
    .prepare('SELECT id FROM project_tasks WHERE project_template_id = ? ORDER BY sort_order')
    .all(cyberProj1Id);
  for (const tk of cyberProj1Tasks) {
    insertProgress.run(demoUserId, tk.id, 1);
  }

  db.prepare(`
    INSERT INTO user_projects (
      user_id, project_template_id, track_id, status,
      custom_title_ar, custom_title_en, raw_notes,
      case_study_ar, case_study_en, cv_bullets_ar, cv_bullets_en,
      github_url, demo_url, tech_stack, cover_image, is_public, verified_at
    ) VALUES (?, ?, ?, 'completed', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, datetime('now', '-2 days'))
  `).run(
    demoUserId,
    cyberProj1Id,
    trackIdBySlug['cybersecurity'],
    'بناء وتوثيق معمل أمن سيبراني منزلي',
    'Home Security Lab & SIEM Report',
    'أعددت شبكة افتراضية معزولة وربطت أجهزة Linux و Windows بنظام Wazuh لرصد محاولات التخمين وتحليل الحزم بـ Wireshark.',
    'في مسار الأمن السيبراني، أنشأت معملاً منزلياً معزولاً يحاكي بيئة مراقبة حقيقية لفرق SOC باستخدام Wazuh SIEM وأجهزة افتراضية متنوعة.\n\nتم تنفيذ سيناريوهات محاكاة آمنة لمحاولات تسجيل الدخول المتكررة وتصعيد الصلاحيات، مع بناء قواعد تنبيه مرتبطة بإطار MITRE ATT&CK وتحليل حركة الشبكة باستخدام Wireshark.\n\nتُوّج المشروع بتقرير دفاعي قابل لإعادة البناء يوضح خطوات الإعداد والأدلة التقنية وتوصيات الحماية العملية.',
    'Within the Cybersecurity track, I deployed an isolated virtual SOC lab powered by Wazuh SIEM across Linux and Windows endpoints.\n\nSimulated controlled brute-force and privilege-change scenarios, authored MITRE ATT&CK-mapped detection rules, and validated network IOCs using Wireshark packet captures.\n\nDelivered a reproducible lab report detailing topology, log analysis evidence, and prioritized defensive hardening steps.',
    JSON.stringify([
      'إنشاء معمل أمن سيبراني منزلي معزول وربط أنظمة Linux و Windows بنظام مراقبة Wazuh SIEM.',
      'صياغة قواعد تنبيه مخصصة مربوطة بتكتيكات MITRE ATT&CK لرصد محاولات الدخول الفاشلة وتغيّر الصلاحيات.',
      'تحليل حزم الشبكة عبر Wireshark وإعداد تقرير دفاعي شامل يوثق مؤشرات الاختراق وخطوات المعالجة.',
    ]),
    JSON.stringify([
      'Deployed an isolated multi-OS SOC home lab integrating Wazuh SIEM for centralized log monitoring and alerting.',
      'Authored custom detection rules mapped to MITRE ATT&CK tactics for brute-force and privilege-change events.',
      'Captured and analyzed packet evidence in Wireshark, delivering a reproducible incident and hardening report.',
    ]),
    'https://github.com/mazen-dev/soc-home-lab-wazuh',
    'https://github.com/mazen-dev/soc-home-lab-wazuh/blob/main/REPORT.md',
    JSON.stringify(['Wazuh SIEM', 'Linux', 'Wireshark', 'MITRE ATT&CK', 'VirtualBox']),
    '/icons/cover-cyber-lab.svg'
  );

  // In-progress project 3: AI Sentiment Analyzer (3/6 tasks done)
  const aiProj2Id = projectIdsBySlug['ai-engineering'][1];
  const aiProj2Tasks = db
    .prepare('SELECT id FROM project_tasks WHERE project_template_id = ? ORDER BY sort_order')
    .all(aiProj2Id);
  aiProj2Tasks.slice(0, 3).forEach((tk) => {
    insertProgress.run(demoUserId, tk.id, 1);
  });

  db.prepare(`
    INSERT INTO user_projects (
      user_id, project_template_id, track_id, status,
      custom_title_ar, custom_title_en, raw_notes,
      github_url, tech_stack, cover_image, is_public
    ) VALUES (?, ?, ?, 'in_progress', ?, ?, ?, ?, ?, ?, 0)
  `).run(
    demoUserId,
    aiProj2Id,
    trackIdBySlug['ai-engineering'],
    'محلل مشاعر وآراء العملاء بالذكاء الاصطناعي',
    'AI Customer Sentiment Analyzer',
    'أنهيت تنظيف البيانات وبناء برومبت JSON المنظم وتبقى بناء الرسوم البيانية واختبار الدقة.',
    'https://github.com/mazen-dev/ai-sentiment-analyzer',
    JSON.stringify(['Python', 'Gemini API', 'Pandas', 'Chart.js']),
    '/icons/cover-ai-sentiment.svg'
  );

  return { seeded: true };
}

module.exports = {
  seedDatabase,
};
