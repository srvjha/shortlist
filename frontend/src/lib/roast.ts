import type { AtsReport } from './api/types'
import { sortChecks } from './ats.ts'

export const levels = {
  soft: ['Soft', 'A gentle nudge', '🌱'],
  harsh: ['Harsh', 'Brutally honest', '🌶️'],
  funny: ['Funny', 'Stand-up mode', '😂'],
  ultra: ['Ultra Roast', 'Strong language', '🔥'],
} as const
export type Heat = keyof typeof levels
type Voice = 'soft' | 'funny'

// Each failing ATS check gets a joke for offline use; the fix shown under it is the check's own.
// Rule for every line: roast the writing, never the person (no looks, names, college, marks, gaps, English, family).
const lines: Partial<Record<string, Record<Heat, string>>> = {
  readable: {
    harsh: 'An unreadable PDF makes every achievement invisible.',
    ultra: 'This PDF is a damn mime. Nice performance, zero readable dialogue.',
    soft: 'The ATS opened your PDF and found mostly silence.',
    funny:
      'Your resume is a photo of a resume. The ATS is not into photography.',
  },
  characters: {
    harsh: 'Broken characters make a polished application look unfinished.',
    ultra: 'The text encoding went to hell and took the alphabet with it.',
    soft: 'A few characters came through as mystery boxes.',
    funny:
      'Parts of this read like a WhatsApp forward from 2009: all boxes, no meaning.',
  },
  icons: {
    harsh: 'The icons cost more in readability than they add in style.',
    ultra:
      'Those little icons are expensive confetti for a parser to choke on.',
    soft: 'The icons look nice. The ATS sees them as random symbols.',
    funny:
      'Your phone icon is a work of art. To the ATS it is a sneeze in the middle of your number.',
  },
  dates: {
    harsh: 'Without dates the reader has to guess at experience.',
    ultra: 'The timeline has more missing dates than a broken calendar.',
    soft: 'Some entries have no dates, so the timeline is a guess.',
    funny: 'No dates on some roles. Did these jobs happen, or are they a vibe?',
  },
  'date-format': {
    harsh: 'Inconsistent dates undermine the entire timeline.',
    ultra: 'What the hell is this date format? Pick a calendar and commit.',
    soft: 'The dates change format, or run backwards somewhere.',
    funny:
      'Your dates switch formats halfway. Pick one, like you pick one biryani place.',
  },
  'file-name': {
    harsh: 'This filename makes the CV easy to lose.',
    ultra: 'That filename is begging to die in Downloads.',
    soft: 'The file name tells the recruiter nothing.',
    funny:
      'Your file name could belong to anyone. Recruiters download 200 of these a day. Put your name on it.',
  },
  'file-size': {
    harsh: 'This file asks too much of an upload form.',
    ultra: 'What the hell is in this PDF, a director’s cut?',
    soft: 'The file is heavier than a resume needs to be.',
    funny:
      'This PDF weighs more than the job offer will. Upload portals time out on it.',
  },
  'hidden-text': {
    harsh: 'Hidden URLs make the evidence disappear in plain text.',
    ultra:
      'The links are playing hide-and-seek with the only damn reader that matters.',
    soft: 'Some links hide their address behind a word or icon.',
    funny:
      'Your links hide behind words like "LinkedIn". On a printed copy they just say: trust me.',
  },
  'parse-rate': {
    harsh: 'This layout actively works against the information in it.',
    ultra: 'The layout just put your details through a shredder.',
    soft: 'An ATS parser misreads some of your details.',
    funny:
      'The parser read your resume and filed you under the wrong name. Ouch.',
  },
  email: {
    harsh: 'No email means a needless dead end for a recruiter.',
    ultra:
      'No email. How the hell is the interview invite supposed to get here?',
    soft: 'No email found. Recruiters will have to use telepathy.',
    funny:
      'No email address. Bold strategy: make the recruiter find you like a treasure hunt.',
  },
  phone: {
    harsh: 'The CV asks for a call and leaves out the number.',
    ultra:
      'No phone number. Great way to put the call in callback on permanent hold.',
    soft: 'No phone number. The call you want cannot happen.',
    funny:
      'No phone number. HR is ready to call. HR has nowhere to call. Tragic.',
  },
  location: {
    harsh: 'No city means no clear match for a location filter.',
    ultra: 'The location field has gone off the damn map.',
    soft: 'No city on the resume, so location filters skip you.',
    funny:
      'No location. Are you in Pune, in Patna, or in the cloud with the servers?',
  },
  linkedin: {
    harsh: 'The missing LinkedIn link leaves the reader doing the research.',
    ultra:
      'That LinkedIn link is doing a hell of an impression of an empty chair.',
    soft: 'No LinkedIn profile linked.',
    funny:
      'No LinkedIn. You are the only person in India not posting "I am happy to share".',
  },
  links: {
    harsh: 'Claims without a work sample are easy to ignore.',
    ultra: 'Big claims, zero links. The evidence has left the damn building.',
    soft: 'No portfolio or work link to back things up.',
    funny:
      'You say you built things. Show one link before the recruiter starts doubting it.',
  },
  'email-address': {
    harsh: 'That email address undercuts the professional pitch.',
    ultra:
      'That email address needs to get its shit together before it meets HR.',
    soft: 'The email address looks more personal than professional.',
    funny:
      'Your email made sense in Class 9. Firstname.lastname has been waiting for you.',
  },
  experience: {
    harsh: 'The most important section should never be a scavenger hunt.',
    ultra:
      'The Experience section is so well hidden it could qualify for witness protection.',
    soft: 'No clear Experience section for the ATS to find.',
    funny:
      'Where is the Experience section? The ATS looked twice. It even checked under the sofa.',
  },
  education: {
    harsh: 'A missing Education heading makes qualifications harder to verify.',
    ultra: 'Where the hell is the Education heading?',
    soft: 'No Education section found.',
    funny:
      'No Education section. The ATS needs a heading to file it, even if the degree is in another tab.',
  },
  skills: {
    harsh: 'No clear skills list means the reader has to reconstruct one.',
    ultra:
      'The skills list is missing. Apparently the recruiter gets a damn guessing game.',
    soft: 'No Skills section, so skill searches miss you.',
    funny:
      'No Skills section. Recruiters search by skill, and right now you match nothing. Not even "MS Word".',
  },
  projects: {
    harsh: 'Where is the project evidence behind the claims?',
    ultra: 'The project showcase is an empty stage with the lights on.',
    soft: 'Early in your career and no projects to show.',
    funny:
      'No projects. For a fresher, that is a movie with no songs. Who is watching?',
  },
  headings: {
    harsh: 'Clever headings waste time on basic navigation.',
    ultra:
      'Those headings are trying so damn hard to be clever they forgot to be labels.',
    soft: 'Some section headings are creative, and an ATS reads them literally.',
    funny:
      'A creative heading is lovely on a travel blog. The ATS wanted a plain "Experience".',
  },
  'section-order': {
    harsh: 'The section order buries the selling points.',
    ultra: 'Who the hell buried the lead this deep?',
    soft: 'The sections are in an unusual order.',
    funny:
      'Your best stuff is hiding at the bottom, like the good biscuits behind the Marie.',
  },
  'bullet-count': {
    harsh: 'The bullet count gives the wrong things weight.',
    ultra:
      'The bullet distribution looks like someone sneezed on the damn keyboard.',
    soft: 'Some roles have too few or too many bullets.',
    funny:
      'Some roles get one bullet, others get a novel. Bullets are not a lucky draw.',
  },
  'action-verbs': {
    harsh: 'Weak opening verbs make real work sound passive.',
    ultra:
      'These bullets start like a meeting where nobody takes responsibility for shit.',
    soft: 'Many bullets do not start with an action verb.',
    funny:
      'Bullets that do not start with a verb read like "I was in the room when it happened".',
  },
  quantified: {
    harsh: 'Almost no numbers. The impact is mostly an assertion.',
    ultra: 'All that impact and barely a damn number to back it up.',
    soft: 'Few bullets have numbers, so the impact is hard to see.',
    funny:
      'Your bullets are allergic to numbers. Even your phone number has more digits.',
  },
  'bullet-length': {
    harsh: 'These bullets miss the point of a quick scan.',
    ultra:
      'These bullets have absolutely no idea what the hell a bullet is for.',
    soft: 'Some bullets are too long or too short to scan.',
    funny:
      'Some bullets are essays. The recruiter gave you six seconds, not a reading assignment.',
  },
  'first-person': {
    harsh: 'First-person filler wastes space that could show impact.',
    ultra: 'The word “I” is getting more screen time than the actual work.',
    soft: 'The bullets use "I" and "my".',
    funny: '"I did this, I did that." We know it was you. It is your resume.',
  },
  paragraphs: {
    harsh: 'Dense paragraphs bury the evidence.',
    ultra: 'That wall of text needs a damn demolition permit.',
    soft: 'There are long paragraphs where bullets would read faster.',
    funny:
      'This paragraph is longer than a Monday standup. Nobody survives either.',
  },
  'repeated-openers': {
    harsh: 'Repeated openings make distinct achievements sound identical.',
    ultra: 'That opening verb is working every shift. Give it a damn day off.',
    soft: 'Several bullets start with the same word.',
    funny:
      'Same opening word, bullet after bullet. Is this a resume or a chant?',
  },
  'keyword-stuffing': {
    harsh: 'Keyword repetition reads like an attempt to game the filter.',
    ultra:
      'The keyword stuffing is so thick the actual work can barely breathe.',
    soft: 'Some keywords repeat far more than they need to.',
    funny:
      'Some keywords repeat so often the ATS thinks it is hearing a jingle.',
  },
  cliches: {
    harsh: 'These clichés could sell anyone. That makes them useless.',
    ultra: 'This is buzzword bullshit in a business suit.',
    soft: 'A few phrases appear on almost every resume.',
    funny:
      'Some phrases here are on every resume in the pile. Recruiters skip them like terms and conditions.',
  },
  'word-count': {
    harsh: 'The length is out of proportion to the experience.',
    ultra:
      'What the hell happened to the editing pass? Even the word count is waving a red flag.',
    soft: 'The length is off for your experience level: too long or too short.',
    funny:
      "Either the recruiter's chai went cold before the end, or the resume ended before the chai was poured.",
  },
}

