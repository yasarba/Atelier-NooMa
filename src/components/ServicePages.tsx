import { useState, type FormEvent } from 'react'
import { useI18n } from '../lib/i18n'
import { submitMaintenanceRequest, submitSupportRequest } from '../lib/serviceRequests'
import { Link } from './Link'
import { Footer } from './home/Footer'

type RequestState = 'idle' | 'sending' | 'sent' | 'error'

function MaintenanceForm() {
  const { lang } = useI18n()
  const [status, setStatus] = useState<RequestState>('idle')

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setStatus('sending')
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    try {
      await submitMaintenanceRequest({
        name: String(form.get('name') ?? ''),
        email: String(form.get('email') ?? ''),
        order_number: String(form.get('order_number') ?? ''),
        product: String(form.get('product') ?? ''),
        message: String(form.get('message') ?? ''),
      })
      setStatus('sent')
      formElement.reset()
    } catch {
      setStatus('error')
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-bold">{lang === 'en' ? 'Name' : 'Naam'}
          <input name="name" required autoComplete="name" maxLength={120} className="mt-2 w-full border border-line bg-paper px-3 py-3 font-normal" />
        </label>
        <label className="block text-sm font-bold">{lang === 'en' ? 'Email address' : 'E-mailadres'}
          <input name="email" type="email" required autoComplete="email" maxLength={255} className="mt-2 w-full border border-line bg-paper px-3 py-3 font-normal" />
        </label>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-bold">{lang === 'en' ? 'Order number (if known)' : 'Bestelnummer (indien bekend)'}
          <input name="order_number" maxLength={80} className="mt-2 w-full border border-line bg-paper px-3 py-3 font-normal" />
        </label>
        <label className="block text-sm font-bold">{lang === 'en' ? 'Which product needs care?' : 'Welk product heeft onderhoud nodig?'}
          <input name="product" required maxLength={160} placeholder={lang === 'en' ? 'For example: sofa no. 1, left armrest' : 'Bijvoorbeeld: bank nr. 1, linker armleuning'} className="mt-2 w-full border border-line bg-paper px-3 py-3 font-normal placeholder:text-ink-soft/70" />
        </label>
      </div>
      <label className="block text-sm font-bold">{lang === 'en' ? 'What should we know?' : 'Wat is er aan de hand?'}
        <textarea name="message" required maxLength={4000} rows={5} className="mt-2 w-full resize-y border border-line bg-paper px-3 py-3 font-normal" />
      </label>
      <p className="text-sm leading-relaxed text-ink-soft">{lang === 'en' ? 'Please wait for our shipping or collection instructions before sending your sofa.' : 'Wacht op onze verzend- of ophaalinstructies voordat u uw bank verstuurt.'}</p>
      {status === 'sent' && <p role="status" className="border-l-2 border-accent pl-3 text-sm">{lang === 'en' ? 'Your request has been received. We will contact you with the next steps.' : 'Uw aanvraag is ontvangen. We nemen contact met u op over de vervolgstappen.'}</p>}
      {status === 'error' && <p role="alert" className="border-l-2 border-copper pl-3 text-sm">{lang === 'en' ? 'We could not send your request right now. Please try again later.' : 'Uw aanvraag kon nu niet worden verstuurd. Probeer het later opnieuw.'}</p>}
      <button type="submit" disabled={status === 'sending'} className="order max-w-md disabled:cursor-wait disabled:opacity-60">
        <span>{status === 'sending' ? (lang === 'en' ? 'Sending…' : 'Versturen…') : (lang === 'en' ? 'Request maintenance' : 'Onderhoud aanvragen')}</span><span aria-hidden="true">→</span>
      </button>
    </form>
  )
}

