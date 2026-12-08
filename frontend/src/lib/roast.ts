import type { AtsReport } from './api/types'
import { sortChecks } from './ats.ts'

export type Heat = 'mild' | 'spicy'

// Each failing ATS check gets a joke at two heats; the fix shown under it is the check's own.
// Rule for every line: roast the writing, never the person (no looks, names, college, marks, gaps, English, family).
const lines: Record<string, Record<Heat, string>> = {
  readable: {
    mild: 'The ATS opened your PDF and found mostly silence.',
    spicy:
      'Your resume is a photo of a resume. The ATS is not into photography.',
  },
  characters: {
    mild: 'A few characters came through as mystery boxes.',
    spicy:
      'Parts of this read like a WhatsApp forward from 2009: all boxes, no meaning.',
  },
  icons: {
    mild: 'The icons look nice. The ATS sees them as random symbols.',
    spicy:
      'Your phone icon is a work of art. To the ATS it is a sneeze in the middle of your number.',
  },
  dates: {
    mild: 'Some entries have no dates, so the timeline is a guess.',
    spicy: 'No dates on some roles. Did these jobs happen, or are they a vibe?',
  },
  'date-format': {
    mild: 'The dates change format, or run backwards somewhere.',
    spicy:
      'Your dates switch formats halfway. Pick one, like you pick one biryani place.',
  },
  'file-name': {
    mild: 'The file name tells the recruiter nothing.',
    spicy:
      'Your file name could belong to anyone. Recruiters download 200 of these a day. Put your name on it.',
  },
  'file-size': {
    mild: 'The file is heavier than a resume needs to be.',
    spicy:
      'This PDF weighs more than the job offer will. Upload portals time out on it.',
  },
  'hidden-text': {
    mild: 'Some links hide their address behind a word or icon.',
    spicy:
      'Your links hide behind words like "LinkedIn". On a printed copy they just say: trust me.',
  },
  'parse-rate': {
    mild: 'An ATS parser misreads some of your details.',
    spicy:
      'The parser read your resume and filed you under the wrong name. Ouch.',
  },
  email: {
    mild: 'No email found. Recruiters will have to use telepathy.',
    spicy:
      'No email address. Bold strategy: make the recruiter find you like a treasure hunt.',
  },
  phone: {
    mild: 'No phone number. The call you want cannot happen.',
    spicy:
      'No phone number. HR is ready to call. HR has nowhere to call. Tragic.',
  },
  location: {
    mild: 'No city on the resume, so location filters skip you.',
    spicy:
      'No location. Are you in Pune, in Patna, or in the cloud with the servers?',
  },
  linkedin: {
    mild: 'No LinkedIn profile linked.',
    spicy:
      'No LinkedIn. You are the only person in India not posting "I am happy to share".',
  },
  links: {
    mild: 'No portfolio or work link to back things up.',
    spicy:
      'You say you built things. Show one link before the recruiter starts doubting it.',
  },
  'email-address': {
    mild: 'The email address looks more personal than professional.',
    spicy:
      'Your email made sense in Class 9. Firstname.lastname has been waiting for you.',
  },
  experience: {
    mild: 'No clear Experience section for the ATS to find.',
    spicy:
      'Where is the Experience section? The ATS looked twice. It even checked under the sofa.',
  },
  education: {
    mild: 'No Education section found.',
    spicy:
      'No Education section. The ATS needs a heading to file it, even if the degree is in another tab.',
  },
  skills: {
    mild: 'No Skills section, so skill searches miss you.',
    spicy:
      'No Skills section. Recruiters search by skill, and right now you match nothing. Not even "MS Word".',
  },
  projects: {
    mild: 'Early in your career and no projects to show.',
    spicy:
      'No projects. For a fresher, that is a movie with no songs. Who is watching?',
  },
  headings: {
    mild: 'Some section headings are creative, and an ATS reads them literally.',
    spicy:
      'A creative heading is lovely on a travel blog. The ATS wanted a plain "Experience".',
  },
  'section-order': {
    mild: 'The sections are in an unusual order.',
    spicy:
      'Your best stuff is hiding at the bottom, like the good biscuits behind the Marie.',
  },
  'bullet-count': {
    mild: 'Some roles have too few or too many bullets.',
    spicy:
      'Some roles get one bullet, others get a novel. Bullets are not a lucky draw.',
  },
  'action-verbs': {
    mild: 'Many bullets do not start with an action verb.',
    spicy:
      'Bullets that do not start with a verb read like "I was in the room when it happened".',
  },
  quantified: {
    mild: 'Few bullets have numbers, so the impact is hard to see.',
    spicy:
      'Your bullets are allergic to numbers. Even your phone number has more digits.',
  },
  'bullet-length': {
    mild: 'Some bullets are too long or too short to scan.',
    spicy:
      'Some bullets are essays. The recruiter gave you six seconds, not a reading assignment.',
  },
  'first-person': {
    mild: 'The bullets use "I" and "my".',
    spicy: '"I did this, I did that." We know it was you. It is your resume.',
  },
  paragraphs: {
    mild: 'There are long paragraphs where bullets would read faster.',
    spicy:
      'This paragraph is longer than a Monday standup. Nobody survives either.',
  },
  'repeated-openers': {
    mild: 'Several bullets start with the same word.',
    spicy:
      'Same opening word, bullet after bullet. Is this a resume or a chant?',
  },
  'keyword-stuffing': {
    mild: 'Some keywords repeat far more than they need to.',
    spicy:
      'Some keywords repeat so often the ATS thinks it is hearing a jingle.',
  },
  cliches: {
    mild: 'A few phrases appear on almost every resume.',
    spicy:
      'Some phrases here are on every resume in the pile. Recruiters skip them like terms and conditions.',
  },
  'word-count': {
    mild: 'The length is off for your experience level: too long or too short.',
    spicy:
      "Either the recruiter's chai went cold before the end, or the resume ended before the chai was poured.",
  },
}

