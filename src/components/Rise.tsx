import { Fragment } from 'react'

// each word starts this much later than the one before
const WORD_STAGGER_MS = 90

export function Rise({ text, delay = 150, lineBreakClass }: { text: string; delay?: number; lineBreakClass?: string }) {
  const lines = text.split('\n').map((line) => line.split(' '))
  // the words keep counting over the lines, the first word of a line comes after all words above it
  const firstWordOfLine = lines.map((_, i) => lines.slice(0, i).reduce((count, words) => count + words.length, 0))
  return (
    <>
      <span className="sr-only">{text.replace(/\n/g, ' ')}</span>
      <span aria-hidden="true">
        {lines.map((words, i) => (
          <Fragment key={i}>
            {i > 0 && (
              <>
                <br className={lineBreakClass} />{' '}
              </>
            )}
            {words.map((word, j) => (
              <Fragment key={j}>
                {j > 0 && ' '}
                <span className="rise-mask">
                  <span
                    className="rise-word"
                    style={{ animationDelay: `${delay + (firstWordOfLine[i] + j) * WORD_STAGGER_MS}ms` }}
                  >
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