const fallback: Record<Heat, string> = {
  harsh: 'This is an avoidable mistake that weakens the CV.',
  ultra: 'This bit is a damn mess.',
  soft: 'This one needs a small fix.',
  funny: 'The ATS raised an eyebrow here. Fix it before a human sees it too.',
}

// Gaps are life, not a writing mistake: never joked about.
const neverRoast = new Set(['gaps'])

const labels: [number, string][] = [
  [85, 'Barely roastable'],
  [70, 'Medium rare'],
  [50, 'Well done (not a compliment)'],
  [0, 'Extra crispy'],
]

const verdicts: Record<Voice, [number, string][]> = {
  soft: [
    [85, 'Honestly, not much to roast. A few small fixes and this is ready.'],
    [70, 'Good bones. A few things are holding it back.'],
    [50, 'There is a solid resume in here. It needs some work to come out.'],
    [0, 'This needs real work, and every fix below is doable today.'],
  ],
  funny: [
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

export function roastOf(report: AtsReport, heat: Heat, emoji = true) {
  const generated = report.roast?.heat === heat ? report.roast.jokes : undefined
  const voice = heat === 'funny' || heat === 'ultra' ? 'funny' : 'soft'
  const stamp = emoji ? levels[heat][2] + ' ' : ''
  const checks = report.categories.flatMap((category) => category.checks)
  const burns = sortChecks(checks)
    .filter((check) => check.status !== 'pass' && !neverRoast.has(check.id))
    .map((check, index) => ({
      id: check.id,
      status: check.status,
      joke:
        (emoji ? ['🎯 ', '👀 ', '🫠 ', '💥 '][index % 4] : '') +
        (generated?.[check.id] ?? (lines[check.id] ?? fallback)[heat]),
      fix: check.fix ?? check.detail,
    }))
  return {
    score: report.score,
    label: pick(labels, report.score),
    verdict:
      stamp +
      (!burns.length
        ? 'The CV walked out without a scratch.'
        : heat === 'ultra'
          ? 'Even the spellchecker wants hazard pay. Let’s fix this shit.'
          : heat === 'harsh'
            ? 'The weak spots are easy to find. A recruiter will see them too.'
            : pick(verdicts[voice], report.score)),
    burns,
    survived: checks.filter((check) => check.status === 'pass').length,
  }
}
