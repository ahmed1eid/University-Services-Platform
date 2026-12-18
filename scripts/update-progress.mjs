#!/usr/bin/env node
/**
 * Auto-generates AGENTS.md (the file OpenCode reads first) from the real state
 * of the repository: git history, uncommitted changes, code/DB inspection and
 * the authentication implementation checklist.
 *
 * Run manually:   npm run progress
 * Watch changes:  npm run progress:watch
 * Git hooks:      .githooks/* (installed by `npm run hooks:install`)
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const SELF = fileURLToPath(import.meta.url);
export const ROOT = path.resolve(path.dirname(SELF), '..');
const OUTPUT = path.join(ROOT, 'AGENTS.md');

const SKIP_DIRS = new Set([
  'node_modules', '.git', 'dist', 'build', 'coverage', '.next', '.cache', 'venv', '.venv', '__pycache__',
]);

const read = (rel) => {
  try {
    return fs.readFileSync(path.join(ROOT, rel), 'utf8');
  } catch {
    return '';
  }
};
const exists = (rel) => fs.existsSync(path.join(ROOT, rel));
const readJson = (rel) => {
  try {
    return JSON.parse(read(rel));
  } catch {
    return {};
  }
};

function walkFiles(relDir, filterDir = () => true) {
  const out = [];
  const start = path.join(ROOT, relDir);
  if (!fs.existsSync(start)) return out;
  const stack = [start];
  while (stack.length) {
    const dir = stack.pop();
    let entries = [];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (SKIP_DIRS.has(entry.name)) continue;
        if (filterDir(path.relative(ROOT, full).replace(/\\/g, '/'))) stack.push(full);
      } else if (entry.isFile()) {
        out.push(path.relative(ROOT, full).replace(/\\/g, '/'));
      }
    }
  }
  return out;
}

function gitRaw(args, fallback = '') {
  try {
    return execFileSync('git', args, {
      cwd: ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
  } catch {
    return fallback;
  }
}

function git(args, fallback = '') {
  return gitRaw(args, fallback).trim();
}

function nowLocal() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

async function probeDatabase() {
  const pkgPath = path.join(ROOT, 'backend', 'package.json');
  if (!exists('backend/node_modules/pg/package.json') || !fs.existsSync(pkgPath)) return null;
  const env = read('backend/.env');
  const m = env.match(/^\s*DATABASE_URL\s*=\s*["']?([^"'\r\n]+)["']?/m);
  if (!m) return null;
  let client;
  try {
    const req = createRequire(pkgPath);
    const pg = req('pg');
    client = new pg.Client({ connectionString: m[1].trim(), connectionTimeoutMillis: 2000 });
    await client.connect();
    const result = await client.query(
      "select table_name from information_schema.tables where table_schema = 'public'",
    );
    return { ok: true, tables: result.rows.map((r) => r.table_name) };
  } catch (error) {
    return { ok: false, error: error.message };
  } finally {
    if (client) {
      try {
        await client.end();
      } catch {
        /* ignore */
      }
    }
  }
}

function badge(done, yes = 'تم', no = 'متبقي') {
  return done ? `✅ ${yes}` : `⬜ ${no}`;
}

