import type { LocalDateKey, Weekday } from '@/lib/date'

/*
 * Record types for every IndexedDB table. Timestamps (`…At`) are ISO-8601 UTC
 * instants; calendar days are `LocalDateKey` strings in the device's timezone.
 */

export interface SettingRecord {
  key: string
  value: unknown
  updatedAt: string
}

export interface AppMetaRecord {
  key: string
  value: unknown
  updatedAt: string
}

export type RoutineMode = 'full' | 'minimum'

export type RoutineCategory =
  | 'workout'
  | 'preparation'
  | 'work'
  | 'learning'
  | 'critical-thinking'
  | 'break'
  | 'review'
  | 'reflection'
  | 'other'

export interface RoutineTemplate {
  id: string
  mode: RoutineMode
  title: string
  description: string
  /** `HH:MM`, optional (Minimum Mode items usually have no fixed time). */
  startTime?: string
  endTime?: string
  category: RoutineCategory
  daysOfWeek: Weekday[]
  enabled: boolean
  targetMinutes?: number
  sortOrder: number
  createdAt: string
  updatedAt: string
}

export type RoutineStatus = 'completed' | 'skipped' | 'rescheduled'

/** One per routine item per local day: id is `${localDate}:${routineId}`. */
export interface RoutineLog {
  id: string
  routineId: string
  localDate: LocalDateKey
  status: RoutineStatus
  /** `HH:MM` the item was moved to, when status is 'rescheduled'. */
  rescheduledTo?: string
  completedAt?: string
  note?: string
  updatedAt: string
}

/** Which routine the user chose for a day; absent means Full Mode. */
export interface DayModeRecord {
  localDate: LocalDateKey
  mode: RoutineMode
  updatedAt: string
}

export interface HabitDefinition {
  id: string
  name: string
  description: string
  /** Descriptive weekly target (1–7 days); never used to reset or punish. */
  targetPerWeek: number
  enabled: boolean
  sortOrder: number
  createdAt: string
  updatedAt: string
}

export type HabitStatus = 'done' | 'skipped'

/** One per habit per local day: id is `${localDate}:${habitId}`. */
export interface HabitLog {
  id: string
  habitId: string
  localDate: LocalDateKey
  status: HabitStatus
  note?: string
  updatedAt: string
}

export type WorkoutIntensity = 'easy' | 'moderate' | 'hard'

export interface WorkoutLog {
  id: string
  localDate: LocalDateKey
  exercise: string
  intensity?: WorkoutIntensity
  sets?: number
  reps?: number
  loadKg?: number
  durationMinutes?: number
  notes?: string
  createdAt: string
  updatedAt: string
}

export type LessonStatus = 'in-progress' | 'completed'
export type Confidence = 'low' | 'medium' | 'high'
export type RecallRating = 'not-yet' | 'partly' | 'well'

/** Progress on a lesson or review activity, keyed by its stable content ID. */
export interface LessonProgress {
  /** Lesson or review-activity ID from the content pack. */
  lessonId: string
  status: LessonStatus
  startedAt: string
  completedAt?: string
  confidence?: Confidence
  lastReviewedAt?: string
  /** The learner's answer to the critical-thinking prompt or review reflection. */
  promptResponse?: string
  /** English speaking/writing activities: self-review checklist items ticked. */
  checklist?: string[]
  /** Review activities: how well each covered lesson was recalled, and what was written. */
  recallRatings?: Record<string, RecallRating>
  recallNotes?: Record<string, string>
  updatedAt: string
}

export type QuizKind = 'daily' | 'lesson'

export interface QuizAttempt {
  id: string
  /** 'daily' or `lesson:<lessonId>`. */
  quizId: string
  kind: QuizKind
  lessonId?: string
  localDate: LocalDateKey
  questionIds: string[]
  answers: Record<
    string,
    { value?: string | string[] | boolean; unsure?: boolean }
  >
  correctIds: string[]
  score: number
  maxScore: number
  startedAt: string
  submittedAt: string
  durationSeconds: number
}

export type ReviewItemType = 'question' | 'flashcard' | 'lesson'

/** One per reviewable item: id is `${itemType}:${itemId}`. */
export interface ReviewSchedule {
  id: string
  itemType: ReviewItemType
  itemId: string
  /** Local date on which the item becomes due. */
  dueAt: LocalDateKey
  intervalDays: number
  easeFactor: number
  repetitions: number
  lapses: number
  lastReviewedAt?: string
  lastGrade?: 'again' | 'hard' | 'good' | 'easy'
}

/** History of every review grade, for analytics and recalculation. */
export interface ReviewEvent {
  id: string
  itemType: ReviewItemType
  itemId: string
  grade: 'again' | 'hard' | 'good' | 'easy'
  localDate: LocalDateKey
  reviewedAt: string
}

/** User-created flashcards. Bundled cards come from lesson glossaries and are not stored. */
export interface Flashcard {
  id: string
  front: string
  back: string
  lessonId?: string
  tags: string[]
  createdAt: string
  updatedAt: string
}

