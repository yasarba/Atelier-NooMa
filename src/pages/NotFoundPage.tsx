import { Link } from '../components/Link'
import { PageTitle } from '../components/PageTitle'
import { useI18n } from '../lib/i18n'

export function NotFoundPage() {
  const { t } = useI18n()
  return (
    <main className="px-6 pb-24 pt-10 lg:px-10 lg:pt-14">
      <PageTitle name={t('notFound.title')} />
      <h1 className="heading max-w-[18ch] text-[2.8rem] lg:text-[3.4rem]">{t('notFound.title')}</h1>
      <Link to="home" className="link mt-6 inline-block">
        {t('notFound.home')}
      </Link>
    </main>
  )
}
