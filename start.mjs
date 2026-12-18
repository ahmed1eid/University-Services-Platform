#!/usr/bin/env node
/**
 * University Services Platform — one-command cross-platform launcher.
 *
 * Works on Windows, macOS and Linux:
 *   1. Installs missing dependencies (backend + frontend).
 *   2. Creates .env files from .env.example when missing.
 *   3. Checks PostgreSQL reachability (warns if offline).
 *   4. Starts Backend (Express/tsx) and Frontend (Vite) with prefixed logs.
 *   5. Refreshes AGENTS.md and starts the progress watcher.
 *   6. Opens the running app in the default browser.
 *   7. Stops all child processes cleanly on Ctrl+C.
 *
 * Usage:
 *   node start.mjs            start everything + open browser
 *   node start.mjs --no-open  do not open the browser
 *   node start.mjs --no-watch do not start the AGENTS.md watcher
 */
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)));
const IS_WIN = process.platform === 'win32';
const ARGS = process.argv.slice(2);
const NO_OPEN = ARGS.includes('--no-open') || process.env.NO_OPEN === '1';
const NO_WATCH = ARGS.includes('--no-watch');

const BACKEND_DIR = path.join(ROOT, 'backend');
const FRONTEND_DIR = path.join(ROOT, 'frontend');
const BACKEND_HOST = '127.0.0.1';
const FRONTEND_PREFERRED_PORT = 5173;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const log = (tag, message) => console.log(`[${tag}] ${message}`);

function fail(message) {
  console.error(`\n[ERROR] ${message}\n`);
  process.exit(1);
}

function parseEnvFile(file) {
  const result = {};
  if (!fs.existsSync(file)) return result;
  const text = fs.readFileSync(file, 'utf8');
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    result[key] = value;
  }
  return result;
}

function isPortFree(port, host = '127.0.0.1') {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.once('error', () => resolve(false));
    server.once('listening', () => server.close(() => resolve(true)));
    server.listen(port, host);
  });
}

function canConnect(port, host = '127.0.0.1', timeoutMs = 1200) {
  return new Promise((resolve) => {
    const socket = net.connect({ port, host });
    let settled = false;
    const finish = (ok) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      resolve(ok);
    };
    socket.once('connect', () => finish(true));
    socket.once('error', () => finish(false));
    socket.once('timeout', () => finish(false));
    socket.setTimeout(timeoutMs);
  });
}

// Wait until a URL actually answers over HTTP. Using the exact URL the browser
// will open avoids IPv4/IPv6 localhost mismatches (Vite may bind only ::1).
function waitForUrl(url, timeoutMs = 30000) {
  const started = Date.now();
  return new Promise((resolve) => {
    const attempt = () => {
      let req;
      let settled = false;
      const finish = (ok) => {
        if (settled) return;
        settled = true;
        if (req) req.destroy();
        if (ok) return resolve(true);
        if (Date.now() - started > timeoutMs) return resolve(false);
        setTimeout(attempt, 350);
      };
      try {
        req = http.get(url, { timeout: 1500 }, (res) => {
          res.resume();
          finish(true);
        });
        req.on('timeout', () => finish(false));
        req.on('error', () => finish(false));
      } catch {
        finish(false);
      }
    };
    attempt();
  });
}

async function waitForPort(port, host = '127.0.0.1', timeoutMs = 60000) {
  const started = Date.now();
  for (;;) {
    if (await canConnect(port, host, 900)) return true;
    if (Date.now() - started > timeoutMs) return false;
    await sleep(300);
  }
}

function ensureDependencies(dir, label) {
  const pkg = path.join(dir, 'package.json');
  if (!fs.existsSync(pkg)) fail(`package.json not found in ${dir}`);
  if (fs.existsSync(path.join(dir, 'node_modules'))) return;
  log(label, 'node_modules is missing — running "npm install" (first run may take a while)...');
  const result = spawnSync('npm', ['install'], { cwd: dir, stdio: 'inherit', shell: IS_WIN });
  if (result.status !== 0) fail(`"npm install" failed in ${dir}`);
}

function ensureEnvFile(dir, label) {
  const target = path.join(dir, '.env');
  const example = path.join(dir, '.env.example');
  if (fs.existsSync(target)) return;
  if (!fs.existsSync(example)) {
    fail(`Missing ${target} and no .env.example to copy from. Please create ${target} first.`);
  }
  fs.copyFileSync(example, target);
  log(label, 'created .env from .env.example — review its values if needed.');
}

function openBrowser(url) {
  let command;
  let args;
  if (IS_WIN) {
    command = 'cmd';
    args = ['/c', 'start', '', url];
  } else if (process.platform === 'darwin') {
    command = 'open';
    args = [url];
  } else {
    command = 'xdg-open';
    args = [url];
  }
  try {
    const child = spawn(command, args, { stdio: 'ignore', detached: true });
    child.on('error', () => {
      log('open', `Could not open a browser automatically. Open this URL manually: ${url}`);
    });
    child.unref();
  } catch {
    log('open', `Could not open a browser automatically. Open this URL manually: ${url}`);
  }
}

