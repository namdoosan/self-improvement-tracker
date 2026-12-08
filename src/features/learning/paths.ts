import { isAuthored } from '@/content/availability'
import {
  curriculumDays,
  findCurriculumDay,
  themeLabels,
} from '@/content/curriculum/days'

export function activityPath(activityId: string): string {
  // English activity IDs use the `en-` prefix (src/content/english/activities.ts).
  if (activityId.startsWith('en-')) return `/english/${activityId}`
  return `/knowledge/${activityId}`
}

export interface NextActivity {
  label: string
  activityId: string
  path: string
  authored: boolean
}

/** What follows an activity: the next curriculum day. */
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
  return undefined
}
