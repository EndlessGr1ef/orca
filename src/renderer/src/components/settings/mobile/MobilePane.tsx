import type React from 'react'
import { useTranslate } from '@/i18n/use-translate'

export function MobilePane(): React.JSX.Element {
  const t = useTranslate()
  // Local-only build: no QR, pairing offer, relay status or device list is shown or polled.
  return (
    <p className="py-3 text-sm text-muted-foreground">
      {t(
        'auto.components.settings.MobilePane.localOnlyDisabled',
        'Orca Mobile pairing is unavailable in this local-only build.'
      )}
    </p>
  )
}
