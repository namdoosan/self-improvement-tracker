import type { Lesson, QuizQuestion } from '../types'

const id = 'science-scientific-method'

export const lesson: Lesson = {
  id,
  version: 1,
  title: 'The scientific method: questions, hypotheses, evidence, and revision',
  summary:
    'How scientific claims are tested, why confirming examples are weaker than they look, and how evidence leads to revision, illustrated with the case of Ignaz Semmelweis.',
  track: 'science-tech',
  level: 'Introductory',
  estimatedMinutes: 30,
  tags: ['scientific method', 'hypothesis', 'falsification', 'experiments'],
  objectives: [
    'Describe the cycle of question, hypothesis, prediction, test, and revision.',
    'Distinguish a testable hypothesis from a statement that cannot be tested.',
    'Explain why confirming instances alone cannot prove a general claim.',
    'Explain the roles of controls and variables in a fair test.',
  ],
  introduction: `"The scientific method" is often taught as a fixed list of steps. Real science is messier: fields use different methods, and discoveries do not always start with a neat question. What unites them is a commitment to testing claims against evidence and revising them when the evidence demands it.

This lesson presents the core ideas and then follows a historical case in which careful reasoning saved lives, yet was resisted for years.`,
  sections: [
    {
      id: 'cycle',
      heading: 'A cycle, not a recipe',
      bodyMarkdown: `A useful simplified model is a cycle:

1. **Question**: notice something puzzling. Why do these plants grow taller than those?
2. **Hypothesis**: propose an explanation. More light causes more growth.
3. **Prediction**: derive what you should observe if the hypothesis is true. Plants given more light for four weeks will be taller than otherwise similar plants given less.
4. **Test**: observe or experiment.
5. **Evaluate and revise**: compare results with the prediction, then refine, reject, or extend the hypothesis.

Philosophers of science note that this is an idealisation. Astronomy relies on observation more than experiment; some discoveries are accidental; and the steps overlap. The model is still useful because it makes the logic of testing explicit.`,
    },
    {
      id: 'testable',
      heading: 'Testable hypotheses',
      bodyMarkdown: `A hypothesis is **testable** when some possible observation would count against it. Compare:

- "Students who space their study sessions across a week remember more after a month than students who study for the same total time in one session." *Testable: you could run a study and find the opposite.*
- "Everything happens for a reason." *Not testable: no observation could count against it.*

Testability is not the same as truth. A testable hypothesis can be false; that is what makes testing it informative.`,
    },
    {
      id: 'fair-test',
      heading: 'Variables and controls',
      bodyMarkdown: `In an experiment:

- the **independent variable** is the factor you deliberately change (amount of light);
- the **dependent variable** is what you measure (plant height);
- **controlled variables** are kept the same (soil, water, plant type).

A **control group** gives a comparison: plants that do not get the change. Without it, you cannot tell whether the change caused the result or whether the result would have happened anyway. Where possible, researchers also **randomly assign** subjects to groups and **replicate** studies to check that results hold up.`,
    },
    {
      id: 'falsification',
      heading: 'Confirmation, refutation, and revision',
      bodyMarkdown: `The philosopher Karl Popper argued that no number of confirming observations can prove a universal claim. Seeing a thousand white swans does not prove "all swans are white", but one well-established black swan shows it is false. This asymmetry is why scientists value tests that *could* refute a hypothesis.

In practice, the picture is more nuanced. When a result conflicts with a well-supported theory, scientists usually check the measurement, the equipment, and other assumptions before abandoning the theory, because the problem may lie there. Thomas Kuhn's historical work describes how fields sometimes keep a framework despite anomalies until a better one is available.

The result is a process of **revision**: claims gain or lose support as evidence accumulates. Scientific language reflects this with words like *suggests*, *is consistent with*, and *strong evidence for*.`,
    },
  ],
  caseStudy: {
    title: 'Semmelweis and childbed fever',
    context: `In the 1840s, Vienna General Hospital had two maternity clinics. The first was staffed by doctors and medical students; the second by midwives. Maternal deaths from puerperal ("childbed") fever were several times higher in the first clinic; in some years around one in ten mothers there died, compared with a few per cent in the second clinic.

Ignaz Semmelweis, a young physician, considered and tested several explanations, such as differences in crowding and in delivery positions, without success. In 1847 a colleague, Jakob Kolletschka, died after being cut by a scalpel during an autopsy, with symptoms like those of the mothers. Semmelweis hypothesised that "cadaverous particles" carried on the hands of doctors and students coming from autopsies caused the disease. He introduced handwashing with a chlorinated lime solution in the first clinic, and its mortality fell sharply, to roughly the level of the second clinic or below.

His explanation was resisted for years. He did not publish a full account until 1861, his proposed cause did not fit the medical theories of the time, and germ theory, which later explained the mechanism, was developed only in the following decades by Pasteur, Lister, and others.`,
    prompt: `Map the case onto the cycle: question, hypotheses, predictions, tests, results. Which alternative hypotheses did Semmelweis rule out, and how? Why might a correct finding still be rejected?`,
  },
  criticalThinkingPrompt: {
    prompt:
      'Choose a belief you hold about your own productivity or learning, such as "I focus better with music." Turn it into a testable hypothesis, describe a simple test you could run on yourself for two weeks, and say what result would count against it.',
    guidance: [
      'Define how you will measure the outcome (pages read, tasks completed, quiz score).',
      'Decide what you will keep the same between conditions.',
      'Write down the result that would make you change your mind, before you start.',
    ],
  },
  keyTakeaways: [
    'Science tests claims against evidence and revises them; the step-by-step method is a useful idealisation.',
    'A testable hypothesis is one that some possible observation could count against.',
    'Controls and controlled variables let you attribute a result to the factor you changed.',
    'Confirming examples cannot prove a general claim; a well-established counterexample can refute it.',
    'Before rejecting a well-supported theory, scientists check measurements and auxiliary assumptions.',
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
      id: 'popper-1959',
      authorOrOrganization: 'Popper, K.',
      title: 'The Logic of Scientific Discovery',
      publicationYear: 1959,
      publishedIn: 'Hutchinson',
      sourceType: 'book',
    },
    {
      id: 'hempel-1966',
      authorOrOrganization: 'Hempel, C. G.',
      title: 'Philosophy of Natural Science',
      publicationYear: 1966,
      publishedIn: 'Prentice-Hall',
      sourceType: 'book',
    },
    {
      id: 'semmelweis-carter',
      authorOrOrganization: 'Semmelweis, I. (trans. K. C. Carter)',
      title: 'The Etiology, Concept, and Prophylaxis of Childbed Fever',
      publicationYear: 1983,
      publishedIn:
        'University of Wisconsin Press (original German edition 1861)',
      sourceType: 'primary-source',
    },
    {
      id: 'kuhn-1962',
      authorOrOrganization: 'Kuhn, T. S.',
      title: 'The Structure of Scientific Revolutions',
      publicationYear: 1962,
      publishedIn: 'University of Chicago Press',
      sourceType: 'book',
    },
    {
      id: 'sep-scientific-method',
      authorOrOrganization: 'Hepburn, B., & Andersen, H.',
      title: 'Scientific Method',
      publishedIn: 'Stanford Encyclopedia of Philosophy',
      sourceType: 'reference',
      url: 'https://plato.stanford.edu/entries/scientific-method/',
    },
  ],
  glossary: [
    {
      term: 'Hypothesis',
      definition: 'A proposed, testable explanation.',
      indonesianNote: 'Hipotesis: dugaan sementara yang dapat diuji.',
    },
    {
      term: 'Prediction',
      definition: 'What should be observed if a hypothesis is true.',
      indonesianNote: 'Prediksi / perkiraan hasil.',
    },
    {
      term: 'Control group',
      definition:
        'A comparison group that does not receive the change being tested.',
      indonesianNote: 'Kelompok kontrol / pembanding.',
    },
    {
      term: 'Variable',
      definition: 'A factor that can change or be measured in a study.',
      indonesianNote:
        'Variabel. Independent = yang diubah; dependent = yang diukur.',
    },
    {
      term: 'Falsifiable',
      definition: 'Able, in principle, to be shown false by some observation.',
      indonesianNote: 'Dapat difalsifikasi / dapat dibuktikan salah.',
    },
    {
      term: 'Replication',
      definition: 'Repeating a study to see whether results hold.',
      indonesianNote: 'Replikasi / pengulangan penelitian.',
    },
  ],
}

