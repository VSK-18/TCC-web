import { useSyncExternalStore } from 'react';

/*
 * Whether this page load is playing the intro. A script in index.html marks
 * <html data-intro="1"> before the app loads when the intro should play; the
 * overlay turns that into "leaving" as it fades, and removes it when it is gone.
 */

const listeners = new Set();

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function read() {
  const value = document.documentElement.dataset.intro;
  if (value === '1') return 'playing';
  if (value === 'leaving') return 'leaving';
  return 'done';
}

export function setIntroPhase(phase) {
  const root = document.documentElement;
  if (phase === 'done') root.removeAttribute('data-intro');
  else root.dataset.intro = phase === 'leaving' ? 'leaving' : '1';
  listeners.forEach((listener) => listener());
}

// 'playing', 'leaving' or 'done'.
export function useIntroPhase() {
  return useSyncExternalStore(subscribe, read, () => 'done');
}
