// #48712: a read whose registry lookup fails returns the settings as they are, not as they were.
import { describe, expect, it, vi } from 'vitest'
import { getDefaultSettings } from '../../../../shared/orca-profiles/constants'
import type { GlobalSettings } from '../../../../shared/settings/global-settings-types'
import type { Store } from '../../../persistence/loading-store/store'

const { listEnvironments } = vi.hoisted(() => ({ listEnvironments: vi.fn() }))

vi.mock('../../../../shared/remote-runtime/host-store/runtime-environment-store', () => ({
  listEnvironments
}))

import { readSettingsWithRuntimeEnvironmentPreference } from './runtime-environment-preference'

function settingsStore(
  activeRuntimeEnvironmentId: string | null = 'server-a'
): Pick<Store, 'getSettings' | 'updateSettings'> {
  let settings: GlobalSettings = {
    ...getDefaultSettings('/home'),
    activeRuntimeEnvironmentId,
    showMobileButton: false
  }
  return {
    getSettings: () => settings,
    updateSettings: (patch) => {
      settings = { ...settings, ...patch }
      return settings
    }
  }
}

describe('reading the settings under a registry lookup that fails', () => {
  it('returns the settings as they are when it fails, not the ones from before it', async () => {
    let failLookup!: (error: Error) => void
    listEnvironments.mockImplementation(
      () =>
        new Promise((_, reject) => {
          failLookup = reject
        })
    )
    const store = settingsStore()

    const read = readSettingsWithRuntimeEnvironmentPreference(store, '/user-data')
    // A change that lands while the lookup waits, as a menu toggle in another window does.
    store.updateSettings({ showMobileButton: true })
    failLookup(new Error('registry unavailable'))

    await expect(read).resolves.toMatchObject({ showMobileButton: true })
  })
})

describe('local-only preference reconciliation', () => {
  /** A saved remote Orca server id must not survive as the active preference; WSL host ids must. */
  it('clears a preference pointing at a hidden remote Orca server', async () => {
    listEnvironments.mockResolvedValue([
      {
        id: 'server-a',
        name: 'Remote Orca',
        endpoints: [],
        source: 'manual'
      }
    ])
    const store = settingsStore('server-a')

    const read = await readSettingsWithRuntimeEnvironmentPreference(store, '/user-data')

    expect(read.activeRuntimeEnvironmentId).toBeNull()
    expect(store.getSettings().activeRuntimeEnvironmentId).toBeNull()
  })

  it('keeps a preference pointing at a WSL host environment', async () => {
    listEnvironments.mockResolvedValue([
      {
        id: 'server-a',
        name: 'WSL distro',
        endpoints: [],
        source: 'manual',
        orcadDeployment: { kind: 'wsl' }
      }
    ])
    const store = settingsStore('server-a')

    const read = await readSettingsWithRuntimeEnvironmentPreference(store, '/user-data')

    expect(read.activeRuntimeEnvironmentId).toBe('server-a')
    expect(store.getSettings().activeRuntimeEnvironmentId).toBe('server-a')
  })
})
