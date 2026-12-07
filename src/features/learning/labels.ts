import type { LearningTrack } from '@/content/types'
import type { Confidence, RecallRating } from '@/database/schema'

export const trackLabels: Record<LearningTrack, string> = {
  tech: 'Tech Academy',
  'critical-thinking': 'Critical Thinking',
  neuroscience: 'Neuroscience',
  psychology: 'Psychology',
  history: 'History & Civilization',
  economics: 'Game Theory & Economics',
  'science-tech': 'Science & Technology',
  english: 'English Communication',
}

export const confidenceOptions: Array<{ value: Confidence; label: string }> = [
  { value: 'low', label: 'Not yet confident' },
  { value: 'medium', label: 'Somewhat confident' },
  { value: 'high', label: 'Confident' },
]

export const recallOptions: Array<{ value: RecallRating; label: string }> = [
  { value: 'not-yet', label: 'Not yet' },
  { value: 'partly', label: 'Partly' },
  { value: 'well', label: 'Remembered well' },
]
