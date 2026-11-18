import { useState } from 'react'
import { GIFT_AMOUNTS } from '../data/sofa'
import { useBasket } from '../hooks/useBasket'
import { useI18n } from '../lib/i18n'
import { Option } from './Fields'
import { GiftCard } from './ItemPic'
import { PageTitle } from './PageTitle'

export function GiftCardPage() {
  const { t, money } = useI18n()
  const { add } = useBasket()
  const [amount, setAmount] = useState(GIFT_AMOUNTS[1])

  return (
    <main className="px-6 pb-24 pt-10 lg:grid lg:grid-cols-2 lg:items-center lg:gap-16 lg:px-10 lg:pt-14">
      <PageTitle name={t('giftCard.title')} />
      <div className="bg-surface p-8 sm:p-14">
        <GiftCard amount={amount} className="mx-auto w-full max-w-[34rem]" />
      </div>

      <div className="mt-10 max-w-[32rem] lg:mt-0">
        <h1 className="heading text-[2.8rem] lg:text-[4rem]">{t('giftCard.title')}</h1>
        <p className="mt-4 text-[1.15rem] text-ink-soft">{t('giftCard.text')}</p>

        <div role="radiogroup" aria-label={t('giftCard.amount')} className="mt-8 grid grid-cols-3 gap-2 sm:grid-cols-5">
          {GIFT_AMOUNTS.map((option) => (
            <Option key={option} name="amount" checked={amount === option} onSelect={() => setAmount(option)}>
              <span className="block text-center tabular-nums">{money(option)}</span>
            </Option>
          ))}
        </div>

        <button type="button" onClick={() => add({ item: 'gift-card', amount })} className="order mt-8">
          <span>{t('price.addToCart')}</span>
          <span className="arrow" aria-hidden="true">
            →
          </span>
        </button>
        <p className="mt-4 text-[15px] text-ink-soft">{t('giftCard.mail')}</p>
      </div>
    </main>
  )
}
