import { useRegisterSW } from 'virtual:pwa-register/react'
import { Button } from '@/components/ui/button'

/**
 * Offline-ready notice and safe update flow. A new version is installed only
 * when the learner presses "Update now", never automatically, so an update
 * cannot interrupt a lesson or quiz. In-progress quiz answers are saved as drafts.
 */
export function PwaPrompt() {
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW()

  if (!offlineReady && !needRefresh) return null

  return (
    <section
      aria-live="polite"
      aria-label="App status"
      className="fixed inset-x-3 bottom-24 z-30 mx-auto max-w-md rounded-xl border border-border-subtle bg-card p-4 text-sm shadow-lg lg:bottom-6"
    >
      {needRefresh ? (
        <>
          <p className="font-medium">A new version of Clarisca is available.</p>
          <p className="mt-1 text-muted-foreground">
            Update when you are not in the middle of something. Your saved data
            and quiz drafts are kept.
          </p>
          <div className="mt-3 flex gap-2">
            <Button size="sm" onClick={() => updateServiceWorker(true)}>
              Update now
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setNeedRefresh(false)}
            >
              Later
            </Button>
          </div>
        </>
      ) : (
        <div className="flex items-center justify-between gap-3">
          <p>Clarisca is ready to work offline on this device.</p>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setOfflineReady(false)}
          >
            Dismiss
          </Button>
        </div>
      )}
    </section>
  )
}
