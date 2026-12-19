import fs from 'fs';
import path from 'path';

const frontendRoot = process.cwd();
const christmasRoot = path.resolve(frontendRoot, '../christmas');
const christmasSrc = path.join(christmasRoot, 'src');
const activeDir = path.join(frontendRoot, '.christmas');
const activeSrc = path.join(activeDir, 'src');

function syncDirIncremental(srcDir, destDir) {
  fs.mkdirSync(destDir, { recursive: true });
  const srcEntries = fs.readdirSync(srcDir, { withFileTypes: true });
  const srcNames = new Set(srcEntries.map((e) => e.name));

  // Remove stale entries not in srcDir (ignore Windows file-lock errors gracefully)
  for (const destEntry of fs.readdirSync(destDir, { withFileTypes: true })) {
    if (!srcNames.has(destEntry.name)) {
      const target = path.join(destDir, destEntry.name);
      try {
        fs.rmSync(target, { recursive: true, force: true });
      } catch {
        // Skip locked files on Windows while dev server is watching
      }
    }
  }

  // Copy new or changed files
  for (const entry of srcEntries) {
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);

    if (entry.isDirectory()) {
      syncDirIncremental(srcPath, destPath);
    } else if (entry.isFile()) {
      let needsCopy = !fs.existsSync(destPath);
      if (!needsCopy) {
        const sStat = fs.statSync(srcPath);
        const dStat = fs.statSync(destPath);
        needsCopy = sStat.size !== dStat.size || sStat.mtimeMs > dStat.mtimeMs;
      }
      if (needsCopy) {
        fs.copyFileSync(srcPath, destPath);
      }
    }
  }
}

// Ensure .christmas folder exists
fs.mkdirSync(activeDir, { recursive: true });

const hasChristmas = fs.existsSync(christmasRoot) && fs.existsSync(christmasSrc);

if (hasChristmas) {
  syncDirIncremental(christmasSrc, activeSrc);
} else if (fs.existsSync(activeSrc)) {
  try {
    fs.rmSync(activeSrc, { recursive: true, force: true });
  } catch {
    // Ignore locked files during cleanup
  }
}

// Generate entry wrappers for overlaid components (automatically falls back when /christmas is deleted)
const OVERLAID_COMPONENTS = ['Preloader', 'Providers', 'Navbar', 'HeroSection', 'ChristmasCornerPage'];

for (const name of OVERLAID_COMPONENTS) {
  const hasChristmasOverride =
    hasChristmas && fs.existsSync(path.join(activeSrc, 'components', `${name}.jsx`));
  const hasOriginalComponent = fs.existsSync(path.join(frontendRoot, 'components', `${name}.jsx`));

  let bridgeContent;
  if (hasChristmasOverride) {
    bridgeContent = `export { default } from './src/components/${name}.jsx';\n`;
  } else if (hasOriginalComponent) {
    bridgeContent = `export { default } from '../components/${name}.jsx';\n`;
  } else {
    bridgeContent = `'use client';\nimport { useEffect } from 'react';\nimport { useRouter } from 'next/navigation';\nexport default function Fallback() { const r = useRouter(); useEffect(() => { r.replace('/'); }, [r]); return null; }\n`;
  }

  const bridgePath = path.join(activeDir, `${name}.jsx`);
  if (!fs.existsSync(bridgePath) || fs.readFileSync(bridgePath, 'utf8') !== bridgeContent) {
    fs.writeFileSync(bridgePath, bridgeContent, 'utf8');
  }
}

console.log(
  hasChristmas
    ? '[christmas-overlay] Active: synced /christmas/src -> frontend/.christmas'
    : '[christmas-overlay] Inactive (/christmas not found): using original frontend components'
);
