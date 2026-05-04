import { useRef, useEffect, useState, useCallback } from 'react'

const PALETTE = [
  '#000000','#FFFFFF','#F5C518','#EF4444','#3B82F6',
  '#22C55E','#A855F7','#F97316','#EC4899','#06B6D4',
  '#84CC16','#6B7280','#1A1A1A','#374151','#D97706',
  '#7C3AED','#0891B2','#DC2626',
]
const SIZES = [2, 4, 8, 14, 22]

export default function DrawingCanvas({ disabled, canvasKey }) {
  const canvasRef = useRef(null)
  const ctxRef    = useRef(null)
  const [drawing,  setDrawing]  = useState(false)
  const [color,    setColor]    = useState('#000000')
  const [size,     setSize]     = useState(4)
  const [eraser,   setEraser]   = useState(false)
  const lastRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const wrap   = canvas.parentElement
    canvas.width  = wrap.clientWidth
    canvas.height = wrap.clientHeight
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#FFFFFF'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.lineCap  = 'round'
    ctx.lineJoin = 'round'
    ctxRef.current = ctx
  }, [canvasKey])

  const getPos = useCallback((e, canvas) => {
    const r  = canvas.getBoundingClientRect()
    const cx = e.touches ? e.touches[0].clientX : e.clientX
    const cy = e.touches ? e.touches[0].clientY : e.clientY
    return {
      x: (cx - r.left) * (canvas.width  / r.width),
      y: (cy - r.top)  * (canvas.height / r.height),
    }
  }, [])

  const dot = useCallback((pos) => {
    const ctx = ctxRef.current
    ctx.beginPath()
    ctx.arc(pos.x, pos.y, (eraser ? size * 2 : size) / 2, 0, Math.PI * 2)
    ctx.fillStyle = eraser ? '#FFFFFF' : color
    ctx.fill()
  }, [color, size, eraser])

  const onDown = useCallback((e) => {
    if (disabled) return
    e.preventDefault()
    const pos = getPos(e, canvasRef.current)
    setDrawing(true)
    lastRef.current = pos
    dot(pos)
  }, [disabled, dot, getPos])

  const onMove = useCallback((e) => {
    if (!drawing || disabled) return
    e.preventDefault()
    const ctx = ctxRef.current
    const pos = getPos(e, canvasRef.current)
    ctx.beginPath()
    ctx.moveTo(lastRef.current.x, lastRef.current.y)
    ctx.lineTo(pos.x, pos.y)
    ctx.strokeStyle = eraser ? '#FFFFFF' : color
    ctx.lineWidth   = eraser ? size * 2 : size
    ctx.lineCap = 'round'
    ctx.stroke()
    lastRef.current = pos
  }, [drawing, disabled, color, size, eraser, getPos])

  const onUp = useCallback(() => { setDrawing(false); lastRef.current = null }, [])

  const clearCanvas = () => {
    const c = canvasRef.current
    ctxRef.current.fillStyle = '#FFFFFF'
    ctxRef.current.fillRect(0, 0, c.width, c.height)
  }

  return (
    <div className="flex flex-col h-full gap-2">
      {/* Toolbar */}
      <div className="flex items-center gap-3 px-3 py-2 flex-shrink-0"
           style={{ background: '#111111', border: '1px solid #252525', borderRadius: 2 }}>

        {/* Palette */}
        <div className="flex flex-wrap gap-1" style={{ maxWidth: 200 }}>
          {PALETTE.map(c => (
            <button
              key={c}
              onClick={() => { setColor(c); setEraser(false) }}
              style={{
                width: 18, height: 18,
                background:   c,
                borderRadius: 1,
                border: !eraser && color === c ? '2px solid #F5C518' : '1px solid #333',
                transform: !eraser && color === c ? 'scale(1.15)' : undefined,
                transition: 'transform 0.1s',
              }}
            />
          ))}
        </div>

        <div style={{ width: 1, height: 28, background: '#252525', flexShrink: 0 }} />

        {/* Sizes */}
        <div className="flex items-center gap-2">
          {SIZES.map(s => (
            <button
              key={s}
              onClick={() => { setSize(s); setEraser(false) }}
              className="flex items-center justify-center"
              style={{
                width: 26, height: 26,
                border: !eraser && size === s ? '1px solid #F5C518' : '1px solid #252525',
                background: '#0A0A0A',
                borderRadius: 2,
              }}
            >
              <div style={{
                width:        Math.min(s, 18),
                height:       Math.min(s, 18),
                borderRadius: '50%',
                background:   eraser ? '#444' : color,
              }} />
            </button>
          ))}
        </div>

        <div style={{ width: 1, height: 28, background: '#252525', flexShrink: 0 }} />

        {/* Tools */}
        <ToolBtn
          active={eraser}
          onClick={() => setEraser(!eraser)}
          label="Eraser"
        />
        <ToolBtn
          onClick={clearCanvas}
          label="Clear"
          danger
        />

        {/* Active indicator */}
        <div className="ml-auto flex items-center gap-2">
          <div style={{
            width: 12, height: 12,
            background:   eraser ? '#444' : color,
            borderRadius: '50%',
            border: '1px solid #333',
          }} />
          <span className="text-faint font-mono text-xs">{eraser ? 'eraser' : `${size}px`}</span>
        </div>
      </div>

      {/* Canvas */}
      <div className="flex-1 relative overflow-hidden"
           style={{ border: '1px solid #252525', borderRadius: 2 }}>
        <canvas
          ref={canvasRef}
          className={`w-full h-full block ${disabled ? '' : eraser ? 'cursor-erase' : 'cursor-draw'}`}
          onMouseDown={onDown}
          onMouseMove={onMove}
          onMouseUp={onUp}
          onMouseLeave={onUp}
          onTouchStart={onDown}
          onTouchMove={onMove}
          onTouchEnd={onUp}
          style={{ touchAction: 'none', display: 'block' }}
        />
        {disabled && (
          <div className="absolute inset-0 flex items-center justify-center"
               style={{ background: 'rgba(10,10,10,0.6)' }}>
            <span className="font-mono text-xs text-muted uppercase tracking-widest">Round paused</span>
          </div>
        )}
      </div>
    </div>
  )
}

function ToolBtn({ label, active, onClick, danger }) {
  return (
    <button
      onClick={onClick}
      className="px-3 py-1 text-xs font-medium font-mono transition-all"
      style={{
        border:     `1px solid ${active ? '#F5C518' : danger ? '#333' : '#252525'}`,
        background: active ? 'rgba(245,197,24,0.1)' : danger ? 'rgba(239,68,68,0.08)' : 'transparent',
        color:      active ? '#F5C518' : danger ? '#EF4444' : '#888',
        borderRadius: 2,
      }}
      onMouseEnter={e => !active && (e.currentTarget.style.color = '#FFFFFF')}
      onMouseLeave={e => !active && (e.currentTarget.style.color = active ? '#F5C518' : danger ? '#EF4444' : '#888')}
    >
      {label}
    </button>
  )
}