const fallback: Record<Heat, string> = {
  mild: 'This one needs a small fix.',
  spicy: 'The ATS raised an eyebrow here. Fix it before a human sees it too.',
}

// Gaps are life, not a writing mistake: never joked about.
const neverRoast = new Set(['gaps'])

const labels: [number, string][] = [
  [85, 'Barely roastable'],
  [70, 'Medium rare'],
  [50, 'Well done (not a compliment)'],
  [0, 'Extra crispy'],
]

const verdicts: Record<Heat, [number, string][]> = {
  mild: [
    [85, 'Honestly, not much to roast. A few small fixes and this is ready.'],
    [70, 'Good bones. A few things are holding it back.'],
    [50, 'There is a solid resume in here. It needs some work to come out.'],
    [0, 'This needs real work, and every fix below is doable today.'],
  ],
  spicy: [
    [
      85,
      'We came to roast and left hungry. Fix the crumbs below and go apply.',
    ],
    [70, 'Not bad. Not great. The "okay" of resumes. You can do better.'],
    [50, 'The ATS read this and quietly opened another tab.'],
    [0, 'This resume called in sick. Good news: every fix below is free.'],
  ],
}

const pick = (bands: [number, string][], score: number) =>
  bands.find(([min]) => score >= min)![1]

export function roastOf(report: AtsReport, heat: Heat) {
  const checks = report.categories.flatMap((category) => category.checks)
  const burns = sortChecks(checks)
    .filter((check) => check.status !== 'pass' && !neverRoast.has(check.id))
    .map((check) => ({
      id: check.id,
      status: check.status,
      joke: (lines[check.id] ?? fallback)[heat],
      fix: check.fix ?? check.detail,
    }))
  return {
    score: report.score,
    label: pick(labels, report.score),
    verdict: pick(verdicts[heat], report.score),
    burns,
    survived: checks.filter((check) => check.status === 'pass').length,
  }
}
