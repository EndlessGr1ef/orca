import { ipcMain } from 'electron'
import type { BrowserExtensionsBannerAssignmentReply } from '../../shared/browser/extensions/browser-extensions-banner'
import type { ConsentState } from '../telemetry/consent'
import type { Store } from '../persistence/loading-store/store'

// Local-only build: every renderer telemetry path is inert; no event is accepted, no consent is mutated, and no transport starts.
export function registerTelemetryHandlers(_store: Store): void {
  ipcMain.handle('telemetry:track', (): boolean => false)
  ipcMain.handle('telemetry:setOptIn', (): void => {})
  ipcMain.handle('telemetry:getConsentState', (): ConsentState => ({
    effective: 'disabled',
    reason: 'orca_disabled'
  }))
  ipcMain.handle('telemetry:acknowledgeBanner', (): void => {})
  ipcMain.handle(
    'telemetry:assignBrowserExtensionsBanner',
    async (): Promise<BrowserExtensionsBannerAssignmentReply> => ({ status: 'not_enrolled' })
  )
}
