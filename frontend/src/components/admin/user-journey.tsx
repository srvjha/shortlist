import { useQuery } from '@tanstack/react-query'
import { QueryView, Section } from '@/components/admin/admin-ui'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { errorMessage } from '@/lib/api/client'
import { adminUserJourneyQuery, adminUserSummaryQuery } from '@/lib/api/queries'
import type { AdminUserJourney } from '@/lib/api/types'
import { formatDateTime, formatNumber } from '@/lib/format'
import { cn } from '@/lib/utils'

type Status = AdminUserJourney['status']

const statuses: Record<
  Status,
  {
    label: string
    meaning: string
    variant: 'destructive' | 'default' | 'secondary' | 'outline'
  }
> = {
  stuck: {
    label: 'Stuck',
    meaning: 'Hit a problem and has not downloaded anything since.',
    variant: 'destructive',
  },
  paying: {
    label: 'Paying',
    meaning: 'On a plan they paid for.',
    variant: 'default',
  },
  activated: {
    label: 'Activated',
    meaning: 'Has downloaded something.',
    variant: 'secondary',
  },
  exploring: {
    label: 'Exploring',
    meaning: 'Active in the last 14 days, no download yet.',
    variant: 'outline',
  },
  quiet: {
    label: 'Gone quiet',
    meaning: 'Not seen for more than 14 days.',
    variant: 'outline',
  },
}

export function JourneyBadge({ status }: { status: Status }) {
  const { label, meaning, variant } = statuses[status]
  return (
    <Badge variant={variant} title={meaning}>
      {label}
    </Badge>
  )
}

export function UserJourney({ userId }: { userId: string }) {
  const journey = useQuery(adminUserJourneyQuery(userId))
  return (
    <Section
      title="Journey"
      description={journey.data && statuses[journey.data.status].meaning}
      actions={journey.data && <JourneyBadge status={journey.data.status} />}
    >
      <Summary userId={userId} />
      <QueryView query={journey}>{(data) => <Steps data={data} />}</QueryView>
    </Section>
  )
}

function Summary({ userId }: { userId: string }) {
  const { data, error, isPending, isFetching, refetch } = useQuery(
    adminUserSummaryQuery(userId),
  )
  return (
    <div className="rounded-lg border p-4" aria-live="polite">
      {isPending || (error && isFetching) ? (
        <div className="flex flex-col gap-2" aria-busy="true">
          <span className="sr-only">Writing a summary</span>
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-4 w-full max-w-prose" />
          <Skeleton className="h-4 w-2/3 max-w-prose" />
        </div>
      ) : error ? (
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
          <p className="text-muted-foreground">
            No summary this time: {errorMessage(error)}
          </p>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      ) : (
        <div className="flex max-w-prose flex-col gap-1.5">
          <p className="font-semibold">{data.headline}</p>
          <p>{data.summary}</p>
          {data.nextStep && (
            <p>
              <span className="font-medium">Next step:</span> {data.nextStep}
            </p>
          )}
          <p className="text-sm text-muted-foreground">
            Written by AI from the steps below.
          </p>
        </div>
      )}
    </div>
  )
}

const dots = {
  good: 'bg-primary',
  bad: 'bg-destructive',
  neutral: 'bg-muted-foreground/40',
}

function Steps({ data }: { data: AdminUserJourney }) {
  return (
    <div className="flex flex-col gap-3">
      <ol
        className="flex max-h-96 flex-col gap-3 overflow-y-auto rounded-lg border p-4 text-sm focus-visible:outline-2 focus-visible:outline-ring"
        tabIndex={0}
        aria-label="Steps, newest first"
      >
        {[...data.events].reverse().map((step) => {
          const minutes = Math.round(
            (Date.parse(step.until) - Date.parse(step.at)) / 60_000,
          )
          return (
            <li
              key={`${step.at}-${step.text}`}
              className="grid grid-cols-[auto_1fr] gap-x-3 sm:grid-cols-[auto_1fr_auto]"
            >
              <span
                className={cn('mt-1.5 size-2 rounded-full', dots[step.tone])}
                aria-hidden
              />
              <div className="min-w-0">
                <p>
                  {step.tone === 'bad' && (
                    <span className="sr-only">Problem: </span>
                  )}
                  {step.text}
                  {step.count > 1 && (
                    <span className="text-muted-foreground">
                      {' '}
                      {formatNumber(step.count)} times
                      {minutes > 0 && ` over ${formatNumber(minutes)} min`}
                    </span>
                  )}
                </p>
                {step.note && (
                  <p className="mt-1 break-words whitespace-pre-line text-muted-foreground">
                    {step.note}
                  </p>
                )}
              </div>
              <time
                dateTime={step.at}
                className="text-muted-foreground tabular-nums max-sm:col-start-2"
              >
                {formatDateTime(step.at)}
              </time>
            </li>
          )
        })}
      </ol>
      {data.hidden > 0 && (
        <p className="text-sm text-muted-foreground">
          {formatNumber(data.hidden)} older steps not shown.
        </p>
      )}
    </div>
  )
}
