import { useState, useEffect, useRef, useCallback } from 'react'
import DrawingCanvas from './DrawingCanvas'
import ChatPanel from './ChatPanel'
import Scoreboard from './Scoreboard'
import GameEnd from './GameEnd'
import {
  BOT_PLAYERS, ROUND_TIME, TOTAL_ROUNDS,
  getRandomWord, getWrongGuess, getWordHint,
} from '../data/words'

const INIT_SCORES = () => [
  { id: 'player', name: '',        score: 0 },
  { id: 'bot1',   name: 'Rivera',  score: 0 },
  { id: 'bot2',   name: 'Nolan',   score: 0 },
  { id: 'bot3',   name: 'Chen',    score: 0 },
]

function buildSchedule() {
  return [
    { botId: 'bot1', type: 'wrong',   delay: 4000  + Math.random() * 2000 },
    { botId: 'bot2', type: 'wrong',   delay: 7000  + Math.random() * 2000 },
    { botId: 'bot3', type: 'wrong',   delay: 11000 + Math.random() * 2000 },
    { botId: 'bot1', type: 'wrong',   delay: 18000 + Math.random() * 3000 },
    { botId: 'bot2', type: 'wrong',   delay: 23000 + Math.random() * 3000 },
    { botId: 'bot3', type: 'wrong',   delay: 27000 + Math.random() * 3000 },
    { botId: 'bot1', type: 'correct', delay: 30000 + Math.random() * 12000 },
    { botId: 'bot2', type: 'correct', delay: 41000 + Math.random() * 10000 },
    { botId: 'bot3', type: 'correct', delay: 52000 + Math.random() * 7000  },
  ]
}

