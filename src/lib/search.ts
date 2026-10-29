// the real build does this on the server with laravel scout (database driver, no meilisearch on transip)

const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
const split = (s: string) => plain(s).split(/[^a-z0-9]+/).filter(Boolean)

function edits(a: string, b: string) {
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const row = [i]
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    }
    prev = row
  }
  return prev[b.length]
}

// 3 the word starts with it, 2 its in the word, 1 a typo off, 0 no.
// typos only in titles, in the long texts they found all kinds of random stuff
function fits(typed: string, word: string, typos: boolean) {
  if (word.startsWith(typed)) return 3
  if (typed.length >= 3 && word.includes(typed)) return 2
  if (!typos) return 0
  const max = typed.length >= 7 ? 2 : typed.length >= 4 ? 1 : 0
  if (!max) return 0
  // every piece of the word (kusen finds sierkussen), but only from the same first letter, else ivoor finds voor
  for (let i = 0; i < word.length; i++) {
    if (word[i] !== typed[0]) continue
    for (const len of [typed.length - 1, typed.length, typed.length + 1]) {
      if (i + len <= word.length && edits(typed, word.slice(i, i + len)) <= max) return 1
    }
  }
  return 0
}

export interface Findable {
  title: string
  words: string
}

export function find<T extends Findable>(list: T[], query: string): T[] {
  const typed = split(query)
  if (!typed.length) return []
  return list
    .map((entry) => {
      const title = split(entry.title)
      const rest = split(entry.words)
      let score = 0
      for (const word of typed) {
        const best = Math.max(0, ...title.map((w) => fits(word, w, true) * 2), ...rest.map((w) => fits(word, w, false)))
        if (!best) return { entry, score: 0 }
        score += best
      }
      return { entry, score }
    })
    .filter((hit) => hit.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((hit) => hit.entry)
}
