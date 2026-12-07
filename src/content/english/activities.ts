import type { EnglishActivity, QuizQuestion } from '../types'

export const englishActivities: EnglishActivity[] = [
  {
    id: 'en-grammar-b1-present-perfect-past',
    version: 1,
    skill: 'grammar',
    level: 'B1',
    title: 'Present perfect or past simple?',
    summary:
      'Choose between "I have done" and "I did" when talking about work and experience.',
    estimatedMinutes: 15,
    relatedLessonId: 'english-self-introduction',
    explanation: `**Past simple** (*I worked, I fixed*) is for finished actions at a finished time. The time is stated or clear.

- I **fixed** the bug yesterday.
- We **released** version 2 in March.

**Present perfect** (*I have worked, I have fixed*) connects the past to now. Use it for:

- experience, without a specific time: I**'ve used** Vue before.
- situations that continue to now, with *for* or *since*: I**'ve worked** here for two years.
- recent results that matter now: I**'ve fixed** the bug, so you can test it.

**Signal words**

| Past simple | Present perfect |
| --- | --- |
| yesterday, last week, in 2023, two days ago | ever, never, already, yet, so far, for, since |

**Common error:** using the present perfect with a finished time. ✗ *I have fixed it yesterday.* ✓ *I fixed it yesterday.*`,
    quizIds: [
      'en-grammar-b1-q1',
      'en-grammar-b1-q2',
      'en-grammar-b1-q3',
      'en-grammar-b1-q4',
    ],
  },
  {
    id: 'en-vocab-b1-meetings',
    version: 1,
    skill: 'vocabulary',
    level: 'B1',
    title: 'Words for meetings and follow-up',
    summary:
      'Eight useful words for planning, running, and following up on meetings at work.',
    estimatedMinutes: 15,
    items: [
      {
        term: 'agenda',
        definition: 'A list of topics to discuss in a meeting.',
        example: 'Could you share the agenda before the call?',
        indonesianNote: 'Agenda / daftar topik rapat.',
      },
      {
        term: 'action item',
        definition: 'A task someone agrees to do after a meeting.',
        example: 'My action item is to update the design file.',
        indonesianNote: 'Tugas tindak lanjut dari rapat.',
      },
      {
        term: 'follow up (on)',
        definition: 'To check on or continue something later.',
        example: "I'll follow up on the budget question tomorrow.",
        indonesianNote: 'Menindaklanjuti.',
      },
      {
        term: 'postpone',
        definition: 'To move an event to a later time.',
        example: 'We postponed the demo until Friday.',
        indonesianNote:
          'Menunda (ke waktu lain), berbeda dari "cancel" (membatalkan).',
      },
      {
        term: 'deadline',
        definition: 'The latest time by which something must be finished.',
        example: 'The deadline for feedback is Thursday at noon.',
        indonesianNote: 'Tenggat waktu.',
      },
      {
        term: 'stakeholder',
        definition: 'A person or group affected by or interested in a project.',
        example: 'We need input from all stakeholders before we decide.',
        indonesianNote: 'Pemangku kepentingan.',
      },
      {
        term: 'consensus',
        definition: 'General agreement within a group.',
        example: 'We reached a consensus on the new naming rules.',
        indonesianNote: 'Kesepakatan bersama (mufakat).',
      },
      {
        term: 'wrap up',
        definition: 'To finish a meeting or task.',
        example: "Let's wrap up and share the notes.",
        indonesianNote: 'Menutup / menyelesaikan (informal).',
      },
    ],
    quizIds: ['en-vocab-b1-q1', 'en-vocab-b1-q2', 'en-vocab-b1-q3'],
  },
  {
    id: 'en-reading-b1-async-teams',
    version: 1,
    skill: 'reading',
    level: 'B1',
    title: 'Working across time zones',
    summary:
      'Read a short article about asynchronous communication and answer comprehension questions.',
    estimatedMinutes: 15,
    passageTitle: 'Working across time zones',
    passage: `*Fictional article written for practice.*

Many teams now work across several time zones. A developer in Jakarta may start work when a designer in Berlin is still asleep. To make this easier, some teams use **asynchronous** communication: instead of meeting live, people write updates that others can read later.

Asynchronous work has clear advantages. People can choose when to focus, and written updates create a record that new team members can read. However, it also has costs. Small questions can take a whole day to answer, and written messages can be misunderstood because tone is harder to see.

Teams that do this well usually follow a few habits. They write messages that can be understood without extra context, they state clearly what decision or answer they need and by when, and they keep a short overlap of one or two hours when people can talk live if something is urgent. They also accept that not every problem can wait: a production outage still needs a call.`,
    glossary: [
      {
        term: 'asynchronous',
        definition: 'Not happening at the same time.',
        indonesianNote: 'Asinkron: tidak harus bersamaan waktunya.',
      },
      {
        term: 'overlap',
        definition: 'A period when two things happen at the same time.',
        indonesianNote: 'Waktu yang beririsan / tumpang tindih.',
      },
      {
        term: 'outage',
        definition: 'A period when a service is not working.',
        indonesianNote: 'Gangguan layanan (layanan mati).',
      },
    ],
    quizIds: [
      'en-reading-b1-q1',
      'en-reading-b1-q2',
      'en-reading-b1-q3',
      'en-reading-b1-q4',
    ],
  },
  {
    id: 'en-speaking-b1-explain-bug',
    version: 1,
    skill: 'speaking',
    level: 'B1',
    title: 'Explain a bug you fixed',
    summary:
      'Plan for one minute, then speak for 90 seconds about a problem you solved.',
    estimatedMinutes: 10,
    prompt:
      'Describe a bug or problem you fixed recently. Explain what was wrong, how you found the cause, what you changed, and what you learned.',
    planningSeconds: 60,
    speakingSeconds: 90,
    tips: [
      'Use the past simple for the story: "I noticed…", "I checked…", "I changed…".',
      'Link your ideas: first, then, because, however, in the end.',
      'Finish with one lesson: "Next time, I will…".',
    ],
    checklist: [
      'I spoke for most of the target time.',
      'I explained the problem, the cause, the fix, and the lesson.',
      'I used linking words to connect my ideas.',
      'I used the past simple correctly for finished actions.',
      'A listener who does not know the code could follow me.',
    ],
  },
  {
    id: 'en-writing-b2-ai-code-review',
    version: 1,
    skill: 'writing',
    level: 'B2',
    title: 'Argue a position: AI tools in code review',
    summary:
      'Write a short argument with a clear claim, reasons, a counterargument, and a conclusion.',
    estimatedMinutes: 25,
    relatedLessonId: 'ct-facts-assumptions-inferences',
    prompt:
      'Should AI code-review tools replace human code review in a small front-end team? Write a short argument giving your position. Include at least two reasons, one counterargument with your response, and a conclusion.',
    minWords: 180,
    maxWords: 250,
    tips: [
      'State your position in the first sentence.',
      'Signal structure: "First…", "In addition…", "Some people argue that…; however…", "Overall…".',
      'Hedge where evidence is limited: "may", "in many cases", "it seems likely that…".',
    ],
    checklist: [
      'My position is clear in the first sentence.',
      'I gave at least two reasons, each with an example or explanation.',
      'I stated a counterargument fairly and responded to it.',
      'My conclusion follows from my reasons.',
      'I used linking words and hedging appropriately.',
      'My text is within the word range.',
    ],
  },
]

