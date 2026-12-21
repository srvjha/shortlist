// Run with: node src/lib/savable-content.check.ts
import assert from 'node:assert/strict'
import type { ResumeContent } from './api/types'
import {
  saveProblem,
  saveReason,
  savable,
  splitList,
} from './savable-content.ts'

const content = {
  basics: {
    name: 'A',
    email: ' ',
    links: [
      { label: 'LinkedIn', url: 'linkedin.com/in/a' },
      { label: '', url: '' },
      { label: 'Site', url: 'https://a.dev' },
      { label: 'Mail', url: 'a@b.co' },
    ],
  },
  sections: [
    {
      id: 'p',
      type: 'projects',
      title: 'Projects',
      entries: [{ id: 'e', name: 'X', url: '', links: [], bullets: [] }],
    },
  ],
} as unknown as ResumeContent

const saved = savable(content) as unknown as {
  basics: { links: { url: string }[] }
  sections: { entries: object[] }[]
}
assert.equal('email' in saved.basics, false)
assert.deepEqual(
  saved.basics.links.map((link) => link.url),
  ['https://linkedin.com/in/a', 'https://a.dev', 'mailto:a@b.co'],
)
assert.equal('url' in saved.sections[0].entries[0], false)
// The editor's own copy is left as it is.
assert.equal(content.basics.links.length, 4)

// Every value the schema rejected in the product review is fixed or left out, never sent as is.
const messy = savable(
  {
    basics: {
      name: 'A',
      email: 'a@b',
      phone: '+91 98765 43210 ext 1234 office line',
      headline: 'h'.repeat(250),
      links: [
        { label: 'L'.repeat(50), url: 'https://a.dev' },
        { label: 'Spaced', url: 'https://a b.dev' },
        { label: 'Bare', url: 'https://' },
      ],
    },
    sections: [
      {
        id: 's',
        type: 'skills',
        title: '  ',
        groups: [{ id: 'g', name: 'Tools', items: ['x'.repeat(110)] }],
      },
      {
        id: 'x',
        type: 'experience',
        title: 'Work',
        entries: [
          {
            id: 'e',
            organization: 'O',
            role: 'R',
            start: '2025-6',
            end: '2025-13',
            bullets: Array.from({ length: 21 }, (_, i) => ({
              id: `b${i}`,
              text: 'b',
            })),
          },
        ],
      },
    ],
  } as unknown as ResumeContent,
  true,
) as unknown as {
  basics: Record<string, unknown> & { links: { label: string; url: string }[] }
  sections: {
    title: string
    groups?: { items: string[] }[]
    entries?: { start?: string; end?: string; bullets: object[] }[]
  }[]
}
assert.equal('email' in messy.basics, false)
assert.equal((messy.basics.phone as string).length, 30)
assert.equal((messy.basics.headline as string).length, 200)
assert.deepEqual(messy.basics.links, [
  { label: 'L'.repeat(40), url: 'https://a.dev' },
])
assert.equal(messy.sections[0].title, 'Skills')
assert.equal(messy.sections[0].groups![0].items[0].length, 100)
const job = messy.sections[1].entries![0]
assert.equal(job.start, '2025-06')
assert.equal('end' in job, false)
assert.equal(job.bullets.length, 20)

for (const [field, message] of [
  [{ links: [{ label: 'Site', url: 'https://' }] }, /address/],
  [{ links: [{ label: 'Site', url: '' }] }, /address/],
  [{ headline: 'a'.repeat(201) }, /200/],
  [
    { items: ['Managed campaigns '.repeat(8)] },
    /"Managed campaigns.*143 characters/,
  ],
  [{ technologies: ['t'.repeat(41)] }, /one technology \(41/],
  [{ bullets: Array(21).fill({ text: 'test' }) }, /20/],
] as const) {
  assert.throws(() => savable(field as unknown as ResumeContent), message)
}

// Reasons are recorded, so they never hold what the user typed.
try {
  savable({ items: ['Secret '.repeat(20)] } as unknown as ResumeContent)
  assert.fail('should have thrown')
} catch (error) {
  assert.equal(saveReason(error), 'skill_too_long')
}
assert.equal(saveReason({ code: 'VERSION_CONFLICT' }), 'VERSION_CONFLICT')
assert.equal(saveReason(new Error('my text')), 'UNKNOWN')

assert.deepEqual(splitList('Excel, SQL; Tally | Canva • Figma\r\nC++,'), [
  'Excel',
  'SQL',
  'Tally',
  'Canva',
  'Figma',
  'C++',
])

const invalid = (path: string) => ({
  code: 'VALIDATION_ERROR',
  details: [{ location: 'body', path, message: 'x' }],
})
assert.equal(
  saveProblem(invalid('content.basics.email')),
  'finish your email address',
)
assert.equal(
  saveProblem(invalid('content.sections.0.title')),
  'a section needs a title',
)
assert.equal(saveProblem({ code: 'VERSION_CONFLICT' }), null)
assert.equal(saveProblem(invalid('title')), null)
assert.equal(saveProblem(null), null)
console.log('savable-content checks passed')
