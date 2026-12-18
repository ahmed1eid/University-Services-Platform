# AGENTS.md — University Services Platform

> **اقرأ هذا الملف أولاً قبل أي شغل.** هذا الملف يتم توليده تلقائياً بواسطة `scripts/update-progress.mjs` — لا تعدله يدوياً.
>
> آخر تحديث: 2026-12-18 18:01 | الفرع: `main` | آخر Commit: `e5f4e28 2026-12-01 Update dashboard UI.`

---

## 1. نظرة سريعة على المشروع

**University Services Platform** — نظام إدارة خدمات جامعية (أقسام، دكاترة، كورسات، مساعدون تدريسيون، طلاب، وتسجيلات).

| الجزء | التقنية | المسار | المنفذ/الرابط الافتراضي |
|---|---|---|---|
| Backend | Node.js + Express 5 + TypeScript (ESM) | `backend/src` | `http://localhost:5000/api` (من `backend/.env` → `PORT`) |
| Frontend | React 19 + Vite | `frontend/src` | `http://localhost:5173` |
| Database | PostgreSQL (قاعدة `university_services`) | `DB/DB.md` | `localhost:5432` (من `backend/.env` → `DATABASE_URL`) |

- **المعمارية الطبقية للـ Backend:** `Route → Controller → Service → Repository → PostgreSQL` — حافظ عليها لأي ميزة جديدة.
- **أدوات مشتركة:** `backend/src/modules/shared` (`asyncHandler`, `validation`, `errors`, `CRUDS`).
- **شكل الأخطاء الموحّد:** `{ "error": "..." }` مع رموز 400/404/409/500.
- **الواجهة:** تنقّل عبر `window.location.hash` بدون React Router، وتدعم وضع Mock عندما لا يوجد API Base URL.
- **خطة المصادقة الجارية:** `session_authentication_implementation_plan.md`.
- **وصف تفصيلي:** `PROJECT_STRUCTURE.md` | **توثيق API:** `university_api_documentation.md` | **Postman:** `university_management_api.postman_collection.json`.
- **حالة قاعدة البيانات الحيّة:** متصل ✅ — الجداول: `departments`, `courses`, `teaching_assistants`, `student_courses`, `doctors`, `students`, `session`

---

## 2. تشغيل المشروع

الطريقة الأسهل (تشغّل Backend + Frontend + تفتح المتصفح تلقائياً على Windows / macOS / Linux):

```powershell
# Windows: دبل كليك على start.cmd  أو:
node start.mjs
```

```bash
# macOS / Linux:
./start.sh
# أو في أي نظام:
npm start
```

- `node start.mjs --no-open` يشغّل السيرفرات بدون فتح المتصفح، و `--no-watch` يوقف مراقب تحديث AGENTS.md.
- تشغيل يدوي:
  - Backend: `cd backend && npm run dev`
  - Frontend: `cd frontend && npm run dev`

---

## 3. آخر التغييرات (تلقائي من git)

**آخر Commits:**

- `e5f4e28` (2026-12-01) Update dashboard UI.
- `d81c5e2` (2026-12-01) Update CI file.
- `549fa6e` (2026-12-01) Finish testing and fix all errors in the frontend.
- `07ce1c9` (2026-12-01) Resolve merge conflicts with main
- `e2c5b5b` (2026-12-01) Resolve merge conflicts with main
- `f66700e` (2026-12-01) Update CI file
- `24b367b` (2026-11-30) Fix front-end errors and integrate with APIs
- `ed91328` (2026-11-30) Merge pull request #8 from ahmed1eid/khad1jaa

**تغييرات غير ملتزمة حالياً:**

