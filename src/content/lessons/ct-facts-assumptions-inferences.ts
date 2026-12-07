import type { Lesson, QuizQuestion } from '../types'

const id = 'ct-facts-assumptions-inferences'

export const lesson: Lesson = {
  id,
  version: 1,
  title: 'Facts, interpretations, assumptions, and inferences',
  summary:
    'Separate what was observed from what it is taken to mean, find the unstated beliefs that connect them, and judge whether a conclusion is warranted.',
  track: 'critical-thinking',
  level: 'Introductory',
  estimatedMinutes: 25,
  tags: ['reasoning', 'assumptions', 'inference', 'evidence'],
  objectives: [
    'Distinguish a factual claim from an interpretation of it.',
    'Identify the unstated assumptions that connect evidence to a conclusion.',
    'Explain how an inference goes beyond the information given, and judge whether it is warranted.',
  ],
  introduction: `A colleague has not replied to your message for five hours. Within seconds most people have a conclusion ready: *she is annoyed with me*, *she is busy*, or *she did not see it*. The conclusion arrives so fast that it feels like something we observed. It is not. We observed one thing (no reply yet) and added several layers on top of it.

This lesson gives you names for those layers. Once you can tell them apart, you can slow down at the right moment: not to doubt everything, but to notice when a conclusion rests on something you have not checked.`,
  sections: [
    {
      id: 'four-layers',
      heading: 'Four layers in everyday reasoning',
      bodyMarkdown: `Most conclusions can be broken into four parts:

- **Factual claim**: a statement that could, in principle, be checked against the world. "The message was sent at 10:02 and has no reply." A factual claim can be *false*; calling it factual only means it is checkable.
- **Interpretation**: the meaning we give to the facts. "No reply means she is ignoring me."
- **Assumption**: a belief we take for granted, usually without saying it. "If someone is not annoyed, they reply within a few hours."
- **Inference**: the conclusion we draw by combining facts and assumptions. "She is annoyed with me."

In practice these layers blur together in a single sentence. The skill is not to stop interpreting, which is impossible, but to be able to pull the layers apart when the stakes are high or when people disagree.`,
      examples: [
        `**Worked example.** "The new intern left at 16:30 every day this week, so he isn't committed."

- Factual claim: he left at 16:30 on five days (checkable from the door log or calendar).
- Assumption: commitment shows up as staying late; leaving at the agreed time signals low commitment.
- Inference: he is not committed.
- What we do not know: his agreed hours, whether he started early, whether he finished his tasks.`,
      ],
    },
    {
      id: 'finding-assumptions',
      heading: 'Finding hidden assumptions',
      bodyMarkdown: `Assumptions are hard to see because they feel like common sense. A reliable question exposes them:

**"What would have to be true for this conclusion to follow from this evidence?"**

Take "Sales fell after we raised prices, so the price rise caused the fall." For the conclusion to follow, at least these must also be true:

1. Nothing else that affects sales changed at the same time (season, competitor, marketing, stock problems).
2. The sales figures were measured the same way before and after.
3. The fall is larger than normal week-to-week variation.

Each assumption is a place to check. Sometimes the check is quick and the assumption holds, which makes the conclusion stronger. Sometimes it fails, and the conclusion needs to change.`,
    },
    {
      id: 'warranted-inferences',
      heading: 'Warranted and unwarranted inferences',
      bodyMarkdown: `An inference is **warranted** when the evidence and reasonable assumptions give good support for it. It is **unwarranted** when it depends on assumptions that are weak, unexamined, or contradicted by other information.

Two points are easy to miss:

- A warranted inference can still turn out to be wrong. Reasoning well means drawing the best conclusion from what you know, not being guaranteed correct.
- Warrant comes in degrees. "She is probably busy" and "She is definitely angry" can rest on the same facts but claim very different confidence.

A practical habit is to generate **at least two alternative explanations** before settling on one. If you cannot think of any alternative, that is often a sign you have not yet looked at your assumptions.`,
      examples: [
        `**Alternatives for the unanswered message:** she is in back-to-back meetings; notifications are off; she read it and is thinking about the answer; she is annoyed. Only the last one is about you, and nothing in the evidence favours it over the others yet.`,
      ],
    },
  ],
  caseStudy: {
    title: 'The redesign and the falling numbers',
    context: `A product team launches a redesigned settings page on Monday. By Friday the analytics dashboard shows weekly active users down 12% compared with the previous week. In the team chat, someone writes: "The redesign is driving users away. We should roll it back."`,
    prompt: `Separate the factual claims from the interpretation and the inference. List at least three assumptions the conclusion depends on, and two alternative explanations for the drop. What would you check first, and why?`,
  },
  criticalThinkingPrompt: {
    prompt:
      'Think of a conclusion you reached about a person or situation this week. Write down the factual claims it rests on, the assumptions you made, the inference you drew, and one alternative explanation you did not consider at the time.',
    guidance: [
      'Keep factual claims checkable: times, words actually said, numbers.',
      'Phrase each assumption as a general rule ("People who…").',
      'Rate how confident you are now, compared with then.',
    ],
  },
  keyTakeaways: [
    'A factual claim is checkable, not automatically true.',
    'Interpretations and inferences add meaning that the facts alone do not contain.',
    'Ask "What would have to be true for this to follow?" to expose hidden assumptions.',
    'A warranted inference can still be wrong; warrant is about the quality of support.',
    'Generating alternative explanations is a quick test of whether you have examined your assumptions.',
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
      id: 'hitchcock-sep',
      authorOrOrganization: 'Hitchcock, D.',
      title: 'Critical Thinking',
      publishedIn: 'Stanford Encyclopedia of Philosophy',
      sourceType: 'reference',
      url: 'https://plato.stanford.edu/entries/critical-thinking/',
    },
    {
      id: 'paul-elder',
      authorOrOrganization: 'Paul, R., & Elder, L.',
      title: 'The Miniature Guide to Critical Thinking: Concepts and Tools',
      publishedIn: 'Foundation for Critical Thinking',
      sourceType: 'book',
    },
    {
      id: 'kahneman-2011',
      authorOrOrganization: 'Kahneman, D.',
      title: 'Thinking, Fast and Slow',
      publicationYear: 2011,
      publishedIn: 'Farrar, Straus and Giroux',
      sourceType: 'book',
    },
  ],
  glossary: [
    {
      term: 'Factual claim',
      definition:
        'A statement that can, in principle, be checked against evidence. It may be true or false.',
      indonesianNote:
        'Klaim faktual: pernyataan yang dapat diperiksa kebenarannya, belum tentu benar.',
    },
    {
      term: 'Interpretation',
      definition: 'The meaning someone gives to facts or events.',
      indonesianNote: 'Interpretasi / penafsiran.',
    },
    {
      term: 'Assumption',
      definition:
        'A belief taken for granted, often unstated, that a conclusion depends on.',
      indonesianNote: 'Asumsi / anggapan dasar yang sering tidak diucapkan.',
    },
    {
      term: 'Inference',
      definition: 'A conclusion drawn from evidence together with assumptions.',
      indonesianNote: 'Inferensi / penarikan kesimpulan.',
    },
    {
      term: 'Warranted',
      definition:
        'Adequately supported by the available evidence and reasonable assumptions.',
      indonesianNote: 'Beralasan; didukung bukti yang memadai.',
    },
  ],
}

