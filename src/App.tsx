import { createBrowserRouter, RouterProvider } from 'react-router'
import { DatabaseGate } from '@/app/providers/DatabaseGate'
import { ThemeProvider } from '@/app/providers/ThemeProvider'
import { routes } from '@/app/router/routes'

const router = createBrowserRouter(routes)

export function App() {
  return (
    <ThemeProvider>
      <DatabaseGate>
        <RouterProvider router={router} />
      </DatabaseGate>
    </ThemeProvider>
  )
}
