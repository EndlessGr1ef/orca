import { describe, expect, it } from 'vitest'
import { getOrcaCloudAuthConfig } from './profile-cloud-auth-config'

describe('local-only Orca cloud auth config', () => {
  // Invariant: neither dev overrides nor packaged managed env can configure Orca Cloud sign-in.
  it('never configures cloud auth from build or environment', () => {
    const env = {
      ORCA_CLOUD_API_URL: 'http://127.0.0.1:8787',
      ORCA_CLOUD_CLIENT_ID: 'local-client'
    } satisfies NodeJS.ProcessEnv
    expect(getOrcaCloudAuthConfig(env, false, false)).toEqual({
      configured: false,
      setupMessage: 'Orca Cloud sign-in is disabled in this local-only build.'
    })
    expect(getOrcaCloudAuthConfig({}, true, true)).toEqual({
      configured: false,
      setupMessage: 'Orca Cloud sign-in is disabled in this local-only build.'
    })
  })
})
