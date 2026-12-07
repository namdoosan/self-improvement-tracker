import type { CurriculumDay, CurriculumPhase, CurriculumTheme } from '../types'

// Topics verbatim from PRD §6.4. Day N's theme follows the weekly rotation
// (Monday–Sunday order) counted from Day 1, whatever weekday the user starts on.
const TOPICS: string[] = [
  'Facts, interpretations, assumptions, and inferences',
  "A beginner's map of the brain, neurons, and learning (without oversimplified claims)",
  'Mesopotamia and the development of early cities and writing',
  "Prisoner's Dilemma: incentives, choices, and outcomes",
  'English placement assessment and a baseline self-introduction',
  'The scientific method: questions, hypotheses, evidence, and revision',
  'Retrieval practice for Days 1–6 and a short reflection',
  'Building an argument: claim, reasons, evidence, and conclusion',
  'Memory: encoding, retrieval, and why rereading can feel easier than recall',
  'Ancient Egypt: geography, administration, writing, and social organisation',
  'Payoff matrices and how to read strategic outcomes',
  'Sentence structure, subject–verb agreement, and common sentence errors',
  'How the web works: browser, server, DNS, and HTTP at a high level',
  'Retrieval practice for Days 8–13 and a short reflection',
  'Deductive reasoning: validity, soundness, and counterexamples',
  'Attention and cognitive load: limits, context, and practical study implications',
  'Ancient Greek city-states and the development of philosophical inquiry',
  'Dominant strategies and when a strategy is dominant',
  'Present simple versus present continuous in real contexts',
  'How to distinguish an observation, a hypothesis, and an experiment',
  'Retrieval practice for Days 15–20 and a short reflection',
  'Inductive reasoning: patterns, generalisations, and uncertainty',
  'Sleep and memory: what research supports and what it does not establish',
  'Roman Republic to Empire: institutions, expansion, and historical interpretation',
  'Nash equilibrium: the concept and simple worked examples',
  'Past simple and present perfect: form, meaning, and context',
  'HTTP requests, responses, methods, status codes, and headers',
  'Retrieval practice for Days 22–27 and a short reflection',
  'Common reasoning errors: straw man, false dilemma, and ad hominem',
  'Confirmation bias and availability bias: examples and limitations',
  'The Silk Roads: trade, ideas, technology, and cultural exchange',
  'Coordination games and how shared expectations matter',
  'Future forms and modal verbs for plans, possibility, and obligation',
  'Web privacy and security basics: passwords, sessions, and HTTPS',
  'Foundation phase review: retrieve key concepts and identify gaps',
  'Correlation versus causation and how confounding variables mislead',
  'Stress and cognition: distinguish short-term responses from broad claims',
  'The Islamic Golden Age: scholarship, translation, and knowledge networks',
  'Zero-sum and positive-sum interactions: when the distinction is useful',
  'Articles and prepositions in common academic and workplace contexts',
  'REST-style APIs, resources, requests, and response design',
  'Retrieval practice for Days 36–41 and a short reflection',
  'Base rates and why context changes how evidence should be interpreted',
  'Habit formation: cues, routines, rewards, and limits of simple models',
  'The Maurya Empire and Ashoka: governance and the interpretation of sources',
  'Bargaining, negotiation, and reservation points',
  'Relative clauses and combining ideas clearly',
  'Web accessibility: semantic HTML, keyboard access, and inclusive design',
  'Retrieval practice for Days 43–48 and a short reflection',
  'Bayesian thinking: updating confidence when new evidence appears',
  'Neuroplasticity: what changes with learning and what the term does not mean',
  'The Mali Empire and trans-Saharan trade networks',
  'Repeated games, trust, cooperation, and the possibility of retaliation',
  'Conditionals for possibilities, hypotheses, and consequences',
  'Front-end performance: loading, rendering, and user-perceived speed',
  'Retrieval practice for Days 50–55 and a short reflection',
  'Steelmanning: representing an opposing argument fairly before responding',
  'Evolutionary psychology: hypotheses, evidence, and common overclaims',
  'Medieval cities and trade networks across regions',
  'Signalling and information asymmetry in everyday decisions',
  'Hedging and qualifying claims without making writing vague',
  'Testing front-end applications: unit, integration, and end-to-end perspectives',
  'Expansion phase review: compare concepts and explain them in your own words',
  'Evaluating sources: expertise, evidence, methods, incentives, and corroboration',
  'Emotion and decision-making: interaction without simplistic brain stories',
  'Renaissance, printing, and the circulation of knowledge',
  'Auction basics: bids, value, incentives, and common formats',
  'Reported speech and accurate paraphrasing',
  'Front-end architecture: boundaries, modules, and dependency direction',
  'Retrieval practice for Days 64–69 and a short reflection',
  'Systems thinking: feedback loops, unintended effects, and boundaries',
  'Reward learning and prediction error: an introductory, evidence-aware overview',
  'The Industrial Revolution: energy, production, urbanisation, and social change',
  'Common knowledge and coordination in group decisions',
  'Structuring a persuasive presentation with a clear line of reasoning',
  'Browser storage, IndexedDB, and practical client-side data considerations',
  'Retrieval practice for Days 71–76 and a short reflection',
  'Decision matrices, opportunity cost, and making assumptions explicit',
  'Cognitive offloading: notes, reminders, and tools as supports for memory',
  'A comparative case study of industrialisation and global exchange',
  'Cooperation, collective action, and incentive design',
  'Academic discussion: introducing a claim, evidence, and counterargument',
  'AI literacy: model capabilities, failure modes, verification, and responsible use',
  'Application phase review: retrieve, compare, and apply concepts from Days 78–83',
  'Analyse an unfamiliar claim using a structured evidence-and-assumption framework',
  'Reconstruct and compare key ideas about memory, attention, and learning',
  'Compare two civilisations using geography, institutions, trade, and available evidence',
  'Apply strategic reasoning to a realistic workplace or everyday scenario',
  'Deliver a short structured argument and review clarity, fluency, and evidence',
  'Complete a cross-track knowledge assessment and create a personal 90-day learning review',
]

