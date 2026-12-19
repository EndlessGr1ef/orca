import type { PreloadApi } from '../../../../../preload/api-types'

export function createWebTelemetryApi(): Partial<PreloadApi> {
  return {
    telemetryTrack: () => Promise.resolve(false),
    telemetrySetOptIn: () => Promise.resolve(),
    // oxlint-disable-next-line typescript/consistent-type-assertions -- SAFETY: web preload stub returns a fixed disabled consent state.
    telemetryGetConsentState: (): Promise<{ effective: 'disabled'; reason: 'orca_disabled' }> =>
      Promise.resolve({ effective: 'disabled', reason: 'orca_disabled' }),
    telemetryAcknowledgeBanner: () => Promise.resolve(),
    telemetryAssignBrowserExtensionsBanner: () => Promise.resolve({ status: 'not_enrolled' })
  }
}
