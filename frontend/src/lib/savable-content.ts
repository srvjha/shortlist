import type { ResumeContent } from './api/types'

const hasScheme = /^[a-z][a-z0-9+.-]*:/i

function withScheme(url: string) {
  if (hasScheme.test(url)) return url
  return /^[^\s/@]+@[^\s/@]+\.[^\s/@]+$/.test(url)
    ? `mailto:${url}`
    : `https://${url.replace(/^\/+/, '')}`
}

const isEmptyLink = (item: unknown) =>
  typeof item === 'object' &&
  item !== null &&
  'label' in item &&
  !('url' in item)

// Limits from backend/src/schemas/resume-content.ts. A name, title, links or entries limit depends on what holds it.
const textLimits: Record<string, number | undefined> = {
  headline: 200,
  location: 200,
  organization: 200,
  role: 200,
  institution: 200,
  degree: 200,
  field: 200,
  phone: 30,
  label: 40,
  score: 20,
  date: 40,
  subtitle: 400,
  text: 1000,
}
const entryLimits: Record<string, number | undefined> = {
  experience: 30,
  education: 10,
  projects: 30,
  list: 40,
}
const arrayLimits: Record<string, number | undefined> = {
  bullets: 20,
  technologies: 20,
  items: 40,
  groups: 15,
  sections: 20,
}
const sectionTitles: Record<string, string | undefined> = {
  experience: 'Experience',
  education: 'Education',
  projects: 'Projects',
  skills: 'Skills',
  summary: 'Summary',
  links: 'Links',
}

// People separate skills with whatever their old resume used, not only commas.
export function splitList(text: string) {
  return text
    .split(/[,;|•▪\n]/)
    .map((item) => item.trim())
    .filter(Boolean)
}

// `reason` is a code for our own records; the message can quote what the user typed.
class DraftError extends Error {
  readonly reason: string
  constructor(message: string, reason: string) {
    super(message)
    this.reason = reason
  }
}

// Why a save failed, as a code that is safe to record.
export function saveReason(error: unknown) {
  if (error instanceof DraftError) return error.reason
  const code = (error as { code?: unknown } | null)?.code
  return typeof code === 'string' && /^[A-Za-z_]{1,60}$/.test(code)
    ? code
    : 'UNKNOWN'
}

function textLimit(holder: Record<string, unknown>, key: string) {
  if (key === 'name') return 'items' in holder ? 60 : 'id' in holder ? 200 : 100
  if (key === 'title') return 'type' in holder ? 60 : 400
  return textLimits[key]
}

function arrayLimit(holder: Record<string, unknown>, key: string) {
  if (key === 'links') return 'type' in holder ? 15 : 'id' in holder ? 5 : 10
  if (key === 'entries') return entryLimits[String(holder.type)]
  return arrayLimits[key]
}

function validUrl(url: string) {
  if (/\s/.test(url) || !URL.canParse(url)) return false
  const { protocol, hostname } = new URL(url)
  return (
    protocol === 'mailto:' || (/^https?:$/.test(protocol) && hostname !== '')
  )
}

// "2025-6" becomes "2025-06"; anything else that isn't YYYY or YYYY-MM is left out.
function yearMonth(value: string) {
  const match = /^(\d{4})(?:-(\d{1,2}))?$/.exec(value.trim())
  if (!match) return undefined
  if (!match[2]) return match[1]
  const month = Number(match[2])
  return month >= 1 && month <= 12
    ? `${match[1]}-${String(month).padStart(2, '0')}`
    : undefined
}

// A preview can omit unfinished fields. Never report a lossy copy as saved.
export function savable(
  content: ResumeContent,
  preview = false,
): ResumeContent {
  function problem(message: string, reason: string) {
    if (!preview) throw new DraftError(message, reason)
  }
  function clamp(value: string, max: number, field: string) {
    const trimmed = value.trim()
    if (trimmed.length <= max) return value
    problem(
      `shorten the ${field} to ${max} characters or fewer`,
      `${field}_too_long`,
    )
    return trimmed.slice(0, max)
  }
  return JSON.parse(
    JSON.stringify(content),
    function (this: Record<string, unknown>, key, value: unknown) {
      if (Array.isArray(value)) {
        let items = value.filter((item) => {
          if (!isEmptyLink(item)) return true
          if (item.label?.trim())
            problem(
              'add an address for the labelled link',
              'link_without_address',
            )
          return false
        })
        if (key === 'technologies' || key === 'items') {
          const [max, kind, plural] =
            key === 'items'
              ? [100, 'skill', 'skills']
              : [40, 'technology', 'technologies']
          items = items.map((item) => {
            const text = typeof item === 'string' ? item.trim() : ''
            if (text.length <= max) return item
            problem(
              `"${text.slice(0, 30).trim()}..." is too long for one ${kind} (${text.length} characters, the limit is ${max}). Put a comma between ${plural}, or shorten it`,
              `${kind}_too_long`,
            )
            return text.slice(0, max)
          })
        }
        const max = arrayLimit(this, key)
        if (max === undefined || items.length <= max) return items
        problem(
          `reduce the number of ${key} to ${max} or fewer`,
          `too_many_${key}`,
        )
        return items.slice(0, max)
      }
      if (typeof value !== 'string') return value
      const trimmed = value.trim()
      if (key === 'url') {
        const url = trimmed && withScheme(trimmed)
        if (url && !validUrl(url)) {
          problem('check the address of your link', 'link_address')
          return undefined
        }
        return url || undefined
      }
      if (key === 'email') {
        if (trimmed && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
          problem('finish your email address', 'email')
          return undefined
        }
        return trimmed || undefined
      }
      if ((key === 'start' || key === 'end') && trimmed !== 'present') {
        const date = yearMonth(trimmed)
        if (trimmed && !date) problem('use YYYY or YYYY-MM for dates', 'date')
        return date
      }
      if (key === 'title' && 'type' in this && !trimmed)
        return sectionTitles[String(this.type)] ?? 'Section'
      const max = textLimit(this, key)
      return max === undefined ? value : clamp(value, max, key)
    },
  ) as ResumeContent
}

// The part of a failed save the user can fix, in words, for "Couldn't save: …". Null when it isn't theirs to fix.
export function saveProblem(error: unknown) {
  if (error instanceof DraftError) return error.message
  const { code, details } = (error ?? {}) as {
    code?: string
    details?: unknown
  }
  if (code !== 'VALIDATION_ERROR' || !Array.isArray(details)) return null
  const path = String(
    (details[0] as { path?: unknown } | undefined)?.path ?? '',
  )
  if (!path.startsWith('content.')) return null
  if (/email$/.test(path)) return 'finish your email address'
  if (/url$/.test(path)) return 'one of your links is not a full web address'
  if (/title$/.test(path)) return 'a section needs a title'
  if (/(start|end)$/.test(path)) return 'check your dates'
  return 'something you just typed is too long or incomplete'
}
