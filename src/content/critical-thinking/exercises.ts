import type { ReasoningExercise } from '../types'

// All scenarios are fictional and written for practice.
export const reasoningExercises: ReasoningExercise[] = [
  {
    id: 'ct-ex-remote-work-memo',
    version: 1,
    title: 'The remote-work memo',
    skill: 'Assumptions and inferences',
    summary:
      'A manager concludes that remote work reduced productivity. Separate facts, assumptions, and inference.',
    estimatedMinutes: 20,
    relatedLessonId: 'ct-facts-assumptions-inferences',
    rubricId: 'reasoning-v1',
    context: `*Fictional scenario.* In March, a software company allowed its engineers to work from home three days a week. In June, a manager sends this memo:

"Since the remote-work policy started, the number of code commits per engineer per week has fallen by 15%. Remote work is clearly reducing productivity. I recommend we return to five office days."

You also learn that the company merged two code repositories in April, and that a large project entered its testing phase in May.`,
    prompt:
      'Evaluate the memo. Identify the factual claims, the assumptions the conclusion depends on, and at least two alternative explanations. What would you need to know before agreeing with the recommendation?',
    guidance: [
      'Is "commits per week" a good measure of productivity? What does it miss?',
      'What else changed between March and June?',
      'What comparison would help: another team, another period, another measure?',
    ],
    modelResponse: `**Factual claims.** The policy began in March; commits per engineer per week fell by 15% by June (checkable from the repository logs).

**Inference.** Remote work reduced productivity, so the company should return to the office.

**Assumptions.**

- Commits are a good measure of productive work. But commit counts depend on habits (small versus large commits), on the type of work, and on tooling.
- Nothing else that affects commit counts changed in the same period.
- The decline is caused by working location rather than being normal variation.

**Alternative explanations.**

1. The April repository merge may have changed how commits are counted or how engineers commit.
2. A project in its testing phase usually produces fewer, larger changes than a project in active development.
3. Engineers may be spending more time on reviews, design, or documentation, which commits do not capture.

**What I would need.** Commit trends for the same months in previous years; data from a team that did not change its policy; other measures such as completed tasks, cycle time, and defects; and a check of whether the repository merge affected the metric. Only if the decline remains after these checks would the recommendation be well supported, and even then the effect would need to be weighed against benefits such as retention.`,
  },
  {
    id: 'ct-ex-supplement-ad',
    version: 1,
    title: 'The focus supplement advertisement',
    skill: 'Evaluating evidence',
    summary:
      'An advertisement uses testimonials and "clinically proven" language. Judge how strong its evidence is.',
    estimatedMinutes: 20,
    relatedLessonId: 'science-scientific-method',
    rubricId: 'reasoning-v1',
    context: `*Fictional scenario.* An online advertisement for a supplement called "FocusMax" says:

"Clinically proven to boost focus by 40%! 'I finished my thesis in two weeks,' says Anna, a student. 'My code has never been cleaner,' says Dev, a programmer. Join 50,000 happy customers. Brain science shows that FocusMax activates your neurons."

The advertisement does not link to any study.`,
    prompt:
      'How strong is the evidence that FocusMax improves focus? List each piece of evidence, explain its weaknesses, and describe what good evidence would look like.',
    guidance: [
      'What can testimonials show, and what can they not show?',
      'What would "clinically proven" need to mean to be convincing?',
      'Is "activates your neurons" a meaningful claim?',
    ],
    modelResponse: `**Evidence offered and its weaknesses.**

- *"Clinically proven, 40%."* No study is named, so the claim cannot be checked. We do not know who was tested, how focus was measured, whether there was a control group, or 40% of what.
- *Testimonials.* They are selected by the seller, cannot show what would have happened without the supplement, and other explanations (motivation, deadlines, coffee) are not ruled out. They show that some customers are satisfied, not that the product caused any effect.
- *50,000 customers.* Popularity is not evidence of effectiveness.
- *"Activates your neurons."* Neurons are active all the time; this phrase sounds scientific but makes no testable claim.

**What good evidence would look like.** A published, randomised, placebo-controlled trial with a pre-registered measure of attention, enough participants, blinding, and independent replication; ideally reported with effect sizes and side effects, and not funded only by the seller.

**Conclusion.** The advertisement gives no good reason to believe FocusMax improves focus. That does not prove it has no effect; it means the claim is unsupported.`,
  },
  {
    id: 'ct-ex-cafes-and-income',
    version: 1,
    title: 'Cafés and income',
    skill: 'Correlation and causation',
    summary:
      'A council wants to subsidise cafés to raise incomes. Examine the causal claim.',
    estimatedMinutes: 20,
    relatedLessonId: 'science-scientific-method',
    rubricId: 'reasoning-v1',
    context: `*Fictional scenario.* A city council analyses data from its 40 neighbourhoods. Neighbourhoods with more cafés per resident have higher average household incomes. A council member proposes: "Cafés clearly create prosperity. Let's subsidise new cafés in our poorest neighbourhoods to raise incomes there."`,
    prompt:
      'Does the data support the proposal? Explain at least two other ways the pattern could arise, and describe how the council could test whether cafés actually raise incomes.',
    guidance: [
      'Could the causal arrow point the other way?',
      'Could a third factor cause both?',
      'What kind of comparison or experiment would be more convincing?',
    ],
    modelResponse: `**What the data shows.** A correlation across neighbourhoods: more cafés per resident goes with higher average income. It does not show which causes which.

**Other explanations.**

1. **Reverse causation.** Cafés open where residents already have money to spend. Higher incomes attract cafés, not the other way round.
2. **Confounding.** A third factor, such as being near the city centre, good transport, or office jobs, could raise both incomes and the number of cafés.
3. **Composition.** Wealthier households may move into neighbourhoods that already have attractive amenities, which raises average income without raising anyone's pay.

**How to test.** Compare neighbourhoods before and after cafés open, against similar neighbourhoods where none opened; look for natural experiments (for example, cafés opened because of a zoning change unrelated to income); or run a small pilot with a comparison area and measure local employment and incomes over several years.

**Conclusion.** The data does not support the proposal as stated. Subsidising cafés might have other benefits, but expecting it to raise incomes rests on a causal claim the correlation cannot establish.`,
  },
  {
    id: 'ct-ex-stop-writing-tests',
    version: 1,
    title: '"We should stop writing tests"',
    skill: 'Argument structure and counterarguments',
    summary:
      'Reconstruct a colleague’s argument, evaluate it, and respond to its strongest version.',
    estimatedMinutes: 25,
    relatedLessonId: 'ct-facts-assumptions-inferences',
    rubricId: 'reasoning-v1',
    context: `*Fictional scenario.* In a retrospective, a team lead says:

"Last sprint we spent about a third of our time writing tests, we still shipped a bug to production, and we missed our deadline. Tests are slowing us down without protecting us. We should stop writing them and rely on manual checks before release."`,
    prompt:
      'Reconstruct the argument as a claim with reasons. Evaluate each reason. Then state the strongest version of the team lead’s concern (steelman it) and give your response.',
    guidance: [
      'Write the conclusion first, then list the reasons that support it.',
      'Does one bug show that tests provide no protection?',
      'What legitimate problem might sit behind the complaint?',
    ],
    modelResponse: `**Reconstruction.**

- Claim: the team should stop writing tests and rely on manual checks.
- Reason 1: tests took about a third of sprint time.
- Reason 2: a bug still reached production.
- Reason 3: the team missed its deadline.
- Hidden assumptions: tests caused the missed deadline; a test suite that misses one bug provides no protection; manual checks would catch as much at lower cost.

**Evaluation.** Reason 1 may be true but says nothing about benefits. Reason 2 is weak: no method catches every bug, and one escape does not show how many bugs the tests prevented. Reason 3 assumes tests were the cause; scope changes or estimates could explain the delay. The proposed alternative, manual checks, is untested and usually scales worse.

**Steelman.** The strongest version is: "Our current tests cost a lot relative to the protection they give. Some may be brittle or test the wrong things, and we did not plan time for them."

**Response.** That concern is reasonable and worth acting on, but it supports *improving* the test strategy rather than abandoning tests: review which tests caught real problems, remove or rewrite brittle ones, add a test for the bug that escaped, and include testing time in estimates. Then compare defect rates and time spent over the next few sprints.`,
  },
]
