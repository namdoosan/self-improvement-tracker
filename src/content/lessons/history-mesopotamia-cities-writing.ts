import type { Lesson, QuizQuestion } from '../types'

const id = 'history-mesopotamia-cities-writing'

export const lesson: Lesson = {
  id,
  version: 1,
  title: 'Mesopotamia: early cities and the development of writing',
  summary:
    'Why some of the first large cities grew on the plain between the Tigris and Euphrates, how writing began as record-keeping, and how historians separate evidence from interpretation.',
  track: 'history',
  level: 'Introductory',
  estimatedMinutes: 30,
  tags: ['ancient near east', 'urbanisation', 'writing', 'archaeology'],
  objectives: [
    'Explain how the environment of southern Mesopotamia both enabled and challenged settled life.',
    'Describe Uruk as an early urban centre and the kinds of evidence historians use for it.',
    'Explain how cuneiform developed from administrative record-keeping.',
    'Distinguish archaeological observations from interpretations of them.',
  ],
  introduction: `If you could visit southern Iraq around 3200 BCE, you would find something new in human history: settlements large enough that most residents could not personally know each other, with temples, specialised workers, and officials keeping track of grain, animals, and labour. Within a few centuries, those officials had developed one of the world's first writing systems.

This lesson connects the two developments. Writing did not appear to record stories or laws. The earliest texts we have are mostly lists and accounts: tools for running large institutions.`,
  sections: [
    {
      id: 'land',
      heading: 'The land between the rivers',
      bodyMarkdown: `"Mesopotamia" comes from Greek and means roughly "between the rivers", the Tigris and the Euphrates. The southern part of this region is a flat alluvial plain with very little rainfall. Farming there depended on **irrigation**: channelling river water to fields.

Irrigation made the plain highly productive for crops such as barley, but it brought problems:

- the rivers flooded at an awkward time of year for the main growing season, so water had to be managed;
- irrigation canals needed organised labour to dig and maintain;
- the plain lacked stone, metal ores, and good timber, so these had to be obtained through trade.

Historians often link these conditions to the growth of larger organisations that could coordinate labour, store surplus grain, and manage exchange. That link is an interpretation, though a widely shared one.`,
    },
    {
      id: 'uruk',
      heading: 'Uruk and the first cities',
      bodyMarkdown: `The period roughly between 4000 and 3100 BCE is named after **Uruk** (modern Warka), which became one of the largest settlements of its time. Archaeologists have excavated monumental buildings in its central precincts, evidence of specialised crafts, and administrative objects such as seals.

How many people lived there? Estimates vary widely because they depend on assumptions about settled area and housing density; figures in the tens of thousands are commonly cited for the late fourth and early third millennium BCE. This is a good example of a number that sounds factual but rests on interpretation.

One famous puzzle is the **bevelled-rim bowl**: a crude, mass-produced bowl found in enormous numbers at Uruk-period sites. The observation is secure. What the bowls were for is debated: proposals include standard containers for distributing rations to workers, moulds for baking bread, and other uses.`,
      examples: [
        `**Evidence versus interpretation.** "Thousands of similar bevelled-rim bowls have been found" is an observation. "They were used to pay workers in grain" is an interpretation that fits some of the evidence. Good historical writing signals which is which.`,
      ],
    },
    {
      id: 'tokens-tablets',
      heading: 'From counting to writing',
      bodyMarkdown: `The earliest Mesopotamian texts, from Uruk around 3300–3100 BCE, are known as **proto-cuneiform**. They are clay tablets with signs pressed or drawn into them. The large majority are administrative: records of grain, livestock, textiles, and workers. Many of the rest are standardised word lists, which scholars think were used to train scribes.

How did people get from no writing to tablets? One influential hypothesis, developed by Denise Schmandt-Besserat, starts with small clay **tokens** of different shapes that had been used for thousands of years to count goods. At some point, tokens were sealed inside hollow clay envelopes (*bullae*), and impressions of them were made on the outside. Later, impressed signs on flat tablets replaced the tokens themselves.

The token hypothesis is widely discussed and supported by real finds of tokens and envelopes. Some scholars question how direct the path from tokens to writing was, so treat it as a strong hypothesis rather than a settled fact.`,
    },
    {
      id: 'cuneiform',
      heading: 'Cuneiform develops',
      bodyMarkdown: `Over the following centuries the signs changed. Scribes pressed a cut reed **stylus** into wet clay, producing wedge-shaped marks; "cuneiform" comes from the Latin *cuneus*, meaning wedge. Signs became more abstract and could stand for words, syllables, or sounds.

Cuneiform was used to write **Sumerian**, and later **Akkadian** and several other languages of the region. It remained in use for roughly three thousand years, with the latest known texts dating to around the first century CE.

Literature came much later than accounting. Versions of stories about Gilgamesh, for example, are known from tablets written many centuries after the first administrative records.`,
      examples: [
        `**Reading an early record.** A typical early tablet might combine number signs with a sign for barley and a sign for an institution or official. Its meaning is closer to "a receipt for this much barley, delivered to this office" than to a sentence or a story.`,
      ],
    },
    {
      id: 'elsewhere',
      heading: 'Writing elsewhere',
      bodyMarkdown: `Mesopotamia was not the only place where writing emerged. Egyptian hieroglyphic writing appears at a broadly similar time, and whether it developed independently or with some influence is debated. Writing in China (on Shang-period oracle bones, around 1200 BCE) and in Mesoamerica is generally regarded as independent invention.

Comparing these cases helps avoid a single-origin story. Different societies developed writing for different purposes, including administration, ritual, and recording the words of rulers.`,
    },
  ],
  caseStudy: {
    title: 'The bevelled-rim bowl puzzle',
    context: `Excavators find thousands of crude, similar-sized bowls at Uruk-period sites, often discarded in large piles. They are cheap to make and appear to have been used once or a few times.`,
    prompt: `Propose two different explanations for what the bowls were used for. For each explanation, describe one piece of evidence that would make it more likely, and one that would make it less likely.`,
  },
  criticalThinkingPrompt: {
    prompt:
      'Why might the first uses of writing have been accounting rather than storytelling? What does this suggest about the relationship between large institutions and new technologies, including ones you use at work?',
    guidance: [
      'Think about what problem record-keeping solves when people cannot all know each other.',
      'Consider who would have paid for scribes and their training.',
    ],
  },
  keyTakeaways: [
    'Farming on the southern Mesopotamian plain depended on irrigation, which required organised labour.',
    'Uruk was one of the earliest large cities; population figures are estimates resting on assumptions.',
    'The earliest proto-cuneiform texts are mostly administrative records and scribal word lists.',
    'The token hypothesis is an influential but debated explanation for how writing emerged.',
    'Writing also developed in other regions; the Mesopotamian case is one of several.',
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
      id: 'vandemieroop-2016',
      authorOrOrganization: 'Van De Mieroop, M.',
      title: 'A History of the Ancient Near East, ca. 3000–323 BC (3rd ed.)',
      publicationYear: 2016,
      publishedIn: 'Wiley-Blackwell',
      sourceType: 'book',
    },
    {
      id: 'postgate-1992',
      authorOrOrganization: 'Postgate, J. N.',
      title: 'Early Mesopotamia: Society and Economy at the Dawn of History',
      publicationYear: 1992,
      publishedIn: 'Routledge',
      sourceType: 'book',
    },
    {
      id: 'nissen-1993',
      authorOrOrganization: 'Nissen, H. J., Damerow, P., & Englund, R. K.',
      title:
        'Archaic Bookkeeping: Early Writing and Techniques of Economic Administration in the Ancient Near East',
      publicationYear: 1993,
      publishedIn: 'University of Chicago Press',
      sourceType: 'book',
    },
    {
      id: 'schmandt-besserat-1996',
      authorOrOrganization: 'Schmandt-Besserat, D.',
      title: 'How Writing Came About',
      publicationYear: 1996,
      publishedIn: 'University of Texas Press',
      sourceType: 'book',
    },
  ],
  glossary: [
    {
      term: 'Cuneiform',
      definition:
        'A writing system made of wedge-shaped marks pressed into clay.',
      indonesianNote: 'Kuneiform / aksara paku.',
    },
    {
      term: 'Irrigation',
      definition:
        'Supplying water to farmland through channels rather than relying on rain.',
      indonesianNote: 'Irigasi / pengairan.',
    },
    {
      term: 'Scribe',
      definition: 'A person trained to write and keep records.',
      indonesianNote: 'Juru tulis.',
    },
    {
      term: 'City-state',
      definition: 'A city that governs itself and its surrounding territory.',
      indonesianNote: 'Negara-kota.',
    },
    {
      term: 'Hypothesis (historical)',
      definition:
        'A proposed explanation of the past that fits evidence but could be revised.',
      indonesianNote: 'Hipotesis: dugaan penjelasan yang masih dapat direvisi.',
    },
  ],
}

