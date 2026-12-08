import fs from 'fs';
import path from 'path';

const frontendRoot = process.cwd();
const christmasRoot = path.resolve(frontendRoot, '../christmas');
const christmasSrc = path.join(christmasRoot, 'src');
const activeDir = path.join(frontendRoot, '.christmas');
const activeSrc = path.join(activeDir, 'src');

// Ensure .christmas folder exists
fs.mkdirSync(activeDir, { recursive: true });

// Clean previous synced src
if (fs.existsSync(activeSrc)) {
  fs.rmSync(activeSrc, { recursive: true, force: true });
}

const hasChristmas = fs.existsSync(christmasRoot) && fs.existsSync(christmasSrc);

if (hasChristmas) {
  fs.cpSync(christmasSrc, activeSrc, { recursive: true });
}

// Generate entry wrapper for Preloader (and future overlaid components)
const hasChristmasPreloader =
  hasChristmas && fs.existsSync(path.join(activeSrc, 'components', 'Preloader.jsx'));

const preloaderBridge = hasChristmasPreloader
  ? `export { default } from './src/components/Preloader.jsx';\n`
  : `export { default } from '../components/Preloader.jsx';\n`;

fs.writeFileSync(path.join(activeDir, 'Preloader.jsx'), preloaderBridge, 'utf8');

console.log(
  hasChristmas
    ? '[christmas-overlay] Active: synced /christmas/src -> frontend/.christmas'
    : '[christmas-overlay] Inactive (/christmas not found): using original frontend components'
);

