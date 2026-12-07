import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { db } from '@/database/db'
import { setSetting } from '@/database/repositories/settingsRepository'
import { renderApp } from '@/test/render'

describe('Journal', () => {
  it('creates an entry from the reflection template, finds it by search and date, edits, and deletes it', async () => {
    const { user } = renderApp('/journal')
    await user.click(await screen.findByRole('button', { name: 'New entry' }))
    let dialog = await screen.findByRole('dialog', {
      name: 'New journal entry',
    })
    await user.click(within(dialog).getByRole('button', { name: 'Save entry' }))
    expect(
      within(dialog).getByText('Write something before saving.'),
    ).toBeInTheDocument()

    await user.click(
      within(dialog).getByRole('button', { name: 'Use reflection prompts' }),
    )
    expect(
      (within(dialog).getByLabelText('Entry') as HTMLTextAreaElement).value,
    ).toContain('What is still unclear?')
    await user.type(
      within(dialog).getByLabelText(/Title/),
      'Closures finally clicked',
    )
    await user.click(within(dialog).getByRole('button', { name: 'Save entry' }))
    expect(
      await screen.findByRole('heading', { name: 'Closures finally clicked' }),
    ).toBeInTheDocument()

    await user.type(screen.getByLabelText('Search'), 'nothing-like-this')
    expect(
      await screen.findByRole('heading', {
        name: 'No entries match these filters',
      }),
    ).toBeInTheDocument()
    await user.clear(screen.getByLabelText('Search'))
    await user.type(screen.getByLabelText('Search'), 'CLOSURES')
    expect(
      screen.getByRole('heading', { name: 'Closures finally clicked' }),
    ).toBeInTheDocument()
    await user.type(screen.getByLabelText('From'), '2999-01-01')
    expect(
      await screen.findByRole('heading', {
        name: 'No entries match these filters',
      }),
    ).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Clear' }))

    await user.click(
      screen.getByRole('button', { name: /Edit entry Closures/ }),
    )
    dialog = await screen.findByRole('dialog', { name: 'Edit journal entry' })
    await user.clear(within(dialog).getByLabelText(/Title/))
    await user.type(
      within(dialog).getByLabelText(/Title/),
      'Scope and closures',
    )
    await user.click(
      within(dialog).getByRole('button', { name: 'Save changes' }),
    )
    expect(
      await screen.findByRole('heading', { name: 'Scope and closures' }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Delete entry Scope/ }))
    await user.click(
      within(
        await screen.findByRole('dialog', {
          name: /Delete this journal entry/,
        }),
      ).getByRole('button', { name: 'Delete entry' }),
    )
    expect(
      await screen.findByRole('heading', { name: 'No journal entries yet' }),
    ).toBeInTheDocument()
  })
})

