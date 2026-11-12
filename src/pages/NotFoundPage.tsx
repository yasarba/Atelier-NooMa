import { Link } from '../components/Link'
import { useI18n } from '../lib/i18n'

export function NotFoundPage() {
  const { t } = useI18n()
  return (
    <main className="px-6 pb-24 pt-10 lg:px-10 lg:pt-14">
      <h1 className="heading max-w-[18ch] text-[2.8rem] lg:text-[3.4rem]">{t('nietgevonden.titel')}</h1>
      <Link to="home" className="link mt-6 inline-block">{t('nietgevonden.home')}</Link>
    </main>
  )
}
