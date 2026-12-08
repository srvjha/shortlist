import { Link } from '@tanstack/react-router'
import { FlameIcon, RotateCcwIcon, Share2Icon, WrenchIcon } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import type { AtsReport } from '@/lib/api/types'
import { useSession } from '@/lib/auth-client'
import { roastOf } from '@/lib/roast'
import type { Heat } from '@/lib/roast'
import { site } from '@/lib/site'
import { toast } from '@/lib/toast'

const pageUrl = `${site.url}/roast-my-cv`

// The roast of one ATS report. The card is made to be screenshotted, so it carries the score and jokes,
// never anything from the resume itself.
export function RoastReport({
  report,
  onReset,
}: {
  report: AtsReport
  onReset: () => void
}) {
  const { data: session } = useSession()
  const [heat, setHeat] = useState<Heat>('spicy')
  const roast = roastOf(report, heat)
  const shareText = `My resume got roasted: ${roast.score}/100, "${roast.label}". Roast yours, free:`

  async function share() {
    // Desktop Firefox has no share sheet, so it copies instead.
    if ((navigator.share as Navigator['share'] | undefined) !== undefined) {
      try {
        await navigator.share({ text: shareText, url: pageUrl })
      } catch {
        // Closing the share sheet is not an error.
      }
      return
    }
    try {
      await navigator.clipboard.writeText(`${shareText} ${pageUrl}`)
      toast('Copied. Paste it anywhere.')
    } catch {
      toast.error('Could not copy. Take a screenshot of the card instead.')
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ToggleGroup
          type="single"
          variant="outline"
          value={heat}
          onValueChange={(value) => value && setHeat(value as Heat)}
          aria-label="Roast heat"
        >
          <ToggleGroupItem
            value="mild"
            className="h-11 px-4 data-[state=on]:border-primary data-[state=on]:bg-primary/10 data-[state=on]:text-primary"
          >
            Mild
          </ToggleGroupItem>
          <ToggleGroupItem
            value="spicy"
            className="h-11 px-4 data-[state=on]:border-primary data-[state=on]:bg-primary/10 data-[state=on]:text-primary"
          >
            <FlameIcon aria-hidden data-icon="inline-start" />
            Spicy
          </ToggleGroupItem>
        </ToggleGroup>
        <Button variant="outline" className="h-11" onClick={onReset}>
          <RotateCcwIcon data-icon="inline-start" />
          Roast another resume
        </Button>
      </div>

      <figure className="relative overflow-hidden rounded-2xl border bg-card p-6 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <div
            aria-hidden
            className="flex size-28 shrink-0 -rotate-6 flex-col items-center justify-center rounded-full border-[3px] border-destructive text-destructive"
          >
            <span className="font-serif text-4xl font-semibold leading-none">
              {roast.score}
            </span>
            <span className="text-sm">/100</span>
          </div>
          <figcaption className="flex flex-col gap-2">
            <p className="sr-only">Score {roast.score} out of 100.</p>
            <p className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
              Roast verdict
            </p>
            <p className="font-serif text-3xl font-semibold tracking-tight">
              {roast.label}
            </p>
            <p aria-live="polite" className="text-lg text-muted-foreground">
              {roast.verdict}
            </p>
          </figcaption>
        </div>
        <p className="mt-6 text-sm text-muted-foreground">
          Roasted at {site.displayDomain}/roast-my-cv
        </p>
      </figure>

      <div className="flex flex-wrap gap-3">
        <Button className="h-11" onClick={share}>
          <Share2Icon data-icon="inline-start" />
          Share the roast
        </Button>
        <Button asChild variant="outline" className="h-11">
          <a
            href={`https://x.com/intent/post?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(pageUrl)}`}
            target="_blank"
            rel="noreferrer"
          >
            Post on X
          </a>
        </Button>
      </div>

      <section aria-labelledby="burns" className="flex flex-col gap-4">
        <h2 id="burns" className="text-2xl font-semibold tracking-tight">
          {roast.burns.length === 0
            ? 'Nothing to roast'
            : `${roast.burns.length} ${roast.burns.length === 1 ? 'burn' : 'burns'}, each with its fix`}
        </h2>
        {roast.burns.length === 0 && (
          <p className="text-muted-foreground">
            Every check passed. We are as disappointed as you are proud.
          </p>
        )}
        <ol className="flex flex-col gap-3">
          {roast.burns.map((burn) => (
            <li key={burn.id} className="rounded-xl border bg-card p-5">
              <p className="font-serif text-lg">{burn.joke}</p>
              <p className="mt-3 flex gap-2 text-muted-foreground">
                <WrenchIcon
                  aria-hidden
                  className="mt-1 size-4 shrink-0 text-primary"
                />
                <span>
                  <span className="font-medium text-foreground">Fix: </span>
                  {burn.fix}
                </span>
              </p>
            </li>
          ))}
        </ol>
        <p className="text-sm text-muted-foreground">
          {roast.survived} {roast.survived === 1 ? 'check' : 'checks'} survived
          the roast. The full, joke-free breakdown is on the{' '}
          <Link
            to="/ats-checker"
            className="underline underline-offset-2 hover:text-foreground"
          >
            ATS checker
          </Link>
          .
        </p>
      </section>

      <div className="flex flex-col gap-3 rounded-xl bg-muted/50 p-5">
        <p className="font-sans font-semibold">Fix these in {site.name}</p>
        <p className="text-sm text-muted-foreground">
          Import this resume and the AI fixes these issues using only what is
          already in it. You approve every change. Free to start.
        </p>
        <Button asChild className="h-11 sm:self-start">
          {session ? (
            <Link to="/resumes/new" search={{ source: 'upload' }}>
              Import my resume
            </Link>
          ) : (
            <Link
              to="/login"
              search={{
                mode: 'signup',
                redirect: '/resumes/new?source=upload',
              }}
            >
              Fix my resume
            </Link>
          )}
        </Button>
      </div>
    </div>
  )
}
