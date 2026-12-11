import Dexie, { type EntityTable } from 'dexie'
import type {
  AchievementUnlock,
  AppMetaRecord,
  DayModeRecord,
  DistractionLog,
  EnglishAssessment,
  FocusSession,
  HabitDefinition,
  HabitLog,
  Flashcard,
  JournalEntry,
  LessonProgress,
  MoodLog,
  PeriodLog,
  QuizAttempt,
  ReasoningResponse,
  ReviewEvent,
  ReviewSchedule,
  RoutineLog,
  RoutineTemplate,
  SavedNote,
  SettingRecord,
  SleepLog,
  TechStudyLog,
  TechTopicProgress,
  WaterLog,
  WorkoutLog,
  XpTransaction,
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
  declare quizAttempts: EntityTable<QuizAttempt, 'id'>
  declare reviewSchedules: EntityTable<ReviewSchedule, 'id'>
  declare reviewEvents: EntityTable<ReviewEvent, 'id'>
  declare flashcards: EntityTable<Flashcard, 'id'>
  declare reasoningResponses: EntityTable<ReasoningResponse, 'id'>
  declare englishAssessments: EntityTable<EnglishAssessment, 'id'>
  declare journalEntries: EntityTable<JournalEntry, 'id'>
  declare moodLogs: EntityTable<MoodLog, 'id'>
  declare focusSessions: EntityTable<FocusSession, 'id'>
  declare distractionLogs: EntityTable<DistractionLog, 'id'>
  declare savedNotes: EntityTable<SavedNote, 'id'>
  declare xpTransactions: EntityTable<XpTransaction, 'id'>
  declare achievementUnlocks: EntityTable<AchievementUnlock, 'achievementId'>
  declare techTopicProgress: EntityTable<TechTopicProgress, 'topicId'>
  declare techStudyLogs: EntityTable<TechStudyLog, 'id'>
  declare waterLogs: EntityTable<WaterLog, 'localDate'>
  declare sleepLogs: EntityTable<SleepLog, 'localDate'>
  declare periodLogs: EntityTable<PeriodLog, 'id'>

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

    // v3 — Phase 3: quizzes, review scheduling, and user flashcards.
    this.version(3).stores({
      quizAttempts: 'id, kind, lessonId, localDate, submittedAt',
      reviewSchedules: 'id, dueAt, itemType',
      reviewEvents: 'id, localDate, itemType, reviewedAt',
      flashcards: 'id, lessonId, createdAt',
    })

    // v4 — Phase 4: critical-thinking responses and English placement results.
    this.version(4).stores({
      reasoningResponses: 'id, exerciseId, localDate, submittedAt',
      englishAssessments: 'id, localDate, completedAt',
    })

    // v5 — Phase 5: journal, mood, focus sessions, distractions, Knowledge Vault.
    this.version(5).stores({
      journalEntries: 'id, localDate, updatedAt',
      moodLogs: 'id, localDate, createdAt',
      focusSessions: 'id, localDate, startedAt',
      distractionLogs: 'id, localDate, occurredAt',
      savedNotes: 'id, kind, updatedAt, lessonId, *tags',
    })

    // v6 — Phase 6: XP history (unique event keys) and achievement unlocks.
    this.version(6).stores({
      xpTransactions: 'id, &eventKey, localDate, sourceType, createdAt',
      achievementUnlocks: 'achievementId, unlockedAt',
    })

    // v7 — Tech Academy becomes a self-study topic list with logged hours.
    this.version(7).stores({
      techTopicProgress: 'topicId, status',
      techStudyLogs: 'id, topicId, localDate',
    })

    // v8 — My Habit Tracker: water, sleep, and period logs. Adds tables only; mood keeps
    // using `moodLogs` (old mood values stay valid), so existing data is untouched.
    this.version(8).stores({
      waterLogs: 'localDate',
      sleepLogs: 'localDate',
      periodLogs: 'id, startDate',
    })
  }
}

export const db = new ClariscaDatabase()
