import { useLiveQuery } from 'dexie-react-hooks'
import { Download, Upload } from 'lucide-react'
import { useEffect, useState } from 'react'
import { ErrorMessage } from '@/components/shared/StateMessages'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Dialog } from '@/components/ui/dialog'
import { inputClass } from '@/components/ui/field-props'
import {
  countRecords,
  deleteAllData,
  exportAll,
  importBackup,
  LAST_BACKUP_KEY,
  markBackedUp,
  tableKeys,
  type ImportResult,
} from '@/database/backup'
import { db } from '@/database/db'
import { getSetting } from '@/database/repositories/settingsRepository'
import { useAction } from '@/hooks/useAction'
import { THEME_STORAGE_KEY } from '@/lib/theme'
import { cn } from '@/lib/utils'
import {
  backupFilename,
  MAX_BACKUP_BYTES,
  validateBackup,
  type BackupFile,
} from '@/services/backup/backup'

/** Data, storage, backup, restore, and deletion: everything stays on this device. */
export function DataSettings() {
  return (
    <>
      <Card className="space-y-2">
        <h2 className="text-xl">Your data</h2>
        <div className="space-y-2 text-sm text-muted-foreground">
          <p>
            Clarisca is local-first: there is no account and no server.
            Everything you record stays in this browser on this device. It is
            not synced to your other devices (for example, your laptop and phone
            have separate data).
          </p>
          <p>
            Browser storage is tied to this browser profile and is not encrypted
            by Clarisca. Anyone with access to this browser profile can read it.
            Clearing site data in the browser deletes it, so export a backup
            regularly.
          </p>
        </div>
      </Card>
      <StorageCard />
      <BackupCard />
      <RestoreCard />
      <DeleteCard />
    </>
  )
}

function StorageCard() {
  const [state, setState] = useState<{
    supported: boolean
    persisted?: boolean
    usage?: number
    quota?: number
  }>()
  const { error, run } = useAction()

  // Older browsers and some private modes do not expose the Storage API.
  const supported = typeof navigator.storage?.persisted === 'function'

  async function refresh() {
    if (!supported) return
    const [persisted, estimate] = await Promise.all([
      navigator.storage.persisted(),
      navigator.storage.estimate?.(),
    ])
    setState({
      supported: true,
      persisted,
      usage: estimate?.usage,
      quota: estimate?.quota,
    })
  }

  useEffect(() => {
    void refresh()
    // refresh only reads the browser's storage state once on mount.
    // eslint-disable-next-line react/exhaustive-deps
  }, [])

  const mb = (bytes?: number) =>
    bytes === undefined ? '?' : `${(bytes / 1024 / 1024).toFixed(1)} MB`

  return (
    <Card className="space-y-3">
      <h2 className="text-xl">Storage</h2>
      {!supported ? (
        <p className="text-sm text-muted-foreground">
          This browser does not report storage settings.
        </p>
      ) : !state ? null : (
        <>
          <p className="text-sm">
            {state.persisted
              ? 'Persistent storage is on: the browser should not clear Clarisca’s data automatically when space runs low.'
              : 'Persistent storage is off: the browser may clear site data when the device runs low on space.'}{' '}
            <span className="text-muted-foreground">
              Even with persistent storage, data can still be removed by you or
              the browser, so backups matter.
            </span>
          </p>
          {state.usage !== undefined && (
            <p className="text-xs text-muted-foreground">
              Using about {mb(state.usage)} of {mb(state.quota)} available to
              this site.
            </p>
          )}
          {!state.persisted && (
            <Button
              variant="outline"
              onClick={() =>
                run(async () => {
                  await navigator.storage.persist()
                  await refresh()
                })
              }
            >
              Request persistent storage
            </Button>
          )}
          {error && <ErrorMessage>{error}</ErrorMessage>}
        </>
      )}
    </Card>
  )
}

