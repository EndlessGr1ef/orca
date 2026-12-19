import { ipcMain } from 'electron'
import type { Store } from '../../persistence/loading-store/store'
import { RUNTIME_ENVIRONMENT_HANDLER_CHANNELS } from './runtime-environment-handler-channels'
import { registerDisabledRemoteOrcaChannels } from './disabled-remote-orca-channels'

// Local-only build: remote Orca server environments (paired servers, relays and remote
// environments) are disabled. Saved remote servers never start, reconnect or register IPC.

export async function invalidateRuntimeEnvironmentTransport(_environmentId: string): Promise<void> {
  // Local-only build: no remote environment transport exists to invalidate.
}

export function retireStateOfEndedSharedHosts(): Promise<void> {
  // Local-only build: shared remote hosts are disabled, so there are no saved sessions to retire.
  return Promise.resolve()
}

/** Saved servers' status and removal, owned by main whether or not a window opens (headless serve). */
export async function startSavedRuntimeEnvironments(
  _store: Store,
  _hostInitialization?: Promise<void>
): Promise<void> {
  // Local-only build: no saved remote Orca server status activator or transport reconnects at startup.
}

export async function registerRuntimeEnvironmentHandlers(
  _store: Store,
  _readDesktopConnectorAccount: () => string | null,
  _hostInitialization?: Promise<void>,
  _shouldSkipRemoteLayoutFrame?: (environmentId: string) => boolean
): Promise<void> {
  for (const channel of RUNTIME_ENVIRONMENT_HANDLER_CHANNELS) {
    ipcMain.removeHandler(channel)
  }
  ipcMain.removeAllListeners('runtimeEnvironments:subscriptionBinary')
  // Every remote runtime environment IPC channel answers with a refusal.
  registerDisabledRemoteOrcaChannels()
}
