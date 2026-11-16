import { useState } from 'react'
import { GIFT_AMOUNTS } from '../data/sofa'
import { useI18n } from '../lib/i18n'
import type { Line } from '../types'
import { Option } from './Fields'
import { GiftCard } from './ItemPic'

export function GiftPage({ onAdd }: { onAdd: (line: Line) => void }) {
  const { t, money } = useI18n()
  const [amount, setAmount] = useState(GIFT_AMOUNTS[1])

  return (
    <main className="px-6 pb-24 pt-10 lg:grid lg:grid-cols-2 lg:items-center lg:gap-16 lg:px-10 lg:pt-14">
      <div className="bg-surface p-8 sm:p-14">
        <GiftCard amount={amount} className="mx-auto w-full max-w-[34rem]" />
      </div>

      <div className="mt-10 max-w-[32rem] lg:mt-0">
        <h1 className="heading text-[2.8rem] lg:text-[4rem]">{t('bon.titel')}</h1>
        <p className="mt-4 text-[1.15rem] text-ink-soft">{t('bon.tekst')}</p>

        <div role="radiogroup" aria-label={t('bon.bedrag')} className="mt-8 grid grid-cols-3 gap-2 sm:grid-cols-5">
          {GIFT_AMOUNTS.map((option) => (
            <Option key={option} name="bedrag" checked={amount === option} onSelect={() => setAmount(option)}>
              <span className="block text-center tabular-nums">{money(option)}</span>
            </Option>
          ))}
        </div>

        <button type="button" onClick={() => onAdd({ item: 'cadeaubon', amount })} className="order mt-8">
          <span>{t('prijs.mand')}</span>
          <span className="arrow" aria-hidden="true">→</span>
        </button>
        <p className="mt-4 text-[15px] text-ink-soft">{t('bon.mail')}</p>
      </div>
    </main>
  )
}