// Gemaakt door: DigiMinds (Thierry C)
export function MaintenancePage() {
  const { lang } = useI18n()
  const steps = lang === 'en'
    ? [['01', 'Tell us what needs care', 'Share your order number and describe the sofa or module.'], ['02', 'Receive instructions', 'We contact you to confirm the service and arrange safe shipping or collection.'], ['03', 'We take care of it', 'After maintenance, we arrange the return with you.']]
    : [['01', 'Vertel wat onderhoud nodig heeft', 'Deel uw bestelnummer en beschrijf de bank of module.'], ['02', 'Ontvang instructies', 'We nemen contact op om de service af te stemmen en veilig verzenden of ophalen te regelen.'], ['03', 'Wij zorgen ervoor', 'Na het onderhoud stemmen we de terugzending met u af.']]
  return <>
    <main>
      <section className="bg-surface px-6 py-14 lg:px-10 lg:py-24" aria-labelledby="maintenance-title">
        <p className="text-sm font-bold uppercase tracking-[0.16em] text-copper">{lang === 'en' ? 'Care that lasts' : 'Zorg die blijft'}</p>
        <h1 id="maintenance-title" className="heading mt-5 max-w-[12ch] text-[clamp(3.5rem,8vw,7rem)]">{lang === 'en' ? 'We will take care of your sofa.' : 'Wij zorgen voor uw bank.'}</h1>
        <p className="mt-6 max-w-[52ch] text-lg leading-relaxed text-ink-soft">{lang === 'en' ? 'Send your NooMaa sofa or a module to us for maintenance. We will first review your request and then arrange the safest way to get it to our workshop.' : 'Stuur uw NooMaa bank of een module naar ons voor onderhoud. We bekijken uw aanvraag eerst en stemmen daarna af hoe het product veilig bij ons atelier komt.'}</p>
      </section>
      <section className="px-6 py-14 lg:px-10 lg:py-20" aria-label={lang === 'en' ? 'Maintenance steps' : 'Onderhoudsstappen'}>
        <ol className="grid gap-6 md:grid-cols-3">{steps.map(([number, title, text]) => <li key={number} className="border-t border-line pt-5"><span className="heading text-3xl text-copper">{number}</span><h2 className="mt-4 text-lg font-bold">{title}</h2><p className="mt-2 text-sm leading-relaxed text-ink-soft">{text}</p></li>)}</ol>
      </section>
      <section className="grid gap-10 bg-paper px-6 pb-16 lg:grid-cols-[0.75fr_1.25fr] lg:px-10 lg:pb-24" aria-labelledby="maintenance-form-title">
        <div><p className="text-sm font-bold uppercase tracking-[0.16em] text-copper">{lang === 'en' ? 'Start a request' : 'Aanvraag starten'}</p><h2 id="maintenance-form-title" className="heading mt-4 max-w-[10ch] text-[clamp(2.8rem,5vw,5rem)]">{lang === 'en' ? 'Tell us what your sofa needs.' : 'Vertel wat uw bank nodig heeft.'}</h2><p className="mt-5 max-w-[40ch] text-ink-soft">{lang === 'en' ? 'Do not ship the product until we have sent you instructions.' : 'Verstuur het product pas nadat u van ons instructies heeft ontvangen.'}</p><Link to="support" className="link mt-6 inline-block text-sm font-bold">{lang === 'en' ? 'Need help? Visit customer support' : 'Hulp nodig? Ga naar klantenservice'} →</Link></div>
        <MaintenanceForm />
      </section>
    </main>
    <Footer />
  </>
}

function SupportForm() {
  const { lang } = useI18n()
  const [status, setStatus] = useState<RequestState>('idle')
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setStatus('sending')
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    try {
      await submitSupportRequest({
        name: String(form.get('name') ?? ''),
        email: String(form.get('email') ?? ''),
        order_number: String(form.get('order_number') ?? ''),
        subject: String(form.get('subject') ?? ''),
        message: String(form.get('message') ?? ''),
      })
      setStatus('sent')
      formElement.reset()
    } catch {
      setStatus('error')
    }
  }
  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-bold">{lang === 'en' ? 'Name' : 'Naam'}<input name="name" required autoComplete="name" maxLength={120} className="mt-2 w-full border border-line bg-paper px-3 py-3 font-normal" /></label>
        <label className="block text-sm font-bold">{lang === 'en' ? 'Email address' : 'E-mailadres'}<input name="email" type="email" required autoComplete="email" maxLength={255} className="mt-2 w-full border border-line bg-paper px-3 py-3 font-normal" /></label>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-bold">{lang === 'en' ? 'Order number (optional)' : 'Bestelnummer (optioneel)'}<input name="order_number" maxLength={80} className="mt-2 w-full border border-line bg-paper px-3 py-3 font-normal" /></label>
        <label className="block text-sm font-bold">{lang === 'en' ? 'Topic' : 'Onderwerp'}<select name="subject" required className="mt-2 w-full border border-line bg-paper px-3 py-3 font-normal"><option value="">{lang === 'en' ? 'Choose a topic' : 'Kies een onderwerp'}</option><option value="order">{lang === 'en' ? 'Order or delivery' : 'Bestelling of levering'}</option><option value="product">{lang === 'en' ? 'Product or design' : 'Product of ontwerp'}</option><option value="payment">{lang === 'en' ? 'Payment' : 'Betaling'}</option><option value="other">{lang === 'en' ? 'Something else' : 'Anders'}</option></select></label>
      </div>
      <label className="block text-sm font-bold">{lang === 'en' ? 'Your question' : 'Uw vraag'}<textarea name="message" required maxLength={5000} rows={5} className="mt-2 w-full resize-y border border-line bg-paper px-3 py-3 font-normal" /></label>
      {status === 'sent' && <p role="status" className="border-l-2 border-accent pl-3 text-sm">{lang === 'en' ? 'Your message has been received. Our support team will get back to you.' : 'Uw bericht is ontvangen. Onze klantenservice neemt contact met u op.'}</p>}
      {status === 'error' && <p role="alert" className="border-l-2 border-copper pl-3 text-sm">{lang === 'en' ? 'We could not send your message right now. Please try again later.' : 'Uw bericht kon nu niet worden verstuurd. Probeer het later opnieuw.'}</p>}
      <button type="submit" disabled={status === 'sending'} className="order max-w-md disabled:cursor-wait disabled:opacity-60"><span>{status === 'sending' ? (lang === 'en' ? 'Sending…' : 'Versturen…') : (lang === 'en' ? 'Send message' : 'Bericht versturen')}</span><span aria-hidden="true">→</span></button>
    </form>
  )
}

