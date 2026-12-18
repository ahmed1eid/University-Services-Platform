#!/usr/bin/env node
/**
 * Configures git to use the repository hooks in .githooks and makes hook
 * scripts executable on Unix-like systems.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const HOOKS_DIR = path.join(ROOT, '.githooks');
const HOOK_NAMES = ['post-commit', 'post-merge', 'post-checkout', 'post-rewrite'];

try {
  execFileSync('git', ['config', 'core.hooksPath', '.githooks'], { cwd: ROOT, stdio: 'ignore' });
  console.log('[hooks] core.hooksPath = .githooks');
} catch {
  console.log('[hooks] git is not available — skipped hooks configuration.');
  process.exit(0);
}

if (!fs.existsSync(HOOKS_DIR)) {
  console.log('[hooks] .githooks directory not found — skipped.');
  process.exit(0);
}

for (const name of HOOK_NAMES) {
  const file = path.join(HOOKS_DIR, name);
  if (!fs.existsSync(file)) continue;
  // Ensure LF line endings (Git for Windows / sh does not like CRLF in hooks).
  const content = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  fs.writeFileSync(file, content, 'utf8');
  if (process.platform !== 'win32') {
    try {
      fs.chmodSync(file, 0o755);
    } catch {
      /* ignore */
    }
  }
}
console.log('[hooks] Git hooks are ready.');