- `backend/package-lock.json` (معدّل)
- `backend/package.json` (معدّل)
- `backend/src/app.ts` (معدّل)
- `package.json` (معدّل)
- `.githooks/` (ملف/مجلد جديد غير متتبَّع)
- `AGENTS.md` (ملف/مجلد جديد غير متتبَّع)
- `PROJECT_STRUCTURE.md` (ملف/مجلد جديد غير متتبَّع)
- `backend/.env.example` (ملف/مجلد جديد غير متتبَّع)
- `backend/src/middlewares/` (ملف/مجلد جديد غير متتبَّع)
- `backend/src/types/express-session.d.ts` (ملف/مجلد جديد غير متتبَّع)
- `frontend/.env.example` (ملف/مجلد جديد غير متتبَّع)
- `scripts/` (ملف/مجلد جديد غير متتبَّع)
- `session_authentication_implementation_plan.md` (ملف/مجلد جديد غير متتبَّع)
- `start.cmd` (ملف/مجلد جديد غير متتبَّع)
- `start.mjs` (ملف/مجلد جديد غير متتبَّع)
- `start.sh` (ملف/مجلد جديد غير متتبَّع)

---

## 4. نسبة الإنجاز: 6/32 (19%)

`████░░░░░░░░░░░░░░░░` 19%

### المرحلة 1 — قاعدة البيانات

- [ ] ⬜ متبقي **جدول `users` + حساب admin مبدئي** — غير موجود في قاعدة البيانات الفعلية وغير مُوثّق في DB/DB.md. أنشئ الجدول (id, email UNIQUE, password_hash, role, student_id NULL, doctor_id NULL, created_at) وأضف Seed لحساب admin.
- [x] ✅ تم **جدول الجلسات `session` لتخزين connect-pg-simple** — موجود في قاعدة البيانات الفعلية لكنه غير مُوثّق في DB/DB.md.
- [ ] ⬜ متبقي **توثيق جداول المصادقة في `DB/DB.md`** — أضف تعريف CREATE TABLE لكل من users و session إلى DB/DB.md.

### المرحلة 2 — إعدادات الخادم والجلسات

- [x] ✅ تم **حزمة `express-session` + أنواعها مثبتة** — مثبتة في backend/package.json.
- [ ] ⬜ متبقي **حزمة `connect-pg-simple` لتخزين الجلسات في PostgreSQL** — غير مثبتة. نفّذ: cd backend && npm i connect-pg-simple && npm i -D @types/connect-pg-simple
- [ ] ⬜ متبقي **حزمة تشفير كلمات المرور (bcrypt / bcryptjs / argon2)** — غير مثبتة. نفّذ: cd backend && npm i bcryptjs (أو bcrypt/argon2) وثبّت أنواعها إن لزم.
- [ ] ⬜ متبقي **تهيئة middleware الجلسات في `backend/src/app.ts`** — app.ts لا يستورد ولا يهيّئ express-session؛ يجب إضافته قبل المسارات مع store و cookie (httpOnly, sameSite: lax, secure في الإنتاج).
- [ ] ⬜ متبقي **تقييد CORS على `CORS_ORIGIN` مع `credentials: true`** — app.ts ما زال يرسل Access-Control-Allow-Origin: * بدون credentials؛ عدّله ليقرأ CORS_ORIGIN ويضيف Access-Control-Allow-Credentials: true.
- [ ] ⬜ متبقي **`SESSION_SECRET` في `backend/.env`** — غير موجود في backend/.env. أضف SESSION_SECRET بقيمة عشوائية طويلة (مثلاً: node -e "console.log(require('crypto').randomBytes(48).toString('hex'))").
- [ ] ⬜ متبقي **`CORS_ORIGIN` في `backend/.env`** — غير موجود. أضف CORS_ORIGIN=http://localhost:5173 إلى backend/.env.

### المرحلة 3 — وحدة المصادقة والوسائط

