import React from 'react'
import { Button } from '@/components/ui/button'
import { useTranslate } from '@/i18n/use-translate'
import { useBotHostLabel } from './use-bot-host-label'
import { startBotHostSignIn } from '@/lib/bot-host-orca-account'
import { showSignInBesidePage } from './BotConnectorsHostNotice'
import { BotHostSignInBlocked, useBotHostSignInFromHere } from './bot-host-sign-in-from-here'
import type { Bot } from '../../../../shared/bot-types'
import { appStoreActions } from '@/store/actions'

const LOCAL_ONLY_DISABLE_BOT_HOST_SIGN_IN = true

/**
 * A setup dialog's way out of "signed out of Orca": the sign-in of the computer the bot runs on.
 * A server's continues on the bot's Connectors notice, which shows its code to check; only a verified
 * server whose sign-in can work offers one, and any other says what stands in the way.
 */
// Local-only build: never renders a bot-host Orca sign-in button.
export function BotHostSignInButton({
  bot,
  onClose
}: {
  bot: Bot
  onClose: () => void
}): React.JSX.Element | null {
  const t = useTranslate()
  const host = useBotHostLabel(bot.hostId)
  const openSettingsTarget = appStoreActions.openSettingsTarget
  const openSettingsPage = appStoreActions.openSettingsPage
  const signInFromHere = useBotHostSignInFromHere(bot.hostId)
  if (LOCAL_ONLY_DISABLE_BOT_HOST_SIGN_IN) {
    return (
      <p className="text-xs text-muted-foreground">
        {t(
          'bots.host.signIn.localOnlyDisabled',
          'Orca Cloud sign-in for bot hosts is unavailable in this local-only build.'
        )}
      </p>
    )
  }
  if (host && signInFromHere !== 'start') {
    return signInFromHere === null ? null : (
      <div className="flex flex-col gap-1 text-sm text-muted-foreground">
        <BotHostSignInBlocked hostId={bot.hostId} host={host} why={signInFromHere} />
      </div>
    )
  }
  if (host) {
    return (
      <Button
        onClick={() => {
          onClose()
          showSignInBesidePage(bot.hostId, bot)
          void startBotHostSignIn(bot.hostId, bot)
        }}
      >
        {t('bots.host.signIn.start', 'Sign in on {{host}}', { host })}
      </Button>
    )
  }
  return (
    <Button
      onClick={() => {
        onClose()
        openSettingsTarget({ pane: 'orca-account', repoId: null })
        openSettingsPage()
      }}
    >
      {t('bots.slack.connection.signIn', 'Sign in')}
    </Button>
  )
}
