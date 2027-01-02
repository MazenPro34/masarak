/* Masarak v2.0 — Standalone Browser API Layer (GitHub Pages & Capacitor Android APK) */
(function () {
  'use strict';

  var STORE_KEY = 'masarak_store_v2';
  var TOKEN_KEY = 'masarak_token';
  var SEED = {"tracks":[{"id":1,"slug":"ai-engineering","sort_order":1,"name_ar":"الذكاء الاصطناعي","name_en":"AI Engineering","description_ar":"ابنِ تطبيقات ذكاء اصطناعي عملية تشمل أنظمة RAG وتحليل البيانات والوكلاء الأذكياء لتثبت مهارتك أمام الشركات.","description_en":"Build real-world AI applications including RAG assistants, sentiment engines, and autonomous workflow agents.","icon":"sparkles","color":"#8B5CF6","created_at":"2026-12-31 23:00:10"},{"id":2,"slug":"cybersecurity","sort_order":2,"name_ar":"الأمن السيبراني","name_en":"Cybersecurity","description_ar":"وثّق مهاراتك العملية عبر معامل منزلية، تقارير فحص ثغرات OWASP، وحلول تحديات CTF احترافية.","description_en":"Showcase hands-on defense and offense through documented home labs, OWASP audit reports, and CTF write-ups.","icon":"shield","color":"#10B981","created_at":"2026-12-31 23:00:10"},{"id":3,"slug":"web-development","sort_order":3,"name_ar":"تطوير الويب","name_en":"Web Development","description_ar":"مشاريع Full-Stack حديثة بـ APIs نظيفة وقواعد بيانات حقيقية ولوحات تحكم تبرز جاهزيتك للوظيفة والعمل الحر.","description_en":"Ship modern full-stack web apps with clean REST APIs, relational databases, authentication, and admin dashboards.","icon":"globe","color":"#3B82F6","created_at":"2026-12-31 23:00:10"},{"id":4,"slug":"mobile-apps","sort_order":4,"name_ar":"تطبيقات الموبايل","name_en":"Mobile Apps","description_ar":"ابنِ تطبيقات جوال سلسة وعصرية باستخدام Flutter مع تخزين محلي وربط API وإشعارات حقيقية.","description_en":"Craft polished cross-platform mobile apps with local persistence, REST integration, clean state, and notifications.","icon":"smartphone","color":"#F59E0B","created_at":"2026-12-31 23:00:10"}],"project_templates":[{"id":1,"track_id":1,"sort_order":1,"level":"beginner","title_ar":"مساعد ذكي لتحليل ملفات PDF","title_en":"Smart PDF Q&A Assistant (RAG)","summary_ar":"تطبيق يتيح للمستخدم رفع ملفات PDF وطرح أسئلة عليها ليحصل على إجابات دقيقة مع ذكر المصدر ورقم الصفحة.","summary_en":"An intelligent assistant allowing users to upload PDFs and ask grounded questions with exact page citations.","goal_ar":"إثبات قدرتك على بناء خط معالجة نصوص متكامل (Chunking + Embeddings + Retrieval) وتقديم واجهة محادثة نظيفة.","goal_en":"Demonstrate mastery of document chunking, embeddings, semantic retrieval, and grounded LLM prompting.","estimated_hours":10,"suggested_tech":"[\"Python\",\"FastAPI\",\"OpenAI / Gemini API\",\"Vector DB\",\"HTML/CSS\"]","deliverable_type":"GitHub Repo + Live Demo"},{"id":4,"track_id":2,"sort_order":1,"level":"beginner","title_ar":"بناء وتوثيق معمل أمن سيبراني منزلي","title_en":"Home Security Lab & SIEM Report","summary_ar":"إعداد شبكة افتراضية معزولة تضم جهاز مراقبة SIEM وتحليل هجمات محاكاة في بيئة آمنة وموثقة بالكامل.","summary_en":"Deploy an isolated virtual lab with a SIEM collector, simulate safe attacks, and author a detection report.","goal_ar":"إثبات قدرتك العملية على فهم الشبكات، قراءة السجلات (Logs)، وبناء قواعد كشف أساسية بدلاً من الحفظ النظري.","goal_en":"Prove practical networking, log analysis, and detection engineering skills with reproducible documentation.","estimated_hours":12,"suggested_tech":"[\"VirtualBox / VMware\",\"Wazuh / Splunk\",\"Linux\",\"Wireshark\",\"Markdown\"]","deliverable_type":"Lab Report PDF + GitHub Repo"},{"id":7,"track_id":3,"sort_order":1,"level":"beginner","title_ar":"نظام إدارة مهام ومشاريع بـ REST API","title_en":"TaskFlow Full-Stack App","summary_ar":"تطبيق ويب متكامل يتيح إنشاء المشاريع وتوزيع المهام وتتبع حالتها (Kanban) مع تسجيل دخول وصلاحيات.","summary_en":"A full-stack project & task manager featuring Kanban workflows, authentication, filtering, and clean REST APIs.","goal_ar":"إثبات إتقانك لأساسيات تطوير الويب الحديثة: CRUD، المصادقة، العلاقات في قاعدة البيانات، وواجهة متجاوبة.","goal_en":"Prove solid full-stack fundamentals: relational schemas, secure auth, REST design, and responsive UI.","estimated_hours":12,"suggested_tech":"[\"Laravel / Node.js\",\"MySQL / SQLite\",\"REST API\",\"Tailwind CSS\",\"Git\"]","deliverable_type":"GitHub Repo + Live Demo"},{"id":10,"track_id":4,"sort_order":1,"level":"beginner","title_ar":"تطبيق تتبع المصاريف والميزانية الذكي","title_en":"Smart Expense Tracker App","summary_ar":"تطبيق جوال أنيق لتسجيل الدخل والمصاريف في ثوانٍ مع تصنيفات، تنبيهات ميزانية، ورسوم بيانية شهرية.","summary_en":"A sleek mobile app for rapid expense logging, categories, monthly budget alerts, and spending charts.","goal_ar":"إبراز جودة تصميم الواجهة (UI/UX)، إدارة الحالة النظيفة، والحفظ المحلي السريع دون إنترنت.","goal_en":"Showcase crisp mobile UI/UX, clean state management, and reliable offline-first local storage.","estimated_hours":12,"suggested_tech":"[\"Flutter\",\"Dart\",\"Riverpod / Provider\",\"SQLite / Hive\",\"fl_chart\"]","deliverable_type":"GitHub Repo + APK + Screenshots"},{"id":2,"track_id":1,"sort_order":2,"level":"intermediate","title_ar":"محلل مشاعر وآراء العملاء بالذكاء الاصطناعي","title_en":"AI Customer Sentiment Analyzer","summary_ar":"منصة تحلل تقييمات العملاء وتصنّفها (إيجابي / محايد / سلبي) مع استخراج أبرز الشكاوى وتقارير بصرية فورية.","summary_en":"Analyze customer reviews at scale, classify sentiment, cluster complaints, and render executive dashboards.","goal_ar":"إبراز مهاراتك في التعامل مع البيانات الحقيقية، التصنيف المنظم (Structured JSON)، وعرض الرؤى لمتخذي القرار.","goal_en":"Showcase structured LLM outputs, batch data pipelines, and actionable analytics visualization.","estimated_hours":14,"suggested_tech":"[\"Python\",\"Gemini API\",\"Pandas\",\"Chart.js\",\"REST API\"]","deliverable_type":"GitHub Repo + Analytics Dashboard"},{"id":5,"track_id":2,"sort_order":2,"level":"intermediate","title_ar":"تقرير فحص ثغرات تطبيق ويب (OWASP Top 10)","title_en":"Web Vulnerability Audit Report","summary_ar":"إجراء تقييم أمني قانوني على تطبيق تدريبي (مثل Juice Shop) وكتابة تقرير ثغرات بمستوى شركات الأمن السيبراني.","summary_en":"Conduct an authorized assessment against a training app and deliver an executive-grade vulnerability report.","goal_ar":"إظهار إتقانك لمنهجية الفحص وتقييم الخطورة (CVSS) وصياغة حلول برمجية فعالة لكل ثغرة.","goal_en":"Demonstrate structured testing methodology, CVSS risk scoring, PoC evidence, and concrete remediation.","estimated_hours":14,"suggested_tech":"[\"Burp Suite\",\"OWASP Juice Shop\",\"CVSS v3.1\",\"Nmap\",\"HTTP Analysis\"]","deliverable_type":"Professional Pentest Report + PoC Write-up"},{"id":8,"track_id":3,"sort_order":2,"level":"intermediate","title_ar":"منصة حجز مواعيد وإدارة طوابير","title_en":"Smart Booking & Queue System","summary_ar":"منصة للعيادات والمراكز تمكّن العملاء من حجز موعد وتتبع رقم الدور، مع لوحة تحكم لإدارة المواعيد والإحصائيات.","summary_en":"Appointment booking and live queue tracking platform for clinics and service centers with an admin panel.","goal_ar":"إظهار قدرتك على بناء منتج قابل للبيع (SaaS) يعالج منطق عمل حقيقي مثل منع تضارب المواعيد وتعدد الصلاحيات.","goal_en":"Demonstrate real-world business logic: slot availability, conflict prevention, multi-role access, and reporting.","estimated_hours":16,"suggested_tech":"[\"Laravel\",\"MySQL\",\"Sanctum\",\"Tailwind CSS\",\"Filament / Dashboard\"]","deliverable_type":"GitHub Repo + Admin Panel + Demo"},{"id":11,"track_id":4,"sort_order":2,"level":"intermediate","title_ar":"تطبيق العادات والمذاكرة مع إشعارات","title_en":"Habit & Study Streak App","summary_ar":"تطبيق يساعد الطلاب على بناء عادات يومية ومذاكرة منتظمة عبر مؤقت تركيز (Pomodoro) وعدّاد استمرارية وتذكيرات.","summary_en":"Help students sustain daily habits with a Pomodoro focus timer, streak tracking, and scheduled reminders.","goal_ar":"إثبات قدرتك على التعامل مع الإشعارات المجدولة، المؤقتات في الخلفية، والتحفيز البصري (Gamification).","goal_en":"Demonstrate local notifications, timer reliability, habit analytics, and engaging retention mechanics.","estimated_hours":15,"suggested_tech":"[\"Flutter\",\"Local Notifications\",\"SharedPreferences / Drift\",\"Animations\",\"RTL\"]","deliverable_type":"GitHub Repo + APK + Demo Video"},{"id":3,"track_id":1,"sort_order":3,"level":"advanced","title_ar":"وكيل ذكي لإدارة الاجتماعات والمهام","title_en":"AI Meeting & Action Agent","summary_ar":"وكيل ذكاء اصطناعي يحوّل تفريغ الاجتماعات إلى ملخص تنفيذي، قائمة مهام محددة المسؤوليات والمواعيد، ومسودة متابعة.","summary_en":"An agentic workflow turning raw meeting transcripts into summaries, assigned action items, and follow-up drafts.","goal_ar":"إظهار قدرتك على بناء Agent متعدد الخطوات مع أدوات (Function Calling) وتقييم جودة المخرجات.","goal_en":"Demonstrate multi-step agent orchestration, tool calling, and structured human-in-the-loop review.","estimated_hours":18,"suggested_tech":"[\"Python\",\"LLM Tool Calling\",\"Node.js / FastAPI\",\"SQLite\",\"Tailwind CSS\"]","deliverable_type":"GitHub Repo + Architecture Diagram + Demo"},{"id":6,"track_id":2,"sort_order":3,"level":"advanced","title_ar":"تقارير تحديات CTF والاستجابة للحوادث","title_en":"CTF Write-ups & Incident Response","summary_ar":"سلسلة موثّقة من 5 حلول تحديات CTF مع سيناريو استجابة لحادث أمني يتبع خطوات NIST كاملة.","summary_en":"A curated portfolio of 5 structured CTF write-ups plus a complete NIST-aligned incident response playbook.","goal_ar":"إبراز التفكير التحليلي المنهجي، سرعة التعلم، والقدرة على التوثيق الواضح أمام فرق SOC والـ Red Team.","goal_en":"Highlight methodical problem solving, technical communication, and real-world SOC readiness.","estimated_hours":16,"suggested_tech":"[\"TryHackMe / HTB\",\"Volatility\",\"MITRE ATT&CK\",\"NIST IR\",\"GitHub Pages\"]","deliverable_type":"Write-up Portfolio + IR Playbook"},{"id":9,"track_id":3,"sort_order":3,"level":"advanced","title_ar":"متجر مصغّر متعدد التجار مع لوحة تحكم","title_en":"Mini-SaaS Storefront & Admin","summary_ar":"منصة تجارة إلكترونية خفيفة تدعم السلة والطلبات والفواتير القابلة للطباعة وإدارة المخزون لعدة متاجر.","summary_en":"A lightweight multi-tenant storefront supporting cart, order lifecycle, printable invoices, and inventory.","goal_ar":"إثبات جاهزيتك لبناء منتجات SaaS متكاملة بتفاصيل إنتاجية مثل العزل بين المتاجر وإدارة حالات الطلب.","goal_en":"Prove production SaaS readiness: tenant isolation, order state machines, invoices, and analytics.","estimated_hours":20,"suggested_tech":"[\"Laravel / Next.js\",\"MySQL / PostgreSQL\",\"Docker\",\"Payments Mock\",\"PDF\"]","deliverable_type":"GitHub Repo + Live Store + Docs"},{"id":12,"track_id":4,"sort_order":3,"level":"advanced","title_ar":"تطبيق خدمات محلي متكامل مع API","title_en":"On-Demand Services Mobile App","summary_ar":"تطبيق متكامل لطلب الخدمات المحلية (صيانة، تنظيف، دروس) مربوط بـ Backend API حقيقي وتتبع حالة الطلب.","summary_en":"A production-style mobile app for booking local services backed by a live REST API and order tracking.","goal_ar":"إظهار قدرتك على بناء منظومة متكاملة (`Flutter + Laravel API`) وهو أعلى نوع مشاريع طلباً في العمل الحر.","goal_en":"Prove end-to-end mobile + API engineering — the highest-demand skillset for freelance delivery.","estimated_hours":20,"suggested_tech":"[\"Flutter\",\"Laravel REST API\",\"Dio\",\"Sanctum Auth\",\"Firebase Messaging\"]","deliverable_type":"Flutter Repo + API Repo + Demo"}],"project_tasks":[{"id":1,"project_template_id":1,"sort_order":1,"title_ar":"تحديد بنية المشروع وتجهيز بيئة التطوير ومفتاح الـ API","title_en":"Set up project architecture and API configuration","hint_ar":"استخدم ملف .env لحفظ المفاتيح بأمان وعدم رفعها على GitHub"},{"id":7,"project_template_id":2,"sort_order":1,"title_ar":"تجهيز مجموعة بيانات تقييمات عملاء (CSV) وتنظيفها","title_en":"Prepare and clean a customer reviews CSV dataset","hint_ar":"تأكد من دعم النصوص العربية والإنجليزية بدون تشويه للترميز"},{"id":13,"project_template_id":3,"sort_order":1,"title_ar":"رسم مخطط تدفق الوكيل وتحديد الأدوات (Tools) المتاحة له","title_en":"Design agent workflow diagram and tool schemas","hint_ar":"حدد أداة لاستخراج المهام وأخرى لإنشاء ملخص تنفيذي وثالثة لصياغة البريد"},{"id":19,"project_template_id":4,"sort_order":1,"title_ar":"تخطيط شبكة المعمل المعزولة ورسم مخطط Topology واضح","title_en":"Design isolated lab topology diagram","hint_ar":"استخدم شبكة داخلية (Host-Only) لعزل المعمل تماماً"},{"id":25,"project_template_id":5,"sort_order":1,"title_ar":"تحديد النطاق القانوني وتجهيز بيئة تطبيق تدريبي محلي","title_en":"Define legal scope and spin up training target","hint_ar":"لا تختبر أي موقع حقيقي بدون إذن خطي صريح أبداً"},{"id":31,"project_template_id":6,"sort_order":1,"title_ar":"اختيار 5 تحديات متنوعة (Web، Forensics، Linux، Crypto، Network)","title_en":"Select 5 diverse CTF challenges across categories","hint_ar":"احرص أن يعكس التنوع شمولية مهاراتك الأساسية"},{"id":37,"project_template_id":7,"sort_order":1,"title_ar":"تصميم مخطط قاعدة البيانات (Users, Projects, Tasks) والعلاقات","title_en":"Design relational ERD schema and migrations","hint_ar":"حدد حالات المهمة (To Do, In Progress, Done) بوضوح"},{"id":43,"project_template_id":8,"sort_order":1,"title_ar":"تحليل منطق العمل وتصميم جداول الخدمات والمواعيد والطوابير","title_en":"Model services, schedules, bookings, and queues","hint_ar":"امنع حجز نفس الفترة الزمنية مرتين على مستوى القاعدة والكود"},{"id":49,"project_template_id":9,"sort_order":1,"title_ar":"تصميم معمارية تعدد التجار (Multi-Tenancy) وعزل بيانات كل متجر","title_en":"Design multi-tenant schema and data isolation","hint_ar":"تأكد من فلترة جميع الاستعلامات بمعرّف المتجر النشط"},{"id":55,"project_template_id":10,"sort_order":1,"title_ar":"تخطيط الشاشات الأساسية (الرئيسية، إضافة عملية، التقارير، الإعدادات)","title_en":"Wireframe core screens and navigation flow","hint_ar":"اجعل إضافة أي مصروف تتم بأقل من 3 نقرات"},{"id":61,"project_template_id":11,"sort_order":1,"title_ar":"تصميم نموذج العادة اليومية وخوارزمية حساب الـ Streak بدقة","title_en":"Design habit schema and accurate streak logic","hint_ar":"عالج تغيير التاريخ وتخطي يوم عطلة أسبوعي اختياري"},{"id":67,"project_template_id":12,"sort_order":1,"title_ar":"تحديد عقد الـ API (Endpoints) وبناء نماذج البيانات (Models)","title_en":"Define API contract and typed data models","hint_ar":"وحّد التعامل مع التواريخ والأسعار وأكواد الخطأ"},{"id":2,"project_template_id":1,"sort_order":2,"title_ar":"بناء خدمة استخراج النص من ملفات PDF وتقسيمه لمقاطع (Chunks)","title_en":"Build PDF text extraction and smart chunking","hint_ar":"احتفظ برقم الصفحة مع كل مقطع لتتمكن من ذكر المصدر لاحقاً"},{"id":8,"project_template_id":2,"sort_order":2,"title_ar":"تصميم برومبت يعيد مخرجات JSON منظمة (الشعور، الثقة، الفئة)","title_en":"Design structured JSON classification prompt","hint_ar":"اطلب أيضاً استخراج جملة ملخصة لكل شكوى متكررة"},{"id":14,"project_template_id":3,"sort_order":2,"title_ar":"بناء وحدة استقبال النص أو تفريغ الصوت وتنسيق المتحدثين","title_en":"Build transcript ingestion and speaker parsing","hint_ar":"أضف عينات اجتماعات جاهزة لتسهيل اختبار المقيمين"},{"id":20,"project_template_id":4,"sort_order":2,"title_ar":"تثبيت نظام المراقبة (Wazuh أو Splunk) وربط عميل Linux و Windows","title_en":"Deploy SIEM server and connect endpoints","hint_ar":"تأكد من وصول سجلات تسجيل الدخول والأوامر لحظياً"},{"id":26,"project_template_id":5,"sort_order":2,"title_ar":"تنفيذ الاستطلاع الأولي ورسم خريطة المسارات ونقاط الـ API","title_en":"Map endpoints, roles, and authentication flows","hint_ar":"استخدم Burp Suite لتسجيل جميع الطلبات وتصنيفها"},{"id":32,"project_template_id":6,"sort_order":2,"title_ar":"حل كل تحدٍ مع حفظ الملاحظات والأوامر والنتائج خطوة بخطوة","title_en":"Solve challenges capturing reproducible steps","hint_ar":"لا تكتفِ بكتابة العلم (Flag)؛ اشرح لماذا نجحت الخطوة"},{"id":38,"project_template_id":7,"sort_order":2,"title_ar":"تطوير نظام التسجيل والدخول الآمن مع حماية المسارات","title_en":"Build secure authentication and route guards","hint_ar":"استخدم تشفير كلمات المرور وإدارة الجلسات أو التوكن"},{"id":44,"project_template_id":8,"sort_order":2,"title_ar":"بناء صفحة حجز سريعة للعميل تعرض الأوقات المتاحة لحظياً","title_en":"Build customer booking flow with live slots","hint_ar":"أضف إشعار تأكيد فوري مع رقم الدور وتفاصيل الموعد"},{"id":50,"project_template_id":9,"sort_order":2,"title_ar":"بناء كتالوج المنتجات مع التصنيفات والصور وحالة المخزون","title_en":"Build product catalog, categories, and stock tracking","hint_ar":"أضف تنبيهاً تلقائياً عند انخفاض كمية المنتج"},{"id":56,"project_template_id":10,"sort_order":2,"title_ar":"إعداد هيكلة مشروع نظيفة وإدارة الحالة (State Management)","title_en":"Set up clean folder structure and state layer","hint_ar":"افصل طبقة البيانات والمنطق عن شاشات الواجهة"},{"id":62,"project_template_id":11,"sort_order":2,"title_ar":"بناء شاشة اليوم التفاعلية مع أنيميشن عند إتمام كل عادة","title_en":"Build daily check-in screen with crisp feedback","hint_ar":"أضف شريط إنجاز يومي يحفز المستخدم لإكمال القائمة"},{"id":68,"project_template_id":12,"sort_order":2,"title_ar":"ربط المصادقة الآمنة وحفظ التوكن باستخدام التخزين المشفر","title_en":"Integrate token auth with secure storage","hint_ar":"أضف Interceptor لإرفاق التوكن ومعالجة انتهاء الجلسة"},{"id":3,"project_template_id":1,"sort_order":3,"title_ar":"توليد التضمينات (Embeddings) وتخزينها في قاعدة متجهات","title_en":"Generate embeddings and index in a vector store","hint_ar":"يمكنك البدء بـ ChromaDB أو FAISS أو SQLite-VSS"},{"id":9,"project_template_id":2,"sort_order":3,"title_ar":"بناء معالج دفعات (Batch Pipeline) مع معالجة الأخطاء وإعادة المحاولة","title_en":"Implement resilient batch processing pipeline","hint_ar":"أضف حفظاً مؤقتاً حتى لا تعيد تحليل الصفوف المنجزة"},{"id":15,"project_template_id":3,"sort_order":3,"title_ar":"تطبيق استدعاء الأدوات (Function Calling) مع التحقق من صحة المدخلات","title_en":"Implement validated tool calling and retries","hint_ar":"استخدم مخطط تحقق صارم قبل حفظ أي مهمة في قاعدة البيانات"},{"id":21,"project_template_id":4,"sort_order":3,"title_ar":"محاكاة محاولات دخول فاشلة وتغيير صلاحيات داخل المعمل فقط","title_en":"Simulate failed logins and privilege events locally","hint_ar":"احتفظ بوقت تنفيذ كل اختبار لمقارنته بالسجلات"},{"id":27,"project_template_id":5,"sort_order":3,"title_ar":"فحص ثغرات المصادقة والتحكم بالصلاحيات (Broken Access Control)","title_en":"Test authentication and authorization controls","hint_ar":"جرّب التحقق من IDOR وتغيير المعرفات بين المستخدمين"},{"id":33,"project_template_id":6,"sort_order":3,"title_ar":"كتابة قوالب Write-up موحدة (الهدف، الأدوات، التحليل، الحل، الدرس المستفاد)","title_en":"Format consistent, recruiter-friendly write-ups","hint_ar":"أضف فهرساً منظماً وسريع القراءة في مستودع GitHub"},{"id":39,"project_template_id":7,"sort_order":3,"title_ar":"بناء روابط REST API كاملة مع التحقق من صحة المدخلات (Validation)","title_en":"Implement validated REST CRUD endpoints","hint_ar":"وحّد صيغة الأخطاء ورموز HTTP (200, 201, 400, 404)"},{"id":45,"project_template_id":8,"sort_order":3,"title_ar":"تطوير لوحة تحكم لصاحب العمل لإدارة المواعيد والحضور","title_en":"Create business dashboard for queue management","hint_ar":"اسمح بتغيير حالة الحجز (بانتظار / جاري / مكتمل / ملغى)"},{"id":51,"project_template_id":9,"sort_order":3,"title_ar":"تطوير سلة التسوق وإتمام الطلب مع محاكاة بوابة دفع آمنة","title_en":"Implement cart and checkout with payment flow","hint_ar":"أنشئ دورة حياة واضحة لحالة الطلب ومنع الكميات السالبة"},{"id":57,"project_template_id":10,"sort_order":3,"title_ar":"تنفيذ قاعدة البيانات المحلية لحفظ العمليات والفئات أوفلاين","title_en":"Implement offline-first local database layer","hint_ar":"تأكد من عدم ضياع البيانات عند إغلاق التطبيق"},{"id":63,"project_template_id":11,"sort_order":3,"title_ar":"تطوير مؤقت تركيز (Pomodoro) مع جلسات راحة وتقرير يومي","title_en":"Implement Pomodoro timer with session logging","hint_ar":"احفظ عدد دقائق التركيز الأسبوعية في إحصائيات المستخدم"},{"id":69,"project_template_id":12,"sort_order":3,"title_ar":"بناء شاشات تصفح الخدمات والتفاصيل وإتمام الحجز","title_en":"Build service browsing, detail, and booking flow","hint_ar":"احرص على معالجة ضعف الإنترنت وإعادة المحاولة بلطف"},{"id":4,"project_template_id":1,"sort_order":4,"title_ar":"تصميم دالة البحث الدلالي وربطها بالـ Prompt المقيد بالمصدر","title_en":"Implement semantic search with grounded prompting","hint_ar":"اطلب من النموذج الإجابة فقط من النص المسترجع وتجنب التخمين"},{"id":10,"project_template_id":2,"sort_order":4,"title_ar":"حساب مؤشرات الأداء (نسبة الرضا، أعلى 5 شكاوى، الاتجاه الزمني)","title_en":"Compute KPIs and top recurring complaint topics","hint_ar":"تجنب الاعتماد على المتوسط فقط؛ اعرض التوزيع النسبي"},{"id":16,"project_template_id":3,"sort_order":4,"title_ar":"إضافة شاشة مراجعة بشرية لتعديل المهام قبل اعتمادها النهائي","title_en":"Add human-in-the-loop review and editing UI","hint_ar":"هذه الخطوة تبرز وعيك بمخاطر الهلوسة في الأنظمة الواقعية"},{"id":22,"project_template_id":4,"sort_order":4,"title_ar":"بناء قاعدة تنبيه (Alert Rule) لرصد الهجوم المتكرر","title_en":"Create detection alert rules for anomalies","hint_ar":"اربط كل تنبيه برقم تكتيك MITRE ATT&CK المناسب"},{"id":28,"project_template_id":5,"sort_order":4,"title_ar":"فحص ثغرات الحقن (SQLi / XSS) وتوثيق إثبات المفهوم (PoC)","title_en":"Test injection flaws and capture clean PoCs","hint_ar":"ارفق الطلب والاستجابة المقتطعة لشرح سبب الثغرة"},{"id":34,"project_template_id":6,"sort_order":4,"title_ar":"إعداد سيناريو حادث تصيّد أو برمجية فدية مع خط زمني للأحداث","title_en":"Draft an incident timeline and root-cause analysis","hint_ar":"اربط كل حدث بمؤشر اختراق (IOC) واضح"},{"id":40,"project_template_id":7,"sort_order":4,"title_ar":"تصميم واجهة متجاوبة بعرض لوحة مهام (Kanban / List)","title_en":"Build responsive Kanban and list task views","hint_ar":"اهتم بحالات التحميل والفراغ والرسائل الفورية للمستخدم"},{"id":46,"project_template_id":8,"sort_order":4,"title_ar":"إضافة فصل كامل للصلاحيات (عميل / موظف / مدير)","title_en":"Enforce role-based access control (RBAC)","hint_ar":"اختبر عدم وصول العميل لبيانات أو مسارات الإدارة"},{"id":52,"project_template_id":9,"sort_order":4,"title_ar":"إصدار فاتورة إلكترونية منظمة قابلة للطباعة والتحميل PDF","title_en":"Generate printable PDF invoice for each order","hint_ar":"أضف رمزاً مرجعياً وتفاصيل الضريبة أو التوصيل"},{"id":58,"project_template_id":10,"sort_order":4,"title_ar":"بناء رسوم بيانية توضح توزيع المصاريف ومقارنة الأشهر","title_en":"Add monthly charts and category breakdown","hint_ar":"ادعم الوضع الداكن والفاتح لتجربة بصرية راقية"},{"id":64,"project_template_id":11,"sort_order":4,"title_ar":"جدولة إشعارات تذكير ذكية ومحلية قابلة للتخصيص","title_en":"Configure customizable local reminder notifications","hint_ar":"اسمح للمستخدم بتحديد وقت التذكير أو إيقافه بسهولة"},{"id":70,"project_template_id":12,"sort_order":4,"title_ar":"إضافة صفحة متابعة حالة الطلب خطوة بخطوة","title_en":"Implement live order status timeline screen","hint_ar":"وضّح الحالات: جديد ← مقبول ← قيد التنفيذ ← مكتمل"},{"id":5,"project_template_id":1,"sort_order":5,"title_ar":"بناء واجهة رفع الملف والمحادثة مع عرض أرقام الصفحات","title_en":"Build upload & chat UI with page citations","hint_ar":"أضف مؤشر تحميل وحالة واضحة عند عدم وجود إجابة"},{"id":11,"project_template_id":2,"sort_order":5,"title_ar":"إنشاء لوحة رسوم بيانية تفاعلية مع تصفية حسب التصنيف","title_en":"Build interactive dashboard charts and filters","hint_ar":"أضف زر تصدير التقرير بصيغة CSV أو PDF"},{"id":17,"project_template_id":3,"sort_order":5,"title_ar":"حفظ الأرشيف وإتاحة البحث في الاجتماعات والمهام السابقة","title_en":"Persist meeting archive with search and filters","hint_ar":"اعرض حالة كل مهمة (جديدة / قيد التنفيذ / مكتملة)"},{"id":23,"project_template_id":4,"sort_order":5,"title_ar":"تحليل حزمة شبكة عبر Wireshark وتوثيق المؤشرات (IOCs)","title_en":"Capture and analyze traffic with Wireshark","hint_ar":"أضف لقطات شاشة مشروحة توضح الدليل التقني"},{"id":29,"project_template_id":5,"sort_order":5,"title_ar":"حساب درجة الخطورة لكل ثغرة وفق معيار CVSS وربطها بالـ OWASP","title_en":"Score findings with CVSS and OWASP mapping","hint_ar":"رتّب الثغرات من الأعلى خطورة إلى الأقل"},{"id":35,"project_template_id":6,"sort_order":5,"title_ar":"صياغة خطة احتواء واسترداد وفق إطار NIST","title_en":"Write containment and recovery playbook (NIST)","hint_ar":"اذكر الإجراءات الفورية خلال أول ساعة ثم خطة الدروس المستفادة"},{"id":41,"project_template_id":7,"sort_order":5,"title_ar":"إضافة البحث والتصفية حسب الأولوية والحالة والموعد النهائي","title_en":"Add search, priority filters, and due dates","hint_ar":"اجعل التصفية سريعة وسلسة على الجوال وسطح المكتب"},{"id":47,"project_template_id":8,"sort_order":5,"title_ar":"توليد تقارير مبسطة لعدد الحجوزات اليومية والإيرادات المقدرة","title_en":"Build daily booking and revenue summary cards","hint_ar":"اعرض أبرز الأوقات ازدحاماً لدعم قرارات صاحب العمل"},{"id":53,"project_template_id":9,"sort_order":5,"title_ar":"بناء لوحة إحصائيات التاجر لمتابعة المبيعات والمنتجات الأكثر طلباً","title_en":"Create merchant analytics and top-products view","hint_ar":"حافظ على سرعة الاستجابة مع بيانات تجريبية غنية"},{"id":59,"project_template_id":10,"sort_order":5,"title_ar":"إضافة حد ميزانية شهري مع تنبيه بصري عند تجاوز 80%","title_en":"Add budget limits with visual warning indicators","hint_ar":"اعرض المتبقي اليومي المقترح لتجنب العجز"},{"id":65,"project_template_id":11,"sort_order":5,"title_ar":"إضافة عرض تقويم شهري يوضح أيام الالتزام (Heatmap)","title_en":"Create monthly streak heatmap visualization","hint_ar":"التحفيز البصري من أقوى عوامل الاحتفاظ بالمستخدمين"},{"id":71,"project_template_id":12,"sort_order":5,"title_ar":"تفعيل إشعارات تغيير حالة الطلب وتقييم مقدم الخدمة","title_en":"Add push notifications and service rating modal","hint_ar":"اختبر السيناريو كاملاً من إنشاء الطلب حتى التقييم"},{"id":6,"project_template_id":1,"sort_order":6,"title_ar":"اختبار المساعد على 3 ملفات مختلفة وتوثيق الدقة والنتائج","title_en":"Evaluate accuracy across 3 PDFs and document metrics","hint_ar":"التقط لقطات شاشة لأسئلة وإجابات حقيقية لملف README"},{"id":12,"project_template_id":2,"sort_order":6,"title_ar":"كتابة دراسة حالة توضح الأثر التجاري للنظام ودقة التصنيف","title_en":"Write a business-focused case study & accuracy audit","hint_ar":"اذكر نسبة التطابق مقارنة بمراجعة يدوية لعينة من 30 تقييماً"},{"id":18,"project_template_id":3,"sort_order":6,"title_ar":"تسجيل فيديو عرض قصير (90 ثانية) وتوثيق المعمارية كاملة","title_en":"Record a 90-second demo and complete docs","hint_ar":"اشرح قرارات التصميم والتحديات وكيف قمت بتقييم دقة الوكيل"},{"id":24,"project_template_id":4,"sort_order":6,"title_ar":"كتابة تقرير معمل احترافي يتضمن خطوات إعادة البناء والوقاية","title_en":"Publish reproducible lab report and mitigations","hint_ar":"اعرض التوصيات الدفاعية بلغة واضحة يفهمها المدير والتقني"},{"id":30,"project_template_id":5,"sort_order":6,"title_ar":"كتابة ملخص تنفيذي وتوصيات إصلاح برمجية قابلة للتنفيذ","title_en":"Author executive summary and code-level fixes","hint_ar":"تجنب النسخ واللصق؛ اكتب مثال كود آمن لكل إصلاح"},{"id":36,"project_template_id":6,"sort_order":6,"title_ar":"مراجعة التقرير لإزالة أي معلومات حساسة ونشره في معرضك","title_en":"Sanitize and publish finalized security showcase","hint_ar":"أضف ملخصاً باللغة الإنجليزية يسهل مشاركته عالمياً"},{"id":42,"project_template_id":7,"sort_order":6,"title_ar":"توثيق الـ API في README ونشر المشروع مع حساب تجريبي","title_en":"Document API endpoints and deploy with demo login","hint_ar":"وضع بيانات حساب تجريبي يزيد فرص تجربة المدير للمشروع"},{"id":48,"project_template_id":8,"sort_order":6,"title_ar":"اختبار الحالات الحدية وتوثيق المشروع كدراسة حالة للعمل الحر","title_en":"Test edge cases and publish as freelance case study","hint_ar":"اشرح كيف يمكن تخصيص النظام لأي عيادة أو مركز خدمات"},{"id":54,"project_template_id":9,"sort_order":6,"title_ar":"تجهيز ملف نشر وتوثيق هندسي يشرح المعمارية وقابلية التوسع","title_en":"Write deployment guide and scalability notes","hint_ar":"أضف خطوات تشغيل سريعة بسطر واحد لسهولة التقييم"},{"id":60,"project_template_id":10,"sort_order":6,"title_ar":"تجهيز نسخة APK وتصوير شاشات احترافية لعرضها في معرضك","title_en":"Build release APK and showcase screenshots","hint_ar":"التقط صوراً بحجم موحد ووضوح عالٍ لشرح الميزات"},{"id":66,"project_template_id":11,"sort_order":6,"title_ar":"تسجيل فيديو سريع يبرز سلاسة الحركة وتجربة الاستخدام","title_en":"Record short demo video highlighting UX polish","hint_ar":"ارفق الفيديو والصور في ملف README ومعرضك"},{"id":72,"project_template_id":12,"sort_order":6,"title_ar":"توثيق التكامل بين التطبيق والسيرفر ورفعهما كمشروع موثّق","title_en":"Document full-stack integration and publish links","hint_ar":"أبرز في دراستك التقنية كيف وفرت سرعة وتجربة سلسة"}],"users":[{"id":1,"name":"مازن العتيبي","name_en":"Mazen Al-Otaibi","username":"mazen","email":"demo@masarak.app","role":"admin","headline_ar":"خريج تقنية معلومات • مطوّر تطبيقات ذكاء اصطناعي وأمن سيبراني","headline_en":"IT Graduate • AI Applications & Cybersecurity Builder","bio_ar":"أبني حلولاً عملية تجمع بين تطبيقات الذكاء الاصطناعي والأمن السيبراني وتطوير الويب والموبايل. أؤمن بأن أفضل طريقة لإثبات المهارة هي المشاريع المكتملة والموثّقة بوضوح.","bio_en":"Building practical products across AI engineering, cybersecurity labs, web APIs, and mobile apps. Focused on shipping documented, real-world software that speaks for itself.","github_url":"https://github.com/mazen-dev","linkedin_url":"https://linkedin.com/in/mazen-dev","website_url":"https://masarak.app/@mazen","active_track_id":2,"streak_count":8,"last_active_date":"2027-01-01","theme_preference":"dark","created_at":"2026-12-31 23:00:10","password":"demo1234"}],"user_projects":[{"id":1,"user_id":1,"project_template_id":1,"track_id":1,"status":"completed","custom_title_ar":"مساعد ذكي لتحليل ملفات PDF","custom_title_en":"Smart PDF Q&A Assistant (RAG)","raw_notes":"بنيت النظام مع دعم اللغة العربية واستخراج أرقام الصفحات بدقة لتقليل هلوسة النموذج في مذكرات الجامعة.","case_study_ar":"في إطار مسار الذكاء الاصطناعي، قمت بتصميم وبناء «مساعد ذكي لتحليل ملفات PDF» لمعالجة تحدي البحث البطيء داخل المراجع والملفات الطويلة.\n\nاعتمد الحل على خط معالجة متكامل يشمل تقسيم النصوص العربية والإنجليزية بذكاء، وتوليد التضمينات الدلالية، وحفظها في قاعدة متجهات مع ربط كل إجابة برقم الصفحة والمقطع الأصلي لتقليل الهلوسة.\n\nأثبت النظام دقة استرجاع عالية عبر اختبارات عملية على 3 ملفات مختلفة مع واجهة محادثة سريعة وموثقة بالكامل.","case_study_en":"As part of the AI Engineering track, I built a Smart PDF Q&A Assistant to eliminate manual searching across lengthy technical manuals and study documents.\n\nThe pipeline combines Arabic/English-aware text chunking, semantic embeddings, and vector similarity search with strictly grounded prompting that cites exact source pages to minimize hallucinations.\n\nValidated across multiple real-world PDFs, the assistant delivers accurate, traceable answers inside a responsive chat interface ready for recruiter review.","cv_bullets_ar":"[\"تطوير مساعد ذكي بتقنية RAG لقراءة ملفات PDF العربية والإنجليزية وتقديم إجابات موثقة بأرقام الصفحات.\",\"بناء واجهة FastAPI وخط معالجة متجهات (Vector Search) قلّص زمن البحث داخل المراجع الكبيرة بنسبة ملحوظة.\",\"تطبيق استراتيجية Prompt مقيدة بالمصدر للحد من هلوسة النماذج اللغوية وتوثيق النتائج باختبارات عملية.\"]","cv_bullets_en":"[\"Engineered a bilingual RAG PDF assistant with grounded prompting and exact page-level citations to reduce LLM hallucinations.\",\"Built a FastAPI backend integrating document chunking, semantic embeddings, and vector search for sub-second retrieval.\",\"Validated answer faithfulness across diverse technical PDFs and delivered clean architecture docs with live demo views.\"]","github_url":"https://github.com/mazen-dev/smart-pdf-rag","demo_url":"https://pdf-rag-demo.masarak.app","tech_stack":"[\"Python\",\"FastAPI\",\"Gemini API\",\"ChromaDB\",\"RAG\"]","cover_image":"./icons/cover-ai-pdf.svg","is_public":1,"verified_at":"2026-12-26 23:00:10","updated_at":"2026-12-31 23:00:10"},{"id":2,"user_id":1,"project_template_id":4,"track_id":2,"status":"completed","custom_title_ar":"بناء وتوثيق معمل أمن سيبراني منزلي","custom_title_en":"Home Security Lab & SIEM Report","raw_notes":"أعددت شبكة افتراضية معزولة وربطت أجهزة Linux و Windows بنظام Wazuh لرصد محاولات التخمين وتحليل الحزم بـ Wireshark.","case_study_ar":"في مسار الأمن السيبراني، أنشأت معملاً منزلياً معزولاً يحاكي بيئة مراقبة حقيقية لفرق SOC باستخدام Wazuh SIEM وأجهزة افتراضية متنوعة.\n\nتم تنفيذ سيناريوهات محاكاة آمنة لمحاولات تسجيل الدخول المتكررة وتصعيد الصلاحيات، مع بناء قواعد تنبيه مرتبطة بإطار MITRE ATT&CK وتحليل حركة الشبكة باستخدام Wireshark.\n\nتُوّج المشروع بتقرير دفاعي قابل لإعادة البناء يوضح خطوات الإعداد والأدلة التقنية وتوصيات الحماية العملية.","case_study_en":"Within the Cybersecurity track, I deployed an isolated virtual SOC lab powered by Wazuh SIEM across Linux and Windows endpoints.\n\nSimulated controlled brute-force and privilege-change scenarios, authored MITRE ATT&CK-mapped detection rules, and validated network IOCs using Wireshark packet captures.\n\nDelivered a reproducible lab report detailing topology, log analysis evidence, and prioritized defensive hardening steps.","cv_bullets_ar":"[\"إنشاء معمل أمن سيبراني منزلي معزول وربط أنظمة Linux و Windows بنظام مراقبة Wazuh SIEM.\",\"صياغة قواعد تنبيه مخصصة مربوطة بتكتيكات MITRE ATT&CK لرصد محاولات الدخول الفاشلة وتغيّر الصلاحيات.\",\"تحليل حزم الشبكة عبر Wireshark وإعداد تقرير دفاعي شامل يوثق مؤشرات الاختراق وخطوات المعالجة.\"]","cv_bullets_en":"[\"Deployed an isolated multi-OS SOC home lab integrating Wazuh SIEM for centralized log monitoring and alerting.\",\"Authored custom detection rules mapped to MITRE ATT&CK tactics for brute-force and privilege-change events.\",\"Captured and analyzed packet evidence in Wireshark, delivering a reproducible incident and hardening report.\"]","github_url":"https://github.com/mazen-dev/soc-home-lab-wazuh","demo_url":"https://github.com/mazen-dev/soc-home-lab-wazuh/blob/main/REPORT.md","tech_stack":"[\"Wazuh SIEM\",\"Linux\",\"Wireshark\",\"MITRE ATT&CK\",\"VirtualBox\"]","cover_image":"./icons/cover-cyber-lab.svg","is_public":1,"verified_at":"2026-12-29 23:00:10","updated_at":"2027-01-01 00:41:00"},{"id":3,"user_id":1,"project_template_id":2,"track_id":1,"status":"completed","custom_title_ar":"محلل مشاعر وآراء العملاء بالذكاء الاصطناعي","custom_title_en":"AI Customer Sentiment Analyzer","raw_notes":"أنهيت تنظيف البيانات وبناء برومبت JSON المنظم وتبقى بناء الرسوم البيانية واختبار الدقة.","case_study_ar":"","case_study_en":"","cv_bullets_ar":"[]","cv_bullets_en":"[]","github_url":"https://github.com/mazen-dev/ai-sentiment-analyzer","demo_url":"","tech_stack":"[\"Python\",\"Gemini API\",\"Pandas\",\"Chart.js\"]","cover_image":"./icons/cover-ai-sentiment.svg","is_public":0,"verified_at":"2027-01-01T00:17:07.793Z","updated_at":"2027-01-01 00:17:07"},{"id":4,"user_id":1,"project_template_id":3,"track_id":1,"status":"completed","custom_title_ar":"وكيل ذكي لإدارة الاجتماعات والمهام","custom_title_en":"AI Meeting & Action Agent","raw_notes":"","case_study_ar":"","case_study_en":"","cv_bullets_ar":"[]","cv_bullets_en":"[]","github_url":"","demo_url":"","tech_stack":"[\"Python\",\"LLM Tool Calling\",\"Node.js / FastAPI\",\"SQLite\",\"Tailwind CSS\"]","cover_image":"","is_public":0,"verified_at":"2027-01-01T00:17:37.485Z","updated_at":"2027-01-01 00:17:37"},{"id":5,"user_id":1,"project_template_id":5,"track_id":2,"status":"in_progress","custom_title_ar":"تقرير فحص ثغرات تطبيق ويب (OWASP Top 10)","custom_title_en":"Web Vulnerability Audit Report","raw_notes":"","case_study_ar":"","case_study_en":"","cv_bullets_ar":"[]","cv_bullets_en":"[]","github_url":"","demo_url":"","tech_stack":"[\"Burp Suite\",\"OWASP Juice Shop\",\"CVSS v3.1\",\"Nmap\",\"HTTP Analysis\"]","cover_image":"","is_public":0,"verified_at":null,"updated_at":"2027-01-01 00:41:26"},{"id":6,"user_id":1,"project_template_id":6,"track_id":2,"status":"in_progress","custom_title_ar":"تقارير تحديات CTF والاستجابة للحوادث","custom_title_en":"CTF Write-ups & Incident Response","raw_notes":"","case_study_ar":"","case_study_en":"","cv_bullets_ar":"[]","cv_bullets_en":"[]","github_url":"","demo_url":"","tech_stack":"[\"TryHackMe / HTB\",\"Volatility\",\"MITRE ATT&CK\",\"NIST IR\",\"GitHub Pages\"]","cover_image":"","is_public":0,"verified_at":null,"updated_at":"2027-01-01 00:41:32"}],"user_task_progress":[{"id":1,"user_id":1,"project_task_id":1,"is_done":1,"completed_at":"2026-12-31 23:00:10"},{"id":2,"user_id":1,"project_task_id":2,"is_done":1,"completed_at":"2026-12-31 23:00:10"},{"id":3,"user_id":1,"project_task_id":3,"is_done":1,"completed_at":"2026-12-31 23:00:10"},{"id":4,"user_id":1,"project_task_id":4,"is_done":1,"completed_at":"2026-12-31 23:00:10"},{"id":5,"user_id":1,"project_task_id":5,"is_done":1,"completed_at":"2026-12-31 23:00:10"},{"id":6,"user_id":1,"project_task_id":6,"is_done":1,"completed_at":"2026-12-31 23:00:10"},{"id":7,"user_id":1,"project_task_id":19,"is_done":1,"completed_at":"2027-01-01T00:40:50.486Z"},{"id":8,"user_id":1,"project_task_id":20,"is_done":1,"completed_at":"2027-01-01T00:41:24.898Z"},{"id":9,"user_id":1,"project_task_id":21,"is_done":1,"completed_at":"2027-01-01T00:41:25.662Z"},{"id":10,"user_id":1,"project_task_id":22,"is_done":1,"completed_at":"2027-01-01T00:41:26.075Z"},{"id":11,"user_id":1,"project_task_id":23,"is_done":1,"completed_at":"2027-01-01T00:41:26.262Z"},{"id":12,"user_id":1,"project_task_id":24,"is_done":1,"completed_at":"2027-01-01T00:41:26.442Z"},{"id":13,"user_id":1,"project_task_id":7,"is_done":1,"completed_at":"2027-01-01T00:15:40.751Z"},{"id":14,"user_id":1,"project_task_id":8,"is_done":1,"completed_at":"2027-01-01T00:16:05.540Z"},{"id":15,"user_id":1,"project_task_id":9,"is_done":1,"completed_at":"2027-01-01T00:16:13.453Z"},{"id":16,"user_id":1,"project_task_id":10,"is_done":1,"completed_at":"2027-01-01T00:16:19.205Z"},{"id":18,"user_id":1,"project_task_id":13,"is_done":1,"completed_at":"2027-01-01T00:16:26.109Z"},{"id":33,"user_id":1,"project_task_id":11,"is_done":1,"completed_at":"2027-01-01T00:16:23.639Z"},{"id":34,"user_id":1,"project_task_id":12,"is_done":1,"completed_at":"2027-01-01T00:16:25.188Z"},{"id":36,"user_id":1,"project_task_id":14,"is_done":1,"completed_at":"2027-01-01T00:16:27.029Z"},{"id":37,"user_id":1,"project_task_id":15,"is_done":1,"completed_at":"2027-01-01T00:16:28.670Z"},{"id":38,"user_id":1,"project_task_id":16,"is_done":1,"completed_at":"2027-01-01T00:16:29.385Z"},{"id":39,"user_id":1,"project_task_id":17,"is_done":1,"completed_at":"2027-01-01T00:16:30.201Z"},{"id":40,"user_id":1,"project_task_id":18,"is_done":1,"completed_at":"2027-01-01T00:16:30.922Z"},{"id":53,"user_id":1,"project_task_id":25,"is_done":1,"completed_at":"2027-01-01T00:41:26.742Z"},{"id":54,"user_id":1,"project_task_id":26,"is_done":1,"completed_at":"2027-01-01T00:41:27.080Z"},{"id":55,"user_id":1,"project_task_id":27,"is_done":1,"completed_at":"2027-01-01T00:41:27.311Z"},{"id":56,"user_id":1,"project_task_id":28,"is_done":1,"completed_at":"2027-01-01T00:41:27.492Z"},{"id":57,"user_id":1,"project_task_id":29,"is_done":1,"completed_at":"2027-01-01T00:41:28.783Z"},{"id":58,"user_id":1,"project_task_id":30,"is_done":1,"completed_at":"2027-01-01T00:41:31.969Z"},{"id":59,"user_id":1,"project_task_id":31,"is_done":1,"completed_at":"2027-01-01T00:41:32.180Z"},{"id":60,"user_id":1,"project_task_id":32,"is_done":1,"completed_at":"2027-01-01T00:41:32.360Z"},{"id":61,"user_id":1,"project_task_id":33,"is_done":1,"completed_at":"2027-01-01T00:41:33.515Z"},{"id":62,"user_id":1,"project_task_id":34,"is_done":1,"completed_at":"2027-01-01T00:41:33.732Z"},{"id":63,"user_id":1,"project_task_id":35,"is_done":1,"completed_at":"2027-01-01T00:41:33.964Z"},{"id":64,"user_id":1,"project_task_id":36,"is_done":1,"completed_at":"2027-01-01T00:41:34.145Z"}],"settings":{"gemini_api_key":""}};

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
    if (/^(https?:\/\/|\/|\.\/|data:image\/)/i.test(v)) return v.slice(0, 200000);
    if (/^[a-z0-9.-]+\.[a-z]{2,}/i.test(v)) return ('https://' + v).slice(0, 500);
    return '';
  }
  function parseTechList(input) {
    if (Array.isArray(input)) return input.map(function (x) { return String(x || '').trim(); }).filter(Boolean).slice(0, 20);
    if (typeof input === 'string') {
      var t = input.trim();
      if (!t) return [];
      if (t[0] === '[') return safeJsonParse(t, []).map(function (x) { return String(x).trim(); }).filter(Boolean).slice(0, 20);
      return t.split(/[,،\n]+/).map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 20);
    }
    return [];
  }
  function parseBullets(input) {
    if (Array.isArray(input)) return input.map(function (x) { return String(x || '').trim(); }).filter(Boolean).slice(0, 8);
    if (typeof input === 'string') {
      var t = input.trim();
      if (!t) return [];
      if (t[0] === '[') return safeJsonParse(t, []).map(function (x) { return String(x).trim(); }).filter(Boolean).slice(0, 8);
      return t.split('\n').map(function (l) { return l.replace(/^[-•*]\s*/, '').trim(); }).filter(Boolean).slice(0, 8);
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
      return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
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
    var qrInner = qrRaw.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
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
      + '<text x="204" y="534" fill="#6E6880" font-family="Plus Jakarta Sans, Segoe UI, sans-serif" font-size="15" font-weight="600">' + escXml(trunc(portfolioUrl.replace(/^https?:\/\//, ''), 42)) + '</text>'
      + '<text x="1108" y="506" text-anchor="end" fill="#231936" font-family="Cairo, Segoe UI, sans-serif" font-size="26" font-weight="800" direction="rtl">' + escXml(ownerName) + '</text>'
      + '<text x="1108" y="538" text-anchor="end" fill="#4D2C87" font-family="Plus Jakarta Sans, Segoe UI, sans-serif" font-size="17" font-weight="700">@' + escXml(user.username) + '</text>'
      + '</svg>';

    var tags = stack.slice(0, 4).map(function (t) { return '#' + String(t).replace(/[^a-zA-Z0-9\u0600-\u06FF]/g, ''); }).filter(function (t) { return t.length > 1; });
    var post_ar = [
      'الحمد لله، أتممت اليوم مشروعي العملي الجديد: «' + (project.custom_title_ar || project.template_title_ar) + '» ضمن مسار ' + trackAr + ' عبر منصة مسارك.',
      stack.length ? 'التقنيات المستخدمة: ' + stack.join(' · ') : '',
      'يمكنك استعراض تفاصيل المشروع وباقي أعمالي في معرضي العام:',
      portfolioUrl, '', ['#مسارك', '#تقنية_المعلومات'].concat(tags).join(' ')
    ].filter(function (x) { return x !== null; }).join('\n').replace(/\n{3,}/g, '\n\n');
    var post_en = [
      'Excited to share my latest completed project: "' + (project.custom_title_en || project.template_title_en || titleAr) + '" as part of the ' + trackEn + ' track on Masarak.',
      stack.length ? 'Tech Stack: ' + stack.join(' · ') : '',
      'Explore the full case study and my verified portfolio here:',
      portfolioUrl, '', ['#Masarak', '#SoftwareEngineering', '#Portfolio'].concat(tags).join(' ')
    ].filter(function (x) { return x !== null; }).join('\n').replace(/\n{3,}/g, '\n\n');
    return { svg: svg, post_ar: post_ar, post_en: post_en, portfolio_url: portfolioUrl };
  }

  function buildCertificateSvg(user, track, doneProjs, portfolioUrl) {
    var trackAr = (track && track.name_ar) || 'تقنية المعلومات';
    var trackEn = (track && track.name_en) || 'Information Technology';
    var code = 'MSR-' + new Date().getFullYear() + '-' + String((track && track.slug) || 'IT').slice(0, 2).toUpperCase() + '-' + String(user.username || 'USER').slice(0, 4).toUpperCase();
    var qrRaw = buildQrSvg(portfolioUrl, 140, '#4D2C87');
    var qrInner = qrRaw.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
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
      var wc = ans.split(/\s+/).filter(Boolean).length;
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
        proposal_ar: 'مرحباً، قرأت تفاصيل مشروعك بعناية:\n«' + brief.slice(0, 180) + '»\n\nيمكنني تنفيذ المطلوب ضمن ' + trackAr + ' باستخدام (' + stTxt + ') خلال ' + days + ' أيام بميزانية ' + budget + '.\nنماذج أعمالي: ' + pUrl + '\nمع التحية، ' + author,
        proposal_en: 'Hi! I reviewed your brief carefully and can deliver it using ' + (stack.join(', ') || 'modern tooling') + ' in ' + days + ' days (' + budget + ').\nPortfolio: ' + pUrl + '\nBest, ' + author,
        tips_ar: ['خصّص أول سطر بذكر تفصيل من وصف العميل.', 'أرفق رابط معرض أعمالك مباشرة.', 'اقترح تقسيم الدفعات 30% / 40% / 30%.']
      };
    }
    if (mode === 'readme') {
      var badges = (stack.length ? stack : ['IT']).slice(0, 6).map(function (s) {
        return '![' + s + '](https://img.shields.io/badge/' + encodeURIComponent(s) + '-4D2C87?style=flat-square)';
      }).join(' ');
      var features = tasks.length ? tasks.map(function (t) { return '- [x] ' + t; }).join('\n') : '- [x] Clean architecture and modular structure\n- [x] Input validation and error handling\n- [x] Documentation and mobile responsiveness';
      var readme = '# ' + titleEn + ' — ' + titleAr + '\n\n' + badges + '\n\n> Built as part of the **' + trackEn + ' (' + trackAr + ')** track on **[Masarak](https://masarak-pro.netlify.app/)**.' + '\n\n## Overview | نظرة عامة\n' + (body.raw_notes || ('A practical, recruiter-ready ' + trackEn + ' project.')) + '\n\n' + (demoUrl ? '**Live Demo:** ' + demoUrl + '\n' : '') + (githubUrl ? '**Repository:** ' + githubUrl + '\n' : '') + '\n## Key Features | أبرز المزايا\n' + features + '\n\n## Tech Stack\n' + (stack.length ? stack : ['Modern Tooling', 'Git & GitHub']).map(function (s) { return '- **' + s + '**'; }).join('\n') + '\n\n## Author\n- **' + author + '**\n- Portfolio: [' + pUrl + '](' + pUrl + ')\n';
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
      ].join('\n\n'),
      case_study_en: [
        'As part of the ' + trEn + ' track, I designed and built "' + titleEn + '" to solve a practical real-world challenge with a recruiter-ready deliverable.',
        (notes ? 'Key highlights: ' + notes.replace(/[.。]+$/, '') + '. ' : '') + 'Built using ' + techEn + ' for clean maintainability and strong performance.',
        (tasks.length ? 'Completed ' + tasks.length + ' structured milestones from scoping to final release.' : 'Delivered end-to-end across design, implementation, testing, and documentation.') + ' Deliverable: ' + deliv + '.'
      ].join('\n\n'),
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
      var cand = /^https?:\/\//i.test(rawUrl) ? rawUrl : 'https://' + rawUrl;
      var u = new URL(cand);
      var parts = u.pathname.split('/').filter(Boolean);
      if (/(^|\.)github\.com$/i.test(u.hostname) && parts.length >= 2) {
        parsed = { owner: parts[0], repo: parts[1].replace(/\.git$/i, '') };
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
        var mKey = String(rt.task_key || '').match(/^task:(\d+)$/);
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
    if ((m = pathname.match(/^\/api\/tracks\/(\d+)\/certificate$/)) && method === 'GET') {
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
    if ((m = pathname.match(/^\/api\/projects\/(\d+)$/)) && method === 'GET') {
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
    if ((m = pathname.match(/^\/api\/tasks\/(\d+)\/toggle$/)) && method === 'POST') {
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
    if ((m = pathname.match(/^\/api\/projects\/(\d+)\/submit$/)) && method === 'PUT') {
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
    if ((m = pathname.match(/^\/api\/my-projects\/(\d+)\/visibility$/)) && method === 'PATCH') {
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
    if ((m = pathname.match(/^\/api\/my-projects\/(\d+)\/share-card$/)) && method === 'GET') {
      var shid = Number(m[1]);
      var shrow = store.user_projects.find(function (x) { return x.id === shid && x.user_id === user.id; });
      if (!shrow) return makeJsonResponse({ error: 'المشروع غير موجود' }, 404);
      var shtr = store.tracks.find(function (t) { return t.id === shrow.track_id; }) || {};
      var shtp = store.project_templates.find(function (p) { return p.id === shrow.project_template_id; }) || {};
      var merged = Object.assign({}, shrow, { track_name_ar: shtr.name_ar, track_name_en: shtr.name_en, template_title_ar: shtp.title_ar, template_title_en: shtp.title_en });
      return makeJsonResponse(buildShareCard(user, merged, portfolioUrlFor(user.username)));
    }
    if ((m = pathname.match(/^\/api\/my-projects\/(\d+)$/)) && method === 'DELETE') {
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
      String(body.tasks || '').split('\n').map(function (s) { return s.trim(); }).filter(Boolean).forEach(function (tStr, idx) {
        store.project_tasks.push({ id: nextId(store.project_tasks), project_template_id: newPid, sort_order: idx + 1, title_ar: tStr, title_en: tStr, hint_ar: '' });
      });
      saveStore(store);
      return makeJsonResponse({ ok: true, id: newPid }, 201);
    }

    return makeJsonResponse({ error: 'الرابط غير متاح' }, 404);
  };

  window.MasarakStore = { loadStore: loadStore, safeJsonParse: safeJsonParse, portfolioUrlFor: portfolioUrlFor, buildQrSvg: buildQrSvg, decodePortfolioHash: decodePortfolioHash, encodePortfolioSnapshot: encodePortfolioSnapshot };
})();
