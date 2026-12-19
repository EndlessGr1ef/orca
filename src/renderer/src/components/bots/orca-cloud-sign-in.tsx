// Local-only build: Orca Cloud is disabled, so no Orca sign-in prompt or button is offered.
// These components keep their signatures so existing call sites compile; they render a
// non-interactive "unavailable" notice instead of starting a sign-in.
import React from 'react'
import { Button } from '@/components/ui/button'
import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { translate } from '@/i18n/i18n'
import { useTranslate } from '@/i18n/use-translate'
import { cn } from '@/lib/class-names'
import type { ExecutionHostId } from '../../../../shared/execution-host/execution-host'

const LOCAL_ONLY_CLOUD_UNAVAILABLE = translate(
  'bots.cloudSignIn.localOnlyDisabled',
  'Orca Cloud is unavailable in this local-only build.'
)

function UnavailableNotice({
  className,
  text
}: {
  className?: string
  text?: string
}): React.JSX.Element {
  return (
    <p
      role="note"
      data-local-only-disabled="orca-cloud-sign-in"
      className={cn('text-xs text-muted-foreground', className)}
    >
      {text ?? LOCAL_ONLY_CLOUD_UNAVAILABLE}
    </p>
  )
}

/** Local-only build: never renders a usable sign-in button. */
export function OrcaCloudSignInButton({
  onSignedIn: _onSignedIn,
  ...props
}: Omit<React.ComponentProps<typeof Button>, 'onClick' | 'type'> & {
  onSignedIn?: () => unknown
}): React.JSX.Element {
  return <UnavailableNotice className={props.className} />
}

export function orcaCloudSignInReason(what: 'slack' | 'github' | 'linear' | 'discord'): string {
  switch (what) {
    case 'slack':
      return translate(
        'bots.cloudSignIn.slackLocalOnly',
        'Slack connects through Orca Cloud, which is unavailable in this local-only build.'
      )
    case 'github':
      return translate(
        'bots.cloudSignIn.githubLocalOnly',
        'GitHub connects through Orca Cloud, which is unavailable in this local-only build.'
      )
    case 'linear':
      return translate(
        'bots.cloudSignIn.linearLocalOnly',
        'Linear connects through Orca Cloud, which is unavailable in this local-only build.'
      )
    case 'discord':
      return translate(
        'bots.cloudSignIn.discordLocalOnly',
        'Discord connects through Orca Cloud, which is unavailable in this local-only build.'
      )
  }
}

/** A dialog's whole body while a cloud feature is unavailable: explanation with Cancel only. */
export function OrcaCloudSignInDialogBody({
  title,
  reason,
  onCancel,
  corner
}: {
  title: string
  reason: string
  onCancel: () => void
  onSignedIn?: () => unknown
  onSignInStart?: (attempt: Promise<void>) => void
  corner?: React.ReactNode
}): React.JSX.Element {
  const t = useTranslate()
  return (
    <>
      <DialogHeader>
        {corner ? (
          <div className="flex min-w-0 items-center gap-2">
            <DialogTitle className="min-w-0 flex-1">{title}</DialogTitle>
            {corner}
          </div>
        ) : (
          <DialogTitle>{title}</DialogTitle>
        )}
        <DialogDescription>{reason}</DialogDescription>
      </DialogHeader>
      <DialogFooter>
        <Button type="button" onClick={onCancel}>
          {t('common.cancel', 'Cancel')}
        </Button>
      </DialogFooter>
    </>
  )
}

/** Local-only build: renders a disabled notice in place of the setup's cloud content. */
export function OrcaCloudSignInGate({
  hostId: _hostId,
  title,
  reason,
  onCancel,
  corner
}: {
  hostId?: ExecutionHostId
  title: string
  reason: string
  onCancel: () => void
  onSignInStart?: (attempt: Promise<void>) => void
  resume?: () => Promise<unknown>
  corner?: React.ReactNode
  frame?: (body: React.JSX.Element) => React.ReactNode
  children: React.ReactNode
}): React.JSX.Element {
  return (
    <OrcaCloudSignInDialogBody title={title} reason={reason} onCancel={onCancel} corner={corner} />
  )
}

/** Local-only build: inline notice with no Sign in action. */
export function OrcaCloudSignInLine({
  text,
  className
}: {
  text: string
  onSignedIn?: () => unknown
  link?: boolean
  className?: string
}): React.JSX.Element {
  return (
    <UnavailableNotice className={className} text={`${text} ${LOCAL_ONLY_CLOUD_UNAVAILABLE}`} />
  )
}

/** How a connector row reads in the local-only build: Orca Cloud connectors are unavailable. */
export function signedOutConnectorFace(): {
  description: string
  status: { label: string; tone: 'neutral' }
} {
  return {
    description: translate(
      'bots.cloudSignIn.localOnlyPaused',
      'Unavailable in this local-only build'
    ),
    status: { label: translate('bots.cloudSignIn.unavailable', 'Unavailable'), tone: 'neutral' }
  }
}
