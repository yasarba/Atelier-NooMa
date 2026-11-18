// real site: laravel scout on the server

const plain = (text: string) => text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
const split = (text: string) =>
  plain(text)
    .split(/[^a-z0-9]+/)
    .filter(Boolean)

function edits(typed: string, word: string) {
  let prev = Array.from({ length: word.length + 1 }, (_, i) => i)
  for (let i = 1; i <= typed.length; i++) {
    const row = [i]
    for (let j = 1; j <= word.length; j++) {
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (typed[i - 1] === word[j - 1] ? 0 : 1))
    }
    prev = row
  }
  return prev[word.length]
}

// skipped in questions
const SMALL = new Set([
  'de',
  'het',
  'een',
  'en',
  'of',
  'van',
  'in',
  'op',
  'te',
  'voor',
  'met',
  'naar',
  'is',
  'zijn',
  'er',
  'die',
  'dat',
  'dit',
  'ik',
  'mijn',
  'je',
  'jij',
  'u',
  'uw',
  'we',
  'wat',
  'hoe',
  'kan',
  'kun',
  'wil',
  'waar',
  'wanneer',
  'welke',
  'wordt',
  'heb',
  'the',
  'a',
  'an',
  'and',
  'or',
  'to',
  'for',
  'with',
  'are',
  'i',
  'my',
  'you',
  'your',
  'what',
  'how',
  'can',
  'do',
  'does',
  'where',
  'when',
  'which',
  'it',
])

// how well a typed word fits a word of an entry
const FIT = { start: 3, inside: 2, typo: 1, none: 0 }
// shorter typed words only count when a word starts with them
const MIN_INSIDE_LENGTH = 3
// a name counts double
const NAME_WEIGHT = 2

// at 7 letters for two, contact found compact
const TYPOS_FROM_LENGTH = { one: 4, two: 8 }

function allowedTypos(length: number) {
  if (length >= TYPOS_FROM_LENGTH.two) return 2
  if (length >= TYPOS_FROM_LENGTH.one) return 1
  return 0
}

// typo only in titles
function fits(typed: string, word: string, typos: boolean) {
  if (word.startsWith(typed)) return FIT.start
  if (typed.length >= MIN_INSIDE_LENGTH && word.includes(typed)) return FIT.inside
  if (!typos) return FIT.none
  const max = allowedTypos(typed.length)
  if (!max) return FIT.none
  // start or end only (grijs found verlanglijst)
  // same first letter or ivoor finds voor
  for (const len of [typed.length - 1, typed.length, typed.length + 1]) {
    for (const piece of [word.slice(0, len), word.slice(-len)]) {
      if (piece.length === len && piece[0] === typed[0] && edits(typed, piece) <= max) return FIT.typo
    }
  }
  return FIT.none
}

// name counts double and can have a typo
interface Findable {
  name: string
  words: string
}

export function find<T extends Findable>(list: T[], query: string): T[] {
  const all = split(query)
  const kept = all.filter((word) => !SMALL.has(word))
  const typed = kept.length ? kept : all
  if (!typed.length) return []
  const scored = list.map((entry) => {
    const name = split(entry.name)
    const rest = split(entry.words)
    let found = 0
    let score = 0
    for (const word of typed) {
      const best = Math.max(
        0,
        ...name.map((nameWord) => fits(word, nameWord, true) * NAME_WEIGHT),
        ...rest.map((otherWord) => fits(word, otherWord, false)),
      )
      if (best) found++
      score += best
    }
    return { entry, found, score }
  })
  // most words wins (whole questions)
  const most = Math.max(0, ...scored.map((hit) => hit.found))
  return scored
    .filter((hit) => most > 0 && hit.found === most)
    .sort((first, second) => second.score - first.score)
    .map((hit) => hit.entry)
}
