import { ipcMain } from 'electron'
import type { Store } from '../../persistence/loading-store/store'
import type {
  OrcaCloudSignInProgress,
  OrcaProfileAuthStatus,
  OrcaProfileListResult
} from '../../../shared/orca-profiles/orca-profiles'
import { getOrcaProfileListState } from '../../orca-profiles/profile-index-store'
import { isMultiProfileUiEnabled } from '../../orca-profiles/profile-ui-scope'
import type { OrcaAccountService } from '../../orca-profiles/orca-account-service'
import { onOrcaCloudSessionInvalidated } from '../../orca-profiles/cloud-session/profile-cloud-session-invalidation'
import {
  broadcastOrcaProfileAuthStatusChanged,
  broadcastOrcaProfileSignInProgressChanged,
  broadcastTeamPolicyChanges
} from './orca-profile-auth-status-broadcast'
import { onOrcaCloudSignInProgressChanged } from '../../orca-profiles/cloud-auth/profile-cloud-sign-in-progress'
import { registerLazyIpcHandleGroup } from '../lazy-ipc-handle-group'
import type { RegisterOrcaProfileHandlersOptions } from './orca-profile-action-handlers'

const ORCA_PROFILE_ACCOUNT_DELETION_IPC_CHANNELS = [
  'orcaProfiles:accountDeletionPreview',
  'orcaProfiles:accountDeletionStart'
] as const

// Local-only build: profile switching stays local, while every Orca Cloud sign-in / org / console action is refused.
const LOCAL_ONLY_DISABLE_ORCA_CLOUD_ACCOUNT_ACTIONS = true

export function registerOrcaProfileHandlers(
  store: Store,
  orcaAccount: OrcaAccountService,
  options: RegisterOrcaProfileHandlersOptions = {}
): void {
  ipcMain.handle('orcaProfiles:list', (): OrcaProfileListResult => ({
    ...getOrcaProfileListState(),
    multiProfileUi: isMultiProfileUiEnabled()
  }))

  ipcMain.handle('orcaProfiles:authStatus', (): OrcaProfileAuthStatus => ({
    ...orcaAccount.getAuthStatus(),
    state: 'local',
    configured: false,
    cloud: undefined,
    managedGate: undefined
  }))

  ipcMain.handle('orcaProfiles:signInProgress', (): OrcaCloudSignInProgress | null => null)

  // Push background invalidation; re-entering onAuthMutation would loop into the relay coordinator that just failed.
  onOrcaCloudSessionInvalidated(broadcastOrcaProfileAuthStatusChanged)
  broadcastTeamPolicyChanges()
  onOrcaCloudSignInProgressChanged(broadcastOrcaProfileSignInProgressChanged)

  if (LOCAL_ONLY_DISABLE_ORCA_CLOUD_ACCOUNT_ACTIONS) {
    // Local profile actions (createLocal/switch/transferProject/findProjectProfiles) stay available;
    // cloud sign-in, org selection and cloud console are refused.
    registerLazyIpcHandleGroup(
      [
        'orcaProfiles:createLocal',
        'orcaProfiles:switch',
        'orcaProfiles:transferProject',
        'orcaProfiles:findProjectProfiles'
      ],
      async (ipc) => {
        const { registerOrcaProfileActionHandlers } = await import('./orca-profile-action-handlers')
        registerOrcaProfileActionHandlers(store, orcaAccount, options, ipc)
      }
    )
    for (const channel of [
      'orcaProfiles:connectCurrent',
      'orcaProfiles:cancelSignIn',
      'orcaProfiles:createCloudLinked',
      'orcaProfiles:refreshAuth',
      'orcaProfiles:signOutCurrent',
      'orcaProfiles:selectOrg',
      'orcaProfiles:openCloudConsole',
      ...ORCA_PROFILE_ACCOUNT_DELETION_IPC_CHANNELS
    ]) {
      ipcMain.handle(channel, async (): Promise<never> => {
        throw new Error('orca_cloud_account_disabled_in_local_only_build')
      })
    }
  }

  // Local-only build: cloud account action channels are refused above; no legacy registration runs.
}
