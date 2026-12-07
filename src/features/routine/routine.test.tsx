import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { db } from '@/database/db'
import { renderApp } from '@/test/render'

const heading = (name: string | RegExp) =>
  screen.findByRole('heading', { name })

describe('Today view', () => {
  it('marks an item done, persists it across a reload, and can undo', async () => {
    const first = renderApp('/routine')
    await first.user.click(
      await screen.findByRole('button', {
        name: 'Mark Knowledge Session as done',
      }),
    )
    expect(
      await screen.findByRole('button', {
        name: 'Undo status for Knowledge Session',
      }),
    ).toBeInTheDocument()
    expect(await db.routineLogs.count()).toBe(1)

    // Simulate a reload: unmount and render a fresh app over the same database.
    first.unmount()
    const second = renderApp('/routine')
    const undo = await screen.findByRole('button', {
      name: 'Undo status for Knowledge Session',
    })
    expect(screen.getByText(/1 of \d+ done/)).toBeInTheDocument()

    await second.user.click(undo)
    expect(
      await screen.findByRole('button', {
        name: 'Mark Knowledge Session as done',
      }),
    ).toBeInTheDocument()
    await waitFor(async () => expect(await db.routineLogs.count()).toBe(0))
  })

  it('treats skipped items as neither done nor failed', async () => {
    const { user } = renderApp('/routine')
    await user.click(await screen.findByRole('button', { name: 'Skip Break' }))
    expect(
      await screen.findByText(/0 of \d+ done · 1 skipped/),
    ).toBeInTheDocument()
  })

  it('switches the day to Minimum Mode and remembers it', async () => {
    const first = renderApp('/routine')
    await first.user.click(
      await screen.findByRole('radio', { name: 'Minimum Mode' }),
    )
    expect(
      await screen.findByRole('heading', { name: 'Five recall questions' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/not a lower grade of achievement/),
    ).toBeInTheDocument()

    first.unmount()
    renderApp('/routine')
    expect(
      await screen.findByRole('heading', { name: 'Five recall questions' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Minimum Mode' })).toBeChecked()
  })

  it('reschedules an item to a new time for that day', async () => {
    const { user } = renderApp('/routine')
    await user.click(await screen.findByRole('button', { name: 'Move Break' }))
    const dialog = await screen.findByRole('dialog', { name: 'Move Break' })
    const time = within(dialog).getByLabelText('New time')
    await user.clear(time)
    await user.type(time, '21:30')
    await user.click(within(dialog).getByRole('button', { name: 'Move' }))
    expect(await screen.findByText('Rescheduled to 21:30')).toBeInTheDocument()
  })
})

describe('Routine editor', () => {
  it('validates, adds, disables, and deletes an item', async () => {
    const { user } = renderApp('/routine/manage')
    await user.click(await screen.findByRole('button', { name: 'Add item' }))
    const dialog = await screen.findByRole('dialog', {
      name: 'Add Full Mode item',
    })

    await user.click(within(dialog).getByRole('button', { name: 'Add item' }))
    expect(within(dialog).getByText('Enter a title.')).toBeInTheDocument()
    expect(within(dialog).getByLabelText('Title')).toHaveAttribute(
      'aria-invalid',
      'true',
    )

    await user.type(within(dialog).getByLabelText('Title'), 'Evening walk')
    await user.click(within(dialog).getByRole('button', { name: 'Add item' }))
    expect(await screen.findByText('Evening walk')).toBeInTheDocument()

    await user.click(
      screen.getByRole('checkbox', { name: 'Evening walk enabled' }),
    )
    await waitFor(() =>
      expect(
        screen.getByRole('checkbox', { name: 'Evening walk enabled' }),
      ).not.toBeChecked(),
    )

    await user.click(
      screen.getByRole('button', { name: 'Delete Evening walk' }),
    )
    const confirm = await screen.findByRole('dialog', {
      name: 'Delete Evening walk?',
    })
    await user.click(
      within(confirm).getByRole('button', { name: 'Delete item' }),
    )
    await waitFor(() =>
      expect(screen.queryByText('Evening walk')).not.toBeInTheDocument(),
    )
  })

  it('reorders items', async () => {
    const { user } = renderApp('/routine/manage')
    await user.click(
      await screen.findByRole('button', {
        name: 'Move Morning Preparation up',
      }),
    )
    await waitFor(() => {
      const titles = screen
        .getAllByRole('listitem')
        .map((li) => li.textContent ?? '')
      expect(
        titles.findIndex((t) => t.includes('Morning Preparation')),
      ).toBeLessThan(titles.findIndex((t) => t.includes('Morning Workout')))
    })
  })
})

describe('Habits', () => {
  it('marks a habit done today and edits that log with a note', async () => {
    const { user } = renderApp('/routine/habits')
    const toggle = await screen.findByRole('button', {
      name: /^Reading: (Mark done|Done) today$/,
    })
    await user.click(toggle)
    await waitFor(() =>
      expect(
        screen.getByRole('button', {
          name: /^Reading: (Mark done|Done) today$/,
        }),
      ).toHaveAttribute('aria-pressed', 'true'),
    )

    const strip = screen.getByRole('list', { name: 'Reading, last 7 days' })
    const dayButtons = within(strip).getAllByRole('button')
    await user.click(dayButtons[dayButtons.length - 1])
    const dialog = await screen.findByRole('dialog', { name: 'Reading' })
    await user.type(within(dialog).getByLabelText(/Note/), 'Two chapters')
    await user.click(within(dialog).getByRole('button', { name: 'Save' }))

    await waitFor(async () =>
      expect((await db.habitLogs.toArray())[0]).toMatchObject({
        status: 'done',
        note: 'Two chapters',
      }),
    )
  })
})

describe('Workouts', () => {
  it('logs, edits, and deletes a workout', async () => {
    const { user } = renderApp('/routine/workouts')
    await user.click(await screen.findByRole('button', { name: 'Log workout' }))
    let dialog = await screen.findByRole('dialog', { name: 'Log workout' })
    await user.click(
      within(dialog).getByRole('button', { name: 'Save workout' }),
    )
    expect(
      within(dialog).getByText('Enter the exercise name.'),
    ).toBeInTheDocument()

    await user.type(within(dialog).getByLabelText('Exercise'), 'Goblet squat')
    await user.type(within(dialog).getByLabelText(/Sets/), '3')
    await user.type(within(dialog).getByLabelText(/Reps/), '10')
    await user.click(
      within(dialog).getByRole('button', { name: 'Save workout' }),
    )
    expect(await screen.findByText('3 × 10')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Edit Goblet squat' }))
    dialog = await screen.findByRole('dialog', { name: 'Edit workout' })
    await user.type(within(dialog).getByLabelText(/Load/), '16')
    await user.click(
      within(dialog).getByRole('button', { name: 'Save changes' }),
    )
    expect(await screen.findByText('3 × 10 · 16 kg')).toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: 'Delete Goblet squat' }),
    )
    const confirm = await screen.findByRole('dialog', {
      name: 'Delete Goblet squat?',
    })
    await user.click(
      within(confirm).getByRole('button', { name: 'Delete workout' }),
    )
    expect(await heading('No workouts logged yet')).toBeInTheDocument()
  })
})
