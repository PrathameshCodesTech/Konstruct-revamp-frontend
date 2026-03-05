import { useEffect } from 'react'

export const inputSt = (err) => ({
  width: '100%', padding: '9px 12px', boxSizing: 'border-box',
  background: 'var(--background)',
  border: `2px solid ${err ? '#dc2626' : 'var(--border)'}`,
  borderRadius: 'var(--radius)',
  color: 'var(--foreground)',
  fontFamily: 'var(--font-sans)', fontSize: '14px',
  outline: 'none',
})

export const selectSt = (err) => ({
  ...inputSt(err), cursor: 'pointer',
  appearance: 'none', WebkitAppearance: 'none',
})

export const btnPrimary = {
  padding: '9px 22px',
  background: 'var(--primary)', color: 'var(--primary-foreground)',
  border: '2px solid var(--primary)', borderRadius: 'var(--radius)',
  fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: '700',
  textTransform: 'uppercase', letterSpacing: '0.5px', cursor: 'pointer',
  boxShadow: `var(--shadow-offset-x) var(--shadow-offset-y) 0px var(--shadow-color)`,
}

export const btnGhost = {
  padding: '9px 22px',
  background: 'transparent', color: 'var(--foreground)',
  border: '2px solid var(--border)', borderRadius: 'var(--radius)',
  fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: '700',
  textTransform: 'uppercase', letterSpacing: '0.5px', cursor: 'pointer',
}

export function Field({ label, error, hint, children }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{
        display: 'block',
        fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: '700',
        color: 'var(--foreground)', letterSpacing: '1px', textTransform: 'uppercase',
        marginBottom: 6,
      }}>
        {label}
      </label>
      {children}
      {hint && !error && (
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', color: 'var(--muted-foreground)', marginTop: 4 }}>{hint}</p>
      )}
      {error && (
        <p style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: '#dc2626', marginTop: 4 }}>{error}</p>
      )}
    </div>
  )
}

export function Checkbox({ label, hint, checked, onChange }) {
  return (
    <label style={{ display: 'flex', alignItems: 'flex-start', gap: 10, cursor: 'pointer', marginBottom: 12 }}>
      <input
        type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)}
        style={{ marginTop: 2, accentColor: 'var(--primary)', width: 15, height: 15, flexShrink: 0 }}
      />
      <span>
        <span style={{ fontFamily: 'var(--font-sans)', fontSize: '14px', fontWeight: '600', color: 'var(--foreground)' }}>{label}</span>
        {hint && <span style={{ display: 'block', fontFamily: 'var(--font-sans)', fontSize: '11px', color: 'var(--muted-foreground)', marginTop: 2 }}>{hint}</span>}
      </span>
    </label>
  )
}

export function FormModal({ title, subtitle, onClose, onSubmit, loading, children }) {
  useEffect(() => {
    const h = e => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])

  return (
    <div
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(0,0,0,0.5)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 24,
      }}
    >
      <div style={{
        background: 'var(--card)',
        border: '2px solid var(--border)',
        borderRadius: 'var(--radius)',
        boxShadow: `var(--shadow-offset-x) var(--shadow-offset-y) 0px var(--shadow-color)`,
        width: '100%', maxWidth: 520,
        maxHeight: '90vh', display: 'flex', flexDirection: 'column',
      }}>
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12,
          padding: '18px 22px', borderBottom: '2px solid var(--border)', flexShrink: 0,
        }}>
          <div>
            <h2 style={{
              fontFamily: 'var(--font-sans)', fontSize: '16px', fontWeight: '800',
              color: 'var(--foreground)', margin: 0,
            }}>{title}</h2>
            {subtitle && (
              <p style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', color: 'var(--muted-foreground)', marginTop: 3 }}>
                {subtitle}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'transparent', border: '1px solid var(--border)', borderRadius: 'var(--radius)',
              color: 'var(--muted-foreground)', cursor: 'pointer', fontSize: '16px',
              width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0, padding: 0,
            }}
          >×</button>
        </div>

        {/* Body */}
        <div style={{ padding: '20px 22px', overflowY: 'auto', flex: 1 }}>
          {children}
        </div>

        {/* Footer */}
        <div style={{
          display: 'flex', gap: 10, justifyContent: 'flex-end',
          padding: '14px 22px', borderTop: '2px solid var(--border)', flexShrink: 0,
        }}>
          <button style={btnGhost} onClick={onClose}>Cancel</button>
          <button style={{ ...btnPrimary, opacity: loading ? 0.7 : 1, cursor: loading ? 'not-allowed' : 'pointer' }} onClick={onSubmit} disabled={loading}>
            {loading ? 'Saving…' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  )
}
