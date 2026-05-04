import { useState } from 'react'

export default function Lobby({ onStart }) {
  const [name, setName]   = useState('')
  const [error, setError] = useState('')

  const handleStart = () => {
    const trimmed = name.trim()
    if (!trimmed) { setError('Username is required.'); return }
    if (trimmed.length < 2) { setError('Minimum 2 characters.'); return }
    onStart(trimmed)
  }

  return (
    <div className="h-full flex items-center justify-center" style={{ background: '#0A0A0A' }}>
      {/* Left branding strip */}
      <div className="hidden lg:flex flex-col justify-between h-full w-72 flex-shrink-0 py-12 px-10"
           style={{ borderRight: '1px solid #1A1A1A' }}>
        <div>
          <div className="text-accent font-mono text-xs font-medium tracking-widest mb-8 uppercase">
            Skribbl
          </div>
          <div className="space-y-6">
            <Stat label="Players per room" value="4" />
            <Stat label="Rounds"           value={String(5)} />
            <Stat label="Seconds per round" value="70" />
            <Stat label="Word pool"         value="60+" />
          </div>
        </div>
        <p className="text-faint text-xs font-mono leading-relaxed">
          One player draws.<br />
          Others guess.<br />
          Points go to speed.
        </p>
      </div>

      {/* Centre form */}
      <div className="flex flex-col justify-center px-8 flex-1 max-w-sm">
        <div className="mb-10">
          <h1 className="text-ink text-3xl font-semibold tracking-tight mb-1">
            Draw &amp; Guess
          </h1>
          <p className="text-muted text-sm">
            Enter a username to join the room.
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-muted mb-2 uppercase tracking-widest">
              Username
            </label>
            <input
              type="text"
              value={name}
              maxLength={20}
              autoFocus
              placeholder="e.g. Rivera"
              onChange={e => { setName(e.target.value); setError('') }}
              onKeyDown={e => e.key === 'Enter' && handleStart()}
              className="w-full bg-surface text-ink text-sm px-4 py-3 outline-none transition-all"
              style={{
                border: error ? '1px solid #EF4444' : '1px solid #252525',
                borderRadius: 2,
              }}
              onFocus={e  => !error && (e.target.style.borderColor = '#F5C518')}
              onBlur={e   => !error && (e.target.style.borderColor = '#252525')}
            />
            {error && (
              <p className="text-danger text-xs mt-2 font-mono">{error}</p>
            )}
          </div>

          <button
            onClick={handleStart}
            className="w-full py-3 text-sm font-semibold tracking-wide transition-all"
            style={{
              background:   '#F5C518',
              color:        '#0A0A0A',
              borderRadius: 2,
              border:       '1px solid #F5C518',
            }}
            onMouseEnter={e => e.currentTarget.style.background = '#C49A14'}
            onMouseLeave={e => e.currentTarget.style.background = '#F5C518'}
          >
            Join Room
          </button>
        </div>

        <div className="mt-8 pt-8" style={{ borderTop: '1px solid #1A1A1A' }}>
          <p className="text-faint text-xs font-mono">
            Bots fill empty seats. You draw every round.
          </p>
        </div>
      </div>

      {/* Right — decorative word list */}
      <div className="hidden xl:flex flex-col justify-center h-full w-64 flex-shrink-0 py-12 px-10"
           style={{ borderLeft: '1px solid #1A1A1A' }}>
        <p className="text-xs font-mono text-faint uppercase tracking-widest mb-5">Word samples</p>
        <div className="space-y-2">
          {['telescope','volcano','lighthouse','butterfly','compass','hourglass','castle','anchor','lantern'].map(w => (
            <div key={w}
                 className="text-xs font-mono"
                 style={{ color: '#333' }}>
              {w}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function Stat({ label, value }) {
  return (
    <div>
      <div className="text-accent font-mono text-xl font-medium">{value}</div>
      <div className="text-faint text-xs mt-0.5">{label}</div>
    </div>
  )
}
