import { useSyncExternalStore } from 'react'

/** Chromium's install event; not in the DOM typings. */
interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

// The event fires once, early, often before Settings is opened, so it is captured
// at startup (this module is imported by main.tsx) and kept until used.
let deferred: InstallPromptEvent | null = null
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((l) => l())

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    deferred = event as InstallPromptEvent
    notify()
  })
  window.addEventListener('appinstalled', () => {
    deferred = null
    notify()
  })
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** The browser's install prompt, when it offers one (Chrome, Edge, Android). */
export function useInstallPrompt() {
  const event = useSyncExternalStore(subscribe, () => deferred)
  if (!event) return null
  return async () => {
    await event.prompt()
    await event.userChoice
    deferred = null
    notify()
  }
}

export const isInstalled = () =>
  window.matchMedia?.('(display-mode: standalone)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true
