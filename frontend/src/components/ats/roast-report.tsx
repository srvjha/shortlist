import { Link } from '@tanstack/react-router'
import {
  FeatherIcon,
  FlameIcon,
  DramaIcon,
  ZapIcon,
  RotateCcwIcon,
  Share2Icon,
  WrenchIcon,
} from 'lucide-react'
import { useState, useRef } from 'react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import type { AtsReport } from '@/lib/api/types'
import { levels } from '@/lib/roast'
import type { Heat, Language } from '@/lib/roast'
import { site } from '@/lib/site'
import { toast } from '@/lib/toast'

const pageUrl = `${site.url}/roast-my-cv`

const icons = {
  soft: FeatherIcon,
  harsh: ZapIcon,
  funny: DramaIcon,
  ultra: FlameIcon,
}

export function RoastOptions({
  heat,
  emoji,
  language,
  setLanguage,
  setHeat,
  setEmoji,
}: {
  heat: Heat
  emoji: boolean
  language: Language
  setLanguage: (value: Language) => void
  setHeat: (level: Heat) => void
  setEmoji: (enabled: boolean) => void
}) {
  const [confirmUltra, setConfirmUltra] = useState(false)
  const ultraInput = useRef<HTMLInputElement>(null)
  return (
    <fieldset className="min-w-0">
      <legend className="sr-only">Roast level</legend>
      <div className="mb-3 flex items-center justify-between">
        <span className="font-serif text-xl font-semibold">
          Pick your roast
        </span>
        <label className="flex items-center gap-2 text-sm">
          Emojis <Switch checked={emoji} onCheckedChange={setEmoji} />
        </label>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {(Object.keys(levels) as Heat[]).map((level) => {
          const [title, hint] = levels[level]
          const Icon = icons[level]
          return (
            <label
              key={level}
              className="relative flex cursor-pointer flex-col gap-1 rounded-xl border p-3 transition-colors hover:bg-muted has-checked:border-primary has-checked:bg-primary/10 has-focus-visible:ring-2 has-focus-visible:ring-ring"
            >
              <input
                className="absolute top-3 right-3 size-4 accent-primary"
                type="radio"
                name="roast-level"
                checked={heat === level}
                ref={level === 'ultra' ? ultraInput : undefined}
                onChange={() => {
                  if (level === 'ultra') setConfirmUltra(true)
                  else setHeat(level)
                }}
              />
              <Icon
                aria-hidden
                className={
                  level === 'ultra'
                    ? 'mb-1 size-5 text-orange-600 dark:text-orange-400'
                    : 'mb-1 size-5 text-primary'
                }
              />
              <span className="font-semibold">{title}</span>
              <span className="text-xs text-muted-foreground">{hint}</span>
            </label>
          )
        })}
      </div>
      <div className="mt-4 flex items-center justify-between gap-2 text-sm">
        <span>Roast language</span>
        <div className="flex rounded-lg bg-muted p-1">
          {(['English', 'Hinglish'] as const).map((value) => (
            <button
              type="button"
              key={value}
              aria-pressed={value === language}
              onClick={() => setLanguage(value)}
              className="rounded-md px-3 py-2 font-medium aria-pressed:bg-background aria-pressed:shadow-sm"
            >
              {value}
            </button>
          ))}
        </div>
      </div>
      <AlertDialog open={confirmUltra} onOpenChange={setConfirmUltra}>
        <AlertDialogContent
          onCloseAutoFocus={(event) => {
            event.preventDefault()
            ultraInput.current?.focus()
          }}
        >
          <AlertDialogHeader>
            <AlertDialogMedia>
              <FlameIcon aria-hidden />
            </AlertDialogMedia>
            <AlertDialogTitle>Ready for Ultra Roast?</AlertDialogTitle>
            <AlertDialogDescription>
              Expect strong language and ruthless jokes about your CV. Every
              burn still comes with a fix.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => setHeat('ultra')}>
              Bring the heat
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </fieldset>
  )
}

export function RoastReport({
  report,
  heat,
  emoji,
  onReset,
}: {
  heat: Heat
  emoji: boolean
  report: AtsReport
  onReset: () => void
}) {
  const roast = report.roast
  if (!roast) return null
  const shareText = `${emoji ? levels[heat][2] + ' ' : ''}My resume got roasted (${levels[heat][0]}): ${report.score}/100. Roast yours, free:`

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
              {report.score}
            </span>
            <span className="text-sm">/100</span>
          </div>
          <figcaption className="flex flex-col gap-2">
            <p className="sr-only">Score {report.score} out of 100.</p>
            <p className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
              {levels[heat][0]} · AI verdict
            </p>
            <p className="font-serif text-3xl font-semibold tracking-tight">
              {roast.label}
            </p>
            <p aria-live="polite" className="text-lg text-muted-foreground">
              {emoji && levels[heat][2] + ' '}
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
          {roast.burns.length} {roast.burns.length === 1 ? 'burn' : 'burns'},
          each with a fix
        </h2>
        <ol className="flex flex-col gap-3">
          {roast.burns.map((burn, index) => (
            <li key={index} className="rounded-xl border bg-card p-5">
              <h3 className="mb-3 font-semibold text-primary">
                {burn.section}
              </h3>
              <blockquote className="mb-3 border-l-2 pl-3 text-sm text-muted-foreground wrap-anywhere">
                “{burn.quote}”
              </blockquote>
              <p className="font-serif text-lg">
                {emoji && ['🎯 ', '👀 ', '🫠 ', '💥 ', '🔥 '][index % 5]}
                {burn.joke}
              </p>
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
          Your score comes from the ATS checker. The full, joke-free breakdown
          is on the{' '}
          <Link
            to="/ats-checker"
            className="underline underline-offset-2 hover:text-foreground"
          >
            ATS checker
          </Link>
          .
        </p>
      </section>
    </div>
  )
}
