import { Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Spinner } from '@/components/ui/spinner'
import { useCheckout } from '@/hooks/use-checkout'
import { plans } from '@/lib/plans'
import {
  offerNote,
  offerPriceOf,
  priceNote,
  priceOf,
  usePricing,
} from '@/lib/pricing'
import { setUpgradeOpener } from '@/lib/upgrade'

const pro = plans.find((plan) => plan.id === 'pro')!

// Shown in place of the Tailor button or the chat box once a Free account has none left, and in the upgrade dialog.
export function UpgradeCard({
  title,
  onNavigate,
}: {
  title?: string
  onNavigate?: () => void
}) {
  const { checkout } = useCheckout()
  const pricing = usePricing()
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-primary/30 bg-primary/5 p-4">
      <div className="flex flex-col gap-1">
        {title && <p className="text-sm font-semibold">{title}</p>}
        <p className="text-sm text-muted-foreground">
          Basic gives you 60 tailored resumes a month and unlimited AI edits,
          for {offerPriceOf('pro', pricing) ?? priceOf('pro', pricing)}{' '}
          {pro.period}. {priceNote('pro')}
        </p>
        {offerNote('pro', pricing) && (
          <p className="text-sm">
            <mark className="rounded-[2px] bg-highlight px-1 text-highlight-foreground">
              {offerNote('pro', pricing)}
            </mark>
          </p>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button
          onClick={() => checkout.mutate('pro')}
          disabled={checkout.isPending}
        >
          {checkout.isPending && <Spinner data-icon="inline-start" />}
          {pro.cta}
        </Button>
        <Button variant="ghost" asChild>
          <Link to="/billing" onClick={onNavigate}>
            See all plans
          </Link>
        </Button>
      </div>
    </div>
  )
}

// Mounted once in the app. Any plan limit opens it in place, so the moment someone wants more doesn't end in a toast.
export function UpgradeDialog() {
  const [reason, setReason] = useState<string | null>(null)
  useEffect(() => setUpgradeOpener(setReason), [])
  return (
    <Dialog
      open={reason !== null}
      onOpenChange={(open) => !open && setReason(null)}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Upgrade to keep going</DialogTitle>
          <DialogDescription>{reason}</DialogDescription>
        </DialogHeader>
        <UpgradeCard onNavigate={() => setReason(null)} />
      </DialogContent>
    </Dialog>
  )
}
