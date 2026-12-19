import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { GlobalSettings } from '../../shared/settings/global-settings-types'
import { getDefaultSettings } from '../../shared/orca-profiles/constants'
import { appOpenedSchema } from '../../shared/telemetry/schemas/telemetry-app-event-schemas'
import {
  AUTOMATIC_ACCOUNT_SWITCH_CONTINUED_RESULTS,
  AUTOMATIC_ACCOUNT_SWITCH_FAILURE_CLASSES,
  AUTOMATIC_ACCOUNT_SWITCH_PROVIDERS,
  AUTOMATIC_ACCOUNT_SWITCH_RECOVER_MS_BUCKETS,
  AUTOMATIC_ACCOUNT_SWITCH_SKIP_REASONS,
  automaticAccountSwitchAttemptSchema,
  automaticAccountSwitchContinuedSchema
} from '../../shared/telemetry/schemas/telemetry-automatic-account-switch-event-schemas'
import type { Store } from '../persistence/loading-store/store'
import { validate } from './validator'
import {
  bucketAutomaticSwitchRecoverMs,
  clampAutomaticSwitchHop
} from './automatic-account-switch-telemetry'

type CapturedMessage = {
  distinctId: string
  event: string
  properties: Record<string, unknown>
}

const fakeInstances: FakePostHog[] = []

class FakePostHog {
  optedOut = false
  captured: CapturedMessage[] = []

  constructor() {
    fakeInstances.push(this)
  }

  optOut(): Promise<void> {
    this.optedOut = true
    return Promise.resolve()
  }

  optIn(): Promise<void> {
    this.optedOut = false
    return Promise.resolve()
  }

  capture(message: CapturedMessage): void {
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
  getAppEnvironment: () => ({ getVersion: () => '1.5.0', isPackaged: () => false }),
  hasAppEnvironment: () => true
}))

vi.mock('../network/http-client', () => ({
  getMainHttpClient: () => ({ fetch: vi.fn() })
}))

vi.mock('electron', () => ({ app: { isPackaged: false } }))
vi.mock('../claude/agent-view/agent-view-service', () => ({
  getClaudeAgentViewService: () => ({ reconcile: vi.fn(async () => {}) })
}))

function makeStore(options: { optedIn: boolean; automaticAccountSwitching: boolean }): Store {
  const settings: GlobalSettings = {
    ...getDefaultSettings('/home'),
    automaticAccountSwitching: options.automaticAccountSwitching,
    telemetry: {
      optedIn: options.optedIn,
      installId: '11111111-1111-4111-8111-111111111111',
      existedBeforeTelemetryRelease: false
    }
  }
  const stub = {
    getSettings: () => settings,
    updateSettings: vi.fn(),
    getRepos: () => []
  }
  // oxlint-disable-next-line typescript/consistent-type-assertions -- SAFETY: test stub implements only the Store methods called by initTelemetry and track.
  return stub as unknown as Store
}

