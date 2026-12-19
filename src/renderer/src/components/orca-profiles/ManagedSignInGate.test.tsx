// @vitest-environment happy-dom
import { cleanup, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useAppStore } from '@/store/index'
import { ManagedSignInGate } from './ManagedSignInGate'

vi.mock('@/i18n/use-translate', () => ({
  useTranslate: () => (_key: string, fallback: string) => fallback
}))

describe('ManagedSignInGate in the local-only build', () => {
  const originalApi = window.api

  beforeEach(() => {
    useAppStore.setState({
      orcaProfileAuthStatus: null,
      orcaProfileAuthStatusError: null,
      orcaProfileSignInProgress: null
    })
  })

  afterEach(() => {
    cleanup()
    window.api = originalApi
  })

  // Invariant: a managed org policy that would normally block startup never renders a sign-in wall.
  it('renders nothing for a managed device requiring sign-in', async () => {
    const authStatus = vi.fn().mockResolvedValue({
      state: 'local',
      configured: true,
      managedGate: {
        managed: true,
        blocked: true,
        reason: 'sign-in-required',
        source: 'macos-mdm',
        offlineGraceHours: 72
      }
    })

    // oxlint-disable-next-line typescript/consistent-type-assertions -- SAFETY: test stub only supplies window.api.orcaProfiles fields read by ManagedSignInGate.
    window.api = {
      ...originalApi,
      orcaProfiles: {
        ...originalApi?.orcaProfiles,
        initialManagedDevice: true,
        authStatus
      }
    } as typeof window.api

    const { container } = render(<ManagedSignInGate />)
    await Promise.resolve()
    expect(container.innerHTML).toBe('')
    expect(authStatus).not.toHaveBeenCalled()
  })
})
