import { useState, type FormEvent } from 'react'
import { useI18n } from '../lib/i18n'

type Review = { id: string; name: string; rating: number; text: string; createdAt: string }
const storageKey = (productId: string) => `noomaa-reviews-${productId}`

function readReviews(productId: string): Review[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(storageKey(productId)) || '[]')
    return Array.isArray(value) ? value.filter((review): review is Review =>
      review && typeof review.name === 'string' && typeof review.text === 'string' &&
      typeof review.rating === 'number' && typeof review.createdAt === 'string'
    ) : []
  } catch {
    return []
  }
}

// Product reviews for the shop prototype. Shared, moderated reviews need a server endpoint. gemaakt door Thierry C/DigiMinds
export function ProductReviews({ productId }: { productId: string }) {
  const { lang } = useI18n()
  const [reviews, setReviews] = useState(() => readReviews(productId))
  const [name, setName] = useState('')
  const [rating, setRating] = useState(5)
  const [text, setText] = useState('')
  const [saved, setSaved] = useState(false)

  const submitReview = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmed = text.trim()
    if (!trimmed) return
    const next = [{
      id: `${Date.now()}`,
      name: name.trim() || (lang === 'en' ? 'Guest' : 'Gast'),
      rating,
      text: trimmed,
      createdAt: new Date().toISOString(),
    }, ...reviews]
    setReviews(next)
    try { localStorage.setItem(storageKey(productId), JSON.stringify(next)) } catch { /* Storage can be unavailable in private mode. */ }
    setText('')
    setName('')
    setSaved(true)
    window.setTimeout(() => setSaved(false), 2500)
  }

  return (
    <section className="mt-4 border-t border-line pt-4" aria-label={lang === 'en' ? 'Product reviews' : 'Productreviews'}>
      <h4 className="text-sm font-bold">{lang === 'en' ? `Reviews (${reviews.length})` : `Reviews (${reviews.length})`}</h4>
      {reviews.length ? (
        <ul className="mt-3 grid gap-3">
          {reviews.slice(0, 4).map((review) => (
            <li key={review.id} className="border-l-2 border-accent pl-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="font-bold">{review.name}</span>
                <span className="text-accent" aria-label={`${review.rating} ${lang === 'en' ? 'out of 5 stars' : 'van 5 sterren'}`}>{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</span>
              </div>
              <p className="mt-1 leading-relaxed text-ink-soft">{review.text}</p>
            </li>
          ))}
        </ul>
      ) : <p className="mt-2 text-sm text-ink-soft">{lang === 'en' ? 'No reviews yet. Be the first to share your experience.' : 'Nog geen reviews. Deel als eerste uw ervaring.'}</p>}

      <form onSubmit={submitReview} className="mt-4 grid gap-3 border-t border-line pt-4">
        <p className="text-sm font-bold">{lang === 'en' ? 'Leave a review' : 'Schrijf een review'}</p>
        <label className="grid gap-1 text-sm">
          {lang === 'en' ? 'Your name (optional)' : 'Uw naam (optioneel)'}
          <input value={name} onChange={(event) => setName(event.target.value)} maxLength={60} className="border border-line bg-paper px-3 py-2" placeholder={lang === 'en' ? 'Name' : 'Naam'} />
        </label>
        <label className="grid gap-1 text-sm">
          {lang === 'en' ? 'Rating' : 'Beoordeling'}
          <select value={rating} onChange={(event) => setRating(Number(event.target.value))} className="border border-line bg-paper px-3 py-2">
            {[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{'★'.repeat(value)}{'☆'.repeat(5 - value)} · {value}/5</option>)}
          </select>
        </label>
        <label className="grid gap-1 text-sm">
          {lang === 'en' ? 'Your experience' : 'Uw ervaring'}
          <textarea required value={text} onChange={(event) => setText(event.target.value)} maxLength={800} rows={3} className="resize-y border border-line bg-paper px-3 py-2" placeholder={lang === 'en' ? 'What did you think of this design?' : 'Wat vindt u van dit ontwerp?'} />
        </label>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button type="submit" className="bg-accent px-4 py-2.5 text-sm font-bold text-paper hover:brightness-90">{lang === 'en' ? 'Post review' : 'Review plaatsen'} →</button>
          {saved && <span role="status" className="text-sm text-ink-soft">{lang === 'en' ? 'Review saved on this device.' : 'Review opgeslagen op dit apparaat.'}</span>}
        </div>
        <p className="text-xs text-ink-soft">{lang === 'en' ? 'Prototype: reviews are stored in this browser only.' : 'Prototype: reviews worden alleen in deze browser opgeslagen.'}</p>
      </form>
    </section>
  )
}
