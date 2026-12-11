import type { DistractionCategory } from '@/database/schema'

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
