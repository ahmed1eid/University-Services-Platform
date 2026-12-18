# AGENTS.md — University Services Platform

> **اقرأ هذا الملف أولاً قبل أي شغل.** هذا الملف يتم توليده تلقائياً بواسطة `scripts/update-progress.mjs` — لا تعدله يدوياً.
>
> آخر تحديث: 2026-12-18 19:23 | الفرع: `main` | آخر Commit: `33f82f8 2026-12-18 test code`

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
- **حالة قاعدة البيانات الحيّة:** متصل ✅ — الجداول: `departments`, `courses`, `teaching_assistants`, `student_courses`, `doctors`, `students`, `session`, `roles`, `role_permissions`, `permissions`, `users`, `user_roles`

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

- `33f82f8` (2026-12-18) test code
- `e5f4e28` (2026-12-01) Update dashboard UI.
- `d81c5e2` (2026-12-01) Update CI file.
- `549fa6e` (2026-12-01) Finish testing and fix all errors in the frontend.
- `07ce1c9` (2026-12-01) Resolve merge conflicts with main
- `e2c5b5b` (2026-12-01) Resolve merge conflicts with main
- `f66700e` (2026-12-01) Update CI file
- `24b367b` (2026-11-30) Fix front-end errors and integrate with APIs

**تغييرات غير ملتزمة حالياً:**

- `AGENTS.md` (معدّل)
- `DB/DB.md` (معدّل)
- `DB/auth_schema.sql` (مضاف (staged))
- `PROJECT_STRUCTURE.md` (معدّل)
- `backend/package-lock.json` (معدّل)
- `backend/package.json` (معدّل)
- `backend/src/app.ts` (معدّل)
- `backend/src/constants/auth.ts` (مضاف (staged))
- `backend/src/constants/permissions.ts` (مضاف (staged))
- `backend/src/controllers/auth.controller.ts` (مضاف (staged))
- `backend/src/controllers/permissions.controller.ts` (مضاف (staged))
- `backend/src/controllers/roles.controller.ts` (مضاف (staged))
- `backend/src/controllers/users.controller.ts` (مضاف (staged))
- `backend/src/middlewares/requireAuth.ts` (معدّل)
- `backend/src/middlewares/requirePermission.ts` (مضاف (staged))
- `backend/src/middlewares/requireRole.ts` (معدّل)
- `backend/src/modules/auth.repository.ts` (مضاف (staged))
- `backend/src/modules/permissions.repository.ts` (مضاف (staged))
- `backend/src/modules/roles.repository.ts` (مضاف (staged))
- `backend/src/modules/shared/errors.ts` (معدّل)
- `backend/src/modules/users.repository.ts` (مضاف (staged))
- `backend/src/routes/auth.routes.ts` (مضاف (staged))
- `backend/src/routes/courses.routes.ts` (معدّل)
- `backend/src/routes/departments.routes.ts` (معدّل)
- `backend/src/routes/doctors.routes.ts` (معدّل)
- `backend/src/routes/enrollments.routes.ts` (معدّل)
- `backend/src/routes/permissions.routes.ts` (مضاف (staged))
- `backend/src/routes/roles.routes.ts` (مضاف (staged))
- `backend/src/routes/students.routes.ts` (معدّل)
- `backend/src/routes/teaching-assistants.routes.ts` (معدّل)
- `backend/src/routes/users.routes.ts` (مضاف (staged))
- `backend/src/scripts/seed-auth.ts` (مضاف (staged))
- `backend/src/services/auth.service.ts` (مضاف (staged))
- `backend/src/services/permissions.service.ts` (مضاف (staged))
- `backend/src/services/roles.service.ts` (مضاف (staged))
- `backend/src/services/users.service.ts` (مضاف (staged))
- `backend/src/types/auth.types.ts` (مضاف (staged))
- `backend/src/types/express-session.d.ts` (معدّل)
- `backend/src/types/permissions.types.ts` (مضاف (staged))
- `backend/src/types/roles.types.ts` (مضاف (staged))
- `backend/src/types/users.types.ts` (مضاف (staged))
- `backend/test/controllers/auth.controller.test.ts` (مضاف (staged))
- `backend/test/middlewares/auth.middleware.test.ts` (مضاف (staged))
- `backend/test/modules/auth.service.test.ts` (مضاف (staged))
- `backend/test/modules/permissions.service.test.ts` (مضاف (staged))
- `backend/test/modules/roles.service.test.ts` (مضاف (staged))
- `backend/test/modules/users.service.test.ts` (مضاف (staged))
- `frontend/index.html` (معدّل)
- `frontend/src/App.jsx` (معدّل)
- `frontend/src/Dashboard.css` (معدّل)
- `frontend/src/api.js` (معدّل)
- `frontend/src/components/AdminPage.jsx` (مضاف (staged))
- `frontend/src/components/Dashboard.jsx` (معدّل)
- `frontend/src/components/EnrollmentsPage.jsx` (معدّل)
- `frontend/src/components/FormDialog.jsx` (معدّل)
- `frontend/src/components/Icons.jsx` (مضاف (staged))
- `frontend/src/components/LoginPage.jsx` (مضاف (staged))
- `frontend/src/components/ResourcePage.jsx` (معدّل)
- `frontend/src/components/StudentDetails.jsx` (معدّل)
- `frontend/src/context/AuthContext.jsx` (مضاف (staged))
- `frontend/src/index.css` (معدّل)
- `frontend/src/main.jsx` (معدّل)
- `frontend/src/schema.js` (معدّل)
- `frontend/src/validate.js` (معدّل)
- `university_api_documentation.md` (معدّل)
- `university_management_api.postman_collection.json` (معدّل)

---

## 4. نسبة الإنجاز: 30/32 (94%)

`███████████████████░` 94%

