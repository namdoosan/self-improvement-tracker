import type {
  CheckInMood,
  Mood,
  PeriodFlow,
  PeriodSymptom,
  SleepQuality,
} from '@/database/schema'

export const moodMeta: Record<Mood, { label: string; emoji: string }> = {
  happy: { label: 'Happy', emoji: '😊' },
  calm: { label: 'Calm', emoji: '😌' },
  motivated: { label: 'Motivated', emoji: '🤩' },
  tired: { label: 'Tired', emoji: '😴' },
  stressed: { label: 'Stressed', emoji: '😣' },
  sad: { label: 'Sad', emoji: '😢' },
  angry: { label: 'Angry', emoji: '😠' },
  grateful: { label: 'Grateful', emoji: '🥰' },
  // From the first mood scale; kept so older check-ins still display.
  great: { label: 'Great', emoji: '😄' },
  good: { label: 'Good', emoji: '🙂' },
  neutral: { label: 'Neutral', emoji: '😐' },
  'low-energy': { label: 'Low energy', emoji: '🥱' },
}

export const CHECK_IN_MOODS: CheckInMood[] = [
  'happy',
  'calm',
  'motivated',
  'tired',
  'stressed',
  'sad',
  'angry',
  'grateful',
]

export const flowLabels: Record<PeriodFlow, string> = {
  light: 'Light',
  medium: 'Medium',
  heavy: 'Heavy',
}

export const symptomLabels: Record<PeriodSymptom, string> = {
  cramps: 'Cramps',
  headache: 'Headache',
  bloating: 'Bloating',
  'tender-breasts': 'Tender breasts',
  acne: 'Acne',
  'back-pain': 'Back pain',
  fatigue: 'Fatigue',
  'mood-swings': 'Mood swings',
  cravings: 'Cravings',
  nausea: 'Nausea',
}

export const qualityLabels: Record<SleepQuality, string> = {
  1: 'Very poor',
  2: 'Poor',
  3: 'Okay',
  4: 'Good',
  5: 'Great',
}
