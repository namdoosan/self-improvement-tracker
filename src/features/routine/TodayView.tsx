import { Check, Clock, Undo2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import {
  EmptyState,
  ErrorMessage,
  LoadingState,
} from '@/components/shared/StateMessages'
import { Button } from '@/components/ui/button'
import { buttonVariants } from '@/components/ui/button-variants'
import { Card } from '@/components/ui/card'
import { Dialog } from '@/components/ui/dialog'
import { Field } from '@/components/ui/field'
import { fieldProps, inputClass } from '@/components/ui/field-props'
import { SegmentedControl } from '@/components/ui/segmented-control'
import * as routineRepo from '@/database/repositories/routineRepository'
import type { RoutineLog, RoutineTemplate } from '@/database/schema'
import { useAction } from '@/hooks/useAction'
import { TIME_PATTERN, type LocalDateKey } from '@/lib/date'
import { cn } from '@/lib/utils'
import { DateNavigator } from './DateNavigator'
import { DaySummaryBar } from './DaySummaryBar'
import { useRoutineDay } from './hooks'
import { categoryLabels, modeOptions, statusLabels, timeRange } from './labels'
import { useSelectedDate } from './useSelectedDate'

export function TodayView() {
  const { date, today, setDate } = useSelectedDate()
  const day = useRoutineDay(date)
  const { error, run } = useAction()
  const [rescheduling, setRescheduling] = useState<RoutineTemplate | null>(null)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <DateNavigator date={date} today={today} onChange={setDate} />
        {day && (
          <SegmentedControl
            label="Routine for this day"
            name="day-mode"
            value={day.mode}
            options={modeOptions}
            onChange={(mode) => run(() => routineRepo.setDayMode(date, mode))}
          />
        )}
      </div>

      {error && <ErrorMessage>{error}</ErrorMessage>}

      {!day ? (
        <LoadingState />
      ) : (
        <>
          {day.mode === 'minimum' && (
            <p className="rounded-lg bg-secondary px-4 py-3 text-sm text-secondary-foreground">
              Minimum Mode is an alternative routine for busy or low-energy
              days. It keeps your learning going and is not a lower grade of
              achievement.
            </p>
          )}

          {day.items.length === 0 ? (
            <EmptyState
              title="Nothing scheduled for this day"
              action={
                <Link
                  to="/routine/manage"
                  className={buttonVariants({ variant: 'outline' })}
                >
                  Edit routine
                </Link>
              }
            >
              No enabled {day.mode === 'full' ? 'Full Mode' : 'Minimum Mode'}{' '}
              items fall on this weekday.
            </EmptyState>
          ) : (
            <>
              <DaySummaryBar summary={day.summary} />
              <ol className="space-y-3">
                {day.items.map((item) => (
                  <RoutineItemRow
                    key={item.id}
                    item={item}
                    log={day.logs.find((log) => log.routineId === item.id)}
                    onComplete={() =>
                      run(() =>
                        routineRepo.setRoutineStatus(
                          item.id,
                          date,
                          'completed',
                        ),
                      )
                    }
                    onSkip={() =>
                      run(() =>
                        routineRepo.setRoutineStatus(item.id, date, 'skipped'),
                      )
                    }
                    onReschedule={() => setRescheduling(item)}
                    onUndo={() =>
                      run(() => routineRepo.clearRoutineStatus(item.id, date))
                    }
                  />
                ))}
              </ol>
            </>
          )}
        </>
      )}

      <RescheduleDialog
        item={rescheduling}
        date={date}
        onClose={() => setRescheduling(null)}
        onSave={(item, time) =>
          run(() =>
            routineRepo.setRoutineStatus(item.id, date, 'rescheduled', time),
          )
        }
      />
    </div>
  )
}

interface RoutineItemRowProps {
  item: RoutineTemplate
  log?: RoutineLog
  onComplete: () => void
  onSkip: () => void
  onReschedule: () => void
  onUndo: () => void
}

