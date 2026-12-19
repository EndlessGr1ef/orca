import { Files, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useTranslate } from '@/i18n/use-translate'

export function ArtifactsPageErrorBanner({
  error,
  loading,
  onRetry
}: {
  error: string
  loading: boolean
  onRetry: () => void
}): React.JSX.Element {
  const t = useTranslate()
  return (
    <div
      role="alert"
      className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-destructive/30 bg-destructive/10 px-(--rail-page-gutter) py-2"
    >
      <p className="min-w-0 flex-1 text-xs text-destructive">{error}</p>
      <Button type="button" variant="outline" size="xs" disabled={loading} onClick={onRetry}>
        {t('auto.components.artifacts.ArtifactsPage.retry', 'Retry')}
      </Button>
    </div>
  )
}

export function ArtifactsPageAuthState({
  needsReconnect: _needsReconnect,
  configured: _configured,
  onOpenAccountSettings: _onOpenAccountSettings
}: {
  needsReconnect: boolean
  configured: boolean
  onOpenAccountSettings: () => void
}): React.JSX.Element {
  const t = useTranslate()
  return (
    <div className="flex min-h-72 flex-1 flex-col items-center justify-center gap-3 px-5 py-5 text-center md:px-8">
      <Files className="size-8 text-muted-foreground" />
      <h2 className="text-sm font-semibold">
        {t(
          'auto.components.artifacts.ArtifactsPage.localOnlyDisabledHeading',
          'Shared artifacts need Orca Cloud'
        )}
      </h2>
      <p className="max-w-sm text-xs leading-5 text-muted-foreground">
        {t(
          'auto.components.artifacts.ArtifactsPage.localOnlyDisabledCopy',
          'Shared artifacts are unavailable in this local-only build.'
        )}
      </p>
    </div>
  )
}

export function ArtifactsPageEmptyState({
  hasMore,
  loadingMore,
  publishingBlocked,
  publishingBlockedByTeam,
  onLoadMore,
  onOpenArtifactsSettings
}: {
  hasMore: boolean
  loadingMore: boolean
  publishingBlocked: boolean
  publishingBlockedByTeam: boolean
  onLoadMore: () => void
  onOpenArtifactsSettings: () => void
}): React.JSX.Element {
  const t = useTranslate()
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-2 px-5 py-5 text-center md:px-8">
      <Files className="size-8 text-muted-foreground" />
      <h2 className="text-sm font-semibold">
        {hasMore
          ? t(
              'auto.components.artifacts.ArtifactsPage.moreAvailable',
              'More artifacts are available'
            )
          : publishingBlocked || publishingBlockedByTeam
            ? t('auto.components.artifacts.ArtifactsPage.publishingOff', 'Publishing is turned off')
            : t('auto.components.artifacts.ArtifactsPage.empty', 'No shared artifacts')}
      </h2>
      <p className="max-w-sm text-xs leading-5 text-muted-foreground">
        {hasMore
          ? t(
              'auto.components.artifacts.ArtifactsPage.moreAvailableCopy',
              'Load the next page to continue.'
            )
          : publishingBlockedByTeam
            ? t('settings.artifacts.teamDisabled', 'Artifact sharing is turned off by your team.')
            : publishingBlocked
              ? t(
                  'auto.components.artifacts.ArtifactsPage.publishingOffCopy',
                  'Nothing on this device can create a public artifact link yet. Allow publishing in Settings → Artifacts, then share from an open HTML or Markdown file or ask your agent.'
                )
              : t(
                  'auto.components.artifacts.ArtifactsPage.emptyCopy',
                  'Open an HTML or Markdown file and select Share as artifact, or ask your agent to share it.'
                )}
      </p>
      {!hasMore && publishingBlocked && !publishingBlockedByTeam ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-1"
          onClick={onOpenArtifactsSettings}
        >
          {t('auto.components.artifacts.ArtifactsPage.openArtifactsSettings', 'Artifact settings')}
        </Button>
      ) : null}
      {hasMore ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-1"
          disabled={loadingMore}
          onClick={onLoadMore}
        >
          {loadingMore ? <Loader2 className="animate-spin" /> : null}
          {t('auto.components.artifacts.ArtifactCollection.loadMore', 'Load more')}
        </Button>
      ) : null}
    </div>
  )
}
