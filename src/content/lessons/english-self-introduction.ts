import type { Lesson, QuizQuestion } from '../types'

const id = 'english-self-introduction'

export const lesson: Lesson = {
  id,
  version: 1,
  title: 'A clear professional self-introduction',
  summary:
    'Structure a short introduction for work, choose the right tense for each part, and avoid common errors. Pair it with the English placement assessment to find your starting point.',
  track: 'english',
  level: 'A2–B1',
  estimatedMinutes: 30,
  tags: [
    'speaking',
    'writing',
    'present simple',
    'present perfect',
    'workplace',
  ],
  objectives: [
    'Organise a self-introduction into clear parts: greeting, role, background, current focus, and closing.',
    'Choose between present simple, present continuous, and present perfect for facts, current activities, and experience.',
    'Recognise and correct common errors in self-introductions.',
    'Deliver a 60–90 second introduction and review it with a checklist.',
  ],
  introduction: `You will introduce yourself many times at work: in meetings with new teams, at the start of interviews, in messages to people you have not met. A clear introduction is short, structured, and uses a few grammar patterns correctly.

This lesson is a baseline. Record or write your introduction today and keep it. In a few weeks you can compare it with a new version to see your progress. To estimate your current level across grammar, vocabulary, and reading, take the **placement assessment** in the English Lab. Its result is an estimated starting point, not an official certificate.`,
  sections: [
    {
      id: 'structure',
      heading: 'A simple structure',
      bodyMarkdown: `A good professional introduction usually has five parts. Each part is one or two sentences.

1. **Greeting and name.** "Hi everyone, I'm Sari."
2. **Role.** "I work as a front-end developer at a fintech company."
3. **Background.** "I've worked with React and Tailwind CSS for about a year and a half."
4. **Current focus.** "At the moment, I'm learning TypeScript generics and improving my testing skills."
5. **Closing or link to the situation.** "I'm looking forward to working on the dashboard project with you."

Keep it between 60 and 90 seconds when speaking, or about 80–120 words when writing.`,
    },
    {
      id: 'tenses',
      heading: 'Choosing the right tense',
      bodyMarkdown: `Three tenses do most of the work:

| Use | Tense | Example |
| --- | --- | --- |
| Facts and regular activities | Present simple | I **work** as a front-end developer. I **build** dashboards. |
| Current, temporary activities | Present continuous | I**'m learning** TypeScript this month. |
| Experience from the past up to now | Present perfect | I**'ve worked** with React for a year and a half. |

**For** and **since** with the present perfect:

- **for** + a length of time: *for two years*, *for six months*;
- **since** + a starting point: *since 2023*, *since March*.

Use the **past simple** for finished periods: "I **studied** informatics at university."`,
      examples: [
        `**Before:** "I am work in Jakarta since two years. Now I learn TypeScript."

**After:** "I've worked in Jakarta for two years. I'm currently learning TypeScript."`,
      ],
    },
    {
      id: 'common-errors',
      heading: 'Common errors to check',
      bodyMarkdown: `These errors are common for many learners, including speakers of Indonesian, where verbs do not change for tense or person and "to be" is often not needed:

- **Missing "be" before an adjective:** "I very interested in design." → "I**'m** very interested in design."
- **Adding "be" to a main verb:** "I am agree." → "I agree." / "I am work here." → "I work here."
- **Missing third-person -s:** "She manage the team." → "She manage**s** the team."
- **Plural after numbers:** "two year experience" → "two year**s** of experience".
- **"Since" with a length of time:** "since two years" → "**for** two years".
- **Countable "experience":** "I have many experiences in React." → "I have a lot of experience with React." (*Experiences* means separate events you lived through.)`,
    },
    {
      id: 'register',
      heading: 'Formal and informal register',
      bodyMarkdown: `**Register** is how formal your language is. Match it to the situation:

- **Team stand-up or chat:** "Hi, I'm Sari, I'm on the front-end team."
- **Interview or formal email:** "Good morning. My name is Sari Wulandari, and I am a front-end developer with one and a half years of experience."

Contractions (*I'm*, *I've*) are normal in speech and informal writing. In formal writing, full forms (*I am*, *I have*) are often preferred.`,
    },
    {
      id: 'practice',
      heading: 'Speaking and writing practice',
      bodyMarkdown: `**Speaking (about 5 minutes):**

1. Plan for one minute using the five-part structure. Write keywords only, not full sentences.
2. Speak for 60–90 seconds. Use a timer.
3. If you can, record yourself and listen back once.

**Writing (about 10 minutes):** write an 80–120 word introduction for a message to a new team.

**Self-review checklist:**

- Does it follow the five parts?
- Present simple for facts, present continuous for current activities, present perfect for experience?
- *For* with lengths of time, *since* with starting points?
- Any missing "be" or extra "be"?
- Plurals after numbers?
- Is the register right for the audience?`,
    },
  ],
  caseStudy: {
    title: "Improving Budi's introduction",
    context: `Budi writes to his new team: "Hello all. I am Budi, I am work as backend developer since three years. I have many experiences in Node.js. Now I learn about React because the company need it. I very happy join this team."`,
    prompt: `Find at least five errors and rewrite the introduction so it is correct, clear, and friendly. Keep the same information.`,
  },
  criticalThinkingPrompt: {
    prompt:
      'Write your own 80–120 word professional introduction for a message to a new team. Then review it with the checklist and note which items you corrected.',
    guidance: [
      'Keep the first version. You will compare it with a later version.',
    ],
  },
  keyTakeaways: [
    'Use five parts: greeting and name, role, background, current focus, closing.',
    'Present simple for facts, present continuous for current activities, present perfect for experience up to now.',
    'Use "for" with lengths of time and "since" with starting points.',
    'Check for missing or extra "be", third-person -s, and plurals after numbers.',
    'Match register to the situation: contractions in speech, fuller forms in formal writing.',
  ],
  quizIds: [`${id}-q1`, `${id}-q2`, `${id}-q3`, `${id}-q4`, `${id}-q5`],
  references: [
    {
      id: 'coe-2020',
      authorOrOrganization: 'Council of Europe',
      title:
        'Common European Framework of Reference for Languages: Learning, teaching, assessment. Companion volume',
      publicationYear: 2020,
      publishedIn: 'Council of Europe Publishing',
      sourceType: 'official-docs',
    },
    {
      id: 'swan-2016',
      authorOrOrganization: 'Swan, M.',
      title: 'Practical English Usage (4th ed.)',
      publicationYear: 2016,
      publishedIn: 'Oxford University Press',
      sourceType: 'book',
    },
    {
      id: 'murphy-2019',
      authorOrOrganization: 'Murphy, R.',
      title: 'English Grammar in Use (5th ed.)',
      publicationYear: 2019,
      publishedIn: 'Cambridge University Press',
      sourceType: 'book',
    },
  ],
  glossary: [
    {
      term: 'Background',
      definition: 'Your previous education and experience.',
      indonesianNote: 'Latar belakang (pendidikan atau pengalaman).',
    },
    {
      term: 'Currently / at the moment',
      definition:
        'Now, during this period; usually with the present continuous.',
      indonesianNote:
        'Saat ini / sekarang. Biasanya dipakai dengan present continuous: "I\'m currently learning…".',
    },
    {
      term: 'Experience (uncountable)',
      definition:
        'Knowledge or skill gained over time. Usually no plural in this meaning.',
      indonesianNote:
        'Pengalaman kerja: "a lot of experience", bukan "many experiences".',
    },
    {
      term: 'Be responsible for',
      definition: 'To have the duty of managing or doing something.',
      indonesianNote:
        'Bertanggung jawab atas. Contoh: "I\'m responsible for the design system."',
    },
    {
      term: 'Register',
      definition: 'How formal or informal language is.',
      indonesianNote: 'Ragam bahasa (formal atau informal).',
    },
  ],
}

