import { useState } from 'react'
import Lobby from './components/Lobby'
import GameRoom from './components/GameRoom'

export default function App() {
  const [playerName, setPlayerName] = useState(null)
  const [gameKey, setGameKey] = useState(0)

  if (!playerName) return <Lobby onStart={setPlayerName} />

  return (
    <GameRoom
      key={gameKey}
      playerName={playerName}
      onRestart={() => { setGameKey(k => k + 1); setPlayerName(null) }}
    />
  )
}
