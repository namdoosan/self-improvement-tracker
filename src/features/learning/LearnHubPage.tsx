import { useLiveQuery } from 'dexie-react-hooks'
import { ChevronRight, Flame, Search } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { groupModules, type AppModule } from '@/app/navigation'
import { PageHeader } from '@/components/shared/PageHeader'
import { ProgressBar } from '@/components/shared/ProgressBar'
import { EmptyState } from '@/components/shared/StateMessages'
import { Card } from '@/components/ui/card'
import { inputClass } from '@/components/ui/field-props'
import { SegmentedControl } from '@/components/ui/segmented-control'
import { englishActivities, reasoningExercises } from '@/content'
import { curriculumDays } from '@/content/curriculum/days'
import { techTopics } from '@/content/tech/topics'
import { db } from '@/database/db'
import { getEnglishLevel } from '@/database/repositories/englishRepository'
import { learningDays } from '@/database/repositories/progressRepository'
import { countDue } from '@/database/repositories/reviewRepository'
import {
  getSetting,
  SETTING_KEYS,
} from '@/database/repositories/settingsRepository'
import { useToday } from '@/hooks/useToday'
import type { LocalDateKey } from '@/lib/date'
import { cn } from '@/lib/utils'
import { showUpStreak } from '@/services/habits/daily'
import { journeyPosition } from '@/services/learning/curriculum'

type Category = 'all' | 'tech' | 'knowledge' | 'skills'

const categoryOf: Record<string, Exclude<Category, 'all'>> = {
  tech: 'tech',
  knowledge: 'knowledge',
  memory: 'knowledge',
  'critical-thinking': 'skills',
  english: 'skills',
}

interface ModuleProgress {
  /** One line, e.g. "3 of 40 topics done". */
  summary: string
  value?: number
  max?: number
}

/** Real per-module progress from stored data; nothing here is estimated. */
async function loadHub(today: LocalDateKey) {
  const [tech, completed, responses, level, due, start, days] =
    await Promise.all([
      db.techTopicProgress.where('status').equals('done').count(),
      db.lessonProgress.where('status').equals('completed').primaryKeys(),
      // keys(), not uniqueKeys(): Safari fails unique cursors (see learningDays).
      db.reasoningResponses.orderBy('exerciseId').keys(),
      getEnglishLevel(),
      countDue(today),
      getSetting<LocalDateKey>(SETTING_KEYS.curriculumStartDate),
      learningDays(),
    ])
  const done = new Set(completed.map(String))
  const answered = new Set(responses.map(String)).size
  const curriculumDone = curriculumDays.filter((d) =>
    done.has(d.activityId),
  ).length
  const englishDone = englishActivities.filter((a) => done.has(a.id)).length
  const position = journeyPosition(start, today)
  const progress: Record<string, ModuleProgress> = {
    tech: {
      summary: `${tech} of ${techTopics.length} topics done`,
      value: tech,
      max: techTopics.length,
    },
    knowledge: {
      summary:
        position.state === 'active'
          ? `Day ${position.day} of 90 · ${curriculumDone} completed`
          : position.state === 'not-started'
            ? 'Not started yet'
            : `${curriculumDone} of 90 days completed`,
      value: curriculumDone,
      max: curriculumDays.length,
    },
    'critical-thinking': {
      summary: `${answered} of ${reasoningExercises.length} exercises answered`,
      value: answered,
      max: reasoningExercises.length,
    },
    english: {
      summary: `${level ? `Stage ${level.level} · ` : ''}${englishDone} of ${englishActivities.length} activities done`,
      value: englishDone,
      max: englishActivities.length,
    },
    memory: {
      summary: due
        ? `${due} ${due === 1 ? 'item' : 'items'} due today`
        : 'Nothing due today',
    },
  }
  return {
    progress,
    streak: showUpStreak(today, (d) => (days.has(d) ? 1 : 0)),
    learnedToday: days.has(today),
  }
}

export function LearnHubPage() {
  const today = useToday()
  const hub = useLiveQuery(() => loadHub(today), [today])
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<Category>('all')

  const q = query.trim().toLowerCase()
  const modules = groupModules('learn').filter(
    (m) =>
      (category === 'all' || categoryOf[m.id] === category) &&
      (!q || `${m.label} ${m.description}`.toLowerCase().includes(q)),
  )

  return (
    <>
      <PageHeader
        title="Learn"
        description="Learn something new today, one small piece at a time."
        mascot="thinking"
      />
      <div className="space-y-4">
        <Card className="flex items-center gap-3 py-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-gold/15 text-gold">
            <Flame className="size-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-base font-extrabold">
              {hub
                ? `${hub.streak} ${hub.streak === 1 ? 'day' : 'days'} learning streak`
                : 'Learning streak'}
            </h2>
            <p className="text-[13px] font-semibold text-muted-foreground">
              {!hub
                ? 'Loading…'
                : hub.learnedToday
                  ? 'Another little piece of knowledge added today!'
                  : 'A lesson, a quiz, or a short review all count.'}
            </p>
          </div>
        </Card>

        <search className="space-y-3">
          <label htmlFor="learn-search" className="sr-only">
            Search learning areas
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              id="learn-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Learn"
              className={cn(inputClass, 'h-12 pl-11')}
            />
          </div>
          <SegmentedControl
            label="Category"
            name="learn-category"
            value={category}
            options={[
              { value: 'all', label: 'All' },
              { value: 'tech', label: 'Tech' },
              { value: 'knowledge', label: 'Knowledge' },
              { value: 'skills', label: 'Skills' },
            ]}
            onChange={setCategory}
          />
        </search>

        {modules.length === 0 ? (
          <EmptyState title="Nothing matches" mascot="thinking">
            Try another word or choose All.
          </EmptyState>
        ) : (
          <ul className="grid gap-3 lg:grid-cols-2">
            {modules.map((module) => (
              <li key={module.id}>
                <LearnCard
                  module={module}
                  progress={hub?.progress[module.id]}
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  )
}

function LearnCard({
  module,
  progress,
}: {
  module: AppModule
  progress?: ModuleProgress
}) {
  const Icon = module.icon
  return (
    <Link
      to={module.path}
      className="flex h-full flex-col gap-3 rounded-lg border border-border-subtle bg-card p-4 shadow-card transition-shadow duration-180 hover:shadow-card-hover"
    >
      <span className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-md bg-secondary text-secondary-foreground">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-bold">{module.label}</span>
          <span className="line-clamp-2 block text-[13px] leading-[19px] text-muted-foreground">
            {module.description}
          </span>
        </span>
      </span>
      <span className="mt-auto space-y-2">
        {progress?.max ? (
          <ProgressBar value={progress.value ?? 0} max={progress.max} />
        ) : null}
        <span className="flex items-center justify-between gap-2 text-[13px] font-semibold">
          <span className="text-muted-foreground">
            {progress?.summary ?? 'Loading…'}
          </span>
          <span className="inline-flex shrink-0 items-center text-primary">
            Continue <ChevronRight className="size-4" aria-hidden="true" />
          </span>
        </span>
      </span>
    </Link>
  )
}
