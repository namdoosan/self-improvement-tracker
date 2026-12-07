import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { placementTest } from '@/content/english/placement'
import { db } from '@/database/db'
import { renderApp } from '@/test/render'

describe('Critical Thinking Lab', () => {
  it('keeps a draft, requires full self-review, then reveals the model response', async () => {
    const first = renderApp('/critical-thinking/ct-ex-cafes-and-income')
    const editor = await screen.findByLabelText(/Write your answer/)
    expect(
      screen.queryByText('One possible strong answer'),
    ).not.toBeInTheDocument()

    await first.user.click(editor)
    await first.user.paste(
      'Higher incomes may attract cafés, so the arrow could point the other way.',
    )
    await waitFor(async () =>
      expect(
        (await db.settings.get('reasoningDraft:ct-ex-cafes-and-income'))?.value,
      ).toMatch(/arrow/),
    )
    first.unmount()

    const { user } = renderApp('/critical-thinking/ct-ex-cafes-and-income')
    expect(await screen.findByLabelText(/Write your answer/)).toHaveValue(
      'Higher incomes may attract cafés, so the arrow could point the other way.',
    )
    await user.click(
      screen.getByRole('button', { name: 'Continue to self-review' }),
    )

    const save = screen.getByRole('button', {
      name: 'Save and show the model response',
    })
    expect(save).toBeDisabled()
    expect(
      screen.getByText(/There is no automated grading/),
    ).toBeInTheDocument()
    for (const group of screen.getAllByRole('group')) {
      await user.click(within(group).getAllByRole('radio')[2]) // score 3 on every dimension
    }
    await user.click(save)

    expect(
      await screen.findByRole('heading', {
        name: 'One possible strong answer',
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: /self-review 15 of 20/ }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Your previous responses' }),
    ).toBeInTheDocument()
    expect(await db.reasoningResponses.count()).toBe(1)
    expect(
      await db.settings.get('reasoningDraft:ct-ex-cafes-and-income'),
    ).toBeUndefined()
  })
})

describe('English placement', () => {
  it('stores an estimated stage that the English Lab shows and that can be changed manually', async () => {
    const page = renderApp('/english/placement')
    await screen.findByRole('heading', { name: 'Reading' })
    for (const item of placementTest.items) {
      const correct = item.question.options.find(
        (o) => o.id === item.question.correctOptionId,
      )!.text
      const group = screen.getByRole('group', {
        name: `Question ${placementTest.items.indexOf(item) + 1}`,
      })
      await page.user.click(within(group).getByRole('radio', { name: correct }))
    }
    expect(screen.queryByText(/I’m not sure/)).not.toBeInTheDocument()
    await page.user.click(
      screen.getByRole('button', { name: 'See my estimated stage' }),
    )

    expect(
      await screen.findByRole('heading', {
        name: /Estimated starting stage: C1/,
      }),
    ).toBeInTheDocument()
    expect(screen.getByText(/You can retake from/)).toBeInTheDocument()
    page.unmount()

    const lab = renderApp('/english')
    expect(
      await screen.findByRole('heading', { name: 'C1 · Advanced' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/Estimated from your placement assessment/),
    ).toBeInTheDocument()
    expect(screen.getByText(/not an official certificate/)).toBeInTheDocument()

    await lab.user.selectOptions(
      screen.getByLabelText('Or choose a stage yourself'),
      'B1',
    )
    await lab.user.click(screen.getByRole('button', { name: 'Set stage' }))
    expect(
      await screen.findByRole('heading', { name: 'B1 · Intermediate' }),
    ).toBeInTheDocument()
    expect(screen.getByText(/Chosen by you/)).toBeInTheDocument()
  }, 20_000) // answers all 22 placement questions
})

describe('English activities', () => {
  it('counts words and saves the checklist for writing practice', async () => {
    const { user } = renderApp('/english/en-writing-b2-ai-code-review')
    const text = await screen.findByLabelText(/Your text/)
    await user.type(text, 'AI tools should support, not replace, human review.')
    expect(
      screen.getByText(/8 words · target 180–250 \(below the range\)/),
    ).toBeInTheDocument()

    await user.click(
      screen.getByRole('checkbox', { name: /My position is clear/ }),
    )
    await waitFor(async () =>
      expect(
        (await db.lessonProgress.get('en-writing-b2-ai-code-review'))
          ?.checklist,
      ).toEqual(['My position is clear in the first sentence.']),
    )
  })

  it('runs the speaking timer through planning and speaking', async () => {
    const { user } = renderApp('/english/en-speaking-b1-explain-bug')
    await user.click(
      await screen.findByRole('button', { name: 'Start planning' }),
    )
    expect(screen.getByText(/Planning: make notes/)).toBeInTheDocument()
    expect(screen.getByRole('timer')).toHaveAccessibleName(
      /^(1:00|0:5\d) remaining$/,
    )
    await user.click(screen.getByRole('button', { name: 'Start speaking now' }))
    expect(screen.getByText(/Speaking: talk out loud now/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Stop' }))
    expect(screen.getByText(/Time is up/)).toBeInTheDocument()
  })

  it('queues vocabulary cards and makes the activity questions eligible for the daily assessment', async () => {
    renderApp('/english/en-vocab-b1-meetings')
    expect(await screen.findByText('stakeholder')).toBeInTheDocument()
    await waitFor(async () =>
      expect(
        await db.reviewSchedules.where('itemType').equals('flashcard').count(),
      ).toBe(8),
    )
    expect(await db.lessonProgress.get('en-vocab-b1-meetings')).toMatchObject({
      status: 'in-progress',
    })
  })
})
