// Local-only build: Orca Cloud sign-in is disabled, so no sign-in button or waiting state is rendered.
import { useTranslate } from '@/i18n/use-translate'
import { cn } from '@/lib/class-names'

type OrcaSignInButtonProps = {
  children?: React.ReactNode
  disabled?: boolean
  onConnected?: () => void
  className?: string
  [key: string]: unknown
}

export function OrcaSignInButton({
  children: _children,
  ...props
}: OrcaSignInButtonProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <p
      role="note"
      data-local-only-disabled="orca-sign-in-button"
      className={cn('text-xs text-muted-foreground', props.className)}
    >
      {t(
        'auto.components.OrcaSignInProgress.localOnlyDisabled',
        'Orca Cloud sign-in is unavailable in this local-only build.'
      )}
    </p>
  )
}

export function OrcaSignInWaitNotice({
  className: _className,
  cancelLabel: _cancelLabel
}: {
  className?: string
  cancelLabel?: string
}): React.JSX.Element | null {
  return null
}
