import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';

const frontendRoot = process.cwd();
const christmasSrc = path.resolve(frontendRoot, '../christmas/src');
const syncScript = path.join(frontendRoot, 'scripts', 'sync-christmas.mjs');

// Initial sync before starting Next dev
await import(new URL(`file:///${syncScript.replace(/\\/g, '/')}?t=${Date.now()}`));

let timer = null;
let watcher = null;

if (fs.existsSync(christmasSrc)) {
  watcher = fs.watch(christmasSrc, { recursive: true }, () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      import(new URL(`file:///${syncScript.replace(/\\/g, '/')}?t=${Date.now()}`)).catch((err) => {
        console.error('[christmas-overlay] Watch sync failed:', err);
      });
    }, 80);
  });
}

const nextBin = path.join(frontendRoot, 'node_modules', 'next', 'dist', 'bin', 'next');
const child = spawn(
  process.execPath,
  ['--max-old-space-size=8192', nextBin, 'dev'],
  { stdio: 'inherit', cwd: frontendRoot }
);

const cleanup = () => {
  if (watcher) watcher.close();
};

process.on('SIGINT', () => {
  cleanup();
  child.kill('SIGINT');
});
process.on('SIGTERM', () => {
  cleanup();
  child.kill('SIGTERM');
});

child.on('exit', (code) => {
  cleanup();
  process.exit(code ?? 0);
});

