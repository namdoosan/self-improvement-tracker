import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { exportAll } from '@/database/backup'
import { db } from '@/database/db'
import { createEntry } from '@/database/repositories/journalRepository'
import { renderApp } from '@/test/render'

const backupFile = (data: unknown) =>
  new File([JSON.stringify(data)], 'clarisca-backup.json', {
    type: 'application/json',
  })

describe('Settings: data', () => {
  it('exports a backup and records the export time', async () => {
    const createObjectURL = vi.fn(() => 'blob:x')
    Object.assign(URL, { createObjectURL, revokeObjectURL: vi.fn() })
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {})

    const { user } = renderApp('/settings')
    expect(
      await screen.findByText('You have not exported a backup yet.'),
    ).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Export my data' }))

    expect(await screen.findByText(/Last export:/)).toBeInTheDocument()
    expect(createObjectURL).toHaveBeenCalledOnce()
    expect(click).toHaveBeenCalledOnce()
    click.mockRestore()
  })

  it('rejects an invalid file without changing anything', async () => {
    const { user } = renderApp('/settings')
    await user.upload(
      await screen.findByLabelText(/Choose a backup file/),
      backupFile({ format: 'something-else' }),
    )
    expect(
      await screen.findByText('This file is not a Clarisca backup.'),
    ).toBeInTheDocument()
  })

  it('previews a backup and merges it only after an explicit choice', async () => {
    await createEntry({
      localDate: '2026-12-07',
      title: 'from backup',
      content: 'x',
    })
    const backup = JSON.parse(JSON.stringify(await exportAll()))
    await db.journalEntries.clear()
    await createEntry({ localDate: '2026-12-08', title: 'local', content: 'y' })

    const { user } = renderApp('/settings')
    await user.upload(
      await screen.findByLabelText(/Choose a backup file/),
      backupFile(backup),
    )
    const row = await screen.findByRole('row', { name: /journalEntries/ })
    expect(within(row).getAllByText('1')).toHaveLength(2) // 1 in backup, 1 on device

    const restore = screen.getByRole('button', { name: 'Restore backup' })
    expect(restore).toBeDisabled()
    await user.click(screen.getByRole('radio', { name: /Merge/ }))
    await user.click(restore)

    expect(await screen.findByText(/Restore complete/)).toBeInTheDocument()
    expect(
      (await db.journalEntries.toArray()).map((e) => e.title).sort(),
    ).toEqual(['from backup', 'local'])
  })

  it('requires typing REPLACE before a replace restore', async () => {
    const backup = JSON.parse(JSON.stringify(await exportAll()))
    const { user } = renderApp('/settings')
    await user.upload(
      await screen.findByLabelText(/Choose a backup file/),
      backupFile(backup),
    )
    await user.click(await screen.findByRole('radio', { name: /Replace/ }))
    expect(
      screen.getByRole('button', { name: 'Restore backup' }),
    ).toBeDisabled()
    await user.type(screen.getByLabelText(/Type REPLACE/), 'REPLACE')
    expect(screen.getByRole('button', { name: 'Restore backup' })).toBeEnabled()
  })

  it('requires typing DELETE before deleting all data', async () => {
    const assign = vi.fn()
    vi.stubGlobal('location', { ...window.location, assign })
    await createEntry({ localDate: '2026-12-07', title: 't', content: 'c' })

    const { user } = renderApp('/settings')
    await user.click(
      await screen.findByRole('button', { name: 'Delete all data…' }),
    )
    const dialog = await screen.findByRole('dialog', {
      name: /Delete all data/,
    })
    const confirm = within(dialog).getByRole('button', {
      name: 'Delete everything',
    })
    expect(confirm).toBeDisabled()
    await user.type(
      within(dialog).getByLabelText('Type DELETE to confirm'),
      'DELETE',
    )
    await user.click(confirm)

    await waitFor(() => expect(assign).toHaveBeenCalledWith('/'))
    expect(await db.journalEntries.count()).toBe(0)
    vi.unstubAllGlobals()
  })
})

describe('Settings: install and about', () => {
  it('offers the browser install prompt when one is available, plus manual steps', async () => {
    const prompt = vi.fn(async () => {})
    const event = Object.assign(new Event('beforeinstallprompt'), {
      prompt,
      userChoice: Promise.resolve({ outcome: 'accepted' }),
    })
    const { user } = renderApp('/settings')
    expect(
      await screen.findByText(/tap Share, then Add to Home Screen/),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Install app' }),
    ).not.toBeInTheDocument()

    window.dispatchEvent(event)
    await user.click(await screen.findByRole('button', { name: 'Install app' }))
    expect(prompt).toHaveBeenCalledOnce()
    await waitFor(() =>
      expect(
        screen.queryByRole('button', { name: 'Install app' }),
      ).not.toBeInTheDocument(),
    )
    expect(screen.getByText(/^Clarisca \d+\.\d+\.\d+$/)).toBeInTheDocument()
  })
})