- [x] ✅ تم **توسيع أنواع الجلسة في `backend/src/types/express-session.d.ts`** — موجود ويضيف user إلى SessionData.
- [x] ✅ تم **Middleware `requireAuth`** — موجود في backend/src/middlewares/requireAuth.ts — ومربوط حالياً على كل مسارات /api، لكن لأن الجلسات غير مهيأة فكل الطلبات ترجع 401.
- [x] ✅ تم **Middleware `requireRole`** — موجود في backend/src/middlewares/requireRole.ts لكنه غير مستخدم في أي Route حتى الآن.
- [ ] ⬜ متبقي **أنواع المصادقة `auth.types.ts` (LoginInput, SessionUser...)** — أنشئ auth.types.ts داخل وحدة auth.
- [ ] ⬜ متبقي **طبقة المستودع `auth.repository.ts` (استعلامات users)** — أنشئ auth.repository.ts لجلب المستخدم بالبريد وتسجيل الجلسات/المستخدمين حسب الحاجة.
- [ ] ⬜ متبقي **طبقة الخدمة `auth.service.ts` (التحقق من كلمة المرور وتجهيز الجلسة)** — أنشئ auth.service.ts للتحقق من البريد/كلمة المرور (بمكتبة تشفير) وتجهيز SessionUser.
- [ ] ⬜ متبقي **طبقة التحكم `auth.controller.ts` (login / logout / me)** — أنشئ auth.controller.ts بمعالجات login و logout و me واستخدم req.session.regenerate عند الدخول.
- [ ] ⬜ متبقي **مسارات `auth.routes.ts` (POST /api/auth/login, POST /api/auth/logout, GET /api/auth/me)** — أنشئ auth.routes.ts واربطها في app.ts.
- [ ] ⬜ متبقي **تركيب مسارات `/api/auth` في `backend/src/app.ts`** — أضف apiRouter.use('/auth', authRouter) قبل أو بعد requireAuth (مسارات auth نفسها يجب ألا تكون محمية بـ requireAuth عدا /me).
- [x] ✅ تم **تطبيق `requireAuth` على مسارات `/api` المحمية** — مطبّق على مسارات departments/doctors/courses/teaching-assistants/students/enrollments.
- [ ] ⬜ متبقي **تطبيق `requireRole` على عمليات الكتابة (POST/PATCH/DELETE)** — لم يُطبّق requireRole على أي Route بعد. أضفه لعمليات POST/PATCH/DELETE حسب الصلاحيات المتفق عليها.

### المرحلة 4 — الواجهة الأمامية

- [ ] ⬜ متبقي **`frontend/src/api.js`: إضافة `credentials: 'include'`** — أضف credentials: 'include' إلى fetch في دالة http داخل frontend/src/api.js.
- [ ] ⬜ متبقي **`frontend/src/api.js`: معالجة استجابة 401 وإرجاع المستخدم لشاشة الدخول** — أضف معالجة لحالة 401 في api.js (إشعار AuthContext لإظهار LoginPage).
- [ ] ⬜ متبقي **إنشاء `AuthContext.jsx` (جلب /api/auth/me عند التحميل + login/logout)** — أنشئ frontend/src/context/AuthContext.jsx.
- [ ] ⬜ متبقي **إنشاء `LoginPage.jsx`** — أنشئ frontend/src/components/LoginPage.jsx.
- [ ] ⬜ متبقي **ربط AuthContext و LoginPage في `App.jsx`** — غلّف التطبيق بـ AuthProvider واعرض LoginPage عند عدم وجود جلسة.
- [ ] ⬜ متبقي **إخفاء/تعطيل أزرار الإضافة والتعديل حسب الدور في `ResourcePage.jsx`** — حدّث ResourcePage.jsx ليعتمد على دور المستخدم من AuthContext.

### المرحلة 5 — الاختبارات والتوثيق

- [ ] ⬜ متبقي **اختبارات Backend لوحدة المصادقة (login ناجح/فاشل، logout، me، 401/403)** — لا توجد اختبارات auth في backend/test حتى الآن.
- [ ] ⬜ متبقي **تحديث اختبارات المسارات الحالية للتعامل مع الجلسات (401/403)** — لا توجد اختبارات تتعامل مع الجلسات. بعد تفعيل requireAuth تحقق من أن اختبارات التكامل/المسارات تمرر الكوكي وتغطي 401/403.
- [ ] ⬜ متبقي **تحديث `university_api_documentation.md` بمسارات /api/auth** — التوثيق لا يذكر مسارات المصادقة بعد.
- [ ] ⬜ متبقي **تحديث مجموعة Postman بمسارات /api/auth** — مجموعة Postman لا تحتوي على مسارات auth.
- [ ] ⬜ متبقي **تحديث `PROJECT_STRUCTURE.md` (إزالة أن الواجهة لا تحتاج مصادقة)** — PROJECT_STRUCTURE.md ما زال يذكر أن Frontend لا يحتاج Authentication وأن CORS يسمح بكل Origins.