function RoutineItemRow({
  item,
  log,
  onComplete,
  onSkip,
  onReschedule,
  onUndo,
}: RoutineItemRowProps) {
  const status = log?.status
  const settled = status === 'completed' || status === 'skipped'
  return (
    <li>
      <Card
        className={cn(
          'flex flex-col gap-4 p-4 sm:flex-row sm:items-start md:p-5',
          settled && 'bg-card/60',
        )}
      >
        <div className="w-24 shrink-0 text-sm text-muted-foreground tabular-nums">
          {timeRange(item.startTime, item.endTime)}
        </div>
        <div className="min-w-0 flex-1 space-y-1">
          <h3
            className={cn(
              'font-sans text-base font-semibold',
              status === 'skipped' && 'text-muted-foreground',
            )}
          >
            {item.title}
          </h3>
          {item.description && (
            <p className="text-sm text-muted-foreground">{item.description}</p>
          )}
          <p className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span>{categoryLabels[item.category]}</span>
            {item.targetMinutes && <span>{item.targetMinutes} min</span>}
            {status && (
              <span className="inline-flex items-center gap-1 font-semibold text-foreground">
                {status === 'completed' && (
                  <Check className="size-3.5 text-sage" aria-hidden="true" />
                )}
                {status === 'rescheduled' && (
                  <Clock className="size-3.5" aria-hidden="true" />
                )}
                {statusLabels[status]}
                {status === 'rescheduled' &&
                  log?.rescheduledTo &&
                  ` to ${log.rescheduledTo}`}
              </span>
            )}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 sm:justify-end">
          {!settled && (
            <>
              <Button
                size="sm"
                onClick={onComplete}
                aria-label={`Mark ${item.title} as done`}
              >
                <Check aria-hidden="true" /> Done
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={onSkip}
                aria-label={`Skip ${item.title}`}
              >
                Skip
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={onReschedule}
                aria-label={`Reschedule ${item.title}`}
              >
                Move
              </Button>
            </>
          )}
          {status && (
            <Button
              size="sm"
              variant="ghost"
              onClick={onUndo}
              aria-label={`Undo status for ${item.title}`}
            >
              <Undo2 aria-hidden="true" /> Undo
            </Button>
          )}
        </div>
      </Card>
    </li>
  )
}

interface RescheduleDialogProps {
  item: RoutineTemplate | null
  date: LocalDateKey
  onClose: () => void
  onSave: (item: RoutineTemplate, time: string) => Promise<boolean>
}

function RescheduleDialog({ item, onClose, onSave }: RescheduleDialogProps) {
  return (
    <Dialog
      open={item !== null}
      onClose={onClose}
      title={item ? `Move ${item.title}` : 'Move item'}
      description="Choose a new time for today only. Your regular schedule stays the same."
    >
      {item && <RescheduleForm item={item} onClose={onClose} onSave={onSave} />}
    </Dialog>
  )
}

function RescheduleForm({
  item,
  onClose,
  onSave,
}: {
  item: RoutineTemplate
  onClose: () => void
  onSave: RescheduleDialogProps['onSave']
}) {
  const [time, setTime] = useState(item.startTime ?? '')
  const [error, setError] = useState<string>()

  return (
    <form
      className="space-y-5"
      onSubmit={async (event) => {
        event.preventDefault()
        if (!TIME_PATTERN.test(time)) return setError('Choose a time.')
        if (await onSave(item, time)) onClose()
      }}
    >
      <Field label="New time" htmlFor="reschedule-time" error={error}>
        <input
          type="time"
          className={cn(inputClass, 'h-10')}
          value={time}
          onChange={(e) => setTime(e.target.value)}
          {...fieldProps('reschedule-time', error)}
        />
      </Field>
      <div className="flex justify-end gap-3">
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">Move</Button>
      </div>
    </form>
  )
}
