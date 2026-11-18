import { useState, type FormEvent } from 'react'
import { useI18n, type Key } from '../lib/i18n'
import { Area, Field, Select } from './Fields'
import { Link } from './Link'
import { PageTitle } from './PageTitle'

type Topic = 'question' | 'care' | 'warranty'

const TOPICS: [Topic, Key][] = [
  ['question', 'support.question'],
  ['care', 'support.care.short'],
  ['warranty', 'trust.warranty'],
]

const CONTACT_EMAIL = 'care@noomaa.com'
const PHONE = '+31 20 240 1180'

export function ContactPage() {
  const { t } = useI18n()
  const [topic, setTopic] = useState<Topic>('question')
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)

  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    // nothing goes out yet
    setSent(true)
  }

  const details: [string, string, string?][] = [
    [t('contact.email'), CONTACT_EMAIL, `mailto:${CONTACT_EMAIL}`],
    [t('contact.phone'), PHONE, `tel:${PHONE.replace(/\s/g, '')}`],
    [t('contact.studio'), t('contact.studio.value')],
    [t('contact.hours'), t('contact.hours.value')],
  ]

  return (
    <main className="px-6 pb-24 pt-10 lg:px-10 lg:pt-14">
      <PageTitle name={t('contact.title')} />
      <div className="mx-auto max-w-[86rem]">
        <p className="text-[13px] font-bold uppercase tracking-[0.16em] text-ink-soft">{t('contact.eyebrow')}</p>
        <h1 className="heading mt-3 text-[2.8rem] lg:text-[4.5rem]">{t('contact.title')}</h1>
        <p className="mt-4 max-w-[62ch] text-[1.2rem] leading-snug">{t('contact.lead')}</p>

        <div className="mt-12 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16 xl:grid-cols-[minmax(0,1fr)_26rem]">
          <section aria-labelledby="contact-form-title">
            <h2 id="contact-form-title" className="heading text-[2.2rem]">
              {t('contact.form')}
            </h2>

            {sent ? (
              <div role="status" className="mt-6 bg-chosen p-6">
                <p className="heading text-[2.2rem]">{t('contact.thanks')}</p>
                <p className="mt-2">{t('contact.thanks.text', { email })}</p>
              </div>
            ) : (
              <form className="mt-6" onSubmit={send}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label={t('checkout.name')} name="name" autoComplete="name" required />
                  <Field
                    label={t('checkout.email')}
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                  />
                  <Select
                    label={t('support.subject')}
                    name="topic"
                    value={topic}
                    onChange={(event) => setTopic(event.target.value as Topic)}
                    className="sm:col-span-2"
                  >
                    {TOPICS.map(([id, label]) => (
                      <option key={id} value={id}>
                        {t(label)}
                      </option>
                    ))}
                  </Select>
                  <Field
                    label={t('support.orderNumber')}
                    name="order"
                    placeholder="NM-1042"
                    hint={topic === 'warranty' ? undefined : t('business.optional')}
                    required={topic === 'warranty'}
                    className="sm:col-span-2"
                  />
                </div>

                <Area label={t('support.message')} name="message" rows={6} required className="mt-4" />
                {topic === 'care' && <p className="mt-4 bg-surface px-4 py-3 text-[15px]">{t('support.wait')}</p>}

                <button type="submit" className="order mt-8">
                  <span>{t('support.send')}</span>
                  <span className="arrow" aria-hidden="true">
                    →
                  </span>
                </button>
              </form>
            )}
          </section>

          <aside aria-labelledby="contact-details-title" className="bg-surface p-6 lg:p-8">
            <h2 id="contact-details-title" className="heading text-[2rem]">
              {t('contact.details')}
            </h2>
            <dl className="mt-6 grid gap-5">
              {details.map(([label, value, href]) => (
                <div key={label}>
                  <dt className="text-[12.5px] font-bold uppercase tracking-[0.12em] text-ink-soft">{label}</dt>
                  <dd className="mt-1 text-[16px]">
                    {href ? (
                      <a href={href} className="link">
                        {value}
                      </a>
                    ) : (
                      value
                    )}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-8 border-t border-line pt-5 text-[15px]">
              <p className="text-ink-soft">{t('contact.faq')}</p>
              <Link to="support" anchor="questions" className="link mt-1 inline-block font-bold">
                {t('contact.faq.link')} →
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </main>
  )
}
