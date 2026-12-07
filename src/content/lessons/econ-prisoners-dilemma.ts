import type { Lesson, QuizQuestion } from '../types'

const id = 'econ-prisoners-dilemma'

export const lesson: Lesson = {
  id,
  version: 1,
  title: "The Prisoner's Dilemma: incentives, choices, and outcomes",
  summary:
    'Why two people each making a sensible choice can end up worse off together, how to read the payoffs, and how repetition changes the picture.',
  track: 'economics',
  level: 'Introductory',
  estimatedMinutes: 30,
  tags: ['game theory', 'incentives', 'cooperation', 'payoffs'],
  objectives: [
    'Describe a strategic situation in terms of players, strategies, and payoffs.',
    "Explain why individually rational choices in the Prisoner's Dilemma lead to a worse joint outcome.",
    "Recognise Prisoner's Dilemma structure in real situations, and recognise when a situation is different.",
    'Explain why repeating the interaction can make cooperation sustainable.',
  ],
  introduction: `Game theory studies situations where the best choice for you depends on what someone else chooses, and their best choice depends on yours. The Prisoner's Dilemma is its most famous example. Researchers at the RAND Corporation studied the underlying game around 1950, and the mathematician Albert Tucker gave it the prison story that made it memorable.

The story matters less than the structure. Once you can see the structure, you will notice it in price competition, shared resources, team projects, and arms races.`,
  sections: [
    {
      id: 'story',
      heading: 'The story and the payoffs',
      bodyMarkdown: `Two suspects, A and B, are questioned in separate rooms and cannot communicate. Each can **stay silent** (cooperate with the other suspect) or **confess** (defect). The prosecutor offers the same deal to both:

| | B stays silent | B confesses |
| --- | --- | --- |
| A stays silent | A: 1 year, B: 1 year | A: 3 years, B: 0 years |
| A confesses | A: 0 years, B: 3 years | A: 2 years, B: 2 years |

Each cell shows the outcome for both players. Fewer years is better. Reading a table like this is called reading a **payoff matrix**.`,
    },
    {
      id: 'reasoning',
      heading: "Each player's reasoning",
      bodyMarkdown: `Look at the situation from A's side:

1. If B stays silent, A gets 1 year by staying silent or 0 years by confessing. Confessing is better.
2. If B confesses, A gets 3 years by staying silent or 2 years by confessing. Confessing is better.

Whatever B does, A does better by confessing. A strategy that is best whatever the other player does is called a **dominant strategy**. The game is symmetric, so B reasons the same way.

The result: both confess and each serves 2 years. But if both had stayed silent, each would have served only 1 year. **Each player's individually sensible choice produces an outcome that is worse for both.** That gap between individual and collective rationality is the dilemma.

The mutual-confession outcome is also a *Nash equilibrium*: neither player can do better by changing only their own choice. Day 25 covers this concept properly.`,
    },
    {
      id: 'structure',
      heading: 'The general structure',
      bodyMarkdown: `Game theorists describe the payoffs with four labels, from the point of view of one player:

- **T** (temptation): you defect while the other cooperates;
- **R** (reward): both cooperate;
- **P** (punishment): both defect;
- **S** (sucker's payoff): you cooperate while the other defects.

A game is a Prisoner's Dilemma when **T > R > P > S**. In the story above, measured in how good the outcome is: 0 years > 1 year > 2 years > 3 years.

Situations with this structure include:

- two firms deciding whether to increase advertising spending that mostly shifts customers between them;
- countries deciding whether to build more weapons;
- many people sharing a fishery, where each gains from catching more but all lose if the stock collapses (a many-player version).

**Caution:** not every conflict is a Prisoner's Dilemma. If mutual cooperation is not better for both, or if one player does not gain from defecting, the structure is different. Real people also care about fairness, reputation, and relationships, which change the effective payoffs.`,
      examples: [
        `**Workplace example.** Two teams share a test environment. Each team gains a little by deploying whenever it wants (T) instead of waiting for a coordinated slot (R). If both deploy freely, tests break and both lose time (P). The team that waits while the other deploys freely loses the most (S). If T > R > P > S holds, the teams face a Prisoner's Dilemma, and an agreed schedule is a way to change the incentives.`,
      ],
    },
    {
      id: 'repetition',
      heading: 'When the game is repeated',
      bodyMarkdown: `In a single encounter, defecting is the dominant strategy. Many real interactions are **repeated**: colleagues, neighbours, and trading partners meet again. Then today's defection can be answered tomorrow.

In 1980 the political scientist Robert Axelrod ran computer tournaments in which strategies submitted by researchers played a repeated Prisoner's Dilemma against each other. A very simple strategy called **Tit for Tat**, submitted by Anatol Rapoport, scored highest: cooperate on the first round, then copy whatever the other player did in the previous round.

Axelrod highlighted its features: it is *nice* (never defects first), *retaliatory* (answers defection), *forgiving* (returns to cooperation), and *clear* (easy to recognise). Later research shows its success depends on the environment, for example on how often moves are misread, so it is not the best strategy everywhere. The broader lesson holds: when the future matters, cooperation can be sustained. Day 53 returns to repeated games.`,
    },
  ],
  caseStudy: {
    title: 'Two coffee shops and a discount',
    context: `Two coffee shops on the same street each decide whether to run an expensive discount campaign next month. If neither runs it, each earns 10 (thousand) in profit. If both run it, customers split as before but margins fall: each earns 6. If only one runs it, that shop attracts customers and earns 12, while the other earns 4.`,
    prompt: `Draw the payoff matrix. Is this a Prisoner's Dilemma? Check the T > R > P > S ordering. What could the shop owners realistically do to reach the better outcome without breaking any competition rules?`,
  },
  criticalThinkingPrompt: {
    prompt:
      "Describe a situation from your work or daily life that has a Prisoner's Dilemma structure. Identify T, R, P, and S. What could change the payoffs so that cooperation becomes the better choice for each person?",
    guidance: [
      'Check that mutual cooperation really is better for both than mutual defection.',
      'Consider rules, reputation, repetition, and communication as ways to change payoffs.',
    ],
  },
  keyTakeaways: [
    'A strategic situation is described by players, strategies, and payoffs.',
    "In the one-shot Prisoner's Dilemma, defecting is each player's dominant strategy.",
    'Mutual defection is worse for both than mutual cooperation: individual and collective rationality diverge.',
    'The structure requires T > R > P > S; not every conflict has this structure.',
    "Repetition can make cooperation sustainable, as in Axelrod's tournaments.",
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
      id: 'axelrod-1984',
      authorOrOrganization: 'Axelrod, R.',
      title: 'The Evolution of Cooperation',
      publicationYear: 1984,
      publishedIn: 'Basic Books',
      sourceType: 'book',
    },
    {
      id: 'osborne-2004',
      authorOrOrganization: 'Osborne, M. J.',
      title: 'An Introduction to Game Theory',
      publicationYear: 2004,
      publishedIn: 'Oxford University Press',
      sourceType: 'book',
    },
    {
      id: 'kuhn-sep',
      authorOrOrganization: 'Kuhn, S.',
      title: "Prisoner's Dilemma",
      publishedIn: 'Stanford Encyclopedia of Philosophy',
      sourceType: 'reference',
      url: 'https://plato.stanford.edu/entries/prisoner-dilemma/',
    },
    {
      id: 'poundstone-1992',
      authorOrOrganization: 'Poundstone, W.',
      title: "Prisoner's Dilemma",
      publicationYear: 1992,
      publishedIn: 'Doubleday',
      sourceType: 'book',
    },
  ],
  glossary: [
    {
      term: 'Payoff',
      definition: 'The outcome a player receives for a combination of choices.',
      indonesianNote: 'Imbalan / hasil yang diterima pemain.',
    },
    {
      term: 'Dominant strategy',
      definition:
        'A strategy that gives a better outcome whatever the other player does.',
      indonesianNote: 'Strategi dominan.',
    },
    {
      term: 'Cooperate',
      definition:
        'In this game: the choice that helps the joint outcome (staying silent).',
      indonesianNote: 'Bekerja sama.',
    },
    {
      term: 'Defect',
      definition:
        'In this game: the choice that serves yourself at the other’s expense (confessing).',
      indonesianNote: 'Membelot / berkhianat.',
    },
    {
      term: 'Equilibrium',
      definition:
        'A combination of choices where no player can do better by changing only their own choice.',
      indonesianNote: 'Keseimbangan (ekuilibrium).',
    },
  ],
}