describe('automatic account switch telemetry schemas', () => {
  it('accepts valid closed-enum attempt and continued payloads', () => {
    for (const provider of AUTOMATIC_ACCOUNT_SWITCH_PROVIDERS) {
      expect(
        automaticAccountSwitchAttemptSchema.safeParse({
          provider,
          surface: 'chat',
          outcome: 'moved',
          onward: false,
          hop: 0,
          runtime: 'local'
        }).success
      ).toBe(true)
    }

    for (const skip_reason of AUTOMATIC_ACCOUNT_SWITCH_SKIP_REASONS) {
      expect(
        automaticAccountSwitchAttemptSchema.safeParse({
          provider: 'claude',
          surface: 'terminal',
          outcome: 'skipped',
          skip_reason,
          onward: true,
          hop: 2,
          runtime: 'local'
        }).success
      ).toBe(true)
    }

    for (const failure_class of AUTOMATIC_ACCOUNT_SWITCH_FAILURE_CLASSES) {
      expect(
        automaticAccountSwitchAttemptSchema.safeParse({
          provider: 'codex',
          surface: 'chat',
          launch_source: 'orchestration',
          outcome: 'failed',
          failure_class,
          onward: false,
          hop: 0,
          runtime: 'remote'
        }).success
      ).toBe(true)
    }

    for (const result of AUTOMATIC_ACCOUNT_SWITCH_CONTINUED_RESULTS) {
      const needsRecover = result === 'turn_started' || result === 'turn_completed'
      if (needsRecover) {
        for (const recover_ms_bucket of AUTOMATIC_ACCOUNT_SWITCH_RECOVER_MS_BUCKETS) {
          expect(
            automaticAccountSwitchContinuedSchema.safeParse({
              provider: 'antigravity',
              surface: 'chat',
              hop: 1,
              result,
              recover_ms_bucket
            }).success
          ).toBe(true)
        }
      } else {
        expect(
          automaticAccountSwitchContinuedSchema.safeParse({
            provider: 'antigravity',
            surface: 'chat',
            hop: 1,
            result
          }).success
        ).toBe(true)
        expect(
          automaticAccountSwitchContinuedSchema.safeParse({
            provider: 'antigravity',
            surface: 'chat',
            hop: 1,
            result,
            recover_ms_bucket: '<10s'
          }).success
        ).toBe(false)
      }
    }

    expect(
      automaticAccountSwitchContinuedSchema.safeParse({
        provider: 'claude',
        surface: 'terminal',
        hop: 0,
        result: 'not_continued'
      }).success
    ).toBe(true)

    expect(appOpenedSchema.safeParse({ automatic_account_switching: true }).success).toBe(true)
  })

  it('rejects extra keys to keep account and session PII off the wire', () => {
    const forbiddenExtras = [
      { movedTo: 'Fake Work Account' },
      { movedFrom: 'Fake Personal Account' },
      { label: 'Fake Label' },
      { email: 'fake@example.com' },
      { accountId: 'acct-fake-1' },
      { sessionId: 'sess-fake-1' },
      { threadId: 'thread-fake-1' },
      { path: '/Users/fake/.claude' },
      { promptText: 'continue working' },
      { errorMessage: 'rate limit exceeded' }
    ]

    for (const extra of forbiddenExtras) {
      expect(
        automaticAccountSwitchAttemptSchema.safeParse({
          provider: 'claude',
          surface: 'chat',
          outcome: 'moved',
          onward: false,
          hop: 0,
          runtime: 'local',
          ...extra
        }).success
      ).toBe(false)

      expect(
        automaticAccountSwitchContinuedSchema.safeParse({
          provider: 'claude',
          surface: 'chat',
          hop: 0,
          result: 'turn_started',
          recover_ms_bucket: '<10s',
          ...extra
        }).success
      ).toBe(false)

      expect(
        appOpenedSchema.safeParse({
          automatic_account_switching: true,
          ...extra
        }).success
      ).toBe(false)
    }
  })

  it('enforces conditional fields and hop bounds', () => {
    // skipped requires skip_reason
    expect(
      automaticAccountSwitchAttemptSchema.safeParse({
        provider: 'claude',
        surface: 'chat',
        outcome: 'skipped',
        onward: false,
        hop: 0,
        runtime: 'local'
      }).success
    ).toBe(false)

    // moved rejects skip_reason and failure_class
    expect(
      automaticAccountSwitchAttemptSchema.safeParse({
        provider: 'claude',
        surface: 'chat',
        outcome: 'moved',
        skip_reason: 'all-paused',
        onward: false,
        hop: 0,
        runtime: 'local'
      }).success
    ).toBe(false)

    expect(
      automaticAccountSwitchAttemptSchema.safeParse({
        provider: 'claude',
        surface: 'chat',
        outcome: 'moved',
        failure_class: 'threw',
        onward: false,
        hop: 0,
        runtime: 'local'
      }).success
    ).toBe(false)

    // failed requires failure_class
    expect(
      automaticAccountSwitchAttemptSchema.safeParse({
        provider: 'codex',
        surface: 'terminal',
        outcome: 'failed',
        onward: false,
        hop: 0,
        runtime: 'local'
      }).success
    ).toBe(false)

    // turn_started requires recover_ms_bucket
    expect(
      automaticAccountSwitchContinuedSchema.safeParse({
        provider: 'codex',
        surface: 'chat',
        hop: 0,
        result: 'turn_started'
      }).success
    ).toBe(false)

    // hop bounds 0..5 integer
    expect(
      automaticAccountSwitchAttemptSchema.safeParse({
        provider: 'claude',
        surface: 'chat',
        outcome: 'moved',
        onward: true,
        hop: 6,
        runtime: 'local'
      }).success
    ).toBe(false)

    expect(
      automaticAccountSwitchContinuedSchema.safeParse({
        provider: 'claude',
        surface: 'chat',
        hop: -1,
        result: 'not_continued'
      }).success
    ).toBe(false)

    // validator registry includes both events
    expect(
      validate('automatic_account_switch_attempt', {
        provider: 'antigravity',
        surface: 'chat',
        outcome: 'superseded',
        onward: false,
        hop: 0,
        runtime: 'local'
      }).ok
    ).toBe(true)
    expect(
      validate('automatic_account_switch_continued', {
        provider: 'antigravity',
        surface: 'chat',
        hop: 0,
        result: 'turn_started',
        recover_ms_bucket: '10-60s'
      }).ok
    ).toBe(true)
  })

  it('buckets recovery durations and clamps hop counts', () => {
    expect(bucketAutomaticSwitchRecoverMs(-500)).toBe('<10s')
    expect(bucketAutomaticSwitchRecoverMs(Number.NaN)).toBe('<10s')
    expect(bucketAutomaticSwitchRecoverMs(9_999)).toBe('<10s')
    expect(bucketAutomaticSwitchRecoverMs(10_000)).toBe('10-60s')
    expect(bucketAutomaticSwitchRecoverMs(59_999)).toBe('10-60s')
    expect(bucketAutomaticSwitchRecoverMs(60_000)).toBe('1-5m')
    expect(bucketAutomaticSwitchRecoverMs(299_999)).toBe('1-5m')
    expect(bucketAutomaticSwitchRecoverMs(300_000)).toBe('5-30m')
    expect(bucketAutomaticSwitchRecoverMs(1_799_999)).toBe('5-30m')
    expect(bucketAutomaticSwitchRecoverMs(1_800_000)).toBe('>30m')

    expect(clampAutomaticSwitchHop(undefined)).toBe(0)
    expect(clampAutomaticSwitchHop(-2)).toBe(0)
    expect(clampAutomaticSwitchHop(3.9)).toBe(3)
    expect(clampAutomaticSwitchHop(99)).toBe(5)
  })
})

