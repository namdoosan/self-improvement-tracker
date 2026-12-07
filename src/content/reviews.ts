import type { ReviewActivity } from './types'

/*
 * Weekly reviews are authored once the lessons they cover exist; a review over
 * planned lessons would be filler. Later weeks stay planned until then.
 */
export const reviewActivities: ReviewActivity[] = [
  {
    id: 'review-week-01',
    version: 1,
    title: 'Week 1 review: retrieval practice for Days 1–6',
    summary:
      'Recall the main ideas of each lesson from this week before checking them, rate how well you remembered, and reflect briefly.',
    estimatedMinutes: 25,
    coversDays: [1, 2, 3, 4, 5, 6],
    instructions: [
      'For each lesson, write what you remember before revealing the key takeaways. Short phrases are enough.',
      'Then compare with the takeaways and rate honestly how well you recalled them. A low rating is useful information, not a failure: those ideas will come back sooner.',
      'Finish with a short reflection.',
    ],
    reflectionPrompts: [
      'Which idea from this week was most useful or surprising, and why?',
      'What is still unclear?',
      'What is one thing you will try differently next week?',
    ],
  },
]
