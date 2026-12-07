import { startOfWeek, toLocalDateKey, type LocalDateKey } from '@/lib/date'
import { db } from '../db'
import { learningDays } from './progressRepository'

/** This week's (Monday to today) headline numbers for the dashboard. */
export async function weekSummary(today: LocalDateKey) {
  const monday = startOfWeek(today)
  const [days, completed, reviews, focus, xp] = await Promise.all([
    learningDays(),
    db.lessonProgress.where('status').equals('completed').toArray(),
    db.reviewEvents
      .where('localDate')
      .between(monday, today, true, true)
      .count(),
    db.focusSessions
      .where('localDate')
      .between(monday, today, true, true)
      .toArray(),
    db.xpTransactions.toArray(),
  ])
  return {
    activeDays: [...days].filter((d) => d >= monday && d <= today).length,
    lessonsCompleted: completed.filter(
      (p) => p.completedAt && toLocalDateKey(new Date(p.completedAt)) >= monday,
    ).length,
    reviews,
    focusMinutes: Math.round(
      focus.reduce((s, f) => s + f.durationSeconds, 0) / 60,
    ),
    totalXp: xp.reduce((s, t) => s + t.amount, 0),
  }
}
