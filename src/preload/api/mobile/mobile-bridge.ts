import type { DesktopPairingNotification } from '../../../shared/remote-runtime/pairing/desktop-pairing-notification'
import type { MobileRelayStatusDetail } from '../../../shared/remote-runtime/relay/mobile-relay-status'
import type { PreloadApi } from '../../api-types'

// Local-only build: mobile/pairing IPC is removed from main, so every bridge entry stays inert.
const noopUnsubscribe = (): void => {}

export const mobileApi = {
  listNetworkInterfaces: () => Promise.resolve({ interfaces: [] }),
  getPairingQR: () =>
    Promise.resolve({
      available: false as const,
      reason: 'disabled',
      guidance: 'Orca Mobile is disabled in this local-only build.'
    }),
  getWindowsFirewallStatus: () => Promise.resolve({ supported: false as const }),
  repairWindowsFirewall: () =>
    Promise.resolve({ ok: false as const, reason: 'unsupported' as const }),
  openWindowsNetworkSettings: () => Promise.resolve(false),
  getRuntimePairingUrl: () =>
    Promise.resolve({
      available: false as const,
      reason: 'network_exposure_failed' as const,
      guidance: 'Remote servers and phone pairing are disabled in this local-only build.'
    }),
  listDevices: () => Promise.resolve({ devices: [] }),
  revokeDevice: () => Promise.resolve({ revoked: false, alreadyRevoked: true }),
  listRuntimeAccessGrants: () => Promise.resolve({ grants: [] }),
  revokeRuntimeAccess: () => Promise.resolve({ revoked: false, alreadyRevoked: true }),
  getRelayStatus: () => Promise.resolve({ status: 'offline' as const }),
  onRelayStatusChanged: (_callback: (detail: MobileRelayStatusDetail) => void) => noopUnsubscribe,
  onDevicesChanged: (_callback: () => void) => noopUnsubscribe,
  consumePendingUnpairedDeviceAuthFailure: () => Promise.resolve(false),
  onUnpairedDeviceAuthFailure: (_callback: () => void) => noopUnsubscribe,
  consumePendingPairingNotifications: (): Promise<DesktopPairingNotification[]> =>
    Promise.resolve([]),
  onPairingNotification: (_callback: () => void) => noopUnsubscribe
} satisfies PreloadApi['mobile']
