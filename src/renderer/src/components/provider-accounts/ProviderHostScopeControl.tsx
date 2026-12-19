import type { ProviderHostScope } from './provider-account-scope'
import { useTranslate } from '@/i18n/use-translate'

type ProviderHostScopeControlProps = {
  labelPrefix: string
  scope: ProviderHostScope
  className?: string
}

export function ProviderHostScopeControl({
  labelPrefix,
  scope,
  className
}: ProviderHostScopeControlProps): React.JSX.Element {
  const t = useTranslate()

  return (
    <div className={className}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        {/* Wrap actions before narrow integration cards collapse the scope copy. */}
        <div className="min-w-[min(14rem,100%)] flex-1">
          <span className="font-medium text-foreground">
            {t(
              'auto.components.settings.ProviderHostScopeControl.scope_label',
              '{{value0}}: {{value1}}',
              { value0: labelPrefix, value1: scope.label }
            )}
          </span>
          <div className="mt-0.5 text-muted-foreground">{scope.description}</div>
        </div>
        {/* Local-only build: Remote Orca Servers settings are removed, so no host-switching entry is offered. */}
      </div>
    </div>
  )
}
