import * as lessonRepo from '@/database/repositories/lessonRepository'
import { useAction } from '@/hooks/useAction'
import { ErrorMessage } from '@/components/shared/StateMessages'

interface ChecklistProps {
  activityId: string
  items: string[]
  checked: string[]
}

/** Self-review checklist, saved on this device. */
export function Checklist({ activityId, items, checked }: ChecklistProps) {
  const { error, run } = useAction()
  const toggle = (item: string) =>
    run(() =>
      lessonRepo.saveChecklist(
        activityId,
        checked.includes(item)
          ? checked.filter((c) => c !== item)
          : [...checked, item],
      ),
    )

  return (
    <fieldset className="space-y-2">
      <legend className="mb-1 font-semibold">Self-review checklist</legend>
      {items.map((item) => (
        <label
          key={item}
          className="flex min-h-10 cursor-pointer items-start gap-3 text-sm"
        >
          <input
            type="checkbox"
            className="mt-0.5 size-4 accent-primary"
            checked={checked.includes(item)}
            onChange={() => toggle(item)}
          />
          {item}
        </label>
      ))}
      <p className="text-xs text-muted-foreground">
        {checked.length} of {items.length} checked. This is your own review;
        nothing is graded automatically.
      </p>
      {error && <ErrorMessage>{error}</ErrorMessage>}
    </fieldset>
  )
}
