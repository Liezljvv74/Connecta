// Small UI helpers shared by the screens.

const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

// Use for EVERY typed or scanned value placed into HTML.
export const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ENTITIES[c]);

// An app update reloads the page; never do that under someone's fingers.
export const canReloadNow = (doc = document) =>
  doc.hidden || !(doc.querySelector('dialog[open], form#person') || doc.activeElement?.matches('input, textarea, select'));

// Keeps the screen on (while someone scans the QR). Returns a function that lets it dim again,
// including a lock the phone grants only after we've already left.
export function keepScreenAwake(nav = navigator, doc = document) {
  let lock = null;
  let stopped = false;
  const request = async () => {
    try {
      const granted = await nav.wakeLock?.request('screen');
      if (stopped) granted?.release().catch(() => {});
      else lock = granted;
    } catch { /* unsupported or refused: the screen may dim */ }
  };
  const onVisible = () => { if (doc.visibilityState === 'visible') request(); };
  doc.addEventListener('visibilitychange', onVisible);
  request();
  return () => {
    stopped = true;
    doc.removeEventListener('visibilitychange', onVisible);
    lock?.release().catch(() => {});
  };
}

export function toast(message) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.setAttribute('role', 'status');
  t.textContent = message;
  document.body.append(t);
  setTimeout(() => t.remove(), 3500);
}

// Modal dialog. `html` goes inside a <form> so callers can read inputs from `form.elements`.
// `onOpen(d)` gets this dialog's own element once it is on screen (to wire up extra controls).
export function dialog(html, buttons, onOpen) {
  return new Promise(resolve => {
    const d = document.createElement('dialog');
    d.innerHTML = `<form class="dialog-body">${html}</form><div class="dialog-actions">${buttons.map((b, i) =>
      `<button type="button" data-i="${i}" class="${b.primary ? 'primary' : ''}${b.danger ? ' danger' : ''}">${esc(b.label)}</button>`).join('')}</div>`;
    const form = d.querySelector('form');
    form.addEventListener('submit', e => e.preventDefault());
    d.addEventListener('click', e => {
      const i = e.target.closest('button[data-i]')?.dataset.i;
      if (i === undefined) return;
      resolve({ value: buttons[i].value, form });
      d.close();
    });
    d.addEventListener('cancel', () => resolve({ value: null, form }));
    // Chrome can close a dialog without a 'cancel' event; resolving twice does nothing.
    d.addEventListener('close', () => { resolve({ value: null, form }); d.remove(); });
    document.body.append(d);
    d.showModal();
    onOpen?.(d);
  });
}

export async function confirmDialog(message, okLabel = 'OK', danger = false) {
  const { value } = await dialog(`<p>${esc(message)}</p>`, [
    { label: 'Cancel', value: false },
    { label: okLabel, value: true, primary: !danger, danger },
  ]);
  return value === true;
}

export function pickFile(accept) {
  return new Promise(resolve => {
    const input = Object.assign(document.createElement('input'), { type: 'file', accept });
    input.addEventListener('change', () => resolve(input.files[0] ?? null));
    input.addEventListener('cancel', () => resolve(null));
    input.click();
  });
}

const scripts = {};
export function loadScript(src) {
  return (scripts[src] ??= new Promise((resolve, reject) => {
    const s = Object.assign(document.createElement('script'), { src });
    s.onload = () => resolve();
    s.onerror = () => { delete scripts[src]; reject(new Error(`Could not load ${src}`)); };
    document.head.append(s);
  }));
}
