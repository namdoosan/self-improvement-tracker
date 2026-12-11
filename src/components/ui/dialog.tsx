import { X } from 'lucide-react'
import { useEffect, useId, useRef, type ReactNode } from 'react'
import { Button } from './button'

interface DialogProps {
  open: boolean
  onClose: () => void
  title: string
  description?: ReactNode
  children: ReactNode
}

/**
 * Modal built on the native <dialog> (bottom sheet below 1024px): the browser provides focus trapping,
 * Escape to close, and returns focus to the opener. Content mounts only while
 * open, so forms start fresh each time.
 */
export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const descriptionId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      className="m-auto w-[min(100%-2rem,34rem)] rounded-[24px] max-lg:mb-0 max-lg:w-full max-lg:max-w-full max-lg:rounded-b-none max-lg:pb-[env(safe-area-inset-bottom)] border border-border-subtle bg-card p-0 text-card-foreground shadow-float backdrop:bg-black/35"
    >
      {open && (
        <div className="max-h-[85dvh] overflow-y-auto p-6">
          <div className="mb-4 flex items-start justify-between gap-4">
            <h2 id={titleId} className="pt-1.5 text-xl font-extrabold">
              {title}
            </h2>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Close"
              className="-mt-1 -mr-2"
              onClick={onClose}
            >
              <X aria-hidden="true" />
            </Button>
          </div>
          {description && (
            <div
              id={descriptionId}
              className="mb-4 text-sm text-muted-foreground"
            >
              {description}
            </div>
          )}
          {children}
        </div>
      )}
    </dialog>
  )
}