// ---------------------------------------------------------------------------
const children = [];
let shuttingDown = false;

function startChild(label, command, commandArgs, cwd, options = {}) {
  // On Windows npm is a .cmd shim; run it through cmd.exe without shell:true
  // (avoids Node's DEP0190 deprecation warning and keeps Ctrl+C handling clean).
  const useCmd = IS_WIN && command === 'npm';
  const spawnCommand = useCmd ? process.env.ComSpec || 'cmd.exe' : command;
  const spawnArgs = useCmd
    ? ['/d', '/s', '/c', ['npm', ...commandArgs].join(' ')]
    : commandArgs;
  const child = spawn(spawnCommand, spawnArgs, {
    cwd,
    env: { ...process.env },
    stdio: ['ignore', 'pipe', 'pipe'],
    detached: !IS_WIN,
    windowsHide: true,
  });
  const entry = { label, child, critical: options.critical !== false, onUrl: options.onUrl || null };
  children.push(entry);

  const pipe = (stream, target, isErr) => {
    let urlBuffer = '';
    stream.setEncoding('utf8');
    stream.on('data', (chunk) => {
      const clean = String(chunk).replace(/\x1B\[[0-9;]*[A-Za-z]/g, '');
      const lines = clean.split(/\r?\n/);
      for (const line of lines) {
        if (line.trim()) target.write(`[${label}] ${line}\n`);
      }
      if (entry.onUrl) {
        urlBuffer = (urlBuffer + clean).slice(-4000);
        const match = urlBuffer.match(/Local:\s+(https?:\/\/[^\s]+)/i);
        if (match) {
          const url = match[1].replace(/\/+$/, '');
          entry.onUrl = null;
          entry.foundUrl = url;
          options.onUrl?.(url);
        }
      }
    });
  };
  pipe(child.stdout, process.stdout, false);
  pipe(child.stderr, process.stderr, true);

  child.on('error', (error) => {
    console.error(`[${label}] failed to start: ${error.message}`);
  });

  child.on('exit', (code, signal) => {
    if (shuttingDown) return;
    const reason = signal ? `signal ${signal}` : `code ${code}`;
    console.error(`[${label}] process exited unexpectedly (${reason}).`);
    if (entry.critical) shutdown(code && code !== 0 ? code : 1);
  });

  return entry;
}

function killChild(entry) {
  const { child } = entry;
  if (!child || !child.pid) return;
  if (IS_WIN) {
    spawnSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
    return;
  }
  try {
    process.kill(-child.pid, 'SIGTERM');
  } catch {
    try {
      child.kill('SIGTERM');
    } catch {
      /* already exited */
    }
  }
}

async function shutdown(exitCode = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  log('start', 'Stopping servers...');
  for (const entry of children) killChild(entry);
  if (!IS_WIN) {
    await sleep(1500);
    for (const entry of children) {
      if (!entry.child.pid) continue;
      try {
        process.kill(-entry.child.pid, 'SIGKILL');
      } catch {
        /* already exited */
      }
    }
  } else {
    await sleep(300);
  }
  process.exit(exitCode);
}

process.on('SIGINT', () => {
  shutdown(0);
});
process.on('SIGTERM', () => {
  shutdown(0);
});

// ---------------------------------------------------------------------------
async function main() {
  console.log('============================================================');
  console.log(' University Services Platform — auto launcher');
  console.log('============================================================');

  const nodeMajor = Number(process.versions.node.split('.')[0]);
  if (!Number.isFinite(nodeMajor) || nodeMajor < 20) {
    fail(`Node.js 20+ is required (current: ${process.versions.node}). Install it from https://nodejs.org`);
  }

  // 1) Dependencies & env files
  ensureDependencies(BACKEND_DIR, 'setup');
  ensureDependencies(FRONTEND_DIR, 'setup');
  ensureEnvFile(BACKEND_DIR, 'setup');
  ensureEnvFile(FRONTEND_DIR, 'setup');

  const backendEnv = parseEnvFile(path.join(BACKEND_DIR, '.env'));
  const frontendEnv = parseEnvFile(path.join(FRONTEND_DIR, '.env'));
  const backendPort = Number(backendEnv.PORT) || 3000;
  const databaseUrl = backendEnv.DATABASE_URL;

  let apiBase = (frontendEnv.VITE_API_BASE_URL || frontendEnv.VITE_API_URL || '').replace(/\/+$/, '');
  if (!apiBase) {
    apiBase = `http://localhost:${backendPort}`;
    log('config', `VITE_API_BASE_URL is empty in frontend/.env — Mock mode will be used. Set it to ${apiBase} to use the backend.`);
  } else if (!new RegExp(`:${backendPort}(/|$)`).test(apiBase)) {
    log('config', `WARNING: VITE_API_BASE_URL (${apiBase}) does not point to the backend PORT (${backendPort}).`);
  }

  if (!databaseUrl) {
    fail('DATABASE_URL is missing in backend/.env. Add your PostgreSQL connection string and try again.');
  }

  // 2) PostgreSQL reachability (non fatal: server still starts, requests will fail until DB is up)
  let dbOk = false;
  let dbTarget = '';
  try {
    const parsed = new URL(databaseUrl);
    const dbHost = parsed.hostname || 'localhost';
    const dbPort = Number(parsed.port) || 5432;
    dbTarget = `${dbHost}:${dbPort}`;
    dbOk = await canConnect(dbPort, dbHost === 'localhost' ? '127.0.0.1' : dbHost, 1500);
  } catch {
    log('db', 'WARNING: DATABASE_URL is not a valid URL.');
  }
  if (dbOk) {
    log('db', `PostgreSQL is reachable (${dbTarget}).`);
  } else if (dbTarget) {
    log('db', `WARNING: cannot reach PostgreSQL at ${dbTarget}.`);
    log('db', 'The backend will start, but API requests need PostgreSQL. Start the PostgreSQL service and retry.');
  }

  // 3) Backend port must be free
  if (!(await isPortFree(backendPort))) {
    fail(
      `Port ${backendPort} is already in use. Stop the process using it (or change PORT in backend/.env and VITE_API_BASE_URL in frontend/.env).`,
    );
  }
  if (await isPortFree(FRONTEND_PREFERRED_PORT)) {
    log('config', `Frontend port ${FRONTEND_PREFERRED_PORT} is free.`);
  } else {
    log('config', `Frontend port ${FRONTEND_PREFERRED_PORT} is busy — Vite will pick the next free port automatically.`);
  }

  // 4) Refresh progress file
  try {
    const { updateProgress } = await import('./scripts/update-progress.mjs');
    await updateProgress({ reason: 'start', silent: true });
  } catch (error) {
    log('progress', `could not update AGENTS.md: ${error.message}`);
  }

  // 5) Start progress watcher (non critical)
  if (!NO_WATCH) {
    startChild(
      'progress',
      process.execPath,
      [path.join(ROOT, 'scripts', 'progress-watch.mjs')],
      ROOT,
      { critical: false },
    );
  }

  // 6) Start backend
  log('backend', `starting on port ${backendPort} ...`);
  startChild('backend', 'npm', ['run', 'dev'], BACKEND_DIR);

  // 7) Start frontend & capture its real URL
  let resolveFrontendUrl;
  const frontendUrlPromise = new Promise((resolve) => {
    resolveFrontendUrl = resolve;
  });
  log('frontend', 'starting Vite dev server ...');
  startChild(
    'frontend',
    'npm',
    ['run', 'dev', '--', '--port', String(FRONTEND_PREFERRED_PORT)],
    FRONTEND_DIR,
    { onUrl: (url) => resolveFrontendUrl(url) },
  );

  const backendReady = await waitForPort(backendPort, BACKEND_HOST, 45000);
  if (!backendReady) {
    console.error(`[backend] did not start listening on port ${backendPort} within 45s.`);
    return shutdown(1);
  }
  log('backend', `ready on http://localhost:${backendPort}/api`);

  const frontendUrl = await Promise.race([
    frontendUrlPromise,
    sleep(60000).then(() => null),
  ]);
  if (!frontendUrl) {
    console.error('[frontend] Vite dev server URL was not detected within 60s.');
    return shutdown(1);
  }

  const frontendParsed = new URL(frontendUrl);
  const frontendPort = Number(frontendParsed.port) || 80;
  const frontendReady = await waitForUrl(frontendUrl, 15000);
  if (!frontendReady) {
    console.error(`[frontend] ${frontendUrl} is not answering over HTTP.`);
    return shutdown(1);
  }

  const appUrl = `http://localhost:${frontendPort}/`;
  console.log('\n============================================================');
  console.log(' University Services Platform is running');
  console.log(` Frontend : ${appUrl}`);
  console.log(` Backend  : http://localhost:${backendPort}/api`);
  console.log(` Database : ${dbOk ? `connected (${dbTarget})` : 'NOT reachable — start PostgreSQL'}`);
  console.log(' Press Ctrl+C to stop all servers.');
  console.log('============================================================\n');

  if (NO_OPEN) {
    log('open', `Browser opening skipped. Open ${appUrl} manually.`);
  } else {
    log('open', `Opening ${appUrl} in your default browser...`);
    openBrowser(appUrl);
  }
}

main().catch((error) => {
  console.error('[start] unexpected error:', error);
  shutdown(1);
});
