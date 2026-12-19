import { app } from 'electron'
import { getProfileUserDataPath } from '../../orca-profiles/profile-storage-paths'
import type { OrcaRuntimeRpcServer } from '../../runtime/rpc/server/runtime-rpc'
import { installRelayHost } from '../../runtime/mobile-cloud-relay/relay-host-install'
import { publishDesktopRelayStatus } from './main-process-relay-status'
import { mainProcessState as state } from '../main-process-state'
import { isMainProcessCloudFenced } from './cloud-lifecycle'

const LOCAL_ONLY_DISABLE_RELAY_SERVICE = true

/**
 * The desktop's or Electron `orca serve`'s relay, as this process's own Orca account, so phones
 * reach it without a direct path. Register before proxy readiness; the install waits for it.
 */
export function startMainProcessRelayService(runtimeRpc: OrcaRuntimeRpcServer): void {
  // Local-only build: no mobile relay host is registered with Orca Cloud.
  if (LOCAL_ONLY_DISABLE_RELAY_SERVICE || isMainProcessCloudFenced()) {
    return
  }
  state.core.relayHost = installRelayHost({
    runtimeRpc,
    userDataPath: getProfileUserDataPath(),
    appVersion: app.getVersion(),
    whenNetworkReady: state.initialProxyApplicationReady,
    isFenced: isMainProcessCloudFenced,
    onStatus: publishDesktopRelayStatus
  })
}
