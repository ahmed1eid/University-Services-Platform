# University Services Platform - Project Structure

## نظرة عامة

المشروع عبارة عن تطبيق لإدارة خدمات الجامعة، ويتكون من:

- **Frontend:** React 19 + Vite.
- **Backend:** Node.js + Express 5 + TypeScript.
- **Database:** PostgreSQL.
- **Authentication & Authorization:** جلسات مخزّنة في PostgreSQL (`express-session` + `connect-pg-simple`) مع RBAC (مستخدمون، أدوار، صلاحيات).
- وضع تجريبي في الواجهة: يعرض بيانات Mock في المتصفح عندما لا يتم تحديد عنوان API.

التطبيق يدير الأقسام، الدكاترة، الكورسات، المساعدين التدريسيين، الطلاب، والتسجيلات بين الطلاب والكورسات، بالإضافة إلى إدارة المستخدمين والأدوار والصلاحيات من حساب الأدمن.

```text
University Services Platform/
|-- backend/
|   |-- src/
|   |   |-- app.ts
|   |   |-- index.ts
|   |   |-- config/
|   |   |-- constants/          # ثوابت المصادقة والصلاحيات
|   |   |-- controllers/        # + auth, users, roles, permissions
|   |   |-- middlewares/        # requireAuth, requirePermission, requireRole
|   |   |-- modules/            # repositories (+ auth, users, roles, permissions)
|   |   |-- routes/             # + auth, users, roles, permissions
|   |   |-- scripts/            # seed-auth.ts (إنشاء الجداول وبيانات الأدمن)
|   |   |-- services/           # + auth, users, roles, permissions
|   |   `-- types/
|   |-- test/
|   |-- .env
|   |-- package.json
|   `-- tsconfig.json
|-- frontend/
|   |-- public/
|   |-- src/
|   |   |-- components/         # + LoginPage, AdminPage
|   |   |-- context/            # AuthContext.jsx
|   |   |-- App.jsx
|   |   |-- App.css
|   |   |-- api.js
|   |   |-- schema.js
|   |   |-- validate.js
|   |   |-- main.jsx
|   |   `-- styles CSS
|   |-- .env
|   |-- index.html
|   |-- package.json
|   `-- vite.config.js
|-- DB/
|   |-- DB.md
|   |-- auth_schema.sql         # مخطط المصادقة والصلاحيات
|   `-- database_erd.pdf
|-- scripts/                    # تحديث AGENTS.md وتثبيت الـ Git hooks
|-- start.mjs / start.cmd / start.sh
|-- README.md
|-- AGENTS.md
|-- university_api_documentation.md
|-- university_management_api.postman_collection.json
`-- PROJECT_STRUCTURE.md
```

---

# 1. Frontend Structure

مسار الواجهة: `frontend/src`

## ملفات التشغيل الأساسية

| الملف | المسؤولية |
|---|---|
| `main.jsx` | نقطة دخول React وربط التطبيق بـ `#root` مع تغليفه بـ `AuthProvider`. |
| `App.jsx` | التحقق من الجلسة، عرض صفحة تسجيل الدخول، التنقل الجانبي المفلتر حسب الصلاحيات (Drawer على الموبايل + Topbar)، Toasts، واختيار الصفحة النشطة. |
| `api.js` | الاتصال بالـ API مع إرسال الكوكي (`credentials: 'include'`)، إدارة وضع Mock، تحويل الطلبات والأخطاء، ودوال `login` / `logout` / `me`. |
| `context/AuthContext.jsx` | حالة المستخدم الحالي، `login` / `logout` / `refresh`، ودوال `can` / `canAll` لفحص الصلاحيات. |
| `schema.js` | تعريف الصفحات والحقول والعلاقات المستخدمة لبناء جداول ونماذج الإدارة (عناوين ووسوم عربية). |
| `validate.js` | تحقق واجهة المستخدم من بيانات النماذج قبل الإرسال برسائل عربية. |
| `App.css` | تنسيقات قديمة من قالب Vite غير مستوردة حالياً. |
| `Dashboard.css` | تنسيق صفحة لوحة الإحصائيات: بطاقات المؤشرات، حلقة المعدل التراكمي، توزيع الأقسام، الوصول السريع، وحالات التحميل/الخطأ (متجاوب ويدعم RTL). |
| `index.css` | نظام التصميم الموحّد: متغيرات الألوان (Light/Dark تلقائي حسب النظام)، RTL، الخطوط، الأزرار، الحقول، الجداول المتحولة لكروت على الموبايل، النوافذ المنبثقة، شاشة الدخول، صفحة الإدارة، الـ Drawer، والـ Toast مع أنيميشن. |

