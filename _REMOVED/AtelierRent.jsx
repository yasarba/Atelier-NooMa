import { RentPage } from '../components/Rent.tsx'
import { Footer } from '../components/home/Footer.tsx'
import AtelierShell from '../components/AtelierShell.jsx'

export default function AtelierRent() {
  return (
    <AtelierShell className="atelier-rent">
      <RentPage />
      <Footer />
    </AtelierShell>
  )
}
