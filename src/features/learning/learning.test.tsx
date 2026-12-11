import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { techTopics } from '@/content/tech/topics'
import { db } from '@/database/db'
import { renderApp } from '@/test/render'

describe('Knowledge Academy', () => {
  it('starts the journey and recommends Day 1, with planned days labelled', async () => {
    const { user } = renderApp('/knowledge')
    await user.click(await screen.findByRole('button', { name: 'Start' }))

    expect(await screen.findByText(/Today · Day 1 of 90/)).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: /Open today’s lesson/ }),
    ).toHaveAttribute('href', '/knowledge/ct-facts-assumptions-inferences')
    const day8 = screen.getByText('Day 8').closest('li')!
    expect(within(day8).getByText('Planned')).toBeInTheDocument()
    expect(within(day8).queryByRole('link')).not.toBeInTheDocument()
  })
})

describe('Lesson reader', () => {
  it('renders every lesson part and saves progress, response, and completion', async () => {
    const first = renderApp('/knowledge/ct-facts-assumptions-inferences')
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Facts, interpretations, assumptions, and inferences',
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: /What you will be able to do/ }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Finding hidden assumptions' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: /Case study/ }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Key takeaways' }),
    ).toBeInTheDocument()
    expect(screen.getByText(/Asumsi \/ anggapan dasar/)).toHaveAttribute(
      'lang',
      'id',
    )
    expect(screen.getByRole('link', { name: /Open source/ })).toHaveAttribute(
      'rel',
      'noopener noreferrer',
    )

    await waitFor(async () =>
      expect(
        await db.lessonProgress.get('ct-facts-assumptions-inferences'),
      ).toMatchObject({ status: 'in-progress' }),
    )

    await first.user.type(
      await screen.findByLabelText(/Your response/),
      'Facts: no reply since 10:00.',
    )
    await first.user.click(
      screen.getByRole('button', { name: 'Save response' }),
    )
    expect(await screen.findByText('Saved on this device.')).toBeInTheDocument()

    await first.user.click(
      screen.getByRole('radio', { name: 'Somewhat confident' }),
    )
    await first.user.click(
      screen.getByRole('button', { name: 'Mark as complete' }),
    )
    expect(
      await screen.findByRole('heading', { name: 'Completed' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Next: Day 2/ })).toHaveAttribute(
      'href',
      '/knowledge/neuro-brain-neurons-learning',
    )

    first.unmount()
    renderApp('/knowledge/ct-facts-assumptions-inferences')
    expect(
      await screen.findByRole('heading', { name: 'Completed' }),
    ).toBeInTheDocument()
    expect(await screen.findByLabelText(/Your response/)).toHaveValue(
      'Facts: no reply since 10:00.',
    )
    expect(
      screen.getByRole('radio', { name: 'Somewhat confident' }),
    ).toBeChecked()
  })

  it('labels a planned day instead of showing filler', async () => {
    renderApp('/knowledge/planned-day-08')
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /Building an argument/,
      }),
    ).toBeInTheDocument()
    expect(screen.getByText(/has not been written yet/)).toBeInTheDocument()
  })

  it('shows not found for unknown lesson IDs', async () => {
    renderApp('/knowledge/does-not-exist')
    expect(
      await screen.findByRole('heading', { name: 'Page not found' }),
    ).toBeInTheDocument()
  })
})

describe('Weekly review', () => {
  it('requires recall ratings for every lesson before completion', async () => {
    const { user } = renderApp('/knowledge/review-week-01')
    const complete = await screen.findByRole('button', {
      name: 'Mark as complete',
    })
    expect(complete).toBeDisabled()
    expect(screen.getByText(/0 of 6 rated/)).toBeInTheDocument()

    const checks = screen.getAllByRole('button', {
      name: 'Check against key takeaways',
    })
    for (let i = 0; i < checks.length; i++) {
      await user.click(
        screen.getAllByRole('button', {
          name: 'Check against key takeaways',
        })[0],
      )
      await user.click(screen.getAllByRole('radio', { name: 'Partly' })[i])
    }
    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: 'Mark as complete' }),
      ).toBeEnabled(),
    )
    await user.click(screen.getByRole('button', { name: 'Mark as complete' }))
    expect(
      await screen.findByRole('heading', { name: 'Completed' }),
    ).toBeInTheDocument()
  })
})

describe('Tech Academy', () => {
  it('lists topics with search terms, logs time, and marks a topic done', async () => {
    const { user } = renderApp('/tech')
    expect(
      await screen.findByRole('heading', { name: 'TypeScript' }),
    ).toBeInTheDocument()
    expect(screen.queryByText(/quiz/i)).not.toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: 'Log time for TypeScript' }),
    )
    const hours = screen.getByLabelText('Hours')
    await user.clear(hours)
    await user.type(hours, '2.5')
    await user.click(screen.getByRole('button', { name: 'Save time' }))
    const card = screen
      .getByRole('heading', { name: 'TypeScript' })
      .closest('li')!
    expect(await within(card).findByText('2.5 h')).toBeInTheDocument()
    expect(within(card).getByText('In progress')).toBeInTheDocument()

    await user.click(
      within(card).getByRole('button', { name: 'Mark as done: TypeScript' }),
    )
    expect(await within(card).findByText('Done')).toBeInTheDocument()
    await waitFor(async () => expect(await db.xpTransactions.count()).toBe(1))
  })
})

describe('Learn hub', () => {
  it('filters by category and search, and shows real progress', async () => {
    await db.techTopicProgress.add({
      topicId: techTopics[0].id,
      status: 'done',
      startedAt: '',
      updatedAt: '',
    })
    const { user } = renderApp('/learn')
    expect(
      await screen.findByText(`1 of ${techTopics.length} topics done`),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('radio', { name: 'Skills' }))
    const main = screen.getByRole('main')
    expect(
      within(main).getByRole('link', { name: /English Lab/ }),
    ).toBeInTheDocument()
    expect(
      within(main).queryByRole('link', { name: /Tech Academy/ }),
    ).not.toBeInTheDocument()

    await user.click(screen.getByRole('radio', { name: 'All' }))
    await user.type(
      screen.getByRole('searchbox', { name: 'Search learning areas' }),
      'flashcards',
    )
    expect(
      within(main).getAllByRole('link', { name: /Memory Training/ }),
    ).toHaveLength(1)
    expect(
      within(main).queryByRole('link', { name: /English Lab/ }),
    ).not.toBeInTheDocument()
  })
})
