import { ipcMain } from 'electron'

// Local-only build: every remote Orca server (paired runtime environment) channel is refused.
export const LOCAL_ONLY_DISABLE_REMOTE_ORCA_SERVERS = true

export const LOCAL_ONLY_DISABLED_REMOTE_ORCA_CHANNELS = [
  'runtimeEnvironments:list',
  'runtimeEnvironments:desktopCreatedChatIds',
  'runtimeEnvironments:addFromPairingCode',
  'runtimeEnvironments:verifyAndAddFromPairingCode',
  'runtimeEnvironments:repairFromPairingCode',
  'runtimeEnvironments:resolve',
  'runtimeEnvironments:bindTeammateView',
  'runtimeEnvironments:remove',
  'runtimeEnvironments:disconnect',
  'runtimeEnvironments:connect',
  'runtimeEnvironments:getStatus',
  'runtimeEnvironments:getStatusSnapshots',
  'runtimeEnvironments:call',
  'runtimeEnvironments:subscribe',
  'runtimeEnvironments:unsubscribe',
  'runtimeEnvironments:sendSubscriptionBinary',
  'runtimeEnvironments:listRelayedWslHosts',
  'runtimeEnvironments:retryConnectionsNow',
  'runtimeEnvironments:prepareBrowserClientHostPlacement',
  'runtimeEnvironments:browserClientHostViewer'
] as const

/** Local-only refusal for every remote Orca server IPC channel. */
export function registerDisabledRemoteOrcaChannels(): void {
  for (const channel of LOCAL_ONLY_DISABLED_REMOTE_ORCA_CHANNELS) {
    ipcMain.handle(channel, async (..._args: unknown[]) => {
      throw new Error('remote_orca_servers_disabled_in_local_only_build')
    })
  }
}
