export const WORD_LIST = [
  'apple','banana','cat','dog','house','car','tree','pizza',
  'sun','moon','fish','bird','flower','book','phone','chair',
  'cake','guitar','ball','key','clock','plane','boat','train',
  'bicycle','mountain','beach','cloud','fire','heart','crown',
  'castle','robot','rocket','dragon','candle','trophy','diamond',
  'rainbow','penguin','elephant','butterfly','lighthouse','volcano',
  'sandwich','hamburger','popcorn','strawberry','compass','telescope',
  'bridge','umbrella','camera','laptop','shoe','hat','glasses',
  'scissors','hammer','ladder','cactus','anchor','lantern','hourglass',
]

export const BOT_PLAYERS = [
  { id: 'bot1', name: 'Rivera' },
  { id: 'bot2', name: 'Nolan'  },
  { id: 'bot3', name: 'Chen'   },
]

export const ROUND_TIME  = 70
export const TOTAL_ROUNDS = 5

export function getRandomWord(exclude = []) {
  const pool = WORD_LIST.filter(w => !exclude.includes(w))
  return pool[Math.floor(Math.random() * pool.length)]
}

export function getWrongGuess(exclude) {
  const pool = WORD_LIST.filter(w => w !== exclude)
  return pool[Math.floor(Math.random() * pool.length)]
}

export function getWordHint(word, elapsed) {
  if (!word) return ''
  const reveal = Math.floor(elapsed / 16)
  let shown = 0
  return word
    .split('')
    .map(c => {
      if (c === ' ') return ' '
      if (shown < reveal) { shown++; return c }
      return '_'
    })
    .join(' ')
}