## Components

| المكوّن | المسؤولية |
|---|---|
| `ResourcePage.jsx` | صفحة CRUD العامة للأقسام والدكاترة والكورسات والطلاب والمساعدين التدريسيين. |
| `FormDialog.jsx` | نافذة إنشاء وتعديل السجلات بناءً على تعريفات `schema.js`. |
| `EnrollmentsPage.jsx` | اختيار طالب وكورس، عرض كورسات الطالب، التسجيل والدخول في إنهاء التسجيل. |
| `StudentDetails.jsx` | عرض بيانات الطالب التفصيلية والمواد المسجل بها. |
| `Dashboard.jsx` | جلب الإحصائيات، عدد السجلات، متوسط GPA، وتوزيع الطلاب حسب الأقسام بواجهة عربية حديثة. |
| `LoginPage.jsx` | شاشة تسجيل دخول عربية مقسومة (تعريف بالمنصة + النموذج) مع إظهار/إخفاء كلمة المرور ورسائل الخطأ وتصميم متجاوب. |
| `AdminPage.jsx` | صفحة إدارة المستخدمين والأدوار والصلاحيات بثلاثة تبويبات مع إنشاء وتعديل وحذف حسب الصلاحيات. |
| `Icons.jsx` | مجموعة أيقونات SVG خفيفة (Stroke) مستخدمة في القائمة والأزرار والبطاقات. |

## التنقل

التنقل في الواجهة قائم على `window.location.hash` وليس صفحات Router منفصلة.

الصفحات المتاحة:

- `#dashboard` (تتطلب صلاحيات القراءة للموارد الأساسية)
- `#departments`
- `#doctors`
- `#courses`
- `#teaching-assistants`
- `#students`
- `#enrollments` (تتطلب `enrollments:read` + `students:read` + `courses:read`)
- `#admin` (تتطلب `users:read` أو `roles:read` أو `permissions:read`)

لا تظهر في القائمة الجانبية إلا الصفحات التي يملك المستخدم صلاحية الوصول إليها (`<resource>:read`، ودور `admin` يملك كل الصلاحيات). عند عدم وجود Hash صالح أو عدم امتلاك صلاحية الصفحة الحالية، تُفتح أول صفحة مسموح بها. أزرار الإضافة/التعديل/الحذف داخل الصفحات تظهر فقط عند امتلاك `<resource>:create|update|delete`.

## API Mode وMock Mode

في `api.js` يتم تحديد عنوان API بالترتيب التالي:

1. القيمة المحفوظة في `localStorage` تحت المفتاح `uni_api_base`.
2. `VITE_API_BASE_URL`.
3. `VITE_API_URL`.
4. إذا بقي لا توجد قيمة، يعمل المشروع في وضع Mock.

في وضع API الحقيقي تستخدم الدوال طلبات `fetch` إلى مسارات `/api/...` مع `credentials: 'include'` حتى تُرسل كوكي الجلسة `usp.sid`، وأي استجابة `401` تعيد المستخدم إلى شاشة تسجيل الدخول.
في وضع Mock تستخدم البيانات الداخلية الموجودة في `api.js` لمحاكاة CRUD والتسجيلات من غير Backend، ويمكن الدخول بحساب الأدمن التجريبي `admin@university.edu` / `Admin@12345`.

عند نجاح طلبات الإنشاء والتحديث والحذف، تعيد الواجهة تحميل البيانات المرجعية والجدول لتحديث العرض.

## إدارة الموارد العامة

يعتمد `ResourcePage` على `SCHEMA` لتوليد:

- عنوان الصفحة والوصف.
- حقول الجدول.
- حقول النموذج.
- أنواع الإدخال مثل Email وNumber.
- العلاقات المرجعية مثل Department وDoctor وCourse.
- الفلترة حسب القسم للطلاب والكورسات والدكاترة.
- البحث العام في البيانات.

`ResourcePage` يستخدم دوال `api.js` التالية:

- `list(resource, params)`
- `get(resource, id)`
- `create(resource, data)`
- `update(resource, id, data)`
- `remove(resource, id)`

## لوحة الإحصائيات

تجمع `Dashboard.jsx` البيانات من:

- Students.
- Departments.
- Doctors.
- Courses.
- Teaching Assistants.
- كورسات كل طالب لإيجاد عدد التسجيلات الإجمالي.

تحسب اللوحة:

- عدد السجلات لكل مورد.
- عدد التسجيلات.
- متوسط GPA للطلاب الذين لديهم قيمة صحيحة.
- عدد ونسبة الطلاب في كل قسم.

