// @vitest-environment happy-dom
import { act, cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { Toaster } from 'sonner'
import { useAppStore } from '@/store/index'

/**
 * Local-only build: Orca Cloud sign-in is disabled, so the sign-in action is a client-side no-op and no
 * refused-sign-in toast can appear. The failure-toast flow is unreachable without a sign-in entry.
 */
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

it('local-only build: connectCurrentOrcaProfile never opens a sign-in flow or shows a refusal toast', async () => {
  render(<Toaster closeButton />)
  const connectCurrent = vi.fn()
  vi.stubGlobal('api', { orcaProfiles: { connectCurrent } })
  useAppStore.setState({ orcaProfileAuthStatus: null })

  await act(async () => {
    const result = await useAppStore.getState().connectCurrentOrcaProfile()
    expect(result).toBeNull()
  })

  expect(connectCurrent).not.toHaveBeenCalled()
  expect(screen.queryByText(/Orca Cloud refused/)).toBeNull()
})
