import { useCallback, useState } from 'react'

/** Runs a write and keeps its error for display, so failed saves are never silent. */
export function useAction() {
  const [error, setError] = useState<string | null>(null)
  const run = useCallback(async (action: () => Promise<unknown>) => {
    setError(null)
    try {
      await action()
      return true
    } catch (e) {
      setError(
        e instanceof Error ? e.message : 'Something went wrong while saving.',
      )
      return false
    }
  }, [])
  return { error, run, clearError: () => setError(null) }
}
