import { describe, expect, it } from 'vitest'
import { shouldShowMobileButton } from './SidebarNav'

describe('sidebar Mobile item visibility', () => {
  // Local-only build: the mobile sidebar entry stays hidden even for a legacy saved preference.
  it('stays hidden for a saved legacy showMobileButton choice', () => {
    expect(shouldShowMobileButton(null)).toBe(false)
    expect(shouldShowMobileButton(undefined)).toBe(false)
    expect(shouldShowMobileButton({})).toBe(false)
    expect(shouldShowMobileButton({ showMobileButton: true })).toBe(false)
    expect(shouldShowMobileButton({ showMobileButton: false })).toBe(false)
  })
})