const ROTATION: CurriculumTheme[] = [
  'critical-thinking',
  'neuroscience-psychology',
  'history',
  'economics',
  'english',
  'science-tech',
  'weekly-review',
]

/** Authored activities. Every other day gets a stable `planned-day-NN` ID until it is written. */
const AUTHORED: Record<number, string> = {
  1: 'ct-facts-assumptions-inferences',
  2: 'neuro-brain-neurons-learning',
  3: 'history-mesopotamia-cities-writing',
  4: 'econ-prisoners-dilemma',
  5: 'english-self-introduction',
  6: 'science-scientific-method',
  7: 'review-week-01',
  9: 'psych-memory-encoding-retrieval',
}

export const AUTHORED_ACTIVITY_IDS: readonly string[] = Object.values(AUTHORED)

const pad = (n: number) => String(n).padStart(2, '0')

function phaseOf(day: number): CurriculumPhase {
  if (day <= 30) return 'foundation'
  if (day <= 60) return 'expansion'
  return 'application'
}

function themeOf(day: number): CurriculumTheme {
  return day === 90 ? 'capstone' : ROTATION[(day - 1) % 7]
}

export const curriculumDays: CurriculumDay[] = TOPICS.map((topic, index) => {
  const day = index + 1
  const theme = themeOf(day)
  const kind =
    theme === 'weekly-review'
      ? 'review'
      : theme === 'capstone'
        ? 'capstone'
        : 'lesson'
  const reviewDays =
    kind === 'review'
      ? [1, 2, 3, 4, 5, 6].map((n) => day - 7 + n)
      : [day - 1, day - 7].filter(
          (d) => d >= 1 && themeOf(d) !== 'weekly-review',
        )
  return {
    day,
    phase: phaseOf(day),
    theme,
    topic,
    activityId:
      AUTHORED[day] ??
      (kind === 'review'
        ? `review-week-${pad(day / 7)}`
        : `planned-day-${pad(day)}`),
    kind,
    reviewDays,
  }
})

export const CURRICULUM_LENGTH = curriculumDays.length

export const themeLabels: Record<CurriculumTheme, string> = {
  'critical-thinking': 'Critical Thinking & Logic',
  'neuroscience-psychology': 'Neuroscience & Psychology',
  history: 'History & Civilization',
  economics: 'Game Theory & Economics',
  english: 'English Communication',
  'science-tech': 'Science & Technology',
  'weekly-review': 'Weekly Review & Reflection',
  capstone: 'Capstone & Reflection',
}

export const phaseLabels: Record<
  CurriculumPhase,
  { title: string; days: string; description: string }
> = {
  foundation: {
    title: 'Foundation',
    days: 'Days 1–30',
    description:
      'Establish the routine, practise fundamental reasoning, and learn introductory concepts.',
  },
  expansion: {
    title: 'Expansion',
    days: 'Days 31–60',
    description:
      'Explore more complex concepts, compare viewpoints, and build longer explanations.',
  },
  application: {
    title: 'Application',
    days: 'Days 61–90',
    description:
      'Apply concepts to new cases, write structured arguments, and review cumulatively.',
  },
}

export function findCurriculumDay(
  activityId: string,
): CurriculumDay | undefined {
  return curriculumDays.find((d) => d.activityId === activityId)
}
