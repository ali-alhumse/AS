import { STORAGE_KEY } from '../data/constants.js';
import { SceneManager } from '../core/scene-manager.js';
import { renderStartScene } from '../scenes/start-scene.js';
import { renderBalloonScene } from '../scenes/balloon-scene.js';
import { renderHeartScene } from '../scenes/heart-scene.js';
import { renderCardsScene } from '../scenes/cards-scene.js';
import { renderCakeScene } from '../scenes/cake-scene.js?v=57';
import { renderGalleryScene } from '../scenes/gallery-scene.js';
import { renderExitScene } from '../scenes/exit-scene.js';
import { installRoundRectPolyfill } from '../utils/canvas.js';

const app = document.getElementById('app');
installRoundRectPolyfill();
window.addEventListener('birthday:finish', endProject);
let exitCleanup = null;
const START_SCREEN_ENABLED = false; // Temporarily bypass the countdown; set to true to restore it.

const sceneRenderers = [
  renderStartScene,
  renderBalloonScene,
  renderHeartScene,
  renderCardsScene,
  renderCakeScene,
  renderGalleryScene,
];

const sceneManager = new SceneManager({
  app,
  scenes: sceneRenderers.map((renderer) => (context) => renderer({
    ...context,
    nextSlide: () => sceneManager.next(),
    onReady: () => sceneManager.next(),
    endProject,
  })),
});

function endProject() {
  localStorage.setItem(STORAGE_KEY, 'true');
  sceneManager.stopCurrent();
  exitCleanup?.();
  exitCleanup = renderExitScene({ app, onReplay: () => {
    localStorage.removeItem(STORAGE_KEY);
    window.location.reload();
  }});
}

// When enabled, show the countdown first; otherwise temporarily start with balloons.
sceneManager.start(START_SCREEN_ENABLED ? 0 : 1);

const appLoader = document.getElementById('app-loader');
requestAnimationFrame(() => {
  appLoader?.classList.add('is-hidden');
  setTimeout(() => appLoader?.remove(), 500);
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {
      // PWA install still works from the manifest when SW registration is unavailable.
    });
  });
}

// --- Install prompt popup (Android/Chrome via beforeinstallprompt, iOS via manual instructions) ---
const INSTALL_DISMISSED_KEY = 'allss-install-dismissed';
const installPrompt = document.getElementById('installPrompt');
const installPromptText = document.getElementById('installPromptText');
const installConfirm = document.getElementById('installPromptConfirm');
const installDismiss = document.getElementById('installPromptDismiss');
let deferredInstallPrompt = null;
let installPromptShown = false;

function isStandaloneDisplay() {
  return window.matchMedia('(display-mode: standalone)').matches
    || window.navigator.standalone === true;
}

function isIosDevice() {
  return /iphone|ipad|ipod/i.test(window.navigator.userAgent)
    || (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1);
}

function hideInstallPrompt() {
  if (installPrompt) installPrompt.hidden = true;
}

function showInstallPrompt() {
  if (!installPrompt || installPromptShown || isStandaloneDisplay()) return;
  try {
    if (localStorage.getItem(INSTALL_DISMISSED_KEY)) return;
  } catch { /* storage unavailable: still show once per session */ }
  installPromptShown = true;
  installPrompt.hidden = false;
  installConfirm?.focus({ preventScroll: true });
}

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
});

window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  hideInstallPrompt();
  try { localStorage.setItem(INSTALL_DISMISSED_KEY, 'installed'); } catch { /* ignore */ }
});

function maybeShowInstallPromptAfterInteraction() {
  if (installPromptShown || isStandaloneDisplay()) return;
  if (deferredInstallPrompt) {
    showInstallPrompt();
  } else if (isIosDevice()) {
    if (installPromptText) {
      installPromptText.textContent = 'في سفاري: اضغطي زر المشاركة ثم اختاري «إضافة إلى الشاشة الرئيسية» لتثبيت تطبيق ALLSS.';
    }
    if (installConfirm) installConfirm.textContent = 'فهمت، سأضيفه يدوياً';
    showInstallPrompt();
  }
}

window.addEventListener('pointerdown', maybeShowInstallPromptAfterInteraction, { once: true });

installConfirm?.addEventListener('click', async () => {
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice.catch(() => null);
    deferredInstallPrompt = null;
  }
  hideInstallPrompt();
  try { localStorage.setItem(INSTALL_DISMISSED_KEY, 'done'); } catch { /* ignore */ }
});

installDismiss?.addEventListener('click', () => {
  hideInstallPrompt();
  try { localStorage.setItem(INSTALL_DISMISSED_KEY, 'dismissed'); } catch { /* ignore */ }
});
