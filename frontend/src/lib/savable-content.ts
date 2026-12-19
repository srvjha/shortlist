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

const clamp = (value: string, max: number) => {
  const trimmed = value.trim()
  return trimmed.length > max ? trimmed.slice(0, max) : value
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

// What the editor holds mid-edit or brings in from an import (a link row not filled in yet, "linkedin.com/in/you"
// without https://, a half-typed email, a pasted phone number too long) made every autosave fail. This fills in,
// shortens or leaves out those values in the copy that is saved, so one field never blocks the whole resume.
export function savable(content: ResumeContent): ResumeContent {
  return JSON.parse(
    JSON.stringify(content),
    function (this: Record<string, unknown>, key, value: unknown) {
      if (Array.isArray(value)) {
        let items = value.filter((item) => !isEmptyLink(item))
        if (key === 'technologies' || key === 'items')
          items = items.map((item) =>
            typeof item === 'string'
              ? clamp(item, key === 'items' ? 60 : 40)
              : item,
          )
        const max = arrayLimit(this, key)
        return max === undefined ? items : items.slice(0, max)
      }
      if (typeof value !== 'string') return value
      const trimmed = value.trim()
      if (key === 'url') {
        const url = trimmed && withScheme(trimmed)
        return url && validUrl(url) ? url : undefined
      }
      if (key === 'email')
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed) ? trimmed : undefined
      if ((key === 'start' || key === 'end') && trimmed !== 'present')
        return yearMonth(trimmed)
      if (key === 'title' && 'type' in this && !trimmed)
        return sectionTitles[String(this.type)] ?? 'Section'
      const max = textLimit(this, key)
      return max === undefined ? value : clamp(value, max)
    },
  ) as ResumeContent
}

// The part of a failed save the user can fix, in words, for "Couldn't save: …". Null when it isn't theirs to fix.
export function saveProblem(error: unknown) {
  const { code, details } = (error ?? {}) as {
    code?: string
    details?: unknown
  }
  if (code !== 'VALIDATION_ERROR' || !Array.isArray(details)) return null
  const path = String(
    (details[0] as { path?: unknown } | undefined)?.path ?? '',
  )
  if (/email$/.test(path)) return 'finish your email address'
  if (/url$/.test(path)) return 'one of your links is not a full web address'
  if (/title$/.test(path)) return 'a section needs a title'
  if (/(start|end)$/.test(path)) return 'check your dates'
  return 'something you just typed is too long or incomplete'
}
