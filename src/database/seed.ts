import type { Weekday } from '@/lib/date'
import { nowIso } from '@/lib/id'
import { db, type ClariscaDatabase } from './db'
import type { HabitDefinition, RoutineTemplate } from './schema'

const SEED_KEY = 'seed:defaults-v1'
const EVERY_DAY: Weekday[] = [0, 1, 2, 3, 4, 5, 6]
const WORKDAYS: Weekday[] = [1, 2, 3, 4, 5]

type SeedTemplate = Omit<
  RoutineTemplate,
  'sortOrder' | 'createdAt' | 'updatedAt' | 'enabled'
> &
  Partial<Pick<RoutineTemplate, 'enabled'>>

// Default template from PRD §5 and Minimum Mode from PRD §5.2. Stable IDs.
const fullRoutine: SeedTemplate[] = [
  {
    id: 'default-full-workout',
    mode: 'full',
    title: 'Morning Workout',
    description:
      'A short strength session with barbell or dumbbells. Edit the exercises to suit you.',
    startTime: '07:00',
    endTime: '07:15',
    category: 'workout',
    daysOfWeek: EVERY_DAY,
    targetMinutes: 15,
  },
  {
    id: 'default-full-preparation',
    mode: 'full',
    title: 'Morning Preparation',
    description:
      'Shower, breakfast, and getting ready. Optional light reading or a podcast.',
    startTime: '07:15',
    endTime: '08:00',
    category: 'preparation',
    daysOfWeek: EVERY_DAY,
  },
  {
    id: 'default-full-work',
    mode: 'full',
    title: 'Work & Tech Learning',
    description:
      'Work comes first. When your workload allows, up to two hours of Tech Academy learning in flexible sessions. This learning is optional, never required.',
    startTime: '09:00',
    endTime: '17:00',
    category: 'work',
    daysOfWeek: WORKDAYS,
  },
  {
    id: 'default-full-knowledge',
    mode: 'full',
    title: 'Knowledge Session',
    description: 'One structured topic or lesson.',
    startTime: '19:00',
    endTime: '19:30',
    category: 'learning',
    daysOfWeek: EVERY_DAY,
    targetMinutes: 30,
  },
  {
    id: 'default-full-critical-thinking',
    mode: 'full',
    title: 'Critical Thinking Lab',
    description: 'Case analysis, logic, reasoning, or argument practice.',
    startTime: '19:30',
    endTime: '20:00',
    category: 'critical-thinking',
    daysOfWeek: EVERY_DAY,
    targetMinutes: 30,
  },
  {
    id: 'default-full-break',
    mode: 'full',
    title: 'Break',
    description: 'An intentional break, away from infinite feeds.',
    startTime: '20:00',
    endTime: '20:15',
    category: 'break',
    daysOfWeek: EVERY_DAY,
  },
  {
    id: 'default-full-brain-training',
    mode: 'full',
    title: 'Brain Training',
    description: 'Quiz, active recall, flashcards, or review.',
    startTime: '20:15',
    endTime: '20:45',
    category: 'review',
    daysOfWeek: EVERY_DAY,
    targetMinutes: 30,
  },
  {
    id: 'default-full-reflection',
    mode: 'full',
    title: 'Daily Reflection',
    description:
      'Record what you learned, what is still unclear, and one action for tomorrow.',
    startTime: '20:45',
    endTime: '21:00',
    category: 'reflection',
    daysOfWeek: EVERY_DAY,
    targetMinutes: 15,
  },
]

const minimumRoutine: SeedTemplate[] = [
  {
    id: 'default-min-movement',
    mode: 'minimum',
    title: 'Gentle movement',
    description:
      'Five to ten minutes of gentle movement or a short workout, where appropriate.',
    category: 'workout',
    daysOfWeek: EVERY_DAY,
    targetMinutes: 10,
  },
  {
    id: 'default-min-lesson',
    mode: 'minimum',
    title: 'Mini lesson',
    description: 'One 10-minute mini lesson or a recap of a previous lesson.',
    category: 'learning',
    daysOfWeek: EVERY_DAY,
    targetMinutes: 10,
  },
  {
    id: 'default-min-recall',
    mode: 'minimum',
    title: 'Five recall questions',
    description: 'Answer five recall questions or review five flashcards.',
    category: 'review',
    daysOfWeek: EVERY_DAY,
    targetMinutes: 5,
  },
  {
    id: 'default-min-reflection',
    mode: 'minimum',
    title: 'One short reflection',
    description: 'A sentence or two about today.',
    category: 'reflection',
    daysOfWeek: EVERY_DAY,
    targetMinutes: 5,
  },
]

const habits: Array<
  Pick<HabitDefinition, 'id' | 'name' | 'description' | 'targetPerWeek'>
> = [
  {
    id: 'default-habit-workout',
    name: 'Strength workout',
    description: 'A short morning strength session.',
    targetPerWeek: 4,
  },
  {
    id: 'default-habit-reading',
    name: 'Reading',
    description: 'Read something that is not a feed.',
    targetPerWeek: 5,
  },
  {
    id: 'default-habit-learning',
    name: 'Evening learning',
    description: 'Complete the evening learning block.',
    targetPerWeek: 5,
  },
]

/**
 * Seed default routine and habits exactly once per database. Later launches
 * never touch them, so user edits and deletions are preserved. Safe to call
 * concurrently (e.g. two tabs): the transaction serialises the check.
 */
export async function ensureSeeded(
  database: ClariscaDatabase = db,
): Promise<void> {
  await database.transaction(
    'rw',
    [database.appMeta, database.routineTemplates, database.habitDefinitions],
    async () => {
      if (await database.appMeta.get(SEED_KEY)) return
      const now = nowIso()

      const templates: RoutineTemplate[] = [
        ...fullRoutine,
        ...minimumRoutine,
      ].map((item, index) => ({
        enabled: true,
        ...item,
        sortOrder: index,
        createdAt: now,
        updatedAt: now,
      }))
      const existingTemplates = new Set(
        (await database.routineTemplates.bulkGet(templates.map((t) => t.id)))
          .filter(Boolean)
          .map((t) => t!.id),
      )
      await database.routineTemplates.bulkAdd(
        templates.filter((t) => !existingTemplates.has(t.id)),
      )

      const habitRecords: HabitDefinition[] = habits.map((habit, index) => ({
        ...habit,
        enabled: true,
        sortOrder: index,
        createdAt: now,
        updatedAt: now,
      }))
      const existingHabits = new Set(
        (await database.habitDefinitions.bulkGet(habitRecords.map((h) => h.id)))
          .filter(Boolean)
          .map((h) => h!.id),
      )
      await database.habitDefinitions.bulkAdd(
        habitRecords.filter((h) => !existingHabits.has(h.id)),
      )

      await database.appMeta.put({ key: SEED_KEY, value: now, updatedAt: now })
    },
  )
}
