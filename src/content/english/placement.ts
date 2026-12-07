import type { CefrLevel, PlacementItem, PlacementTest } from '../types'

type Item = {
  id: string
  level: CefrLevel
  skill: PlacementItem['skill']
  prompt: string
  options: string[]
  correct: number
  explanation: string
}

const PASSAGE = `Last spring, a software team of twelve people tried an experiment: no internal meetings on Wednesdays. The idea came from developers who said their days were broken into small pieces by calls and stand-ups, leaving little time for focused work.

After eight weeks, the team compared its records with the eight weeks before the pilot. The number of completed tasks rose slightly, and most developers said in a survey that Wednesdays felt calmer. However, two designers reported that decisions were sometimes delayed until Thursday, which slowed their work.

The team lead was cautious about the results. "It looks promising," she wrote, "but eight weeks is a short period, and spring is usually a quieter season for us. We should not assume the meeting-free day caused all of the improvement." The team decided to continue the pilot for another quarter and to set up a short written channel for urgent decisions on Wednesdays.`

// Each item has one defensible answer; options that are acceptable in some varieties of English are avoided.
const raw: Item[] = [
  {
    id: 'g1',
    level: 'A2',
    skill: 'grammar',
    prompt: 'She ___ to work by bus every day.',
    options: ['goes', 'go', 'is go', 'going'],
    correct: 0,
    explanation: 'Present simple, third person: "goes".',
  },
  {
    id: 'g2',
    level: 'A2',
    skill: 'grammar',
    prompt: 'There ___ two meetings yesterday.',
    options: ['were', 'was', 'are', 'is'],
    correct: 0,
    explanation: 'Past tense, plural: "there were".',
  },
  {
    id: 'g3',
    level: 'A2',
    skill: 'grammar',
    prompt: 'How ___ apples do you need?',
    options: ['many', 'much', 'lot', 'few of'],
    correct: 0,
    explanation: '"Many" with countable nouns.',
  },
  {
    id: 'v1',
    level: 'A2',
    skill: 'vocabulary',
    prompt: "I'm ___. I need something to eat.",
    options: ['hungry', 'thirsty', 'sleepy', 'angry'],
    correct: 0,
    explanation: '"Hungry" means wanting food.',
  },
  {
    id: 'p1',
    level: 'A2',
    skill: 'use',
    prompt:
      'A colleague asks: "Could you send me the file?" Choose the best reply.',
    options: [
      "Sure, I'll send it now.",
      'Yes, I could.',
      'No problem, you send it.',
      'I am sending yesterday.',
    ],
    correct: 0,
    explanation: 'A polite request expects agreement and an action.',
  },

  {
    id: 'g4',
    level: 'B1',
    skill: 'grammar',
    prompt: 'I ___ here since 2023.',
    options: ['have worked', 'work', 'am working', 'worked'],
    correct: 0,
    explanation:
      'Present perfect with "since" for a situation continuing to now.',
  },
  {
    id: 'g5',
    level: 'B1',
    skill: 'grammar',
    prompt: 'If it rains tomorrow, we ___ the event indoors.',
    options: ['will move', 'would move', 'moved', 'would have moved'],
    correct: 0,
    explanation: 'First conditional: if + present, will + verb.',
  },
  {
    id: 'g6',
    level: 'B1',
    skill: 'grammar',
    prompt: 'The report ___ by the team last week.',
    options: ['was written', 'wrote', 'has written', 'is written'],
    correct: 0,
    explanation: 'Past passive: was + past participle.',
  },
  {
    id: 'v2',
    level: 'B1',
    skill: 'vocabulary',
    prompt: 'Which word means "to make something better"?',
    options: ['improve', 'reduce', 'ignore', 'remove'],
    correct: 0,
    explanation: '"Improve" means make better.',
  },
  {
    id: 'v3',
    level: 'B1',
    skill: 'vocabulary',
    prompt: 'The meeting was ___, so it will not take place at all.',
    options: ['cancelled', 'attended', 'scheduled', 'organised'],
    correct: 0,
    explanation: '"Cancelled" means it will not happen.',
  },

  {
    id: 'g7',
    level: 'B2',
    skill: 'grammar',
    prompt: 'If I ___ about the outage earlier, I would have warned the users.',
    options: ['had known', 'knew', 'have known', 'would know'],
    correct: 0,
    explanation:
      'Third conditional: if + past perfect, would have + past participle.',
  },
  {
    id: 'g8',
    level: 'B2',
    skill: 'grammar',
    prompt: 'She suggested ___ the release until Monday.',
    options: ['postponing', 'to postpone', 'postpone', 'postponed'],
    correct: 0,
    explanation:
      '"Suggest" is followed by the -ing form (or a that-clause), not "to" + verb.',
  },
  {
    id: 'v4',
    level: 'B2',
    skill: 'vocabulary',
    prompt: 'The new policy had a significant ___ on productivity.',
    options: ['impact', 'affect', 'effort', 'result'],
    correct: 0,
    explanation:
      '"Have an impact on" is the natural collocation; "affect" is a verb.',
  },
  {
    id: 'v5',
    level: 'B2',
    skill: 'vocabulary',
    prompt: 'We need to ___ the risks before we decide.',
    options: ['assess', 'access', 'assist', 'attend'],
    correct: 0,
    explanation:
      '"Assess" means evaluate; the others are commonly confused words.',
  },
  {
    id: 'p2',
    level: 'B2',
    skill: 'use',
    prompt:
      'Which is the most appropriate opening for a first email to an external client you have not met?',
    options: ['Dear Ms Rahman,', 'Hey Rahman!', 'Yo, Ms Rahman', 'Rahman,'],
    correct: 0,
    explanation:
      'A formal greeting with title and surname suits a first contact.',
  },

  {
    id: 'g9',
    level: 'C1',
    skill: 'grammar',
    prompt: 'Not only ___ the deadline, but they also exceeded the scope.',
    options: ['did they meet', 'they met', 'they did meet', 'met they'],
    correct: 0,
    explanation:
      'After a negative adverbial at the start, use inversion: "did they meet".',
  },
  {
    id: 'g10',
    level: 'C1',
    skill: 'grammar',
    prompt: 'Had we tested the migration, we ___ the data loss.',
    options: [
      'could have prevented',
      'could prevent',
      'can prevent',
      'prevented',
    ],
    correct: 0,
    explanation:
      'Inverted third conditional with "could have" + past participle.',
  },
  {
    id: 'v6',
    level: 'C1',
    skill: 'vocabulary',
    prompt: 'Her argument was ___: it addressed every objection carefully.',
    options: ['compelling', 'compulsive', 'complacent', 'compliant'],
    correct: 0,
    explanation: '"Compelling" means convincing.',
  },

  {
    id: 'r1',
    level: 'B1',
    skill: 'reading',
    prompt: 'What was the main purpose of the pilot?',
    options: [
      'To give people more time for focused work',
      'To reduce the number of designers',
      'To replace the team lead',
      'To meet customers on Wednesdays',
    ],
    correct: 0,
    explanation: 'Developers wanted fewer interruptions and more focused time.',
  },
  {
    id: 'r2',
    level: 'B1',
    skill: 'reading',
    prompt: 'Who reported a problem with the pilot?',
    options: [
      'Two designers',
      'Most developers',
      'The team lead',
      'The customers',
    ],
    correct: 0,
    explanation: 'Two designers said decisions were delayed.',
  },
  {
    id: 'r3',
    level: 'B2',
    skill: 'reading',
    prompt: 'Why did the team set up a written channel?',
    options: [
      'So urgent decisions would not wait until Thursday',
      'To replace all meetings on every day',
      'Because the survey was negative',
      'To measure completed tasks',
    ],
    correct: 0,
    explanation: 'It addresses the designers’ problem of delayed decisions.',
  },
  {
    id: 'r4',
    level: 'C1',
    skill: 'reading',
    prompt: "Which best describes the team lead's view of the results?",
    options: [
      'Cautiously positive: other factors may explain part of the improvement',
      'Certain that the meeting-free day caused the improvement',
      'Negative: the pilot should stop',
      'Uninterested in the data',
    ],
    correct: 0,
    explanation:
      'She calls it promising but warns about the short period and the season.',
  },
]

// Spread correct answers across positions with a fixed pattern so they are not always first.
const ROTATION = [0, 2, 1, 3, 1, 0, 3, 2]

export const placementTest: PlacementTest = {
  id: 'english-placement-v1',
  version: 1,
  passage: { title: 'A meeting-free day', text: PASSAGE },
  items: raw.map((item, index) => {
    const target = ROTATION[index % ROTATION.length]
    const options = item.options.map((text, i) => ({
      id: String.fromCharCode(97 + i),
      text,
      feedback: '',
    }))
    const [answer] = options.splice(item.correct, 1)
    options.splice(target, 0, answer)
    const relabelled = options.map((o, i) => ({
      ...o,
      id: String.fromCharCode(97 + i),
    }))
    return {
      level: item.level,
      skill: item.skill,
      question: {
        id: `placement-${item.id}`,
        lessonId: 'english-placement',
        type: 'single-select',
        prompt: item.prompt,
        options: relabelled,
        correctOptionId: String.fromCharCode(97 + target),
        explanation: item.explanation,
      },
    }
  }),
}