function BackupCard() {
  const lastBackup = useLiveQuery(
    async () => (await getSetting<string>(LAST_BACKUP_KEY)) ?? null,
    [],
  )
  const { error, run } = useAction()

  async function download() {
    const backup = await exportAll()
    const blob = new Blob([JSON.stringify(backup, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = backupFilename(new Date())
    link.click()
    URL.revokeObjectURL(url)
    await markBackedUp()
  }

  return (
    <Card className="space-y-3">
      <h2 className="text-xl">Export a backup</h2>
      <p className="text-sm text-muted-foreground">
        Downloads all your data as a JSON file (with its format and app
        version). Keep it somewhere safe; you can restore it here or on another
        device.
      </p>
      <p className="text-sm">
        {lastBackup === undefined
          ? ''
          : lastBackup
            ? `Last export: ${new Date(lastBackup).toLocaleString()}.`
            : 'You have not exported a backup yet.'}
      </p>
      <Button onClick={() => run(download)}>
        <Download aria-hidden="true" /> Export my data
      </Button>
      {error && <ErrorMessage>{error}</ErrorMessage>}
    </Card>
  )
}

type Restore =
  | { step: 'idle' }
  | { step: 'invalid'; errors: string[] }
  | {
      step: 'preview'
      backup: BackupFile
      counts: Record<string, number>
      current: Record<string, number>
      warnings: string[]
    }
  | { step: 'done'; result: ImportResult; strategy: 'merge' | 'replace' }

function RestoreCard() {
  const [state, setState] = useState<Restore>({ step: 'idle' })
  const [strategy, setStrategy] = useState<'merge' | 'replace' | null>(null)
  const [confirmText, setConfirmText] = useState('')
  const { error, run } = useAction()

  async function readFile(file: File) {
    setStrategy(null)
    setConfirmText('')
    if (file.size > MAX_BACKUP_BYTES)
      return setState({
        step: 'invalid',
        errors: ['This file is too large to be a Clarisca backup.'],
      })
    let parsed: unknown
    try {
      parsed = JSON.parse(await file.text())
    } catch {
      return setState({
        step: 'invalid',
        errors: ['This file is not valid JSON.'],
      })
    }
    const result = validateBackup(parsed, tableKeys(), db.verno)
    if (!result.ok) return setState({ step: 'invalid', errors: result.errors })
    setState({
      step: 'preview',
      backup: result.backup,
      counts: result.counts,
      current: await countRecords(),
      warnings: result.warnings,
    })
  }

  const canImport =
    state.step === 'preview' &&
    (strategy === 'merge' ||
      (strategy === 'replace' && confirmText === 'REPLACE'))

  return (
    <Card className="space-y-4">
      <h2 className="text-xl">Restore from a backup</h2>
      <p className="text-sm text-muted-foreground">
        The file is checked first and nothing changes until you choose how to
        restore it. A restore either completes fully or changes nothing.
      </p>
      <div className="space-y-1.5">
        <label
          htmlFor="restore-file"
          className="flex items-center gap-2 text-sm font-medium"
        >
          <Upload className="size-4" aria-hidden="true" /> Choose a backup file
        </label>
        <input
          id="restore-file"
          type="file"
          accept="application/json,.json"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) void run(() => readFile(file))
            e.target.value = ''
          }}
          className="block text-sm file:mr-3 file:h-10 file:rounded-md file:border file:border-border file:bg-card file:px-4 file:text-sm file:font-medium"
        />
      </div>

      {error && <ErrorMessage>{error}</ErrorMessage>}

      {state.step === 'invalid' && (
        <div
          role="alert"
          className="space-y-1 rounded-md border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm"
        >
          <p className="font-medium">This file cannot be restored:</p>
          <ul className="list-disc pl-5">
            {state.errors.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </div>
      )}

      {state.step === 'preview' && (
        <div className="space-y-4">
          <p className="text-sm">
            Backup from{' '}
            <strong>
              {new Date(state.backup.exportedAt).toLocaleString()}
            </strong>{' '}
            (app version {state.backup.appVersion}).
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <caption className="sr-only">
                Records in the backup compared with this device
              </caption>
              <thead className="text-left text-xs text-muted-foreground">
                <tr>
                  <th scope="col" className="py-1 font-medium">
                    Data
                  </th>
                  <th scope="col" className="py-1 text-right font-medium">
                    In backup
                  </th>
                  <th scope="col" className="py-1 text-right font-medium">
                    On this device
                  </th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(state.counts)
                  .filter(
                    ([name, n]) => n > 0 || (state.current[name] ?? 0) > 0,
                  )
                  .map(([name, n]) => (
                    <tr key={name} className="border-t border-border-subtle">
                      <th scope="row" className="py-1.5 text-left font-normal">
                        {name}
                      </th>
                      <td className="py-1.5 text-right tabular-nums">{n}</td>
                      <td className="py-1.5 text-right tabular-nums">
                        {state.current[name] ?? 0}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
          {state.warnings.map((w) => (
            <p key={w} className="text-xs text-muted-foreground">
              {w}
            </p>
          ))}
          <fieldset className="space-y-2">
            <legend className="mb-1 text-sm font-medium">
              How should it be restored?
            </legend>
            <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-border px-4 py-3 text-sm has-checked:border-primary has-checked:bg-secondary">
              <input
                type="radio"
                name="restore-strategy"
                className="mt-0.5 size-4 accent-primary"
                checked={strategy === 'merge'}
                onChange={() => setStrategy('merge')}
              />
              <span>
                <span className="block font-medium">Merge</span>
                Add records from the backup that are not on this device. Nothing
                on this device is changed or removed.
              </span>
            </label>
            <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-border px-4 py-3 text-sm has-checked:border-primary has-checked:bg-secondary">
              <input
                type="radio"
                name="restore-strategy"
                className="mt-0.5 size-4 accent-primary"
                checked={strategy === 'replace'}
                onChange={() => setStrategy('replace')}
              />
              <span>
                <span className="block font-medium">Replace</span>
                Delete everything on this device and restore exactly what is in
                the backup.
              </span>
            </label>
          </fieldset>
          {strategy === 'replace' && (
            <div className="space-y-1.5">
              <label
                htmlFor="replace-confirm"
                className="block text-sm font-medium"
              >
                Type REPLACE to confirm that all current data on this device
                will be deleted
              </label>
              <input
                id="replace-confirm"
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                className={cn(inputClass, 'h-12 w-48')}
                autoComplete="off"
              />
            </div>
          )}
          <div className="flex flex-wrap gap-3">
            <Button
              disabled={!canImport}
              onClick={() =>
                run(async () => {
                  if (state.step !== 'preview' || !strategy) return
                  const result = await importBackup(state.backup, strategy)
                  setState({ step: 'done', result, strategy })
                })
              }
            >
              Restore backup
            </Button>
            <Button variant="ghost" onClick={() => setState({ step: 'idle' })}>
              Cancel
            </Button>
          </div>
        </div>
      )}

      {state.step === 'done' && (
        <output className="block rounded-lg bg-accent px-4 py-3 text-sm text-accent-foreground">
          Restore complete: {state.result.added} records added
          {state.strategy === 'merge'
            ? `, ${state.result.skipped} already on this device and left unchanged`
            : ''}
          .
        </output>
      )}
    </Card>
  )
}

function DeleteCard() {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const { error, run } = useAction()

  return (
    <Card className="space-y-3 border-destructive/40">
      <h2 className="text-xl">Delete all data</h2>
      <p className="text-sm text-muted-foreground">
        Permanently removes everything Clarisca has stored on this device:
        routine, progress, journal, notes, and settings. Export a backup first
        if you might want it later.
      </p>
      <Button
        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
        onClick={() => setOpen(true)}
      >
        Delete all data…
      </Button>
      <Dialog
        open={open}
        onClose={() => {
          setOpen(false)
          setText('')
        }}
        title="Delete all data on this device?"
        description="This cannot be undone. The default routine will be created again when the app restarts."
      >
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="delete-confirm"
              className="block text-sm font-medium"
            >
              Type DELETE to confirm
            </label>
            <input
              id="delete-confirm"
              value={text}
              onChange={(e) => setText(e.target.value)}
              className={cn(inputClass, 'h-12 w-48')}
              autoComplete="off"
            />
          </div>
          {error && <ErrorMessage>{error}</ErrorMessage>}
          <div className="flex flex-wrap justify-end gap-3">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={text !== 'DELETE'}
              onClick={() =>
                run(async () => {
                  await deleteAllData()
                  localStorage.removeItem(THEME_STORAGE_KEY)
                  window.location.assign('/')
                })
              }
            >
              Delete everything
            </Button>
          </div>
        </div>
      </Dialog>
    </Card>
  )
}
