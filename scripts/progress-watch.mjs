#!/usr/bin/env node
/**
 * Watches the project for any file change and regenerates AGENTS.md
 * automatically (cross-platform: Windows / macOS / Linux).
 *
 * Run: npm run progress:watch    (or it is started by start.mjs)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { updateProgress } from './update-progress.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const IGNORED_DIRS = new Set([
  'node_modules', '.git', 'dist', 'build', 'coverage', '.next', '.cache', 'venv', '.venv', '__pycache__',
]);
const IGNORED_FILES = new Set(['AGENTS.md']);
const IGNORED_EXT = /\.(log|tmp|swp|lock)$/i;

const shouldIgnore = (rel) => {
  if (!rel) return true;
  const normalized = rel.replace(/\\/g, '/');
  const base = path.basename(normalized);
  if (IGNORED_FILES.has(base) || IGNORED_EXT.test(base)) return true;
  return normalized.split('/').some((segment) => IGNORED_DIRS.has(segment));
};

let timer = null;
let running = false;
let pendingReason = null;

async function run(reason) {
  if (running) {
    pendingReason = reason;
    return;
  }
  running = true;
  try {
    await updateProgress({ reason });
  } catch (error) {
    console.error('[progress] update failed:', error.message);
  } finally {
    running = false;
    if (pendingReason) {
      const nextReason = pendingReason;
      pendingReason = null;
      schedule(nextReason);
    }
  }
}

function schedule(reason) {
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => run(reason), 700);
}

function watchRecursive() {
  const watcher = fs.watch(ROOT, { recursive: true }, (_event, filename) => {
    const rel = filename ? String(filename) : '';
    if (shouldIgnore(rel)) return;
    schedule(`change: ${rel}`);
  });
  watcher.on('error', (error) => {
    console.error('[progress] watcher error:', error.message);
  });
  return watcher;
}

function watchPerDirectory() {
  const watchers = [];
  const watchDir = (dir) => {
    let entries = [];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    try {
      const watcher = fs.watch(dir, (_event, filename) => {
        const rel = path.relative(ROOT, path.join(dir, filename ? String(filename) : ''));
        if (shouldIgnore(rel)) return;
        schedule(`change: ${rel}`);
      });
      watcher.on('error', () => {});
      watchers.push(watcher);
    } catch {
      /* ignore */
    }
    for (const entry of entries) {
      if (!entry.isDirectory() || IGNORED_DIRS.has(entry.name)) continue;
      watchDir(path.join(dir, entry.name));
    }
  };
  watchDir(ROOT);
  return {
    close: () =>
      watchers.forEach((watcher) => {
        try {
          watcher.close();
        } catch {
          /* ignore */
        }
      }),
  };
}

async function main() {
  await run('watcher start');
  let watcher;
  try {
    watcher = watchRecursive();
    console.log(`[progress] Watching ${ROOT} (recursive). AGENTS.md updates automatically.`);
  } catch {
    watcher = watchPerDirectory();
    console.log(`[progress] Watching ${ROOT} (per-directory fallback). AGENTS.md updates automatically.`);
  }
  const stop = () => {
    try {
      watcher.close();
    } catch {
      /* ignore */
    }
    process.exit(0);
  };
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
}

main();
