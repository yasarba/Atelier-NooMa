import { MATERIALS } from '../data/sofa'
import { useI18n, type Key } from '../lib/i18n'
import { Swatch } from './Configurator'
import { PlusIcon } from './Icon'
import { Link, Placeholder } from './Link'

export const QUESTIONS: [Key, Key][] = [
  ['vraag.onderstel', 'antwoord.onderstel'],
  ['vraag.later', 'antwoord.later'],
  ['vraag.levering', 'antwoord.levering'],
  ['vraag.retour', 'antwoord.retour'],
  ['vraag.betalen', 'antwoord.betalen'],
  ['vraag.zakelijk', 'antwoord.zakelijk'],
]

export function SupportPage({ color }: { color: string }) {
  const { t, pick } = useI18n()
  const facts: [string, string][] = [
    [t('vertrouwen.levering'), t('kopen.levering')],
    [t('kopen.betalen'), t('kopen.betalen.tekst')],
    [t('vertrouwen.retour'), t('kopen.retour')],
  ]

  return (
    <main className="px-6 pb-24 pt-10 lg:px-10 lg:pt-14">
      <h1 className="heading text-[2.8rem] lg:text-[4rem]">{t('serv.titel')}</h1>
      <p className="mt-4 max-w-[60ch] text-[1.2rem] leading-snug">{t('serv.lead')}</p>

      <section id="levering" aria-labelledby="levering-titel" className="mt-16">
        <h2 id="levering-titel" className="heading text-[2.4rem]">{t('kopen.titel')}</h2>
        <dl className="mt-6 grid gap-3 sm:grid-cols-3">
          {facts.map(([term, text]) => (
            <div key={term} className="bg-surface p-5">
              <dt className="text-[1.05rem] font-bold">{term}</dt>
              <dd className="mt-1.5 text-ink-soft">{text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="onderhoud" aria-labelledby="onderhoud-titel" className="mt-16">
        <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
          <h2 id="onderhoud-titel" className="heading text-[2.4rem]">{t('serv.onderhoud')}</h2>
          <Link to="contact" className="link">{t('serv.onderhoud.link')}</Link>
        </div>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {MATERIALS.map((material) => (
            <li key={material.id} className="bg-surface p-5">
              <Swatch material={material.id} color={color} className="h-28 w-24" />
              <p className="mt-4 font-bold">
                {pick(material.label)} <span className="font-normal text-ink-soft">· {pick(material.fabric).toLowerCase()}</span>
              </p>
              <p className="mt-1.5 text-[15px] text-ink-soft">{pick(material.care)}</p>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-3 grid gap-3 lg:grid-cols-2">
        <section id="garantie" aria-labelledby="garantie-titel" className="bg-surface p-6">
          <h2 id="garantie-titel" className="heading text-[2rem]">{t('vertrouwen.garantie')}</h2>
          <p className="mt-2 max-w-[60ch]">{t('serv.garantie.tekst')}</p>
          <Link to="contact" className="link mt-4 inline-block">{t('serv.garantie.link')}</Link>
        </section>
        <section aria-labelledby="handleidingen-titel" className="bg-surface p-6">
          <h2 id="handleidingen-titel" className="heading text-[2rem]">{t('serv.handleidingen')}</h2>
          {/* the pdfs dont exist yet */}
          <ul className="mt-3 grid gap-2">
            <li><Placeholder className="link">{t('serv.montage')}</Placeholder></li>
            <li><Placeholder className="link">{t('serv.verzorging')}</Placeholder></li>
          </ul>
        </section>
      </div>

      <section id="vragen" aria-labelledby="vragen-titel"
        className="mt-20 grid gap-8 lg:mt-28 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.45fr)] lg:gap-16">
        <h2 id="vragen-titel" className="heading text-[2.6rem] lg:text-[3rem]">{t('vertrouwen.faq')}</h2>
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
        <section id="privacy" aria-labelledby="privacy-titel" className="bg-surface p-6">
          <h2 id="privacy-titel" className="heading text-[2rem]">{t('serv.privacy.titel')}</h2>
          <p className="mt-2 max-w-[60ch]">{t('serv.privacy.tekst')}</p>
        </section>
        <section id="voorwaarden" aria-labelledby="voorwaarden-titel" className="bg-surface p-6">
          <h2 id="voorwaarden-titel" className="heading text-[2rem]">{t('serv.voorwaarden.titel')}</h2>
          <p className="mt-2 max-w-[60ch]">{t('serv.voorwaarden.tekst')}</p>
        </section>
      </div>

      <p className="mt-8 text-ink-soft">
        {t('serv.contact.cta')}{' '}
        <Link to="contact" className="link font-bold">{t('nav.contact')}</Link>
      </p>
    </main>
  )
}