---

# 2. Backend Structure

مسار الـ Backend: `backend/src`

## التكوين والدخول

| الملف | المسؤولية |
|---|---|
| `index.ts` | إنشاء خادم HTTP، قراءة `PORT` و`HOST`، وتشغيل Graceful Shutdown عند الإيقاف. |
| `app.ts` | إعداد Express، JSON Parsing، CORS، مسارات `/api`، ومعالج الأخطاء النهائي. |
| `config/db.ts` | إنشاء Pool الخاص بـ `pg` وقراءة `DATABASE_URL`. |

القيم المتوقعة في `backend/.env`:

- `DATABASE_URL`
- `PORT`
- `HOST`

إذا لم توجد `DATABASE_URL` عند تحميل `db.ts` يرمى خطأ ويوقف تشغيل الاتصال بقاعدة البيانات.

## معمارية Backend

يتبع الـ Backend نمطًا طبقيًا:

```text
HTTP Request
    -> Route
    -> Controller
    -> Service
    -> Repository
    -> PostgreSQL
```

| الطبقة | المسؤولية |
|---|---|
| `routes` | تعريف مسارات HTTP وربطها بـ Controllers. |
| `controllers` | قراءة طلب HTTP، تمرير المعلمات، وإرجاع Response. |
| `services` | التحقق من القواعد، التحقق من الحقول، والتحقق من الكيانات المرتبطة. |
| `repositories` | تنفيذ SQL وقراءة أو تعديل قاعدة البيانات. |
| `types` | TypeScript interfaces لأنواع الإدخال والإخراج والفلترة. |
| `modules/shared` | Validation مشترك، أخطاء HTTP، CRUD آمن، ووظائف async. |

## Routes

جميع المسارات تبدأ بـ `/api`.

### Departments

| Method | Endpoint | الوظيفة |
|---|---|---|
| GET | `/api/departments` | جلب الأقسام |
| GET | `/api/departments/:id` | جلب قسم |
| POST | `/api/departments` | إنشاء قسم |
| PATCH | `/api/departments/:id` | تعديل قسم |
| DELETE | `/api/departments/:id` | حذف قسم |

### Doctors

| Method | Endpoint | الوظيفة |
|---|---|---|
| GET | `/api/doctors` | جلب الدكاترة |
| GET | `/api/doctors/:id` | جلب دكتور |
| POST | `/api/doctors` | إنشاء دكتور |
| PATCH | `/api/doctors/:id` | تعديل دكتور |
| DELETE | `/api/doctors/:id` | حذف دكتور |

### Courses

| Method | Endpoint | الوظيفة |
|---|---|---|
| GET | `/api/courses` | جلب الكورسات |
| GET | `/api/courses/:id` | جلب كورس وتفاصيله |
| POST | `/api/courses` | إنشاء كورس |
| PATCH | `/api/courses/:id` | تعديل كورس |
| DELETE | `/api/courses/:id` | حذف كورس |

يمكن تمرير `departmentId` و`level` و`doctorId` كـ query parameters عند جلب الكورسات.

### Teaching Assistants

| Method | Endpoint | الوظيفة |
|---|---|---|
| GET | `/api/teaching-assistants` | جلب المساعدين التدريسيين |
| GET | `/api/teaching-assistants/:id` | جلب مساعد تدريسي |
| POST | `/api/teaching-assistants` | إنشاء مساعد تدريسي |
| PATCH | `/api/teaching-assistants/:id` | تعديل مساعد تدريسي |
| DELETE | `/api/teaching-assistants/:id` | حذف مساعد تدريسي |

### Students

| Method | Endpoint | الوظيفة |
|---|---|---|
| GET | `/api/students` | جلب الطلاب |
| GET | `/api/students/:id` | جلب طالب وتفاصيله |
| POST | `/api/students` | إنشاء طالب |
| PATCH | `/api/students/:id` | تعديل طالب |
| DELETE | `/api/students/:id` | حذف طالب |

يدعم جلب الطلاب معاملات البحث والفلترة:

- `search`
- `departmentId`
- `level`

### Enrollments

| Method | Endpoint | الوظيفة |
|---|---|---|
| POST | `/api/enrollments` | تسجيل طالب في كورس |
| DELETE | `/api/enrollments/:studentId/:courseId` | إلغاء تسجيل طالب من كورس |
| GET | `/api/students/:studentId/courses` | جلب كورسات الطالب |
| GET | `/api/courses/:courseId/students` | جلب طلاب الكورس |

## HTTP وValidation

