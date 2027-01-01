# مسارك — Masarak v3.0

منصة وتطبيق أندرويد وويب تقدمي (**PWA**) يساعد طلاب وخريجي تقنية المعلومات على تجاوز التشتت وبناء معرض أعمال احترافي موثّق عبر مشاريع عملية متدرجة، مستضاف بسرعة عالية على **Netlify** مع **Netlify AI Gateway** وقاعدة بيانات سحابية **Supabase PostgreSQL + RLS**.

## الروابط المباشرة
- **التطبيق الدائم السريع على الويب (Netlify 24/7):** [https://masarak-pro.netlify.app/](https://masarak-pro.netlify.app/)
- **تحميل تطبيق الأندرويد المباشر (APK v3.0.0):** [https://github.com/MazenPro34/masarak/releases/latest/download/masarak-android.apk](https://github.com/MazenPro34/masarak/releases/latest/download/masarak-android.apk)
- **معرض الأعمال النموذجي:** [https://masarak-pro.netlify.app/portfolio.html](https://masarak-pro.netlify.app/portfolio.html)
- **السيرة الذاتية (`ATS CV`):** [https://masarak-pro.netlify.app/cv.html](https://masarak-pro.netlify.app/cv.html)

---

## أبرز المميزات في `v3.0`
- **المرشد الذكي (`AI Mentor` عبر Netlify AI Gateway):** توليد ملف `README.md` احترافي لـ GitHub + **مقابلة تقنية تجريبية (Mock Interview)** من 5 أسئلة مخصصة لمشروعك وتقنياتك مع إجابات نموذجية ونصائح توظيف.
- **شهادة إنجاز مسار رقمية موثّقة (`QR Certificate`):** تُصدر بصيغة `PNG` عالية الدقة (`1400×990`) بالاسم العربي والإنجليزي ورمز تحقق فريد و`QR Code` مدمج.
- **إحصائيات زيارات حية (`Portfolio Analytics`):** عدّاد زيارات مسجّل في Supabase لصفحة معرض الأعمال وصفحة السيرة الذاتية (`portfolio_views`).
- **مزامنة سحابية ثنائية الاتجاه (`Supabase PostgreSQL + RLS`):** حفظ الملف الشخصي، المشاريع، والمهام بين الأجهزة مع زر **`مزامنة الآن`** ومعارض الخريجين المنشورة.
- **فاحص جاهزية GitHub للتوظيف:** يفحص المستودع مباشرةً من GitHub API ويعطي تقييماً من 100% مع كشف اللغات والتوصيات.
- **تحميل فائق السرعة للجوال:** صفحات `index.html` و`portfolio.html` و`cv.html` مدمجة في طلب واحد (CSS + Logo + JS مضمّنة) لضمان العرض الكامل على شبكات الجوال.

## المسارات الأربعة المتاحة (12 مشروعاً عملياً)
1. **الذكاء الاصطناعي (AI Engineering)** — 3 مشاريع متدرجة
2. **الأمن السيبراني (Cybersecurity)** — 3 مشاريع متدرجة
3. **تطوير الويب (Web Development)** — 3 مشاريع متدرجة
4. **تطبيقات الموبايل (Mobile Apps)** — 3 مشاريع متدرجة

## التشغيل المحلي
```bash
npm install
npm start
```
ثم افتح `http://localhost:3456` — والدخول التجريبي الفوري متاح بضغطة زر على شاشة تسجيل الدخول.