export const questions: QuizQuestion[] = [
  {
    id: `${id}-q1`,
    lessonId: id,
    type: 'single-select',
    prompt: 'Why was irrigation essential for farming in southern Mesopotamia?',
    options: [
      {
        id: 'a',
        text: 'Rainfall was too low for reliable crops.',
        feedback: 'Correct: farming depended on river water.',
      },
      {
        id: 'b',
        text: 'The soil was frozen most of the year.',
        feedback: 'The region is hot, not frozen.',
      },
      {
        id: 'c',
        text: 'Religious law forbade using rainwater.',
        feedback: 'There is no evidence for this.',
      },
      {
        id: 'd',
        text: 'The rivers were too salty to drink.',
        feedback: 'This does not explain the need for irrigation.',
      },
    ],
    correctOptionId: 'a',
    explanation:
      'The southern plain gets very little rain, so crops depended on channelled river water.',
  },
  {
    id: `${id}-q2`,
    lessonId: id,
    type: 'single-select',
    prompt: 'What were most of the earliest proto-cuneiform texts from Uruk?',
    options: [
      {
        id: 'a',
        text: 'Epic poems',
        feedback: 'Literature appears much later.',
      },
      {
        id: 'b',
        text: 'Administrative records of goods and labour',
        feedback: 'Correct.',
      },
      {
        id: 'c',
        text: 'Law codes',
        feedback: 'Famous law codes come much later.',
      },
      {
        id: 'd',
        text: 'Personal letters',
        feedback: 'Not typical of the earliest texts.',
      },
    ],
    correctOptionId: 'b',
    explanation:
      'The large majority of archaic texts record goods, animals, and workers; many others are scribal word lists.',
  },
  {
    id: `${id}-q3`,
    lessonId: id,
    type: 'true-false',
    statement: 'Cuneiform was used only to write the Sumerian language.',
    correctValue: false,
    explanation:
      'It was adapted for Akkadian and several other languages over about three thousand years.',
  },
  {
    id: `${id}-q4`,
    lessonId: id,
    type: 'multi-select',
    prompt:
      'Select every statement that is an interpretation (hypothesis) rather than a direct archaeological observation.',
    options: [
      {
        id: 'a',
        text: 'Bevelled-rim bowls were used to distribute rations to workers.',
        feedback: 'An interpretation of what the bowls were for.',
      },
      {
        id: 'b',
        text: 'Thousands of bevelled-rim bowls have been found at Uruk-period sites.',
        feedback: 'An observation from excavation.',
      },
      {
        id: 'c',
        text: 'Clay tokens were the precursors of writing.',
        feedback: 'A hypothesis connecting the finds.',
      },
      {
        id: 'd',
        text: 'Hollow clay envelopes containing tokens have been excavated.',
        feedback: 'An observation.',
      },
    ],
    correctOptionIds: ['a', 'c'],
    explanation:
      'Finds are observations; explanations of their purpose or historical role are interpretations.',
  },
  {
    id: `${id}-q5`,
    lessonId: id,
    type: 'single-select',
    prompt: 'How did cuneiform signs get their wedge shape?',
    options: [
      {
        id: 'a',
        text: 'They were painted with brushes on papyrus.',
        feedback: 'That describes other writing traditions.',
      },
      {
        id: 'b',
        text: 'A cut reed stylus was pressed into wet clay.',
        feedback: 'Correct.',
      },
      {
        id: 'c',
        text: 'They were carved into wood with metal knives.',
        feedback: 'Clay was the main medium.',
      },
      {
        id: 'd',
        text: 'They were copied from Egyptian hieroglyphs.',
        feedback: 'The shape comes from the writing tool and medium.',
      },
    ],
    correctOptionId: 'b',
    explanation:
      'The reed stylus produced wedge-shaped impressions; "cuneus" is Latin for wedge.',
  },
  {
    id: `${id}-q6`,
    lessonId: id,
    type: 'true-false',
    statement:
      'Writing is known to have been invented only once, in Mesopotamia, and to have spread from there.',
    correctValue: false,
    explanation:
      'Writing in China and Mesoamerica is generally regarded as independent; the Egyptian case is debated.',
  },
]
