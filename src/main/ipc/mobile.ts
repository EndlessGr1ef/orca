import { ipcMain } from 'electron'
import type { IpcHandleRegistrar } from './lazy-ipc-handle-group'
import type { RuntimePairingReach } from '../../shared/remote-runtime/pairing/runtime-pairing-reach'
import type {
  DefaultRouteInterfaceLookup,
  NetworkInterface
} from '../runtime/rpc/server/pairing/network/pairing-network-interfaces'
import type { OrcaRuntimeRpcServer } from '../runtime/rpc/server/runtime-rpc'
import type { MobileRelayStatusDetail } from '../../shared/remote-runtime/relay/mobile-relay-status'
import type { MobilePairingQrResult } from '../runtime/rpc/server/pairing/mobile-pairing-qr'
import type { WindowsMobileFirewallEnvironment } from '../runtime/rpc/server/pairing/network/windows-mobile-firewall'

export type MobileHandlerDependencies = {
  firewallEnvironment?: WindowsMobileFirewallEnvironment
  openWindowsNetworkSettings?: () => Promise<void>
  getRelayStatus?: () => MobileRelayStatusDetail
  consumePendingUnpairedDeviceAuthFailure?: (webContentsId: number) => boolean
  encodePairingQr?: (pairingUrl: string) => Promise<MobilePairingQrResult>
  getDefaultRouteInterfaceNames?: DefaultRouteInterfaceLookup
}

// Local-only build: mobile pairing, QR, relay and device-management IPC is permanently disabled.
export function registerMobileHandlers(
  _rpcServer: OrcaRuntimeRpcServer,
  _dependencies: MobileHandlerDependencies = {},
  ipc: IpcHandleRegistrar = ipcMain
): void {
  const refuse = async (): Promise<never> => {
    throw new Error('mobile_disabled_in_local_only_build')
  }
  for (const channel of [
    'mobile:listNetworkInterfaces',
    'mobile:getPairingQR',
    'mobile:getRuntimePairingUrl',
    'mobile:listDevices',
    'mobile:revokeDevice',
    'mobile:revokeRuntimeAccess',
    'mobile:listRuntimeAccessGrants',
    'mobile:getWindowsFirewallStatus',
    'mobile:repairWindowsFirewall',
    'mobile:openWindowsNetworkSettings',
    'mobile:getRelayStatus',
    'mobile:consumePendingUnpairedDeviceAuthFailure',
    'mobile:consumePendingPairingNotifications'
  ]) {
    ipc.handle(channel, refuse)
  }
}

export type { NetworkInterface, RuntimePairingReach }
