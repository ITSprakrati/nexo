import { useRef, useEffect, useState } from 'react'

const BOT_INITIALS = { bot1: 'RI', bot2: 'NO', bot3: 'CH' }

export default function ChatPanel({ messages, isDrawer }) {
  const [input, setInput] = useState('')
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 flex-shrink-0"
           style={{ borderBottom: '1px solid #1A1A1A' }}>
        <span className="text-xs font-mono text-muted uppercase tracking-widest">Live feed</span>
        <span className="text-xs font-mono text-faint">{messages.filter(m => m.type !== 'system').length} guesses</span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-2 min-h-0">
        {messages.map(m => <Message key={m.id} m={m} />)}
        <div ref={bottomRef} />
      </div>

      {/* Input area */}
      <div className="flex-shrink-0 px-3 py-2" style={{ borderTop: '1px solid #1A1A1A' }}>
        {isDrawer ? (
          <div className="text-faint text-xs font-mono text-center py-1">
            Bots are reading your drawing.
          </div>
        ) : (
          <div className="flex gap-2">
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Type a guess..."
              maxLength={40}
              className="flex-1 bg-transparent text-xs font-mono text-ink px-3 py-2 outline-none"
              style={{ border: '1px solid #252525', borderRadius: 2 }}
              onFocus={e  => e.target.style.borderColor = '#F5C518'}
              onBlur={e   => e.target.style.borderColor = '#252525'}
            />
            <button
              className="px-3 py-2 text-xs font-mono font-medium"
              style={{ background: '#F5C518', color: '#0A0A0A', borderRadius: 2 }}
            >
              Send
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

function Message({ m }) {
  if (m.type === 'system') {
    return (
      <div className="msg-in flex items-center gap-2">
        <div className="flex-1 h-px" style={{ background: '#1A1A1A' }} />
        <span className="text-faint font-mono text-xs whitespace-nowrap">{m.text}</span>
        <div className="flex-1 h-px" style={{ background: '#1A1A1A' }} />
      </div>
    )
  }

  if (m.type === 'correct') {
    return (
      <div className="msg-in correct-row px-3 py-2"
           style={{ border: '1px solid rgba(34,197,94,0.2)', borderRadius: 2 }}>
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs font-medium text-success">{m.sender}</span>
          <span className="font-mono text-xs text-success uppercase tracking-widest">correct</span>
        </div>
        <div className="font-mono text-xs text-muted mt-0.5 uppercase tracking-wider">{m.text}</div>
      </div>
    )
  }

  const initials = BOT_INITIALS[m.botId] || m.sender?.slice(0, 2).toUpperCase()

  return (
    <div className="msg-in flex items-start gap-2">
      <div className="font-mono text-xs flex-shrink-0 mt-0.5"
           style={{
             width: 24, height: 24,
             background: '#1A1A1A',
             border: '1px solid #252525',
             borderRadius: 1,
             display: 'flex', alignItems: 'center', justifyContent: 'center',
             color: '#888',
             fontSize: 9,
             letterSpacing: '0.05em',
           }}>
        {initials}
      </div>
      <div className="flex-1 min-w-0">
        <span className="font-mono text-xs text-faint">{m.sender}</span>
        <div className="font-mono text-xs text-muted mt-0.5 truncate">{m.text}</div>
      </div>
    </div>
  )
}
