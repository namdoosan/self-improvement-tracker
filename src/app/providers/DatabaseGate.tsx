import { useEffect, useState, type ReactNode } from 'react'
import { db } from '@/database/db'
import { describeDatabaseError, openDatabase } from '@/database/open'
import { Button } from '@/components/ui/button'

type GateState =
  | { status: 'loading' }
  | { status: 'ready' }
  | { status: 'error'; message: string }

/** Opens IndexedDB and seeds defaults before the app renders; explains failures. */
export function DatabaseGate({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GateState>({ status: 'loading' })
  const [notice, setNotice] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    // Another tab still has the old schema open, so our upgrade is waiting.
    const onBlocked = () =>
      setNotice(
        'Clarisca is updating how it stores your data. Close any other Clarisca tabs to continue.',
      )
    // Another tab upgraded the schema: this tab must reload to stay consistent.
    const onVersionChange = () => {
      db.close()
      setNotice(
        'Clarisca was updated in another tab. Reload this tab to keep working.',
      )
    }
    db.on('blocked', onBlocked)
    db.on('versionchange', onVersionChange)
    openDatabase().then(
      () => active && setState({ status: 'ready' }),
      (error: unknown) =>
        active &&
        setState({ status: 'error', message: describeDatabaseError(error) }),
    )
    return () => {
      active = false
      db.on('blocked').unsubscribe(onBlocked)
      db.on('versionchange').unsubscribe(onVersionChange)
    }
  }, [])

  if (notice || state.status === 'error') {
    return (
      <div role="alert" className="mx-auto max-w-lg space-y-4 px-4 py-16">
        <h1 className="text-2xl">
          {notice ? 'Please reload' : 'Your data could not be opened'}
        </h1>
        <p className="text-muted-foreground">
          {notice ?? (state.status === 'error' ? state.message : '')}
        </p>
        <Button onClick={() => window.location.reload()}>Reload</Button>
      </div>
    )
  }

  if (state.status === 'loading') {
    return (
      <output className="block px-4 py-16 text-center text-muted-foreground">
        Opening your data…
      </output>
    )
  }

  return children
}
