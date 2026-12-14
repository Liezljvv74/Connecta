// Quick tour for new users: a few pop-up cards. Skip tour closes it; About can show it again.
// In a browser (not installed) it ends by offering to install, and skipping leaves an install button.
import { dialog } from './ui.js';
import { inBrowser, installApp, showInstallBar } from './install.js';

export const CARDS = [
  ['Welcome to Connecta', 'Your business card on your phone. This quick tour takes under a minute.'],
  ['Set up your card', 'Open <strong>Profile</strong> and add your name and contact details. You can add your businesses and logos too.'],
  ['Share it', 'On <strong>Share</strong>, let people scan your QR code, or tap <strong>Send card</strong>.'],
  ['Remember who you met', 'Tap <strong>Log this person</strong>. Your notes and follow-up dates are kept under <strong>People</strong>.'],
  ['Scan their details', 'Use <strong>Scan</strong> to read a QR code or a paper business card.'],
  ['Back up your data', 'Everything stays on this phone only. Tap <strong>Back up now</strong> in <strong>Settings</strong> often.'],
];

export const needsTour = ({ me, settings }) => !settings.tourSeen && !me.firstName && !me.lastName;

export async function runTour(show = dialog, browser = inBrowser(), install = installApp, offerBar = showInstallBar) {
  for (let i = 0; i < CARDS.length;) {
    const [title, text] = CARDS[i];
    const { value } = await show(`<p class="hint">${i + 1} of ${CARDS.length}</p><h2>${title}</h2><p>${text}</p>`, [
      { label: 'Skip tour', value: 0 },
      ...(i ? [{ label: 'Back', value: -1 }] : []),
      { label: i < CARDS.length - 1 ? 'Next' : browser ? 'Install Connecta' : 'Done', value: 1, primary: true },
    ]);
    if (!value) { // Skip tour, or Escape / Android back
      if (browser) offerBar();
      return;
    }
    i += value;
  }
  if (browser) install(); // not awaited: the tour counts as seen even if the iPhone steps are never closed
}
