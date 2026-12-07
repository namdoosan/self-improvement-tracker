import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { DatabaseGate } from '@/app/providers/DatabaseGate'
import { ThemeProvider } from '@/app/providers/ThemeProvider'
import { routes } from '@/app/router/routes'

/** Render the full app (providers, database, routes) at a given path. */
export function renderApp(path = '/') {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  return {
    user: userEvent.setup(),
    router,
    ...render(
      <ThemeProvider>
        <DatabaseGate>
          <RouterProvider router={router} />
        </DatabaseGate>
      </ThemeProvider>,
    ),
  }
}
