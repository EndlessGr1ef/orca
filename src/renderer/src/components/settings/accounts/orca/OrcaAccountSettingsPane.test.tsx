// @vitest-environment happy-dom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { OrcaAccountSettingsPane } from './OrcaAccountSettingsPane'

beforeEach(() => {
  vi.stubGlobal('api', { orcaProfiles: { authStatus: vi.fn() } })
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('OrcaAccountSettingsPane', () => {
  /** Local-only build: the account pane renders only a plain unavailable notice with no sign-in controls. */
  it('shows only the local-only unavailable notice and no sign-in or sign-out control', () => {
    render(<OrcaAccountSettingsPane />)

    expect(screen.getByText(/local-only build/)).toBeTruthy()
    expect(screen.queryByRole('button', { name: /sign in/i })).toBeNull()
    expect(screen.queryByRole('button', { name: /sign out/i })).toBeNull()
  })
})
