export default function GameEnd({ scores, playerName, onRestart }) {
  const sorted   = [...scores].sort((a, b) => b.score - a.score)
  const winner   = sorted[0]
  const isWinner = winner.id === 'player'
  const rank     = sorted.findIndex(s => s.id === 'player') + 1

  return (
    <div className="h-full flex items-center justify-center" style={{ background: '#0A0A0A' }}>
      <div className="w-full max-w-md fade-up">
        {/* Header */}
        <div className="mb-8">
          <div className="font-mono text-xs text-accent uppercase tracking-widest mb-3">
            Game complete
          </div>
          <h1 className="text-3xl font-semibold text-ink tracking-tight">
            {isWinner ? 'You finished first.' : `You placed ${['', '1st', '2nd', '3rd', '4th'][rank]}.`}
          </h1>
          <p className="text-muted text-sm mt-2">
            {isWinner
              ? `Well drawn, ${playerName}. All rounds completed.`
              : `Good game, ${playerName}. Final scores below.`}
          </p>
        </div>

        {/* Scores */}
        <div className="space-y-1 mb-8">
          {sorted.map((p, i) => (
            <div
              key={p.id}
              className="flex items-center gap-4 px-4 py-3"
              style={{
                background: p.id === 'player' ? 'rgba(245,197,24,0.05)' : '#111111',
                border: `1px solid ${i === 0 ? '#F5C518' : p.id === 'player' ? '#333' : '#1A1A1A'}`,
                borderRadius: 2,
              }}
            >
              <span className="font-mono text-sm text-faint w-6">{i + 1}</span>
              <span className="font-mono text-sm text-ink flex-1">{p.name}</span>
              {p.id === 'player' && (
                <span className="font-mono text-xs text-accent px-2 py-0.5"
                      style={{ border: '1px solid rgba(245,197,24,0.3)', borderRadius: 1 }}>
                  you
                </span>
              )}
              <span className="font-mono font-medium"
                    style={{ color: i === 0 ? '#F5C518' : '#888', fontSize: 14 }}>
                {p.score} pts
              </span>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={onRestart}
            className="flex-1 py-3 text-sm font-medium transition-all"
            style={{ background: '#F5C518', color: '#0A0A0A', borderRadius: 2 }}
            onMouseEnter={e => e.currentTarget.style.background = '#C49A14'}
            onMouseLeave={e => e.currentTarget.style.background = '#F5C518'}
          >
            Play again
          </button>
          <button
            onClick={onRestart}
            className="px-6 py-3 text-sm font-medium text-muted transition-all"
            style={{ border: '1px solid #252525', borderRadius: 2 }}
            onMouseEnter={e => e.currentTarget.style.borderColor = '#444'}
            onMouseLeave={e => e.currentTarget.style.borderColor = '#252525'}
          >
            Leave
          </button>
        </div>
      </div>
    </div>
  )
}
