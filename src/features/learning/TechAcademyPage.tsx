import { useLiveQuery } from 'dexie-react-hooks'
import { CheckCircle2, Clock, Search, Trash2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { getModule } from '@/app/navigation'
import {
  TOPIC_HOURS,
  techCategories,
  techTopics,
  type TechTopic,
} from '@/content/tech/topics'
import {
  deleteStudyLog,
  isValidHours,
  loadTechState,
  logStudy,
  MAX_HOURS_PER_ENTRY,
  setTopicDone,
  type TechState,
} from '@/database/repositories/techRepository'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatTile } from '@/components/shared/StatTile'
import { ErrorMessage, LoadingState } from '@/components/shared/StateMessages'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Dialog } from '@/components/ui/dialog'
import { Field } from '@/components/ui/field'
import { fieldProps, inputClass } from '@/components/ui/field-props'
import { SegmentedControl } from '@/components/ui/segmented-control'
import { useAction } from '@/hooks/useAction'
import { useToday } from '@/hooks/useToday'
import { formatLocalDate, startOfWeek } from '@/lib/date'
import { cn } from '@/lib/utils'

const techModule = getModule('tech')

type Filter = 'all' | 'not-started' | 'in-progress' | 'done'
type TopicStatus = Exclude<Filter, 'all'>

const filterOptions: Array<{ value: Filter; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'in-progress', label: 'In progress' },
  { value: 'not-started', label: 'Not started' },
  { value: 'done', label: 'Done' },
]

const formatHours = (hours: number) =>
  `${Number.isInteger(hours) ? hours : hours.toFixed(2).replace(/0$/, '')} h`

function statusOf(topicId: string, state: TechState): TopicStatus {
  return state.progress.get(topicId)?.status ?? 'not-started'
}