/** A written answer to a Critical Thinking Lab exercise with the learner's own rubric scores. */
export interface ReasoningResponse {
  id: string
  exerciseId: string
  response: string
  /** Self-review on the rubric (1–4 per dimension); there is no automated grading. */
  selfScores: Record<string, 1 | 2 | 3 | 4>
  reflection?: string
  localDate: LocalDateKey
  submittedAt: string
}

export interface EnglishAssessment {
  id: string
  testId: string
  answers: Record<string, { value?: string | string[] | boolean }>
  estimatedLevel: 'A2' | 'B1' | 'B2' | 'C1'
  belowA2: boolean
  byLevel: Record<string, { correct: number; total: number }>
  bySkill: Record<string, { correct: number; total: number }>
  localDate: LocalDateKey
  completedAt: string
}

/** Current English stage, from a placement result or the learner's own choice. */
export interface EnglishLevelSetting {
  level: 'A2' | 'B1' | 'B2' | 'C1'
  source: 'placement' | 'manual'
  updatedAt: string
}

export interface JournalEntry {
  id: string
  localDate: LocalDateKey
  title: string
  content: string
  createdAt: string
  updatedAt: string
}

/** The eight check-in moods offered since the redesign (DESIGN_SYSTEM §5.9). */
export type CheckInMood =
  | 'happy'
  | 'calm'
  | 'motivated'
  | 'tired'
  | 'stressed'
  | 'sad'
  | 'angry'
  | 'grateful'

/** Moods from the first mood scale: still valid in stored records, no longer offered. */
export type LegacyMood = 'great' | 'good' | 'neutral' | 'low-energy'

export type Mood = CheckInMood | LegacyMood

/** Optional, self-reported. Shown only as descriptive counts; never interpreted. */
export interface MoodLog {
  id: string
  localDate: LocalDateKey
  mood: Mood
  note?: string
  createdAt: string
  /** Set when a day's check-in is edited. */
  updatedAt?: string
}

/** Glasses of water on one local day. `goal` is a snapshot, so history keeps its own target. */
export interface WaterLog {
  localDate: LocalDateKey
  glasses: number
  goal: number
  updatedAt: string
}

export type SleepQuality = 1 | 2 | 3 | 4 | 5

/** One night, keyed by the local date you woke up. Times are `HH:MM`. */
export interface SleepLog {
  localDate: LocalDateKey
  bedtime: string
  wakeTime: string
  /** Derived from the two times, including crossing midnight. */
  durationMinutes: number
  quality: SleepQuality
  note?: string
  updatedAt: string
}

export type PeriodFlow = 'light' | 'medium' | 'heavy'

export type PeriodSymptom =
  | 'cramps'
  | 'headache'
  | 'bloating'
  | 'tender-breasts'
  | 'acne'
  | 'back-pain'
  | 'fatigue'
  | 'mood-swings'
  | 'cravings'
  | 'nausea'

/** One logged period. `endDate` is unset while it is ongoing. Never leaves the device. */
export interface PeriodLog {
  id: string
  startDate: LocalDateKey
  endDate?: LocalDateKey
  flow: PeriodFlow
  symptoms: PeriodSymptom[]
  note?: string
  createdAt: string
  updatedAt: string
}

export interface FocusSession {
  /** Same ID as the active timer that produced it, so completion is recorded once. */
  id: string
  localDate: LocalDateKey
  startedAt: string
  endedAt: string
  plannedSeconds: number
  /** Focused time, excluding pauses. */
  durationSeconds: number
  status: 'completed' | 'ended-early'
  taskLabel?: string
}

export type DistractionCategory =
  'social-media' | 'video' | 'news' | 'messaging' | 'games' | 'other'

/** Self-reported; a browser app cannot measure other apps. */
export interface DistractionLog {
  id: string
  localDate: LocalDateKey
  occurredAt: string
  category: DistractionCategory
  durationMinutes: number
  note?: string
}

export type NoteKind =
  | 'lesson-note'
  | 'concept'
  | 'fact-to-verify'
  | 'vocabulary'
  | 'question'
  | 'insight'
  | 'reference'

export interface SavedNote {
  id: string
  kind: NoteKind
  title: string
  content: string
  tags: string[]
  lessonId?: string
  /** Validated http(s) URL only. */
  sourceUrl?: string
  createdAt: string
  updatedAt: string
}

export type XpSource =
  | 'lesson'
  | 'quiz'
  | 'review'
  | 'routine'
  | 'minimum-mode'
  | 'reflection'
  | 'reasoning'
  | 'tech-topic'

/**
 * Auditable XP history. `eventKey` is unique: the same completion can never be
 * rewarded twice, however often it is clicked, refreshed, or replayed.
 */
export interface XpTransaction {
  id: string
  eventKey: string
  sourceType: XpSource
  sourceId: string
  amount: number
  localDate: LocalDateKey
  createdAt: string
}

export interface AchievementUnlock {
  achievementId: string
  unlockedAt: string
}

/** Tech Academy: one record per topic you have started. */
export interface TechTopicProgress {
  topicId: string
  status: 'in-progress' | 'done'
  startedAt: string
  completedAt?: string
  updatedAt: string
}

/** Self-reported study time on a Tech Academy topic. */
export interface TechStudyLog {
  id: string
  topicId: string
  localDate: LocalDateKey
  hours: number
  createdAt: string
}
