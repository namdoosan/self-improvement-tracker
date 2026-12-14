import { curriculumDays } from '@/content/curriculum/days'
import {
  addDays,
  startOfWeek,
  toLocalDateKey,
  type LocalDateKey,
} from '@/lib/date'
import { nowIso } from '@/lib/id'
import type { ProgressStats } from '@/services/gamification/achievements'
import { db } from '../db'

const FIRST_WEEK = curriculumDays.slice(0, 7).map((d) => d.activityId)

/** Distinct local days with any recorded learning activity (lessons, quizzes, reviews, reasoning, English). */
export async function learningDays(): Promise<Set<LocalDateKey>> {
  // keys(), not uniqueKeys(): Safari/WebKit fails "nextunique" cursors with
  // "UnknownError: Unable to open cursor". The Set below removes duplicates.
  const [quizDays, reviewDays, reasoningDays, englishDays, techDays, progress] =
    await Promise.all([
      db.quizAttempts.orderBy('localDate').keys(),
      db.reviewEvents.orderBy('localDate').keys(),
      db.reasoningResponses.orderBy('localDate').keys(),
      db.englishAssessments.orderBy('localDate').keys(),
      db.techStudyLogs.orderBy('localDate').keys(),
      db.lessonProgress.toArray(),
    ])
  const days = new Set<LocalDateKey>(
    [
      ...quizDays,
      ...reviewDays,
      ...reasoningDays,
      ...englishDays,
      ...techDays,
    ].map(String),
  )
  for (const p of progress) {
    days.add(toLocalDateKey(new Date(p.startedAt)))
    if (p.completedAt) days.add(toLocalDateKey(new Date(p.completedAt)))
  }
  return days
}

/** Cumulative counts used for achievements. Counts use indexes; nothing large is loaded. */
export async function collectStats(): Promise<ProgressStats> {
  const [
    completed,
    quizzes,
    reviews,
    journal,
    minimumDays,
    focus,
    placements,
    reasoning,
    workouts,
    days,
    notes,
  ] = await Promise.all([
    db.lessonProgress.where('status').equals('completed').primaryKeys(),
    db.quizAttempts.count(),
    db.reviewEvents.count(),
    db.journalEntries.count(),
    db.xpTransactions.where('sourceType').equals('minimum-mode').count(),
    db.focusSessions.toArray(),
    db.englishAssessments.count(),
    db.reasoningResponses.count(),
    db.workoutLogs.count(),
    learningDays(),
    db.savedNotes.count(),
  ])
  const completedSet = new Set(completed.map(String))
  return {
    lessonsCompleted: completedSet.size,
    firstWeekCompleted: FIRST_WEEK.every((id) => completedSet.has(id)),
    quizzesSubmitted: quizzes,
    reviewsCompleted: reviews,
    journalEntries: journal,
    minimumModeDays: minimumDays,
    focusMinutes: Math.round(
      focus.reduce((s, f) => s + f.durationSeconds, 0) / 60,
    ),
    placementCompleted: placements > 0,
    reasoningResponses: reasoning,
    workoutsLogged: workouts,
    activeLearningDays: days.size,
    notesSaved: notes,
  }
}

export function listUnlocks() {
  return db.achievementUnlocks.toArray()
}

/** Records newly reached achievements; existing unlock dates are never changed. */
export async function unlockAchievements(ids: string[]): Promise<void> {
  if (ids.length === 0) return
  await db.transaction('rw', db.achievementUnlocks, async () => {
    const existing = new Set(
      (await db.achievementUnlocks.bulkGet(ids))
        .filter(Boolean)
        .map((u) => u!.achievementId),
    )
    const now = nowIso()
    await db.achievementUnlocks.bulkAdd(
      ids
        .filter((id) => !existing.has(id))
        .map((achievementId) => ({ achievementId, unlockedAt: now })),
    )
  })
}

/** Raw records for the Progress page, bounded to the periods it shows. */
export async function loadProgressDetails(today: LocalDateKey) {
  const since30 = addDays(today, -29)
  const since8Weeks = addDays(startOfWeek(today), -7 * 7)
  const [
    progress,
    attempts,
    reviews30,
    due,
    templates,
    routineLogs,
    modes,
    workouts30,
    focus,
    distractions,
    assessments,
    englishLevel,
    xp,
    unlocks,
    firstRoutineLog,
  ] = await Promise.all([
    db.lessonProgress.where('status').equals('completed').toArray(),
    db.quizAttempts
      .where('localDate')
      .between(since8Weeks, today, true, true)
      .toArray(),
    db.reviewEvents
      .where('localDate')
      .between(since30, today, true, true)
      .count(),
    db.reviewSchedules.where('dueAt').belowOrEqual(today).count(),
    db.routineTemplates.toArray(),
    db.routineLogs
      .where('localDate')
      .between(since30, today, true, true)
      .toArray(),
    db.dayModes
      .where('localDate')
      .between(since30, today, true, true)
      .toArray(),
    db.workoutLogs
      .where('localDate')
      .between(since30, today, true, true)
      .count(),
    db.focusSessions
      .where('localDate')
      .between(since30, today, true, true)
      .toArray(),
    db.distractionLogs
      .where('localDate')
      .between(addDays(startOfWeek(today), -21), today, true, true)
      .toArray(),
    db.englishAssessments.orderBy('completedAt').reverse().toArray(),
    db.settings.get('englishLevel'),
    db.xpTransactions.orderBy('createdAt').reverse().toArray(),
    db.achievementUnlocks.toArray(),
    db.routineLogs.orderBy('localDate').first(),
  ])
  return {
    /** Routine rates count only from the first recorded routine activity, never before the learner started. */
    routineStart: firstRoutineLog?.localDate,
    progress,
    attempts,
    reviews30,
    due,
    templates,
    routineLogs,
    modes,
    workouts30,
    focus,
    distractions,
    assessments,
    englishLevel,
    xp,
    unlocks,
  }
}