---

## 5. المتبقي — الخطوات التالية المقترحة

1. جدول `users` + حساب admin مبدئي — غير موجود في قاعدة البيانات الفعلية وغير مُوثّق في DB/DB.md. أنشئ الجدول (id, email UNIQUE, password_hash, role, student_id NULL, doctor_id NULL, created_at) وأضف Seed لحساب admin.
2. توثيق جداول المصادقة في `DB/DB.md` — أضف تعريف CREATE TABLE لكل من users و session إلى DB/DB.md.
3. حزمة `connect-pg-simple` لتخزين الجلسات في PostgreSQL — غير مثبتة. نفّذ: cd backend && npm i connect-pg-simple && npm i -D @types/connect-pg-simple
4. حزمة تشفير كلمات المرور (bcrypt / bcryptjs / argon2) — غير مثبتة. نفّذ: cd backend && npm i bcryptjs (أو bcrypt/argon2) وثبّت أنواعها إن لزم.

---

## 6. تحذيرات وأمور تحتاج انتباه

1. ⚠️ **كل مسارات `/api` ترجع 401 حالياً**: `requireAuth` مربوط في `app.ts` بينما middleware `express-session` غير مهيأ، لذلك `req.session` غير موجود.
2. ⚠️ الأدوار المعرّفة في `express-session.d.ts` هي `'doctor' | 'student'` بينما الخطة تتطلب `admin` / `staff` / `student` — وحّد تسمية الأدوار قبل بناء وحدة auth و `requireRole`.
3. ⚠️ وسائط `requireAuth` / `requireRole` تُرجع `{ success: false, message }` بينما باقي الـ API يُرجع `{ error }` — وحّد شكل الاستجابة.

---

## 7. أوامر التحقق

```powershell
# Backend
cd backend
npm run typecheck      # tsc --noEmit
npm test               # vitest run
npm run verify         # typecheck + test
npm run build          # tsc → dist/

# Frontend
cd frontend
npm run build          # vite build
npm run lint           # oxlint
```

---

## 8. تحديث هذا الملف تلقائياً

هذا الملف (`AGENTS.md`) يُحدَّث تلقائياً في الحالات التالية:

1. **أثناء تشغيل المشروع:** `start.mjs` يشغّل `scripts/progress-watch.mjs` الذي يراقب تغييرات الملفات (مع تجاهل `node_modules` و `dist` و `.git`) ويحدّث الملف خلال ثوانٍ من أي تعديل.
2. **عند أي Commit / Merge / Checkout:** Git hooks في `.githooks/` (مُفعّلة عبر `core.hooksPath`).
3. **يدوياً في أي وقت:** `npm run progress` — أو راقب باستمرار عبر `npm run progress:watch`.

> عند تعديل الكود أو إضافة ملفات جديدة أو تغيير قاعدة البيانات: شغّل `npm run progress` (أو اعتمد على المراقب) ثم **أعد قراءة AGENTS.md** لمعرفة ما تبقّى قبل البدء في أي مهمة جديدة.

---

## 9. قواعد العمل على المشروع (للـ Agent)

- **لا تبدأ من الصفر:** اقرأ القسم 4 و 5 و 6 هنا، ثم تابع من أول بند متبقٍ في خطة المصادقة (`session_authentication_implementation_plan.md`) دون إعادة تنفيذ ما تم.
- حافظ على المعمارية الطبقية: `routes → controllers → services → repositories`، وملفات الأنواع في `types`.
- استخدم الاستعلامات المُعامَلة (Parameterized Queries) ولا تدمج القيم في SQL.
- عند إضافة Route جديد: أضف تحقق مدخلات (validation) واستخدم `asyncHandler` و `{ error }` في الأخطاء.
- استيرادات TypeScript في Backend يجب أن تنتهي بـ `.js` (NodeNext).
- بعد أي تغيير جوهري: حدّث `AGENTS.md` عبر `npm run progress`، ووثّق تغييرات الـ API في `university_api_documentation.md` ومجموعة Postman إن لزم.
- شغّل `npm run typecheck` و `npm test` في `backend` و `npm run build` في `frontend` قبل إنهاء أي مهمة.
