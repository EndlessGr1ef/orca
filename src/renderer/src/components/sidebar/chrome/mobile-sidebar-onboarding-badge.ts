import { useCallback, useState } from 'react'
import { usePairedMobileDevices } from '../../mobile/paired-mobile-devices'

const DISMISS_KEY = 'orca.mobile.sidebar-onboarding-dismissed'

function readDismissed(): boolean {
  try {
    return window.localStorage.getItem(DISMISS_KEY) === '1'
  } catch {
    return false
  }
}

export function shouldShowMobileSidebarOnboardingBadge(
  enabled: boolean,
  dismissed: boolean
): boolean {
  return enabled && !dismissed
}

// Offer the Mobile badge until the user opens its row; persist dismissal across mounts.
export function useMobileSidebarOnboardingBadge(_enabled = true): {
  visible: boolean
  hasPairedDevice: boolean
  dismiss: () => void
} {
  const [dismissed, setDismissed] = useState<boolean>(() => readDismissed())
  // Local-only build: the mobile sidebar badge never appears and never queries devices.
  // Local-only build: never query paired devices.
  const mobileDevices = usePairedMobileDevices({ enabled: false })

  const dismiss = useCallback(() => {
    if (dismissed) {
      return
    }
    try {
      window.localStorage.setItem(DISMISS_KEY, '1')
    } catch {
      // Best-effort; if storage is unavailable the badge will reappear next mount.
    }
    setDismissed(true)
  }, [dismissed])

  // Local-only build: the badge never appears (the enabled input is intentionally unused).
  return {
    visible: false,
    hasPairedDevice: mobileDevices.hasPairedDevice,
    dismiss
  }
}