describe('Mood check-in', () => {
  it('is optional: it can be skipped, and a saved check-in is only counted', async () => {
    const { user } = renderApp('/journal/mood')
    const save = await screen.findByRole('button', { name: 'Save check-in' })
    expect(save).toBeDisabled()
    await user.click(screen.getByRole('radio', { name: 'Tired' }))
    await user.click(save)
    await waitFor(async () => expect(await db.moodLogs.count()).toBe(1))
    expect(
      await screen.findByText(/Today you recorded: Tired/),
    ).toBeInTheDocument()
    expect(screen.getByText(/not a health assessment/)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Skip' }))
    expect(
      screen.queryByRole('button', { name: 'Save check-in' }),
    ).not.toBeInTheDocument()
  })
})

describe('Focus timer', () => {
  it('starts, pauses, survives a reload, and records when finished early', async () => {
    const first = renderApp('/journal/focus')
    await first.user.click(
      await screen.findByRole('button', { name: '50 min' }),
    )
    await first.user.type(
      screen.getByLabelText(/What are you working on/),
      'Read the React docs',
    )
    await first.user.click(
      screen.getByRole('button', { name: 'Start focusing' }),
    )
    expect(await screen.findByRole('timer')).toHaveAccessibleName(
      /^(50:00|49:5\d) remaining$/,
    )
    expect(
      await screen.findByRole('link', { name: 'Focus session' }),
    ).toBeInTheDocument()

    await first.user.click(screen.getByRole('button', { name: 'Pause' }))
    expect(
      await screen.findByRole('button', { name: 'Resume' }),
    ).toBeInTheDocument()
    first.unmount()

    const second = renderApp('/journal/focus') // "reload"
    expect(
      await screen.findByText(/Paused · Read the React docs/),
    ).toBeInTheDocument()
    await second.user.click(screen.getByRole('button', { name: 'Resume' }))
    await second.user.click(
      await screen.findByRole('button', { name: 'Finish now' }),
    )
    expect(await screen.findByText(/Session saved/)).toBeInTheDocument()
    expect(await db.focusSessions.toArray()).toEqual([
      expect.objectContaining({
        status: 'ended-early',
        taskLabel: 'Read the React docs',
      }),
    ])
    await waitFor(() =>
      expect(
        screen.queryByRole('link', { name: 'Focus session' }),
      ).not.toBeInTheDocument(),
    )
  })

  it('records a session that ran out while the app was closed, with its true duration', async () => {
    const startedAt = Date.now() - 3 * 60 * 60_000
    await setSetting('activeFocus', {
      id: 'f1',
      startedAt,
      plannedMs: 25 * 60_000,
      pausedMs: 0,
    })
    renderApp('/journal/focus')
    expect(
      await screen.findByText(/Session saved: 25 focused minutes/),
    ).toBeInTheDocument()
    const [session] = await db.focusSessions.toArray()
    expect(session).toMatchObject({
      id: 'f1',
      status: 'completed',
      durationSeconds: 1500,
    })
    expect(Date.parse(session.endedAt)).toBe(startedAt + 25 * 60_000)
  })
})

describe('Distractions', () => {
  it('logs self-reported minutes against an optional intention', async () => {
    const { user } = renderApp('/journal/distractions')
    expect(
      await screen.findByText(/cannot see or block your other apps/),
    ).toBeInTheDocument()
    await user.type(
      screen.getByLabelText('Daily intention (minutes, optional)'),
      '30',
    )
    await user.click(screen.getByRole('button', { name: 'Save intention' }))
    await user.type(screen.getByLabelText('Minutes'), '20')
    await user.click(screen.getByRole('button', { name: 'Add entry' }))
    expect(await screen.findByText('20 minutes')).toBeInTheDocument()
    expect(
      screen.getByText(/your intention: at most 30 minutes/),
    ).toBeInTheDocument()
  })
})

describe('Knowledge Vault', () => {
  it('rejects unsafe links, saves, filters, and deletes notes', async () => {
    const { user } = renderApp('/vault')
    await user.click(await screen.findByRole('button', { name: 'New note' }))
    const dialog = await screen.findByRole('dialog', { name: 'New note' })
    await user.type(within(dialog).getByLabelText('Title'), 'Testing effect')
    await user.type(
      within(dialog).getByLabelText(/Source link/),
      'javascript:alert(1)',
    )
    await user.click(within(dialog).getByRole('button', { name: 'Save note' }))
    expect(
      within(dialog).getByText(/Use a link starting with https/),
    ).toBeInTheDocument()

    await user.clear(within(dialog).getByLabelText(/Source link/))
    await user.type(
      within(dialog).getByLabelText(/Source link/),
      'https://example.com/study',
    )
    await user.type(within(dialog).getByLabelText(/Tags/), 'Memory, study')
    await user.click(within(dialog).getByRole('button', { name: 'Save note' }))

    expect(
      await screen.findByRole('heading', { name: 'Testing effect' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Source/ })).toHaveAttribute(
      'href',
      'https://example.com/study',
    )

    await user.selectOptions(screen.getByLabelText('Type'), 'question')
    expect(
      await screen.findByRole('heading', {
        name: 'No notes match these filters',
      }),
    ).toBeInTheDocument()
    await user.selectOptions(screen.getByLabelText('Type'), '')
    await user.selectOptions(screen.getByLabelText('Tag'), 'memory')
    expect(
      screen.getByRole('heading', { name: 'Testing effect' }),
    ).toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: 'Delete note Testing effect' }),
    )
    await user.click(
      within(await screen.findByRole('dialog', { name: /Delete/ })).getByRole(
        'button',
        { name: 'Delete note' },
      ),
    )
    expect(
      await screen.findByRole('heading', { name: 'Your vault is empty' }),
    ).toBeInTheDocument()
  })

  it('saves a note from inside a lesson, linked to that lesson', async () => {
    const { user } = renderApp('/knowledge/psych-memory-encoding-retrieval')
    await user.click(
      await screen.findByRole('button', { name: 'Save a note to the Vault' }),
    )
    const dialog = await screen.findByRole('dialog', { name: 'Save a note' })
    expect(within(dialog).getByLabelText('Title')).toHaveValue(
      'Memory: encoding, retrieval, and why rereading feels easier than recall',
    )
    await user.click(within(dialog).getByRole('button', { name: 'Save note' }))
    expect(
      await screen.findByText('Note saved to your Knowledge Vault.'),
    ).toBeInTheDocument()
    expect(await db.savedNotes.toArray()).toEqual([
      expect.objectContaining({
        kind: 'lesson-note',
        lessonId: 'psych-memory-encoding-retrieval',
      }),
    ])
  })
})