export const questions: QuizQuestion[] = [
  {
    id: `${id}-q1`,
    lessonId: id,
    type: 'single-select',
    prompt: 'Choose the correct sentence: "I ___ as a front-end developer."',
    options: [
      {
        id: 'a',
        text: 'am work',
        feedback: 'Do not add "am" before a main verb in the present simple.',
      },
      {
        id: 'b',
        text: 'work',
        feedback: 'Correct: present simple for a fact about your job.',
      },
      {
        id: 'c',
        text: 'working',
        feedback: 'Needs "am" and suggests a temporary activity.',
      },
      { id: 'd', text: 'works', feedback: '"-s" is only for he/she/it.' },
    ],
    correctOptionId: 'b',
    explanation: 'Use the present simple for permanent facts such as your job.',
  },
  {
    id: `${id}-q2`,
    lessonId: id,
    type: 'single-select',
    prompt:
      'Choose the best option: "I ___ React for about a year and a half."',
    options: [
      {
        id: 'a',
        text: 'use',
        feedback: 'Present simple does not express duration up to now.',
      },
      {
        id: 'b',
        text: 'am using',
        feedback: 'Does not work with "for a year and a half" here.',
      },
      {
        id: 'c',
        text: 'have used',
        feedback: 'Correct: experience from the past up to now.',
      },
      {
        id: 'd',
        text: 'used',
        feedback: 'Past simple suggests you no longer use it.',
      },
    ],
    correctOptionId: 'c',
    explanation:
      'The present perfect with "for" describes experience that continues up to now.',
  },
  {
    id: `${id}-q3`,
    lessonId: id,
    type: 'true-false',
    statement: '"I am agree with you." is correct English.',
    correctValue: false,
    explanation:
      '"Agree" is a verb, so the correct sentence is "I agree with you."',
  },
  {
    id: `${id}-q4`,
    lessonId: id,
    type: 'multi-select',
    prompt: 'Select every correct sentence.',
    options: [
      {
        id: 'a',
        text: "I'm currently learning TypeScript.",
        feedback: 'Correct: present continuous for a current activity.',
      },
      {
        id: 'b',
        text: 'I have two years of experience.',
        feedback: 'Correct.',
      },
      {
        id: 'c',
        text: 'I very interested in design.',
        feedback: 'Missing "am": "I\'m very interested".',
      },
      {
        id: 'd',
        text: 'I have worked here since two years.',
        feedback: 'Use "for two years".',
      },
    ],
    correctOptionIds: ['a', 'b'],
    explanation: 'Check for missing "be" and the for/since distinction.',
  },
  {
    id: `${id}-q5`,
    lessonId: id,
    type: 'single-select',
    prompt:
      'Which tense is usually best for a current, temporary activity, such as a course you are taking this month?',
    options: [
      {
        id: 'a',
        text: 'Present simple',
        feedback: 'Better for permanent facts and routines.',
      },
      { id: 'b', text: 'Present continuous', feedback: 'Correct.' },
      { id: 'c', text: 'Past simple', feedback: 'For finished actions.' },
      {
        id: 'd',
        text: 'Present perfect',
        feedback: 'For experience or duration up to now.',
      },
    ],
    correctOptionId: 'b',
    explanation:
      '"I\'m taking a course this month" describes a temporary, current activity.',
  },
]
