import { useI18n, type Key } from '../../lib/i18n'
import { useReveal } from '../../lib/useReveal'
import { Placeholder } from '../Link'

const QUESTIONS: [Key, Key][] = [
  ['vraag.onderstel', 'antwoord.onderstel'],
  ['vraag.later', 'antwoord.later'],
  ['vraag.levering', 'antwoord.levering'],
  ['vraag.retour', 'antwoord.retour'],
  ['vraag.betalen', 'antwoord.betalen'],
  ['vraag.zakelijk', 'antwoord.zakelijk'],
]

export function Service() {
  const { t } = useI18n()
  const head = useReveal<HTMLDivElement>()
  const facts: [string, string][] = [
    [t('vertrouwen.levering'), t('kopen.levering')],
    [t('kopen.betalen'), t('kopen.betalen.tekst')],
    [t('vertrouwen.retour'), t('kopen.retour')],
    [t('vertrouwen.garantie'), t('kopen.garantie')],
  ]

  return (
    <section id="goed-geregeld" aria-labelledby="goed-geregeld-titel" className="border-t border-line px-6 py-16 lg:px-10 lg:py-24">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.45fr)] lg:gap-16">
        <div ref={head} className="reveal">
          <h2 id="goed-geregeld-titel" className="heading text-[clamp(2.7rem,4.6vw,4.8rem)]">{t('kopen.titel')}</h2>
          <p className="mt-4 max-w-[28ch] text-[1.15rem] leading-snug text-ink-soft">{t('kopen.sub')}</p>
        </div>
        <dl className="grid content-start gap-x-10 gap-y-9 sm:grid-cols-2">
          {facts.map(([term, text]) => (
            <div key={term} className="border-t border-ink pt-4">
              <dt className="text-[1.05rem] font-bold">{term}</dt>
              <dd className="mt-1.5 max-w-[30ch] text-ink-soft">{text}</dd>
            </div>
          ))}
        </dl>
      </div>

      <section id="vragen" aria-labelledby="vragen-titel"
        className="mt-20 grid gap-8 lg:mt-28 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.45fr)] lg:gap-16">
        <h3 id="vragen-titel" className="heading text-[2.6rem] lg:text-[3rem]">{t('vertrouwen.faq')}</h3>
        <div className="border-t border-line">
          {QUESTIONS.map(([question, answer]) => (
            <details key={question} className="group border-b border-line">
              <summary className="flex min-h-14 list-none items-center justify-between gap-6 py-4 text-[1.08rem] font-bold">
                {t(question)}
                <span aria-hidden="true" className="text-[1.5rem] font-normal leading-none text-ink-soft transition-transform duration-300 group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="max-w-[58ch] pb-6 pr-10 text-ink-soft">{t(answer)}</p>
            </details>
          ))}
        </div>
      </section>
    </section>
  )
}

export function Business() {
  const { t } = useI18n()
  return (
    <section id="zakelijk" aria-labelledby="zakelijk-titel" className="bg-surface px-6 py-14 lg:px-10 lg:py-16">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
        <div>
          <h2 id="zakelijk-titel" className="heading text-[clamp(2.3rem,3.6vw,3.6rem)]">{t('zakelijk.titel')}</h2>
          <p className="mt-3 max-w-[46ch] text-[1.1rem] leading-snug">{t('zakelijk.tekst')}</p>
        </div>
        <Placeholder className="link shrink-0 self-start text-[1.05rem] font-bold lg:self-auto">{t('zakelijk.link')} →</Placeholder>
      </div>
    </section>
  )
}
