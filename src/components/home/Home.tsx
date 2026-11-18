import { COLORS } from '../../data/sofa'
import { FabricTones } from '../FabricDefs'
import { PageTitle } from '../PageTitle'
import { About } from './About'
import { BuildUp } from './BuildUp'
import { Footer } from './Footer'
import { Hero } from './Hero'
import { Layouts } from './Layouts'
import { Ways } from './Ways'

export function HomePage({ onRoom }: { onRoom: (room: string) => void }) {
  return (
    <>
      <PageTitle />
      <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
        <defs>
          {COLORS.map((color) => (
            <FabricTones key={color.id} id={`fab-${color.id}`} hex={color.hex} />
          ))}
        </defs>
      </svg>
      <main>
        <Hero onRoom={onRoom} />
        <BuildUp />
        <Layouts />
        <Ways />
        <About />
      </main>
      <Footer />
    </>
  )
}
