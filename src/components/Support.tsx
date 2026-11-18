import { MATERIALS } from '../data/sofa'
import { useI18n, type Key } from '../lib/i18n'
import { usePageState } from '../lib/route'
import { Swatch } from './Configurator'
import { PlusIcon } from './Icon'
import { Link, Placeholder } from './Link'
import { PageTitle } from './PageTitle'

export const QUESTIONS: [Key, Key][] = [
  ['question.base', 'answer.base'],
  ['question.later', 'answer.later'],
  ['question.delivery', 'answer.delivery'],
  ['question.returns', 'answer.returns'],
  ['question.payment', 'answer.payment'],
  ['question.business', 'answer.business'],
]

export function SupportPage() {
  const { t, pick } = useI18n()
  // the swatches show the colour of the sofa they were working on
  const { color } = usePageState().config
  const facts: [string, string][] = [
    [t('trust.delivery'), t('buying.delivery')],
    [t('buying.payment'), t('buying.payment.text')],
    [t('trust.returns'), t('buying.returns')],
  ]

  return (
    <main className="px-6 pb-24 pt-10 lg:px-10 lg:pt-14">
      <PageTitle name={t('support.title')} />
      <h1 className="heading text-[2.8rem] lg:text-[4rem]">{t('support.title')}</h1>
      <p className="mt-4 max-w-[60ch] text-[1.2rem] leading-snug">{t('support.lead')}</p>

      <section id="delivery" aria-labelledby="delivery-title" className="mt-16">
        <h2 id="delivery-title" className="heading text-[2.4rem]">
          {t('buying.title')}
        </h2>
        <dl className="mt-6 grid gap-3 sm:grid-cols-3">
          {facts.map(([term, text]) => (
            <div key={term} className="bg-surface p-5">
              <dt className="text-[1.05rem] font-bold">{term}</dt>
              <dd className="mt-1.5 text-ink-soft">{text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="care" aria-labelledby="care-title" className="mt-16">
        <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
          <h2 id="care-title" className="heading text-[2.4rem]">
            {t('support.care')}
          </h2>
          <Link to="contact" className="link">
            {t('support.care.link')}
          </Link>
        </div>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {MATERIALS.map((material) => (
            <li key={material.id} className="bg-surface p-5">
              <Swatch material={material.id} color={color} className="h-28 w-24" />
              <p className="mt-4 font-bold">
                {pick(material.label)}{' '}
                <span className="font-normal text-ink-soft">· {pick(material.fabric).toLowerCase()}</span>
              </p>
              <p className="mt-1.5 text-[15px] text-ink-soft">{pick(material.care)}</p>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-3 grid gap-3 lg:grid-cols-2">
        <section id="warranty" aria-labelledby="warranty-title" className="bg-surface p-6">
          <h2 id="warranty-title" className="heading text-[2rem]">
            {t('trust.warranty')}
          </h2>
          <p className="mt-2 max-w-[60ch]">{t('support.warranty.text')}</p>
          <Link to="contact" className="link mt-4 inline-block">
            {t('support.warranty.link')}
          </Link>
        </section>
        <section aria-labelledby="manuals-title" className="bg-surface p-6">
          <h2 id="manuals-title" className="heading text-[2rem]">
            {t('support.manuals')}
          </h2>
          {/* the pdfs dont exist yet */}
          <ul className="mt-3 grid gap-2">
            <li>
              <Placeholder className="link">{t('support.assemblyManual')}</Placeholder>
            </li>
            <li>
              <Placeholder className="link">{t('support.careManual')}</Placeholder>
            </li>
          </ul>
        </section>
      </div>

      <section
        id="questions"
        aria-labelledby="questions-title"
        className="mt-20 grid gap-8 lg:mt-28 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.45fr)] lg:gap-16"
      >
        <h2 id="questions-title" className="heading text-[2.6rem] lg:text-[3rem]">
          {t('trust.faq')}
        </h2>
        <div className="grid content-start gap-2">
          {QUESTIONS.map(([question, answer]) => (
            <details key={question} id={question.replace('.', '-')} className="group bg-surface px-5">
              <summary className="flex min-h-14 list-none items-center justify-between gap-6 py-4 text-[1.08rem] font-bold">
                {t(question)}
                <PlusIcon className="text-ink-soft" />
              </summary>
              <p className="max-w-[58ch] pb-5 pr-10 text-ink-soft">{t(answer)}</p>
            </details>
          ))}
        </div>
      </section>

      <div className="mt-16 grid gap-3 lg:grid-cols-2">
        <section id="privacy" aria-labelledby="privacy-title" className="bg-surface p-6">
          <h2 id="privacy-title" className="heading text-[2rem]">
            {t('support.privacy.title')}
          </h2>
          <p className="mt-2 max-w-[60ch]">{t('support.privacy.text')}</p>
        </section>
        <section id="terms" aria-labelledby="terms-title" className="bg-surface p-6">
          <h2 id="terms-title" className="heading text-[2rem]">
            {t('support.terms.title')}
          </h2>
          <p className="mt-2 max-w-[60ch]">{t('support.terms.text')}</p>
        </section>
      </div>

      <p className="mt-8 text-ink-soft">
        {t('support.contact.cta')}{' '}
        <Link to="contact" className="link font-bold">
          {t('nav.contact')}
        </Link>
      </p>
    </main>
  )
}
