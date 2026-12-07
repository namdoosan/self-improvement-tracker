import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { db } from '@/database/db'
import { completeLesson } from '@/database/repositories/lessonRepository'
import { setRoutineStatus } from '@/database/repositories/routineRepository'
import { toLocalDateKey } from '@/lib/date'
import { renderApp } from '@/test/render'

const today = toLocalDateKey(new Date())

describe('Progress & Analytics', () => {
  it('shows an onboarding empty state instead of fake numbers when nothing is recorded', async () => {
    renderApp('/progress')
    expect(
      await screen.findByRole('heading', { name: 'No activity recorded yet' }),
    ).toBeInTheDocument()
    expect(screen.queryByText('Total XP')).not.toBeInTheDocument()
  })

  it('reflects real activity: XP, level, lessons by track, and persisted achievements', async () => {
    await completeLesson('ct-facts-assumptions-inferences', 'high', today)
    await setRoutineStatus('default-full-knowledge', today, 'completed')
    renderApp('/progress')

    const xpTile = (await screen.findByText('Total XP')).parentElement!
    expect(within(xpTile).getByText('25')).toBeInTheDocument()
    expect(
      within(xpTile).getByText(/Level 1 · Getting started/),
    ).toBeInTheDocument()
    expect(screen.getByText(/75 XP to level 2/)).toBeInTheDocument()

    const tracks = screen.getByRole('table', {
      name: 'Completed lessons per track',
    })
    expect(
      within(
        within(tracks).getByRole('row', { name: /Critical Thinking/ }),
      ).getByText('1 of 1'),
    ).toBeInTheDocument()

    await waitFor(async () =>
      expect(await db.achievementUnlocks.get('first-lesson')).toBeDefined(),
    )
    expect(
      await screen.findByText(/Complete your first lesson\. Unlocked/),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/not measures of intelligence or ability/),
    ).toBeInTheDocument()

    // Days before the first recorded routine activity are not counted as missed:
    // only today's 7 or 8 scheduled items count, not the whole week.
    const routineWeek = screen.getByText(
      'Routine completion, 7 days',
    ).parentElement!
    expect(
      within(routineWeek).getByText(/^1 of [78] items$/),
    ).toBeInTheDocument()
    // Finishing a lesson schedules it but is not itself a recall.
    expect(await db.reviewEvents.count()).toBe(0)
  })

  it('updates the dashboard week summary from stored records', async () => {
    renderApp('/')
    expect(
      await screen.findByText(/Your weekly summary appears here/),
    ).toBeInTheDocument()
    await completeLesson('neuro-brain-neurons-learning', 'medium', today)
    const tile = (await screen.findByText('Lessons completed')).parentElement!
    expect(within(tile).getByText('1')).toBeInTheDocument()
  })
})
