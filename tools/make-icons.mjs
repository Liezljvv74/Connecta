// Generates the app icons from the logo's people mark on the banner blue.
// Run: node tools/make-icons.mjs   (needs Chrome; set CHROME to its path if not found)
import { readFileSync, writeFileSync, rmSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const logo = readFileSync('Public/connecta-full-logo.svg', 'utf8');
const mark = logo.match(/<svg class="mark"[\s\S]*?>([\s\S]*?)<\/svg>/)[1];
// The viewBox keeps the mark inside the middle 80%, so Android's round/squircle crop cannot cut it.
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-15 -2 230 230" width="512" height="512">
<rect x="-15" y="-2" width="230" height="230" fill="#97afda"/>${mark}</svg>`;

const dir = mkdtempSync(join(tmpdir(), 'icons-'));
const page = join(dir, 'icon.html');
writeFileSync(page, `<body style="margin:0">${svg}</body>`);
for (const size of [180, 192, 512]) {
  execFileSync(CHROME, ['--headless', '--disable-gpu', '--hide-scrollbars', `--user-data-dir=${join(dir, 'profile')}`,
    `--force-device-scale-factor=${size / 512}`, '--window-size=512,512',
    `--screenshot=${resolve(`icons/icon-${size}.png`)}`, pathToFileURL(page).href], { stdio: 'ignore' });
}
rmSync(dir, { recursive: true, force: true, maxRetries: 5 });