const supportFaq = {
  nl: [
    ['Waar vind ik mijn bestelstatus?', 'Houd uw bestelnummer bij de hand en stuur ons een bericht via het formulier. We helpen u met de status van uw bestelling.'],
    ['Kan ik mijn ontwerp nog aanpassen?', 'Ja. Open de configurator en pas de modules, stof of kleur aan. Bewaar het ontwerp als u er later mee verder wilt.'],
    ['Hoe vraag ik onderhoud aan?', 'Ga naar de onderhoudspagina en beschrijf welke bank of module onderhoud nodig heeft. Wacht op onze instructies voordat u iets verstuurt.'],
    ['Hoe wordt de prijs bepaald?', 'De prijs wordt bij het afrekenen op de server berekend aan de hand van de gekozen bankopties.'],
  ],
  en: [
    ['Where can I find my order status?', 'Keep your order number handy and send us a message using the form. We can help with your order status.'],
    ['Can I still change my design?', 'Open the configurator and adjust the modules, fabric or colour. Save the design if you want to continue later.'],
    ['How do I request maintenance?', 'Visit the maintenance page and describe which sofa or module needs attention. Wait for our instructions before shipping anything.'],
    ['How is the price calculated?', 'The price is calculated on the server at checkout from the sofa options you selected.'],
  ],
}

// Gemaakt door: DigiMinds (Thierry C)
export function SupportPage() {
  const { lang } = useI18n()
  const faqs = supportFaq[lang]
  return <>
    <main>
      <section className="bg-surface px-6 py-14 lg:px-10 lg:py-24" aria-labelledby="support-title">
        <p className="text-sm font-bold uppercase tracking-[0.16em] text-copper">{lang === 'en' ? 'We are here to help' : 'We helpen u graag'}</p>
        <h1 id="support-title" className="heading mt-5 max-w-[11ch] text-[clamp(3.5rem,8vw,7rem)]">{lang === 'en' ? 'Customer support.' : 'Klantenservice.'}</h1>
        <p className="mt-6 max-w-[48ch] text-lg leading-relaxed text-ink-soft">{lang === 'en' ? 'Questions about your sofa, order or design? Send us a message and our team will help you.' : 'Heeft u een vraag over uw bank, bestelling of ontwerp? Stuur ons een bericht; ons team helpt u verder.'}</p>
      </section>
      <section className="grid gap-12 px-6 py-14 lg:grid-cols-[0.85fr_1.15fr] lg:px-10 lg:py-20">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-copper">{lang === 'en' ? 'Common questions' : 'Veelgestelde vragen'}</p>
          <h2 className="heading mt-4 text-[clamp(2.8rem,5vw,5rem)]">{lang === 'en' ? 'A little guidance.' : 'We wijzen u de weg.'}</h2>
          <div className="mt-7 flex flex-col items-start gap-3 text-sm font-bold">
            <Link to="onderhoud" className="link">{lang === 'en' ? 'Request sofa maintenance' : 'Onderhoud aanvragen'} →</Link>
            <Link to="kopen" className="link">{lang === 'en' ? 'Browse sofa designs' : 'Bankontwerpen bekijken'} →</Link>
          </div>
        </div>
        <div className="divide-y divide-line border-y border-line">
          {faqs.map(([question, answer]) => <details key={question} className="group py-4">
            <summary className="flex list-none items-center justify-between gap-5 font-bold">{question}<span aria-hidden="true" className="text-xl text-copper transition-transform group-open:rotate-45">+</span></summary>
            <p className="max-w-[60ch] pb-2 pt-3 text-sm leading-relaxed text-ink-soft">{answer}</p>
          </details>)}
        </div>
      </section>
      <section id="support-contact" className="bg-surface px-6 py-14 lg:px-10 lg:py-20" aria-labelledby="support-form-title">
        <div className="grid gap-10 lg:grid-cols-[0.75fr_1.25fr] lg:gap-20">
          <div><p className="text-sm font-bold uppercase tracking-[0.16em] text-copper">{lang === 'en' ? 'Contact the team' : 'Stuur ons een bericht'}</p><h2 id="support-form-title" className="heading mt-4 max-w-[10ch] text-[clamp(2.8rem,5vw,5rem)]">{lang === 'en' ? 'How can we help?' : 'Waarmee kunnen we helpen?'}</h2><p className="mt-5 max-w-[38ch] text-ink-soft">{lang === 'en' ? 'Add your order number if your question is about a purchase.' : 'Vermeld uw bestelnummer als uw vraag over een bestelling gaat.'}</p></div>
          <SupportForm />
        </div>
      </section>
    </main>
    <Footer />
  </>
}
