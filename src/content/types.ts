/*
 * Bundled, versioned learning content. Content is static data shipped with the
 * app and never stored in IndexedDB; user progress refers to it by stable ID.
 */

export type LearningTrack =
  | 'tech'
  | 'critical-thinking'
  | 'neuroscience'
  | 'psychology'
  | 'history'
  | 'economics'
  | 'science-tech'
  | 'english'

export interface ContentReference {
  id: string
  authorOrOrganization: string
  title: string
  publicationYear?: number
  /** Journal, publisher, or site, when useful for finding the source. */
  publishedIn?: string
  sourceType:
    | 'academic-paper'
    | 'book'
    | 'official-docs'
    | 'primary-source'
    | 'reference'
    | 'other'
  url?: string
  doi?: string
}

/** Markdown subset: paragraphs, **bold**, *italic*, `code`, lists, fenced code, tables. */
export interface LessonSection {
  id: string
  heading: string
  bodyMarkdown: string
  /** Worked examples shown as callouts (markdown). */
  examples?: string[]
}

export interface GlossaryTerm {
  term: string
  definition: string
  indonesianNote?: string
}

export interface Lesson {
  id: string
  version: number
  title: string
  summary: string
  track: LearningTrack
  /** "Introductory", "Intermediate", or a CEFR stage for English. */
  level: string
  estimatedMinutes: number
  tags: string[]
  objectives: string[]
  prerequisites?: string[]
  introduction: string
  sections: LessonSection[]
  caseStudy?: { title: string; context: string; prompt: string }
  /** Practical task with an expected outcome (Tech Academy lessons). */
  practicalTask?: { task: string; expectedOutcome: string }
  criticalThinkingPrompt?: { prompt: string; guidance?: string[] }
  keyTakeaways: string[]
  quizIds: string[]
  references: ContentReference[]
  glossary?: GlossaryTerm[]
}

interface QuestionBase {
  id: string
  lessonId: string
  explanation: string
  hint?: string
}

export interface QuizOption {
  id: string
  text: string
  feedback: string
}

export type QuizQuestion =
  | (QuestionBase & {
      type: 'single-select'
      prompt: string
      options: QuizOption[]
      correctOptionId: string
    })
  | (QuestionBase & {
      type: 'multi-select'
      prompt: string
      options: QuizOption[]
      correctOptionIds: string[]
    })
  | (QuestionBase & {
      type: 'true-false'
      statement: string
      correctValue: boolean
    })

/** A guided retrieval session over earlier lessons (e.g. the Sunday weekly review). */
export interface ReviewActivity {
  id: string
  version: number
  title: string
  summary: string
  estimatedMinutes: number
  /** Curriculum days whose lessons are recalled. */
  coversDays: number[]
  instructions: string[]
  reflectionPrompts: string[]
}

export type CurriculumPhase = 'foundation' | 'expansion' | 'application'

export type CurriculumTheme =
  | 'critical-thinking'
  | 'neuroscience-psychology'
  | 'history'
  | 'economics'
  | 'english'
  | 'science-tech'
  | 'weekly-review'
  | 'capstone'

export interface CurriculumDay {
  day: number
  phase: CurriculumPhase
  theme: CurriculumTheme
  topic: string
  /** Stable ID of the lesson or review activity for this day (authored or planned). */
  activityId: string
  kind: 'lesson' | 'review' | 'capstone'
  /** Earlier days suggested for a short retrieval warm-up. */
  reviewDays: number[]
}

export interface TechRoadmapWeek {
  week: number
  focus: string
  practicalOutput: string
  lessonIds: string[]
}

// ── Critical Thinking Lab ────────────────────────────────────────────────────

export interface RubricDimension {
  id: string
  label: string
  question: string
  /** Descriptors for scores 1–4. */
  descriptors: [string, string, string, string]
}

export interface Rubric {
  id: string
  title: string
  dimensions: RubricDimension[]
}

/** An open-ended reasoning exercise, reviewed by the learner against a rubric. */
export interface ReasoningExercise {
  id: string
  version: number
  title: string
  skill: string
  summary: string
  estimatedMinutes: number
  /** Markdown. Scenarios are fictional unless references say otherwise. */
  context: string
  prompt: string
  guidance: string[]
  /** Editorially written example answer, shown only after the learner submits. */
  modelResponse: string
  rubricId: string
  relatedLessonId?: string
}

// ── English Lab ──────────────────────────────────────────────────────────────

export type CefrLevel = 'A2' | 'B1' | 'B2' | 'C1'
export type EnglishSkill =
  'grammar' | 'vocabulary' | 'reading' | 'speaking' | 'writing'

export interface VocabularyItem {
  term: string
  definition: string
  example: string
  indonesianNote?: string
}

interface EnglishActivityBase {
  id: string
  version: number
  title: string
  level: CefrLevel
  summary: string
  estimatedMinutes: number
  relatedLessonId?: string
}

export type EnglishActivity =
  | (EnglishActivityBase & {
      skill: 'grammar'
      explanation: string
      quizIds: string[]
    })
  | (EnglishActivityBase & {
      skill: 'vocabulary'
      items: VocabularyItem[]
      quizIds: string[]
    })
  | (EnglishActivityBase & {
      skill: 'reading'
      passageTitle: string
      passage: string
      glossary?: GlossaryTerm[]
      quizIds: string[]
    })
  | (EnglishActivityBase & {
      skill: 'speaking'
      prompt: string
      planningSeconds: number
      speakingSeconds: number
      tips: string[]
      checklist: string[]
    })
  | (EnglishActivityBase & {
      skill: 'writing'
      prompt: string
      minWords: number
      maxWords: number
      tips: string[]
      checklist: string[]
    })

export interface PlacementItem {
  level: CefrLevel
  skill: 'grammar' | 'vocabulary' | 'reading' | 'use'
  question: Extract<QuizQuestion, { type: 'single-select' }>
}

export interface PlacementTest {
  id: string
  version: number
  passage: { title: string; text: string }
  items: PlacementItem[]
}
