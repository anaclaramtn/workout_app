// Instalar o app na tela inicial (PWA): detecta o aparelho/navegador para mostrar o passo a passo
// certo e guarda o convite de instalação do Chrome/Edge (Android e computador), quando existe.
import { useSyncExternalStore } from 'react';
import { createStore } from '../../core/storage.js';

/** O que a pessoa já viu: o tutorial de uso e o aviso de instalar. */
export const introStore = createStore('pref:intro', () => ({ tutorial: false, instalar: false }));

/** Aberto como app instalado (e não numa aba do navegador)? */
export const isInstalled = () =>
  window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;

/**
 * Aparelho e navegador, para escolher as instruções:
 *  'ios-safari' | 'ios-outro' | 'android' | 'android-samsung' | 'desktop-chrome' | 'desktop-edge' | 'desktop-safari' | 'desktop-outro'
 */
export function platform(ua = navigator.userAgent, nav = navigator) {
  const ios = /iPad|iPhone|iPod/.test(ua) || (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1);
  if (ios) return /CriOS|FxiOS|EdgiOS|OPiOS/.test(ua) ? 'ios-outro' : 'ios-safari';
  if (/Android/.test(ua)) return /SamsungBrowser/.test(ua) ? 'android-samsung' : 'android';
  if (/Edg\//.test(ua)) return 'desktop-edge';
  if (/Chrome\//.test(ua) && !/OPR\//.test(ua)) return 'desktop-chrome';
  if (/Safari\//.test(ua) && /Macintosh/.test(ua)) return 'desktop-safari';
  return 'desktop-outro';
}

// O Chrome/Edge avisa quando o app pode ser instalado com um toque; guardamos esse convite
let prompt = null;
const subs = new Set();
const emit = () => subs.forEach((f) => f());
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  prompt = e;
  emit();
});
window.addEventListener('appinstalled', () => {
  prompt = null;
  introStore.update((x) => { x.instalar = true; });
  emit();
});

/** Hook: true quando dá para instalar com um botão (Chrome/Edge). */
export const useCanPrompt = () =>
  useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => !!prompt);

/** Abre a janela de instalação do navegador. */
export async function promptInstall() {
  if (!prompt) return false;
  prompt.prompt();
  const { outcome } = await prompt.userChoice;
  prompt = null;
  emit();
  return outcome === 'accepted';
}
