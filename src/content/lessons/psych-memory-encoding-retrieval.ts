import type { Lesson, QuizQuestion } from '../types'

const id = 'psych-memory-encoding-retrieval'

export const lesson: Lesson = {
  id,
  version: 1,
  title:
    'Memory: encoding, retrieval, and why rereading feels easier than recall',
  summary:
    'How memories are formed and retrieved, why testing yourself beats rereading for long-term retention, and how to use spacing without overstating what it can do.',
  track: 'psychology',
  level: 'Introductory',
  estimatedMinutes: 30,
  tags: ['memory', 'retrieval practice', 'spacing', 'study skills'],
  objectives: [
    'Describe encoding, storage, and retrieval.',
    'Explain the testing effect and the evidence for it.',
    'Explain why rereading can feel more effective than it is.',
    'Design a short study plan that uses retrieval and spacing.',
  ],
  introduction: `Most people study by rereading: notes, slides, documentation. It feels productive because the material becomes familiar. Decades of research suggest that, for remembering things weeks later, a less comfortable strategy works better: trying to recall the material from memory.

This lesson explains why, and it is the reason Clarisca asks you to answer questions and recall key points rather than simply read again.`,
  sections: [
    {
      id: 'three-processes',
      heading: 'Encoding, storage, and retrieval',
      bodyMarkdown: `Memory researchers often describe three processes:

- **Encoding**: turning an experience into a memory representation. How you process information matters: thinking about meaning and connections tends to produce more durable memories than attending to surface features (an idea associated with Craik and Lockhart's *levels of processing* framework, 1972).
- **Storage**: keeping that information over time.
- **Retrieval**: bringing it back when needed.

In the 1880s Hermann Ebbinghaus measured his own forgetting of nonsense syllables and found that much is lost quickly at first and more slowly afterwards, a pattern known as the **forgetting curve**. Later research has shown that what you do *after* first learning, especially retrieving, strongly shapes that curve.`,
    },
    {
      id: 'testing-effect',
      heading: 'Retrieval as a way of learning',
      bodyMarkdown: `Retrieval is not just a way to check what you know; it changes memory. This is called the **testing effect** or **retrieval practice**.

In one well-known study, Roediger and Karpicke (2006) had students read short prose passages and then either reread them or take free-recall tests without feedback. On a test five minutes later, rereading looked slightly better. On tests two days and one week later, the students who had practised recall remembered more.

In another study, Karpicke and Roediger (2008) taught students foreign-language word pairs. Continuing to *test* the pairs after they had been learned produced much better recall a week later than continuing to *study* them; roughly 80% compared with about a third in the conditions without repeated testing.

A major review of learning techniques (Dunlosky et al., 2013) rated **practice testing** and **distributed practice** as high-utility techniques and rated rereading and highlighting as low-utility.`,
    },
    {
      id: 'fluency',
      heading: 'Why rereading feels easier',
      bodyMarkdown: `Rereading produces **fluency**: the text feels familiar and easy to process. People tend to read that ease as a sign of learning. But recognising material when it is in front of you is different from being able to recall it when it is not.

Recall feels harder and less successful in the moment. The psychologists Robert and Elizabeth Bjork call conditions like this **desirable difficulties**: effort during practice that slows apparent progress but improves long-term retention.

Surveys of students suggest many prefer rereading and use self-testing mainly to check knowledge rather than to learn (Karpicke, Butler, & Roediger, 2009). Knowing about the fluency illusion helps you choose strategies by results rather than by how they feel.`,
    },
    {
      id: 'spacing',
      heading: 'Spacing practice over time',
      bodyMarkdown: `**Distributed practice** (spacing) means spreading study sessions out instead of massing them together. A large meta-analysis (Cepeda et al., 2006) found that spaced practice generally produces better long-term retention than the same amount of massed practice, with the best gap depending on how long you need to remember.

Combining spacing with retrieval gives a simple routine:

1. Learn something today.
2. Close the material and recall the key points from memory. Check and correct.
3. Recall again after about a day, then after several days, then after a week or more.
4. Bring back items you got wrong sooner than items you knew well.

Clarisca's review schedule follows this logic.`,
    },
    {
      id: 'limits',
      heading: 'Limits and nuance',
      bodyMarkdown: `The testing effect is one of the most replicated findings in learning research, but its size varies with the material, the learner, and the type of test. Some useful qualifications:

- **Feedback helps.** Checking answers after recall corrects errors.
- **Retrieval should be effortful but possible.** If you cannot recall anything, briefly restudy, then try again.
- **It is a learning strategy, not a medical treatment.** These findings concern remembering learned material. They do not show that quizzes prevent dementia or raise general intelligence.`,
    },
  ],
  caseStudy: {
    title: 'Two developers learn a new API',
    context: `Two developers need to learn a new date-handling library. Dewi reads the documentation carefully three times. Raka reads it once, then closes it and writes small examples from memory, checking the docs only when stuck, and repeats this two days later.`,
    prompt: `Predict who is more likely to remember the API a week later, and explain why using this lesson. How would each developer probably *feel* about their learning during the first session?`,
  },
  criticalThinkingPrompt: {
    prompt:
      'How do you currently study for work or personal learning? Estimate how much time goes to rereading versus recalling from memory, and design one concrete change for the next week.',
    guidance: [
      'Make the change small and specific: when, what, and how you will check yourself.',
    ],
  },
  keyTakeaways: [
    'Memory involves encoding, storage, and retrieval; processing meaning aids encoding.',
    'Retrieving information strengthens later memory more than rereading it (the testing effect).',
    'Rereading feels effective because familiarity is mistaken for the ability to recall.',
    'Spacing practice over time improves long-term retention compared with cramming.',
    'These are learning strategies with well-studied benefits, not medical or IQ interventions.',
  ],
  quizIds: [
    `${id}-q1`,
    `${id}-q2`,
    `${id}-q3`,
    `${id}-q4`,
    `${id}-q5`,
    `${id}-q6`,
  ],
  references: [
    {
      id: 'roediger-karpicke-2006',
      authorOrOrganization: 'Roediger, H. L., & Karpicke, J. D.',
      title:
        'Test-enhanced learning: Taking memory tests improves long-term retention',
      publicationYear: 2006,
      publishedIn: 'Psychological Science',
      sourceType: 'academic-paper',
    },
    {
      id: 'karpicke-roediger-2008',
      authorOrOrganization: 'Karpicke, J. D., & Roediger, H. L.',
      title: 'The critical importance of retrieval for learning',
      publicationYear: 2008,
      publishedIn: 'Science',
      sourceType: 'academic-paper',
    },
    {
      id: 'dunlosky-2013',
      authorOrOrganization:
        'Dunlosky, J., Rawson, K. A., Marsh, E. J., Nathan, M. J., & Willingham, D. T.',
      title: "Improving students' learning with effective learning techniques",
      publicationYear: 2013,
      publishedIn: 'Psychological Science in the Public Interest',
      sourceType: 'academic-paper',
    },
    {
      id: 'cepeda-2006',
      authorOrOrganization:
        'Cepeda, N. J., Pashler, H., Vul, E., Wixted, J. T., & Rohrer, D.',
      title:
        'Distributed practice in verbal recall tasks: A review and quantitative synthesis',
      publicationYear: 2006,
      publishedIn: 'Psychological Bulletin',
      sourceType: 'academic-paper',
    },
    {
      id: 'craik-lockhart-1972',
      authorOrOrganization: 'Craik, F. I. M., & Lockhart, R. S.',
      title: 'Levels of processing: A framework for memory research',
      publicationYear: 1972,
      publishedIn: 'Journal of Verbal Learning and Verbal Behavior',
      sourceType: 'academic-paper',
    },
    {
      id: 'karpicke-butler-roediger-2009',
      authorOrOrganization: 'Karpicke, J. D., Butler, A. C., & Roediger, H. L.',
      title:
        'Metacognitive strategies in student learning: Do students practise retrieval when they study on their own?',
      publicationYear: 2009,
      publishedIn: 'Memory',
      sourceType: 'academic-paper',
    },
    {
      id: 'bjork-2011',
      authorOrOrganization: 'Bjork, E. L., & Bjork, R. A.',
      title:
        'Making things hard on yourself, but in a good way: Creating desirable difficulties to enhance learning',
      publicationYear: 2011,
      publishedIn: 'In Psychology and the Real World (Worth Publishers)',
      sourceType: 'book',
    },
  ],
  glossary: [
    {
      term: 'Encoding',
      definition: 'Turning an experience into a memory representation.',
      indonesianNote: 'Pengodean: proses mengubah informasi menjadi ingatan.',
    },
    {
      term: 'Retrieval',
      definition: 'Bringing stored information back to mind.',
      indonesianNote: 'Pengambilan kembali (mengingat kembali).',
    },
    {
      term: 'Testing effect',
      definition:
        'The finding that retrieving information improves later memory more than restudying it.',
      indonesianNote:
        'Efek pengujian: menguji diri sendiri membantu ingatan jangka panjang.',
    },
    {
      term: 'Spacing (distributed practice)',
      definition:
        'Spreading practice sessions over time rather than massing them.',
      indonesianNote:
        'Belajar berjarak: membagi sesi belajar ke beberapa waktu.',
    },
    {
      term: 'Fluency illusion',
      definition:
        'Mistaking the ease of processing familiar material for actual learning.',
      indonesianNote:
        'Ilusi kelancaran: merasa sudah paham karena materi terasa familiar.',
    },
  ],
}