export function TechAcademyPage() {
  const today = useToday()
  const state = useLiveQuery(loadTechState, [])
  const [filter, setFilter] = useState<Filter>('all')
  const [logging, setLogging] = useState<TechTopic | null>(null)

  if (!state) return <LoadingState />

  const done = techTopics.filter((t) => statusOf(t.id, state) === 'done').length
  const inProgress = techTopics.filter(
    (t) => statusOf(t.id, state) === 'in-progress',
  ).length
  const weekStart = startOfWeek(today)
  const weekHours = state.logs
    .filter((log) => log.localDate >= weekStart && log.localDate <= today)
    .reduce((sum, log) => sum + log.hours, 0)

  const visible = (topic: TechTopic) =>
    filter === 'all' || statusOf(topic.id, state) === filter

  return (
    <>
      <PageHeader
        title={techModule.label}
        description={techModule.description}
        mascot="thinking"
        back={{ to: '/learn', label: 'Learn' }}
      />
      <p className="mb-6 max-w-3xl rounded-xl bg-secondary px-4 py-3 text-sm text-pretty text-secondary-foreground">
        Each topic is a starting point: find your own material online and give
        it up to {TOPIC_HOURS} hours, so a week can cover a few topics. Log your
        time as you go and mark a topic done when you are satisfied. Work comes
        first: this is optional learning, in any order.
      </p>

      <section
        aria-label="Summary"
        className="mb-8 grid grid-cols-2 gap-3 md:grid-cols-3"
      >
        <StatTile
          label="Topics done"
          value={done}
          hint={`of ${techTopics.length}`}
        />
        <StatTile label="In progress" value={inProgress} />
        <StatTile
          label="Hours this week"
          value={formatHours(weekHours)}
          hint="Self-reported, from Monday"
          className="col-span-2 md:col-span-1"
        />
      </section>

      <SegmentedControl
        label="Show topics"
        name="tech-filter"
        value={filter}
        options={filterOptions}
        onChange={setFilter}
        className="mb-6 overflow-x-auto"
      />

      <div className="space-y-10">
        {techCategories.map((category) => {
          const topics = techTopics.filter(
            (t) => t.category === category.id && visible(t),
          )
          if (topics.length === 0) return null
          return (
            <section key={category.id} aria-labelledby={`cat-${category.id}`}>
              <div className="mb-3">
                <h2 id={`cat-${category.id}`} className="text-2xl">
                  {category.label}
                </h2>
                <p className="text-sm text-muted-foreground">
                  {category.description}
                </p>
              </div>
              <ul className="grid gap-3 md:grid-cols-2">
                {topics.map((topic) => (
                  <li key={topic.id}>
                    <TopicCard
                      topic={topic}
                      state={state}
                      onLog={() => setLogging(topic)}
                    />
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
        {!techTopics.some(visible) && (
          <p className="text-sm text-muted-foreground">
            No topics match this filter yet.
          </p>
        )}
      </div>

      <Dialog
        open={logging !== null}
        onClose={() => setLogging(null)}
        title={logging ? `Log time: ${logging.title}` : 'Log time'}
        description={`Budget: ${TOPIC_HOURS} hours per topic.`}
      >
        {logging && (
          <LogTimeForm
            topic={logging}
            state={state}
            onDone={() => setLogging(null)}
          />
        )}
      </Dialog>
    </>
  )
}

function TopicCard({
  topic,
  state,
  onLog,
}: {
  topic: TechTopic
  state: TechState
  onLog: () => void
}) {
  const today = useToday()
  const { error, run } = useAction()
  const status = statusOf(topic.id, state)
  const hours = state.hoursByTopic.get(topic.id) ?? 0
  const isDone = status === 'done'
  const doneLabel = isDone ? 'Mark as not done' : 'Mark as done'

  return (
    <Card
      className={cn(
        'flex h-full flex-col gap-3 p-4 md:p-5',
        isDone && 'bg-sage/10',
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-sans text-base leading-snug font-semibold">
          {topic.title}
        </h3>
        <TopicStatusBadge status={status} />
      </div>
      <p className="text-sm text-muted-foreground">{topic.summary}</p>
      <div className="flex flex-wrap items-center gap-1.5 text-xs">
        <Search className="size-3.5 text-muted-foreground" aria-hidden="true" />
        <span className="sr-only">Search terms:</span>
        {topic.searchTerms.map((term) => (
          <span
            key={term}
            className="rounded-full border border-border-subtle bg-muted/60 px-2 py-0.5"
          >
            {term}
          </span>
        ))}
      </div>

      <div className="mt-auto space-y-1.5 pt-1">
        <p className="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            <span className="font-semibold text-foreground tabular-nums">
              {formatHours(hours)}
            </span>{' '}
            of {TOPIC_HOURS} h
          </span>
          {hours > TOPIC_HOURS && <span>Over budget</span>}
        </p>
        <div aria-hidden="true" className="h-1.5 rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-sage"
            style={{ width: `${Math.min(100, (hours / TOPIC_HOURS) * 100)}%` }}
          />
        </div>
      </div>

      {error && <ErrorMessage>{error}</ErrorMessage>}
      <div className="flex flex-wrap gap-2">
        <Button
          variant="outline"
          size="sm"
          aria-label={`Log time for ${topic.title}`}
          onClick={onLog}
        >
          <Clock aria-hidden="true" />
          Log time
        </Button>
        <Button
          variant={isDone ? 'ghost' : 'default'}
          size="sm"
          aria-label={`${doneLabel}: ${topic.title}`}
          onClick={() => run(() => setTopicDone(topic.id, !isDone, today))}
        >
          {doneLabel}
        </Button>
      </div>
    </Card>
  )
}

function TopicStatusBadge({ status }: { status: TopicStatus }) {
  if (status === 'not-started') return null
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium',
        status === 'done'
          ? 'border-sage bg-sage/10 font-bold'
          : 'border-border bg-card',
      )}
    >
      {status === 'done' && (
        <CheckCircle2 className="size-3.5" aria-hidden="true" />
      )}
      {status === 'done' ? 'Done' : 'In progress'}
    </span>
  )
}

function LogTimeForm({
  topic,
  state,
  onDone,
}: {
  topic: TechTopic
  state: TechState
  onDone: () => void
}) {
  const today = useToday()
  const [hours, setHours] = useState('1')
  const [date, setDate] = useState(today)
  const [fieldError, setFieldError] = useState<string>()
  const [dateError, setDateError] = useState<string>()
  const { error, run } = useAction()
  const logs = state.logsByTopic.get(topic.id) ?? []

  async function submit(event: FormEvent) {
    event.preventDefault()
    const value = Number(hours)
    const hoursProblem = isValidHours(value)
      ? undefined
      : `Enter a number of hours from 0.25 to ${MAX_HOURS_PER_ENTRY}.`
    const dateProblem =
      date && date <= today ? undefined : 'Choose today or an earlier date.'
    setFieldError(hoursProblem)
    setDateError(dateProblem)
    if (hoursProblem || dateProblem) return
    if (await run(() => logStudy(topic.id, value, date))) onDone()
  }

  return (
    <div className="space-y-6">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Hours" htmlFor="tech-hours" error={fieldError}>
            <input
              {...fieldProps('tech-hours', fieldError)}
              type="number"
              inputMode="decimal"
              min={0.25}
              max={MAX_HOURS_PER_ENTRY}
              step={0.25}
              value={hours}
              onChange={(e) => setHours(e.target.value)}
              className={cn(inputClass, 'h-12')}
            />
          </Field>
          <Field label="Date" htmlFor="tech-date" error={dateError}>
            <input
              {...fieldProps('tech-date', dateError)}
              type="date"
              required
              max={today}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={cn(inputClass, 'h-12')}
            />
          </Field>
        </div>
        {error && <ErrorMessage>{error}</ErrorMessage>}
        <Button type="submit">Save time</Button>
      </form>

      {logs.length > 0 && (
        <section aria-labelledby="tech-log-history">
          <h3
            id="tech-log-history"
            className="mb-2 font-sans text-sm font-semibold"
          >
            Logged so far
          </h3>
          <ul className="divide-y divide-border-subtle rounded-lg border border-border-subtle">
            {logs.map((log) => (
              <li
                key={log.id}
                className="flex items-center justify-between gap-3 px-3 py-1"
              >
                <span className="text-sm">
                  {formatLocalDate(log.localDate)} ·{' '}
                  <span className="tabular-nums">{formatHours(log.hours)}</span>
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Delete ${formatHours(log.hours)} on ${formatLocalDate(log.localDate)}`}
                  onClick={() => run(() => deleteStudyLog(log.id))}
                >
                  <Trash2 aria-hidden="true" />
                </Button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
