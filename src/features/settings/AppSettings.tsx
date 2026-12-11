import { CheckCircle2, Download, Info, WifiOff } from 'lucide-react'
import { isInstalled, useInstallPrompt } from '@/app/pwa/install'
import { Mascot } from '@/components/shared/Mascot'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

/** Install help (real prompt where the browser offers one) and offline status. */
export function InstallCard() {
  const install = useInstallPrompt()
  const installed = isInstalled()
  const offlineReady = Boolean(navigator.serviceWorker?.controller)

  return (
    <Card className="space-y-4">
      <h2 className="flex items-center gap-2 text-xl">
        <Download className="size-5 text-primary" aria-hidden="true" /> Install
        Clarisca
      </h2>
      <p className="flex items-start gap-2 text-sm">
        {offlineReady ? (
          <CheckCircle2
            className="mt-0.5 size-4 shrink-0 text-sage"
            aria-hidden="true"
          />
        ) : (
          <WifiOff
            className="mt-0.5 size-4 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
        )}
        {offlineReady
          ? 'Ready to work offline on this device.'
          : 'Offline support turns on after the app has fully loaded once with a connection. Reload once to finish.'}
      </p>
      {installed ? (
        <p className="text-sm text-muted-foreground">
          You are using the installed app.
        </p>
      ) : (
        <>
          {install && (
            <Button onClick={install}>
              <Download aria-hidden="true" /> Install app
            </Button>
          )}
          <ul className="space-y-2 text-sm">
            <li>
              <span className="font-bold">iPhone or iPad (Safari):</span> tap
              Share, then Add to Home Screen.
            </li>
            <li>
              <span className="font-bold">Android (Chrome):</span> open the ⋮
              menu, then Install app or Add to Home screen.
            </li>
            <li>
              <span className="font-bold">Computer (Chrome or Edge):</span>{' '}
              click the install icon at the right of the address bar.
            </li>
          </ul>
        </>
      )}
      <p className="text-sm text-muted-foreground">
        Each device and browser keeps its own data. To move data to another
        device, export a backup below and restore it there.
      </p>
    </Card>
  )
}

export function AboutCard() {
  return (
    <Card className="flex items-start gap-4">
      <Mascot pose="welcome" size={72} className="-my-1 shrink-0" />
      <div className="space-y-1 text-sm">
        <h2 className="flex items-center gap-2 text-xl">
          <Info className="size-5 text-primary" aria-hidden="true" /> About
        </h2>
        <p className="font-bold">Clarisca {__APP_VERSION__}</p>
        <p className="text-muted-foreground">
          Learn something. Think about something. Remember something. Every day.
        </p>
        <p className="text-muted-foreground">
          No account, no server, no tracking: everything you record stays in
          this browser. Period estimates are approximate and are not medical
          advice.
        </p>
      </div>
    </Card>
  )
}