export const englishQuestions: QuizQuestion[] = [
  {
    id: 'en-grammar-b1-q1',
    lessonId: 'en-grammar-b1-present-perfect-past',
    type: 'single-select',
    prompt: 'Choose the correct sentence.',
    options: [
      {
        id: 'a',
        text: 'I have fixed the bug yesterday.',
        feedback: '"Yesterday" is a finished time, so use the past simple.',
      },
      { id: 'b', text: 'I fixed the bug yesterday.', feedback: 'Correct.' },
      {
        id: 'c',
        text: 'I fix the bug yesterday.',
        feedback: 'Needs the past form.',
      },
    ],
    correctOptionId: 'b',
    explanation: 'A finished time expression requires the past simple.',
  },
  {
    id: 'en-grammar-b1-q2',
    lessonId: 'en-grammar-b1-present-perfect-past',
    type: 'single-select',
    prompt: '"I ___ at three different companies so far."',
    options: [
      {
        id: 'a',
        text: 'worked',
        feedback: '"So far" connects to now, so the past simple does not fit.',
      },
      {
        id: 'b',
        text: 'have worked',
        feedback: 'Correct: experience up to now.',
      },
      {
        id: 'c',
        text: 'am working',
        feedback: 'You cannot work at three companies at the same moment.',
      },
    ],
    correctOptionId: 'b',
    explanation: '"So far" means up to now, which takes the present perfect.',
  },
  {
    id: 'en-grammar-b1-q3',
    lessonId: 'en-grammar-b1-present-perfect-past',
    type: 'true-false',
    statement:
      '"We released version 2 in March" correctly uses the past simple.',
    correctValue: true,
    explanation: '"In March" is a finished time, so the past simple is right.',
  },
  {
    id: 'en-grammar-b1-q4',
    lessonId: 'en-grammar-b1-present-perfect-past',
    type: 'multi-select',
    prompt: 'Select every correct sentence.',
    options: [
      {
        id: 'a',
        text: "I've worked here for two years.",
        feedback: 'Correct: continuing situation with "for".',
      },
      {
        id: 'b',
        text: "I've already sent the report.",
        feedback: 'Correct: recent result with "already".',
      },
      {
        id: 'c',
        text: 'I have sent the report two hours ago.',
        feedback: '"Ago" needs the past simple: "I sent…".',
      },
      {
        id: 'd',
        text: 'She has joined the team last month.',
        feedback: '"Last month" needs the past simple: "She joined…".',
      },
    ],
    correctOptionIds: ['a', 'b'],
    explanation: 'Finished time words (ago, last month) take the past simple.',
  },
  {
    id: 'en-vocab-b1-q1',
    lessonId: 'en-vocab-b1-meetings',
    type: 'single-select',
    prompt: 'The client is ill, so we will ___ the meeting until next week.',
    options: [
      { id: 'a', text: 'postpone', feedback: 'Correct: move to a later time.' },
      { id: 'b', text: 'wrap up', feedback: 'This means to finish.' },
      {
        id: 'c',
        text: 'follow up',
        feedback: 'This means to check on something later.',
      },
    ],
    correctOptionId: 'a',
    explanation:
      '"Postpone" means move to a later time; "cancel" would mean it will not happen.',
  },
  {
    id: 'en-vocab-b1-q2',
    lessonId: 'en-vocab-b1-meetings',
    type: 'single-select',
    prompt: 'A task that someone agrees to do after a meeting is called…',
    options: [
      {
        id: 'a',
        text: 'an agenda',
        feedback: 'The agenda lists topics before the meeting.',
      },
      { id: 'b', text: 'an action item', feedback: 'Correct.' },
      {
        id: 'c',
        text: 'a stakeholder',
        feedback: 'A stakeholder is a person or group.',
      },
    ],
    correctOptionId: 'b',
    explanation: 'Action items are the tasks agreed during a meeting.',
  },
  {
    id: 'en-vocab-b1-q3',
    lessonId: 'en-vocab-b1-meetings',
    type: 'true-false',
    statement: '"Reach a consensus" means that the group generally agrees.',
    correctValue: true,
    explanation: 'Consensus is general agreement within a group.',
  },
  {
    id: 'en-reading-b1-q1',
    lessonId: 'en-reading-b1-async-teams',
    type: 'single-select',
    prompt: 'According to the article, what is asynchronous communication?',
    options: [
      {
        id: 'a',
        text: 'Meeting live at the same time every day',
        feedback: 'That is synchronous communication.',
      },
      {
        id: 'b',
        text: 'Writing updates that others read later',
        feedback: 'Correct.',
      },
      {
        id: 'c',
        text: 'Working only in one time zone',
        feedback: 'Not mentioned as a definition.',
      },
    ],
    correctOptionId: 'b',
    explanation:
      'The article defines it as written updates read later instead of live meetings.',
  },
  {
    id: 'en-reading-b1-q2',
    lessonId: 'en-reading-b1-async-teams',
    type: 'multi-select',
    prompt: 'Which costs of asynchronous work does the article mention?',
    options: [
      {
        id: 'a',
        text: 'Small questions can take a day to answer.',
        feedback: 'Mentioned.',
      },
      {
        id: 'b',
        text: 'Tone is harder to see in writing.',
        feedback: 'Mentioned.',
      },
      {
        id: 'c',
        text: 'Written records are expensive to store.',
        feedback: 'Not mentioned.',
      },
      { id: 'd', text: 'Designers cannot use it.', feedback: 'Not mentioned.' },
    ],
    correctOptionIds: ['a', 'b'],
    explanation:
      'The second paragraph lists delay and misunderstanding of tone.',
  },
  {
    id: 'en-reading-b1-q3',
    lessonId: 'en-reading-b1-async-teams',
    type: 'true-false',
    statement:
      'The article says that teams working asynchronously should never talk live.',
    correctValue: false,
    explanation:
      'It recommends a short overlap for live talk and says outages still need a call.',
  },
  {
    id: 'en-reading-b1-q4',
    lessonId: 'en-reading-b1-async-teams',
    type: 'single-select',
    prompt: 'Which habit does the article recommend for written messages?',
    options: [
      {
        id: 'a',
        text: 'State what answer you need and by when',
        feedback: 'Correct.',
      },
      {
        id: 'b',
        text: 'Keep messages as short as possible, even without context',
        feedback:
          'The article says messages should be understood without extra context.',
      },
      {
        id: 'c',
        text: 'Only send messages during the overlap',
        feedback: 'Not stated.',
      },
    ],
    correctOptionId: 'a',
    explanation:
      'Good messages make the needed decision and its deadline clear.',
  },
]
