import { createContext, useContext, useState, useCallback } from 'react'

const ToastContext = createContext(null)

let _id = 0

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const add = useCallback((type, message, duration = 4000) => {
    const id = ++_id
    setToasts(t => [...t, { id, type, message }])
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), duration)
    return id
  }, [])

  const dismiss = useCallback(id => setToasts(t => t.filter(x => x.id !== id)), [])

  const toast = {
    success: (msg, d) => add('success', msg, d),
    error:   (msg, d) => add('error',   msg, d),
    info:    (msg, d) => add('info',    msg, d),
    warn:    (msg, d) => add('warn',    msg, d),
  }

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <ToastRenderer toasts={toasts} dismiss={dismiss} />
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used inside ToastProvider')
  return ctx
}

/* ── Renderer — fixed top-right ── */
const COLORS = {
  success: { bg: '#16a34a', fg: '#ffffff', bar: '#bbf7d0' },
  error:   { bg: '#dc2626', fg: '#ffffff', bar: '#fecaca' },
  info:    { bg: '#2563eb', fg: '#ffffff', bar: '#bfdbfe' },
  warn:    { bg: '#d97706', fg: '#ffffff', bar: '#fde68a' },
}

const ICONS = {
  success: '✓',
  error:   '✕',
  info:    'i',
  warn:    '!',
}

function ToastRenderer({ toasts, dismiss }) {
  if (!toasts.length) return null
  return (
    <div style={{
      position: 'fixed', top: 20, right: 20, zIndex: 9999,
      display: 'flex', flexDirection: 'column', gap: 10,
      pointerEvents: 'none',
    }}>
      {toasts.map(t => {
        const c = COLORS[t.type] || COLORS.info
        return (
          <div
            key={t.id}
            style={{
              pointerEvents: 'auto',
              display: 'flex', alignItems: 'flex-start', gap: 10,
              background: c.bg,
              color: c.fg,
              borderRadius: 'var(--radius)',
              padding: '12px 14px',
              minWidth: 280, maxWidth: 380,
              boxShadow: '0 4px 16px rgba(0,0,0,0.25)',
              animation: 'toastIn 0.2s ease',
              fontFamily: 'var(--font-sans)',
              fontSize: '13px',
              lineHeight: '1.4',
            }}
          >
            {/* Icon badge */}
            <span style={{
              width: 20, height: 20, borderRadius: '50%',
              background: 'rgba(255,255,255,0.25)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: '900',
              flexShrink: 0, marginTop: 1,
            }}>
              {ICONS[t.type]}
            </span>

            {/* Message */}
            <span style={{ flex: 1, wordBreak: 'break-word' }}>{t.message}</span>

            {/* Dismiss */}
            <button
              onClick={() => dismiss(t.id)}
              style={{
                background: 'transparent', border: 'none', cursor: 'pointer',
                color: 'rgba(255,255,255,0.7)', fontSize: '16px', lineHeight: 1,
                padding: '0 0 0 4px', flexShrink: 0, marginTop: -1,
              }}
            >×</button>
          </div>
        )
      })}
      <style>{`@keyframes toastIn { from { opacity:0; transform:translateX(12px); } to { opacity:1; transform:translateX(0); } }`}</style>
    </div>
  )
}