export async function renderProgress() {
  const branch = git(['rev-parse', '--abbrev-ref', 'HEAD'], '(no git)');
  const lastCommit = git(['log', '-1', '--date=short', '--pretty=format:%h %ad %s'], '');
  const commits = git(['log', '-8', '--date=short', '--pretty=format:%h|%ad|%s'], '');
  const statusRaw = gitRaw(['status', '--porcelain'], '').replace(/\s+$/, '');
  const statusLines = statusRaw ? statusRaw.split('\n').filter(Boolean) : [];

  // ---------------------------------------------------------------- Backend
  const backendPkg = readJson('backend/package.json');
  const backendDeps = { ...(backendPkg.dependencies || {}), ...(backendPkg.devDependencies || {}) };
  const hasDep = (re) => Object.keys(backendDeps).some((d) => re.test(d));

  const backendSrcFiles = walkFiles('backend/src');
  const hasSrcFile = (re) => backendSrcFiles.some((f) => re.test(f));

  const appTs = read('backend/src/app.ts');
  const backendEnv = read('backend/.env');
  const sessionTypes = read('backend/src/types/express-session.d.ts');
  const requireAuthSrc = read('backend/src/middlewares/requireAuth.ts');
  const requireRoleSrc = read('backend/src/middlewares/requireRole.ts');
  const routeFiles = walkFiles('backend/src/routes');
  const routesText = routeFiles.map((f) => read(f)).join('\n');

  const expressSessionPkg = hasDep(/^(express-session|@types\/express-session)$/) && !!backendDeps['express-session'];
  const sessionPkgAndTypes = !!backendDeps['express-session'] && !!backendDeps['@types/express-session'];
  const pgSimpleStore = hasDep(/^(connect-pg-simple|@types\/connect-pg-simple)$/)
    ? !!backendDeps['connect-pg-simple']
    : false;
  const hashLib = Object.keys(backendDeps).find((d) => /^(bcrypt|bcryptjs|argon2)$/.test(d)) || null;

  const sessionConfigured = /from\s+['"]express-session['"]/.test(appTs) && /\bsession\s*\(\s*\{/.test(appTs);
  const corsLocked =
    /credentials\s*:\s*true/.test(appTs) &&
    !/['"]Access-Control-Allow-Origin['"]\s*,\s*['"]\*['"]/.test(appTs);
  const envSessionSecret = /^\s*SESSION_SECRET\s*=\s*\S+/m.test(backendEnv);
  const envCorsOrigin = /^\s*CORS_ORIGIN\s*=\s*\S+/m.test(backendEnv);

  const hasRequireAuthFile = exists('backend/src/middlewares/requireAuth.ts');
  const hasRequireRoleFile = exists('backend/src/middlewares/requireRole.ts');
  const requireAuthApplied = /apiRouter\.use\([^)]*requireAuth/.test(appTs);
  const requireRoleApplied = /requireRole/.test(routesText);

  const authFiles = {
    types: hasSrcFile(/(^|\/)auth\.types\.ts$/),
    repository: hasSrcFile(/(^|\/)auth\.repository\.ts$/),
    service: hasSrcFile(/(^|\/)auth\.service\.ts$/),
    controller: hasSrcFile(/(^|\/)auth\.controller\.ts$/),
    routes: hasSrcFile(/(^|\/)auth\.routes\.ts$/),
  };
  const authMounted = /['"]\/auth['"]/.test(appTs) || /['"]\/auth['"]/.test(read('backend/src/routes/index.ts'));

  // ---------------------------------------------------------------- Database
  const dbMd = read('DB/DB.md');
  const dbProbe = await probeDatabase();
  const liveTables = dbProbe?.ok ? dbProbe.tables : null;
  const usersInDoc = /CREATE\s+TABLE\s+(IF\s+NOT\s+EXISTS\s+)?["']?users["']?/i.test(dbMd);
  const sessionInDoc = /CREATE\s+TABLE\s+(IF\s+NOT\s+EXISTS\s+)?["']?(session|user_sessions)["']?/i.test(dbMd);
  const usersLive = liveTables ? liveTables.includes('users') : null;
  const sessionLive = liveTables ? liveTables.includes('session') : null;
  const usersDone = usersLive === true || (usersLive === null && usersInDoc);
  const sessionDone = sessionLive === true || sessionInDoc;

  // ---------------------------------------------------------------- Frontend
  const apiJs = read('frontend/src/api.js');
  const appJsx = read('frontend/src/App.jsx');
  const resourcePageJsx = read('frontend/src/components/ResourcePage.jsx');
  const frontendFiles = walkFiles('frontend/src');
  const hasApiCredentials = /credentials\s*:\s*['"]include['"]/.test(apiJs);
  const has401Handling = /\b401\b/.test(apiJs);
  const hasAuthContext = frontendFiles.some((f) => /AuthContext\.(jsx?|tsx?)$/.test(f));
  const hasLoginPage = frontendFiles.some((f) => /LoginPage\.(jsx?|tsx?)$/.test(f));
  const authInApp = /AuthContext|LoginPage|login/i.test(appJsx);
  const roleGating = /useAuth|AuthContext|currentUser|userRole|canWrite|canEdit|canDelete|canManage|isAdmin|hasRole|requireRole/.test(
    resourcePageJsx,
  );

  const frontendTests = walkFiles('frontend/src').filter((f) => /\.(test|spec)\.[jt]sx?$/.test(f));
  const anyFrontendAuthTest = frontendTests.some((f) => /auth|login/i.test(f) || /auth|login/i.test(read(f)));

  // ---------------------------------------------------------------- Tests & Docs
  const backendTestFiles = walkFiles('backend/test');
  const authBackendTests = backendTestFiles.some(
    (f) => /auth/i.test(f) || /\/api\/auth|\/auth\/(login|logout|me)/.test(read(f)),
  );
  const testsMentionSession = backendTestFiles.some((f) => /req\.session|\.session\b|cookie|Set-Cookie/i.test(read(f)));

  const apiDocs = read('university_api_documentation.md');
  const postman = read('university_management_api.postman_collection.json');
  const structureDoc = read('PROJECT_STRUCTURE.md');
  const docsUpdated = /\/api\/auth|\/auth\/login/.test(apiDocs);
  const postmanUpdated = /\/api\/auth|\/auth\/login|\/auth\/logout|\/auth\/me/.test(postman);
  const structureUpdated = !!structureDoc && !/لا يحتاج إلى Authentication|لا توجد حاليًا طبقة تسجيل دخول/.test(structureDoc);

  // ---------------------------------------------------------------- Tasks
  const tasks = [
    // Phase 1 - Database
    {
      phase: 'المرحلة 1 — قاعدة البيانات',
      title: 'جدول `users` + حساب admin مبدئي',
      done: usersDone,
      detail: usersDone
        ? `موجود${usersLive ? ' في قاعدة البيانات الفعلية' : ''}${usersInDoc ? ' ومُوثّق في DB/DB.md' : ''}.`
        : `غير موجود${usersLive === false ? ' في قاعدة البيانات الفعلية' : ''}${usersInDoc ? '' : ' وغير مُوثّق في DB/DB.md'}. أنشئ الجدول (id, email UNIQUE, password_hash, role, student_id NULL, doctor_id NULL, created_at) وأضف Seed لحساب admin.`,
    },
    {
      phase: 'المرحلة 1 — قاعدة البيانات',
      title: 'جدول الجلسات `session` لتخزين connect-pg-simple',
      done: sessionDone,
      detail: sessionDone
        ? `موجود${sessionLive ? ' في قاعدة البيانات الفعلية' : ''}${sessionInDoc ? '' : ' لكنه غير مُوثّق في DB/DB.md'}.`
        : 'غير موجود. أنشئ جدول session (sid, sess, expire) أو دع المكتبة تنشئه ثم وثّقه في DB/DB.md.',
    },
    {
      phase: 'المرحلة 1 — قاعدة البيانات',
      title: 'توثيق جداول المصادقة في `DB/DB.md`',
      done: usersInDoc && sessionInDoc,
      detail: usersInDoc && sessionInDoc
        ? 'الجدولان موثقان في DB/DB.md.'
        : 'أضف تعريف CREATE TABLE لكل من users و session إلى DB/DB.md.',
    },

    // Phase 2 - Backend core
    {
      phase: 'المرحلة 2 — إعدادات الخادم والجلسات',
      title: 'حزمة `express-session` + أنواعها مثبتة',
      done: sessionPkgAndTypes,
      detail: sessionPkgAndTypes
        ? 'مثبتة في backend/package.json.'
        : 'ثبّت express-session و @types/express-session في backend.',
    },
    {
      phase: 'المرحلة 2 — إعدادات الخادم والجلسات',
      title: 'حزمة `connect-pg-simple` لتخزين الجلسات في PostgreSQL',
      done: pgSimpleStore,
      detail: pgSimpleStore
        ? 'مثبتة.'
        : 'غير مثبتة. نفّذ: cd backend && npm i connect-pg-simple && npm i -D @types/connect-pg-simple',
    },
    {
      phase: 'المرحلة 2 — إعدادات الخادم والجلسات',
      title: 'حزمة تشفير كلمات المرور (bcrypt / bcryptjs / argon2)',
      done: !!hashLib,
      detail: hashLib
        ? `المكتبة المستخدمة: ${hashLib}.`
        : 'غير مثبتة. نفّذ: cd backend && npm i bcryptjs (أو bcrypt/argon2) وثبّت أنواعها إن لزم.',
    },
    {
      phase: 'المرحلة 2 — إعدادات الخادم والجلسات',
      title: 'تهيئة middleware الجلسات في `backend/src/app.ts`',
      done: sessionConfigured,
      detail: sessionConfigured
        ? 'express-session مُركّب في app.ts.'
        : 'app.ts لا يستورد ولا يهيّئ express-session؛ يجب إضافته قبل المسارات مع store و cookie (httpOnly, sameSite: lax, secure في الإنتاج).',
    },
    {
      phase: 'المرحلة 2 — إعدادات الخادم والجلسات',
      title: 'تقييد CORS على `CORS_ORIGIN` مع `credentials: true`',
      done: corsLocked,
      detail: corsLocked
        ? 'CORS مقيّد مع credentials.'
        : 'app.ts ما زال يرسل Access-Control-Allow-Origin: * بدون credentials؛ عدّله ليقرأ CORS_ORIGIN ويضيف Access-Control-Allow-Credentials: true.',
    },
    {
      phase: 'المرحلة 2 — إعدادات الخادم والجلسات',
      title: '`SESSION_SECRET` في `backend/.env`',
      done: envSessionSecret,
      detail: envSessionSecret
        ? 'موجود.'
        : 'غير موجود في backend/.env. أضف SESSION_SECRET بقيمة عشوائية طويلة (مثلاً: node -e "console.log(require(\'crypto\').randomBytes(48).toString(\'hex\'))").',
    },
    {
      phase: 'المرحلة 2 — إعدادات الخادم والجلسات',
      title: '`CORS_ORIGIN` في `backend/.env`',
      done: envCorsOrigin,
      detail: envCorsOrigin ? 'موجود.' : 'غير موجود. أضف CORS_ORIGIN=http://localhost:5173 إلى backend/.env.',
    },

    // Phase 3 - Auth module & middlewares
    {
      phase: 'المرحلة 3 — وحدة المصادقة والوسائط',
      title: 'توسيع أنواع الجلسة في `backend/src/types/express-session.d.ts`',
      done: /declare\s+module\s+['"]express-session['"]/.test(sessionTypes) && /SessionUser/.test(sessionTypes),
      detail: /declare\s+module\s+['"]express-session['"]/.test(sessionTypes)
        ? 'موجود ويضيف user إلى SessionData.'
        : 'أنشئ express-session.d.ts وعرّف SessionData.user.',
    },
    {
      phase: 'المرحلة 3 — وحدة المصادقة والوسائط',
      title: 'Middleware `requireAuth`',
      done: hasRequireAuthFile,
      detail: hasRequireAuthFile
        ? `موجود في backend/src/middlewares/requireAuth.ts${requireAuthApplied && !sessionConfigured ? ' — ومربوط حالياً على كل مسارات /api، لكن لأن الجلسات غير مهيأة فكل الطلبات ترجع 401.' : '.'}`
        : 'أنشئ backend/src/middlewares/requireAuth.ts.',
    },
    {
      phase: 'المرحلة 3 — وحدة المصادقة والوسائط',
      title: 'Middleware `requireRole`',
      done: hasRequireRoleFile,
      detail: hasRequireRoleFile
        ? `موجود في backend/src/middlewares/requireRole.ts${requireRoleApplied ? '' : ' لكنه غير مستخدم في أي Route حتى الآن.'}`
        : 'أنشئ backend/src/middlewares/requireRole.ts.',
    },
    {
      phase: 'المرحلة 3 — وحدة المصادقة والوسائط',
      title: 'أنواع المصادقة `auth.types.ts` (LoginInput, SessionUser...)',
      done: authFiles.types,
      detail: authFiles.types ? 'موجودة.' : 'أنشئ auth.types.ts داخل وحدة auth.',
    },
    {
      phase: 'المرحلة 3 — وحدة المصادقة والوسائط',
      title: 'طبقة المستودع `auth.repository.ts` (استعلامات users)',
      done: authFiles.repository,
      detail: authFiles.repository
        ? 'موجود.'
        : 'أنشئ auth.repository.ts لجلب المستخدم بالبريد وتسجيل الجلسات/المستخدمين حسب الحاجة.',
    },
    {
      phase: 'المرحلة 3 — وحدة المصادقة والوسائط',
      title: 'طبقة الخدمة `auth.service.ts` (التحقق من كلمة المرور وتجهيز الجلسة)',
      done: authFiles.service && !!hashLib,
      detail: authFiles.service
        ? !!hashLib
          ? 'موجودة مع مكتبة تشفير.'
          : 'الملف موجود لكن لا توجد مكتبة تشفير مثبتة (bcrypt/bcryptjs/argon2).'
        : 'أنشئ auth.service.ts للتحقق من البريد/كلمة المرور (بمكتبة تشفير) وتجهيز SessionUser.',
    },
    {
      phase: 'المرحلة 3 — وحدة المصادقة والوسائط',
      title: 'طبقة التحكم `auth.controller.ts` (login / logout / me)',
      done: authFiles.controller,
      detail: authFiles.controller ? 'موجود.' : 'أنشئ auth.controller.ts بمعالجات login و logout و me واستخدم req.session.regenerate عند الدخول.',
    },
    {
      phase: 'المرحلة 3 — وحدة المصادقة والوسائط',
      title: 'مسارات `auth.routes.ts` (POST /api/auth/login, POST /api/auth/logout, GET /api/auth/me)',
      done: authFiles.routes,
      detail: authFiles.routes ? 'موجودة.' : 'أنشئ auth.routes.ts واربطها في app.ts.',
    },
    {
      phase: 'المرحلة 3 — وحدة المصادقة والوسائط',
      title: 'تركيب مسارات `/api/auth` في `backend/src/app.ts`',
      done: authMounted,
      detail: authMounted ? 'مُركّبة.' : 'أضف apiRouter.use(\'/auth\', authRouter) قبل أو بعد requireAuth (مسارات auth نفسها يجب ألا تكون محمية بـ requireAuth عدا /me).',
    },
    {
      phase: 'المرحلة 3 — وحدة المصادقة والوسائط',
      title: 'تطبيق `requireAuth` على مسارات `/api` المحمية',
      done: requireAuthApplied,
      detail: requireAuthApplied
        ? 'مطبّق على مسارات departments/doctors/courses/teaching-assistants/students/enrollments.'
        : 'طبّق requireAuth على مسارات /api المحمية.',
    },
    {
      phase: 'المرحلة 3 — وحدة المصادقة والوسائط',
      title: 'تطبيق `requireRole` على عمليات الكتابة (POST/PATCH/DELETE)',
      done: requireRoleApplied,
      detail: requireRoleApplied
        ? 'مطبّق في ملفات المسارات.'
        : 'لم يُطبّق requireRole على أي Route بعد. أضفه لعمليات POST/PATCH/DELETE حسب الصلاحيات المتفق عليها.',
    },

    // Phase 4 - Frontend
    {
      phase: 'المرحلة 4 — الواجهة الأمامية',
      title: '`frontend/src/api.js`: إضافة `credentials: \'include\'`',
      done: hasApiCredentials,
      detail: hasApiCredentials
        ? 'مضاف.'
        : 'أضف credentials: \'include\' إلى fetch في دالة http داخل frontend/src/api.js.',
    },
    {
      phase: 'المرحلة 4 — الواجهة الأمامية',
      title: '`frontend/src/api.js`: معالجة استجابة 401 وإرجاع المستخدم لشاشة الدخول',
      done: has401Handling,
      detail: has401Handling ? 'مضافة.' : 'أضف معالجة لحالة 401 في api.js (إشعار AuthContext لإظهار LoginPage).',
    },
    {
      phase: 'المرحلة 4 — الواجهة الأمامية',
      title: 'إنشاء `AuthContext.jsx` (جلب /api/auth/me عند التحميل + login/logout)',
      done: hasAuthContext,
      detail: hasAuthContext ? 'موجود.' : 'أنشئ frontend/src/context/AuthContext.jsx.',
    },
    {
      phase: 'المرحلة 4 — الواجهة الأمامية',
      title: 'إنشاء `LoginPage.jsx`',
      done: hasLoginPage,
      detail: hasLoginPage ? 'موجودة.' : 'أنشئ frontend/src/components/LoginPage.jsx.',
    },
    {
      phase: 'المرحلة 4 — الواجهة الأمامية',
      title: 'ربط AuthContext و LoginPage في `App.jsx`',
      done: authInApp,
      detail: authInApp ? 'مربوط.' : 'غلّف التطبيق بـ AuthProvider واعرض LoginPage عند عدم وجود جلسة.',
    },
    {
      phase: 'المرحلة 4 — الواجهة الأمامية',
      title: 'إخفاء/تعطيل أزرار الإضافة والتعديل حسب الدور في `ResourcePage.jsx`',
      done: roleGating,
      detail: roleGating ? 'مضاف.' : 'حدّث ResourcePage.jsx ليعتمد على دور المستخدم من AuthContext.',
    },

    // Phase 5 - Tests & Docs
    {
      phase: 'المرحلة 5 — الاختبارات والتوثيق',
      title: 'اختبارات Backend لوحدة المصادقة (login ناجح/فاشل، logout، me، 401/403)',
      done: authBackendTests,
      detail: authBackendTests ? 'موجودة.' : 'لا توجد اختبارات auth في backend/test حتى الآن.',
    },
    {
      phase: 'المرحلة 5 — الاختبارات والتوثيق',
      title: 'تحديث اختبارات المسارات الحالية للتعامل مع الجلسات (401/403)',
      done: testsMentionSession,
      detail: testsMentionSession
        ? 'الاختبارات تشير إلى session/cookie.'
        : 'لا توجد اختبارات تتعامل مع الجلسات. بعد تفعيل requireAuth تحقق من أن اختبارات التكامل/المسارات تمرر الكوكي وتغطي 401/403.',
    },
    {
      phase: 'المرحلة 5 — الاختبارات والتوثيق',
      title: 'تحديث `university_api_documentation.md` بمسارات /api/auth',
      done: docsUpdated,
      detail: docsUpdated ? 'محدّث.' : 'التوثيق لا يذكر مسارات المصادقة بعد.',
    },
    {
      phase: 'المرحلة 5 — الاختبارات والتوثيق',
      title: 'تحديث مجموعة Postman بمسارات /api/auth',
      done: postmanUpdated,
      detail: postmanUpdated ? 'محدّثة.' : 'مجموعة Postman لا تحتوي على مسارات auth.',
    },
    {
      phase: 'المرحلة 5 — الاختبارات والتوثيق',
      title: 'تحديث `PROJECT_STRUCTURE.md` (إزالة أن الواجهة لا تحتاج مصادقة)',
      done: structureUpdated,
      detail: structureUpdated ? 'محدّث.' : 'PROJECT_STRUCTURE.md ما زال يذكر أن Frontend لا يحتاج Authentication وأن CORS يسمح بكل Origins.',
    },
  ];

  // ---------------------------------------------------------------- Warnings
  const warnings = [];
  if (requireAuthApplied && !sessionConfigured) {
    warnings.push(
      '**كل مسارات `/api` ترجع 401 حالياً**: `requireAuth` مربوط في `app.ts` بينما middleware `express-session` غير مهيأ، لذلك `req.session` غير موجود.',
    );
  } else if (requireAuthApplied && sessionConfigured && !corsLocked) {
    warnings.push('الجلسات مهيأة لكن CORS ما زال غير مضبوط على CORS_ORIGIN مع credentials: true.');
  }
  const roleMatch = sessionTypes.match(/export\s+type\s+UserRole\s*=\s*([^;]+);/);
  if (roleMatch && !/admin/.test(roleMatch[1])) {
    warnings.push(
      `الأدوار المعرّفة في \`express-session.d.ts\` هي \`${roleMatch[1].trim()}\` بينما الخطة تتطلب \`admin\` / \`staff\` / \`student\` — وحّد تسمية الأدوار قبل بناء وحدة auth و \`requireRole\`.`,
    );
  }
  if (hasRequireAuthFile || hasRequireRoleFile) {
    const shape = `${requireAuthSrc}\n${requireRoleSrc}`;
    if (/success\s*:\s*false/.test(shape)) {
      warnings.push(
        'وسائط `requireAuth` / `requireRole` تُرجع `{ success: false, message }` بينما باقي الـ API يُرجع `{ error }` — وحّد شكل الاستجابة.',
      );
    }
  }
  if (dbProbe === null) {
    warnings.push('لم يتم فحص قاعدة البيانات الحيّة (backend/node_modules/pg غير مثبت أو DATABASE_URL غير موجود).');
  } else if (dbProbe.ok === false) {
    warnings.push(`تعذّر الاتصال بقاعدة البيانات أثناء الفحص: ${dbProbe.error}`);
  }
  if (!exists('backend/.env')) warnings.push('`backend/.env` غير موجود — انسخه من `backend/.env.example`.');
  if (!exists('frontend/.env')) warnings.push('`frontend/.env` غير موجود — انسخه من `frontend/.env.example`.');

  // ---------------------------------------------------------------- Render
  const doneCount = tasks.filter((t) => t.done).length;
  const total = tasks.length;
  const pct = Math.round((doneCount / total) * 100);
  const bar = '█'.repeat(Math.round(pct / 5)).padEnd(20, '░');

  const phases = [...new Set(tasks.map((t) => t.phase))];
  const tasksMd = phases
    .map((phase) => {
      const items = tasks.filter((t) => t.phase === phase);
      const lines = items.map(
        (t) => `- [${t.done ? 'x' : ' '}] ${badge(t.done)} **${t.title}** — ${t.detail}`,
      );
      return `### ${phase}\n\n${lines.join('\n')}`;
    })
    .join('\n\n');

  const remaining = tasks.filter((t) => !t.done);
  const nextUp = remaining.slice(0, 4).map((t, i) => `${i + 1}. ${t.title} — ${t.detail}`);

  const statusLabels = { M: 'معدّل', A: 'مضاف (staged)', D: 'محذوف', R: 'معاد تسميته' };
  const statusMd = statusLines.length
    ? statusLines
        .map((line) => {
          const code = line.slice(0, 2).trim();
          const file = line.slice(3).trim();
          if (code === '??') return `- \`${file}\` (ملف/مجلد جديد غير متتبَّع)`;
          const label = statusLabels[code[0]] || code;
          return `- \`${file}\` (${label})`;
        })
        .join('\n')
    : '- لا توجد تغييرات غير ملتزمة في المشروع (Working tree clean).';

  const commitsMd = commits
    ? commits
        .split('\n')
        .filter(Boolean)
        .map((line) => {
          const [hash, date, ...rest] = line.split('|');
          return `- \`${hash}\` (${date}) ${rest.join('|')}`;
        })
        .join('\n')
    : '- (لا يوجد سجل git متاح)';

  const liveDbMd = dbProbe?.ok
    ? `متصل ✅ — الجداول: ${dbProbe.tables.map((t) => '`' + t + '`').join(', ') || '(لا شيء)'}`
    : dbProbe?.ok === false
      ? `غير متصل ❌ (${dbProbe.error})`
      : 'لم يتم الفحص';

  const warningsMd = warnings.length
    ? warnings.map((w, i) => `${i + 1}. ⚠️ ${w}`).join('\n')
    : 'لا توجد تحذيرات.';

  return `# AGENTS.md — University Services Platform

> **اقرأ هذا الملف أولاً قبل أي شغل.** هذا الملف يتم توليده تلقائياً بواسطة \`scripts/update-progress.mjs\` — لا تعدله يدوياً.
>
> آخر تحديث: ${nowLocal()} | الفرع: \`${branch}\` | آخر Commit: \`${lastCommit || 'لا يوجد'}\`

---

## 1. نظرة سريعة على المشروع

**University Services Platform** — نظام إدارة خدمات جامعية (أقسام، دكاترة، كورسات، مساعدون تدريسيون، طلاب، وتسجيلات).

| الجزء | التقنية | المسار | المنفذ/الرابط الافتراضي |
|---|---|---|---|
| Backend | Node.js + Express 5 + TypeScript (ESM) | \`backend/src\` | \`http://localhost:5000/api\` (من \`backend/.env\` → \`PORT\`) |
| Frontend | React 19 + Vite | \`frontend/src\` | \`http://localhost:5173\` |
| Database | PostgreSQL (قاعدة \`university_services\`) | \`DB/DB.md\` | \`localhost:5432\` (من \`backend/.env\` → \`DATABASE_URL\`) |

- **المعمارية الطبقية للـ Backend:** \`Route → Controller → Service → Repository → PostgreSQL\` — حافظ عليها لأي ميزة جديدة.
- **أدوات مشتركة:** \`backend/src/modules/shared\` (\`asyncHandler\`, \`validation\`, \`errors\`, \`CRUDS\`).
- **شكل الأخطاء الموحّد:** \`{ "error": "..." }\` مع رموز 400/404/409/500.
- **الواجهة:** تنقّل عبر \`window.location.hash\` بدون React Router، وتدعم وضع Mock عندما لا يوجد API Base URL.
- **خطة المصادقة الجارية:** \`session_authentication_implementation_plan.md\`.
- **وصف تفصيلي:** \`PROJECT_STRUCTURE.md\` | **توثيق API:** \`university_api_documentation.md\` | **Postman:** \`university_management_api.postman_collection.json\`.
- **حالة قاعدة البيانات الحيّة:** ${liveDbMd}

---

## 2. تشغيل المشروع

الطريقة الأسهل (تشغّل Backend + Frontend + تفتح المتصفح تلقائياً على Windows / macOS / Linux):

\`\`\`powershell
# Windows: دبل كليك على start.cmd  أو:
node start.mjs
\`\`\`

\`\`\`bash
# macOS / Linux:
./start.sh
# أو في أي نظام:
npm start
\`\`\`

- \`node start.mjs --no-open\` يشغّل السيرفرات بدون فتح المتصفح، و \`--no-watch\` يوقف مراقب تحديث AGENTS.md.
- تشغيل يدوي:
  - Backend: \`cd backend && npm run dev\`
  - Frontend: \`cd frontend && npm run dev\`

---

## 3. آخر التغييرات (تلقائي من git)

**آخر Commits:**

${commitsMd}

**تغييرات غير ملتزمة حالياً:**

${statusMd}

---

## 4. نسبة الإنجاز: ${doneCount}/${total} (${pct}%)

\`${bar}\` ${pct}%

${tasksMd}

---

## 5. المتبقي — الخطوات التالية المقترحة

${nextUp.length ? nextUp.join('\n') : '🎉 كل بنود الخطة مكتملة — راجع الاختبارات ثم حدّث التوثيق.'}

---

## 6. تحذيرات وأمور تحتاج انتباه

${warningsMd}

---

## 7. أوامر التحقق

\`\`\`powershell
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
\`\`\`

---

## 8. تحديث هذا الملف تلقائياً

هذا الملف (\`AGENTS.md\`) يُحدَّث تلقائياً في الحالات التالية:

1. **أثناء تشغيل المشروع:** \`start.mjs\` يشغّل \`scripts/progress-watch.mjs\` الذي يراقب تغييرات الملفات (مع تجاهل \`node_modules\` و \`dist\` و \`.git\`) ويحدّث الملف خلال ثوانٍ من أي تعديل.
2. **عند أي Commit / Merge / Checkout:** Git hooks في \`.githooks/\` (مُفعّلة عبر \`core.hooksPath\`).
3. **يدوياً في أي وقت:** \`npm run progress\` — أو راقب باستمرار عبر \`npm run progress:watch\`.

> عند تعديل الكود أو إضافة ملفات جديدة أو تغيير قاعدة البيانات: شغّل \`npm run progress\` (أو اعتمد على المراقب) ثم **أعد قراءة AGENTS.md** لمعرفة ما تبقّى قبل البدء في أي مهمة جديدة.

---

## 9. قواعد العمل على المشروع (للـ Agent)

- **لا تبدأ من الصفر:** اقرأ القسم 4 و 5 و 6 هنا، ثم تابع من أول بند متبقٍ في خطة المصادقة (\`session_authentication_implementation_plan.md\`) دون إعادة تنفيذ ما تم.
- حافظ على المعمارية الطبقية: \`routes → controllers → services → repositories\`، وملفات الأنواع في \`types\`.
- استخدم الاستعلامات المُعامَلة (Parameterized Queries) ولا تدمج القيم في SQL.
- عند إضافة Route جديد: أضف تحقق مدخلات (validation) واستخدم \`asyncHandler\` و \`{ error }\` في الأخطاء.
- استيرادات TypeScript في Backend يجب أن تنتهي بـ \`.js\` (NodeNext).
- بعد أي تغيير جوهري: حدّث \`AGENTS.md\` عبر \`npm run progress\`، ووثّق تغييرات الـ API في \`university_api_documentation.md\` ومجموعة Postman إن لزم.
- شغّل \`npm run typecheck\` و \`npm test\` في \`backend\` و \`npm run build\` في \`frontend\` قبل إنهاء أي مهمة.
`;
}

export async function updateProgress({ reason = 'manual', silent = false } = {}) {
  const next = await renderProgress();
  let previous = '';
  try {
    previous = fs.readFileSync(OUTPUT, 'utf8');
  } catch {
    /* first run */
  }
  if (previous === next) {
    if (!silent) console.log('[progress] AGENTS.md up to date — no changes.');
    return { changed: false };
  }
  fs.writeFileSync(OUTPUT, next, 'utf8');
  if (!silent) console.log(`[progress] AGENTS.md updated (${reason}).`);
  return { changed: true };
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(SELF)) {
  const silent = process.argv.includes('--quiet') || process.argv.includes('--silent');
  const reasonIdx = process.argv.indexOf('--reason');
  const reason = reasonIdx !== -1 ? process.argv[reasonIdx + 1] : 'manual';
  updateProgress({ reason, silent }).catch((error) => {
    console.error('[progress] failed:', error);
    if (!silent) process.exitCode = 1;
  });
}
