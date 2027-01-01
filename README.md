# مسارك — Masarak v2.5

منصة وتطبيق أندرويد وويب تقدمي (**PWA**) يساعد طلاب وخريجي تقنية المعلومات على تجاوز التشتت وبناء معرض أعمال احترافي موثّق عبر مشاريع عملية متدرجة، مستضاف بسرعة عالية على **Netlify** ومتصل بقاعدة بيانات سحابية حقيقية على **Supabase PostgreSQL + RLS**.

## الروابط المباشرة
- **التطبيق الدائم السريع على الويب (Netlify 24/7):** [https://masarak-app-82kh.netlify.app/](https://masarak-app-82kh.netlify.app/)
- **تحميل تطبيق الأندرويد المباشر (APK v2.5.0):** [https://github.com/MazenPro34/masarak/releases/latest/download/masarak-android.apk](https://github.com/MazenPro34/masarak/releases/latest/download/masarak-android.apk)
- **معرض الأعمال النموذجي:** [https://masarak-app-82kh.netlify.app/portfolio.html](https://masarak-app-82kh.netlify.app/portfolio.html)
- **السيرة الذاتية (`ATS CV`):** [https://masarak-app-82kh.netlify.app/cv.html](https://masarak-app-82kh.netlify.app/cv.html)

---

## البنية السحابية (Supabase Cloud Sync)
- **قاعدة البيانات:** Supabase PostgreSQL مع 3 جداول (`profiles`, `public_projects`, `task_progress`) — راجع [SUPABASE-SETUP.sql](SUPABASE-SETUP.sql).
- **الأمان:** سياسات **Row Level Security (RLS)** وصلاحيات دقيقة تمنع التعديل غير المصرح به وتعرض فقط المشاريع المكتملة والعامة.
- **المزامنة:** مزامنة ثنائية الاتجاه بين الأجهزة مع زر **`مزامنة الآن`** وتجديد تلقائي للجلسات (`refresh_token`) وإعادة إرسال رابط تأكيد البريد.

## المسارات الأربعة المتاحة (12 مشروعاً عملياً)
1. **الذكاء الاصطناعي (AI Engineering)** — 3 مشاريع متدرجة
2. **الأمن السيبراني (Cybersecurity)** — 3 مشاريع متدرجة
3. **تطوير الويب (Web Development)** — 3 مشاريع متدرجة
4. **تطبيقات الموبايل (Mobile Apps)** — 3 مشاريع متدرجة

## أبرز المميزات
- **واجهة جوال حديثة (Dual Mode):** هوية أرجوانية ملكية (`#4D2C87`) ولافندر (`#EFEAF7`) وذهبي (`#F5B818`) مع دعم الوضعين الفاتح والداكن.
- **معارض الخريجين المنشورة (Community Showcase):** اكتشاف المعارض العامة الموثقة سحابياً من داخل الصفحة الرئيسية.
- **مساحة تنفيذ ذكية:** قائمة مهام تفاعلية محفوظة سحابياً ومحلياً مع عدّاد استمرارية (`Streak`) وبطاقة «خطوتك القادمة».
- **فاحص جاهزية GitHub للتوظيف:** يفحص المستودع مباشرةً من GitHub API ويعطي تقييماً من 100% مع كشف اللغات والتوصيات.
- **صياغة ذكية ثنائية اللغة (AR / EN):** توليد دراسة حالة ونقاط سيرة ذاتية (يدعم المحرك المدمج أو مفتاح `GEMINI_API_KEY` من لوحة الإدارة).
- **بطاقة إنجاز LinkedIn (PNG + منشور جاهز):** صورة `1200×630` مع `QR Code` مدمج ومنشور عربي وإنجليزي جاهز للنسخ.
- **معرض أعمال عام (`portfolio.html?u=username`) وسيرة ذاتية (`cv.html?u=username`):** تصدير PDF مباشر وتبديل فوري بين العربية والإنجليزية وشارة «موثّق سحابياً ✓».
- **تطبيق أندرويد (`.apk`):** يُبنى ويُنشر تلقائياً عبر GitHub Actions في `.github/workflows/build-android-apk.yml`.

## التشغيل المحلي
```bash
npm install
npm start
```
ثم افتح `http://localhost:3456` — والدخول التجريبي الفوري متاح بضغطة زر على شاشة تسجيل الدخول.
