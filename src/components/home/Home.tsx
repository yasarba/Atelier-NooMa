import { COLORS } from '../../data/sofa'
import { FabricTones } from '../FabricDefs'
import { About } from './About'
import { BuildUp } from './BuildUp'
import { Footer } from './Footer'
import { Hero } from './Hero'
import { Layouts } from './Layouts'
import { Business, Service } from './Service'

export function Home({ onRoom }: { onRoom: (room: string) => void }) {
  return (
    <>
      <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
        <defs>
          {COLORS.map((c) => (
            <FabricTones key={c.id} id={`fab-${c.id}`} hex={c.hex} />
          ))}
        </defs>
      </svg>
      <main>
        <Hero onRoom={onRoom} />
        <BuildUp />
        <Layouts />
        <About />
        <Service />
        <Business />
      </main>
      <Footer />
    </>
  )
}