### المرحلة 1 — قاعدة البيانات

- [x] ✅ تم **جدول `users` + حساب admin مبدئي** — موجود في قاعدة البيانات الفعلية ومُوثّق في DB/DB.md.
- [x] ✅ تم **جدول الجلسات `session` لتخزين connect-pg-simple** — موجود في قاعدة البيانات الفعلية.
- [x] ✅ تم **توثيق جداول المصادقة في `DB/DB.md`** — الجدولان موثقان في DB/DB.md.

### المرحلة 2 — إعدادات الخادم والجلسات

- [x] ✅ تم **حزمة `express-session` + أنواعها مثبتة** — مثبتة في backend/package.json.
- [x] ✅ تم **حزمة `connect-pg-simple` لتخزين الجلسات في PostgreSQL** — مثبتة.
- [x] ✅ تم **حزمة تشفير كلمات المرور (bcrypt / bcryptjs / argon2)** — المكتبة المستخدمة: bcryptjs.
- [x] ✅ تم **تهيئة middleware الجلسات في `backend/src/app.ts`** — express-session مُركّب في app.ts.
- [ ] ⬜ متبقي **تقييد CORS على `CORS_ORIGIN` مع `credentials: true`** — app.ts ما زال يرسل Access-Control-Allow-Origin: * بدون credentials؛ عدّله ليقرأ CORS_ORIGIN ويضيف Access-Control-Allow-Credentials: true.
- [x] ✅ تم **`SESSION_SECRET` في `backend/.env`** — موجود.
- [x] ✅ تم **`CORS_ORIGIN` في `backend/.env`** — موجود.

### المرحلة 3 — وحدة المصادقة والوسائط

- [x] ✅ تم **توسيع أنواع الجلسة في `backend/src/types/express-session.d.ts`** — موجود ويضيف user إلى SessionData.
- [x] ✅ تم **Middleware `requireAuth`** — موجود في backend/src/middlewares/requireAuth.ts.
- [x] ✅ تم **Middleware `requireRole`** — موجود في backend/src/middlewares/requireRole.ts لكنه غير مستخدم في أي Route حتى الآن.
- [x] ✅ تم **أنواع المصادقة `auth.types.ts` (LoginInput, SessionUser...)** — موجودة.
- [x] ✅ تم **طبقة المستودع `auth.repository.ts` (استعلامات users)** — موجود.
- [x] ✅ تم **طبقة الخدمة `auth.service.ts` (التحقق من كلمة المرور وتجهيز الجلسة)** — موجودة مع مكتبة تشفير.
- [x] ✅ تم **طبقة التحكم `auth.controller.ts` (login / logout / me)** — موجود.
- [x] ✅ تم **مسارات `auth.routes.ts` (POST /api/auth/login, POST /api/auth/logout, GET /api/auth/me)** — موجودة.
- [x] ✅ تم **تركيب مسارات `/api/auth` في `backend/src/app.ts`** — مُركّبة.
- [x] ✅ تم **تطبيق `requireAuth` على مسارات `/api` المحمية** — مطبّق على مسارات departments/doctors/courses/teaching-assistants/students/enrollments.
- [ ] ⬜ متبقي **تطبيق `requireRole` على عمليات الكتابة (POST/PATCH/DELETE)** — لم يُطبّق requireRole على أي Route بعد. أضفه لعمليات POST/PATCH/DELETE حسب الصلاحيات المتفق عليها.

### المرحلة 4 — الواجهة الأمامية

- [x] ✅ تم **`frontend/src/api.js`: إضافة `credentials: 'include'`** — مضاف.
- [x] ✅ تم **`frontend/src/api.js`: معالجة استجابة 401 وإرجاع المستخدم لشاشة الدخول** — مضافة.
- [x] ✅ تم **إنشاء `AuthContext.jsx` (جلب /api/auth/me عند التحميل + login/logout)** — موجود.
- [x] ✅ تم **إنشاء `LoginPage.jsx`** — موجودة.
- [x] ✅ تم **ربط AuthContext و LoginPage في `App.jsx`** — مربوط.
- [x] ✅ تم **إخفاء/تعطيل أزرار الإضافة والتعديل حسب الدور في `ResourcePage.jsx`** — مضاف.

### المرحلة 5 — الاختبارات والتوثيق

- [x] ✅ تم **اختبارات Backend لوحدة المصادقة (login ناجح/فاشل، logout، me، 401/403)** — موجودة.
- [x] ✅ تم **تحديث اختبارات المسارات الحالية للتعامل مع الجلسات (401/403)** — الاختبارات تشير إلى session/cookie.
- [x] ✅ تم **تحديث `university_api_documentation.md` بمسارات /api/auth** — محدّث.
- [x] ✅ تم **تحديث مجموعة Postman بمسارات /api/auth** — محدّثة.
- [x] ✅ تم **تحديث `PROJECT_STRUCTURE.md` (إزالة أن الواجهة لا تحتاج مصادقة)** — محدّث.

---

## 5. المتبقي — الخطوات التالية المقترحة

1. تقييد CORS على `CORS_ORIGIN` مع `credentials: true` — app.ts ما زال يرسل Access-Control-Allow-Origin: * بدون credentials؛ عدّله ليقرأ CORS_ORIGIN ويضيف Access-Control-Allow-Credentials: true.
2. تطبيق `requireRole` على عمليات الكتابة (POST/PATCH/DELETE) — لم يُطبّق requireRole على أي Route بعد. أضفه لعمليات POST/PATCH/DELETE حسب الصلاحيات المتفق عليها.

---

## 6. تحذيرات وأمور تحتاج انتباه

1. ⚠️ الجلسات مهيأة لكن CORS ما زال غير مضبوط على CORS_ORIGIN مع credentials: true.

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
