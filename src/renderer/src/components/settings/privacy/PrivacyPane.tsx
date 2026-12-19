import { useEffect, useState } from 'react'
import { ShieldCheck } from 'lucide-react'
import { useMountedRef } from '@/hooks/useMountedRef'
import type { GlobalSettings } from '../../../../../shared/settings/global-settings-types'
import type { TelemetryConsentState } from '../../../../../shared/telemetry/telemetry-consent-types'
import { Label } from '../../ui/label'
import { Switch } from '../../ui/switch'
import {
  PRIVACY_URL,
  getConsentState,
  setOptIn as telemetrySetOptIn
} from '../../../diagnostics/telemetry/telemetry'
import { PrivacyDiagnosticsSection } from './PrivacyDiagnosticsSection'
import { PRIVACY_SETTING_ANCHORS } from './privacy-search'
import { useTranslate } from '@/i18n/use-translate'
import { openAppHttpLink } from '@/lib/browser/navigation/app-http-link-open'
import { SettingsGroup } from '../section-layout/SettingsGroup'
import { appStoreActions } from '@/store/actions'

export type EnvBlockedReason = 'do_not_track' | 'orca_disabled' | 'ci'
export type BlockedReason = { kind: 'env'; reason: EnvBlockedReason }

type PrivacyPaneProps = {
  settings: GlobalSettings
}

const PRIVACY_PANE_BLOCKED_HELPER_ID = 'privacy-pane-blocked-helper'

export function isEnvBlocked(consent: TelemetryConsentState | null): consent is {
  effective: 'disabled'
  reason: EnvBlockedReason
} {
  return (
    consent?.effective === 'disabled' &&
    (consent.reason === 'do_not_track' ||
      consent.reason === 'orca_disabled' ||
      consent.reason === 'ci')
  )
}

export function envVarNameForReason(reason: EnvBlockedReason): string {
  if (reason === 'do_not_track') {
    return 'DO_NOT_TRACK'
  }
  if (reason === 'orca_disabled') {
    return 'ORCA_TELEMETRY_DISABLED'
  }
  return 'CI'
}

export function computeBlockedReason(consent: TelemetryConsentState | null): BlockedReason | null {
  if (isEnvBlocked(consent)) {
    return { kind: 'env', reason: consent.reason }
  }
  return null
}

export function PrivacyPane({ settings }: PrivacyPaneProps): React.JSX.Element {
  const t = useTranslate()
  const [consent, setConsent] = useState<TelemetryConsentState | null>(null)
  const [inFlight, setInFlight] = useState(false)
  const mountedRef = useMountedRef()
  const fetchSettings = appStoreActions.fetchSettings

  useEffect(() => {
    let stale = false
    void getConsentState().then((state) => {
      if (!stale) {
        setConsent(state)
      }
    })
    return () => {
      stale = true
    }
  }, [settings.telemetry?.optedIn])

  const blocked = computeBlockedReason(consent)
  // Local-only build: sharing is permanently off and the switch cannot enable it.
  const toggleChecked = false
  const localOnlyBlocked = true

  const handleToggle = async (): Promise<void> => {
    if (localOnlyBlocked || blocked || inFlight) {
      return
    }
    setInFlight(true)
    try {
      await telemetrySetOptIn(!toggleChecked)
      await fetchSettings()
    } finally {
      if (mountedRef.current) {
        setInFlight(false)
      }
    }
  }

  return (
    <SettingsGroup id={PRIVACY_SETTING_ANCHORS.overview}>
      <div
        id={PRIVACY_SETTING_ANCHORS.usageData}
        data-settings-row=""
        className="flex items-center justify-between gap-4 py-2"
      >
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-4" />
            <Label>
              {t('auto.components.settings.PrivacyPane.fe904ac984', 'Share anonymous usage data')}
            </Label>
          </div>
          <p className="text-xs text-muted-foreground">
            {t(
              'auto.components.settings.PrivacyPane.8bfdd23a88',
              'Send anonymous feature usage and error counts to help improve Orca.'
            )}{' '}
            <button
              type="button"
              className="underline underline-offset-2 hover:text-foreground"
              onClick={(event) => openAppHttpLink(PRIVACY_URL, { event })}
            >
              {t('auto.components.settings.PrivacyPane.77410e0566', 'Privacy policy')}
            </button>
          </p>
        </div>
        <Switch
          checked={toggleChecked}
          aria-label={t(
            'auto.components.settings.PrivacyPane.fe904ac984',
            'Share anonymous usage data'
          )}
          aria-describedby={PRIVACY_PANE_BLOCKED_HELPER_ID}
          disabled
          onCheckedChange={() => void handleToggle()}
        />
      </div>

      <div id={PRIVACY_PANE_BLOCKED_HELPER_ID} className="pb-2 text-xs text-muted-foreground">
        <p>
          {t(
            'auto.components.settings.PrivacyPane.localOnlyDisabled',
            'Telemetry is permanently off in this local-only build. Nothing is sent to Orca.'
          )}
        </p>
      </div>
      <PrivacyDiagnosticsSection />
    </SettingsGroup>
  )
}
