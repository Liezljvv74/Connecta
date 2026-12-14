// Invites people using Connecta in a browser to install it.
import { dialog } from './ui.js';

// Android Chrome and desktop Chrome/Edge hand over their install prompt; iPhone never does.
let prompt = null;
globalThis.addEventListener?.('beforeinstallprompt', e => { e.preventDefault(); prompt = e; });
globalThis.addEventListener?.('appinstalled', () => document.querySelector('.install-bar')?.remove());

export const inBrowser = (win = window) =>
  !(win.matchMedia('(display-mode: standalone)').matches || win.navigator.standalone);

// ✕ is remembered, so the bar doesn't come back on every visit.
const DISMISSED = 'installBarDismissed';
export const shouldOfferBar = (browser = inBrowser(), store = localStorage) => browser && !store.getItem(DISMISSED);

export async function installApp(show = dialog, ua = navigator.userAgent, touches = navigator.maxTouchPoints) {
  if (prompt) {
    const event = prompt;
    prompt = null; // a prompt can only be used once
    await event.prompt();
    return;
  }
  // iPadOS Safari calls itself a Mac; only the touch screen gives it away.
  const steps = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && touches > 1)
    ? `<p>In <strong>Safari</strong>, tap the Share button, then <strong>Add to Home Screen</strong>.</p>
       <p>The installed app may start empty. If you've already entered details here, first use <strong>Settings → Back up now</strong>, then restore in the app.</p>`
    : '<p>Open your browser menu (⋮), then tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.</p>';
  await show(`<h2>Install Connecta</h2>${steps}`, [{ label: 'OK', value: true, primary: true }]);
}

export function showInstallBar() {
  if (document.querySelector('.install-bar')) return;
  const bar = document.createElement('div');
  bar.className = 'install-bar';
  bar.innerHTML = '<button type="button" class="primary">Install Connecta</button><button type="button" aria-label="Dismiss">✕</button>';
  const [install, close] = bar.children;
  install.addEventListener('click', () => { bar.remove(); installApp(); });
  close.addEventListener('click', () => { localStorage.setItem(DISMISSED, '1'); bar.remove(); });
  document.body.append(bar);
}
