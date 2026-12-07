import type { RouteObject } from 'react-router'
import { AppLayout } from '@/app/layouts/AppLayout'
import { primaryModules } from '@/app/navigation'
import { MorePage } from '@/app/pages/MorePage'
import { NotFoundPage } from '@/app/pages/NotFoundPage'
import { ModulePlaceholder } from '@/components/shared/ModulePlaceholder'
import { RouteError } from '@/components/shared/RouteError'
import { DashboardPage } from '@/features/dashboard/DashboardPage'
import { SettingsPage } from '@/features/settings/SettingsPage'

// Modules not built yet render an honest placeholder; each later phase swaps in a
// real (lazy-loaded) page here. Sub-routes such as /tech/:lessonId and
// /english/placement are added with the phase that builds them.
const plannedRoutes: RouteObject[] = primaryModules
  .filter((module) => module.planned)
  .map((module) => ({
    path: module.path.slice(1),
    element: <ModulePlaceholder module={module} />,
  }))

export const routes: RouteObject[] = [
  {
    element: <AppLayout />,
    errorElement: <RouteError />, // layout itself failed: render without the shell
    children: [
      {
        errorElement: <RouteError />, // page failed: keep the shell and navigation
        children: [
          { index: true, element: <DashboardPage /> },
          ...plannedRoutes,
          { path: 'settings', element: <SettingsPage /> },
          { path: 'more', element: <MorePage /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
]
