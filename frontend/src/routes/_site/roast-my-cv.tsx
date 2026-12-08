import { createFileRoute } from '@tanstack/react-router'
import { AtsChecker } from '@/components/ats/ats-checker'
import { FaqList } from '@/components/site/faq-list'
import { site } from '@/lib/site'

const title = `Roast My CV: Free, Funny Resume Feedback | ${site.name}`
const description =
  'Get your resume roasted for free. Every joke comes with a real fix, picked by the same rules as our ATS checker. No sign up, nothing stored.'

const faqs = [
  {
    q: 'Is the roast mean?',
    a: 'It roasts the writing, never the person. No jokes about your name, looks, college, marks, family or gaps between jobs. Pick Mild if you want it gentle, Spicy if you can take it.',
  },
  {
    q: 'Are the jokes made up by AI?',
    a: 'No. The resume is checked with the same fixed rules as our free ATS checker, so the same resume always gets the same score. Each problem it finds comes with a joke and the real fix.',
  },
  {
    q: 'Will you keep my resume?',
    a: 'No. A PDF is read in your browser and only its text, with where each piece sits on the page, is sent to be checked. It is scored and then discarded. The share card shows only your score and the jokes, never your resume.',
  },
  {
    q: 'How do I fix what the roast found?',
    a: `Each burn shows its fix. To do it faster, import the resume into ${site.name}: the AI fixes the issues using only what is already in your resume, and you approve every change.`,
  },
]

const structuredData = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((faq) => ({
    '@type': 'Question',
    name: faq.q,
    acceptedAnswer: { '@type': 'Answer', text: faq.a },
  })),
}

export const Route = createFileRoute('/_site/roast-my-cv')({
  head: () => ({
    meta: [
      { title },
      { name: 'description', content: description },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:url', content: `${site.url}/roast-my-cv` },
    ],
    links: [{ rel: 'canonical', href: `${site.url}/roast-my-cv` }],
    scripts: [
      {
        type: 'application/ld+json',
        children: JSON.stringify(structuredData),
      },
    ],
  }),
  component: RoastPage,
})

function RoastPage() {
  return (
    <div className="px-5 pt-14 lg:pt-20">
      <div className="mx-auto max-w-3xl text-center">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          Roast my CV
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Upload your resume and we will roast it, kindly or not. Every joke
          comes with a real fix. Free, no sign up.
        </p>
      </div>
      <AtsChecker roast />
      <div className="mx-auto max-w-3xl">
        <section
          aria-labelledby="roast-faq"
          className="mt-24 grid gap-10 lg:-mx-24 lg:grid-cols-[1fr_1.4fr]"
        >
          <h2 id="roast-faq" className="text-3xl font-semibold tracking-tight">
            Questions about the roast
          </h2>
          <FaqList faqs={faqs} />
        </section>
      </div>
    </div>
  )
}
