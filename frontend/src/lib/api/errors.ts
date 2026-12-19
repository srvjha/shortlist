import { openUpgrade } from '@/lib/upgrade'
import { ApiError } from './client'

// Friendly copy for errors people can act on; anything else falls back to the server message.
export function aiErrorMessage(error: unknown) {
  if (error instanceof ApiError) {
    if (error.code === 'AI_NOT_CONFIGURED')
      return 'AI features are not set up on this server yet.'
    if (error.code === 'AI_FAILED')
      return 'The AI could not finish this request. Try again in a moment.'
    if (error.code === 'RATE_LIMITED')
      return 'Too many requests. Wait a minute and try again.'
    return error.message
  }
  return 'Something went wrong. Try again.'
}

// For an error toast: a plan limit opens the upgrade dialog in place, and the toast keeps a way back to it.
export function upgradeAction(error: unknown) {
  if (
    !(error instanceof ApiError) ||
    (error.code !== 'PLAN_REQUIRED' &&
      !(
        error.code === 'QUOTA_EXCEEDED' &&
        (error.details as { canUpgrade?: boolean } | undefined)?.canUpgrade ===
          true
      ))
  )
    return undefined
  openUpgrade(error.message)
  return {
    action: { label: 'See plans', onClick: () => openUpgrade(error.message) },
  }
}
