import { describe, expect, it } from 'vitest'
import {
  applyTheme,
  readThemePreference,
  resolveTheme,
  THEME_STORAGE_KEY,
  writeThemePreference,
} from './theme'

describe('theme', () => {
  it('resolves explicit preferences regardless of the system setting', () => {
    expect(resolveTheme('light', true)).toBe('light')
    expect(resolveTheme('dark', false)).toBe('dark')
  })

  it('follows the system setting when preference is "system"', () => {
    expect(resolveTheme('system', true)).toBe('dark')
    expect(resolveTheme('system', false)).toBe('light')
  })

  it('defaults to "system" when nothing or something invalid is stored', () => {
    expect(readThemePreference()).toBe('system')
    localStorage.setItem(THEME_STORAGE_KEY, 'purple')
    expect(readThemePreference()).toBe('system')
  })

  it('round-trips a stored preference', () => {
    writeThemePreference('dark')
    expect(readThemePreference()).toBe('dark')
  })

  it('applies the dark class and color scheme to the root element', () => {
    const root = document.createElement('html')
    applyTheme('dark', root)
    expect(root).toHaveClass('dark')
    expect(root.style.colorScheme).toBe('dark')
    applyTheme('light', root)
    expect(root).not.toHaveClass('dark')
  })
})
