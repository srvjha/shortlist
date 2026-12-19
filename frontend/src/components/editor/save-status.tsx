import { CheckIcon, CloudOffIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'

export type SaveState = 'saved' | 'saving' | 'unsaved' | 'error'

export function SaveStatus({
  state,
  problem,
  onRetry,
}: {
  state: SaveState
  problem?: string | null
  onRetry?: () => void
}) {
  return (
    <span
      className="flex items-center gap-1.5 text-sm text-muted-foreground"
      aria-live="polite"
    >
      {state === 'saving' && (
        <>
          <Spinner />
          <span className="max-sm:sr-only">Saving…</span>
        </>
      )}
      {state === 'saved' && (
        <>
          <CheckIcon className="size-4" />
          <span className="max-sm:sr-only">Saved</span>
        </>
      )}
      {state === 'unsaved' && (
        <span className="max-sm:sr-only">Unsaved changes</span>
      )}
      {state === 'error' && (
        <span className="flex items-center gap-1.5 text-destructive">
          <CloudOffIcon className="size-4" />
          <span className="sm:hidden">Not saved</span>
          <span className="max-sm:sr-only">
            {problem ? `Couldn't save: ${problem}` : "Couldn't save"}
          </span>
          {onRetry && (
            <Button
              variant="link"
              size="sm"
              className="h-auto p-0"
              onClick={onRetry}
            >
              Retry
            </Button>
          )}
        </span>
      )}
    </span>
  )
}
