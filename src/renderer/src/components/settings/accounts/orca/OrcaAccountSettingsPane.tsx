import { CircleUserRound } from 'lucide-react'
import { translate } from '@/i18n/i18n'
import { useTranslate, type Translate } from '@/i18n/use-translate'

export function accountStatusCopy(
  state: 'local' | 'unconfigured' | 'connected' | 'reconnect-required' | undefined,
  email: string | undefined,
  t: Translate = translate
): string {
  if (state === 'connected') {
    return email ?? t('auto.components.settings.orcaAccount.connected', 'Connected')
  }
  if (state === 'reconnect-required') {
    return t(
      'auto.components.settings.orcaAccount.reconnectRequired',
      'Orca Cloud is unavailable in this local-only build.'
    )
  }
  if (state === 'unconfigured') {
    return t(
      'auto.components.settings.orcaAccount.unavailable',
      'Orca sign-in is unavailable in this build.'
    )
  }
  if (state === 'local') {
    return t(
      'auto.components.settings.orcaAccount.signedOut',
      'Orca Cloud is unavailable in this local-only build.'
    )
  }
  return t('auto.components.settings.orcaAccount.checking', 'Checking account status…')
}

/** An Orca account's row: who it is, its status line, then the row's actions. */
export function OrcaAccountHeader({
  name,
  line,
  children
}: {
  name: string | undefined
  line: string
  children: React.ReactNode
}): React.JSX.Element {
  const t = useTranslate()
  return (
    <div className="flex flex-wrap items-center gap-4">
      <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <CircleUserRound className="size-5" />
      </div>
      <div className="min-w-0 grow basis-48 space-y-1">
        <p className="text-sm font-medium">
          {name?.trim() || t('auto.components.settings.orcaAccount.account', 'Orca account')}
        </p>
        <p className="text-xs text-muted-foreground wrap-anywhere">{line}</p>
      </div>
      {children}
    </div>
  )
}

// Local-only build: Orca Cloud accounts are unavailable; never show sign-in or account controls.
export function OrcaAccountSettingsPane(): React.JSX.Element {
  const t = useTranslate()
  return (
    <p className="py-3 text-sm text-muted-foreground">
      {t(
        'auto.components.settings.orcaAccount.localOnlyDisabled',
        'Orca Cloud accounts are unavailable in this local-only build.'
      )}
    </p>
  )
}
