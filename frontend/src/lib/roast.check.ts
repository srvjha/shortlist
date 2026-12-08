// Run with: node src/lib/roast.check.ts
import assert from 'node:assert/strict'
import type { AtsReport } from './api/types'
import { roastOf } from './roast.ts'

const check = (id: string, status: 'pass' | 'warn' | 'fail') => ({
  id,
  label: id,
  status,
  detail: `${id} detail`,
  fix: status === 'pass' ? null : `${id} fix`,
})

const report: AtsReport = {
  score: 62,
  grade: 'fair',
  summary: '',
  categories: [
    {
      id: 'a',
      label: 'A',
      score: 5,
      maxScore: 10,
      checks: [
        check('email', 'pass'),
        check('cliches', 'warn'),
        check('quantified', 'fail'),
        check('gaps', 'warn'),
        check('brand-new-check', 'warn'),
      ],
    },
  ],
  keywords: null,
  title: null,
  parse: null,
  knockouts: null,
  stats: { words: 400, bullets: 10, sections: [], quantifiedBullets: 0 },
}

const mild = roastOf(report, 'mild')
const spicy = roastOf(report, 'spicy')

// Fails first, gaps never roasted, passes counted, the check's own fix kept.
assert.deepEqual(
  spicy.burns.map((burn) => burn.id),
  ['quantified', 'cliches', 'brand-new-check'],
)
assert.equal(spicy.survived, 1)
assert.equal(spicy.burns[0].fix, 'quantified fix')
assert.notEqual(mild.burns[0].joke, spicy.burns[0].joke)
assert.ok(spicy.burns[2].joke.length > 0, 'unknown checks get a fallback')
assert.equal(spicy.label, 'Well done (not a compliment)')
assert.equal(roastOf({ ...report, score: 0 }, 'mild').label, 'Extra crispy')

// House style: no em dashes in any line.
const source = await import('node:fs').then((fs) =>
  fs.readFileSync(new URL('./roast.ts', import.meta.url), 'utf8'),
)
assert.ok(!source.includes('—'), 'no em dashes')

console.log('roast ok')
