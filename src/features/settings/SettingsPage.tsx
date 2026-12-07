import { Monitor, Moon, Sun, type LucideIcon } from 'lucide-react'
import { useTheme } from '@/app/providers/theme-context'
import { PageHeader } from '@/components/shared/PageHeader'
import { Card } from '@/components/ui/card'
import type { ThemePreference } from '@/lib/theme'

const themeOptions: Array<{
  value: ThemePreference
  label: string
  icon: LucideIcon
}> = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'Match system', icon: Monitor },
]

export function SettingsPage() {
  const { preference, setPreference } = useTheme()

  return (
    <>
      <PageHeader
        title="Settings"
        description="Appearance, data, and privacy."
      />

      <div className="space-y-6">
        <Card>
          <fieldset>
            <legend className="font-serif text-xl">Theme</legend>
            <p className="mt-1 text-sm text-muted-foreground">
              Saved in this browser on this device.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {themeOptions.map(({ value, label, icon: Icon }) => (
                <label
                  key={value}
                  className="flex h-12 cursor-pointer items-center gap-3 rounded-lg border border-border px-4 text-sm transition-colors hover:bg-muted has-checked:border-sage has-checked:bg-accent has-checked:font-semibold has-checked:text-accent-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
                >
                  <input
                    type="radio"
                    name="theme"
                    value={value}
                    checked={preference === value}
                    onChange={() => setPreference(value)}
                    className="size-4 accent-primary focus-visible:outline-none"
                  />
                  <Icon className="size-4" aria-hidden="true" />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
        </Card>

        <Card>
          <h2 className="text-xl">Your data</h2>
          <div className="mt-2 space-y-2 text-sm text-muted-foreground">
            <p>
              Clarisca is local-first: there is no account and no server.
              Everything you record stays in this browser on this device and is
              not synced to your other devices.
            </p>
            <p>
              Backup export and import, and a delete-all-data control, are
              planned for build phase 7.
            </p>
          </div>
        </Card>
      </div>
    </>
  )
}