export const questions: QuizQuestion[] = [
  {
    id: `${id}-q1`,
    lessonId: id,
    type: 'single-select',
    prompt:
      'Which statement is a factual claim (checkable), rather than an interpretation?',
    options: [
      {
        id: 'a',
        text: 'The meeting started at 09:12.',
        feedback: 'Correct: a clock or calendar can confirm or refute it.',
      },
      {
        id: 'b',
        text: 'The manager was disrespectful.',
        feedback:
          '"Disrespectful" is a judgement about meaning, an interpretation.',
      },
      {
        id: 'c',
        text: 'The project is doomed.',
        feedback:
          'This is a prediction drawn from other beliefs, an inference.',
      },
      {
        id: 'd',
        text: 'He clearly does not care about quality.',
        feedback: 'This interprets behaviour as a motive.',
      },
    ],
    correctOptionId: 'a',
    explanation:
      'A factual claim can be checked against the world. Words like "disrespectful" or "doomed" add evaluation.',
  },
  {
    id: `${id}-q2`,
    lessonId: id,
    type: 'single-select',
    prompt:
      '"Sales fell after the price rise, so the price rise caused the fall." Which assumption does this conclusion depend on?',
    options: [
      {
        id: 'a',
        text: 'Prices should never be raised.',
        feedback:
          'This is a policy opinion, not something the causal claim needs.',
      },
      {
        id: 'b',
        text: 'Nothing else that affects sales changed at the same time.',
        feedback:
          'Correct: without this, another factor could explain the fall.',
      },
      {
        id: 'c',
        text: 'Customers always prefer the cheapest option.',
        feedback: 'Too strong, and not required for the conclusion.',
      },
      {
        id: 'd',
        text: 'Sales figures are confidential.',
        feedback: 'Irrelevant to whether the conclusion follows.',
      },
    ],
    correctOptionId: 'b',
    explanation:
      'The step from "after" to "because of" assumes no other relevant change happened at the same time.',
  },
  {
    id: `${id}-q3`,
    lessonId: id,
    type: 'true-false',
    statement:
      'An inference can be well reasoned (warranted) even if it later turns out to be wrong.',
    correctValue: true,
    explanation:
      'Warrant describes how well the available evidence supported the conclusion, not whether the conclusion was lucky.',
  },
  {
    id: `${id}-q4`,
    lessonId: id,
    type: 'multi-select',
    prompt:
      'Select every statement that is an interpretation rather than a factual claim.',
    options: [
      {
        id: 'a',
        text: 'The email was rude.',
        feedback: '"Rude" is a judgement about tone.',
      },
      {
        id: 'b',
        text: 'The email arrived at 23:40.',
        feedback: 'Checkable from the timestamp: a factual claim.',
      },
      {
        id: 'c',
        text: 'She was trying to undermine the team.',
        feedback: 'This attributes a motive: an interpretation.',
      },
      {
        id: 'd',
        text: 'The email had three paragraphs.',
        feedback: 'Countable and checkable: a factual claim.',
      },
    ],
    correctOptionIds: ['a', 'c'],
    explanation:
      'Judgements of tone and motive go beyond what can be directly checked.',
  },
  {
    id: `${id}-q5`,
    lessonId: id,
    type: 'single-select',
    prompt: 'Which question is most useful for exposing a hidden assumption?',
    options: [
      {
        id: 'a',
        text: 'Who said this?',
        feedback:
          'Useful for sources, but it does not reveal the reasoning gap.',
      },
      {
        id: 'b',
        text: 'Do I like this conclusion?',
        feedback: 'Preference does not reveal what the argument depends on.',
      },
      {
        id: 'c',
        text: 'What would have to be true for this conclusion to follow from the evidence?',
        feedback: 'Correct: it asks for the missing links.',
      },
      {
        id: 'd',
        text: 'How many people agree?',
        feedback: 'Popularity is not the same as support.',
      },
    ],
    correctOptionId: 'c',
    explanation:
      'Assumptions fill the gap between evidence and conclusion; asking what must be true names that gap.',
  },
  {
    id: `${id}-q6`,
    lessonId: id,
    type: 'true-false',
    statement:
      'Calling a statement a "factual claim" means it is certainly true.',
    correctValue: false,
    explanation: 'A factual claim is checkable; checking may show it is false.',
  },
]
