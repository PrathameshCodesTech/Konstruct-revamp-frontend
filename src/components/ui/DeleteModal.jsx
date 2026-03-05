import { useEffect } from 'react'

export function DeleteModal({ title, description, onConfirm, onCancel, loading }) {
  useEffect(() => {
    const h = e => { if (e.key === 'Escape') onCancel() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onCancel])

  return (
    <div
      onClick={e => { if (e.target === e.currentTarget) onCancel() }}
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
        borderTop: '4px solid #dc2626',
        borderRadius: 'var(--radius)',
        boxShadow: `var(--shadow-offset-x) var(--shadow-offset-y) 0px var(--shadow-color)`,
        width: '100%', maxWidth: 420, padding: 24,
      }}>
        {/* Icon */}
        <div style={{
          width: 44, height: 44, borderRadius: '50%',
          background: 'rgba(220,38,38,0.1)',
          border: '2px solid #dc2626',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          marginBottom: 16,
          fontFamily: 'var(--font-mono)', fontSize: '20px', color: '#dc2626',
        }}>
          !
        </div>

        <h3 style={{
          fontFamily: 'var(--font-sans)', fontSize: '17px', fontWeight: '800',
          color: 'var(--foreground)', marginBottom: 8,
        }}>
          {title || 'Confirm Delete'}
        </h3>
        <p style={{
          fontFamily: 'var(--font-sans)', fontSize: '13px',
          color: 'var(--muted-foreground)', lineHeight: '1.6', marginBottom: 24,
        }}>
          {description || 'This action cannot be undone.'}
        </p>

        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button
            onClick={onCancel}
            style={{
              padding: '9px 20px',
              background: 'transparent', color: 'var(--foreground)',
              border: '2px solid var(--border)', borderRadius: 'var(--radius)',
              fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: '700',
              textTransform: 'uppercase', letterSpacing: '0.5px', cursor: 'pointer',
            }}
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            style={{
              padding: '9px 20px',
              background: '#dc2626', color: '#ffffff',
              border: '2px solid #dc2626', borderRadius: 'var(--radius)',
              fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: '700',
              textTransform: 'uppercase', letterSpacing: '0.5px',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.7 : 1,
              boxShadow: `var(--shadow-offset-x) var(--shadow-offset-y) 0px var(--shadow-color)`,
            }}
          >
            {loading ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  )
}
