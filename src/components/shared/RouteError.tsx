import { isRouteErrorResponse, useRouteError } from 'react-router'
import { Button } from '@/components/ui/button'
import { buttonVariants } from '@/components/ui/button-variants'

function describe(error: unknown): string {
  if (isRouteErrorResponse(error)) return `${error.status} ${error.statusText}`
  if (error instanceof Error) return error.message
  return 'Unknown error'
}

/** Route-level error boundary: a recoverable message instead of a blank screen. */
export function RouteError() {
  const error = useRouteError()

  return (
    <div role="alert" className="mx-auto max-w-lg space-y-4 px-4 py-12">
      <h1 className="text-2xl">Something went wrong on this page</h1>
      <p className="text-muted-foreground">
        Data already saved on this device is not removed by this error. You can
        reload the page or return to the dashboard.
      </p>
      <p className="rounded-md bg-muted p-3 font-mono text-xs break-words">
        {describe(error)}
      </p>
      <div className="flex flex-wrap gap-3">
        <Button onClick={() => window.location.reload()}>Reload page</Button>
        {/* Full page load on purpose: resets whatever state caused the error. */}
        <a href="/" className={buttonVariants({ variant: 'outline' })}>
          Go to dashboard
        </a>
      </div>
    </div>
  )
}
