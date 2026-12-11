import { useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router'
import { PAGE_TITLE_ID } from '@/components/shared/PageHeader'
import { useAchievementSync } from '@/features/progress/useAchievementSync'
import { AppHeader } from './AppHeader'
import { BottomNav } from './BottomNav'
import { Sidebar } from './Sidebar'

const MAIN_ID = 'main-content'

export function AppLayout() {
  const { pathname } = useLocation()
  useAchievementSync()
  // Only a change of module moves focus; switching tabs within a module keeps it on the tab.
  const section = pathname.split('/')[1]
  const previousSection = useRef(section)

  // Move focus to the new page's heading after client-side navigation (not on first load).
  useEffect(() => {
    if (previousSection.current === section) return
    previousSection.current = section
    const heading = document.getElementById(PAGE_TITLE_ID)
    ;(heading ?? document.getElementById(MAIN_ID))?.focus()
  }, [section])

  return (
    <div className="flex min-h-dvh">
      <a
        href={`#${MAIN_ID}`}
        className="sr-only z-50 rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to main content
      </a>
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader />
        <main
          id={MAIN_ID}
          tabIndex={-1}
          className="flex-1 px-4 pt-6 pb-32 focus:outline-none lg:px-8 lg:pt-8 lg:pb-12"
        >
          <div className="mx-auto w-full max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
      <BottomNav />
    </div>
  )
}
