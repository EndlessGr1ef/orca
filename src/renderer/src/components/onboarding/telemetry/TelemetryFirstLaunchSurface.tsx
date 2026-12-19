import { Suspense, useState } from 'react'
import { lazyWithRetry } from '@/app-shell/startup/lazy-with-retry'
import { useAppStoreKey } from '@/store/use-app-store-keys'
import { appStoreActions } from '@/store/actions'

const LazyFirstLaunchBanner = lazyWithRetry(
  () => import('./FirstLaunchBanner').then((module) => ({ default: module.FirstLaunchBanner })),
  { reloadKey: 'telemetry-first-launch-banner' }
)

const LOCAL_ONLY_NO_TELEMETRY_BANNER = true

export function TelemetryFirstLaunchSurface(): React.JSX.Element | null {
  // Local-only build: telemetry is permanently off, so no consent banner is ever shown.
  if (LOCAL_ONLY_NO_TELEMETRY_BANNER) {
    return null
  }
  return <LegacyTelemetryFirstLaunchSurface />
}

// Local-only build: retained source of the removed telemetry notice.
function LegacyTelemetryFirstLaunchSurface(): React.JSX.Element | null {
  const settings = useAppStoreKey('settings')
  // Rebase to main's saved consent after the IPC write, including when a mutation was rejected.
  const fetchSettings = appStoreActions.fetchSettings
  const [dismissedThisSession, setDismissedThisSession] = useState(false)

  if (!settings || dismissedThisSession) {
    return null
  }

  const telemetry = settings.telemetry
  if (!telemetry) {
    // Missing consent data cannot safely identify the cohort.
    return null
  }

  const isExistingUserAwaitingBanner =
    telemetry.existedBeforeTelemetryRelease === true && telemetry.optedIn === null
  if (!isExistingUserAwaitingBanner) {
    return null
  }

  return (
    <Suspense fallback={null}>
      <LazyFirstLaunchBanner
        fetchSettings={fetchSettings}
        onResolve={() => setDismissedThisSession(true)}
      />
    </Suspense>
  )
}