export const questions: QuizQuestion[] = [
  {
    id: `${id}-q1`,
    lessonId: id,
    type: 'single-select',
    prompt: 'Which statement is a testable hypothesis?',
    options: [
      {
        id: 'a',
        text: 'Students who space study sessions over a week remember more after a month than those who study once for the same total time.',
        feedback: 'Correct: a study could produce results against it.',
      },
      {
        id: 'b',
        text: 'Everything happens for a reason.',
        feedback: 'No observation could count against this.',
      },
      {
        id: 'c',
        text: 'Music is beautiful.',
        feedback: 'A value judgement, not a testable explanation.',
      },
      {
        id: 'd',
        text: 'An undetectable force sometimes changes results.',
        feedback: 'If it is undetectable, it cannot be tested.',
      },
    ],
    correctOptionId: 'a',
    explanation:
      'A testable hypothesis makes a prediction that some possible result could contradict.',
  },
  {
    id: `${id}-q2`,
    lessonId: id,
    type: 'single-select',
    prompt: 'What is the main purpose of a control group?',
    options: [
      {
        id: 'a',
        text: 'To make the study larger',
        feedback: 'Size matters, but this is not the purpose of a control.',
      },
      {
        id: 'b',
        text: 'To provide a comparison where the tested change is absent',
        feedback: 'Correct.',
      },
      {
        id: 'c',
        text: 'To guarantee the hypothesis is confirmed',
        feedback: 'Controls make tests fair, not favourable.',
      },
      {
        id: 'd',
        text: 'To replace measurement',
        feedback: 'You still need to measure both groups.',
      },
    ],
    correctOptionId: 'b',
    explanation:
      'Comparing with a control shows whether the change made a difference.',
  },
  {
    id: `${id}-q3`,
    lessonId: id,
    type: 'true-false',
    statement:
      'Enough confirming observations can prove a universal claim with certainty.',
    correctValue: false,
    explanation:
      'However many confirmations there are, a future counterexample remains possible.',
  },
  {
    id: `${id}-q4`,
    lessonId: id,
    type: 'multi-select',
    prompt: "Which of these were part of Semmelweis's reasoning in the 1840s?",
    options: [
      {
        id: 'a',
        text: 'Comparing mortality between the two clinics',
        feedback: 'Yes: the difference posed the question.',
      },
      {
        id: 'b',
        text: "A colleague's death after a scalpel wound during an autopsy",
        feedback: 'Yes: it suggested the hypothesis.',
      },
      {
        id: 'c',
        text: 'Introducing chlorinated lime handwashing and observing mortality fall',
        feedback: 'Yes: the test of his hypothesis.',
      },
      {
        id: 'd',
        text: 'Using germ theory to explain the mechanism',
        feedback: 'No: germ theory was developed later.',
      },
    ],
    correctOptionIds: ['a', 'b', 'c'],
    explanation:
      'Semmelweis had strong evidence for an intervention but lacked the later germ-theory mechanism.',
  },
  {
    id: `${id}-q5`,
    lessonId: id,
    type: 'single-select',
    prompt:
      'In an experiment on light and plant growth, what is the independent variable?',
    options: [
      {
        id: 'a',
        text: 'The amount of light',
        feedback: 'Correct: it is deliberately changed.',
      },
      {
        id: 'b',
        text: 'Plant height',
        feedback: 'This is measured: the dependent variable.',
      },
      {
        id: 'c',
        text: 'The type of soil',
        feedback: 'Kept the same: a controlled variable.',
      },
      {
        id: 'd',
        text: 'The researcher',
        feedback: 'Not a variable in this design.',
      },
    ],
    correctOptionId: 'a',
    explanation:
      'The independent variable is the factor the researcher changes on purpose.',
  },
  {
    id: `${id}-q6`,
    lessonId: id,
    type: 'true-false',
    statement:
      'When a result conflicts with a well-supported theory, scientists often check measurements and other assumptions before rejecting the theory.',
    correctValue: true,
    explanation:
      'The conflict might come from the experiment rather than the theory, so both are examined.',
  },
]
