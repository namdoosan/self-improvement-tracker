import type { Rubric } from '../types'

// PRD §7.5: five dimensions, 1–4. Scores are learning feedback, not a measure of ability.
export const reasoningRubric: Rubric = {
  id: 'reasoning-v1',
  title: 'Reasoning rubric',
  dimensions: [
    {
      id: 'logic',
      label: 'Logical consistency',
      question:
        'Does each step follow from the previous one, without contradictions?',
      descriptors: [
        'Claims contradict each other, or the conclusion does not follow.',
        'Some steps are missing or unclear.',
        'The reasoning mostly follows, with minor gaps.',
        'Each step follows clearly from the one before.',
      ],
    },
    {
      id: 'evidence',
      label: 'Use and relevance of evidence',
      question:
        'Is the evidence relevant, and is its strength described honestly?',
      descriptors: [
        'No evidence, or evidence that does not bear on the claim.',
        'Some relevant evidence, used loosely.',
        'Relevant evidence, mostly connected to the claims.',
        'Well-chosen evidence, with its strength and limits noted.',
      ],
    },
    {
      id: 'assumptions',
      label: 'Recognition of assumptions',
      question: 'Are the unstated beliefs the argument depends on identified?',
      descriptors: [
        'Assumptions are not noticed.',
        'One obvious assumption is named.',
        'The key assumptions are named.',
        'The key assumptions are named and tested or qualified.',
      ],
    },
    {
      id: 'alternatives',
      label: 'Alternatives and counterarguments',
      question:
        'Are other explanations or the strongest objections considered?',
      descriptors: [
        'No alternatives or counterarguments.',
        'An alternative is mentioned but not engaged with.',
        'Alternatives are considered and answered.',
        'The strongest alternative is stated fairly and weighed.',
      ],
    },
    {
      id: 'clarity',
      label: 'Clarity and structure',
      question: 'Is the main point clear and the answer well organised?',
      descriptors: [
        'Hard to follow.',
        'The main point is present but buried.',
        'Clear main point and sensible order.',
        'Clear, concise, and well organised.',
      ],
    },
  ],
}

export const rubrics = [reasoningRubric]