export const questions: QuizQuestion[] = [
  {
    id: `${id}-q1`,
    lessonId: id,
    type: 'single-select',
    prompt:
      'In Roediger and Karpicke (2006), which group recalled more of the passages one week later?',
    options: [
      {
        id: 'a',
        text: 'Students who reread the passages',
        feedback: 'Rereading looked better only on the immediate test.',
      },
      {
        id: 'b',
        text: 'Students who practised recalling the passages',
        feedback: 'Correct.',
      },
      {
        id: 'c',
        text: 'Both groups recalled the same',
        feedback: 'There was a clear difference at the delayed tests.',
      },
      {
        id: 'd',
        text: 'Neither group remembered anything',
        feedback: 'Both remembered some; the testing group remembered more.',
      },
    ],
    correctOptionId: 'b',
    explanation:
      'Retrieval practice produced better delayed recall, even though rereading looked slightly better after five minutes.',
  },
  {
    id: `${id}-q2`,
    lessonId: id,
    type: 'true-false',
    statement:
      'Rereading can feel effective partly because familiarity with the text is mistaken for being able to recall it.',
    correctValue: true,
    explanation:
      'This is the fluency illusion: recognition is easier than recall.',
  },
  {
    id: `${id}-q3`,
    lessonId: id,
    type: 'multi-select',
    prompt: 'Which techniques did Dunlosky et al. (2013) rate as high utility?',
    options: [
      { id: 'a', text: 'Practice testing', feedback: 'Rated high utility.' },
      {
        id: 'b',
        text: 'Distributed practice',
        feedback: 'Rated high utility.',
      },
      { id: 'c', text: 'Highlighting', feedback: 'Rated low utility.' },
      { id: 'd', text: 'Rereading', feedback: 'Rated low utility.' },
    ],
    correctOptionIds: ['a', 'b'],
    explanation:
      'Practice testing and spacing had the broadest support across learners and materials.',
  },
  {
    id: `${id}-q4`,
    lessonId: id,
    type: 'single-select',
    prompt: 'What is encoding?',
    options: [
      {
        id: 'a',
        text: 'Turning an experience into a memory representation',
        feedback: 'Correct.',
      },
      {
        id: 'b',
        text: 'Forgetting unused information',
        feedback: 'That describes forgetting, not encoding.',
      },
      {
        id: 'c',
        text: 'Writing code for a memory app',
        feedback: 'A different meaning of "encoding".',
      },
      {
        id: 'd',
        text: 'Recalling information during a test',
        feedback: 'That is retrieval.',
      },
    ],
    correctOptionId: 'a',
    explanation: 'Encoding forms the memory; retrieval brings it back.',
  },
  {
    id: `${id}-q5`,
    lessonId: id,
    type: 'single-select',
    prompt: 'Which study plan uses both retrieval and spacing?',
    options: [
      {
        id: 'a',
        text: 'Reread the chapter five times tonight.',
        feedback: 'Massed rereading, without retrieval.',
      },
      {
        id: 'b',
        text: 'Summarise from memory today and check, then quiz yourself again in two days and next week.',
        feedback: 'Correct: recall plus increasing gaps.',
      },
      {
        id: 'c',
        text: 'Highlight the key sentences once.',
        feedback: 'Highlighting alone is low utility.',
      },
      {
        id: 'd',
        text: 'Copy the notes neatly.',
        feedback: 'Copying is mostly passive.',
      },
    ],
    correctOptionId: 'b',
    explanation:
      'Recalling with feedback, repeated over increasing intervals, combines both techniques.',
  },
  {
    id: `${id}-q6`,
    lessonId: id,
    type: 'true-false',
    statement:
      'Research on retrieval practice shows that regular quizzes prevent dementia.',
    correctValue: false,
    explanation:
      'The findings concern remembering learned material; they make no such medical claim.',
  },
]
