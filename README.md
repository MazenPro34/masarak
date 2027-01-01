# مسارك — Masarak v2.1

منصة وتطبيق أندرويد وويب تقدمي (**PWA**) يساعد طلاب وخريجي تقنية المعلومات على تجاوز التشتت وبناء معرض أعمال احترافي موثّق عبر مشاريع عملية متدرجة.

## الروابط المباشرة
- **التطبيق الدائم على الويب (24/7):** [https://mazenpro34.github.io/masarak/](https://mazenpro34.github.io/masarak/)
- **تحميل تطبيق الأندرويد المباشر (APK):** [https://github.com/MazenPro34/masarak/releases/latest/download/masarak-android.apk](https://github.com/MazenPro34/masarak/releases/latest/download/masarak-android.apk)
- **معرض الأعمال النموذجي:** [https://mazenpro34.github.io/masarak/portfolio.html](https://mazenpro34.github.io/masarak/portfolio.html)
- **السيرة الذاتية (`ATS CV`):** [https://mazenpro34.github.io/masarak/cv.html](https://mazenpro34.github.io/masarak/cv.html)

## النشر السحابي الاختياري (Backend API)

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/MazenPro34/masarak)

---

## المسارات الأربعة المتاحة (12 مشروعاً عملياً)
1. **الذكاء الاصطناعي (AI Engineering)** — 3 مشاريع متدرجة
2. **الأمن السيبراني (Cybersecurity)** — 3 مشاريع متدرجة
3. **تطوير الويب (Web Development)** — 3 مشاريع متدرجة
4. **تطبيقات الموبايل (Mobile Apps)** — 3 مشاريع متدرجة

## أبرز المميزات
- **واجهة جوال حديثة (Dual Mode):** هوية أرجوانية ملكية (`#4D2C87`) ولافندر (`#EFEAF7`) وذهبي (`#F5B818`) مع دعم الوضعين الفاتح والداكن.
- **مساحة تنفيذ ذكية:** قائمة مهام تفاعلية محفوظة لحظياً في `SQLite` مع عدّاد استمرارية (`Streak`) وبطاقة «خطوتك القادمة».
- **فاحص جاهزية GitHub للتوظيف:** يفحص المستودع مباشرةً من GitHub API ويعطي تقييماً من 100% مع كشف اللغات والتوصيات.
- **صياغة ذكية ثنائية اللغة (AR / EN):** توليد دراسة حالة ونقاط سيرة ذاتية (يدعم المحرك المدمج أو مفتاح `GEMINI_API_KEY` من لوحة الإدارة).
- **بطاقة إنجاز LinkedIn (PNG + منشور جاهز):** صورة `1200×630` مع `QR Code` مدمج ومنشور عربي وإنجليزي جاهز للنسخ.
- **معرض أعمال عام (`/@username`) وسيرة ذاتية (`/@username/cv`):** تصدير PDF مباشر وتبديل فوري بين العربية والإنجليزية.
- **تطبيق أندرويد (`.apk`):** سير عمل جاهز عبر GitHub Actions في `.github/workflows/build-android-apk.yml` (راجع [DEPLOY-GUIDE.md](DEPLOY-GUIDE.md)).

## التشغيل المحلي
```bash
npm install
npm start
```
ثم افتح `http://localhost:3456` — والدخول التجريبي الفوري متاح بضغطة زر على شاشة تسجيل الدخول.
