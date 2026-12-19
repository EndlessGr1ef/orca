import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { KnownRuntimeEnvironment } from '../host-catalog/runtime-environments'

const { submitEnvironmentStoreCommand } = vi.hoisted(() => ({
  submitEnvironmentStoreCommand: vi.fn()
}))

vi.mock('./runtime-environment-store-worker-client', () => ({ submitEnvironmentStoreCommand }))

import { resolveEnvironment } from './runtime-environment-store'

function environment(overrides: Partial<KnownRuntimeEnvironment>): KnownRuntimeEnvironment {
  // oxlint-disable-next-line typescript/consistent-type-assertions -- SAFETY: test fixture supplies only the fields read by the WSL-only guard.
  return {
    id: 'env-1',
    name: 'Test',
    createdAt: 1,
    updatedAt: 1,
    lastUsedAt: null,
    runtimeId: 'rt-1',
    pairingRevision: 1,
    endpoints: [],
    ...overrides
  } as KnownRuntimeEnvironment
}

function mockResolve(value: KnownRuntimeEnvironment): void {
  submitEnvironmentStoreCommand.mockResolvedValue({ operation: 'resolveEnvironment', value })
}

beforeEach(() => {
  submitEnvironmentStoreCommand.mockReset()
})

describe('local-only runtime environment resolution', () => {
  /**
   * Local-only build: a saved paired remote Orca server is never reachable, while a WSL host
   * environment still resolves for its host IPC paths.
   */
  it('refuses a non-WSL remote Orca server and resolves a WSL host environment', async () => {
    mockResolve(environment({ id: 'paired-remote' }))
    await expect(resolveEnvironment('/user-data', 'paired-remote')).rejects.toThrow(
      /remote_orca_servers_disabled_in_local_only_build/
    )

    const wsl = environment({
      id: 'wsl-host',
      orcadDeployment: {
        kind: 'wsl',
        distro: 'Ubuntu',
        localPort: 6768,
        remotePort: 6768
      }
    })
    mockResolve(wsl)
    await expect(resolveEnvironment('/user-data', 'wsl-host')).resolves.toMatchObject({
      id: 'wsl-host'
    })
  })
})
