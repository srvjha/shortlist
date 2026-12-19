// Run with: node src/lib/job-input.check.ts
import assert from 'node:assert/strict'
import { jobBody } from './job-input.ts'

assert.deepEqual(jobBody(' https://jobs.example.com/1 '), {
  sourceUrl: 'https://jobs.example.com/1',
})
assert.deepEqual(jobBody('linkedin.com/jobs/view/123'), {
  sourceUrl: 'https://linkedin.com/jobs/view/123',
})
assert.deepEqual(jobBody('www.naukri.com/job-listings-1'), {
  sourceUrl: 'https://www.naukri.com/job-listings-1',
})
for (const role of [
  'Marketing intern https://www.linkedin.com/jobs/view/123',
  'linkedin.com/jobs/view/123 Marketing intern',
  'https://example.com/jobs/9 Marketing intern',
])
  assert.deepEqual(jobBody(role), { rawText: role })
assert.deepEqual(jobBody('Node.js developer'), { rawText: 'Node.js developer' })
assert.deepEqual(jobBody('Full stack engineer'), {
  rawText: 'Full stack engineer',
})
const post = `We are hiring an analyst. ${'Duties include reporting. '.repeat(10)} Apply at https://example.com/apply`
assert.deepEqual(jobBody(post), { rawText: post.trim() })
assert.deepEqual(jobBody('careers.example.com', true), {
  sourceUrl: 'https://careers.example.com',
})
// Role lines with a slash or dotted degree stay text: none of these is a web address.
for (const role of [
  'B.Tech/M.Tech fresher',
  'B.Com/BBA graduate for accounts',
  'Node.js/React developer',
  'HR executive (M.B.A/PGDM)',
])
  assert.deepEqual(jobBody(role), { rawText: role })
assert.deepEqual(jobBody('naukri.com/job-listings-analyst-123'), {
  sourceUrl: 'https://naukri.com/job-listings-analyst-123',
})
assert.deepEqual(jobBody('HTTPS://jobs.example.com/1'), {
  sourceUrl: 'HTTPS://jobs.example.com/1',
})
console.log('job-input checks passed')
