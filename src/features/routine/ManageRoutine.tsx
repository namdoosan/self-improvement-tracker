import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import {
  EmptyState,
  ErrorMessage,
  LoadingState,
} from '@/components/shared/StateMessages'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Dialog } from '@/components/ui/dialog'
import { SegmentedControl } from '@/components/ui/segmented-control'
import * as routineRepo from '@/database/repositories/routineRepository'
import type { RoutineMode, RoutineTemplate } from '@/database/schema'
import { useAction } from '@/hooks/useAction'
import { cn } from '@/lib/utils'
import {
  draftToTemplateFields,
  moveInOrder,
  type RoutineDraft,
} from '@/services/routine/routine'
import { useRoutineTemplates } from './hooks'
import {
  categoryLabels,
  daysLabel,
  modeLabels,
  modeOptions,
  timeRange,
} from './labels'
import { RoutineItemForm } from './RoutineItemForm'

export function ManageRoutine() {
  const templates = useRoutineTemplates()
  const [mode, setMode] = useState<RoutineMode>('full')
  const [editing, setEditing] = useState<RoutineTemplate | 'new' | null>(null)
  const [deleting, setDeleting] = useState<RoutineTemplate | null>(null)
  const { error, run } = useAction()

  const list = (templates ?? []).filter((t) => t.mode === mode)

  async function save(draft: RoutineDraft) {
    const fields = draftToTemplateFields(draft)
    const ok = await run(() =>
      editing && editing !== 'new'
        ? routineRepo.updateTemplate(editing.id, fields)
        : routineRepo.createTemplate(fields),
    )
    if (ok) setEditing(null)
    return ok
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <SegmentedControl
          label="Routine to edit"
          name="manage-mode"
          value={mode}
          options={modeOptions}
          onChange={setMode}
        />
        <Button onClick={() => setEditing('new')}>
          <Plus aria-hidden="true" /> Add item
        </Button>
      </div>
      <p className="text-sm text-muted-foreground">
        {mode === 'full'
          ? 'Full Mode is your regular schedule. Changes apply from today; past records are kept.'
          : 'Minimum Mode is a short alternative routine for busy or low-energy days.'}
      </p>

      {error && <ErrorMessage>{error}</ErrorMessage>}

      {!templates ? (
        <LoadingState />
      ) : list.length === 0 ? (
        <EmptyState
          title={`No ${modeLabels[mode]} items`}
          action={<Button onClick={() => setEditing('new')}>Add item</Button>}
        >
          Add the activities you want in this routine.
        </EmptyState>
      ) : (
        <ol className="space-y-2">
          {list.map((item, index) => (
            <li key={item.id}>
              <Card
                className={cn(
                  'flex flex-wrap items-center gap-3 p-3 md:p-4',
                  !item.enabled && 'bg-muted/50',
                )}
              >
                <div className="flex flex-col">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8"
                    disabled={index === 0}
                    aria-label={`Move ${item.title} up`}
                    onClick={() =>
                      run(() =>
                        routineRepo.setTemplateOrder(
                          moveInOrder(list, item.id, -1),
                        ),
                      )
                    }
                  >
                    <ArrowUp aria-hidden="true" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8"
                    disabled={index === list.length - 1}
                    aria-label={`Move ${item.title} down`}
                    onClick={() =>
                      run(() =>
                        routineRepo.setTemplateOrder(
                          moveInOrder(list, item.id, 1),
                        ),
                      )
                    }
                  >
                    <ArrowDown aria-hidden="true" />
                  </Button>
                </div>
                <div className="min-w-0 flex-1">
                  <p
                    className={cn(
                      'font-semibold',
                      !item.enabled && 'text-muted-foreground',
                    )}
                  >
                    {item.title}
                    {!item.enabled && (
                      <span className="ml-2 text-xs font-medium text-muted-foreground">
                        Disabled
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {timeRange(item.startTime, item.endTime)} ·{' '}
                    {daysLabel(item.daysOfWeek)} ·{' '}
                    {categoryLabels[item.category]}
                    {item.targetMinutes ? ` · ${item.targetMinutes} min` : ''}
                  </p>
                </div>
                <label className="flex h-11 items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="size-4 accent-primary"
                    checked={item.enabled}
                    onChange={(e) =>
                      run(() =>
                        routineRepo.updateTemplate(item.id, {
                          enabled: e.target.checked,
                        }),
                      )
                    }
                    aria-label={`${item.title} enabled`}
                  />
                  <span aria-hidden="true">On</span>
                </label>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Edit ${item.title}`}
                  onClick={() => setEditing(item)}
                >
                  <Pencil aria-hidden="true" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Delete ${item.title}`}
                  onClick={() => setDeleting(item)}
                >
                  <Trash2 aria-hidden="true" />
                </Button>
              </Card>
            </li>
          ))}
        </ol>
      )}

      <Dialog
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={
          editing === 'new'
            ? `Add ${modeLabels[mode]} item`
            : 'Edit routine item'
        }
      >
        {editing !== null && (
          <RoutineItemForm
            item={editing === 'new' ? undefined : editing}
            mode={mode}
            onSubmit={save}
            onCancel={() => setEditing(null)}
          />
        )}
      </Dialog>

      <ConfirmDialog
        open={deleting !== null}
        title={`Delete ${deleting?.title ?? 'item'}?`}
        description="This also removes its completion history. To keep the history, disable the item instead."
        confirmLabel="Delete item"
        onConfirm={() => routineRepo.deleteTemplate(deleting!.id)}
        onClose={() => setDeleting(null)}
      />
    </div>
  )
}
