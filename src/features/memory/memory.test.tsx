import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { getQuestion } from '@/content'
import { db } from '@/database/db'
import { startLesson } from '@/database/repositories/lessonRepository'
import { renderApp } from '@/test/render'

describe('Daily assessment', () => {
  it('explains how to unlock questions when no lesson has been opened', async () => {
    renderApp('/memory/assessment')
    expect(
      await screen.findByRole('heading', {
        name: 'No questions available yet',
      }),
    ).toBeInTheDocument()
  })

  it('serves 10 questions, hides answers until submission, resumes after reload, and stores the attempt', async () => {
    await startLesson('ct-facts-assumptions-inferences')
    await startLesson('econ-prisoners-dilemma')
    const first = renderApp('/memory/assessment')

    const questions = await screen.findAllByRole('group', {
      name: /^Question \d+/,
    })
    expect(questions).toHaveLength(10)
    expect(screen.queryByText(/Correct answer/)).not.toBeInTheDocument()
    expect(screen.queryByText(/Explanation:/)).not.toBeInTheDocument()

    // Answer the first question, then "reload".
    // Questions are shuffled: the first may be single-select/true-false (radios) or multi-select.
    const firstOption =
      within(questions[0]).queryAllByRole('radio')[0] ??
      within(questions[0]).getAllByRole('checkbox')[0]
    await first.user.click(firstOption)
    await waitFor(async () =>
      expect((await db.settings.get('quizDraft:daily'))?.value).toBeTruthy(),
    )
    first.unmount()

    const second = renderApp('/memory/assessment')
    expect(await screen.findByText(/1 of 10 answered/)).toBeInTheDocument()

    await second.user.click(
      screen.getByRole('button', { name: 'Submit answers' }),
    )
    expect(screen.getByRole('alert')).toHaveTextContent(
      '9 questions are unanswered',
    )
    await second.user.click(
      screen.getByRole('button', { name: 'Submit anyway' }),
    )

    expect(
      await screen.findByRole('heading', { name: /of 10 correct/ }),
    ).toBeInTheDocument()
    expect(screen.getAllByText(/Explanation:/)).toHaveLength(10)
    expect(screen.getAllByText(/Correct answer/).length).toBeGreaterThanOrEqual(
      10,
    )
    expect(await db.quizAttempts.count()).toBe(1)
    expect(
      await db.reviewSchedules.where('itemType').equals('question').count(),
    ).toBe(10)
  })
})

describe('Lesson quiz', () => {
  it('scores a fully correct quiz', async () => {
    const { user } = renderApp('/memory/quiz/econ-prisoners-dilemma')
    const groups = await screen.findAllByRole('group', {
      name: /^Question \d+/,
    })
    const ids = ['q1', 'q2', 'q3', 'q4', 'q5', 'q6'].map((n) =>
      getQuestion(`econ-prisoners-dilemma-${n}`)!,
    )

    for (const [index, question] of ids.entries()) {
      const group = groups[index]
      if (question.type === 'true-false') {
        await user.click(
          within(group).getByRole('radio', {
            name: question.correctValue ? 'True' : 'False',
          }),
        )
      } else if (question.type === 'single-select') {
        const text = question.options.find(
          (o) => o.id === question.correctOptionId,
        )!.text
        await user.click(within(group).getByRole('radio', { name: text }))
      } else {
        for (const id of question.correctOptionIds) {
          await user.click(
            within(group).getByRole('checkbox', {
              name: question.options.find((o) => o.id === id)!.text,
            }),
          )
        }
      }
    }
    await user.click(screen.getByRole('button', { name: 'Submit answers' }))
    expect(
      await screen.findByRole('heading', { name: /6 of 6 correct/ }),
    ).toBeInTheDocument()
    expect(screen.queryByText('Concepts to revisit')).not.toBeInTheDocument()
  })
})

describe('Review queue', () => {
  it('queues glossary cards when a lesson is opened and moves graded cards out', async () => {
    const lesson = renderApp('/knowledge/ct-facts-assumptions-inferences')
    await screen.findByRole('heading', { level: 1 })
    await waitFor(async () => expect(await db.reviewSchedules.count()).toBe(5))
    lesson.unmount()

    const { user } = renderApp('/memory')
    expect(
      await screen.findByRole('heading', { name: '5 items due' }),
    ).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Start review' }))

    await user.click(await screen.findByRole('button', { name: 'Show answer' }))
    await user.click(screen.getByRole('button', { name: /^Good/ }))
    expect(await screen.findByText('Item 2 of 5')).toBeInTheDocument()
    await user.click(await screen.findByRole('button', { name: 'Show answer' }))
    await user.click(screen.getByRole('button', { name: /^Easy/ }))
    expect(await screen.findByText('Item 3 of 5')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'End session' }))
    expect(
      await screen.findByText(/Review session complete: 2 items reviewed/),
    ).toBeInTheDocument()
    expect(screen.getByText('Good 1 · Easy 1')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: '3 items due' }),
    ).toBeInTheDocument()
    // Easy gives the longest first gap.
    expect(
      (await db.reviewSchedules.toArray()).map((s) => s.intervalDays).sort(),
    ).toEqual([0, 0, 0, 3, 4])
  })
})

describe('Flashcards', () => {
  it('creates a card that is due today and can be deleted', async () => {
    const { user } = renderApp('/memory/flashcards')
    await user.click(await screen.findByRole('button', { name: 'New card' }))
    const dialog = await screen.findByRole('dialog', { name: 'New card' })
    await user.click(
      within(dialog).getByRole('button', { name: 'Create card' }),
    )
    expect(
      within(dialog).getByText('Enter the front of the card.'),
    ).toBeInTheDocument()

    await user.type(within(dialog).getByLabelText(/Front/), 'Base rate')
    await user.type(
      within(dialog).getByLabelText(/Back/),
      'How common something is before new evidence.',
    )
    await user.click(
      within(dialog).getByRole('button', { name: 'Create card' }),
    )
    expect(await screen.findByText('Base rate')).toBeInTheDocument()
    expect(screen.getByText('Due now')).toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: 'Delete card Base rate' }),
    )
    await user.click(
      within(
        await screen.findByRole('dialog', { name: 'Delete this card?' }),
      ).getByRole('button', { name: 'Delete card' }),
    )
    await waitFor(() =>
      expect(screen.queryByText('Base rate')).not.toBeInTheDocument(),
    )
    expect(await db.reviewSchedules.count()).toBe(0)
  })
})

describe('Dashboard', () => {
  it('shows the real number of due review items', async () => {
    await db.reviewSchedules.add({
      id: 'flashcard:x',
      itemType: 'flashcard',
      itemId: 'x',
      dueAt: '2000-01-01',
      intervalDays: 0,
      easeFactor: 2.5,
      repetitions: 0,
      lapses: 0,
    })
    renderApp('/')
    expect(
      await screen.findByText(
        (_, el) =>
          el?.tagName === 'P' &&
          el.textContent?.replace(/\s+/g, ' ').trim() === '1 item due today',
      ),
    ).toBeInTheDocument()
  })
})
