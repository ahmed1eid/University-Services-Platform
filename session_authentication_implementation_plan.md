# خطة تأمين المشروع باستخدام Session-Based Authentication

تهدف هذه الوثيقة إلى توضيح هيكل الملفات الجديدة والمعدلة والخطوات التنفيذية لتأمين **University Services Platform** باستخدام الجلسات (Sessions) مع الحفاظ على المعمارية الطبقية الحالية للمشروع.

---

## 1. مخطط الملفات (الجديدة والمعدلة)

يوضح المخطط التالي التغييرات المقترحة على بنية المشروع الحالية:

```text
University Services Platform/
|-- DB/
|   |-- DB.md                             # [تعديل] إضافة جداول users و user_sessions
|-- backend/
|   |-- .env                              # [تعديل] إضافة SESSION_SECRET و CORS_ORIGIN
|   |-- package.json                      # [تعديل] إضافة express-session, connect-pg-simple, bcrypt
|   `-- src/
|       |-- app.ts                        # [تعديل] تهيئة express-session وتحديث إعدادات CORS
|       |-- middlewares/                  # [جديد] مجلد الوسائط البرمجية للحماية
|       |   |-- requireAuth.ts            # [جديد] التحقق من وجود جلسة نشطة (401 Unauthorized)
|       |   `-- requireRole.ts            # [جديد] التحقق من صلاحيات الدور (403 Forbidden)
|       |-- modules/
|       |   `-- auth/                     # [جديد] وحدة المصادقة متكاملة الطبقات
|       |       |-- auth.types.ts         # [جديد] تعريف أنواع البيانات (LoginInput, SessionUser)
|       |       |-- auth.repository.ts    # [جديد] استعلامات SQL لجلب المستخدمين والتحقق منهم
|       |       |-- auth.service.ts       # [جديد] منطق التحقق من كلمة المرور وتجهيز بيانات الجلسة
|       |       |-- auth.controller.ts    # [جديد] معالجة طلبات login, logout, me
|       |       `-- auth.routes.ts        # [جديد] تعريف مسارات /api/auth/*
|       |-- routes/
|       |   |-- index.ts                  # [تعديل] ربط auth.routes وتطبيق requireAuth على المسارات المحمية
|       |   |-- departments.routes.ts     # [تعديل] إضافة requireRole('admin') لعمليات التعديل والحذف
|       |   |-- doctors.routes.ts         # [تعديل] إضافة الصلاحيات المناسبة
|       |   |-- courses.routes.ts         # [تعديل] إضافة الصلاحيات المناسبة
|       |   |-- teachingAssistants.routes.ts # [تعديل] إضافة الصلاحيات المناسبة
|       |   |-- students.routes.ts        # [تعديل] إضافة الصلاحيات المناسبة
|       |   `-- enrollments.routes.ts     # [تعديل] إضافة الصلاحيات المناسبة
|       `-- types/
|           `-- express-session.d.ts      # [جديد] توسيع تعريف SessionData لإضافة userId و role
|-- frontend/
|   `-- src/
|       |-- api.js                        # [تعديل] إضافة credentials: 'include' ومعالجة خطأ 401
|       |-- context/                      # [جديد] إدارة حالة المصادقة على مستوى التطبيق
|       |   `-- AuthContext.jsx           # [جديد] حفظ بيانات المستخدم الحالي وتوفير دوال login/logout
|       |-- components/
|       |   |-- LoginPage.jsx             # [جديد] واجهة تسجيل الدخول
|       |   `-- ResourcePage.jsx          # [تعديل] إخفاء/تعطيل أزرار الإضافة والتعديل حسب صلاحيات الدور
|       `-- App.jsx                       # [تعديل] حماية العرض وعرض شاشة الدخول عند عدم وجود جلسة
```

---

## 2. الخطوات التنفيذية لبدء التأمين

### المرحلة الأولى: قاعدة البيانات (Database)
1. **إنشاء جدول المستخدمين (`users`):**
   - الحقول الأساسية: `id` (SERIAL PK)، `email` (UNIQUE NOT NULL)، `password_hash` (TEXT NOT NULL)، `role` (VARCHAR مثل `'admin'`, `'staff'`, `'student'`)، `created_at`.
   - ربط اختياري بكيانات النظام: `student_id` أو `doctor_id` (Foreign Keys قابلة للقيمة `NULL`) لربط الحساب بملف الطالب أو الدكتور.
2. **تجهيز جدول الجلسات (`session`):**
   - إنشاء الجدول الخاص بمكتبة `connect-pg-simple` في PostgreSQL لتخزين الجلسات بشكل دائم ومستقل عن ذاكرة السيرفر.
3. **إضافة حساب مدير مبدئي (Seed Admin):**
   - إدخال مستخدم بصلاحية `admin` بكلمة مرور مشفرة للبدء باختبار النظام.

---

### المرحلة الثانية: إعدادات الخادم والجلسات (Backend Core)
1. **تثبيت الحزم المطلوبة في `backend`:**
   - الحزم الأساسية: `express-session`, `connect-pg-simple`, `bcrypt` (أو `argon2`).
   - حزم الأنواع: `@types/express-session`, `@types/connect-pg-simple`, `@types/bcrypt`.
2. **تحديث متغيرات البيئة (`backend/.env`):**
   - إضافة `SESSION_SECRET` (سلسلة عشوائية طويلة ومعقدة).
   - إضافة `CORS_ORIGIN` (مثل `http://localhost:5173`).
