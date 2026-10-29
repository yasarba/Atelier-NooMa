import { useState } from 'react'
import type { Page } from '../lib/route'
import { fade } from './ItemPic'

type Pic = { src: string; part?: boolean }

const START: Pic = { src: './renders/opstellingen/compact.webp' }

// what the arch shows for each big link in the menu, any other page gets the start one
const PICS: Partial<Record<Page, Pic>> = {
  kiezen: { src: './renders/modern/video/smal.webp' },
  kopen: { src: './renders/opstellingen/familie.webp' },
  huren: { src: './renders/opstellingen/lounge.webp' },
  onderdelen: { src: './renders/onderdelen/voetenbank/basis/mosgroen.webp', part: true },
  verhaal: { src: './renders/modern/bg.webp' },
}

const ALL = [START, ...Object.values(PICS)]

type Layer = { pic: Pic; id: number; fresh?: boolean }

// the photo in the menu arch, changes with the big link u hover or tab to.
// every change is a new photo on top (.arch-in), the ones under it go once its fully in.
// so going back and forth fast still fades every time, and the dark arch never shows through
export function MenuArch({ page, open, onFail }: { page: Page; open: boolean; onFail: () => void }) {
  const pic = PICS[page] ?? START
  const [stack, setStack] = useState<Layer[]>([{ pic, id: 0 }])
  const top = stack[stack.length - 1]

  // closed (or a page change behind it) just swaps
  if (!open && (top.pic !== pic || stack.length > 1)) setStack([{ pic, id: top.id + 1 }])
  else if (open && top.pic !== pic) setStack([...stack, { pic, id: top.id + 1, fresh: true }])

  const covered = (id: number) => setStack((s) => {
    const i = s.findIndex((l) => l.id === id)
    return i > 0 ? s.slice(i) : s
  })

  return (
    <>
      {/* the rest loads as soon as the arch is on screen, so the first hover has it. never on a phone */}
      {ALL.map((p) => (
        <img key={p.src} src={p.src} alt="" loading="lazy" onError={p === START ? onFail : undefined} className="invisible absolute" />
      ))}
      {stack.map(({ pic: p, id, fresh }) => (
        <div key={id} onAnimationEnd={(e) => e.animationName === 'arch-fade' && covered(id)}
          className={`absolute inset-0 ${p.part ? 'bg-surface' : ''} ${fresh ? 'arch-in' : ''}`}>
          <img src={p.src} alt="" style={p.part ? fade : undefined} className={`h-full w-full ${p.part ? 'object-contain' : 'object-cover'}`} />
        </div>
      ))}
    </>
  )
}
