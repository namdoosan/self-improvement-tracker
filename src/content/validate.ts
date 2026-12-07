import { parseBlocks } from '@/lib/markdown'
import type {
  CefrLevel,
  CurriculumDay,
  EnglishActivity,
  Lesson,
  PlacementTest,
  QuizQuestion,
  ReasoningExercise,
  ReviewActivity,
  Rubric,
  TechRoadmapWeek,
} from './types'

interface ContentPack {
  lessons: Lesson[]
  questions: QuizQuestion[]
  reviews: ReviewActivity[]
  days: CurriculumDay[]
  roadmap: TechRoadmapWeek[]
  authoredIds: ReadonlySet<string>
  english?: EnglishActivity[]
  exercises?: ReasoningExercise[]
  rubrics?: Rubric[]
  placement?: PlacementTest
}

/** Returns a list of problems; an empty list means the bundled content is consistent. */
export function validateContent(pack: ContentPack): string[] {
  const errors: string[] = []
  const fail = (message: string) => errors.push(message)
  const english = pack.english ?? []
  const lessonIds = new Set(pack.lessons.map((l) => l.id))
  const reviewIds = new Set(pack.reviews.map((r) => r.id))
  // Lessons and English activities can both own quiz questions.
  const questionOwners = new Set([...lessonIds, ...english.map((a) => a.id)])
  const questionIds = new Set<string>()

  const markdown = (where: string, source: string) => {
    if (!source.trim()) fail(`${where}: empty text`)
    try {
      parseBlocks(source)
    } catch (error) {
      fail(`${where}: ${(error as Error).message}`)
    }
  }

  if (lessonIds.size !== pack.lessons.length) fail('Duplicate lesson IDs')

  for (const q of pack.questions) {
    if (questionIds.has(q.id)) fail(`Duplicate question ID ${q.id}`)
    questionIds.add(q.id)
    if (!questionOwners.has(q.lessonId))
      fail(`${q.id}: unknown lesson ${q.lessonId}`)
    if (!q.explanation.trim()) fail(`${q.id}: missing explanation`)
    if (q.type === 'true-false') continue
    const optionIds = q.options.map((o) => o.id)
    if (new Set(optionIds).size !== optionIds.length)
      fail(`${q.id}: duplicate option IDs`)
    if (q.options.length < 3) fail(`${q.id}: needs at least 3 options`)
    if (q.options.some((o) => !o.text.trim() || !o.feedback.trim()))
      fail(`${q.id}: option without text or feedback`)
    if (q.type === 'single-select' && !optionIds.includes(q.correctOptionId))
      fail(`${q.id}: correct option missing`)
    if (q.type === 'multi-select') {
      if (q.correctOptionIds.length < 2)
        fail(`${q.id}: multi-select needs 2+ correct options`)
      if (q.correctOptionIds.length >= q.options.length)
        fail(`${q.id}: multi-select needs at least one wrong option`)
      if (q.correctOptionIds.some((c) => !optionIds.includes(c)))
        fail(`${q.id}: correct option missing`)
    }
  }

  for (const lesson of pack.lessons) {
    const where = `Lesson ${lesson.id}`
    if (lesson.objectives.length < 2) fail(`${where}: needs 2+ objectives`)
    if (lesson.sections.length < 2) fail(`${where}: needs 2+ teaching sections`)
    if (lesson.keyTakeaways.length < 3) fail(`${where}: needs 3+ key takeaways`)
    if (lesson.references.length < 2) fail(`${where}: needs 2+ references`)
    if (lesson.quizIds.length < 4) fail(`${where}: needs 4+ quiz questions`)
    const hasApplication =
      lesson.caseStudy ||
      lesson.practicalTask ||
      lesson.sections.some((s) => s.examples?.length)
    if (!hasApplication)
      fail(`${where}: needs an example, case study, or practical task`)
    if (!lesson.criticalThinkingPrompt)
      fail(`${where}: needs a critical-thinking prompt`)
    for (const quizId of lesson.quizIds)
      if (!questionIds.has(quizId)) fail(`${where}: unknown quiz ${quizId}`)
    for (const prereq of lesson.prerequisites ?? [])
      if (!lessonIds.has(prereq))
        fail(`${where}: unknown prerequisite ${prereq}`)
    if (
      new Set(lesson.references.map((r) => r.id)).size !==
      lesson.references.length
    )
      fail(`${where}: duplicate reference IDs`)
    for (const ref of lesson.references) {
      if (!ref.authorOrOrganization.trim() || !ref.title.trim())
        fail(`${where}: incomplete reference ${ref.id}`)
      if (ref.url && !ref.url.startsWith('https://'))
        fail(`${where}: reference ${ref.id} must use https`)
    }
    markdown(`${where} introduction`, lesson.introduction)
    for (const s of lesson.sections) {
      markdown(`${where} section ${s.id}`, s.bodyMarkdown)
      s.examples?.forEach((e, i) =>
        markdown(`${where} section ${s.id} example ${i}`, e),
      )
    }
    if (lesson.practicalTask) {
      markdown(`${where} task`, lesson.practicalTask.task)
      markdown(
        `${where} expected outcome`,
        lesson.practicalTask.expectedOutcome,
      )
    }
  }

  // Curriculum: 90 contiguous days, unique activity IDs, authored IDs resolvable.
  if (pack.days.length !== 90)
    fail(`Curriculum has ${pack.days.length} days, expected 90`)
  pack.days.forEach((d, i) => {
    if (d.day !== i + 1) fail(`Curriculum day ${i + 1} is numbered ${d.day}`)
  })
  if (new Set(pack.days.map((d) => d.activityId)).size !== pack.days.length)
    fail('Duplicate curriculum activity IDs')
  for (const id of pack.authoredIds) {
    if (!lessonIds.has(id) && !reviewIds.has(id))
      fail(`Authored ID ${id} has no lesson or review`)
  }
  for (const id of [...lessonIds, ...reviewIds]) {
    if (!pack.authoredIds.has(id))
      fail(`${id} exists but is not listed as authored`)
  }
  for (const review of pack.reviews) {
    for (const day of review.coversDays) {
      const covered = pack.days[day - 1]
      if (!covered || !lessonIds.has(covered.activityId))
        fail(`${review.id}: covers day ${day}, which has no authored lesson`)
    }
  }
  for (const week of pack.roadmap) {
    for (const id of week.lessonIds)
      if (!lessonIds.has(id))
        fail(`Tech week ${week.week}: unknown lesson ${id}`)
  }
  // English activities
  if (new Set(english.map((a) => a.id)).size !== english.length)
    fail('Duplicate English activity IDs')
  for (const activity of english) {
    const where = `English ${activity.id}`
    if (activity.relatedLessonId && !lessonIds.has(activity.relatedLessonId))
      fail(`${where}: unknown related lesson ${activity.relatedLessonId}`)
    if (
      activity.skill === 'grammar' ||
      activity.skill === 'vocabulary' ||
      activity.skill === 'reading'
    ) {
      for (const id of activity.quizIds)
        if (!questionIds.has(id)) fail(`${where}: unknown quiz ${id}`)
    }
    if (activity.skill === 'grammar')
      markdown(`${where} explanation`, activity.explanation)
    if (activity.skill === 'reading')
      markdown(`${where} passage`, activity.passage)
    if (activity.skill === 'vocabulary' && activity.items.length < 5)
      fail(`${where}: needs 5+ items`)
    if (activity.skill === 'speaking' || activity.skill === 'writing') {
      if (activity.checklist.length < 3)
        fail(`${where}: needs a 3+ item self-review checklist`)
      markdown(`${where} prompt`, activity.prompt)
    }
    if (activity.skill === 'writing' && activity.minWords >= activity.maxWords)
      fail(`${where}: invalid word range`)
  }

  // Critical-thinking exercises
  const rubricIds = new Set((pack.rubrics ?? []).map((r) => r.id))
  for (const rubric of pack.rubrics ?? []) {
    if (
      rubric.dimensions.some((d) => d.descriptors.some((text) => !text.trim()))
    )
      fail(`Rubric ${rubric.id}: empty descriptor`)
  }
  const exercises = pack.exercises ?? []
  if (new Set(exercises.map((e) => e.id)).size !== exercises.length)
    fail('Duplicate exercise IDs')
  for (const exercise of exercises) {
    const where = `Exercise ${exercise.id}`
    if (!rubricIds.has(exercise.rubricId))
      fail(`${where}: unknown rubric ${exercise.rubricId}`)
    if (exercise.relatedLessonId && !lessonIds.has(exercise.relatedLessonId))
      fail(`${where}: unknown related lesson ${exercise.relatedLessonId}`)
    markdown(`${where} context`, exercise.context)
    markdown(`${where} model response`, exercise.modelResponse)
  }

  // Placement test: enough items per stage, one valid answer each
  if (pack.placement) {
    const levels: CefrLevel[] = ['A2', 'B1', 'B2', 'C1']
    for (const level of levels) {
      const count = pack.placement.items.filter((i) => i.level === level).length
      if (count < 3) fail(`Placement: only ${count} ${level} items`)
    }
    const ids = pack.placement.items.map((i) => i.question.id)
    if (new Set(ids).size !== ids.length) fail('Placement: duplicate item IDs')
    for (const { question } of pack.placement.items) {
      if (!question.options.some((o) => o.id === question.correctOptionId))
        fail(`${question.id}: correct option missing`)
    }
    markdown('Placement passage', pack.placement.passage.text)
  }
  return errors
}
