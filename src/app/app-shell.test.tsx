import { act, screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { moreModules, primaryModules, settingsModule } from '@/app/navigation'
import { THEME_STORAGE_KEY } from '@/lib/theme'
import { renderApp } from '@/test/render'

const pageHeading = (name: string | RegExp) =>
  screen.findByRole('heading', { level: 1, name })
/** Home's heading is a greeting rather than its module label. */
const HOME_HEADING = /^Good (morning|afternoon|evening), Clarisca!$/

describe('routes', () => {
  // Guards against navigation items pointing to dead routes.
  it.each([...primaryModules, settingsModule].map((m) => [m.path, m.label]))(
    '%s renders the "%s" page',
    async (path, label) => {
      renderApp(path)
      expect(
        await pageHeading(path === '/' ? HOME_HEADING : label),
      ).toBeInTheDocument()
    },
  )

  it('shows a not-found page for unknown paths', async () => {
    renderApp('/does-not-exist')
    expect(await pageHeading('Page not found')).toBeInTheDocument()
  })

  it('lists every secondary module on the More page', async () => {
    renderApp('/more')
    await pageHeading('More')
    const main = screen.getByRole('main')
    for (const module of moreModules) {
      expect(
        within(main).getByRole('link', { name: new RegExp(module.label) }),
      ).toHaveAttribute('href', module.path)
    }
  })
})

describe('navigation', () => {
  it('navigates from the sidebar, marks the current page, and focuses its heading', async () => {
    const { user } = renderApp('/')
    await pageHeading(HOME_HEADING)
    const [sidebar] = screen.getAllByRole('navigation', { name: 'Primary' })

    await user.click(
      within(sidebar).getByRole('link', { name: 'Daily Routine' }),
    )

    const heading = await pageHeading('Daily Routine')
    // Focus moves in an effect that can run just after the heading is committed.
    await waitFor(() => expect(heading).toHaveFocus())
    expect(
      within(sidebar).getByRole('link', { name: 'Daily Routine' }),
    ).toHaveAttribute('aria-current', 'page')
    expect(document.title).toBe('Daily Routine · Clarisca')
  })

  it.each([
    ['/vault', 'Knowledge Vault', 'Reflect'],
    ['/knowledge', 'Knowledge Academy', 'Learn'],
    ['/routine', 'Daily Routine', 'More'],
    ['/habits', 'My Habit Tracker', 'Habits'],
  ])(
    'on %s marks the bottom-nav hub that owns it',
    async (path, heading, item) => {
      renderApp(path)
      await pageHeading(heading)
      const [, bottomNav] = screen.getAllByRole('navigation', {
        name: 'Primary',
      })
      expect(
        within(bottomNav).getByRole('link', { name: item }),
      ).toHaveAttribute('aria-current', 'page')
      expect(
        within(bottomNav).getAllByRole('link', { current: 'page' }),
      ).toHaveLength(1)
    },
  )

  it.each([
    ['/learn', 'Learn', 'Tech Academy', '/tech'],
    ['/reflect', 'Reflect', 'Journal & Focus', '/journal'],
  ])('%s hub links to its modules', async (path, heading, module, href) => {
    renderApp(path)
    await pageHeading(heading)
    expect(
      within(screen.getByRole('main')).getByRole('link', {
        name: new RegExp(module),
      }),
    ).toHaveAttribute('href', href)
  })
})

describe('theme', () => {
  it('switches theme from the header and persists it', async () => {
    const { user } = renderApp('/')
    await user.click(
      await screen.findByRole('button', { name: 'Switch to dark theme' }),
    )
    expect(document.documentElement).toHaveClass('dark')
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
    expect(
      screen.getByRole('button', { name: 'Switch to light theme' }),
    ).toBeInTheDocument()
  })

  it('restores a saved theme on load', async () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'dark')
    renderApp('/')
    await pageHeading(HOME_HEADING)
    expect(document.documentElement).toHaveClass('dark')
  })

  it('lets the user pick light, dark, or system in Settings', async () => {
    const { user } = renderApp('/settings')
    await user.click(await screen.findByRole('radio', { name: 'Dark' }))
    expect(document.documentElement).toHaveClass('dark')
    await user.click(screen.getByRole('radio', { name: 'Match system' }))
    expect(screen.getByRole('radio', { name: 'Match system' })).toBeChecked()
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('system')
    expect(document.documentElement).not.toHaveClass('dark') // test system = light
  })
})

describe('connectivity', () => {
  afterEach(() => {
    Object.defineProperty(navigator, 'onLine', {
      configurable: true,
      value: true,
    })
  })

  it('announces when the browser goes offline', async () => {
    renderApp('/')
    await pageHeading(HOME_HEADING)
    expect(screen.queryByText('Offline')).not.toBeInTheDocument()

    act(() => {
      Object.defineProperty(navigator, 'onLine', {
        configurable: true,
        value: false,
      })
      window.dispatchEvent(new Event('offline'))
    })

    // The status subscribes in an effect; it re-reads navigator.onLine when it does.
    expect(
      await within(screen.getByRole('status')).findByText('Offline'),
    ).toBeInTheDocument()
  })
})
