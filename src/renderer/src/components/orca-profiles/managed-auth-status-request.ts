import { useEffect } from 'react'
import { appStoreActions } from '@/store/actions'
import { useAppStoreKey } from '@/store/use-app-store-keys'

const LOCAL_ONLY_DISABLE_MANAGED_AUTH_STATUS_REQUEST = true

export function useManagedAuthStatus() {
  const authStatus = useAppStoreKey('orcaProfileAuthStatus')
  const authStatusError = useAppStoreKey('orcaProfileAuthStatusError')
  const retrying = useAppStoreKey('orcaProfileAuthStatusLoading')

  // Local-only build: no managed auth status request is fired from the disabled gate.
  useEffect(() => {
    if (LOCAL_ONLY_DISABLE_MANAGED_AUTH_STATUS_REQUEST) {
      return
    }
    if (authStatus === null && !authStatusError) {
      void appStoreActions.fetchOrcaProfileAuthStatus('initial')
    }
  }, [authStatus, authStatusError])

  return {
    authStatus,
    authStatusError,
    retrying,
    retry: () => {
      void appStoreActions.fetchOrcaProfileAuthStatus('retry')
    }
  }
}
