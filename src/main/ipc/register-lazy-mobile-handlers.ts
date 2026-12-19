import { ipcMain } from 'electron'
import type { OrcaRuntimeRpcServer } from '../runtime/rpc/server/runtime-rpc'
import type { DesktopPairingNotification } from '../../shared/remote-runtime/pairing/desktop-pairing-notification'
import type { MobileRelayStatusDetail } from '../../shared/remote-runtime/relay/mobile-relay-status'

const LAZY_MOBILE_CHANNELS = [
  'mobile:listNetworkInterfaces',
  'mobile:getPairingQR',
  'mobile:getRuntimePairingUrl',
  'mobile:listDevices',
  'mobile:listRuntimeAccessGrants',
  'mobile:revokeDevice',
  'mobile:revokeRuntimeAccess',
  'mobile:getWindowsFirewallStatus',
  'mobile:repairWindowsFirewall',
  'mobile:openWindowsNetworkSettings',
  'mobile:getRelayStatus'
] as const

// Local-only build: mobile pairing IPC is not registered; every channel refuses directly.
export function registerLazyMobileHandlers(
  _rpcServer: OrcaRuntimeRpcServer,
  _dependencies: {
    getRelayStatus: () => MobileRelayStatusDetail
    consumePendingUnpairedDeviceAuthFailure: (webContentsId: number) => boolean
    consumePendingPairingNotifications: (webContentsId: number) => DesktopPairingNotification[]
  }
): void {
  for (const channel of [
    ...LAZY_MOBILE_CHANNELS,
    'mobile:consumePendingUnpairedDeviceAuthFailure',
    'mobile:consumePendingPairingNotifications'
  ]) {
    ipcMain.removeHandler(channel)
    ipcMain.handle(channel, async (_event, ..._args: unknown[]) => {
      throw new Error('mobile_disabled_in_local_only_build')
    })
  }
}
