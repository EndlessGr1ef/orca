import { afterEach, describe, expect, it, vi } from 'vitest'
import type { GlobalSettings } from '../../shared/settings/global-settings-types'
import { getDefaultSettings } from '../../shared/orca-profiles/constants'
import { resolveConsent } from './consent'

const settings = (telemetry: GlobalSettings['telemetry']): GlobalSettings => ({
  ...getDefaultSettings('/home'),
  telemetry
})

afterEach(() => vi.unstubAllEnvs())

describe('local-only telemetry consent', () => {
  // Invariant: in the local-only build no persisted opt-in, cleared env or policy can enable transmission.
  it('resolves to disabled even when legacy settings say optedIn', () => {
    vi.stubEnv('DO_NOT_TRACK', '')
    expect(
      resolveConsent(
        settings({ optedIn: true, installId: 'i', existedBeforeTelemetryRelease: false })
      )
    ).toEqual({ effective: 'disabled', reason: 'orca_disabled' })
    expect(
      resolveConsent(
        settings({ optedIn: null, installId: 'i', existedBeforeTelemetryRelease: true })
      )
    ).toEqual({
      effective: 'disabled',
      reason: 'orca_disabled'
    })
  })
})