- الطلبات JSON يتم قراءتها بواسطة `express.json()`.
- كل Controller الذي يتعامل مع async يستخدم `asyncHandler`.
- معرفات المسار يجب أن تكون أعدادًا صحيحة موجبة.
- حقول النص يجب ألا تكون فارغة وبحدود طول محددة.
- GPA يجب أن تكون قيمة رقمية بين `0` و`4`.
- الحقول غير المتوقعة في JSON يتم رفضها.
- معرفات العلاقات يتم التحقق منها قبل الإنشاء والتحديث عندما يكون ذلك مطلوبًا.

معالجة الأخطاء تكون بصيغة JSON موحدة:

```json
{
  "error": "Error message"
}
```

حالات الأخطاء الشائعة:

- `400` لبيانات غير صحيحة أو مرجع غير موجود.
- `404` للسجل غير الموجود.
- `409` للقيم الفريدة المكررة.
- `500` لأخطاء السيرفر غير المتوقعة.

---

# 3. Database Structure

قاعدة البيانات PostgreSQL تتكون من الجداول التالية:

## departments

- `id`: SERIAL PRIMARY KEY.
- `name`: اسم القسم.
- `code`: كود فريد للقسم.

## doctors

- `id`: SERIAL PRIMARY KEY.
- `full_name`
- `email`: فريد.
- `department_id`: FK إلى departments، ويصبح `NULL` عند حذف القسم.

## courses

- `id`: SERIAL PRIMARY KEY.
- `name`
- `code`: فريد.
- `level`
- `department_id`: FK إلى departments، ويحذف الكورسات عند حذف القسم.
- `doctor_id`: FK إلى doctors، ويصبح `NULL` عند حذف الدكتور.

## teaching_assistants

- `id`: SERIAL PRIMARY KEY.
- `full_name`
- `email`: فريد.
- `course_id`: FK إلى courses، ويصبح `NULL` عند حذف الكورس.

## students

- `id`: SERIAL PRIMARY KEY.
- `full_name`
- `student_code`: فريد.
- `email`: فريد.
- `level`
- `gpa`
- `total_gpa`
- `department_id`: FK إلى departments، ويصبح `NULL` عند حذف القسم.

## student_courses

جدول ربط many-to-many بين الطلاب والكورسات:

- `student_id`: FK إلى students.
- `course_id`: FK إلى courses.
- `enrolled_at`: Timestamp افتراضي.
- Primary key مركب من `student_id` و`course_id`.

## علاقات البيانات

```text
Department 1 ---- * Doctors
Department 1 ---- * Courses
Department 1 ---- * Students

Doctor 1 ---- * Courses
Course 1 ---- * Teaching Assistants

Student * ---- * Course
via student_courses
```

ملف مخطط قاعدة البيانات الموجود: `DB/database_erd.pdf`

---

# 4. Request Flow Examples

## إنشاء طالب

```text
Frontend FormDialog
  -> api.create('students', data)
  -> POST /api/students
  -> students.routes
  -> students.controller
  -> students.service
  -> verification for department_id
  -> students.repository
  -> PostgreSQL INSERT
  -> JSON Student
  -> ResourcePage reload
```

## تسجيل طالب في كورس

```text
EnrollmentsPage
  -> api.enroll(studentId, courseId)
  -> POST /api/enrollments
  -> enrollments.controller
  -> enrollments.service
  -> enrollments.repository
  -> INSERT INTO student_courses
```

## جلب تفاصيل طالب

```text
StudentDetails
  -> api.studentCourses(studentId)
  -> GET /api/students/:studentId/courses
  -> studentCoursesRouter
  -> enrollments.controller
  -> enrollments.service
  -> JOIN between student_courses and courses
```

---

# 5. Running the Project

## المتطلبات

- Node.js.
- npm.
- PostgreSQL.

## تشغيل قاعدة البيانات

نفذ سكربت إنشاء الجداول من:

```text
DB/DB.md
```

ثم جهز متغير الاتصال في:

```text
backend/.env
```

مثال على اسم المتغير المطلوب:

```text
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DATABASE
PORT=5000
HOST=0.0.0.0
SESSION_SECRET=ضع-قيمة-عشوائية-طويلة-هنا
CORS_ORIGIN=http://localhost:5173
ADMIN_EMAIL=admin@university.edu
ADMIN_PASSWORD=Admin@12345
ADMIN_FULL_NAME=System Administrator
```

ثم أنشئ جداول المصادقة والصلاحيات وبيانات الأدمن الافتراضي:

```powershell
cd "E:\MyWork\University Services Platform\backend"
npm run seed:auth
```

