import Dexie, { type EntityTable } from 'dexie'
import type {
  AppMetaRecord,
  DayModeRecord,
  HabitDefinition,
  HabitLog,
  LessonProgress,
  RoutineLog,
  RoutineTemplate,
  SettingRecord,
  WorkoutLog,
} from './schema'

export const DATABASE_NAME = 'clarisca'

/*
 * Schema history. Never edit a released version: add a new `this.version(n)`
 * that lists only the changed tables, plus an `.upgrade()` when existing
 * records need transforming. Booleans are not valid IndexedDB keys, so
 * `enabled` flags are never indexed.
 */
export class ClariscaDatabase extends Dexie {
  declare settings: EntityTable<SettingRecord, 'key'>
  declare appMeta: EntityTable<AppMetaRecord, 'key'>
  declare routineTemplates: EntityTable<RoutineTemplate, 'id'>
  declare routineLogs: EntityTable<RoutineLog, 'id'>
  declare dayModes: EntityTable<DayModeRecord, 'localDate'>
  declare habitDefinitions: EntityTable<HabitDefinition, 'id'>
  declare habitLogs: EntityTable<HabitLog, 'id'>
  declare workoutLogs: EntityTable<WorkoutLog, 'id'>
  declare lessonProgress: EntityTable<LessonProgress, 'lessonId'>

  constructor(name = DATABASE_NAME) {
    super(name)

    // v1 — Phase 1: settings, routine, habits, workouts.
    this.version(1).stores({
      settings: 'key',
      appMeta: 'key',
      routineTemplates: 'id, mode, sortOrder',
      routineLogs: 'id, localDate, routineId',
      dayModes: 'localDate',
      habitDefinitions: 'id, sortOrder',
      habitLogs: 'id, localDate, habitId',
      workoutLogs: 'id, localDate, createdAt',
    })

    // v2 — Phase 2: lesson and review progress. Adds a table; existing data is untouched.
    this.version(2).stores({
      lessonProgress: 'lessonId, status, completedAt',
    })
  }
}

export const db = new ClariscaDatabase()
