import type { DistractionCategory, Mood } from '@/database/schema'

export const moodLabels: Record<Mood, string> = {
  great: 'Great',
  good: 'Good',
  neutral: 'Neutral',
  tired: 'Tired',
  'low-energy': 'Low energy',
}

export const MOODS = Object.keys(moodLabels) as Mood[]

export const distractionLabels: Record<DistractionCategory, string> = {
  'social-media': 'Social media',
  video: 'Video',
  news: 'News',
  messaging: 'Messaging',
  games: 'Games',
  other: 'Other',
}

export const REFLECTION_TEMPLATE = `What did I learn today?


What is still unclear?


What will I try tomorrow?
`
