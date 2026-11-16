// real site: laravel scout on the server

const plain = (text: string) => text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
const split = (text: string) => plain(text).split(/[^a-z0-9]+/).filter(Boolean)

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
  'de', 'het', 'een', 'en', 'of', 'van', 'in', 'op', 'te', 'voor', 'met', 'naar', 'is', 'zijn', 'er', 'die', 'dat', 'dit',
  'ik', 'mijn', 'je', 'jij', 'u', 'uw', 'we', 'wat', 'hoe', 'kan', 'kun', 'wil', 'waar', 'wanneer', 'welke', 'wordt', 'heb',
  'the', 'a', 'an', 'and', 'or', 'to', 'for', 'with', 'are', 'i', 'my', 'you', 'your', 'what', 'how', 'can', 'do', 'does',
  'where', 'when', 'which', 'it',
])

// 3 starts with, 2 contains, 1 typo, 0 no
// typo only in titles
function fits(typed: string, word: string, typos: boolean) {
  if (word.startsWith(typed)) return 3
  if (typed.length >= 3 && word.includes(typed)) return 2
  if (!typos) return 0
  // at 7 contact found compact
  const max = typed.length >= 8 ? 2 : typed.length >= 4 ? 1 : 0
  if (!max) return 0
  // start or end only (grijs found verlanglijst)
  // same first letter or ivoor finds voor
  for (const len of [typed.length - 1, typed.length, typed.length + 1]) {
    for (const piece of [word.slice(0, len), word.slice(-len)]) {
      if (piece.length === len && piece[0] === typed[0] && edits(typed, piece) <= max) return 1
    }
  }
  return 0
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
      const best = Math.max(0, ...name.map((nameWord) => fits(word, nameWord, true) * 2), ...rest.map((otherWord) => fits(word, otherWord, false)))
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
