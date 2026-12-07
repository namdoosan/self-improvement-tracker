import type { Lesson, QuizQuestion } from '../types'

const id = 'neuro-brain-neurons-learning'

export const lesson: Lesson = {
  id,
  version: 1,
  title: "A beginner's map of the brain, neurons, and learning",
  summary:
    'How neurons signal, what a few major brain regions are known for, how learning changes connections, and which popular brain claims the evidence does not support.',
  track: 'neuroscience',
  level: 'Introductory',
  estimatedMinutes: 30,
  tags: ['neurons', 'synapses', 'plasticity', 'myths'],
  objectives: [
    'Describe at a basic level how neurons send signals to each other.',
    'Name a few major brain regions and what they are known to contribute to, with appropriate caution.',
    'Explain learning as changes in connections between neurons.',
    'Recognise three common oversimplifications about the brain and what the evidence says instead.',
  ],
  introduction: `Brain science appears everywhere: in productivity advice, app advertising, and school programmes. Some of it is solid; much of it stretches a small finding into a big promise. This lesson gives you a basic, accurate map so you can tell the difference.

The aim is not to memorise anatomy. It is to understand the core idea that makes learning possible, that connections between neurons change with experience, and to know where current knowledge stops.`,
  sections: [
    {
      id: 'neurons-signals',
      heading: 'Neurons and how they signal',
      bodyMarkdown: `A **neuron** is a cell specialised for passing signals. A typical neuron has:

- **dendrites**, branches that receive input from other neurons;
- a **cell body**, which integrates that input;
- an **axon**, a long fibre that carries an electrical impulse (the *action potential*) away from the cell body.

Where one neuron meets another is a **synapse**. In most synapses the signal crosses a tiny gap chemically: the arriving impulse causes the release of **neurotransmitter** molecules, which bind to receptors on the next cell and make it more or less likely to fire.

How many neurons are there? A widely cited study using a cell-counting method estimated about **86 billion neurons** in the adult human brain, with a similar number of non-neuronal (glial) cells (Azevedo et al., 2009). Treat this as an estimate: methods and individuals differ. The older claim that glia outnumber neurons ten to one is not supported by that counting work.`,
    },
    {
      id: 'regions',
      heading: 'A rough map of some brain regions',
      bodyMarkdown: `| Region | What it is known to contribute to |
| --- | --- |
| Cerebral cortex | The folded outer layer; involved in perception, movement, language, planning, and much more. Often described in four lobes: frontal, parietal, temporal, occipital. |
| Hippocampus | Forming new long-term memories of facts and events. Patients with hippocampal damage, such as the well-studied patient H.M., could not form many new memories of this kind. |
| Cerebellum | Coordination, timing, and motor learning. It contains the majority of the brain's neurons. |
| Brainstem | Vital functions such as breathing and heart rate, and relaying signals between brain and body. |

An important caution: "region X does Y" is shorthand. Most abilities depend on **networks** of regions working together, and a region usually contributes to more than one function. Brain-imaging pictures showing one area "lighting up" display relative differences in activity, not a single area working alone.`,
    },
    {
      id: 'learning-connections',
      heading: 'Learning changes connections',
      bodyMarkdown: `In 1949 the psychologist Donald Hebb proposed that when one neuron repeatedly helps to fire another, the connection between them strengthens. The popular summary "cells that fire together wire together" is a later paraphrase, not Hebb's own wording.

Experimental support came later. In 1973 Bliss and Lømo reported **long-term potentiation (LTP)** in the hippocampus of rabbits: after brief high-frequency stimulation, synaptic responses stayed stronger for hours or longer. LTP is now one of the most studied mechanisms linked to learning and memory, although how it maps onto everyday memories is still an active research question.

Learning-related change includes:

- strengthening or weakening of existing synapses;
- growth of new synapses and removal of unused ones;
- changes in the insulation (myelin) around axons, which affects signal speed.

The practical message is modest but useful: **what you repeatedly do and retrieve is what gets strengthened.** Later lessons on memory build directly on this.`,
      examples: [
        `**Example: learning a guitar chord.** At first every finger placement needs attention and the change between chords is slow. With practice the movement becomes faster and needs less conscious effort. This shift from effortful to more automatic performance reflects changes in the brain circuits involved, including motor areas and the cerebellum. It does not mean a new "brain region" has been built.`,
      ],
    },
    {
      id: 'myths',
      heading: 'What the evidence does not support',
      bodyMarkdown: `**"We only use 10% of our brains."** Brain imaging shows activity across the whole brain over the course of a day, and damage to almost any area produces some effect. There is no large unused reserve waiting to be unlocked.

**"People are left-brained (logical) or right-brained (creative)."** Some functions are lateralised. For example, language depends more on the left hemisphere in most people. But an analysis of resting-state brain scans from over a thousand people found no evidence that individuals are globally "left-brain" or "right-brain" dominant (Nielsen et al., 2013).

**"Teaching to your learning style (visual, auditory, kinaesthetic) improves learning."** A major review found no adequate evidence that matching instruction to a preferred style improves outcomes (Pashler et al., 2008). People do have preferences; the claim that matching them improves learning is what lacks support.`,
      examples: [
        `**A note on "brain training".** A large review of commercial brain-training programmes found that people improve on the trained tasks, with much weaker evidence that the gains transfer to everyday cognition or broad intelligence (Simons et al., 2016). This is one reason Clarisca describes its memory exercises as learning practice, not as brain enhancement.`,
      ],
    },
  ],
  caseStudy: {
    title: 'Evaluating an advertisement',
    context: `An app advertises: "Scientists say you only use a fraction of your brain. Our 10-minute daily games activate your unused right brain and boost your IQ."`,
    prompt: `Identify each claim in the advertisement. For each one, say whether it matches what you learned, and what kind of evidence would be needed to support it.`,
  },
  criticalThinkingPrompt: {
    prompt:
      'Find a claim about the brain you have heard recently (in an article, video, or conversation). Write it down, say what kind of evidence it would need, and decide how confident you are in it now.',
    guidance: [
      'Is the claim about cells, about regions, or about behaviour?',
      'Does it jump from "activity in region X" to a big promise about ability?',
      'Is the source selling something?',
    ],
  },
  keyTakeaways: [
    'Neurons signal electrically along axons and mostly chemically across synapses.',
    'Brain regions contribute to functions as parts of networks; "region X does Y" is shorthand.',
    'Learning involves changes in the strength and number of connections between neurons.',
    'The 10% myth, the left-brain/right-brain personality idea, and learning-style matching are not supported by evidence.',
    'Practising a task improves that task; broad transfer from brain games is much less certain.',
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
      id: 'kandel-2021',
      authorOrOrganization:
        'Kandel, E. R., Koester, J. D., Mack, S. H., & Siegelbaum, S. A. (Eds.)',
      title: 'Principles of Neural Science (6th ed.)',
      publicationYear: 2021,
      publishedIn: 'McGraw Hill',
      sourceType: 'book',
    },
    {
      id: 'azevedo-2009',
      authorOrOrganization: 'Azevedo, F. A. C., et al.',
      title:
        'Equal numbers of neuronal and nonneuronal cells make the human brain an isometrically scaled-up primate brain',
      publicationYear: 2009,
      publishedIn: 'Journal of Comparative Neurology',
      sourceType: 'academic-paper',
    },
    {
      id: 'hebb-1949',
      authorOrOrganization: 'Hebb, D. O.',
      title: 'The Organization of Behavior',
      publicationYear: 1949,
      publishedIn: 'Wiley',
      sourceType: 'book',
    },
    {
      id: 'bliss-lomo-1973',
      authorOrOrganization: 'Bliss, T. V. P., & Lømo, T.',
      title:
        'Long-lasting potentiation of synaptic transmission in the dentate area of the anaesthetized rabbit following stimulation of the perforant path',
      publicationYear: 1973,
      publishedIn: 'Journal of Physiology',
      sourceType: 'academic-paper',
    },
    {
      id: 'nielsen-2013',
      authorOrOrganization:
        'Nielsen, J. A., Zielinski, B. A., Ferguson, M. A., Lainhart, J. E., & Anderson, J. S.',
      title:
        'An evaluation of the left-brain vs. right-brain hypothesis with resting state functional connectivity magnetic resonance imaging',
      publicationYear: 2013,
      publishedIn: 'PLOS ONE',
      sourceType: 'academic-paper',
    },
    {
      id: 'pashler-2008',
      authorOrOrganization:
        'Pashler, H., McDaniel, M., Rohrer, D., & Bjork, R.',
      title: 'Learning styles: Concepts and evidence',
      publicationYear: 2008,
      publishedIn: 'Psychological Science in the Public Interest',
      sourceType: 'academic-paper',
    },
    {
      id: 'simons-2016',
      authorOrOrganization: 'Simons, D. J., et al.',
      title: 'Do "brain-training" programs work?',
      publicationYear: 2016,
      publishedIn: 'Psychological Science in the Public Interest',
      sourceType: 'academic-paper',
    },
  ],
  glossary: [
    {
      term: 'Neuron',
      definition: 'A cell specialised for receiving and sending signals.',
      indonesianNote: 'Neuron / sel saraf.',
    },
    {
      term: 'Synapse',
      definition: 'The junction where one neuron passes a signal to another.',
      indonesianNote: 'Sinapsis: titik sambungan antarneuron.',
    },
    {
      term: 'Neurotransmitter',
      definition: 'A chemical messenger released at a synapse.',
      indonesianNote: 'Neurotransmiter: zat kimia pembawa sinyal antarneuron.',
    },
    {
      term: 'Plasticity',
      definition:
        "The brain's capacity to change its connections with experience.",
      indonesianNote:
        'Plastisitas: kemampuan otak untuk berubah karena pengalaman.',
    },
    {
      term: 'Lateralisation',
      definition:
        'The tendency for some functions to depend more on one hemisphere.',
      indonesianNote:
        'Lateralisasi: kecenderungan fungsi tertentu lebih bergantung pada satu belahan otak.',
    },
  ],
}