export default function GameRoom({ playerName, onRestart }) {
  const [round,    setRound]    = useState(1)
  const [phase,    setPhase]    = useState('drawing')
  const [word,     setWord]     = useState('')
  const [timeLeft, setTimeLeft] = useState(ROUND_TIME)
  const [messages, setMessages] = useState([])
  const [scores,   setScores]   = useState(() =>
    INIT_SCORES().map(s => s.id === 'player' ? { ...s, name: playerName } : s)
  )
  const [usedWords,  setUsedWords]  = useState([])
  const [revealWord, setRevealWord] = useState('')
  const [canvasKey,  setCanvasKey]  = useState(0)

  const phaseRef   = useRef('drawing')
  const wordRef    = useRef('')
  const timerRef   = useRef(null)
  const botTOs     = useRef([])
  const correctSet = useRef(new Set())

  const addMsg = useCallback(msg => {
    setMessages(prev => [...prev, { id: Date.now() + Math.random(), ...msg }])
  }, [])

  const endRound = useCallback((w) => {
    if (phaseRef.current !== 'drawing') return
    phaseRef.current = 'roundEnd'
    setPhase('roundEnd')
    clearInterval(timerRef.current)
    botTOs.current.forEach(t => clearTimeout(t))
    botTOs.current = []

    if (correctSet.current.size > 0) {
      setScores(prev => prev.map(s =>
        s.id === 'player' ? { ...s, score: s.score + 50 } : s
      ))
    }
    setRevealWord(w)
    addMsg({ type: 'system', text: `Round ended — word was "${w}"` })
  }, [addMsg])

  const startRound = useCallback((n, prevUsed) => {
    const w = getRandomWord(prevUsed)
    wordRef.current   = w
    phaseRef.current  = 'drawing'
    correctSet.current = new Set()

    setWord(w)
    setTimeLeft(ROUND_TIME)
    setPhase('drawing')
    setRevealWord('')
    setCanvasKey(k => k + 1)
    setMessages([{ id: 'sys-0', type: 'system', text: `Round ${n} of ${TOTAL_ROUNDS} — start drawing` }])

    // Bot schedule
    const done = new Set()
    buildSchedule().forEach(({ botId, type, delay }) => {
      const t = setTimeout(() => {
        if (phaseRef.current !== 'drawing') return
        const bot = BOT_PLAYERS.find(b => b.id === botId)
        if (!bot) return

        if (type === 'wrong') {
          addMsg({ type: 'guess', sender: bot.name, text: getWrongGuess(wordRef.current), botId })
        } else if (!done.has(botId)) {
          done.add(botId)
          const pts = Math.max(10, Math.round(90 - delay / 1000))
          addMsg({ type: 'correct', sender: bot.name, text: wordRef.current, botId })
          correctSet.current.add(botId)
          setScores(prev => prev.map(s =>
            s.id === botId ? { ...s, score: s.score + pts } : s
          ))
        }
      }, delay)
      botTOs.current.push(t)
    })
  }, [addMsg])

  // Init
  useEffect(() => {
    startRound(1, [])
    return () => {
      clearInterval(timerRef.current)
      botTOs.current.forEach(t => clearTimeout(t))
    }
  }, []) // eslint-disable-line

  // Timer
  useEffect(() => {
    if (phase !== 'drawing') return
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) { clearInterval(timerRef.current); endRound(wordRef.current); return 0 }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(timerRef.current)
  }, [phase, endRound])

  // Auto-advance after round end
  useEffect(() => {
    if (phase !== 'roundEnd') return
    const t = setTimeout(() => {
      const next = round + 1
      if (next > TOTAL_ROUNDS) {
        setPhase('gameEnd')
        phaseRef.current = 'gameEnd'
      } else {
        setRound(next)
        setUsedWords(prev => {
          const updated = [...prev, wordRef.current]
          startRound(next, updated)
          return updated
        })
      }
    }, 3500)
    return () => clearTimeout(t)
  }, [phase, round, startRound])

  const elapsed = ROUND_TIME - timeLeft
  const hint    = getWordHint(word, elapsed)
  const urgent  = timeLeft <= 15

  if (phase === 'gameEnd') {
    return <GameEnd scores={scores} playerName={playerName} onRestart={onRestart} />
  }

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: '#0A0A0A' }}>

      {/* ── HEADER ─────────────────────────────── */}
      <header style={{
        display:       'flex',
        alignItems:    'center',
        justifyContent:'space-between',
        padding:       '0 20px',
        height:        52,
        flexShrink:    0,
        background:    '#0A0A0A',
        borderBottom:  '1px solid #1A1A1A',
      }}>
        {/* Left — brand + round */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 13, color: '#F5C518', fontWeight: 500 }}>
            Skribbl
          </span>
          <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: '#444' }}>
            Round {round}/{TOTAL_ROUNDS}
          </span>
        </div>

        {/* Centre — word hint */}
        <div style={{ textAlign: 'center' }}>
          <div className="word-hint" style={{ fontSize: 18, color: '#FFFFFF', letterSpacing: '0.25em' }}>
            {hint || Array(word.length || 4).fill('_').join(' ')}
          </div>
          <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, color: '#444', marginTop: 2 }}>
            {word.length} letters
          </div>
        </div>

        {/* Right — timer */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            className={urgent ? 'pulse-red' : ''}
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize:   22,
              fontWeight: 600,
              color:      urgent ? '#EF4444' : timeLeft <= 30 ? '#F5C518' : '#FFFFFF',
              minWidth:   36,
              textAlign:  'right',
            }}
          >
            {String(timeLeft).padStart(2, '0')}
          </div>
          <div style={{ width: 48, height: 3, background: '#1A1A1A', borderRadius: 1 }}>
            <div style={{
              height:     3,
              width:      `${(timeLeft / ROUND_TIME) * 100}%`,
              background: urgent ? '#EF4444' : '#F5C518',
              borderRadius: 1,
              transition: 'width 1s linear',
            }} />
          </div>
        </div>
      </header>

      {/* ── ROUND BANNER ───────────────────────── */}
      {phase === 'roundEnd' && (
        <div className="banner-in" style={{
          background:  '#111111',
          borderBottom:'1px solid #1A1A1A',
          padding:     '8px 20px',
          display:     'flex',
          alignItems:  'center',
          gap:         16,
          flexShrink:  0,
        }}>
          <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: '#444' }}>
            Round over
          </span>
          <div style={{ height: 12, width: 1, background: '#252525' }} />
          <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: '#FFFFFF' }}>
            The word was{' '}
            <span style={{ color: '#F5C518' }}>{revealWord.toUpperCase()}</span>
          </span>
          <div style={{ marginLeft: 'auto', fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, color: '#444' }}>
            {round < TOTAL_ROUNDS ? 'Next round in 3s...' : 'Showing results...'}
          </div>
        </div>
      )}

      {/* ── BODY ───────────────────────────────── */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden', minHeight: 0 }}>

        {/* Canvas area */}
        <div style={{ flex: 1, padding: 12, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <DrawingCanvas
            key={canvasKey}
            canvasKey={canvasKey}
            disabled={phase !== 'drawing'}
          />
        </div>

        {/* Sidebar */}
        <div style={{
          width:      280,
          flexShrink: 0,
          display:    'flex',
          flexDirection: 'column',
          borderLeft: '1px solid #1A1A1A',
          overflow:   'hidden',
        }}>
          {/* Word to draw */}
          <div style={{
            padding:      '12px 16px',
            borderBottom: '1px solid #1A1A1A',
            flexShrink:   0,
          }}>
            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, color: '#444', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6 }}>
              Your word
            </div>
            <div style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize:   16,
              color:      '#F5C518',
              fontWeight: 500,
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
            }}>
              {word}
            </div>
          </div>

          {/* Scoreboard */}
          <div style={{ borderBottom: '1px solid #1A1A1A', flexShrink: 0 }}>
            <Scoreboard scores={scores} />
          </div>

          {/* Chat */}
          <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
            <ChatPanel
              messages={messages}
              isDrawer={true}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
