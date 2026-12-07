import { createBrowserRouter, RouterProvider } from 'react-router'
import { ThemeProvider } from '@/app/providers/ThemeProvider'
import { routes } from '@/app/router/routes'

const router = createBrowserRouter(routes)

export function App() {
  return (
    <ThemeProvider>
      <RouterProvider router={router} />
    </ThemeProvider>
  )
}
