/**
 * Runs an idempotent, best-effort write without blocking the UI. Used for
 * bookkeeping that repeats on the next visit (marking a lesson as opened,
 * queueing its flashcards), so a failure loses nothing and needs no message.
 */
export function inBackground(task: Promise<unknown>): void {
  task.catch(() => {})
}