السكربت آمن لإعادة التشغيل (idempotent): ينشئ الجداول إن لم تكن موجودة، يضيف الصلاحيات الافتراضية (35 صلاحية)، ينشئ دور `admin` ويربطه بكل الصلاحيات، وينشئ حساب الأدمن إن لم يكن موجودًا.
الحساب الافتراضي: `admin@university.edu` / `Admin@12345` (يُنصح بتغيير كلمة المرور بعد أول دخول).

لا تحفظ كلمات مرور حقيقية داخل Git أو ملفات توثيق عامة.

## تشغيل Backend

```powershell
cd "E:\MyWork\University Services Platform\backend"
npm install
npm run dev
```

التشغيل الافتراضي: `http://localhost:5000/api` (أو التشغيل الكامل للواجهة والـ Backend معًا عبر `start.cmd` في جذر المشروع).

## تشغيل Frontend في وضع API

أنشئ قيمة داخل `frontend/.env`:

```text
VITE_API_BASE_URL=http://localhost:5000
```

ثم:

```powershell
cd "E:\MyWork\University Services Platform\frontend"
npm install
npm run dev
```

إذا لم يتم تحديد عنوان API، يستخدم Frontend وضع Mock داخليًا.

## تشغيل كليهما من Terminal منفصل

Terminal 1:

```powershell
cd "E:\MyWork\University Services Platform\backend"
npm run dev
```

Terminal 2:

```powershell
cd "E:\MyWork\University Services Platform\frontend"
npm run dev
```

---

# 6. Build, Test, and Verification

## Backend

```powershell
cd "E:\MyWork\University Services Platform\backend"
npm run typecheck
npm test
npm run build
npm run verify
```

## Frontend

```powershell
cd "E:\MyWork\University Services Platform\frontend"
npm run build
npm run lint
npm test
```

## الاختبارات الموجودة

اختبارات الـ Backend موزعة حسب الطبقات:

- Controller tests.
- Service tests.
- Repository tests.
- Shared validation and error tests.
- Shared CRUD helper tests.
- Enrollment tests.

لا توجد حاليًا ملفات اختبار Frontend واضحة في مجلد `frontend/src` ضمن لقطة المشروع.

---

# 7. Important Implementation Notes

- الواجهة تدعم وضعين: API حقيقي أو Demo data داخل المتصفح.
- الـ Backend يمنع حقول الإدخال غير المعروفة ويعتمد على validation قبل SQL.
- الاستعلامات تستخدم parameters بدل دمج القيم مباشرة في SQL.
- تحديث الجداول العامة يتم عبر `updateById` بعد التحقق من أسماء الأعمدة المسموحة.
- القيم الفريدة مثل department code وdoctor email وstudent code وcourse code تتحقق عبر قاعدة البيانات والـ unique constraints.
- حذف الأقسام والكورسات والطلاب له آثار مترابطة عبر `ON DELETE` في PostgreSQL.
- إنشاء وتحديث الطلاب والكورسات يتحقق من وجود العلاقات المرجعية قبل التنفيذ.
- كل مسارات `/api` (ما عدا `POST /api/auth/login` و`POST /api/auth/logout`) تتطلب جلسة نشطة عبر `requireAuth`؛ الجلسة مخزّنة في جدول `"session"` في PostgreSQL وكوكي `usp.sid` (`HttpOnly`، `SameSite=Lax`، و`Secure` في الإنتاج).
- الصلاحيات تُفحص عبر `requirePermission(...)` على كل مسار بصيغة `resource:action`؛ دور `admin` النظامي يملك كل الصلاحيات تلقائياً بما فيها أي صلاحية جديدة. `requireRole(...)` متاح أيضاً لفحص أسماء الأدوار.
- بيانات المستخدم (الأدوار والصلاحيات) تُحمَّل من قاعدة البيانات مع كل طلب، لذا تعديل الأدوار أو تعطيل الحساب يسري فوراً على الجلسات المفتوحة.
- ملف CORS في `app.ts` يسمح فقط بالأصل المحدد في `CORS_ORIGIN` مع `Access-Control-Allow-Credentials: true` و`Vary: Origin`.
- الواجهة تعرض `LoginPage` عند عدم وجود جلسة، وتخفي الصفحات والأزرار غير المصرّح بها، وصفحة `#admin` لإدارة المستخدمين والأدوار والصلاحيات.
- لا يمكن للمستخدم تعطيل/حذف نفسه، ولا يمكن إزالة أو تعطيل أو حذف آخر أدمن نشط، ولا يمكن حذف أو إعادة تسمية دور `admin` النظامي.
