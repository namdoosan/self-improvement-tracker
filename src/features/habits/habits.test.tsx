import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { db } from '@/database/db'
import { toLocalDateKey } from '@/lib/date'
import { renderApp } from '@/test/render'

const today = () => toLocalDateKey(new Date())

describe('Water', () => {
  it('adds glasses, undoes one, and changes the goal for today only', async () => {
    await db.waterLogs.add({
      localDate: '2000-01-01',
      glasses: 2,
      goal: 6,
      updatedAt: '',
    })
    const { user } = renderApp('/habits/water')
    const add = await screen.findByRole('button', { name: '1 Glass' })
    await user.click(add)
    await waitFor(() => expect(add).toBeEnabled())
    await user.click(add)
    await waitFor(async () =>
      expect(await db.waterLogs.get(today())).toMatchObject({
        glasses: 2,
        goal: 8,
      }),
    )
    await user.click(screen.getByRole('button', { name: 'Undo last glass' }))
    await waitFor(async () =>
      expect((await db.waterLogs.get(today()))?.glasses).toBe(1),
    )

    await user.click(screen.getByRole('button', { name: 'Change goal' }))
    const goal = screen.getByLabelText('Glasses per day')
    await user.clear(goal)
    await user.type(goal, '0')
    await user.click(screen.getByRole('button', { name: 'Save goal' }))
    expect(
      await screen.findByText(/whole number from 1 to 20/),
    ).toBeInTheDocument()
    await user.clear(goal)
    await user.type(goal, '10')
    await user.click(screen.getByRole('button', { name: 'Save goal' }))
    expect(
      await screen.findByText(
        (_, el) =>
          el?.tagName === 'OUTPUT' &&
          /^1\s*\/ 10 glasses today$/.test(el.textContent ?? ''),
      ),
    ).toBeInTheDocument()
    // Past days keep the goal they had.
    expect((await db.waterLogs.get('2000-01-01'))?.goal).toBe(6)
  })
})

describe('Mood check-in', () => {
  it('saves one mood per day and edits it instead of adding another', async () => {
    const { user } = renderApp('/habits/mood')
    const save = await screen.findByRole('button', { name: 'Save mood' })
    expect(save).toBeDisabled()
    await user.click(screen.getByRole('radio', { name: /Tired/ }))
    await user.type(screen.getByLabelText(/Note/), 'Long day')
    await user.click(save)
    expect(await screen.findByText(/Saved: Tired/)).toBeInTheDocument()

    await user.click(screen.getByRole('radio', { name: /Grateful/ }))
    await user.click(screen.getByRole('button', { name: 'Update mood' }))
    await waitFor(async () => {
      const logs = await db.moodLogs.toArray()
      expect(logs).toHaveLength(1)
      expect(logs[0]).toMatchObject({ mood: 'grateful', note: 'Long day' })
    })
  })

  it('still shows check-ins recorded with the old mood scale', async () => {
    await db.moodLogs.add({
      id: 'old',
      localDate: today(),
      mood: 'low-energy',
      createdAt: '',
    })
    renderApp('/habits/mood')
    expect(await screen.findByText('Low energy')).toBeInTheDocument()
    // Not one of the eight new moods, so nothing is preselected.
    expect(screen.getByRole('button', { name: 'Update mood' })).toBeDisabled()
  })
})

describe('Sleep', () => {
  it('computes the duration across midnight and saves the night', async () => {
    const { user } = renderApp('/habits/sleep')
    const bed = await screen.findByLabelText('Bedtime')
    await user.clear(bed)
    await user.type(bed, '22:45')
    const wake = screen.getByLabelText('Wake-up time')
    await user.clear(wake)
    await user.type(wake, '06:15')
    expect(screen.getByText('Duration: 7h 30m')).toBeInTheDocument()
    await user.click(screen.getByRole('radio', { name: '4' }))
    await user.click(screen.getByRole('button', { name: 'Save sleep log' }))
    await waitFor(async () =>
      expect(await db.sleepLogs.get(today())).toMatchObject({
        durationMinutes: 450,
        quality: 4,
      }),
    )
    expect(
      await screen.findByText(/Good sleep · 22:45–06:15/),
    ).toBeInTheDocument()
  })
})

describe('Period tracker', () => {
  it('logs a period, shows an estimate with its caveat, and rejects overlaps', async () => {
    await db.periodLogs.add({
      id: 'p1',
      startDate: '2026-01-01',
      endDate: '2026-01-05',
      flow: 'medium',
      symptoms: [],
      createdAt: '',
      updatedAt: '',
    })
    const { user } = renderApp('/habits/period')
    expect(
      await screen.findByText(/must not be used as contraception/),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Log period' }))
    const dialog = await screen.findByRole('dialog', { name: 'Log period' })
    const start = within(dialog).getByLabelText('Start date')
    await user.clear(start)
    await user.type(start, '2026-01-03')
    await user.click(within(dialog).getByRole('button', { name: 'Save' }))
    expect(await within(dialog).findByText(/overlap/)).toBeInTheDocument()

    await user.clear(start)
    await user.type(start, '2026-01-29')
    await user.click(within(dialog).getByRole('radio', { name: 'Heavy' }))
    await user.click(within(dialog).getByRole('checkbox', { name: /Cramps/ }))
    await user.click(within(dialog).getByRole('button', { name: 'Save' }))
    await waitFor(async () => expect(await db.periodLogs.count()).toBe(2))
    expect(
      await db.periodLogs.where('startDate').equals('2026-01-29').first(),
    ).toMatchObject({
      flow: 'heavy',
      symptoms: ['cramps'],
    })
    expect(
      await screen.findByText(/Based on your last 1 cycle/),
    ).toBeInTheDocument()
  })
})

describe('Habit Tracker overview', () => {
  it('counts trackers and habits, toggles a habit, and adds water from the row', async () => {
    const { user } = renderApp('/habits')
    const toggle = await screen.findByRole('button', {
      name: 'Reading: done today',
    })
    const status = screen.getByText(/^0 \/ \d+ done$/)
    await user.click(toggle)
    await waitFor(() => expect(toggle).toHaveAttribute('aria-pressed', 'true'))
    expect(status).toHaveTextContent(/^1 \/ \d+ done$/)

    await user.click(
      screen.getByRole('button', { name: 'Add a glass of water' }),
    )
    expect(await screen.findByText('1 / 8 glasses')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: '1 day streak' }),
    ).toBeInTheDocument()
  })
})
