import { Fragment } from 'react'

// brClass goes on the <br>
export function Rise({ text, delay = 150, brClass }: { text: string; delay?: number; brClass?: string }) {
  let wordCount = 0
  return (
    <>
      <span className="sr-only">{text.replace(/\n/g, ' ')}</span>
      <span aria-hidden="true">
        {text.split('\n').map((line, i) => (
          <Fragment key={i}>
            {i > 0 && <><br className={brClass} /> </>}
            {line.split(' ').map((word, j) => (
              <Fragment key={j}>
                {j > 0 && ' '}
                <span className="rise-mask">
                  <span className="rise-word" style={{ animationDelay: `${delay + wordCount++ * 90}ms` }}>{word}</span>
                </span>
              </Fragment>
            ))}
          </Fragment>
        ))}
      </span>
    </>
  )
}