export const questions: QuizQuestion[] = [
  {
    id: `${id}-q1`,
    lessonId: id,
    type: 'single-select',
    prompt:
      "In the one-shot Prisoner's Dilemma, what is each player's dominant strategy?",
    options: [
      {
        id: 'a',
        text: 'Stay silent (cooperate)',
        feedback: 'Staying silent is worse whatever the other does.',
      },
      {
        id: 'b',
        text: 'Confess (defect)',
        feedback: 'Correct: it is better in both cases.',
      },
      {
        id: 'c',
        text: 'Choose randomly',
        feedback: 'Randomising does not beat confessing here.',
      },
      {
        id: 'd',
        text: 'There is no dominant strategy',
        feedback: 'Confessing dominates in this game.',
      },
    ],
    correctOptionId: 'b',
    explanation:
      'Whatever the other player does, confessing gives fewer years, so it dominates.',
  },
  {
    id: `${id}-q2`,
    lessonId: id,
    type: 'true-false',
    statement:
      "In the one-shot Prisoner's Dilemma, both players defecting gives the best outcome for the pair.",
    correctValue: false,
    explanation:
      'Mutual cooperation is better for both; that gap is the dilemma.',
  },
  {
    id: `${id}-q3`,
    lessonId: id,
    type: 'single-select',
    prompt:
      "Which payoff ordering defines a Prisoner's Dilemma (T temptation, R reward, P punishment, S sucker)?",
    options: [
      {
        id: 'a',
        text: 'R > T > P > S',
        feedback: 'If R beats T, there is no temptation to defect.',
      },
      { id: 'b', text: 'T > R > P > S', feedback: 'Correct.' },
      {
        id: 'c',
        text: 'T > P > R > S',
        feedback:
          'Then mutual defection would beat mutual cooperation, so there is no dilemma.',
      },
      {
        id: 'd',
        text: 'S > P > R > T',
        feedback: 'This reverses the incentives entirely.',
      },
    ],
    correctOptionId: 'b',
    explanation:
      'Defecting tempts (T > R) and protects (P > S), yet mutual cooperation beats mutual defection (R > P).',
  },
  {
    id: `${id}-q4`,
    lessonId: id,
    type: 'multi-select',
    prompt:
      "Which conditions must hold for a situation to be a Prisoner's Dilemma?",
    options: [
      {
        id: 'a',
        text: 'Each player does better by defecting, whatever the other does.',
        feedback: 'Required: defection dominates.',
      },
      {
        id: 'b',
        text: 'Mutual cooperation is better for both than mutual defection.',
        feedback: 'Required: otherwise there is no dilemma.',
      },
      {
        id: 'c',
        text: 'The players must dislike each other.',
        feedback: 'Not required; the structure is about payoffs.',
      },
      {
        id: 'd',
        text: 'The players must be unable to talk.',
        feedback:
          'Not required; even with talk, the one-shot incentive to defect remains.',
      },
    ],
    correctOptionIds: ['a', 'b'],
    explanation:
      'The structure is defined by payoffs, not by feelings or by whether communication is possible.',
  },
  {
    id: `${id}-q5`,
    lessonId: id,
    type: 'single-select',
    prompt:
      "What does the Tit for Tat strategy do in a repeated Prisoner's Dilemma?",
    options: [
      { id: 'a', text: 'Always defects', feedback: 'That is "Always Defect".' },
      {
        id: 'b',
        text: "Cooperates first, then copies the other player's previous move",
        feedback: 'Correct.',
      },
      {
        id: 'c',
        text: 'Always cooperates',
        feedback: 'That is "Always Cooperate", which is easily exploited.',
      },
      {
        id: 'd',
        text: 'Defects first, then cooperates forever',
        feedback: 'Not Tit for Tat.',
      },
    ],
    correctOptionId: 'b',
    explanation: 'Tit for Tat is nice, retaliatory, forgiving, and clear.',
  },
  {
    id: `${id}-q6`,
    lessonId: id,
    type: 'true-false',
    statement:
      'Repeating the game can make cooperation sustainable because future consequences matter.',
    correctValue: true,
    explanation:
      "Defection today can be answered tomorrow, which changes each player's incentives.",
  },
]
