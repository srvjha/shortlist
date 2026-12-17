import { useQuery } from '@tanstack/react-query'
import { pricingQuery } from '@/lib/api/queries'
import type { Pricing } from '@/lib/api/types'
import { formatDate, formatMoney } from '@/lib/format'

export type PaidPlan = 'pro' | 'lifetime'

// Shown while prices load or if the API can't be reached.
export const fallbackPricing: Pricing = {
  currency: 'USD',
  pro: 1_200,
  lifetime: 9_000,
  offer: null,
}

// Pages rendered on the server pass the prices their loader fetched; elsewhere the browser asks.
export function usePricing(initial?: Pricing | null) {
  const { data } = useQuery({
    ...pricingQuery,
    initialData: initial ?? undefined,
  })
  return data ?? fallbackPricing
}

export const priceOf = (plan: PaidPlan, pricing: Pricing) =>
  formatMoney(pricing[plan], pricing.currency)

// The launch offer while it runs. Checked here too, since prices are cached and the page may outlive the end date.
export const activeOffer = (pricing: Pricing, now = new Date()) =>
  pricing.offer && new Date(pricing.offer.endsAt) > now ? pricing.offer : null

// What the plan costs today: the offer price while it runs, else the list price.
export const offerPriceOf = (plan: PaidPlan, pricing: Pricing) => {
  const offer = activeOffer(pricing)
  return offer ? formatMoney(offer[plan], pricing.currency) : null
}

export function offerNote(plan: PaidPlan, pricing: Pricing) {
  const offer = activeOffer(pricing)
  if (!offer) return null
  const ends = `Launch offer, ends ${formatDate(offer.endsAt)}.`
  return plan === 'pro'
    ? `${offer.percent}% off your first ${offer.months === 1 ? 'month' : `${offer.months} months`}, then ${priceOf('pro', pricing)} a month. ${ends}`
    : `${offer.percent}% off. ${ends}`
}

export const priceNote = (plan: PaidPlan) =>
  plan === 'pro'
    ? 'Billed monthly. Cancel anytime.'
    : 'One payment. Nothing renews.'

export const paymentLine =
  'Prices in US dollars. Payments go through Dodo Payments, which adds any sales tax or VAT where you live.'
