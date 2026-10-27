import { useRef, useState, type FormEvent } from 'react'
import { MATERIALS } from '../data/sofa'
import { useI18n, type Key } from '../lib/i18n'
import { Swatch } from './Configurator'
import { Area, Field, Option } from './Fields'
import { Faq } from './home/Service'
import { Placeholder } from './Link'

type Topic = 'vraag' | 'onderhoud' | 'garantie'

const TOPICS: [Topic, Key][] = [
  ['vraag', 'serv.vraag'],
  ['onderhoud', 'serv.onderhoud.kort'],
  ['garantie', 'vertrouwen.garantie'],
]

// one page for care, guarantee, the questions and contact. the fabric swatches follow the chosen colour
export function SupportPage({ color }: { color: string }) {
  const { t, pick } = useI18n()
  const [topic, setTopic] = useState<Topic>('vraag')
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const contact = useRef<HTMLElement>(null)

  const ask = (about: Topic) => {
    setTopic(about)
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    contact.current?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' })
  }

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    // nothing goes out yet, same as zakelijk
    setSent(true)
  }

  return (
    <main className="px-6 pb-24 pt-10 lg:px-10 lg:pt-14">
      <h1 className="heading text-[2.8rem] lg:text-[4rem]">{t('serv.titel')}</h1>
      <p className="mt-4 max-w-[36ch] text-[1.2rem] leading-snug">{t('serv.lead')}</p>

      <section id="onderhoud" aria-labelledby="onderhoud-titel" className="mt-16">
        <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
          <h2 id="onderhoud-titel" className="heading text-[2.4rem]">{t('serv.onderhoud')}</h2>
          <button type="button" onClick={() => ask('onderhoud')} className="link">{t('serv.onderhoud.link')}</button>
        </div>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {MATERIALS.map((m) => (
            <li key={m.id} className="bg-surface p-5">
              <Swatch material={m.id} color={color} className="h-28 w-24" />
              <p className="mt-4 font-bold">
                {pick(m.label)} <span className="font-normal text-ink-soft">· {pick(m.fabric).toLowerCase()}</span>
              </p>
              <p className="mt-1.5 text-[15px] text-ink-soft">{pick(m.care)}</p>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-3 grid gap-3 lg:grid-cols-2">
        <section id="garantie" aria-labelledby="garantie-titel" className="bg-surface p-6">
          <h2 id="garantie-titel" className="heading text-[2rem]">{t('vertrouwen.garantie')}</h2>
          <p className="mt-2 max-w-[44ch]">{t('serv.garantie.tekst')}</p>
          <button type="button" onClick={() => ask('garantie')} className="link mt-4">{t('serv.garantie.link')}</button>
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
        <Faq />
      </section>

      <section id="contact" ref={contact} aria-labelledby="contact-titel"
        className="mt-20 grid gap-8 lg:mt-28 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.45fr)] lg:gap-16">
        <h2 id="contact-titel" className="heading text-[2.6rem] lg:text-[3rem]">{t('voet.contact')}</h2>
        {sent ? (
          <div role="status" className="bg-chosen p-6">
            <p className="heading text-[2.2rem]">{t('zak.dank')}</p>
            <p className="mt-2">{t('zak.dank.tekst', { email })}</p>
          </div>
        ) : (
          <form onSubmit={send}>
            <fieldset>
              <legend className="text-[14px] font-bold">{t('serv.onderwerp')}</legend>
              <div className="mt-1.5 grid grid-cols-3 gap-2">
                {TOPICS.map(([id, key]) => (
                  <Option key={id} name="onderwerp" checked={topic === id} onSelect={() => setTopic(id)}>{t(key)}</Option>
                ))}
              </div>
            </fieldset>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label={t('kassa.naam')} name="name" autoComplete="name" required />
              <Field label={t('kassa.email')} name="email" type="email" autoComplete="email" required
                value={email} onChange={(e) => setEmail(e.target.value)} />
              <Field label={t('serv.bestelnummer')} name="order" hint={topic === 'garantie' ? undefined : t('zak.optioneel')} placeholder="NM-1042"
                required={topic === 'garantie'} className="sm:col-span-2" />
            </div>
            <Area label={t('serv.bericht')} name="message" rows={5} required className="mt-4" />
            {topic === 'onderhoud' && <p className="mt-4 bg-surface px-4 py-3 text-[15px]">{t('serv.wacht')}</p>}
            <button type="submit" className="order mt-8">
              <span>{t('serv.versturen')}</span>
              <span className="arrow" aria-hidden="true">→</span>
            </button>
          </form>
        )}
      </section>
    </main>
  )
}
