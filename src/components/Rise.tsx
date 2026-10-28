import { Fragment } from 'react'

// each word slides up out of its own line once a parent has data-klaar or data-shown, see .rise-word.
// brClass goes on the <br> for a \n (the hero only breaks on phones)
export function Rise({ text, delay = 150, brClass }: { text: string; delay?: number; brClass?: string }) {
  let n = 0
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
                  <span className="rise-word" style={{ animationDelay: `${delay + n++ * 90}ms` }}>{word}</span>
                </span>
              </Fragment>
            ))}
          </Fragment>
        ))}
      </span>
    </>
  )
}
