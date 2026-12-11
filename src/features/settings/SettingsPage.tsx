import { Monitor, Moon, Sun, type LucideIcon } from 'lucide-react'
import { useTheme } from '@/app/providers/theme-context'
import { PageHeader } from '@/components/shared/PageHeader'
import { Card } from '@/components/ui/card'
import type { ThemePreference } from '@/lib/theme'
import { AboutCard, InstallCard } from './AppSettings'
import { DataSettings } from './DataSettings'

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
        description="Appearance, install, data, and privacy."
        mascot="welcome"
      />

      <div className="space-y-6">
        <Card>
          <fieldset>
            <legend className="text-xl font-bold">Theme</legend>
            <p className="mt-1 text-sm text-muted-foreground">
              Saved in this browser on this device.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {themeOptions.map(({ value, label, icon: Icon }) => (
                <label
                  key={value}
                  className="flex h-12 cursor-pointer items-center gap-3 rounded-full border border-border-subtle px-4 text-sm transition-colors hover:bg-muted has-checked:border-primary has-checked:bg-secondary has-checked:font-semibold has-checked:text-secondary-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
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

        <InstallCard />
        <DataSettings />
        <AboutCard />
      </div>
    </>
  )
}