describe('automatic account switch telemetry local-only client behavior', () => {
  const CLEAR_ENV_VARS = [
    'ORCA_TELEMETRY_DISABLED',
    'DO_NOT_TRACK',
    'CI',
    'GITHUB_ACTIONS',
    'GITLAB_CI',
    'CIRCLECI',
    'TRAVIS',
    'BUILDKITE',
    'JENKINS_URL',
    'TEAMCITY_VERSION'
  ] as const

  beforeEach(() => {
    vi.resetModules()
    fakeInstances.length = 0
    vi.stubGlobal('ORCA_BUILD_IDENTITY', 'stable')
    vi.stubGlobal('ORCA_POSTHOG_WRITE_KEY', 'phc_test_key')
    for (const envVar of CLEAR_ENV_VARS) {
      vi.stubEnv(envVar, '')
    }
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  // Invariant: even opted-in settings with official build identity never instantiate PostHog or capture.
  it('produces no PostHog instance and no captures in the local-only build', async () => {
    const client = await import('./client')
    const helper = await import('./automatic-account-switch-telemetry')

    let runStart: (() => void) | undefined
    client.initTelemetry(makeStore({ optedIn: true, automaticAccountSwitching: true }), (cb) => {
      runStart = cb
      return () => {}
    })
    runStart?.()

    client.trackAppOpenedOnce()
    helper.trackAutomaticAccountSwitchAttemptResult({
      provider: 'claude',
      surface: 'chat',
      result: undefined,
      failed: true,
      onwardFallback: false,
      runtime: 'local'
    })
    helper.trackAutomaticAccountSwitchContinued({
      provider: 'claude',
      surface: 'chat',
      hop: 0,
      result: 'not_continued'
    })

    expect(fakeInstances).toHaveLength(0)
    await client.shutdownTelemetry()
  })
})