export const questions: QuizQuestion[] = [
  {
    id: `${id}-q1`,
    lessonId: id,
    type: 'single-select',
    prompt:
      'Where does one neuron usually pass a signal to another by releasing chemical messengers?',
    options: [
      {
        id: 'a',
        text: 'At the synapse',
        feedback: 'Correct: neurotransmitters cross the synaptic gap.',
      },
      {
        id: 'b',
        text: 'Inside the cell nucleus',
        feedback:
          'The nucleus holds genetic material; it does not pass signals between cells.',
      },
      {
        id: 'c',
        text: 'Along the myelin sheath',
        feedback:
          'Myelin insulates axons; it does not transmit between neurons.',
      },
      {
        id: 'd',
        text: 'In the skull bone',
        feedback: 'Bone protects the brain; it does not carry neural signals.',
      },
    ],
    correctOptionId: 'a',
    explanation:
      'Most communication between neurons happens at synapses through neurotransmitters.',
  },
  {
    id: `${id}-q2`,
    lessonId: id,
    type: 'true-false',
    statement:
      'Brain research shows that people normally use only about 10% of their brains.',
    correctValue: false,
    explanation:
      'Activity occurs across the whole brain over time, and damage to almost any region has effects.',
  },
  {
    id: `${id}-q3`,
    lessonId: id,
    type: 'single-select',
    prompt:
      'Which description of learning at the level of neurons is best supported?',
    options: [
      {
        id: 'a',
        text: 'New brain regions are created for each skill.',
        feedback: 'Learning changes circuits; it does not build new regions.',
      },
      {
        id: 'b',
        text: 'Connections between neurons change in strength and number.',
        feedback: 'Correct: this is the core idea of synaptic plasticity.',
      },
      {
        id: 'c',
        text: 'The brain gets physically heavier with each fact learned.',
        feedback: 'There is no evidence for this.',
      },
      {
        id: 'd',
        text: 'Unused neurons are activated from a dormant 90%.',
        feedback: 'This repeats the 10% myth.',
      },
    ],
    correctOptionId: 'b',
    explanation:
      'Learning-related change includes strengthening, weakening, adding, and pruning synapses.',
  },
  {
    id: `${id}-q4`,
    lessonId: id,
    type: 'multi-select',
    prompt: 'Select every claim that is well supported by evidence.',
    options: [
      {
        id: 'a',
        text: 'The hippocampus plays an important role in forming new memories of facts and events.',
        feedback: 'Supported by patient studies and much other research.',
      },
      {
        id: 'b',
        text: 'Language depends more on the left hemisphere in most people.',
        feedback: 'Supported: language is lateralised in most people.',
      },
      {
        id: 'c',
        text: 'Teaching to a preferred learning style improves learning.',
        feedback:
          'Not supported: reviews found no adequate evidence for style matching.',
      },
      {
        id: 'd',
        text: 'Each person is either left-brained or right-brained.',
        feedback:
          'Not supported: large scan analyses found no global dominance.',
      },
    ],
    correctOptionIds: ['a', 'b'],
    explanation:
      'Specific, lateralised functions exist, but personality-level brain types and style matching lack support.',
  },
  {
    id: `${id}-q5`,
    lessonId: id,
    type: 'single-select',
    prompt:
      'What did a large review of commercial brain-training programmes conclude?',
    options: [
      {
        id: 'a',
        text: 'They reliably raise IQ.',
        feedback: 'The review did not find good evidence for this.',
      },
      {
        id: 'b',
        text: 'People improve on trained tasks, with much weaker evidence of transfer to everyday cognition.',
        feedback: 'Correct.',
      },
      {
        id: 'c',
        text: 'They prevent dementia.',
        feedback: 'The review did not establish this.',
      },
      {
        id: 'd',
        text: 'They have no effect on anything, including the trained tasks.',
        feedback: 'Trained-task improvements were found.',
      },
    ],
    correctOptionId: 'b',
    explanation:
      'Practice improves the practised task; broad transfer is much less certain (Simons et al., 2016).',
  },
  {
    id: `${id}-q6`,
    lessonId: id,
    type: 'true-false',
    statement:
      'Saying "region X does Y" is usually shorthand, because most abilities rely on networks of several regions.',
    correctValue: true,
    explanation:
      'Regions contribute to functions as parts of distributed networks.',
  },
]