3. **ضبط `app.ts`:**
   - تقييد `CORS` ليقبل الطلبات فقط من `CORS_ORIGIN` مع تفعيل خيار `credentials: true`.
   - تفعيل `express-session` وربطه بـ `Pool` قاعدة البيانات الموجود في `config/db.ts`.
   - ضبط إعدادات الكوكي: `httpOnly: true`، `sameSite: 'lax'`، و`secure: true` في بيئة الإنتاج.
   - استخدام `req.session.regenerate()` عند تسجيل الدخول لمنع ثغرات **Session Fixation**.

---

### المرحلة الثالثة: بناء وحدة المصادقة والوسائط (Auth Module & Middlewares)
1. **توسيع أنواع TypeScript:**
   - إنشاء `express-session.d.ts` لتعريف خصائص الجلسة (`user: { id, email, role }`).
2. **بناء `modules/auth` بنفس المعمارية الطبقية:**
   - `POST /api/auth/login`: التحقق من صحة المدخلات، مقارنة كلمة المرور، إنشاء الجلسة، وإرجاع بيانات المستخدم.
   - `POST /api/auth/logout`: تدمير الجلسة (`req.session.destroy`) ومسح الكوكي من المتصفح (`res.clearCookie`).
   - `GET /api/auth/me`: إرجاع بيانات المستخدم المسجل حاليًا للتحقق من استمرارية الجلسة عند تحديث الصفحة.
3. **بناء Middlewares الحماية:**
   - `requireAuth`: التأكد من وجود `req.session.user`، وإرجاع `401 Unauthorized` في حال عدم وجوده.
   - `requireRole(allowedRoles)`: التأكد من أن دور المستخدم ضمن الأدوار المسموح بها للمسار، وإرجاع `403 Forbidden` خلاف ذلك.
4. **تأمين المسارات الحالية (`routes`):**
   - تطبيق `requireAuth` على كافة مسارات `/api` باستثناء `/api/auth/login`.
   - تطبيق `requireRole` على عمليات الكتابة (`POST`, `PATCH`, `DELETE`).

---

### المرحلة الرابعة: تحديث واجهة المستخدم (Frontend)
1. **تحديث `api.js`:**
   - تمرير `credentials: 'include'` في إعدادات `fetch` لجميع الطلبات لإرسال واستقبال الكوكيز تلقائيًا.
   - إضافة اعتراض (Interceptor) للاستجابات التي تحمل رمز `401` لإعادة توجيه المستخدم تلقائيًا إلى شاشة تسجيل الدخول.
2. **إدارة حالة الجلسة (`AuthContext.jsx`):**
   - عند تحميل التطبيق، استدعاء `GET /api/auth/me` لمعرفة ما إذا كانت هناك جلسة نشطة.
   - تخزين بيانات المستخدم في الذاكرة (State) وعدم تخزين أي رموز حساسة في `localStorage`.
3. **واجهة الدخول والتحكم بالصلاحيات:**
   - إنشاء مكون `LoginPage.jsx` وربطه في `App.jsx`.
   - تحديث `ResourcePage.jsx` لإخفاء أزرار الإنشاء والتعديل والحذف إذا لم يكن دور المستخدم يمتلك الصلاحية.

---

### المرحلة الخامسة: الاختبار والتوثيق (Verification & Docs)
1. **تحديث الاختبارات (`backend/test`):**
   - إضافة اختبارات لوحدة `auth` (تسجيل دخول ناجح/فاشل، تسجيل خروج، جلب البيانات).
   - تحديث اختبارات المسارات الحالية لتمرير كوكي الجلسة والتأكد من عمل `401` و `403`.
2. **تحديث التوثيق:**
   - تحديث `university_api_documentation.md` وملف Postman لإضافة مسارات المصادقة وتفعيل حفظ الكوكيز.