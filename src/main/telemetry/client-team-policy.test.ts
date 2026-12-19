import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { GlobalSettings } from '../../shared/settings/global-settings-types'
import { getDefaultSettings } from '../../shared/orca-profiles/constants'
import type { Store } from '../persistence/loading-store/store'

const fakeInstances: FakePostHog[] = []

class FakePostHog {
  optedOut = false
  optInCalls = 0
  optOutCalls = 0
  captured: unknown[] = []
  pendingOptIn: (() => void) | null = null
  deferNextOptIn = false

  constructor() {
    fakeInstances.push(this)
  }

  optOut(): Promise<void> {
    this.optOutCalls += 1
    this.optedOut = true
    return Promise.resolve()
  }

  optIn(): Promise<void> {
    this.optInCalls += 1
    if (this.deferNextOptIn) {
      this.deferNextOptIn = false
      return new Promise<void>((resolve) => {
        this.pendingOptIn = () => {
          this.optedOut = false
          this.pendingOptIn = null
          resolve()
        }
      })
    }
    this.optedOut = false
    return Promise.resolve()
  }

  capture(message: unknown): void {
    this.captured.push(message)
  }

  on(): () => void {
    return () => {}
  }

  flush(): Promise<void> {
    return Promise.resolve()
  }

  shutdown(): Promise<void> {
    return Promise.resolve()
  }
}

vi.mock('posthog-node', () => ({
  PostHog: FakePostHog
}))

vi.mock('../../shared/app-lifecycle/app-environment', () => ({
  getAppEnvironment: () => ({ getVersion: () => '1.5.0' }),
  hasAppEnvironment: () => true
}))

vi.mock('../network/http-client', () => ({
  getMainHttpClient: () => ({ fetch: vi.fn() })
}))

function makeStore(): Store {
  let settings: GlobalSettings = {
    ...getDefaultSettings('/home'),
    telemetry: {
      optedIn: true,
      installId: '11111111-1111-4111-8111-111111111111',
      existedBeforeTelemetryRelease: false
    }
  }
  const stub: Pick<Store, 'getSettings' | 'updateSettings'> = {
    getSettings: () => settings,
    updateSettings: (patch: Partial<GlobalSettings>) => {
      settings = { ...settings, ...patch }
      return settings
    }
  }
  // oxlint-disable-next-line typescript/consistent-type-assertions -- SAFETY: telemetry client tests only invoke getSettings and updateSettings on Store.
  return stub as unknown as Store
}

async function flushMicrotasks(): Promise<void> {
  await Promise.resolve()
  await Promise.resolve()
  await Promise.resolve()
}

describe('telemetry client local-only build', () => {
  beforeEach(() => {
    vi.resetModules()
    fakeInstances.length = 0
    for (const envVar of [
      'DO_NOT_TRACK',
      'ORCA_TELEMETRY_DISABLED',
      'CI',
      'GITHUB_ACTIONS',
      'GITLAB_CI',
      'CIRCLECI',
      'TRAVIS',
      'BUILDKITE',
      'JENKINS_URL',
      'TEAMCITY_VERSION'
    ]) {
      vi.stubEnv(envVar, '')
    }
    vi.stubGlobal('ORCA_BUILD_IDENTITY', 'stable')
    vi.stubGlobal('ORCA_POSTHOG_WRITE_KEY', 'phc_test_write_key')
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  // Invariant: even an official build identity plus a legacy opted-in profile never loads the PostHog SDK.
  it('never creates a PostHog client or enables tracking for legacy opted-in settings', async () => {
    const { initTelemetry, isTelemetryEnabled, track, setOptIn } = await import('./client')
    const store = makeStore()
    let scheduledStart: (() => void) | null = null
    initTelemetry(store, (start) => {
      scheduledStart = start
    })
    expect(scheduledStart).toBeNull()
    expect(isTelemetryEnabled()).toBe(false)
    expect(
      // oxlint-disable-next-line typescript/consistent-type-assertions -- SAFETY: test only asserts track rejects inertly before schema validation.
      track('app_opened', {} as never)
    ).toBe(false)
    await setOptIn('settings', true)
    expect(fakeInstances).toHaveLength(0)
    expect(isTelemetryEnabled()).toBe(false)
    await flushMicrotasks()
    expect(fakeInstances).toHaveLength(0)
  })
})
