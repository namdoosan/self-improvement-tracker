import { isAuthored } from '@/content/availability'
import {
  curriculumDays,
  findCurriculumDay,
  themeLabels,
} from '@/content/curriculum/days'
import { techRoadmap } from '@/content/tech/roadmap'

const techLessonIds = new Set(techRoadmap.flatMap((week) => week.lessonIds))

export function activityPath(activityId: string): string {
  // English activity IDs use the `en-` prefix (src/content/english/activities.ts).
  if (activityId.startsWith('en-')) return `/english/${activityId}`
  return techLessonIds.has(activityId)
    ? `/tech/${activityId}`
    : `/knowledge/${activityId}`
}

export interface NextActivity {
  label: string
  activityId: string
  path: string
  authored: boolean
}

/** What follows an activity: the next curriculum day, or the next lesson in the tech roadmap. */
export function nextActivity(activityId: string): NextActivity | undefined {
  const day = findCurriculumDay(activityId)
  if (day) {
    const next = curriculumDays[day.day] // day numbers are 1-based
    if (!next) return undefined
    return {
      label: `Day ${next.day} · ${themeLabels[next.theme]}: ${next.topic}`,
      activityId: next.activityId,
      path: activityPath(next.activityId),
      authored: isAuthored(next.activityId),
    }
  }
  const ordered = techRoadmap.flatMap((week) =>
    week.lessonIds.map((id) => ({ id, week })),
  )
  const index = ordered.findIndex((entry) => entry.id === activityId)
  if (index < 0) return undefined
  const next = ordered[index + 1]
  if (next)
    return {
      label: `Week ${next.week.week}: ${next.week.focus}`,
      activityId: next.id,
      path: activityPath(next.id),
      authored: true,
    }
  const lastWeek = ordered[index].week.week
  const plannedWeek = techRoadmap.find((w) => w.week === lastWeek + 1)
  return plannedWeek
    ? {
        label: `Week ${plannedWeek.week}: ${plannedWeek.focus}`,
        activityId: `tech-week-${plannedWeek.week}`,
        path: '/tech',
        authored: false,
      }
    : undefined
}
