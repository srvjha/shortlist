import { createFileRoute } from '@tanstack/react-router'
import { AtsChecker } from '@/components/ats/ats-checker'
import { FaqList } from '@/components/site/faq-list'
import { site } from '@/lib/site'

const title = `Roast My CV: Free, Funny Resume Feedback | ${site.name}`
const description =
  'Get an AI roast in English or Hinglish based on your own CV. Free, no sign-up.'

const preview = `${site.url}/roast-my-cv.png`
const previewAlt =
  'Shortlist Roast my CV in English or Hinglish, with a sample score of 91 out of 100'

const faqs = [
  {
    q: 'Is the roast mean?',
    a: 'It roasts the writing, never the person. No jokes about your name, looks, college, marks, family or gaps between jobs. Choose Soft, Harsh, Funny or Ultra Roast. Ultra Roast uses strong language and asks for confirmation.',
  },
  {
    q: 'Are the jokes made up by AI?',
    a: 'Yes. AI reads your CV and writes a fresh roast in English or Hinglish. Even a perfect score gets roasted. The ATS checker calculates your score separately.',
  },
  {
    q: 'Will you keep my resume?',
    a: 'Shortlist processes your CV in memory. We send the text to OpenAI after masking common email and phone formats. Other personal details may remain. The verdict image includes your score, roast level, title and AI verdict. Review it before sharing. The longer paragraph stays out of the image.',
  },
  {
    q: 'How do I fix what the roast found?',
    a: `For detailed feedback, use the ATS checker or import your CV into ${site.name} to review suggested edits.`,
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
      { property: 'og:image', content: preview },
      { property: 'og:image:alt', content: previewAlt },
      { name: 'twitter:image', content: preview },
      { name: 'twitter:image:alt', content: previewAlt },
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
        <p className="mx-auto mt-4 max-w-xl text-balance text-lg text-muted-foreground">
          Choose your roast and upload your CV for free. Get a personal roast in
          English or Hinglish. No sign-up needed.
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
