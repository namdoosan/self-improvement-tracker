export type ThemePreference = 'light' | 'dark' | 'system'
export type ResolvedTheme = 'light' | 'dark'

// The inline script in index.html reads this key before first paint; keep both in sync.
// localStorage is allowed here: a small, non-critical preference (PRD §13.4).
export const THEME_STORAGE_KEY = 'clarisca-theme'

const PREFERENCES: readonly ThemePreference[] = ['light', 'dark', 'system']

export function isThemePreference(value: unknown): value is ThemePreference {
  return PREFERENCES.includes(value as ThemePreference)
}

export function readThemePreference(): ThemePreference {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY)
    return isThemePreference(stored) ? stored : 'system'
  } catch {
    return 'system' // storage blocked (e.g. strict privacy mode)
  }
}

export function writeThemePreference(preference: ThemePreference): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, preference)
  } catch {
    // Storage blocked: the theme still applies for this session.
  }
}

export function resolveTheme(
  preference: ThemePreference,
  systemPrefersDark: boolean,
): ResolvedTheme {
  if (preference === 'system') return systemPrefersDark ? 'dark' : 'light'
  return preference
}

export function applyTheme(
  theme: ResolvedTheme,
  root = document.documentElement,
) {
  root.classList.toggle('dark', theme === 'dark')
  root.style.colorScheme = theme
}
