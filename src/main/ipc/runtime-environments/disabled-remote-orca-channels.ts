import { ipcMain } from 'electron'

// Local-only build: adding, verifying or repairing a direct-paired remote Orca server is refused.
// WSL and SSH-deployed hosts keep their runtime environment channels; saved remote servers are
// filtered out of the host store instead of being faulted at the IPC layer.
export const LOCAL_ONLY_DISABLED_REMOTE_PAIRING_CHANNELS = [
  'runtimeEnvironments:addFromPairingCode',
  'runtimeEnvironments:verifyAndAddFromPairingCode',
  'runtimeEnvironments:repairFromPairingCode'
] as const

/** Re-registers the remote pairing-code channels as local-only refusals (after the real handlers). */
export function registerDisabledRemoteOrcaChannels(): void {
  for (const channel of LOCAL_ONLY_DISABLED_REMOTE_PAIRING_CHANNELS) {
    ipcMain.removeHandler(channel)
    ipcMain.handle(channel, async (..._args: unknown[]) => {
      throw new Error('remote_orca_servers_disabled_in_local_only_build')
    })
  }
}
