export default function Scoreboard({ scores }) {
  const sorted = [...scores].sort((a, b) => b.score - a.score)
  const max = sorted[0]?.score || 1

  return (
    <div className="px-4 py-3">
      <p className="font-mono text-xs text-faint uppercase tracking-widest mb-3">Standings</p>
      <div className="space-y-2">
        {sorted.map((p, i) => (
          <div key={p.id}>
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-faint w-4">{i + 1}</span>
                <span className="font-mono text-xs text-ink">{p.name}</span>
                {p.id === 'player' && (
                  <span className="font-mono text-xs text-accent">you</span>
                )}
              </div>
              <span className="font-mono text-xs font-medium"
                    style={{ color: i === 0 ? '#F5C518' : '#888' }}>
                {p.score}
              </span>
            </div>
            {/* Bar */}
            <div style={{ height: 2, background: '#1A1A1A', borderRadius: 1 }}>
              <div style={{
                height: 2,
                width:  `${max > 0 ? (p.score / max) * 100 : 0}%`,
                background:   i === 0 ? '#F5C518' : p.id === 'player' ? '#555' : '#333',
                borderRadius: 1,
                transition:   'width 0.6s ease',
              }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
