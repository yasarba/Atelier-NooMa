import { Fragment } from 'react'

// each word starts this much later than the one before
const WORD_STAGGER_MS = 90

export function Rise({ text, delay = 150, lineBreakClass }: { text: string; delay?: number; lineBreakClass?: string }) {
  let wordCount = 0
  return (
    <>
      <span className="sr-only">{text.replace(/\n/g, ' ')}</span>
      <span aria-hidden="true">
        {text.split('\n').map((line, i) => (
          <Fragment key={i}>
            {i > 0 && (
              <>
                <br className={lineBreakClass} />{' '}
              </>
            )}
            {line.split(' ').map((word, j) => (
              <Fragment key={j}>
                {j > 0 && ' '}
                <span className="rise-mask">
                  <span className="rise-word" style={{ animationDelay: `${delay + wordCount++ * WORD_STAGGER_MS}ms` }}>
                    {word}
                  </span>
                </span>
              </Fragment>
            ))}
          </Fragment>
        ))}
      </span>
    </>
  )
}
